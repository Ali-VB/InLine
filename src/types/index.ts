export type TranslationMode = 'scholarly' | 'literal' | 'both';

export type CardType = 'argument' | 'vocabulary' | 'critique' | 'question';

export interface SentencePair {
  id: string;
  english: string;
  scholarlyFa: string;
  literalFa: string;
  grammarBreakdown?: {
    mainClause: string;
    subordinateClauses: string[];
    syntacticSubject?: string;
    syntacticVerb?: string;
    corePropositionEn: string;
    corePropositionFa: string;
    difficultVocabulary?: { word: string; definitionEn?: string; persianTranslation: string }[];
  };
}

export interface ArgumentPremise {
  label: string;
  textEn: string;
  textFa: string;
}

export interface HistoricalDebate {
  counterPhilosopher: string;
  counterTradition: string;
  counterThesisEn: string;
  counterThesisFa: string;
}

export interface ArgumentReconstruction {
  argumentTitle: string;
  premises: ArgumentPremise[];
  hiddenAssumptions: { textEn: string; textFa: string }[];
  conclusion: { textEn: string; textFa: string };
  argumentType?: string;
  validityNotes?: string;
  historicalDebate?: HistoricalDebate;
}

export interface ParagraphKeyTerm {
  term: string;
  fa: string;
  contextNote?: string;
}

export interface ParagraphPair {
  id: string;
  paragraphNumber: number;
  englishText: string;
  scholarlyFa: string;
  literalFa: string;
  sentences: SentencePair[];
  keyTerms?: string[];
  keyTermDetails?: ParagraphKeyTerm[];
  coreIdeaEn?: string;
  coreIdeaFa?: string;
  argumentReconstruction?: ArgumentReconstruction;
}

export interface Page {
  pageNumber: number;
  titleEn?: string;
  titleFa?: string;
  paragraphs: ParagraphPair[];
  wordCount?: number;
  isRead?: boolean;
}

export interface Chapter {
  id: string;
  chapterNumber: number;
  titleEn: string;
  titleFa: string;
  summaryEn?: string;
  summaryFa?: string;
  pages: Page[];
  isExpanded?: boolean;
}

export interface Book {
  id: string;
  titleEn: string;
  titleFa: string;
  authorEn: string;
  authorFa: string;
  era: string; // e.g. "Enlightenment / Early Modern"
  originalLanguage: string; // e.g. "German" | "Latin" | "Ancient Greek"
  descriptionEn: string;
  descriptionFa: string;
  chapters: Chapter[];
  fileType?: 'pdf' | 'epub' | 'docx' | 'txt' | 'md' | 'curated';
  totalWordCount?: number;
}

export interface PhilosophicalTerm {
  term: string;
  aliases?: string[];
  contextualOnly?: boolean;
  standardPersian: string;
  alternativePersian: string[];
  originLanguage: string;
  rootEtymology: string;
  philosophicalDefinition: string;
  philosophicalDefinitionFa: string;
  authorAssociation?: string;
  iranianTranslators?: {
    translator: string;
    translation: string;
    note?: string;
  }[];
  commonPitfall?: string;
}

export interface ContextualLookupResult {
  selectedText: string;
  standardPersian: string;
  contextualMeaningFa: string;
  traditionOrOrigin?: string;
  keyThinkers?: string;
  philosophicalBackgroundEn: string;
  philosophicalBackgroundFa: string;
  canonicalConcept?: string;
}

export interface StudyCard {
  id: string;
  type: CardType;
  title: string;
  englishQuote: string;
  persianQuote: string;
  commentary: string;
  philosophicalContext?: string;
  tags: string[];
  bookTitle: string;
  author: string;
  chapterTitle: string;
  pageNumber: number;
  createdAt: string;
}

export type SubsectionChunkMode = '2' | '3' | '4' | 'nlp';

export interface RawExtractedBlock {
  id: string;
  text: string;
  sourcePage?: number;
  headingHint?: boolean;
  outlineLevel?: 0 | 1;
  outlineTitle?: string;
}

export interface BreakMarker {
  type: 'chapter' | 'section';
  title: string;
  isSuggestion?: boolean;
}

export interface EditableParagraphBlock extends RawExtractedBlock {
  breakBefore: BreakMarker | null;
}
