var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// server.ts
var import_express = __toESM(require("express"), 1);
var import_vite = require("vite");
var import_path = __toESM(require("path"), 1);
var import_url = require("url");
var import_dotenv = __toESM(require("dotenv"), 1);
var import_genai = require("@google/genai");
var import_meta = {};
import_dotenv.default.config();
var __filename = (0, import_url.fileURLToPath)(import_meta.url);
var __dirname = import_path.default.dirname(__filename);
var app = (0, import_express.default)();
app.use(import_express.default.json({ limit: "10mb" }));
var TEXT_MODEL = "gemini-4-hydrogen";
var TTS_MODEL = "gemini-3.8-flash-lite-tts";
function getAiClient() {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    const err = new Error(
      "GEMINI_API_KEY is not configured. Please add your Gemini API key in Settings > Secrets."
    );
    err.status = 503;
    throw err;
  }
  return new import_genai.GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build"
      }
    }
  });
}
function parseJsonResponse(rawText, fallbackValue) {
  if (!rawText) return fallbackValue;
  const cleaned = rawText.replace(/^```json\s*/i, "").replace(/^```\s*/i, "").replace(/\s*```$/i, "").trim();
  return JSON.parse(cleaned);
}
async function generateWithRetry(fn, maxRetries = 2) {
  let lastError;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      const status = err?.status || err?.code;
      const msg = String(err?.message || "").toLowerCase();
      const isTransient = status === 429 || status === 503 || status === 502 || msg.includes("unavailable") || msg.includes("overloaded") || msg.includes("rate limit") || msg.includes("timeout");
      if (!isTransient || attempt === maxRetries) {
        throw err;
      }
      await new Promise((resolve) => setTimeout(resolve, 600 * Math.pow(2, attempt)));
    }
  }
  throw lastError;
}
function formatApiError(error, defaultMsg) {
  const rawStatus = Number(error?.status || error?.statusCode);
  const status = rawStatus >= 400 && rawStatus < 600 ? rawStatus : 500;
  const rawMsg = error?.message || defaultMsg;
  if (status === 403 || /permission_denied/i.test(rawMsg)) {
    return {
      status: 403,
      message: "API key permission denied. Please verify your Gemini API key in Settings > Secrets."
    };
  }
  if (status === 400 && /api_key_invalid|api key not valid/i.test(rawMsg)) {
    return {
      status: 400,
      message: "Invalid Gemini API key. Please check your key in Settings > Secrets."
    };
  }
  if (status === 429 || /resource_exhausted/i.test(rawMsg)) {
    return {
      status: 429,
      message: "Gemini API rate limit reached. Please wait a moment and try again."
    };
  }
  return { status, message: rawMsg };
}
app.post("/api/translate-dual", async (req, res) => {
  try {
    const { englishText, author, workTitle } = req.body;
    if (!englishText || typeof englishText !== "string") {
      return res.status(400).json({ error: "englishText is required" });
    }
    const ai = getAiClient();
    const prompt = `You are a world-class academic translator and professor of philosophy specializing in translating classical and contemporary European philosophical works into academic Persian (\u0641\u0627\u0631\u0633\u06CC \u062F\u0627\u0646\u0634\u06AF\u0627\u0647\u06CC).
Author: ${author || "Philosophy Author"}
Work: ${workTitle || "Philosophical Text"}

Text to translate:
"""${englishText}"""

Provide a dual-mode translation into Persian:
1. "scholarlyFa": A rigorous, scholarly Persian philosophical translation adhering to the terminology of renowned Iranian translators (e.g. Dariush Ashouri, Karim Mojtahedi, Ezzatollah Fouladvand, Manouchehr Bozorgmehr, Mohammad Hassan Lotfi). It must preserve deep philosophical nuance and flow like authentic scholarly prose.
2. "literalFa": A structured, word-for-word/clause-for-clause literal translation that helps a non-native English reader see how the English syntax, prepositional attachments, and clauses map onto Persian grammar.
3. "keyTerms": Key specialized philosophical terms in this passage with standard Persian equivalents.
4. "coreIdeaEn": A 1-sentence plain-English summary of what this passage asserts.
5. "coreIdeaFa": A 1-sentence plain-Persian summary.`;
    const response = await generateWithRetry(
      () => ai.models.generateContent({
        model: TEXT_MODEL,
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: import_genai.Type.OBJECT,
            properties: {
              scholarlyFa: { type: import_genai.Type.STRING },
              literalFa: { type: import_genai.Type.STRING },
              keyTerms: {
                type: import_genai.Type.ARRAY,
                items: {
                  type: import_genai.Type.OBJECT,
                  properties: {
                    term: { type: import_genai.Type.STRING },
                    fa: { type: import_genai.Type.STRING },
                    contextNote: { type: import_genai.Type.STRING }
                  },
                  required: ["term", "fa"]
                }
              },
              coreIdeaEn: { type: import_genai.Type.STRING },
              coreIdeaFa: { type: import_genai.Type.STRING }
            },
            required: ["scholarlyFa", "literalFa"]
          }
        }
      })
    );
    const parsed = parseJsonResponse(response.text, {});
    return res.json(parsed);
  } catch (error) {
    console.error("Error in translate-dual:", error);
    const { status, message } = formatApiError(error, "Translation failed");
    return res.status(status).json({ error: message });
  }
});
app.post("/api/reconstruct-argument", async (req, res) => {
  try {
    const { passage, author, workTitle } = req.body;
    if (!passage || typeof passage !== "string") {
      return res.status(400).json({ error: "passage is required" });
    }
    const ai = getAiClient();
    const prompt = `You are a formal epistemologist and historian of philosophy. Analyze this philosophical paragraph and formally reconstruct its core argument into structured logical premises, unstated assumptions, conclusion, and historical counter-positions.
Author: ${author || "Philosopher"}
Work: ${workTitle || "Text"}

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
    const response = await generateWithRetry(
      () => ai.models.generateContent({
        model: TEXT_MODEL,
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: import_genai.Type.OBJECT,
            properties: {
              argumentTitle: { type: import_genai.Type.STRING },
              premises: {
                type: import_genai.Type.ARRAY,
                items: {
                  type: import_genai.Type.OBJECT,
                  properties: {
                    label: { type: import_genai.Type.STRING },
                    textEn: { type: import_genai.Type.STRING },
                    textFa: { type: import_genai.Type.STRING }
                  },
                  required: ["label", "textEn", "textFa"]
                }
              },
              hiddenAssumptions: {
                type: import_genai.Type.ARRAY,
                items: {
                  type: import_genai.Type.OBJECT,
                  properties: {
                    textEn: { type: import_genai.Type.STRING },
                    textFa: { type: import_genai.Type.STRING }
                  },
                  required: ["textEn", "textFa"]
                }
              },
              conclusion: {
                type: import_genai.Type.OBJECT,
                properties: {
                  textEn: { type: import_genai.Type.STRING },
                  textFa: { type: import_genai.Type.STRING }
                },
                required: ["textEn", "textFa"]
              },
              argumentType: { type: import_genai.Type.STRING },
              validityNotes: { type: import_genai.Type.STRING },
              historicalDebate: {
                type: import_genai.Type.OBJECT,
                properties: {
                  counterPhilosopher: { type: import_genai.Type.STRING },
                  counterTradition: { type: import_genai.Type.STRING },
                  counterThesisEn: { type: import_genai.Type.STRING },
                  counterThesisFa: { type: import_genai.Type.STRING }
                },
                required: ["counterPhilosopher", "counterThesisEn", "counterThesisFa"]
              }
            },
            required: ["argumentTitle", "premises", "conclusion", "historicalDebate"]
          }
        }
      })
    );
    const parsed = parseJsonResponse(response.text, {});
    return res.json(parsed);
  } catch (error) {
    console.error("Error in reconstruct-argument:", error);
    const { status, message } = formatApiError(error, "Argument reconstruction failed");
    return res.status(status).json({ error: message });
  }
});
app.post("/api/analyze-sentence", async (req, res) => {
  try {
    const { sentence, context } = req.body;
    if (!sentence || typeof sentence !== "string") {
      return res.status(400).json({ error: "sentence is required" });
    }
    const ai = getAiClient();
    const prompt = `You are a linguistics and academic English specialist helping non-native English philosophy students parse long, complex academic sentences.
Sentence:
"""${sentence}"""
${context ? `Context:
"""${context}"""` : ""}

Break down this sentence syntactically and logically:
1. "mainClause": The independent subject-verb core of the sentence.
2. "subordinateClauses": List of dependent, relative, conditional, or adverbial clauses and what they modify.
3. "syntacticSubject": The grammatical subject (and any appositives).
4. "syntacticVerb": The operative verb(s).
5. "corePropositionEn": The core philosophical assertion in simplified plain English.
6. "corePropositionFa": The core philosophical assertion in simple, unambiguous Persian.
7. "difficultVocabulary": Any specialized or archaic English terms with Persian translations.`;
    const response = await generateWithRetry(
      () => ai.models.generateContent({
        model: TEXT_MODEL,
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: import_genai.Type.OBJECT,
            properties: {
              mainClause: { type: import_genai.Type.STRING },
              subordinateClauses: {
                type: import_genai.Type.ARRAY,
                items: { type: import_genai.Type.STRING }
              },
              syntacticSubject: { type: import_genai.Type.STRING },
              syntacticVerb: { type: import_genai.Type.STRING },
              corePropositionEn: { type: import_genai.Type.STRING },
              corePropositionFa: { type: import_genai.Type.STRING },
              difficultVocabulary: {
                type: import_genai.Type.ARRAY,
                items: {
                  type: import_genai.Type.OBJECT,
                  properties: {
                    word: { type: import_genai.Type.STRING },
                    definitionEn: { type: import_genai.Type.STRING },
                    persianTranslation: { type: import_genai.Type.STRING }
                  },
                  required: ["word", "persianTranslation"]
                }
              }
            },
            required: ["mainClause", "corePropositionEn", "corePropositionFa"]
          }
        }
      })
    );
    const parsed = parseJsonResponse(response.text, {});
    return res.json(parsed);
  } catch (error) {
    console.error("Error in analyze-sentence:", error);
    const { status, message } = formatApiError(error, "Sentence analysis failed");
    return res.status(status).json({ error: message });
  }
});
app.post("/api/explain-term", async (req, res) => {
  try {
    const { term, author, sentenceContext } = req.body;
    if (!term || typeof term !== "string") {
      return res.status(400).json({ error: "term is required" });
    }
    const ai = getAiClient();
    const prompt = `You are an expert lexicographer of philosophy and comparative translation (English-Persian-German-Latin-Greek).
Explain the philosophical concept: "${term}"
${author ? `In the philosophy of: ${author}` : ""}
${sentenceContext ? `Context sentence:
"${sentenceContext}"` : ""}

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
    const response = await generateWithRetry(
      () => ai.models.generateContent({
        model: TEXT_MODEL,
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: import_genai.Type.OBJECT,
            properties: {
              term: { type: import_genai.Type.STRING },
              standardPersian: { type: import_genai.Type.STRING },
              alternativePersian: {
                type: import_genai.Type.ARRAY,
                items: { type: import_genai.Type.STRING }
              },
              originLanguage: { type: import_genai.Type.STRING },
              rootEtymology: { type: import_genai.Type.STRING },
              philosophicalDefinition: { type: import_genai.Type.STRING },
              philosophicalDefinitionFa: { type: import_genai.Type.STRING },
              iranianTranslators: {
                type: import_genai.Type.ARRAY,
                items: {
                  type: import_genai.Type.OBJECT,
                  properties: {
                    translator: { type: import_genai.Type.STRING },
                    translation: { type: import_genai.Type.STRING },
                    note: { type: import_genai.Type.STRING }
                  },
                  required: ["translator", "translation"]
                }
              },
              commonPitfall: { type: import_genai.Type.STRING }
            },
            required: ["term", "standardPersian", "originLanguage", "philosophicalDefinition", "philosophicalDefinitionFa"]
          }
        }
      })
    );
    const parsed = parseJsonResponse(response.text, {});
    return res.json(parsed);
  } catch (error) {
    console.error("Error in explain-term:", error);
    const { status, message } = formatApiError(error, "Term explanation failed");
    return res.status(status).json({ error: message });
  }
});
app.post("/api/lookup-in-context", async (req, res) => {
  try {
    const { selectedText, sentenceContext, paragraphContext, author, workTitle } = req.body;
    if (!selectedText || typeof selectedText !== "string" || !selectedText.trim()) {
      return res.status(400).json({ error: "selectedText is required" });
    }
    const cleanSelection = selectedText.trim().slice(0, 200);
    const ai = getAiClient();
    const prompt = `You are a bilingual (English-Persian) philosophy reading coach helping a Persian-speaking reader understand English philosophical books and essays effortlessly.

The reader highlighted this word or phrase while reading:
Selected text: "${cleanSelection}"
${author ? `Author: ${author}` : ""}
${workTitle ? `Work: ${workTitle}` : ""}
${sentenceContext ? `Sentence: "${sentenceContext}"` : ""}
${paragraphContext ? `Full paragraph:
"""${paragraphContext}"""` : ""}

Your job is to explain what "${cleanSelection}" means IN THIS EXACT CONTEXT\u2014without mislabeling ordinary everyday English as technical philosophy.
Rules:
1. "isPhilosophicalConcept": Return true ONLY if "${cleanSelection}" is actually functioning here as a technical philosophical term, doctrine, or direct philosophical concept/allusion (e.g., "clear and distinct ideas", "a priori", "cogito", or Kant's "intuition"). Return false if it is used in an ordinary, everyday, literary, or sports/biographical sense (for example, "make them intuitive" meaning "natural/second-nature" in a story is FALSE, even though "intuition" exists in Kant).
2. "classificationLabel": "Philosophical Concept" if true, or "Everyday Usage" if false (or "Philosophical Allusion" if it's an informal nod to a philosopher).
3. "classificationLabelFa": "\u0645\u0641\u0647\u0648\u0645 \u0641\u0644\u0633\u0641\u06CC" if true, or "\u06A9\u0627\u0631\u0628\u0631\u062F \u0631\u0648\u0632\u0645\u0631\u0647 / \u0639\u0645\u0648\u0645\u06CC" if false.
4. "contextualMeaningFa": Concise, natural Persian meaning specifically for this context (3-8 words max).
5. "explanationEn": Clear 1-2 sentence explanation in plain English of what the word/phrase means right here (if it's a dual-meaning word used casually here, briefly note that).
6. "explanationFa": Clear 1-2 sentence explanation in fluent academic/natural Persian tailored to this exact sentence.
7. "philosophicalNoteFa": Optional 1 short Persian sentence ONLY if there is an illuminating philosophical connection worth noting; omit or leave empty if not relevant.
8. "canonicalConcept": Optional canonical English philosophical term if "isPhilosophicalConcept" is true (e.g. "clear and distinct ideas" or "intuition"); otherwise empty string.`;
    const response = await generateWithRetry(
      () => ai.models.generateContent({
        model: TEXT_MODEL,
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: import_genai.Type.OBJECT,
            properties: {
              selectedText: { type: import_genai.Type.STRING },
              isPhilosophicalConcept: { type: import_genai.Type.BOOLEAN },
              classificationLabel: { type: import_genai.Type.STRING },
              classificationLabelFa: { type: import_genai.Type.STRING },
              contextualMeaningFa: { type: import_genai.Type.STRING },
              explanationEn: { type: import_genai.Type.STRING },
              explanationFa: { type: import_genai.Type.STRING },
              philosophicalNoteFa: { type: import_genai.Type.STRING },
              canonicalConcept: { type: import_genai.Type.STRING }
            },
            required: [
              "isPhilosophicalConcept",
              "classificationLabel",
              "classificationLabelFa",
              "contextualMeaningFa",
              "explanationEn",
              "explanationFa"
            ]
          }
        }
      })
    );
    const parsed = parseJsonResponse(response.text, {});
    return res.json({
      selectedText: cleanSelection,
      ...parsed
    });
  } catch (error) {
    console.error("Error in lookup-in-context:", error);
    const { status, message } = formatApiError(error, "Contextual lookup failed");
    return res.status(status).json({ error: message });
  }
});
var ALLOWED_VOICES = /* @__PURE__ */ new Set(["Puck", "Charon", "Kore", "Fenrir", "Zephyr"]);
function splitTextForTts(input, maxChars = 1800) {
  const clean = input.replace(/\s+/g, " ").trim();
  if (clean.length <= maxChars) return [clean];
  const sentences = clean.match(/[^.!?]+[.!?]+(\s|$)|[^.!?]+$/g) || [clean];
  const chunks = [];
  let current = "";
  for (const s of sentences) {
    if ((current + " " + s).trim().length > maxChars && current.trim().length > 0) {
      chunks.push(current.trim());
      current = s.trim();
    } else {
      current = (current + " " + s).trim();
    }
  }
  if (current.trim().length > 0) chunks.push(current.trim());
  return chunks;
}
function wrapPcmAsWav(pcm, sampleRate = 24e3, channels = 1, bitsPerSample = 16) {
  const header = Buffer.alloc(44);
  const byteRate = sampleRate * channels * bitsPerSample / 8;
  const blockAlign = channels * bitsPerSample / 8;
  header.write("RIFF", 0);
  header.writeUInt32LE(36 + pcm.length, 4);
  header.write("WAVE", 8);
  header.write("fmt ", 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(channels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);
  header.write("data", 36);
  header.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([header, pcm]);
}
function ensureWavBuffer(buf) {
  if (buf.length >= 4 && buf.subarray(0, 4).toString("ascii") === "RIFF") {
    return buf;
  }
  return wrapPcmAsWav(buf);
}
function concatWavBuffers(wavBuffers) {
  const normalized = wavBuffers.map(ensureWavBuffer);
  if (normalized.length === 1) return normalized[0];
  const firstHeader = Buffer.from(normalized[0].subarray(0, 44));
  const pcmParts = normalized.map((buf) => buf.length > 44 ? buf.subarray(44) : buf);
  const combinedPcm = Buffer.concat(pcmParts);
  firstHeader.writeUInt32LE(36 + combinedPcm.length, 4);
  firstHeader.writeUInt32LE(combinedPcm.length, 40);
  return Buffer.concat([firstHeader, combinedPcm]);
}
var preferredTtsStrategyIndex = 0;
app.post("/api/tts", async (req, res) => {
  try {
    const { text, voiceName } = req.body;
    if (!text || typeof text !== "string" || !text.trim()) {
      return res.status(400).json({ error: "text is required" });
    }
    const selectedVoice = typeof voiceName === "string" && ALLOWED_VOICES.has(voiceName) ? voiceName : "Charon";
    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey) {
      return res.status(503).json({
        error: "GEMINI_API_KEY is not configured. Please add your Gemini API key in Settings > Secrets."
      });
    }
    const chunks = splitTextForTts(text, 1800);
    const wavParts = [];
    const requestTtsChunk = async (chunkText) => {
      const strategies = [
        { model: TTS_MODEL, apiVersion: "v1alpha", useSpeechMetadata: true, useSpeechConfig: true },
        { model: TTS_MODEL, apiVersion: "v1beta", useSpeechMetadata: true, useSpeechConfig: true },
        { model: TTS_MODEL, apiVersion: "v1beta", useSpeechMetadata: false, useSpeechConfig: true },
        { model: "gemini-2.5-flash-preview-tts", apiVersion: "v1beta", useSpeechMetadata: false, useSpeechConfig: true },
        { model: TTS_MODEL, apiVersion: "v1beta", useSpeechMetadata: false, useSpeechConfig: false }
      ];
      const orderedIndices = [
        preferredTtsStrategyIndex,
        ...strategies.map((_, idx) => idx).filter((idx) => idx !== preferredTtsStrategyIndex)
      ];
      let lastErr;
      for (const idx of orderedIndices) {
        const s = strategies[idx];
        try {
          const client = new import_genai.GoogleGenAI({
            apiKey,
            ...s.apiVersion ? { apiVersion: s.apiVersion } : {},
            httpOptions: { headers: { "User-Agent": "aistudio-build" } }
          });
          const part = {
            text: s.useSpeechMetadata ? chunkText : `Read aloud warmly and clearly like an academic audiobook narrator: ${chunkText}`
          };
          if (s.useSpeechMetadata) {
            part.speechMetadata = {
              style: "Warm, articulate, thoughtful academic audiobook narrator with natural phrasing and clear diction"
            };
          }
          const config = { responseModalities: ["AUDIO"] };
          if (s.useSpeechConfig) {
            config.speechConfig = {
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName: selectedVoice }
              }
            };
          }
          const response = await client.models.generateContent({
            model: s.model,
            contents: [{ role: "user", parts: [part] }],
            config
          });
          const audioPart = response.candidates?.[0]?.content?.parts?.find(
            (p) => p.inlineData?.data
          );
          if (audioPart?.inlineData?.data) {
            preferredTtsStrategyIndex = idx;
            return ensureWavBuffer(Buffer.from(audioPart.inlineData.data, "base64"));
          }
        } catch (err) {
          lastErr = err;
          const status = err?.status || err?.code;
          const msg = String(err?.message || "");
          if (status !== 400 && status !== 404 && !msg.includes("400") && !msg.includes("404")) {
            throw err;
          }
        }
      }
      throw lastErr || new Error("Voice generation failed");
    };
    for (const chunkText of chunks) {
      const wavBuf = await generateWithRetry(() => requestTtsChunk(chunkText));
      wavParts.push(wavBuf);
    }
    const finalWav = concatWavBuffers(wavParts);
    return res.json({
      audioBase64: finalWav.toString("base64"),
      mimeType: "audio/wav",
      voiceName: selectedVoice
    });
  } catch (error) {
    console.error("Error in /api/tts:", error);
    const { status, message } = formatApiError(error, "Voice generation failed");
    return res.status(status).json({ error: message });
  }
});
app.post("/api/structure-document", async (req, res) => {
  try {
    const {
      bookTitle,
      candidateHeadings,
      paragraphPreviews,
      frontMatterSnippets,
      sampledSnippets,
      totalParagraphCount
    } = req.body;
    const ai = getAiClient();
    const prompt = `You are a scholarly publisher, master archivist, and academic editor. A student has imported an academic book or philosophy article into our dual-language reading studio.
Suggest clean chapter break locations and identify where front-matter (covers, copyright notices, library cataloging, dedications, table of contents) ends so the user can review and adjust them in the manuscript editor.

Book Title: ${bookTitle || "Untitled Academic Work"}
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
    const response = await generateWithRetry(
      () => ai.models.generateContent({
        model: TEXT_MODEL,
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: import_genai.Type.OBJECT,
            properties: {
              firstContentIndex: { type: import_genai.Type.INTEGER },
              frontMatterSummary: { type: import_genai.Type.STRING },
              chapters: {
                type: import_genai.Type.ARRAY,
                items: {
                  type: import_genai.Type.OBJECT,
                  properties: {
                    title: { type: import_genai.Type.STRING },
                    startParagraphIndex: { type: import_genai.Type.INTEGER }
                  },
                  required: ["title", "startParagraphIndex"]
                }
              }
            },
            required: ["firstContentIndex", "chapters"]
          }
        }
      })
    );
    const parsed = parseJsonResponse(response.text, {});
    return res.json(parsed);
  } catch (error) {
    console.error("Error in structure-document:", error);
    const { status, message } = formatApiError(error, "AI break suggestion failed");
    return res.status(status).json({ error: message });
  }
});
async function startServer() {
  const isProduction = process.env.NODE_ENV === "production";
  const port = process.env.PORT || 3e3;
  if (!isProduction) {
    const vite = await (0, import_vite.createServer)({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = import_path.default.resolve(__dirname, "dist");
    app.use(import_express.default.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(import_path.default.resolve(distPath, "index.html"));
    });
  }
  app.listen(port, () => {
    console.log(`InLine server running on http://localhost:${port}`);
  });
}
startServer();
