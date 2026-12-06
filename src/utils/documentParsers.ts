import JSZip from 'jszip';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import {
  Chapter,
  EditableParagraphBlock,
  Page,
  ParagraphPair,
  RawExtractedBlock,
  SentencePair,
  SubsectionChunkMode,
} from '../types';

// Configure pdfjs worker directly from local Vite bundled asset (100% reliable, zero CORS/CDN dependency)
try {
  if (typeof window !== 'undefined' && pdfjsLib) {
    pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;
  }
} catch (e) {
  console.warn('PDF.js worker setup note:', e);
}

export interface ParsedDocumentResult {
  title: string;
  author: string;
  chapters: Chapter[];
  rawParagraphs: string[];
  candidateHeadings: string[];
  totalWordCount: number;
  extractedBlocks: RawExtractedBlock[];
  detectionSource?: string;
}

export interface AutoSection {
  id: string;
  title: string;
  paragraphs: string[];
}

function makeBlockId(prefix: string, index: number): string {
  return `${prefix}-${index}-${Math.random().toString(36).substring(2, 7)}`;
}

function joinWrappedLines(lines: string[]): string {
  let result = '';
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;
    if (!result) {
      result = line;
      continue;
    }
    // Rejoin words broken by soft end-of-line hyphenation (e.g. "transcen-" + "dental")
    if (/[a-zA-Z]-$/.test(result) && /^[a-z]/.test(line)) {
      result = result.slice(0, -1) + line;
    } else {
      result = `${result} ${line}`;
    }
  }
  return result.replace(/\s+/g, ' ').trim();
}

function normalizeForMatch(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// 1. Helper: Split paragraph into grammatical sentences without severing abbreviations
export function splitIntoSentences(text: string): string[] {
  if (!text) return [];
  const protectedText = text
    .replace(/(§\s*[0-9]+[a-z]?)\./gi, '$1__DOT__')
    .replace(
      /\b(sec|sect|art|ch|prop|lem|schol|vol|pp|p|cf|dr|prof|st|no|chap|e\.g|i\.e|etc)\./gi,
      '$1__DOT__'
    )
    .replace(/\b([A-Z])\./g, '$1__DOT__');

  const matches = protectedText.match(/[^.!?]+[.!?]+(\s|$)|[^.!?]+$/g);
  if (!matches) return [text.trim()];

  return matches
    .map((s) => s.replace(/__DOT__/g, '.').trim())
    .filter((s) => s.length > 0);
}

// 2. Helper: Create ParagraphPair with sentences (preserves whole paragraph)
export function createParagraphPair(
  englishText: string,
  paragraphNumber: number,
  scholarlyFa = '',
  literalFa = ''
): ParagraphPair {
  const rawSentences = splitIntoSentences(englishText);
  const sentences: SentencePair[] = rawSentences.map((sent, idx) => ({
    id: `p${paragraphNumber}-s${idx + 1}`,
    english: sent,
    scholarlyFa: scholarlyFa || '',
    literalFa: literalFa || '',
  }));

  return {
    id: `para-${paragraphNumber}-${Math.random().toString(36).substring(2, 6)}`,
    paragraphNumber,
    englishText,
    scholarlyFa: scholarlyFa || '',
    literalFa: literalFa || '',
    sentences,
  };
}

// 3. NLP Pattern Matching & Structural Markers for Philosophical Segmentation
export interface StructuralMarker {
  type:
    | 'section_header'
    | 'dialectical_shift'
    | 'deductive_inference'
    | 'argument_progression'
    | 'thought_experiment'
    | 'conceptual_definition';
  label: string;
  matchedText: string;
}

export const MAJOR_CHAPTER_HEADING_REGEX =
  /^(#+\s+(.+)|chapter\s+([0-9ivxlcdm]+|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|first|second|third|fourth|fifth|sixth)\b|book\s+[0-9ivxlcdm]+\b|part\s+[0-9ivxlcdm]+\b|meditation\s+[0-9ivxlcdm]+\b|treatise\s+[0-9ivxlcdm]+\b|discourse\s+[0-9ivxlcdm]+\b|essay\s+[0-9ivxlcdm]+\b|dialogue\s+[0-9ivxlcdm]+\b|(introduction|preface|prologue|epilogue|conclusion|appendix|foreword)\b|[ivxlcdm]+\.\s+[A-Z])/i;

export const EXPLICIT_SECTION_REGEX =
  /^((§\s*[0-9]+[a-z]?[:\.]?)|(section\s+[0-9ivxlcdm]+[:\.]?)|(part\s+[0-9ivxlcdm]+[:\.]?)|(book\s+[0-9ivxlcdm]+[:\.]?)|(chapter\s+[0-9ivxlcdm]+[:\.]?)|(meditation\s+[0-9ivxlcdm]+[:\.]?)|(dialogue\s+[0-9ivxlcdm]+[:\.]?)|(article\s+[0-9]+[:\.]?)|(question\s+[0-9]+[:\.]?)|(thesis\s+[0-9]+[:\.]?)|([ivxlcdm]+\.\s+[a-z])|([a-z]\.\s+[a-z])|(proposition\s+[0-9ivxlcdm]+[:\.]?)|(scholium\s*[0-9ivxlcdm]*[:\.]?)|(corollar(y|ium)\s*[0-9ivxlcdm]*[:\.]?)|(lemma\s*[0-9ivxlcdm]*[:\.]?)|(axiom\s*[0-9ivxlcdm]*[:\.]?)|(definitio(n)?\s*[0-9ivxlcdm]*[:\.]?)|(objection\s*[0-9ivxlcdm]*[:\.]?)|(reply\s+to\s+objection\s*[0-9ivxlcdm]*[:\.]?)|(sed\s+contra[:\.]?)|(respondeo[:\.]?))\b/i;

export const DIALECTICAL_SHIFT_REGEX =
  /^(on\s+the\s+contrary|on\s+the\s+other\s+hand|against\s+this\s+(view|position|doctrine|account|argument)|however,\s+it\s+may\s+be\s+objected|it\s+might\s+be\s+objected\s+that|an\s+opponent\s+(might|would|could)\s+argue|to\s+this\s+objection\s+i\s+reply|critics\s+(contend|argue|maintain)\s+that|conversely|in\s+contrast|yet\s+it\s+(may\s+be|is)\s+argued|nevertheless,\s+one\s+might\s+object)\b/i;

export const DEDUCTIVE_INFERENCE_REGEX =
  /^(from\s+this\s+it\s+follows\s+(that|necessarily)|therefore,\s+we\s+(may|must)\s+conclude|consequently,\s+it\s+is\s+evident|hence\s+it\s+(follows|is\s+clear|appears)\s+that|we\s+are\s+thus\s+led\s+to\s+(the\s+conclusion|conclude)|this\s+leads\s+directly\s+to|it\s+follows\s+necessarily\s+that|in\s+conclusion,\s+we\s+have\s+shown)\b/i;

export const ARGUMENT_PROGRESSION_REGEX =
  /^(in\s+the\s+(first|second|third|fourth)\s+place|firstly,|secondly,|thirdly,|next,\s+let\s+us\s+consider|turning\s+now\s+to|let\s+us\s+now\s+examine|having\s+(established|demonstrated|examined)\s+that|it\s+remains\s+to\s+be\s+seen\s+whether|furthermore,\s+we\s+must|moreover,\s+it\s+should\s+be\s+noted)\b/i;

export const THOUGHT_EXPERIMENT_REGEX =
  /^(suppose\s+now\s+that|let\s+us\s+(imagine|suppose|assume)|consider,\s+for\s+instance|assume\s+for\s+the\s+sake\s+of\s+argument|if\s+we\s+consider\s+the\s+case\s+where|to\s+illustrate\s+this\s+point|imagine,\s+for\s+example)\b/i;

export const CONCEPT_DEFINITION_REGEX =
  /^(by\s+([a-zA-Z\s]+),\s+i\s+(mean|understand|denote)|we\s+must\s+first\s+define|the\s+term\s+([a-zA-Z\s]+)\s+signifies|what\s+is\s+meant\s+by\s+([a-zA-Z\s]+)\s+is)\b/i;

export const MODERATE_TRANSITION_REGEX =
  /^(now,\s+|moreover,\s+|furthermore,\s+|in\s+this\s+regard,\s+|indeed,\s+|as\s+we\s+have\s+seen,\s+|it\s+is\s+also\s+true\s+that)\b/i;

export function detectParagraphLogicalMarker(text: string): StructuralMarker | null {
  const trimmed = text.trim();
  if (trimmed.length < 4) return null;

  const m1 = trimmed.match(EXPLICIT_SECTION_REGEX);
  if (m1) return { type: 'section_header', label: m1[0], matchedText: m1[0] };

  const m2 = trimmed.match(DIALECTICAL_SHIFT_REGEX);
  if (m2) return { type: 'dialectical_shift', label: 'Dialectical Counter-Position', matchedText: m2[0] };

  const m3 = trimmed.match(DEDUCTIVE_INFERENCE_REGEX);
  if (m3) return { type: 'deductive_inference', label: 'Logical Deduction & Conclusion', matchedText: m3[0] };

  const m4 = trimmed.match(ARGUMENT_PROGRESSION_REGEX);
  if (m4) return { type: 'argument_progression', label: 'Argument Progression', matchedText: m4[0] };

  const m5 = trimmed.match(THOUGHT_EXPERIMENT_REGEX);
  if (m5) return { type: 'thought_experiment', label: 'Thought Experiment', matchedText: m5[0] };

  const m6 = trimmed.match(CONCEPT_DEFINITION_REGEX);
  if (m6) return { type: 'conceptual_definition', label: 'Conceptual Definition', matchedText: m6[0] };

  return null;
}

export function extractCoherentUnitTitle(
  paragraphs: ParagraphPair[],
  chapterTitle: string,
  unitNumber: number
): string {
  if (paragraphs.length === 0) return `${chapterTitle} — Section ${unitNumber}`;

  const firstPara = paragraphs[0];
  const firstSentence =
    firstPara.sentences[0]?.english || firstPara.englishText.split(/[.!?]/)[0] || '';
  const marker = detectParagraphLogicalMarker(firstPara.englishText);

  if (marker?.type === 'section_header') {
    let cleanHeader = firstSentence.replace(/^#+\s*/, '').trim();
    if (cleanHeader.length < 25 && firstPara.englishText.length > cleanHeader.length) {
      const fullOpening = firstPara.englishText.split(/\n/)[0].trim();
      cleanHeader = fullOpening.length <= 80 ? fullOpening : fullOpening.slice(0, 75).trim() + '...';
    }
    return cleanHeader.length <= 80 ? cleanHeader : cleanHeader.slice(0, 75).trim() + '...';
  }

  const words = firstSentence.split(/\s+/).slice(0, 6).join(' ');
  return `${chapterTitle} · Part ${unitNumber}: "${words}..."`;
}

// 4. Smart Heuristic: Segment Paragraphs Into Coherent Philosophical Units
export function segmentParagraphsIntoPhilosophicalUnits(
  paragraphs: ParagraphPair[],
  chapterTitle: string
): Page[] {
  if (paragraphs.length === 0) {
    return [
      {
        pageNumber: 1,
        titleEn: `${chapterTitle} — Section 1`,
        titleFa: 'بخش ۱',
        paragraphs: [],
        wordCount: 0,
        isRead: false,
      },
    ];
  }

  const pages: Page[] = [];
  let currentUnit: ParagraphPair[] = [];
  let currentWordCount = 0;
  let pageNumber = 1;

  const flushUnit = () => {
    if (currentUnit.length > 0) {
      const sectionTitle = extractCoherentUnitTitle(currentUnit, chapterTitle, pageNumber);
      pages.push({
        pageNumber,
        titleEn: sectionTitle,
        titleFa: `بخش ${pageNumber}`,
        paragraphs: [...currentUnit],
        wordCount: currentWordCount,
        isRead: false,
      });
      pageNumber++;
      currentUnit = [];
      currentWordCount = 0;
    }
  };

  for (let i = 0; i < paragraphs.length; i++) {
    const p = paragraphs[i];
    const pWordCount = p.englishText.trim().split(/\s+/).length;
    const marker = detectParagraphLogicalMarker(p.englishText);

    let shouldBreak = false;

    if (currentUnit.length > 0) {
      if (marker?.type === 'section_header') {
        shouldBreak = true;
      } else if (marker?.type === 'dialectical_shift') {
        shouldBreak = currentUnit.length >= 2 || currentWordCount >= 220;
      } else if (marker?.type === 'deductive_inference') {
        shouldBreak = currentUnit.length >= 2 || currentWordCount >= 250;
      } else if (
        marker?.type === 'argument_progression' ||
        marker?.type === 'thought_experiment' ||
        marker?.type === 'conceptual_definition'
      ) {
        shouldBreak = currentUnit.length >= 3 || currentWordCount >= 300;
      } else if (currentUnit.length >= 4 && currentWordCount >= 480) {
        if (MODERATE_TRANSITION_REGEX.test(p.englishText.trim())) {
          shouldBreak = true;
        }
      }

      if (currentUnit.length >= 6 || currentWordCount >= 850) {
        shouldBreak = true;
      }
    }

    if (shouldBreak) {
      flushUnit();
    }

    currentUnit.push(p);
    currentWordCount += pWordCount;
  }

  flushUnit();

  return pages.length > 0
    ? pages
    : [
        {
          pageNumber: 1,
          titleEn: chapterTitle,
          titleFa: 'بخش ۱',
          paragraphs,
          wordCount: paragraphs.reduce(
            (acc, p) => acc + p.englishText.trim().split(/\s+/).length,
            0
          ),
          isRead: false,
        },
      ];
}

// Fixed whole-paragraph chunking (e.g. 2 paragraphs per reading subsection)
export function chunkParagraphsIntoFixedUnits(
  paragraphs: ParagraphPair[],
  sectionTitle: string,
  chunkSize: number,
  startingPageNumber = 1
): Page[] {
  if (paragraphs.length === 0) return [];
  const safeSize = Math.max(1, Math.min(12, chunkSize));
  const pages: Page[] = [];
  let pageNumber = startingPageNumber;

  for (let i = 0; i < paragraphs.length; i += safeSize) {
    const slice = paragraphs.slice(i, i + safeSize);
    const totalSubParts = Math.ceil(paragraphs.length / safeSize);
    const subIdx = Math.floor(i / safeSize) + 1;
    const firstSentence =
      slice[0].sentences[0]?.english || slice[0].englishText.split(/[.!?]/)[0] || '';
    const snippet = firstSentence.split(/\s+/).slice(0, 5).join(' ');

    const titleEn =
      totalSubParts === 1
        ? sectionTitle
        : `${sectionTitle} · Part ${subIdx} of ${totalSubParts}${snippet ? ` ("${snippet}...")` : ''}`;

    pages.push({
      pageNumber,
      titleEn,
      titleFa: `بخش ${pageNumber}`,
      paragraphs: slice,
      wordCount: slice.reduce(
        (acc, p) => acc + p.englishText.trim().split(/\s+/).length,
        0
      ),
      isRead: false,
    });
    pageNumber++;
  }

  return pages;
}

// Backward-compatible alias for chunkParagraphsIntoPages
export function chunkParagraphsIntoPages(
  paragraphs: ParagraphPair[],
  chapterTitle: string,
  chunkSize?: number
): Page[] {
  if (chunkSize && chunkSize >= 1 && chunkSize <= 4) {
    return chunkParagraphsIntoFixedUnits(paragraphs, chapterTitle, chunkSize);
  }
  return segmentParagraphsIntoPhilosophicalUnits(paragraphs, chapterTitle);
}

// 5. Helper: Check if a text block is front matter
export function isFrontMatter(text: string): boolean {
  const t = text.trim();
  const lower = t.toLowerCase();

  if (
    /copyright\s*©|all rights reserved|isbn[\s:-]*[0-9]|library of congress|cataloging-in-publication|published by|printed in|paperback edition|cover design|printed and bound|typeset by/i.test(
      lower
    )
  ) {
    return true;
  }

  if (
    /^(cover|title page|copyright|half title|dedication|acknowledgments|acknowledgements|table of contents|contents|list of illustrations|list of figures)\b/i.test(
      lower
    ) &&
    t.length < 90
  ) {
    return true;
  }

  if (
    /^(dedicated to|to my|in memory of|for my wife|for my children|for my parents)\b/i.test(lower) &&
    t.length < 200
  ) {
    return true;
  }

  if (/((\.{3,}|_{3,}|\s{4,})\s*\d+)/.test(t) && t.length < 150) {
    return true;
  }

  if (
    t.length < 60 &&
    /^(cambridge university press|oxford university press|routledge|penguin classics|harvard university press|hackett publishing|routledge classics|routledge & kegan paul)/i.test(
      lower
    )
  ) {
    return true;
  }

  return false;
}

export function isBackMatterHeading(text: string): boolean {
  const t = text.trim();
  if (t.length > 90) return false;
  return /^(index|subject index|name index|author index|general index|analytical index|bibliography|selected bibliography|works cited|references|list of references|further reading|colophon|about the author|notes on the text|endnotes)\b/i.test(
    t
  );
}

// 6. Helper: Smart Multi-Chapter Segmentation
export function ensureMultiChapterDivision(
  rawChapters: { title: string; paragraphs: string[] }[],
  _bookTitle: string,
  _targetParas?: number
): { title: string; paragraphs: string[] }[] {
  const finalChapters: { title: string; paragraphs: string[] }[] = [];
  let chapterCounter = 1;

  rawChapters.forEach((rc) => {
    if (rc.paragraphs.length <= 14) {
      finalChapters.push({
        title: rc.title || `Chapter ${chapterCounter}`,
        paragraphs: rc.paragraphs,
      });
      chapterCounter++;
      return;
    }

    let currentChapterParas: string[] = [];
    let currentChapterTitle = rc.title || `Chapter ${chapterCounter}`;

    const flushChapter = () => {
      if (currentChapterParas.length > 0) {
        finalChapters.push({
          title: currentChapterTitle,
          paragraphs: [...currentChapterParas],
        });
        chapterCounter++;
        currentChapterParas = [];
      }
    };

    for (let i = 0; i < rc.paragraphs.length; i++) {
      const pStr = rc.paragraphs[i];
      const marker = detectParagraphLogicalMarker(pStr);

      const isMajorBoundary =
        marker?.type === 'section_header' ||
        /^(book|part|meditation|chapter|treatise|essay)\s+[0-9ivxlcdm]+/i.test(pStr.trim()) ||
        /^[ivxlcdm]+\.\s+[a-z]/i.test(pStr.trim());

      const hasDialecticalPivot =
        (marker?.type === 'dialectical_shift' || marker?.type === 'deductive_inference') &&
        currentChapterParas.length >= 8;

      if (currentChapterParas.length >= 6 && (isMajorBoundary || hasDialecticalPivot)) {
        flushChapter();
        const firstSentence = pStr.split(/[.!?]/)[0] || '';
        const titleSnippet = firstSentence.split(/\s+/).slice(0, 6).join(' ');
        currentChapterTitle = isMajorBoundary
          ? firstSentence.slice(0, 60).trim()
          : `Chapter ${chapterCounter}: ${titleSnippet ? `"${titleSnippet}..."` : ''}`;
      } else if (currentChapterParas.length >= 18) {
        flushChapter();
        const firstSentence = pStr.split(/[.!?]/)[0] || '';
        const titleSnippet = firstSentence.split(/\s+/).slice(0, 6).join(' ');
        currentChapterTitle = `Chapter ${chapterCounter}: ${titleSnippet ? `"${titleSnippet}..."` : ''}`;
      }

      currentChapterParas.push(pStr);
    }

    flushChapter();
  });

  return finalChapters.length > 0 ? finalChapters : rawChapters;
}

// 7. Advisory Break Suggester (Zero-Token Client Heuristic)
export function suggestBreakMarkers(
  blocks: EditableParagraphBlock[],
  bookTitle: string
): EditableParagraphBlock[] {
  if (blocks.length === 0) return blocks;

  const cleanHeadingTitle = (raw: string): string => {
    const firstLine = raw.split('\n')[0].replace(/^#+\s*/, '').trim();
    return firstLine.length <= 80 ? firstLine : firstLine.slice(0, 76).trim() + '...';
  };

  let firstContentIdx = 0;
  for (let i = 0; i < Math.min(blocks.length, 30); i++) {
    const b = blocks[i];
    if (isFrontMatter(b.text)) {
      firstContentIdx = i + 1;
      continue;
    }
    if (
      (b.headingHint || b.outlineLevel !== undefined) &&
      (MAJOR_CHAPTER_HEADING_REGEX.test(b.text.trim()) || b.outlineLevel === 0) &&
      !/contents/i.test(b.text)
    ) {
      firstContentIdx = i;
      break;
    }
    if (b.text.length > 140 && i > 0) {
      break;
    }
  }
  if (firstContentIdx >= blocks.length) firstContentIdx = 0;

  let chapterCount = 0;
  let blocksSinceLastBreak = 0;

  return blocks.map((block, idx) => {
    if (block.breakBefore && !block.breakBefore.isSuggestion) {
      blocksSinceLastBreak = 0;
      if (block.breakBefore.type === 'chapter') chapterCount++;
      return block;
    }

    const trimmed = block.text.trim();
    if (idx < firstContentIdx) {
      return { ...block, breakBefore: null };
    }

    const marker = detectParagraphLogicalMarker(trimmed);
    const isMajorHeading =
      block.outlineLevel === 0 ||
      (MAJOR_CHAPTER_HEADING_REGEX.test(trimmed) && trimmed.length < 130);
    const isSubHeading =
      block.outlineLevel === 1 ||
      ((block.headingHint || marker?.type === 'section_header') && !isMajorHeading);

    if (idx === firstContentIdx) {
      chapterCount++;
      blocksSinceLastBreak = 0;
      const suggestedTitle =
        block.outlineTitle ||
        (block.headingHint || isMajorHeading
          ? cleanHeadingTitle(trimmed)
          : `Chapter 1: ${bookTitle || 'Primary Text'}`);
      return {
        ...block,
        breakBefore: {
          type: 'chapter',
          title: suggestedTitle,
          isSuggestion: true,
        },
      };
    }

    if (isMajorHeading && blocksSinceLastBreak >= 1) {
      chapterCount++;
      blocksSinceLastBreak = 0;
      return {
        ...block,
        breakBefore: {
          type: 'chapter',
          title: block.outlineTitle || cleanHeadingTitle(trimmed),
          isSuggestion: true,
        },
      };
    }

    if (isSubHeading && blocksSinceLastBreak >= 1) {
      blocksSinceLastBreak = 0;
      return {
        ...block,
        breakBefore: {
          type: 'section',
          title: block.outlineTitle || cleanHeadingTitle(trimmed),
          isSuggestion: true,
        },
      };
    }

    if (
      (marker?.type === 'dialectical_shift' || marker?.type === 'deductive_inference') &&
      blocksSinceLastBreak >= 4
    ) {
      blocksSinceLastBreak = 0;
      const snippet = trimmed.split(/[.!?]/)[0].split(/\s+/).slice(0, 6).join(' ');
      return {
        ...block,
        breakBefore: {
          type: 'section',
          title: `${marker.label}: "${snippet}..."`,
          isSuggestion: true,
        },
      };
    }

    if (blocksSinceLastBreak >= 14 && blocks.length - idx >= 4) {
      chapterCount++;
      blocksSinceLastBreak = 0;
      const snippet = trimmed.split(/[.!?]/)[0].split(/\s+/).slice(0, 6).join(' ');
      return {
        ...block,
        breakBefore: {
          type: 'chapter',
          title: `Chapter ${chapterCount}: "${snippet}..."`,
          isSuggestion: true,
        },
      };
    }

    blocksSinceLastBreak++;
    return { ...block, breakBefore: null };
  });
}

// Seed initial breaks automatically from real PDF/EPUB outline metadata (or smart suggestions if none)
export function seedInitialBreaksFromBlocks(
  rawBlocks: RawExtractedBlock[],
  bookTitle: string
): EditableParagraphBlock[] {
  const base: EditableParagraphBlock[] = rawBlocks.map((rb) => ({
    ...rb,
    breakBefore: null,
  }));

  const hasOutlineMetadata = base.some((b) => b.outlineLevel !== undefined);
  if (!hasOutlineMetadata) {
    return suggestBreakMarkers(base, bookTitle);
  }

  let hasPlacedAnyChapter = false;
  return base.map((b) => {
    if (b.outlineLevel === undefined) return b;
    const label = b.outlineTitle || b.text.split('\n')[0].replace(/^#+\s*/, '').trim();
    if (isFrontMatter(label)) return b;

    if (b.outlineLevel === 0 || !hasPlacedAnyChapter) {
      hasPlacedAnyChapter = true;
      return {
        ...b,
        breakBefore: {
          type: 'chapter',
          title: label.slice(0, 90),
          isSuggestion: false,
        },
      };
    }

    return {
      ...b,
      breakBefore: {
        type: 'section',
        title: label.slice(0, 90),
        isSuggestion: false,
      },
    };
  });
}

// 8. AI Advisory Break Suggester
export async function requestAiBreakSuggestions(
  blocks: EditableParagraphBlock[],
  bookTitle: string
): Promise<{
  blocks: EditableParagraphBlock[];
  frontMatterSummary: string;
  firstContentIndex: number;
}> {
  if (blocks.length === 0) {
    throw new Error('No manuscript blocks available to analyze.');
  }

  const frontCount = Math.min(30, blocks.length);
  const frontMatterSnippets = blocks.slice(0, frontCount).map((b, index) => ({
    index,
    isHeadingHint: Boolean(b.headingHint),
    preview: b.text.slice(0, 100).replace(/\s+/g, ' '),
  }));

  const step = Math.max(8, Math.floor(blocks.length / 25));
  const sampledSnippets: { index: number; isHeadingHint: boolean; preview: string }[] = [];
  for (let i = 0; i < blocks.length; i += step) {
    sampledSnippets.push({
      index: i,
      isHeadingHint: Boolean(blocks[i].headingHint),
      preview: blocks[i].text.slice(0, 100).replace(/\s+/g, ' '),
    });
  }

  const candidateHeadings = blocks
    .map((b, index) =>
      b.headingHint || MAJOR_CHAPTER_HEADING_REGEX.test(b.text.trim())
        ? `[block ${index}] ${(b.outlineTitle || b.text).slice(0, 80).replace(/\s+/g, ' ')}`
        : null
    )
    .filter((x): x is string => Boolean(x))
    .slice(0, 50);

  const res = await fetch('/api/structure-document', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      bookTitle,
      candidateHeadings,
      frontMatterSnippets,
      sampledSnippets,
      totalParagraphCount: blocks.length,
    }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.error || `AI break suggestion failed (${res.status})`);
  }

  const firstContentIndex = Math.max(
    0,
    Math.min(Number(data.firstContentIndex) || 0, blocks.length - 1)
  );
  const chapters: { title: string; startParagraphIndex: number }[] = Array.isArray(data.chapters)
    ? data.chapters
    : [];

  const chapterMap = new Map<number, string>();
  chapters.forEach((ch) => {
    const idx = Math.max(0, Math.min(Number(ch.startParagraphIndex) || 0, blocks.length - 1));
    if (ch.title && !chapterMap.has(idx)) {
      chapterMap.set(idx, ch.title);
    }
  });

  if (!chapterMap.has(firstContentIndex)) {
    chapterMap.set(firstContentIndex, `Chapter 1: ${bookTitle || 'Primary Text'}`);
  }

  const updated = blocks.map((block, idx) => {
    if (block.breakBefore && !block.breakBefore.isSuggestion) {
      return block;
    }
    const suggestedTitle = chapterMap.get(idx);
    if (suggestedTitle) {
      return {
        ...block,
        breakBefore: {
          type: 'chapter' as const,
          title: suggestedTitle,
          isSuggestion: true,
        },
      };
    }
    return { ...block, breakBefore: null };
  });

  return {
    blocks: updated,
    frontMatterSummary:
      data.frontMatterSummary ||
      (firstContentIndex > 0
        ? `Suggested skipping blocks 1–${firstContentIndex} as front matter.`
        : 'Starting directly at block 1.'),
    firstContentIndex,
  };
}

// 9. Compile Human-Edited & Divided Blocks Into Structured Book Chapters + Subsections
// GUARANTEE: Every paragraph stays 100% intact. Fixed chunk sizes (e.g., 2 paragraphs/subsection) never split a paragraph.
export function compileEditableBlocksToChapters(
  blocks: EditableParagraphBlock[],
  bookTitle: string,
  chunkMode: SubsectionChunkMode = '2'
): { chapters: Chapter[]; totalWordCount: number } {
  const nonEmptyBlocks = blocks.filter((b) => b.text.trim().length > 0);
  if (nonEmptyBlocks.length === 0) {
    return { chapters: [], totalWordCount: 0 };
  }

  interface DraftBlockEntry {
    text: string;
    isDuplicateHeading: boolean;
  }
  interface DraftSection {
    title: string;
    entries: DraftBlockEntry[];
  }
  interface DraftChapter {
    title: string;
    hasExplicitSections: boolean;
    sections: DraftSection[];
  }

  const draftChapters: DraftChapter[] = [];
  let currentChapter: DraftChapter | null = null;
  let currentSection: DraftSection | null = null;

  const ensureChapter = (title?: string) => {
    if (!currentChapter) {
      currentChapter = {
        title: title || `Chapter ${draftChapters.length + 1}: ${bookTitle || 'Primary Text'}`,
        hasExplicitSections: false,
        sections: [],
      };
      draftChapters.push(currentChapter);
    }
    if (!currentSection) {
      currentSection = {
        title: currentChapter.title,
        entries: [],
      };
      currentChapter.sections.push(currentSection);
    }
  };

  for (let i = 0; i < nonEmptyBlocks.length; i++) {
    const b = nonEmptyBlocks[i];
    const confirmedBreak =
      b.breakBefore && !b.breakBefore.isSuggestion ? b.breakBefore : null;

    let isDuplicateHeading = false;

    if (confirmedBreak?.type === 'chapter') {
      const chTitle =
        confirmedBreak.title.trim() || `Chapter ${draftChapters.length + 1}`;
      currentChapter = {
        title: chTitle,
        hasExplicitSections: false,
        sections: [],
      };
      draftChapters.push(currentChapter);
      currentSection = {
        title: chTitle,
        entries: [],
      };
      currentChapter.sections.push(currentSection);
      if (
        b.headingHint &&
        b.text.length < 130 &&
        normalizeForMatch(b.text) === normalizeForMatch(chTitle)
      ) {
        isDuplicateHeading = true;
      }
    } else if (confirmedBreak?.type === 'section') {
      if (!currentChapter) {
        ensureChapter(`Chapter 1: ${bookTitle || 'Primary Text'}`);
      }
      currentChapter!.hasExplicitSections = true;
      const secTitle =
        confirmedBreak.title.trim() ||
        `${currentChapter!.title} · Section ${currentChapter!.sections.length + 1}`;
      if (currentSection && currentSection.entries.length === 0) {
        currentSection.title = secTitle;
      } else {
        currentSection = {
          title: secTitle,
          entries: [],
        };
        currentChapter!.sections.push(currentSection);
      }
      if (
        b.headingHint &&
        b.text.length < 130 &&
        normalizeForMatch(b.text) === normalizeForMatch(secTitle)
      ) {
        isDuplicateHeading = true;
      }
    } else {
      ensureChapter();
    }

    currentSection!.entries.push({
      text: b.text.trim(),
      isDuplicateHeading,
    });
  }

  let globalParaIndex = 1;
  let totalWordCount = 0;
  const fixedChunkSize =
    chunkMode === '2' ? 2 : chunkMode === '3' ? 3 : chunkMode === '4' ? 4 : null;

  const chapters: Chapter[] = draftChapters
    .map((dc, chIdx) => {
      const preparedSections = dc.sections
        .map((sec) => {
          const bodyOnly = sec.entries.filter((e) => !e.isDuplicateHeading);
          const finalEntries = bodyOnly.length > 0 ? bodyOnly : sec.entries;
          return {
            title: sec.title,
            paragraphs: finalEntries.map((e) => e.text),
          };
        })
        .filter((s) => s.paragraphs.length > 0);

      if (preparedSections.length === 0) return null;

      const pages: Page[] = [];

      if (fixedChunkSize !== null) {
        preparedSections.forEach((sec) => {
          const pairs = sec.paragraphs.map((pStr) => {
            totalWordCount += pStr.split(/\s+/).length;
            const pair = createParagraphPair(pStr, globalParaIndex);
            globalParaIndex++;
            return pair;
          });
          const chunked = chunkParagraphsIntoFixedUnits(
            pairs,
            sec.title,
            fixedChunkSize,
            pages.length + 1
          );
          pages.push(...chunked);
        });
      } else if (!dc.hasExplicitSections && preparedSections.length === 1) {
        const pairs = preparedSections[0].paragraphs.map((pStr) => {
          totalWordCount += pStr.split(/\s+/).length;
          const pair = createParagraphPair(pStr, globalParaIndex);
          globalParaIndex++;
          return pair;
        });
        if (pairs.length > 6) {
          pages.push(...segmentParagraphsIntoPhilosophicalUnits(pairs, dc.title));
        } else {
          pages.push({
            pageNumber: 1,
            titleEn: dc.title,
            titleFa: 'بخش ۱',
            paragraphs: pairs,
            wordCount: pairs.reduce(
              (acc, p) => acc + p.englishText.trim().split(/\s+/).length,
              0
            ),
            isRead: false,
          });
        }
      } else {
        preparedSections.forEach((sec, sIdx) => {
          const pairs = sec.paragraphs.map((pStr) => {
            totalWordCount += pStr.split(/\s+/).length;
            const pair = createParagraphPair(pStr, globalParaIndex);
            globalParaIndex++;
            return pair;
          });
          pages.push({
            pageNumber: sIdx + 1,
            titleEn: sec.title,
            titleFa: `بخش ${sIdx + 1}`,
            paragraphs: pairs,
            wordCount: pairs.reduce(
              (acc, p) => acc + p.englishText.trim().split(/\s+/).length,
              0
            ),
            isRead: false,
          });
        });
      }

      return {
        id: `ch-studio-${chIdx + 1}-${Date.now()}`,
        chapterNumber: chIdx + 1,
        titleEn: dc.title,
        titleFa: `فصل ${chIdx + 1}`,
        pages,
        isExpanded: chIdx === 0,
      } as Chapter;
    })
    .filter((ch): ch is Chapter => ch !== null);

  return { chapters, totalWordCount };
}

// 10. AI Smart Structuring Client Function (kept for backward compatibility)
export async function structureDocumentWithAi(
  bookTitle: string,
  paragraphs: string[],
  candidateHeadings: string[]
): Promise<{
  firstContentIndex: number;
  frontMatterSummary: string;
  chapters: Chapter[];
}> {
  if (paragraphs.length === 0) {
    throw new Error('No paragraphs available to structure.');
  }

  const editableBlocks: EditableParagraphBlock[] = paragraphs.map((text, idx) => ({
    id: makeBlockId('ai', idx),
    text,
    breakBefore: null,
  }));

  const { blocks, frontMatterSummary, firstContentIndex } = await requestAiBreakSuggestions(
    editableBlocks,
    bookTitle || candidateHeadings[0] || 'Imported Work'
  );

  const confirmed = blocks
    .slice(firstContentIndex)
    .map((b) => ({
      ...b,
      breakBefore: b.breakBefore ? { ...b.breakBefore, isSuggestion: false } : null,
    }));

  const { chapters } = compileEditableBlocksToChapters(confirmed, bookTitle, '2');

  return {
    firstContentIndex,
    frontMatterSummary,
    chapters,
  };
}

// 11. Parser: TXT or Markdown
export function parseTextOrMarkdown(
  rawText: string,
  fileName = 'Imported Reading'
): ParsedDocumentResult {
  const lines = rawText.split(/\r?\n/);
  let title = fileName.replace(/\.[^/.]+$/, '');
  let author = 'Academic Source';
  const totalWordCount = rawText.trim() ? rawText.trim().split(/\s+/).length : 0;

  interface RawChapter {
    title: string;
    paragraphs: string[];
  }

  let rawChapters: RawChapter[] = [];
  const candidateHeadings: string[] = [];
  const allRawParagraphs: string[] = [];
  const extractedBlocks: RawExtractedBlock[] = [];

  let currentChapterTitle = 'Chapter 1: Primary Text';
  let currentParagraphLines: string[] = [];
  let currentChapterParagraphs: string[] = [];

  const flushParagraph = () => {
    if (currentParagraphLines.length > 0) {
      const pText = joinWrappedLines(currentParagraphLines);
      if (pText.length > 0) {
        extractedBlocks.push({
          id: makeBlockId('txt', extractedBlocks.length),
          text: pText,
          headingHint: false,
        });
        if (pText.length > 25 && !isFrontMatter(pText)) {
          currentChapterParagraphs.push(pText);
          allRawParagraphs.push(pText);
        }
      }
      currentParagraphLines = [];
    }
  };

  const flushChapter = () => {
    flushParagraph();
    if (currentChapterParagraphs.length > 0) {
      rawChapters.push({
        title: currentChapterTitle,
        paragraphs: [...currentChapterParagraphs],
      });
      currentChapterParagraphs = [];
    }
  };

  const chapterRegex =
    /^(#+\s+(.+)|§\s*[0-9]+[a-z]?.*|chapter\s+([0-9ivxlcdm]+[:\s\-–—]?.*)|section\s+([0-9ivxlcdm]+[:\s\-–—]?.*)|book\s+([0-9ivxlcdm]+[:\s\-–—]?.*)|part\s+([0-9ivxlcdm]+[:\s\-–—]?.*)|meditation\s+([0-9ivxlcdm]+[:\s\-–—]?.*)|([ivxlcdm]+\.\s+[a-z\s]+))/i;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();

    if (i === 0 && line.startsWith('# ')) {
      title = line.replace(/^#\s+/, '').trim();
    }
    if (i < 5 && /^(by|author):\s*(.+)/i.test(line)) {
      const match = line.match(/^(by|author):\s*(.+)/i);
      if (match) author = match[2].trim();
    }

    if ((chapterRegex.test(line) || MAJOR_CHAPTER_HEADING_REGEX.test(line)) && line.length < 120) {
      flushChapter();
      const headingText = line.replace(/^#+\s*/, '').trim();
      currentChapterTitle = headingText;
      candidateHeadings.push(headingText);
      const isSectionOnly = /^§|^section\s+/i.test(headingText);
      extractedBlocks.push({
        id: makeBlockId('txt', extractedBlocks.length),
        text: headingText,
        headingHint: true,
        outlineLevel: isSectionOnly ? 1 : 0,
        outlineTitle: headingText,
      });
      continue;
    }

    if (line === '') {
      flushParagraph();
    } else {
      currentParagraphLines.push(line);
    }
  }

  flushChapter();

  if (extractedBlocks.length === 0) {
    throw new Error('No readable text found in this document.');
  }

  if (rawChapters.length === 0 && allRawParagraphs.length > 0) {
    rawChapters.push({
      title: title || 'Chapter 1: Primary Text',
      paragraphs: allRawParagraphs,
    });
  }

  rawChapters = ensureMultiChapterDivision(rawChapters, title, 8);

  let globalParaIndex = 1;
  const chapters: Chapter[] = rawChapters.map((rc, chIdx) => {
    const paragraphPairs = rc.paragraphs.map((p) => {
      const pair = createParagraphPair(p, globalParaIndex);
      globalParaIndex++;
      return pair;
    });

    const pages = chunkParagraphsIntoPages(paragraphPairs, rc.title, 3);

    return {
      id: `ch-${chIdx + 1}-${Date.now()}`,
      chapterNumber: chIdx + 1,
      titleEn: rc.title,
      titleFa: '',
      pages,
      isExpanded: chIdx === 0,
    };
  });

  return {
    title,
    author,
    chapters,
    rawParagraphs: allRawParagraphs,
    candidateHeadings,
    totalWordCount,
    extractedBlocks,
  };
}

// 12. Parser: DOCX
export async function parseDocxFile(file: File): Promise<ParsedDocumentResult> {
  const zip = await JSZip.loadAsync(file);
  const docXmlFile = zip.file('word/document.xml');

  if (!docXmlFile) {
    throw new Error('Invalid DOCX format: word/document.xml missing');
  }

  const xmlText = await docXmlFile.async('text');
  const parser = new DOMParser();
  const xmlDoc = parser.parseFromString(xmlText, 'application/xml');

  let author = 'Academic Source';
  let title = file.name.replace(/\.[^/.]+$/, '');

  const coreXmlFile = zip.file('docProps/core.xml');
  if (coreXmlFile) {
    try {
      const coreText = await coreXmlFile.async('text');
      const coreDoc = parser.parseFromString(coreText, 'application/xml');
      const titleElem = coreDoc.getElementsByTagName('dc:title')[0];
      const creatorElem = coreDoc.getElementsByTagName('dc:creator')[0];
      if (titleElem?.textContent?.trim()) title = titleElem.textContent.trim();
      if (creatorElem?.textContent?.trim()) author = creatorElem.textContent.trim();
    } catch (e) {
      console.warn('docProps parse note:', e);
    }
  }

  const pElements = Array.from(xmlDoc.getElementsByTagName('w:p'));
  interface RawDocxChapter {
    title: string;
    paragraphs: string[];
  }

  let rawChapters: RawDocxChapter[] = [];
  const candidateHeadings: string[] = [];
  const allRawParagraphs: string[] = [];
  const extractedBlocks: RawExtractedBlock[] = [];
  let currentChapterTitle = title;
  let currentParagraphs: string[] = [];

  pElements.forEach((p) => {
    const pStyle = p.getElementsByTagName('w:pStyle')[0];
    const val = pStyle?.getAttribute('w:val') || '';
    const isH1 = /heading1|title/i.test(val);
    const isHeading = /heading[1-4]|title|subtitle/i.test(val);

    const tElements = Array.from(p.getElementsByTagName('w:t'));
    const text = tElements.map((t) => t.textContent || '').join('').replace(/\s+/g, ' ').trim();

    if (!text) return;

    const headingHint =
      (isHeading && text.length < 130) ||
      (MAJOR_CHAPTER_HEADING_REGEX.test(text) && text.length < 110);

    extractedBlocks.push({
      id: makeBlockId('docx', extractedBlocks.length),
      text,
      headingHint,
      outlineLevel: headingHint ? (isH1 || MAJOR_CHAPTER_HEADING_REGEX.test(text) ? 0 : 1) : undefined,
      outlineTitle: headingHint ? text : undefined,
    });

    if (isFrontMatter(text)) return;

    if (headingHint) {
      if (currentParagraphs.length > 0) {
        rawChapters.push({
          title: currentChapterTitle,
          paragraphs: [...currentParagraphs],
        });
        currentParagraphs = [];
      }
      currentChapterTitle = text;
      candidateHeadings.push(text);
    } else {
      currentParagraphs.push(text);
      allRawParagraphs.push(text);
    }
  });

  if (currentParagraphs.length > 0) {
    rawChapters.push({
      title: currentChapterTitle,
      paragraphs: currentParagraphs,
    });
  }

  if (extractedBlocks.length === 0) {
    throw new Error('No readable text found in this DOCX file.');
  }

  if (rawChapters.length === 0) {
    rawChapters = [
      {
        title,
        paragraphs: extractedBlocks.map((b) => b.text),
      },
    ];
  }

  rawChapters = ensureMultiChapterDivision(rawChapters, title, 8);

  let globalParaIndex = 1;
  let totalWordCount = 0;

  const chapters: Chapter[] = rawChapters.map((rc, chIdx) => {
    const paragraphPairs = rc.paragraphs.map((p) => {
      totalWordCount += p.split(/\s+/).length;
      const pair = createParagraphPair(p, globalParaIndex);
      globalParaIndex++;
      return pair;
    });

    const pages = chunkParagraphsIntoPages(paragraphPairs, rc.title, 3);

    return {
      id: `ch-docx-${chIdx + 1}`,
      chapterNumber: chIdx + 1,
      titleEn: rc.title,
      titleFa: '',
      pages,
      isExpanded: chIdx === 0,
    };
  });

  if (totalWordCount === 0) {
    totalWordCount = extractedBlocks.reduce((acc, b) => acc + b.text.split(/\s+/).length, 0);
  }

  return {
    title,
    author,
    chapters,
    rawParagraphs: allRawParagraphs,
    candidateHeadings,
    totalWordCount,
    extractedBlocks,
  };
}

// Helper: Resolve relative EPUB zip paths cleanly (handles ../, %20, #fragment, and case fallback)
function resolveEpubZipFile(zip: JSZip, opfDir: string, rawHref: string): JSZip.JSZipObject | null {
  const noHash = rawHref.split('#')[0];
  let resolvedPath = noHash;
  try {
    const base = `https://epub.local/${opfDir.replace(/^\/+/, '')}`;
    resolvedPath = new URL(noHash, base).pathname.replace(/^\/+/, '');
  } catch {
    resolvedPath = (opfDir ? `${opfDir}${noHash}` : noHash).replace(/^\/+/, '');
  }

  const candidates = [
    resolvedPath,
    decodeURIComponent(resolvedPath),
    `${opfDir}${noHash}`.replace(/^\/+/, ''),
  ];

  for (const c of candidates) {
    const found = zip.file(c);
    if (found) return found;
  }

  const lowerTarget = decodeURIComponent(resolvedPath).toLowerCase();
  const key = Object.keys(zip.files).find((k) => k.toLowerCase() === lowerTarget);
  return key ? zip.file(key) : null;
}

// 13. Parser: EPUB (with relative path resolution + NCX/NAV TOC title mapping)
export async function parseEpubFile(file: File): Promise<ParsedDocumentResult> {
  const zip = await JSZip.loadAsync(file);
  const parser = new DOMParser();

  const containerFile = zip.file('META-INF/container.xml');
  if (!containerFile) {
    throw new Error('Invalid EPUB: META-INF/container.xml not found');
  }

  const containerXml = await containerFile.async('text');
  const containerDoc = parser.parseFromString(containerXml, 'application/xml');
  const rootfileElem = containerDoc.getElementsByTagName('rootfile')[0];
  const opfPath = rootfileElem?.getAttribute('full-path') || 'content.opf';
  const opfDir = opfPath.includes('/') ? opfPath.substring(0, opfPath.lastIndexOf('/') + 1) : '';

  const opfFile = zip.file(opfPath) || resolveEpubZipFile(zip, '', opfPath);
  if (!opfFile) {
    throw new Error(`Invalid EPUB: ${opfPath} not found`);
  }

  const opfXml = await opfFile.async('text');
  const opfDoc = parser.parseFromString(opfXml, 'application/xml');

  const titleElem = opfDoc.getElementsByTagName('dc:title')[0];
  const creatorElem = opfDoc.getElementsByTagName('dc:creator')[0];
  const title = titleElem?.textContent?.trim() || file.name.replace(/\.epub$/i, '');
  const author = creatorElem?.textContent?.trim() || 'Philosophical Author';

  const manifestItems: Record<string, { href: string; mediaType: string; properties: string }> = {};
  const itemElements = Array.from(opfDoc.getElementsByTagName('item'));
  itemElements.forEach((item) => {
    const id = item.getAttribute('id');
    const href = item.getAttribute('href');
    if (id && href) {
      manifestItems[id] = {
        href,
        mediaType: item.getAttribute('media-type') || '',
        properties: item.getAttribute('properties') || '',
      };
    }
  });

  // Extract TOC titles from toc.ncx or EPUB3 nav.xhtml if present
  const tocTitlesByHref: Record<string, string> = {};
  const ncxItem = Object.values(manifestItems).find(
    (m) => m.mediaType.includes('ncx') || m.href.toLowerCase().endsWith('.ncx')
  );
  if (ncxItem) {
    try {
      const ncxZip = resolveEpubZipFile(zip, opfDir, ncxItem.href);
      if (ncxZip) {
        const ncxDoc = parser.parseFromString(await ncxZip.async('text'), 'application/xml');
        const navPoints = Array.from(ncxDoc.getElementsByTagName('navPoint'));
        navPoints.forEach((np) => {
          const label = np.getElementsByTagName('text')[0]?.textContent?.replace(/\s+/g, ' ').trim();
          const src = np.getElementsByTagName('content')[0]?.getAttribute('src');
          if (label && src) {
            const cleanSrc = src.split('#')[0].toLowerCase();
            if (!tocTitlesByHref[cleanSrc]) tocTitlesByHref[cleanSrc] = label;
          }
        });
      }
    } catch {
      // ignore ncx parse error
    }
  }

  const navItem = Object.values(manifestItems).find((m) => m.properties.includes('nav'));
  if (navItem) {
    try {
      const navZip = resolveEpubZipFile(zip, opfDir, navItem.href);
      if (navZip) {
        const navDoc = parser.parseFromString(await navZip.async('text'), 'text/html');
        Array.from(navDoc.querySelectorAll('nav a[href]')).forEach((a) => {
          const label = a.textContent?.replace(/\s+/g, ' ').trim();
          const href = a.getAttribute('href');
          if (label && href) {
            const cleanHref = href.split('#')[0].toLowerCase();
            if (!tocTitlesByHref[cleanHref]) tocTitlesByHref[cleanHref] = label;
          }
        });
      }
    } catch {
      // ignore nav parse error
    }
  }

  const spineItemrefs = Array.from(opfDoc.getElementsByTagName('itemref'));
  const chapterHrefs = spineItemrefs
    .map((itemref) => manifestItems[itemref.getAttribute('idref') || '']?.href)
    .filter(Boolean);

  let rawChapters: { title: string; paragraphs: string[] }[] = [];
  const candidateHeadings: string[] = [];
  const allRawParagraphs: string[] = [];
  const extractedBlocks: RawExtractedBlock[] = [];
  let totalWordCount = 0;

  for (let i = 0; i < chapterHrefs.length; i++) {
    const rawHref = chapterHrefs[i];
    if (navItem && rawHref.split('#')[0] === navItem.href.split('#')[0]) continue;
    const chapterFile = resolveEpubZipFile(zip, opfDir, rawHref);
    if (!chapterFile) continue;

    const xhtmlText = await chapterFile.async('text');
    const xhtmlDoc = parser.parseFromString(xhtmlText, 'text/html');

    const baseHrefKey = rawHref.split('#')[0].split('/').pop()?.toLowerCase() || '';
    const tocMatchedTitle =
      tocTitlesByHref[rawHref.split('#')[0].toLowerCase()] ||
      Object.entries(tocTitlesByHref).find(([k]) => k.endsWith('/' + baseHrefKey) || k === baseHrefKey)?.[1];

    const h1 = xhtmlDoc.querySelector('h1, h2, h3, title');
    const domTitle = h1?.textContent?.replace(/\s+/g, ' ').trim();
    const chapterTitle =
      tocMatchedTitle || (domTitle && domTitle !== title ? domTitle : `Chapter ${i + 1}`);

    // Skip pure front-matter / cover / TOC spine documents automatically
    if (
      /^(cover|title page|half[- ]title|copyright|table of contents|contents|dedication|colophon)$/i.test(
        chapterTitle.trim()
      )
    ) {
      continue;
    }

    const blockNodes = Array.from(
      xhtmlDoc.querySelectorAll('h1, h2, h3, h4, p, blockquote, div.paragraph, li')
    );

    const spineParagraphs: string[] = [];
    let markedSpineChapterStart = false;

    blockNodes.forEach((node) => {
      // Skip nested block containers already covered
      if (node.tagName.toLowerCase() === 'li' && node.querySelector('p')) return;

      const text = node.textContent?.replace(/\s+/g, ' ').trim() || '';
      if (!text) return;
      const tag = node.tagName.toLowerCase();
      const isMajorTag = tag === 'h1' || tag === 'h2';
      const isHeadingTag = isMajorTag || tag === 'h3' || tag === 'h4';

      const prev = extractedBlocks[extractedBlocks.length - 1];
      if (prev && prev.text === text) return;

      let outlineLevel: 0 | 1 | undefined;
      let outlineTitle: string | undefined;

      if (isHeadingTag) {
        if (isMajorTag || !markedSpineChapterStart) {
          outlineLevel = 0;
          outlineTitle = chapterTitle;
          markedSpineChapterStart = true;
        } else {
          outlineLevel = 1;
          outlineTitle = text;
        }
      } else if (!markedSpineChapterStart && !isFrontMatter(text) && text.length > 25) {
        outlineLevel = 0;
        outlineTitle = chapterTitle;
        markedSpineChapterStart = true;
      }

      extractedBlocks.push({
        id: makeBlockId('epub', extractedBlocks.length),
        text,
        sourcePage: i + 1,
        headingHint: isHeadingTag,
        outlineLevel,
        outlineTitle,
      });

      if (!isHeadingTag && text.length > 25 && !isFrontMatter(text)) {
        spineParagraphs.push(text);
        allRawParagraphs.push(text);
        totalWordCount += text.split(/\s+/).length;
      }
    });

    if (spineParagraphs.length > 0) {
      candidateHeadings.push(chapterTitle);
      rawChapters.push({
        title: chapterTitle,
        paragraphs: spineParagraphs,
      });
    }
  }

  if (extractedBlocks.length === 0) {
    throw new Error('No textual content found in EPUB file.');
  }

  if (rawChapters.length === 0) {
    rawChapters = [
      {
        title,
        paragraphs: extractedBlocks.map((b) => b.text),
      },
    ];
  }

  rawChapters = ensureMultiChapterDivision(rawChapters, title, 8);

  let globalParaIndex = 1;
  const chapters: Chapter[] = rawChapters.map((rc, chIdx) => {
    const paragraphPairs = rc.paragraphs.map((p) => {
      const pair = createParagraphPair(p, globalParaIndex);
      globalParaIndex++;
      return pair;
    });

    const pages = chunkParagraphsIntoPages(paragraphPairs, rc.title, 3);

    return {
      id: `ch-epub-${chIdx + 1}`,
      chapterNumber: chIdx + 1,
      titleEn: rc.title,
      titleFa: '',
      pages,
      isExpanded: chIdx === 0,
    };
  });

  if (totalWordCount === 0) {
    totalWordCount = extractedBlocks.reduce((acc, b) => acc + b.text.split(/\s+/).length, 0);
  }

  return {
    title,
    author,
    chapters,
    rawParagraphs: allRawParagraphs,
    candidateHeadings,
    totalWordCount,
    extractedBlocks,
  };
}

interface PdfOutlineAnchor {
  title: string;
  pageNumber: number;
  level: 0 | 1;
}

async function extractPdfOutlineAnchors(pdf: any): Promise<PdfOutlineAnchor[]> {
  const anchors: PdfOutlineAnchor[] = [];
  try {
    const outline = await pdf.getOutline();
    if (!Array.isArray(outline) || outline.length === 0) return anchors;

    const walk = async (items: any[], depth: number) => {
      for (const item of items) {
        const title = typeof item?.title === 'string' ? item.title.replace(/\s+/g, ' ').trim() : '';
        if (title && item?.dest) {
          try {
            const dest =
              typeof item.dest === 'string' ? await pdf.getDestination(item.dest) : item.dest;
            if (Array.isArray(dest) && dest[0]) {
              const pageIdx = await pdf.getPageIndex(dest[0]);
              if (typeof pageIdx === 'number' && pageIdx >= 0) {
                anchors.push({
                  title,
                  pageNumber: pageIdx + 1,
                  level: depth === 0 ? 0 : 1,
                });
              }
            }
          } catch {
            // skip unresolvable destination
          }
        }
        if (Array.isArray(item?.items) && item.items.length > 0 && depth < 1) {
          await walk(item.items, depth + 1);
        }
      }
    };

    await walk(outline, 0);
  } catch (e) {
    console.warn('PDF outline extraction note:', e);
  }
  return anchors;
}

// 14. Parser: PDF with Embedded Bookmark Anchors, Two-Column Ordering, Header/Footer Stripping & Cross-Page Paragraph Stitching
export async function parsePdfFile(file: File): Promise<ParsedDocumentResult> {
  const arrayBuffer = await file.arrayBuffer();

  const loadingTask = pdfjsLib.getDocument({
    data: new Uint8Array(arrayBuffer),
    useSystemFonts: true,
  });

  const pdf = await loadingTask.promise;
  const numPages = pdf.numPages;

  let title = file.name.replace(/\.pdf$/i, '');
  let author = 'Academic Publication / PDF';

  try {
    const meta = await pdf.getMetadata();
    const info = meta?.info as any;
    if (info?.Title && typeof info.Title === 'string' && info.Title.trim().length > 2) {
      title = info.Title.trim();
    }
    if (info?.Author && typeof info.Author === 'string' && info.Author.trim().length > 2) {
      author = info.Author.trim();
    }
  } catch (e) {
    console.warn('PDF metadata read note:', e);
  }

  const outlineAnchors = await extractPdfOutlineAnchors(pdf);

  const chapterHeadingRegex =
    /^(chapter|section|book|part|meditation|essay|treatise|dialogue|discourse|division)\s+([0-9ivxlcdm]+|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth)\b|^§\s*[0-9]+[a-z]?|^[ivxlcdm]+\.\s+[A-Z]|^(introduction|preface|prologue|epilogue|conclusion|appendix|foreword|contents|table of contents)\b/i;

  interface PdfLine {
    text: string;
    fontSize: number;
    x: number;
    y: number;
    isHeader: boolean;
    isTinyFootnote: boolean;
  }

  interface PageExtractedLines {
    pageNumber: number;
    columns: PdfLine[][];
    medianFontSize: number;
  }

  const allPagesLines: PageExtractedLines[] = [];
  const edgeTextFrequency = new Map<string, number>();

  const normalizeEdgeText = (s: string) =>
    s
      .replace(/\d+/g, '')
      .replace(/[|•·—–-]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase();

  // Pass 1: Extract columns & lines per page, track repeated running headers/footers
  for (let pageNum = 1; pageNum <= numPages; pageNum++) {
    const page = await pdf.getPage(pageNum);
    const textContent = await page.getTextContent();
    const items = textContent.items as any[];

    if (items.length === 0) continue;

    const textItems = items
      .filter((it) => it.str && typeof it.str === 'string' && it.str.trim().length > 0)
      .map((it) => ({
        text: it.str.trim(),
        x: it.transform ? Number(it.transform[4]) : 0,
        y: it.transform ? Number(it.transform[5]) : 0,
        width: typeof it.width === 'number' ? it.width : 0,
        fontSize: it.transform ? Math.abs(Number(it.transform[0])) || 12 : 12,
      }));

    if (textItems.length === 0) continue;

    const fontSizes = textItems.map((it) => it.fontSize).sort((a, b) => a - b);
    const medianFontSize = fontSizes[Math.floor(fontSizes.length / 2)] || 12;
    const minY = Math.min(...textItems.map((i) => i.y));
    const maxY = Math.max(...textItems.map((i) => i.y));
    const minX = Math.min(...textItems.map((i) => i.x));
    const maxX = Math.max(...textItems.map((i) => i.x + i.width));
    const pageMidX = (minX + maxX) / 2;

    // Detect clean two-column layout
    const leftItems = textItems.filter((it) => it.x + it.width < pageMidX - 6);
    const rightItems = textItems.filter((it) => it.x > pageMidX + 6);
    const bridgingItems = textItems.filter(
      (it) => it.x < pageMidX - 6 && it.x + it.width > pageMidX + 6
    );
    const isTwoColumn =
      maxX - minX > 240 &&
      leftItems.length >= 12 &&
      rightItems.length >= 12 &&
      bridgingItems.length / textItems.length < 0.08;

    const rawColumnBuckets = isTwoColumn
      ? [
          textItems.filter((it) => it.x + it.width / 2 <= pageMidX),
          textItems.filter((it) => it.x + it.width / 2 > pageMidX),
        ]
      : [textItems];

    const pageColumns: PdfLine[][] = [];

    for (const bucket of rawColumnBuckets) {
      if (bucket.length === 0) continue;
      bucket.sort((a, b) => b.y - a.y || a.x - b.x);

      const lines: PdfLine[] = [];
      let currentLineItems: typeof textItems = [];
      let currentY = bucket[0].y;

      const pushLine = (lineItems: typeof textItems, yVal: number) => {
        if (lineItems.length === 0) return;
        const sorted = [...lineItems].sort((a, b) => a.x - b.x);
        const lineStr = sorted
          .map((i) => i.text)
          .join(' ')
          .replace(/\s+/g, ' ')
          .trim();
        if (!lineStr) return;

        const lineFontSize = sorted[0].fontSize;
        const lineLeftX = sorted[0].x;
        const isBottomArea = maxY > minY && (yVal - minY) / (maxY - minY) < 0.22;
        const isTinyFootnote =
          isBottomArea &&
          lineFontSize <= medianFontSize * 0.84 &&
          /^(\d{1,3}|\*|†)\s+[A-Z"'(]/.test(lineStr);

        const isHeader =
          !isTinyFootnote &&
          (lineFontSize >= medianFontSize * 1.15 ||
            chapterHeadingRegex.test(lineStr) ||
            (lineStr === lineStr.toUpperCase() &&
              lineStr.length >= 4 &&
              lineStr.length < 65 &&
              !/[0-9]/.test(lineStr) &&
              !/[.!?]$/.test(lineStr))) &&
          lineStr.length < 100 &&
          !lineStr.endsWith(',') &&
          !lineStr.endsWith(';');

        lines.push({
          text: lineStr,
          fontSize: lineFontSize,
          x: lineLeftX,
          y: yVal,
          isHeader,
          isTinyFootnote,
        });
      };

      bucket.forEach((it) => {
        if (Math.abs(it.y - currentY) <= 3.5) {
          currentLineItems.push(it);
        } else {
          pushLine(currentLineItems, currentY);
          currentLineItems = [it];
          currentY = it.y;
        }
      });
      pushLine(currentLineItems, currentY);

      if (lines.length > 0) {
        pageColumns.push(lines);
        // Sample top & bottom edge lines for repeated running-header detection
        const edgeIndices = new Set([0, 1, lines.length - 2, lines.length - 1]);
        edgeIndices.forEach((idx) => {
          const ln = lines[idx];
          if (ln && ln.text.length < 85) {
            const norm = normalizeEdgeText(ln.text);
            if (norm.length >= 2) {
              edgeTextFrequency.set(norm, (edgeTextFrequency.get(norm) || 0) + 1);
            }
          }
        });
      }
    }

    if (pageColumns.length > 0) {
      allPagesLines.push({ pageNumber: pageNum, columns: pageColumns, medianFontSize });
    }
  }

  const repeatThreshold = Math.max(3, Math.floor(numPages * 0.25));

  interface ExtractedItem {
    text: string;
    pageNumber: number;
    isHeading: boolean;
  }

  const extractedItems: ExtractedItem[] = [];
  const candidateHeadings: string[] = [];

  let ongoingParagraphLines: string[] = [];
  let ongoingStartPage = 1;

  const flushOngoing = () => {
    if (ongoingParagraphLines.length === 0) return;
    const pText = joinWrappedLines(ongoingParagraphLines);
    if (pText.length > 0) {
      extractedItems.push({
        text: pText,
        pageNumber: ongoingStartPage,
        isHeading: false,
      });
    }
    ongoingParagraphLines = [];
  };

  // Pass 2: Filter noise & assemble clean paragraphs across columns/pages
  for (const pageObj of allPagesLines) {
    const { pageNumber: pageNum, columns, medianFontSize } = pageObj;

    for (const lines of columns) {
      const filteredLines = lines.filter((line, idx) => {
        if (line.isTinyFootnote) return false;
        const isEdge = idx <= 1 || idx >= lines.length - 2;
        if (isEdge) {
          const trimmed = line.text.trim();
          const isLonePageNum = /^(\d{1,4}|[ivxlcdm]{1,6})$/i.test(trimmed);
          if (isLonePageNum) return false;
          const norm = normalizeEdgeText(trimmed);
          if (norm && (edgeTextFrequency.get(norm) || 0) >= repeatThreshold) {
            return false;
          }
        }
        return true;
      });

      if (filteredLines.length === 0) continue;

      const lineDeltas: number[] = [];
      for (let i = 0; i < filteredLines.length - 1; i++) {
        const delta = Math.abs(filteredLines[i].y - filteredLines[i + 1].y);
        if (delta > 3 && delta < 50) lineDeltas.push(delta);
      }
      lineDeltas.sort((a, b) => a - b);
      const medianLineDelta =
        lineDeltas[Math.floor(lineDeltas.length / 2)] || medianFontSize * 1.25;

      const bodyLengths = filteredLines
        .filter((l) => !l.isHeader && l.text.length > 20)
        .map((l) => l.text.length)
        .sort((a, b) => a - b);
      const medianLineChars =
        bodyLengths[Math.floor(bodyLengths.length * 0.65)] || 68;

      const leftMargins = filteredLines
        .filter((l) => !l.isHeader)
        .map((l) => l.x)
        .sort((a, b) => a - b);
      const bodyLeftX = leftMargins[Math.floor(leftMargins.length * 0.25)] ?? 0;

      for (let lIdx = 0; lIdx < filteredLines.length; lIdx++) {
        const line = filteredLines[lIdx];
        const nextLine = filteredLines[lIdx + 1];

        if (line.isHeader) {
          flushOngoing();
          candidateHeadings.push(line.text);
          extractedItems.push({ text: line.text, pageNumber: pageNum, isHeading: true });
          continue;
        }

        if (ongoingParagraphLines.length === 0) {
          ongoingStartPage = pageNum;
        }
        ongoingParagraphLines.push(line.text);

        const endsWithSentencePunct = /[.!?]["'”’\)]?$/.test(line.text.trim());
        const hasVerticalGap = nextLine
          ? Math.abs(line.y - nextLine.y) > medianLineDelta * 1.18
          : false;
        const hasNextIndent = nextLine
          ? nextLine.x - bodyLeftX > medianFontSize * 0.85
          : false;
        const isVisuallyShortLine =
          line.text.length < medianLineChars * 0.74;
        const isLastLineInColumn = lIdx === filteredLines.length - 1;

        if (
          endsWithSentencePunct &&
          (hasVerticalGap ||
            hasNextIndent ||
            isVisuallyShortLine ||
            (isLastLineInColumn && line.text.length < medianLineChars * 0.82))
        ) {
          flushOngoing();
        } else if (hasVerticalGap && line.text.length < medianLineChars * 0.65) {
          flushOngoing();
        }
      }
    }
  }

  flushOngoing();

  if (extractedItems.length === 0) {
    throw new Error(
      'No readable text could be extracted from this PDF. Please verify it contains selectable text, not scanned images.'
    );
  }

  // Build RawExtractedBlock list and attach real PDF outline bookmarks or printed TOC matches
  const extractedBlocks: RawExtractedBlock[] = extractedItems.map((item, idx) => ({
    id: makeBlockId('pdf', idx),
    text: item.text,
    sourcePage: item.pageNumber,
    headingHint: item.isHeading,
  }));

  let detectionSource = 'Document Headings';

  if (outlineAnchors.length > 0) {
    detectionSource = 'PDF Bookmarks';
    outlineAnchors.forEach((anchor) => {
      const normAnchor = normalizeForMatch(anchor.title);
      if (!normAnchor || isFrontMatter(anchor.title)) return;

      let matchIdx = extractedBlocks.findIndex(
        (b) =>
          b.sourcePage !== undefined &&
          Math.abs(b.sourcePage - anchor.pageNumber) <= 1 &&
          (normalizeForMatch(b.text) === normAnchor ||
            normalizeForMatch(b.text).startsWith(normAnchor) ||
            (normAnchor.length > 5 && normalizeForMatch(b.text).includes(normAnchor)))
      );

      if (matchIdx === -1) {
        matchIdx = extractedBlocks.findIndex(
          (b) => b.sourcePage === anchor.pageNumber && b.outlineLevel === undefined
        );
      }

      if (matchIdx !== -1) {
        extractedBlocks[matchIdx] = {
          ...extractedBlocks[matchIdx],
          headingHint: true,
          outlineLevel: anchor.level,
          outlineTitle: anchor.title,
        };
        if (!candidateHeadings.includes(anchor.title)) {
          candidateHeadings.push(anchor.title);
        }
      }
    });
  } else {
    // Fallback: Scan opening pages (1..25) for a printed Table of Contents
    const printedTocEntries: string[] = [];
    let tocEndPage = 0;
    let inTocRegion = false;

    for (const pageObj of allPagesLines.slice(0, 25)) {
      const flatLines = pageObj.columns.flat();
      for (const ln of flatLines) {
        const txt = ln.text.trim();
        if (/^(table of contents|contents)$/i.test(txt)) {
          inTocRegion = true;
          tocEndPage = pageObj.pageNumber;
          continue;
        }
        const tocMatch = txt.match(
          /^(.{3,85}?)(?:\s*\.{2,}\s*|\s{3,})(\d{1,4}|[ivxlcdm]{1,6})$/i
        );
        if (tocMatch) {
          inTocRegion = true;
          tocEndPage = pageObj.pageNumber;
          const entryTitle = tocMatch[1].replace(/\.+$/, '').trim();
          if (
            entryTitle.length >= 3 &&
            !isFrontMatter(entryTitle) &&
            !isBackMatterHeading(entryTitle)
          ) {
            printedTocEntries.push(entryTitle);
          }
        } else if (
          inTocRegion &&
          pageObj.pageNumber <= tocEndPage + 2 &&
          /^(chapter|part|book|section|introduction|preface|epilogue|conclusion|appendix|\d+\.|[ivxlcdm]+\.)\s+/i.test(
            txt
          ) &&
          txt.length < 95
        ) {
          const cleaned = txt.replace(/\s+(\d{1,4}|[ivxlcdm]{1,6})$/i, '').trim();
          if (cleaned.length >= 3 && !isFrontMatter(cleaned) && !isBackMatterHeading(cleaned)) {
            printedTocEntries.push(cleaned);
            tocEndPage = pageObj.pageNumber;
          }
        }
      }
    }

    if (printedTocEntries.length >= 2) {
      detectionSource = 'Printed Table of Contents';
      let searchCursor = Math.max(
        0,
        extractedBlocks.findIndex((b) => (b.sourcePage || 1) > tocEndPage)
      );

      for (const entry of printedTocEntries) {
        const normEntry = normalizeForMatch(entry);
        if (normEntry.length < 3) continue;

        let foundIdx = -1;
        for (let bi = searchCursor; bi < extractedBlocks.length; bi++) {
          const normBlock = normalizeForMatch(extractedBlocks[bi].text);
          if (
            normBlock === normEntry ||
            (extractedBlocks[bi].text.length < 130 && normBlock.includes(normEntry)) ||
            (normEntry.length >= 8 && normBlock.startsWith(normEntry))
          ) {
            foundIdx = bi;
            break;
          }
        }

        if (foundIdx !== -1) {
          extractedBlocks[foundIdx] = {
            ...extractedBlocks[foundIdx],
            headingHint: true,
            outlineLevel: 0,
            outlineTitle: entry,
          };
          searchCursor = foundIdx + 1;
          if (!candidateHeadings.includes(entry)) {
            candidateHeadings.push(entry);
          }
        }
      }
    }
  }

  // Build default structured chapters (used as fallback / initial summary)
  const cleanItems = extractedItems.filter((it) => !isFrontMatter(it.text));
  let rawChapters: { title: string; paragraphs: string[] }[] = [];
  let currentChapterTitle = '';
  let currentChapterParagraphs: string[] = [];

  const flushChapter = () => {
    if (currentChapterParagraphs.length > 0) {
      rawChapters.push({
        title: currentChapterTitle || `Chapter ${rawChapters.length + 1}`,
        paragraphs: [...currentChapterParagraphs],
      });
      currentChapterParagraphs = [];
    }
  };

  const allRawParagraphs: string[] = [];
  cleanItems.forEach((item) => {
    if (item.isHeading) {
      flushChapter();
      currentChapterTitle = item.text;
    } else if (item.text.length > 25) {
      currentChapterParagraphs.push(item.text);
      allRawParagraphs.push(item.text);
    }
  });
  flushChapter();

  if (rawChapters.length === 0 && extractedBlocks.length > 0) {
    rawChapters = [
      {
        title: title || 'Chapter 1',
        paragraphs: extractedBlocks.map((b) => b.text),
      },
    ];
  }

  rawChapters = ensureMultiChapterDivision(rawChapters, title, 8);

  let globalParaIndex = 1;
  let totalWordCount = 0;

  const chapters: Chapter[] = rawChapters.map((rc, chIdx) => {
    const paragraphPairs = rc.paragraphs.map((p) => {
      totalWordCount += p.split(/\s+/).length;
      const pair = createParagraphPair(p, globalParaIndex);
      globalParaIndex++;
      return pair;
    });

    const pages = chunkParagraphsIntoPages(paragraphPairs, rc.title, 3);

    return {
      id: `ch-pdf-${chIdx + 1}-${Date.now()}`,
      chapterNumber: chIdx + 1,
      titleEn: rc.title,
      titleFa: '',
      pages,
      isExpanded: chIdx === 0,
    };
  });

  if (totalWordCount === 0) {
    totalWordCount = extractedBlocks.reduce((acc, b) => acc + b.text.split(/\s+/).length, 0);
  }

  return {
    title,
    author,
    chapters,
    rawParagraphs: allRawParagraphs,
    candidateHeadings,
    totalWordCount,
    extractedBlocks,
    detectionSource,
  };
}

// 15. Automatic Pipeline: Remove unnecessary front/back matter, recognize original sections, prepare for 3-paragraph division
export function autoBuildBookSections(parsed: ParsedDocumentResult): {
  sections: AutoSection[];
  removedFrontCount: number;
  removedBackCount: number;
  removedSummary: string;
  detectionSource: string;
} {
  const blocks = parsed.extractedBlocks || [];
  if (blocks.length === 0) {
    return {
      sections: [],
      removedFrontCount: 0,
      removedBackCount: 0,
      removedSummary: '',
      detectionSource: parsed.detectionSource || 'Document Headings',
    };
  }

  // 1. Locate end of front-matter
  let startIdx = 0;
  const firstOutlineIdx = blocks.findIndex(
    (b) =>
      b.outlineLevel === 0 &&
      !isFrontMatter(b.outlineTitle || b.text) &&
      !/^(cover|title|copyright|contents)/i.test((b.outlineTitle || b.text).trim())
  );

  if (firstOutlineIdx >= 0 && firstOutlineIdx < Math.floor(blocks.length * 0.45)) {
    startIdx = firstOutlineIdx;
  } else {
    for (let i = 0; i < Math.min(blocks.length, 35); i++) {
      const b = blocks[i];
      if (isFrontMatter(b.text)) {
        startIdx = i + 1;
        continue;
      }
      if (
        b.headingHint &&
        MAJOR_CHAPTER_HEADING_REGEX.test(b.text.trim()) &&
        !/contents/i.test(b.text)
      ) {
        startIdx = i;
        break;
      }
      if (b.text.length > 160 && i > 0) {
        break;
      }
    }
  }
  if (startIdx >= blocks.length) startIdx = 0;

  // 2. Locate start of trailing back-matter (Index, Bibliography, Works Cited, etc. in final 35%)
  let endIdx = blocks.length;
  const backSearchFloor = Math.floor(blocks.length * 0.65);
  for (let i = backSearchFloor; i < blocks.length; i++) {
    const label = blocks[i].outlineTitle || blocks[i].text;
    if (isBackMatterHeading(label) && (blocks[i].headingHint || label.length < 70)) {
      endIdx = i;
      break;
    }
  }
  if (endIdx <= startIdx) endIdx = blocks.length;

  const removedFrontCount = startIdx;
  const removedBackCount = blocks.length - endIdx;
  const workingBlocks = blocks.slice(startIdx, endIdx);
  const hasExplicitOutline = workingBlocks.some((wb) => wb.outlineLevel === 0);

  // 3. Group into authentic book sections
  const sections: AutoSection[] = [];
  let currentTitle = parsed.title || 'Chapter 1';
  let currentParas: string[] = [];

  const flushSection = () => {
    if (currentParas.length > 0) {
      sections.push({
        id: `sec-${sections.length + 1}-${Date.now()}`,
        title: currentTitle,
        paragraphs: [...currentParas],
      });
      currentParas = [];
    }
  };

  for (let i = 0; i < workingBlocks.length; i++) {
    const b = workingBlocks[i];
    const trimmed = b.text.trim();
    if (!trimmed || isFrontMatter(trimmed)) continue;

    const isVisualLargerHeading =
      !hasExplicitOutline &&
      Boolean(b.headingHint) &&
      trimmed.length >= 3 &&
      trimmed.length <= 95 &&
      !/[.,;!?]$/.test(trimmed) &&
      (currentParas.length >= 2 || (sections.length === 0 && currentParas.length === 0));

    const isChapterHeading =
      b.outlineLevel === 0 ||
      (b.headingHint &&
        trimmed.length < 130 &&
        (MAJOR_CHAPTER_HEADING_REGEX.test(trimmed) || b.outlineLevel === 1)) ||
      isVisualLargerHeading;

    if (isChapterHeading) {
      flushSection();
      currentTitle = (b.outlineTitle || trimmed).replace(/^#+\s*/, '').slice(0, 100);
      const normBlock = normalizeForMatch(trimmed);
      const normOutline = b.outlineTitle ? normalizeForMatch(b.outlineTitle) : '';
      const isStandaloneHeadingBlock =
        !b.outlineTitle ||
        normBlock === normOutline ||
        (Boolean(b.headingHint) &&
          trimmed.length < 110 &&
          (normBlock.includes(normOutline) || normOutline.includes(normBlock)));
      if (!isStandaloneHeadingBlock && trimmed.length >= 25) {
        currentParas.push(trimmed);
      }
      continue;
    }

    // Filter out tiny stray lines (< 15 chars)
    if (trimmed.length < 15) continue;
    currentParas.push(trimmed);
  }
  flushSection();

  // If no sections were created, fall back to all non-front blocks
  if (sections.length === 0) {
    const fallbackParas = workingBlocks
      .map((b) => b.text.trim())
      .filter((t) => t.length >= 15 && !isFrontMatter(t));
    if (fallbackParas.length > 0) {
      sections.push({
        id: `sec-1-${Date.now()}`,
        title: parsed.title || 'Chapter 1',
        paragraphs: fallbackParas,
      });
    }
  }

  // If entire book landed in 1 huge monolithic section (> 18 paragraphs), apply clean multi-chapter segmentation
  const finalRaw =
    sections.length === 1 && sections[0].paragraphs.length > 18
      ? ensureMultiChapterDivision(
          sections.map((s) => ({ title: s.title, paragraphs: s.paragraphs })),
          parsed.title
        ).map((rc, idx) => ({
          id: `sec-auto-${idx + 1}-${Date.now()}`,
          title: rc.title,
          paragraphs: rc.paragraphs,
        }))
      : sections;

  const summaryParts: string[] = [];
  if (removedFrontCount > 0) {
    summaryParts.push(`skipped ${removedFrontCount} front-matter block${removedFrontCount === 1 ? '' : 's'}`);
  }
  if (removedBackCount > 0) {
    summaryParts.push(`trimmed ${removedBackCount} back-matter block${removedBackCount === 1 ? '' : 's'}`);
  }

  return {
    sections: finalRaw,
    removedFrontCount,
    removedBackCount,
    removedSummary:
      summaryParts.length > 0
        ? `Automatically ${summaryParts.join(' and ')}.`
        : 'Extracted primary book content cleanly.',
    detectionSource: parsed.detectionSource || 'Document Headings',
  };
}

export async function refineAutoSectionsWithAi(
  parsed: ParsedDocumentResult,
  bookTitle: string
): Promise<{ sections: AutoSection[]; summary: string }> {
  const blocks = (parsed.extractedBlocks || []).filter(
    (b) => b.text.trim().length > 0 && !isFrontMatter(b.text)
  );
  if (blocks.length === 0) {
    throw new Error('No extracted paragraphs available for AI section detection.');
  }

  const editableBlocks: EditableParagraphBlock[] = blocks.map((b) => ({
    id: b.id,
    text: b.text,
    sourcePage: b.sourcePage,
    headingHint: b.headingHint,
    outlineLevel: b.outlineLevel,
    outlineTitle: b.outlineTitle,
    breakBefore: null,
  }));

  const { blocks: aiBlocks, frontMatterSummary, firstContentIndex } =
    await requestAiBreakSuggestions(editableBlocks, bookTitle || parsed.title);

  const trimmedBlocks = aiBlocks.slice(firstContentIndex);
  const sections: AutoSection[] = [];
  let currentTitle = bookTitle || parsed.title || 'Chapter 1';
  let currentParas: string[] = [];

  const flush = () => {
    if (currentParas.length > 0) {
      sections.push({
        id: `sec-ai-${sections.length + 1}-${Date.now()}`,
        title: currentTitle,
        paragraphs: [...currentParas],
      });
      currentParas = [];
    }
  };

  for (const b of trimmedBlocks) {
    const t = b.text.trim();
    if (!t || isFrontMatter(t) || isBackMatterHeading(t)) continue;
    if (b.breakBefore) {
      flush();
      currentTitle = b.breakBefore.title.trim() || `Section ${sections.length + 1}`;
      if (normalizeForMatch(t) === normalizeForMatch(currentTitle) || (b.headingHint && t.length < 110)) {
        continue;
      }
    }
    if (t.length >= 15) {
      currentParas.push(t);
    }
  }
  flush();

  return {
    sections,
    summary: frontMatterSummary || 'AI detected original book sections.',
  };
}

export function compileSectionsToChapters(
  sections: AutoSection[],
  bookTitle: string,
  paragraphsPerPart = 3
): { chapters: Chapter[]; totalWordCount: number } {
  let globalParaIndex = 1;
  let totalWordCount = 0;

  const chapters: Chapter[] = sections
    .filter((sec) => sec.paragraphs.length > 0)
    .map((sec, chIdx) => {
      const pairs = sec.paragraphs.map((pStr) => {
        totalWordCount += pStr.split(/\s+/).length;
        const pair = createParagraphPair(pStr, globalParaIndex);
        globalParaIndex++;
        return pair;
      });

      const chTitle = sec.title.trim() || `${bookTitle || 'Section'} ${chIdx + 1}`;
      const pages = chunkParagraphsIntoFixedUnits(pairs, chTitle, paragraphsPerPart, 1);

      return {
        id: `ch-auto-${chIdx + 1}-${Date.now()}`,
        chapterNumber: chIdx + 1,
        titleEn: chTitle,
        titleFa: '',
        pages,
        isExpanded: chIdx === 0,
      };
    });

  return { chapters, totalWordCount };
}

// 16. Sidebar TOC Editing Helpers (merge, split, rename, rechunk while preserving translations)
export function rechunkChapterWithTitle(
  chapter: Chapter,
  newTitle: string,
  paragraphsPerPart = 3
): Chapter {
  const allPairs = chapter.pages.flatMap((p) => p.paragraphs);
  const cleanTitle = newTitle.trim() || chapter.titleEn;
  const pages = chunkParagraphsIntoFixedUnits(allPairs, cleanTitle, paragraphsPerPart, 1);
  return {
    ...chapter,
    titleEn: cleanTitle,
    pages,
  };
}

export function mergeBookChapters(
  chapters: Chapter[],
  targetIndex: number,
  paragraphsPerPart = 3
): Chapter[] {
  if (targetIndex <= 0 || targetIndex >= chapters.length) return chapters;
  const prevChapter = chapters[targetIndex - 1];
  const targetChapter = chapters[targetIndex];
  const combinedParagraphs = [
    ...prevChapter.pages.flatMap((p) => p.paragraphs),
    ...targetChapter.pages.flatMap((p) => p.paragraphs),
  ];

  const mergedPages = chunkParagraphsIntoFixedUnits(
    combinedParagraphs,
    prevChapter.titleEn,
    paragraphsPerPart,
    1
  );

  const mergedChapter: Chapter = {
    ...prevChapter,
    pages: mergedPages,
  };

  return [
    ...chapters.slice(0, targetIndex - 1),
    mergedChapter,
    ...chapters.slice(targetIndex + 1),
  ].map((ch, idx) => ({ ...ch, chapterNumber: idx + 1 }));
}

export function splitChapterAtPage(
  chapters: Chapter[],
  chapterIndex: number,
  pageIndex: number,
  paragraphsPerPart = 3
): Chapter[] {
  const chapter = chapters[chapterIndex];
  if (!chapter || pageIndex <= 0 || pageIndex >= chapter.pages.length) return chapters;

  const firstHalfParagraphs = chapter.pages
    .slice(0, pageIndex)
    .flatMap((p) => p.paragraphs);
  const secondHalfParagraphs = chapter.pages
    .slice(pageIndex)
    .flatMap((p) => p.paragraphs);

  if (firstHalfParagraphs.length === 0 || secondHalfParagraphs.length === 0) return chapters;

  const firstSentence =
    secondHalfParagraphs[0].sentences[0]?.english ||
    secondHalfParagraphs[0].englishText.split(/[.!?]/)[0] ||
    '';
  const snippet = firstSentence.split(/\s+/).slice(0, 6).join(' ');
  const nextTitle = snippet ? snippet : `${chapter.titleEn} (Continued)`;

  const firstChapter: Chapter = {
    ...chapter,
    pages: chunkParagraphsIntoFixedUnits(
      firstHalfParagraphs,
      chapter.titleEn,
      paragraphsPerPart,
      1
    ),
  };

  const secondChapter: Chapter = {
    id: `ch-split-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    chapterNumber: chapterIndex + 2,
    titleEn: nextTitle,
    titleFa: '',
    pages: chunkParagraphsIntoFixedUnits(
      secondHalfParagraphs,
      nextTitle,
      paragraphsPerPart,
      1
    ),
    isExpanded: true,
  };

  return [
    ...chapters.slice(0, chapterIndex),
    firstChapter,
    secondChapter,
    ...chapters.slice(chapterIndex + 1),
  ].map((ch, idx) => ({ ...ch, chapterNumber: idx + 1 }));
}

export function rechunkBookChapters(
  chapters: Chapter[],
  paragraphsPerPart: number
): Chapter[] {
  return chapters.map((ch) => {
    const allPairs = ch.pages.flatMap((p) => p.paragraphs);
    return {
      ...ch,
      pages: chunkParagraphsIntoFixedUnits(allPairs, ch.titleEn, paragraphsPerPart, 1),
    };
  });
}
