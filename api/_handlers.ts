import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

// Active Gemini models per @google/genai guidelines
const TEXT_MODEL = 'gemini-4-hydrogen';
const FALLBACK_TEXT_MODEL = 'gemini-3.1-flash-lite';
const TTS_MODEL = 'gemini-3.8-flash-lite-tts';

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    const err = new Error(
      'GEMINI_API_KEY is not configured. Add GEMINI_API_KEY in AI Studio Secrets or Vercel Environment Variables and redeploy.'
    ) as Error & { status?: number };
    err.status = 503;
    throw err;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function readJsonBody(req: any): Promise<Record<string, any>> {
  if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) {
    return req.body;
  }
  if (typeof req.body === 'string') {
    try {
      return JSON.parse(req.body);
    } catch {
      return {};
    }
  }
  if (Buffer.isBuffer(req.body)) {
    try {
      return JSON.parse(req.body.toString('utf8'));
    } catch {
      return {};
    }
  }
  if (typeof req.on === 'function') {
    const raw = await new Promise<string>((resolve) => {
      let data = '';
      req.on('data', (chunk: any) => {
        data += String(chunk);
      });
      req.on('end', () => resolve(data));
      req.on('error', () => resolve(''));
    });
    if (raw.trim()) {
      try {
        return JSON.parse(raw);
      } catch {
        return {};
      }
    }
  }
  return {};
}

function parseJsonResponse<T>(rawText: string | undefined, fallbackValue: T): T {
  if (!rawText) return fallbackValue;
  const cleaned = rawText
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  return JSON.parse(cleaned) as T;
}

function extractStatusAndMessage(err: any): { status: number; msg: string } {
  let status = Number(err?.status || err?.statusCode || err?.code || 0);
  let msg = String(err?.message || '');
  if (msg.trim().startsWith('{')) {
    try {
      const parsed = JSON.parse(msg);
      const inner = parsed?.error || parsed;
      if (inner?.code && !status) status = Number(inner.code);
      if (typeof inner?.message === 'string' && inner.message.trim()) {
        msg = inner.message.trim();
      }
    } catch {
      // Keep original string
    }
  }
  return { status, msg };
}

function isRetryableModelError(err: any): boolean {
  const { status, msg } = extractStatusAndMessage(err);
  const lower = msg.toLowerCase();
  return (
    status === 429 ||
    status === 500 ||
    status === 502 ||
    status === 503 ||
    status === 504 ||
    lower.includes('unavailable') ||
    lower.includes('overloaded') ||
    lower.includes('high demand') ||
    lower.includes('rate limit') ||
    lower.includes('resource_exhausted') ||
    lower.includes('timeout') ||
    lower.includes('empty') ||
    lower.includes('incomplete') ||
    lower.includes('json')
  );
}

async function generateWithRetry<T>(fn: () => Promise<T>, maxRetries = 1): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (err: any) {
      lastError = err;
      if (!isRetryableModelError(err) || attempt === maxRetries) {
        throw err;
      }
      await new Promise((resolve) => setTimeout(resolve, 900 * Math.pow(2, attempt)));
    }
  }
  throw lastError;
}

type QualityMode = 'fast' | 'scholarly';

function normalizeQualityMode(raw: unknown): QualityMode {
  return raw === 'fast' ? 'fast' : 'scholarly';
}

async function generateStructuredJson<T extends Record<string, unknown>>({
  ai,
  prompt,
  responseSchema,
  fast = false,
  qualityMode = 'scholarly',
  validate,
}: {
  ai: GoogleGenAI;
  prompt: string;
  responseSchema: any;
  fast?: boolean;
  qualityMode?: QualityMode;
  validate?: (parsed: T) => boolean;
}): Promise<T> {
  const attemptModel = async (
    model: string,
    thinkingLevel: ThinkingLevel | null
  ): Promise<T> => {
    const config: Record<string, unknown> = {
      responseMimeType: 'application/json',
      responseSchema,
    };
    if (thinkingLevel && model === TEXT_MODEL) {
      config.thinkingConfig = { thinkingLevel };
    }
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config,
    });
    const text = response.text?.trim();
    if (!text) {
      const emptyErr = new Error('Model returned an empty response. Please try again.') as Error & {
        status?: number;
      };
      emptyErr.status = 502;
      throw emptyErr;
    }
    let parsed: T;
    try {
      parsed = parseJsonResponse<T>(text, {} as T);
    } catch {
      const parseErr = new Error('Model returned malformed JSON. Please try again.') as Error & {
        status?: number;
      };
      parseErr.status = 502;
      throw parseErr;
    }
    if (!parsed || Object.keys(parsed).length === 0 || (validate && !validate(parsed))) {
      const emptyObjErr = new Error('Model returned incomplete data. Please try again.') as Error & {
        status?: number;
      };
      emptyObjErr.status = 502;
      throw emptyObjErr;
    }
    return parsed;
  };

  const primaryModel = qualityMode === 'fast' ? FALLBACK_TEXT_MODEL : TEXT_MODEL;
  const secondaryModel = qualityMode === 'fast' ? TEXT_MODEL : FALLBACK_TEXT_MODEL;
  const primaryThinking =
    primaryModel === TEXT_MODEL
      ? fast
        ? ThinkingLevel.LOW
        : ThinkingLevel.MEDIUM
      : null;
  const secondaryThinking = secondaryModel === TEXT_MODEL ? ThinkingLevel.LOW : null;

  try {
    return await attemptModel(primaryModel, primaryThinking);
  } catch (primaryErr: any) {
    if (!isRetryableModelError(primaryErr)) {
      throw primaryErr;
    }
    try {
      return await attemptModel(secondaryModel, secondaryThinking);
    } catch (fallbackErr: any) {
      const fbInfo = extractStatusAndMessage(fallbackErr);
      const isRateLimit = fbInfo.status === 429 || /resource_exhausted|rate limit/i.test(fbInfo.msg);
      if (isRateLimit || !isRetryableModelError(fallbackErr)) {
        throw fallbackErr;
      }
      await new Promise((resolve) => setTimeout(resolve, 900));
      return await attemptModel(secondaryModel, secondaryThinking);
    }
  }
}

function formatApiError(error: any, defaultMsg: string): { status: number; message: string } {
  const extracted = extractStatusAndMessage(error);
  const rawStatus = extracted.status;
  const rawMsg = extracted.msg || defaultMsg;
  const status = rawStatus >= 400 && rawStatus < 600 ? rawStatus : 500;

  if (/gemini_api_key/i.test(rawMsg)) {
    return { status: 503, message: rawMsg };
  }
  if (status === 403 || /permission_denied/i.test(rawMsg)) {
    return {
      status: 403,
      message: 'API key permission denied. Verify GEMINI_API_KEY in your environment settings.',
    };
  }
  if (status === 400 && /api_key_invalid|api key not valid/i.test(rawMsg)) {
    return {
      status: 400,
      message: 'Invalid Gemini API key. Please check GEMINI_API_KEY in your environment settings.',
    };
  }
  if (status === 429 || /resource_exhausted/i.test(rawMsg)) {
    return {
      status: 429,
      message: 'Gemini API rate limit reached. Please wait a moment and try again.',
    };
  }
  if (status === 503 || /high demand|unavailable/i.test(rawMsg)) {
    return {
      status: 503,
      message: 'The AI service is briefly busy. Please tap Try again in a moment.',
    };
  }
  return { status, message: rawMsg };
}

export type RouteHandler = (req: any, res: any) => Promise<any>;

export function createVercelHandler(handler: RouteHandler) {
  return async (req: any, res: any) => {
    if (req.method === 'OPTIONS') {
      return res.status(200).end();
    }
    if (req.method !== 'POST') {
      return res.status(405).json({ error: 'Method Not Allowed' });
    }
    return handler(req, res);
  };
}

// 1. Dual-Mode Translation Handler (Scholarly + Literal)
export const handleTranslateDual: RouteHandler = async (req, res) => {
  try {
    const body = await readJsonBody(req);
    const { englishText, author, workTitle, qualityMode } = body;
    if (!englishText || typeof englishText !== 'string') {
      return res.status(400).json({ error: 'englishText is required' });
    }

    const ai = getAiClient();
    const mode = normalizeQualityMode(qualityMode);

    const prompt = `You are a world-class academic translator and professor of philosophy specializing in translating classical and contemporary European philosophical works into academic Persian (فارسی دانشگاهی).
Author: ${author || 'Philosophy Author'}
Work: ${workTitle || 'Philosophical Text'}

Text to translate:
"""${englishText}"""

Provide a dual-mode translation into Persian:
1. "scholarlyFa": A rigorous, scholarly Persian philosophical translation adhering to the terminology of renowned Iranian translators (e.g. Dariush Ashouri, Karim Mojtahedi, Ezzatollah Fouladvand, Manouchehr Bozorgmehr, Mohammad Hassan Lotfi). It must preserve deep philosophical nuance and flow like authentic scholarly prose.
2. "literalFa": A structured, word-for-word/clause-for-clause literal translation that helps a non-native English reader see how the English syntax, prepositional attachments, and clauses map onto Persian grammar.
3. "keyTerms": Key specialized philosophical terms in this passage with standard Persian equivalents.
4. "coreIdeaEn": A 1-sentence plain-English summary of what this passage asserts.
5. "coreIdeaFa": A 1-sentence plain-Persian summary.`;

    const parsed = await generateStructuredJson<Record<string, unknown>>({
      ai,
      prompt,
      qualityMode: mode,
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          scholarlyFa: { type: Type.STRING },
          literalFa: { type: Type.STRING },
          keyTerms: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                term: { type: Type.STRING },
                fa: { type: Type.STRING },
                contextNote: { type: Type.STRING },
              },
              required: ['term', 'fa'],
            },
          },
          coreIdeaEn: { type: Type.STRING },
          coreIdeaFa: { type: Type.STRING },
        },
        required: ['scholarlyFa', 'literalFa'],
      },
      validate: (p) =>
        typeof p.scholarlyFa === 'string' && p.scholarlyFa.trim().length > 0,
    });

    return res.status(200).json(parsed);
  } catch (error: any) {
    const { status, message } = formatApiError(error, 'Translation failed');
    console.error(`Error in translate-dual (${status}): ${message}`);
    return res.status(status).json({ error: message });
  }
};

// 1b. Whole-Section Batch Translation Handler
export const handleTranslateSection: RouteHandler = async (req, res) => {
  try {
    const body = await readJsonBody(req);
    const { paragraphs, author, workTitle, qualityMode } = body;
    if (!Array.isArray(paragraphs) || paragraphs.length === 0) {
      return res.status(400).json({ error: 'paragraphs array is required' });
    }

    const sanitized = paragraphs
      .filter((p: any) => p && typeof p.id === 'string' && typeof p.englishText === 'string' && p.englishText.trim().length > 0)
      .slice(0, 12)
      .map((p: any) => ({
        id: String(p.id),
        englishText: String(p.englishText).trim(),
      }));

    if (sanitized.length === 0) {
      return res.status(400).json({ error: 'No non-empty paragraphs provided' });
    }

    const ai = getAiClient();
    const mode = normalizeQualityMode(qualityMode);

    const prompt = `You are a world-class academic translator and professor of philosophy translating a section of a philosophical work into academic Persian (فارسی دانشگاهی).
Author: ${author || 'Philosophy Author'}
Work: ${workTitle || 'Philosophical Text'}

Translate ALL ${sanitized.length} paragraphs below in one cohesive pass so philosophical terminology stays completely consistent across the entire section. Keep exact paragraph IDs intact.

Paragraphs JSON:
${JSON.stringify(sanitized, null, 2)}

For EACH paragraph in "translations", return:
1. "id": The exact paragraph id provided above.
2. "scholarlyFa": Scholarly, fluent academic Persian using standard Iranian philosophical terminology (Dariush Ashouri, Karim Mojtahedi, Ezzatollah Fouladvand, Mohammad Hassan Lotfi).
3. "literalFa": Structural clause-by-clause literal Persian helping readers map English syntax onto Persian.
4. "keyTerms": Up to 4 specialized philosophical concepts occurring in that paragraph with "term", "fa", and brief "contextNote".
5. "coreIdeaFa": A crisp 1-sentence summary in Persian of that paragraph's core claim.`;

    const parsed = await generateStructuredJson<{
      translations?: Array<{
        id: string;
        scholarlyFa: string;
        literalFa: string;
        keyTerms?: Array<{ term: string; fa: string; contextNote?: string }>;
        coreIdeaFa?: string;
      }>;
    }>({
      ai,
      prompt,
      qualityMode: mode,
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          translations: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                scholarlyFa: { type: Type.STRING },
                literalFa: { type: Type.STRING },
                keyTerms: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      term: { type: Type.STRING },
                      fa: { type: Type.STRING },
                      contextNote: { type: Type.STRING },
                    },
                    required: ['term', 'fa'],
                  },
                },
                coreIdeaFa: { type: Type.STRING },
              },
              required: ['id', 'scholarlyFa', 'literalFa'],
            },
          },
        },
        required: ['translations'],
      },
      validate: (p) =>
        Array.isArray(p.translations) &&
        p.translations.length > 0 &&
        p.translations.some(
          (item) => typeof item?.scholarlyFa === 'string' && item.scholarlyFa.trim().length > 0
        ),
    });

    return res.status(200).json(parsed);
  } catch (error: any) {
    const { status, message } = formatApiError(error, 'Section translation failed');
    console.error(`Error in translate-section (${status}): ${message}`);
    return res.status(status).json({ error: message });
  }
};

// 2. Argument Reconstruction Handler
export const handleReconstructArgument: RouteHandler = async (req, res) => {
  try {
    const body = await readJsonBody(req);
    const { passage, author, workTitle, qualityMode } = body;
    if (!passage || typeof passage !== 'string') {
      return res.status(400).json({ error: 'passage is required' });
    }

    const ai = getAiClient();
    const mode = normalizeQualityMode(qualityMode);

    const prompt = `You are a formal epistemologist and historian of philosophy. Analyze this philosophical paragraph and formally reconstruct its core argument into structured logical premises, unstated assumptions, conclusion, and historical counter-positions.
Author: ${author || 'Philosopher'}
Work: ${workTitle || 'Text'}

Paragraph:
"""${passage}"""

Output structured JSON:
- "argumentTitle": A clear title for this argument (e.g., "The Transcendental Deduction of Space as a Pure Form of Sensibility").
- "premises": Array of formal premises (P1, P2, etc.) in both English and academic Persian.
- "hiddenAssumptions": Array of implicit presuppositions the author takes for granted.
- "conclusion": The final thesis derived from the premises.
- "argumentType": e.g., "Deductive / Transcendental / Sceptical Reductio / Inductive".
- "validityNotes": Brief evaluation of logical validity and soundness.
- "historicalDebate":
  - "counterPhilosopher": e.g. "David Hume" / "John Locke" / "G.W. Leibniz"
  - "counterTradition": e.g. "Radical Empiricism"
  - "counterThesisEn": How this opponent argued against this premise or conclusion.
  - "counterThesisFa": Opponent's counter-argument in scholarly Persian.`;

    const parsed = await generateStructuredJson<Record<string, unknown>>({
      ai,
      prompt,
      qualityMode: mode,
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          argumentTitle: { type: Type.STRING },
          premises: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                label: { type: Type.STRING },
                textEn: { type: Type.STRING },
                textFa: { type: Type.STRING },
              },
              required: ['label', 'textEn', 'textFa'],
            },
          },
          hiddenAssumptions: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                textEn: { type: Type.STRING },
                textFa: { type: Type.STRING },
              },
              required: ['textEn', 'textFa'],
            },
          },
          conclusion: {
            type: Type.OBJECT,
            properties: {
              textEn: { type: Type.STRING },
              textFa: { type: Type.STRING },
            },
            required: ['textEn', 'textFa'],
          },
          argumentType: { type: Type.STRING },
          validityNotes: { type: Type.STRING },
          historicalDebate: {
            type: Type.OBJECT,
            properties: {
              counterPhilosopher: { type: Type.STRING },
              counterTradition: { type: Type.STRING },
              counterThesisEn: { type: Type.STRING },
              counterThesisFa: { type: Type.STRING },
            },
            required: ['counterPhilosopher', 'counterThesisEn', 'counterThesisFa'],
          },
        },
        required: ['argumentTitle', 'premises', 'conclusion', 'historicalDebate'],
      },
      validate: (p) =>
        typeof p.argumentTitle === 'string' &&
        Array.isArray(p.premises) &&
        p.premises.length > 0,
    });

    return res.status(200).json(parsed);
  } catch (error: any) {
    const { status, message } = formatApiError(error, 'Argument reconstruction failed');
    console.error(`Error in reconstruct-argument (${status}): ${message}`);
    return res.status(status).json({ error: message });
  }
};

// 3. Sentence Syntactic & Propositional Breakdown Handler
export const handleAnalyzeSentence: RouteHandler = async (req, res) => {
  try {
    const body = await readJsonBody(req);
    const { sentence, context, qualityMode } = body;
    if (!sentence || typeof sentence !== 'string') {
      return res.status(400).json({ error: 'sentence is required' });
    }

    const ai = getAiClient();
    const mode = normalizeQualityMode(qualityMode);

    const prompt = `You are a linguistics and academic English specialist helping non-native English philosophy students parse long, complex academic sentences.
Sentence:
"""${sentence}"""
${context ? `Context:\n"""${context}"""` : ''}

Break down this sentence syntactically and logically:
1. "mainClause": The independent subject-verb core of the sentence.
2. "subordinateClauses": List of dependent, relative, conditional, or adverbial clauses and what they modify.
3. "syntacticSubject": The grammatical subject (and any appositives).
4. "syntacticVerb": The operative verb(s).
5. "corePropositionEn": The core philosophical assertion in simplified plain English.
6. "corePropositionFa": The core philosophical assertion in simple, unambiguous Persian.
7. "difficultVocabulary": Any specialized or archaic English terms with Persian translations.`;

    const parsed = await generateStructuredJson<Record<string, unknown>>({
      ai,
      prompt,
      fast: true,
      qualityMode: mode,
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          mainClause: { type: Type.STRING },
          subordinateClauses: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
          syntacticSubject: { type: Type.STRING },
          syntacticVerb: { type: Type.STRING },
          corePropositionEn: { type: Type.STRING },
          corePropositionFa: { type: Type.STRING },
          difficultVocabulary: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                word: { type: Type.STRING },
                definitionEn: { type: Type.STRING },
                persianTranslation: { type: Type.STRING },
              },
              required: ['word', 'persianTranslation'],
            },
          },
        },
        required: ['mainClause', 'corePropositionEn', 'corePropositionFa'],
      },
      validate: (p) =>
        typeof p.mainClause === 'string' &&
        p.mainClause.trim().length > 0 &&
        typeof p.corePropositionEn === 'string' &&
        p.corePropositionEn.trim().length > 0,
    });

    return res.status(200).json(parsed);
  } catch (error: any) {
    const { status, message } = formatApiError(error, 'Sentence analysis failed');
    console.error(`Error in analyze-sentence (${status}): ${message}`);
    return res.status(status).json({ error: message });
  }
};

// 4. Philosophical Term Deep-Dive Handler
export const handleExplainTerm: RouteHandler = async (req, res) => {
  try {
    const body = await readJsonBody(req);
    const { term, author, sentenceContext, qualityMode } = body;
    if (!term || typeof term !== 'string') {
      return res.status(400).json({ error: 'term is required' });
    }

    const ai = getAiClient();
    const mode = normalizeQualityMode(qualityMode);

    const prompt = `You are an expert lexicographer of philosophy and comparative translation (English-Persian-German-Latin-Greek).
Explain the philosophical concept: "${term}"
${author ? `In the philosophy of: ${author}` : ''}
${sentenceContext ? `Context sentence:\n"${sentenceContext}"` : ''}

Provide:
1. "term": The term.
2. "standardPersian": The widely accepted scholarly Persian translation.
3. "alternativePersian": Other recognized Persian translations.
4. "originLanguage": e.g., "Ancient Greek (eidos) / Latin (a priori) / German (Dasein / Anschauung)".
5. "rootEtymology": The original linguistic root and literal meaning.
6. "philosophicalDefinition": Precise conceptual explanation in plain English.
7. "philosophicalDefinitionFa": Precise conceptual explanation in academic Persian.
8. "iranianTranslators": Notable Iranian translators and how they translated this term (e.g. Dariush Ashouri, Karim Mojtahedi, Ezzatollah Fouladvand).
9. "commonPitfall": What non-native students frequently misunderstand about this term.`;

    const parsed = await generateStructuredJson<Record<string, unknown>>({
      ai,
      prompt,
      fast: true,
      qualityMode: mode,
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          term: { type: Type.STRING },
          standardPersian: { type: Type.STRING },
          alternativePersian: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
          originLanguage: { type: Type.STRING },
          rootEtymology: { type: Type.STRING },
          philosophicalDefinition: { type: Type.STRING },
          philosophicalDefinitionFa: { type: Type.STRING },
          iranianTranslators: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                translator: { type: Type.STRING },
                translation: { type: Type.STRING },
                note: { type: Type.STRING },
              },
              required: ['translator', 'translation'],
            },
          },
          commonPitfall: { type: Type.STRING },
        },
        required: [
          'term',
          'standardPersian',
          'originLanguage',
          'philosophicalDefinition',
          'philosophicalDefinitionFa',
        ],
      },
    });
    return res.status(200).json(parsed);
  } catch (error: any) {
    const { status, message } = formatApiError(error, 'Term explanation failed');
    console.error(`Error in explain-term (${status}): ${message}`);
    return res.status(status).json({ error: message });
  }
};

// 4b. Contextual Philosophical & Historical Concept Lookup Handler
export const handleLookupInContext: RouteHandler = async (req, res) => {
  try {
    const body = await readJsonBody(req);
    const { selectedText, sentenceContext, paragraphContext, author, workTitle, qualityMode } = body;
    if (!selectedText || typeof selectedText !== 'string' || !selectedText.trim()) {
      return res.status(400).json({ error: 'selectedText is required' });
    }

    const cleanSelection = selectedText.trim().slice(0, 200);
    const ai = getAiClient();
    const mode = normalizeQualityMode(qualityMode);

    const prompt = `You are a scholarly philosophy professor and bilingual English-Persian lexicographer helping a reader understand philosophical texts deeply.

The reader highlighted this word or phrase while reading:
Selected text: "${cleanSelection}"
${author ? `Author: ${author}` : ''}
${workTitle ? `Work: ${workTitle}` : ''}
${sentenceContext ? `Sentence: "${sentenceContext}"` : ''}
${paragraphContext ? `Paragraph:\n"""${paragraphContext}"""` : ''}

Always provide rich philosophical, historical, and contextual insight—never dismiss a highlighted term as mere "everyday usage". Even if a word also exists in ordinary speech, explain both what it means in this passage AND its philosophical background, history, and roots.

Return JSON with:
1. "standardPersian": Standard scholarly Persian philosophical equivalent(s) (e.g. "استنتاج / قیاس منطقی" for deduction).
2. "contextualMeaningFa": Clear, concise Persian meaning tailored specifically to how it is used in this passage.
3. "traditionOrOrigin": Short label naming the philosophical tradition, discipline, or linguistic root (e.g. "Aristotelian Logic · Formal Proof", "Latin: deductio", "Kantian Epistemology", "Cartesian Method").
4. "keyThinkers": 1-3 key philosophers associated with this concept (e.g. "Aristotle · Descartes · Frege").
5. "philosophicalBackgroundEn": 2 concise, insightful sentences in clear English explaining its philosophical history, origin, and exact role/meaning in this passage.
6. "philosophicalBackgroundFa": 2 concise, scholarly sentences in fluent Persian covering its philosophical background, historical lineage, and exact meaning in this passage.
7. "canonicalConcept": The canonical English term for deeper lexicon inspection (e.g. "deduction", "first principles", "infinite regress", "a priori").`;

    const parsed = await generateStructuredJson<Record<string, unknown>>({
      ai,
      prompt,
      fast: true,
      qualityMode: mode,
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          standardPersian: { type: Type.STRING },
          contextualMeaningFa: { type: Type.STRING },
          traditionOrOrigin: { type: Type.STRING },
          keyThinkers: { type: Type.STRING },
          philosophicalBackgroundEn: { type: Type.STRING },
          philosophicalBackgroundFa: { type: Type.STRING },
          canonicalConcept: { type: Type.STRING },
        },
        required: [
          'standardPersian',
          'contextualMeaningFa',
          'traditionOrOrigin',
          'philosophicalBackgroundEn',
          'philosophicalBackgroundFa',
          'canonicalConcept',
        ],
      },
      validate: (p) => {
        const fa = String(p.contextualMeaningFa || p.standardPersian || '').trim();
        const en = String(p.philosophicalBackgroundEn || '').trim();
        return fa.length > 0 && en.length > 0;
      },
    });

    const normalizedFa = String(parsed.contextualMeaningFa || parsed.standardPersian || '').trim();
    const normalizedStd = String(parsed.standardPersian || normalizedFa).trim();

    return res.status(200).json({
      selectedText: cleanSelection,
      ...parsed,
      standardPersian: normalizedStd,
      contextualMeaningFa: normalizedFa,
    });
  } catch (error: any) {
    const { status, message } = formatApiError(error, 'Contextual lookup failed');
    console.error(`Error in lookup-in-context (${status}): ${message}`);
    return res.status(status).json({ error: message });
  }
};

const ALLOWED_VOICES = new Set(['Puck', 'Charon', 'Kore', 'Fenrir', 'Zephyr']);

function splitTextForTts(input: string, maxChars = 1800): string[] {
  const clean = input.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxChars) return [clean];

  const sentences = clean.match(/[^.!?]+[.!?]+(\s|$)|[^.!?]+$/g) || [clean];
  const chunks: string[] = [];
  let current = '';

  for (const s of sentences) {
    if ((current + ' ' + s).trim().length > maxChars && current.trim().length > 0) {
      chunks.push(current.trim());
      current = s.trim();
    } else {
      current = (current + ' ' + s).trim();
    }
  }
  if (current.trim().length > 0) chunks.push(current.trim());
  return chunks;
}

function wrapPcmAsWav(pcm: Buffer, sampleRate = 24000, channels = 1, bitsPerSample = 16): Buffer {
  const header = Buffer.alloc(44);
  const byteRate = (sampleRate * channels * bitsPerSample) / 8;
  const blockAlign = (channels * bitsPerSample) / 8;
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + pcm.length, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(channels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);
  header.write('data', 36);
  header.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([header, pcm]);
}

function ensureWavBuffer(buf: Buffer): Buffer {
  if (buf.length >= 4 && buf.subarray(0, 4).toString('ascii') === 'RIFF') {
    return buf;
  }
  return wrapPcmAsWav(buf);
}

function concatWavBuffers(wavBuffers: Buffer[]): Buffer {
  const normalized = wavBuffers.map(ensureWavBuffer);
  if (normalized.length === 1) return normalized[0];
  const firstHeader = Buffer.from(normalized[0].subarray(0, 44));
  const pcmParts = normalized.map((buf) => (buf.length > 44 ? buf.subarray(44) : buf));
  const combinedPcm = Buffer.concat(pcmParts);
  firstHeader.writeUInt32LE(36 + combinedPcm.length, 4);
  firstHeader.writeUInt32LE(combinedPcm.length, 40);
  return Buffer.concat([firstHeader, combinedPcm]);
}

let preferredTtsStrategyIndex = 0;

// 5. Realistic Gemini TTS Audio Generation Handler
export const handleTts: RouteHandler = async (req, res) => {
  try {
    const body = await readJsonBody(req);
    const { text, voiceName } = body;
    if (!text || typeof text !== 'string' || !text.trim()) {
      return res.status(400).json({ error: 'text is required' });
    }

    const selectedVoice =
      typeof voiceName === 'string' && ALLOWED_VOICES.has(voiceName) ? voiceName : 'Charon';

    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey) {
      return res.status(503).json({
        error: 'GEMINI_API_KEY is not configured. Add GEMINI_API_KEY in AI Studio Secrets or Vercel Environment Variables and redeploy.',
      });
    }

    const chunks = splitTextForTts(text, 1800);
    const wavParts: Buffer[] = [];

    const requestTtsChunk = async (chunkText: string): Promise<Buffer> => {
      const strategies: Array<{
        model: string;
        apiVersion?: string;
        useSpeechMetadata: boolean;
        useSpeechConfig: boolean;
      }> = [
        { model: TTS_MODEL, apiVersion: 'v1alpha', useSpeechMetadata: true, useSpeechConfig: true },
        { model: TTS_MODEL, apiVersion: 'v1beta', useSpeechMetadata: true, useSpeechConfig: true },
        { model: TTS_MODEL, apiVersion: 'v1beta', useSpeechMetadata: false, useSpeechConfig: true },
        { model: 'gemini-2.5-flash-preview-tts', apiVersion: 'v1beta', useSpeechMetadata: false, useSpeechConfig: true },
        { model: TTS_MODEL, apiVersion: 'v1beta', useSpeechMetadata: false, useSpeechConfig: false },
      ];

      const orderedIndices = [
        preferredTtsStrategyIndex,
        ...strategies.map((_, idx) => idx).filter((idx) => idx !== preferredTtsStrategyIndex),
      ];

      let lastErr: any;
      for (const idx of orderedIndices) {
        const s = strategies[idx];
        try {
          const client = new GoogleGenAI({
            apiKey,
            ...(s.apiVersion ? { apiVersion: s.apiVersion } : {}),
            httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
          });
          const part: any = {
            text: s.useSpeechMetadata
              ? chunkText
              : `Read aloud warmly and clearly like an academic audiobook narrator: ${chunkText}`,
          };
          if (s.useSpeechMetadata) {
            part.speechMetadata = {
              style: 'Warm, articulate, thoughtful academic audiobook narrator with natural phrasing and clear diction',
            };
          }
          const config: any = { responseModalities: ['AUDIO'] };
          if (s.useSpeechConfig) {
            config.speechConfig = {
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName: selectedVoice },
              },
            };
          }
          const response = await client.models.generateContent({
            model: s.model,
            contents: [{ role: 'user', parts: [part] }],
            config,
          });
          const audioPart = response.candidates?.[0]?.content?.parts?.find(
            (p: any) => p.inlineData?.data
          );
          if (audioPart?.inlineData?.data) {
            preferredTtsStrategyIndex = idx;
            return ensureWavBuffer(Buffer.from(audioPart.inlineData.data, 'base64'));
          }
        } catch (err: any) {
          lastErr = err;
          const status = err?.status || err?.code;
          const msg = String(err?.message || '');
          if (status !== 400 && status !== 404 && !msg.includes('400') && !msg.includes('404')) {
            throw err;
          }
        }
      }
      throw lastErr || new Error('Voice generation failed');
    };

    for (const chunkText of chunks) {
      const wavBuf = await generateWithRetry(() => requestTtsChunk(chunkText));
      wavParts.push(wavBuf);
    }

    const finalWav = concatWavBuffers(wavParts);
    return res.status(200).json({
      audioBase64: finalWav.toString('base64'),
      mimeType: 'audio/wav',
      voiceName: selectedVoice,
    });
  } catch (error: any) {
    const { status, message } = formatApiError(error, 'Voice generation failed');
    console.error(`Error in /api/tts (${status}): ${message}`);
    return res.status(status).json({ error: message });
  }
};

// 6. AI Smart Document Structuring Handler
export const handleStructureDocument: RouteHandler = async (req, res) => {
  try {
    const body = await readJsonBody(req);
    const {
      bookTitle,
      candidateHeadings,
      paragraphPreviews,
      frontMatterSnippets,
      sampledSnippets,
      totalParagraphCount,
    } = body;

    const ai = getAiClient();

    const prompt = `You are a scholarly publisher, master archivist, and academic editor. A student has imported an academic book or philosophy article into our dual-language reading studio.
Suggest clean chapter break locations and identify where front-matter (covers, copyright notices, library cataloging, dedications, table of contents) ends so the user can review and adjust them in the manuscript editor.

Book Title: ${bookTitle || 'Untitled Academic Work'}
Total Paragraph Block Count: ${totalParagraphCount || 50}

Candidate Heading Blocks detected (with their 0-based block index if available):
${JSON.stringify((candidateHeadings || []).slice(0, 60), null, 2)}

Opening Block Previews (indexes 0 to ~30 for front-matter analysis):
${JSON.stringify((frontMatterSnippets || paragraphPreviews || []).slice(0, 35), null, 2)}

Sampled Block Previews across the work:
${JSON.stringify((sampledSnippets || paragraphPreviews || []).slice(0, 70), null, 2)}

Instructions:
1. "firstContentIndex": Exact 0-based integer block index where the primary text begins (e.g. Chapter 1, Introduction, Meditation 1, Part 1). Skip covers, copyright notices, ISBN, and table of contents.
2. "frontMatterSummary": A concise 1-sentence note explaining what precedes firstContentIndex.
3. "chapters": Divide the primary text into 2 to 15 authentic academic chapters covering from firstContentIndex to totalParagraphCount.
   - "title": Clean scholarly title.
   - "startParagraphIndex": Exact 0-based integer index where each chapter starts (the first chapter starts at firstContentIndex).`;

    const parsed = await generateStructuredJson<{
      firstContentIndex?: number;
      frontMatterSummary?: string;
      chapters?: { title: string; startParagraphIndex: number }[];
    }>({
      ai,
      prompt,
      fast: true,
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          firstContentIndex: { type: Type.INTEGER },
          frontMatterSummary: { type: Type.STRING },
          chapters: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                startParagraphIndex: { type: Type.INTEGER },
              },
              required: ['title', 'startParagraphIndex'],
            },
          },
        },
        required: ['firstContentIndex', 'chapters'],
      },
    });

    return res.status(200).json(parsed);
  } catch (error: any) {
    const { status, message } = formatApiError(error, 'AI break suggestion failed');
    console.error(`Error in structure-document (${status}): ${message}`);
    return res.status(status).json({ error: message });
  }
};
