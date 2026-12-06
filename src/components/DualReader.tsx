import React, { useEffect, useRef, useState } from 'react';
import {
  Volume2,
  Search,
  Scale,
  PlusCircle,
  Sparkles,
  BookMarked,
  Menu,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Clock,
  AlertCircle,
  X,
  Pause,
  Play,
  Square,
  Loader2,
  BookOpen,
} from 'lucide-react';
import {
  ParagraphPair,
  ParagraphKeyTerm,
  SentencePair,
  TranslationMode,
  Book,
  Chapter,
  ContextualLookupResult,
} from '../types';
import {
  ConceptMatchCandidate,
  findGlossaryTerm,
  normalizeConceptKey,
  segmentSentenceWithConcepts,
} from '../data/philosophicalGlossary';

interface SelectionPopoverState {
  selectedText: string;
  paragraphId: string;
  paragraphText: string;
  sentenceText: string;
  anchorRect: { top: number; bottom: number; left: number; width: number };
  status: 'ready' | 'loading' | 'loaded' | 'error';
  result?: ContextualLookupResult;
  error?: string;
}

interface DualReaderProps {
  currentBook: Book;
  currentChapter: Chapter;
  currentPageNumber: number;
  currentSectionTitle?: string;
  paragraphs: ParagraphPair[];
  onOpenArgumentModal: (paragraph: ParagraphPair) => void;
  onOpenSentenceModal: (sentence: SentencePair, paragraphSentences?: SentencePair[]) => void;
  onOpenTermModal: (concept: ConceptMatchCandidate, sentenceContext?: string) => void;
  onLookupSelection?: (params: {
    selectedText: string;
    sentenceContext?: string;
    paragraphContext?: string;
    paragraphId?: string;
  }) => Promise<ContextualLookupResult>;
  onOpenCreateCard: (quoteEn?: string, quoteFa?: string) => void;
  onPlayAudio: (text: string, speed?: number, itemId?: string) => void;
  onStopAudio?: () => void;
  isPlayingAudio: boolean;
  audioStatus?: 'idle' | 'loading' | 'playing' | 'paused';
  activeAudioId?: string | null;
  audioRate: number;
  onChangeAudioRate: (rate: number) => void;
  voiceName?: string;
  onChangeVoiceName?: (voice: string) => void;
  audioError?: string | null;
  onDismissAudioError?: () => void;
  isSidebarOpen: boolean;
  onToggleSidebar: () => void;
  hasPrevSection: boolean;
  hasNextSection: boolean;
  onPrevSection: () => void;
  onNextSection: () => void;
  onTranslateSection?: () => void;
  isTranslatingSection?: boolean;
  translationError?: string | null;
  onDismissTranslationError?: () => void;
  isCurrentSectionRead?: boolean;
  onToggleMarkRead?: () => void;
  qualityMode?: 'fast' | 'scholarly';
  onChangeQualityMode?: (mode: 'fast' | 'scholarly') => void;
}

export const DualReader: React.FC<DualReaderProps> = ({
  currentBook,
  currentChapter,
  currentPageNumber,
  currentSectionTitle,
  paragraphs,
  onOpenArgumentModal,
  onOpenSentenceModal,
  onOpenTermModal,
  onLookupSelection,
  onOpenCreateCard,
  onPlayAudio,
  onStopAudio,
  isPlayingAudio,
  audioStatus = 'idle',
  activeAudioId = null,
  audioRate,
  onChangeAudioRate,
  voiceName = 'Charon',
  onChangeVoiceName,
  audioError,
  onDismissAudioError,
  isSidebarOpen,
  onToggleSidebar,
  hasPrevSection,
  hasNextSection,
  onPrevSection,
  onNextSection,
  onTranslateSection,
  isTranslatingSection,
  translationError,
  onDismissTranslationError,
  isCurrentSectionRead,
  onToggleMarkRead,
  qualityMode = 'scholarly',
  onChangeQualityMode,
}) => {
  const [activeMode, setActiveMode] = useState<TranslationMode>('scholarly');
  const [hoveredParagraphId, setHoveredParagraphId] = useState<string | null>(null);
  const [hoveredSentenceId, setHoveredSentenceId] = useState<string | null>(null);
  const lastSentenceByParagraphRef = useRef<Map<string, SentencePair>>(new Map());
  const [fontSize, setFontSize] = useState<'normal' | 'large'>('normal');
  const [selectionPopover, setSelectionPopover] = useState<SelectionPopoverState | null>(null);
  const popoverRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setSelectionPopover(null);
  }, [currentBook.id, currentChapter.id, currentPageNumber]);

  useEffect(() => {
    if (!selectionPopover) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectionPopover(null);
      }
    };
    const handleMouseDown = (e: MouseEvent) => {
      if (popoverRef.current && popoverRef.current.contains(e.target as Node)) {
        return;
      }
      setSelectionPopover(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('mousedown', handleMouseDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('mousedown', handleMouseDown);
    };
  }, [selectionPopover]);

  const handleParagraphSelectionEnd = (
    e: React.SyntheticEvent<HTMLDivElement>,
    paragraph: ParagraphPair
  ) => {
    if (!onLookupSelection) return;
    const container = e.currentTarget;

    window.setTimeout(() => {
      const sel = window.getSelection();
      if (!sel || sel.isCollapsed || sel.rangeCount === 0) return;

      const range = sel.getRangeAt(0);
      if (!container.contains(range.commonAncestorContainer)) return;

      const rawText = sel.toString().replace(/\s+/g, ' ').trim();
      if (rawText.length < 2 || rawText.length > 160) return;

      const rect = range.getBoundingClientRect();
      if (rect.width === 0 && rect.height === 0) return;

      let node: Node | null = range.startContainer;
      let sentenceText = '';
      while (node && node !== container) {
        if (node instanceof HTMLElement && node.dataset.sentenceId) {
          const sentenceId = node.dataset.sentenceId;
          const foundSentence = paragraph.sentences.find(
            (s) => s.id === sentenceId
          );
          if (foundSentence) sentenceText = foundSentence.english;
          break;
        }
        node = node.parentNode;
      }

      setSelectionPopover({
        selectedText: rawText,
        paragraphId: paragraph.id,
        paragraphText: paragraph.englishText,
        sentenceText: sentenceText || paragraph.englishText,
        anchorRect: {
          top: rect.top,
          bottom: rect.bottom,
          left: rect.left,
          width: rect.width,
        },
        status: 'ready',
      });
    }, 10);
  };

  const handleTriggerSelectionLookup = async () => {
    if (!selectionPopover || !onLookupSelection) return;
    const target = selectionPopover;
    setSelectionPopover((prev) =>
      prev ? { ...prev, status: 'loading', error: undefined } : null
    );
    try {
      const result = await onLookupInContextSafe(target);
      setSelectionPopover((prev) =>
        prev && prev.selectedText === target.selectedText && prev.paragraphId === target.paragraphId
          ? { ...prev, status: 'loaded', result }
          : prev
      );
    } catch (err: any) {
      setSelectionPopover((prev) =>
        prev && prev.selectedText === target.selectedText && prev.paragraphId === target.paragraphId
          ? {
              ...prev,
              status: 'error',
              error: err?.message || 'Unable to analyze this selection right now.',
            }
          : prev
      );
    }
  };

  const onLookupInContextSafe = async (target: SelectionPopoverState) => {
    return onLookupSelection!({
      selectedText: target.selectedText,
      sentenceContext: target.sentenceText,
      paragraphContext: target.paragraphText,
      paragraphId: target.paragraphId,
    });
  };

  // Check if any paragraph in this section needs translation
  const hasUntranslatedParagraphs = paragraphs.some(
    (p) => !p.scholarlyFa || p.scholarlyFa.trim().length === 0
  );

  const sectionWordCount = paragraphs.reduce(
    (acc, p) => acc + p.englishText.trim().split(/\s+/).length,
    0
  );
  const sectionMinutes = Math.max(1, Math.round(sectionWordCount / 200));

  const getParagraphDynamicTerms = (p: ParagraphPair): ParagraphKeyTerm[] => {
    const merged = new Map<string, ParagraphKeyTerm>();
    for (const detail of p.keyTermDetails || []) {
      if (!detail?.term) continue;
      const key = normalizeConceptKey(detail.term);
      if (key && !merged.has(key)) {
        merged.set(key, detail);
      }
    }
    for (const rawTerm of p.keyTerms || []) {
      if (!rawTerm) continue;
      const key = normalizeConceptKey(rawTerm);
      if (key && !merged.has(key)) {
        const staticMatch = findGlossaryTerm(rawTerm);
        merged.set(key, {
          term: staticMatch?.term || rawTerm,
          fa: staticMatch?.standardPersian || '',
        });
      }
    }
    return Array.from(merged.values());
  };

  const renderEnglishSentence = (s: SentencePair, p: ParagraphPair) => {
    const isHovered = hoveredSentenceId === s.id;
    const dynamicTerms = getParagraphDynamicTerms(p);
    const segments = segmentSentenceWithConcepts(s.english, dynamicTerms);

    return (
      <span
        key={s.id}
        data-sentence-id={s.id}
        onMouseEnter={() => {
          setHoveredSentenceId(s.id);
          lastSentenceByParagraphRef.current.set(p.id, s);
        }}
        onMouseLeave={() => setHoveredSentenceId(null)}
        className={`relative inline transition-colors rounded-sm px-0.5 py-0.5 ${
          isHovered
            ? 'bg-amber-100/80 text-amber-950 dark:bg-amber-950/60 dark:text-amber-100 ring-1 ring-amber-300 dark:ring-amber-700'
            : 'hover:bg-stone-200/50 dark:hover:bg-stone-800/50'
        }`}
      >
        {segments.map((seg, idx) =>
          seg.matchedConcept ? (
            <button
              type="button"
              key={idx}
              onClick={(e) => {
                e.stopPropagation();
                lastSentenceByParagraphRef.current.set(p.id, s);
                onOpenTermModal(seg.matchedConcept!, s.english);
              }}
              className="inline border-b-2 border-amber-600/55 dark:border-amber-400/75 font-medium text-amber-900 dark:text-amber-300 hover:text-amber-700 dark:hover:text-amber-200 cursor-help text-left rounded-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600"
              title={
                seg.matchedConcept.glossaryTerm
                  ? `${seg.matchedConcept.glossaryTerm.term} (${seg.matchedConcept.glossaryTerm.standardPersian}) — Inspect concept`
                  : seg.matchedConcept.fa
                  ? `${seg.matchedConcept.term} (${seg.matchedConcept.fa}) — Inspect concept`
                  : `${seg.matchedConcept.term} — Inspect concept`
              }
            >
              {seg.text}
            </button>
          ) : (
            <React.Fragment key={idx}>{seg.text}</React.Fragment>
          )
        )}{' '}
      </span>
    );
  };

  const renderPersianSentence = (s: SentencePair) => {
    const isHovered = hoveredSentenceId === s.id;
    const textToShow = activeMode === 'literal' ? s.literalFa : s.scholarlyFa;

    return (
      <span
        key={s.id}
        onMouseEnter={() => setHoveredSentenceId(s.id)}
        onMouseLeave={() => setHoveredSentenceId(null)}
        className={`inline transition-colors rounded-sm px-1 py-0.5 ${
          isHovered
            ? 'bg-amber-100/80 text-amber-950 dark:bg-amber-950/60 dark:text-amber-100 ring-1 ring-amber-300 dark:ring-amber-700 font-medium'
            : ''
        }`}
      >
        {textToShow || s.english}{' '}
      </span>
    );
  };

  return (
    <div className="flex flex-col flex-1 max-w-[1360px] w-full mx-auto px-4 md:px-8 py-6 space-y-5">
      {/* Chapter Title & Reading Controls Ribbon */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-4 border-b border-stone-200 dark:border-stone-800">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-stone-500 uppercase tracking-wider">
            <span>{currentBook.authorEn}</span>
            <span aria-hidden="true">·</span>
            <span className="truncate max-w-[300px]">{currentBook.titleEn}</span>
            <span aria-hidden="true">·</span>
            <span className="text-amber-700 dark:text-amber-400 font-semibold tabular-nums">
              Part {currentPageNumber} of {currentChapter.pages.length}
            </span>
          </div>
          <h1 className="text-xl md:text-2xl font-serif font-bold text-stone-900 dark:text-stone-100 mt-1 text-balance">
            {currentSectionTitle || currentChapter.titleEn}
          </h1>
          <div className="flex items-center gap-3 text-xs text-stone-500 font-mono mt-1 tabular-nums">
            <span>
              {paragraphs.length} {paragraphs.length === 1 ? 'paragraph' : 'paragraphs'}
            </span>
            <span aria-hidden="true">·</span>
            <span>~{sectionWordCount} words</span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3 h-3" aria-hidden="true" /> ~{sectionMinutes} min
            </span>
          </div>
        </div>

        {/* Translation Mode & Audio Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Voice Narrator & Speed Selector */}
          <div className="flex items-center gap-1 bg-stone-100 dark:bg-stone-900 p-1 rounded-lg border border-stone-200 dark:border-stone-800 text-xs">
            <Volume2 className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400 ml-1.5 shrink-0" aria-hidden="true" />
            {onChangeVoiceName && (
              <select
                value={voiceName}
                onChange={(e) => onChangeVoiceName(e.target.value)}
                aria-label="Narrator voice"
                title="Select narrator voice"
                className="bg-transparent text-[11px] font-medium text-stone-700 dark:text-stone-300 px-1.5 py-0.5 rounded cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600"
              >
                <option value="Charon" className="bg-white text-stone-900 dark:bg-stone-900 dark:text-stone-100">Charon (Deep)</option>
                <option value="Kore" className="bg-white text-stone-900 dark:bg-stone-900 dark:text-stone-100">Kore (Warm)</option>
                <option value="Zephyr" className="bg-white text-stone-900 dark:bg-stone-900 dark:text-stone-100">Zephyr (Clear)</option>
                <option value="Fenrir" className="bg-white text-stone-900 dark:bg-stone-900 dark:text-stone-100">Fenrir (Resonant)</option>
                <option value="Puck" className="bg-white text-stone-900 dark:bg-stone-900 dark:text-stone-100">Puck (Bright)</option>
              </select>
            )}
            <span className="h-3.5 w-px bg-stone-300 dark:bg-stone-700 mx-0.5" aria-hidden="true" />
            {[0.75, 1.0, 1.25].map((rate) => (
              <button
                type="button"
                key={rate}
                onClick={() => onChangeAudioRate(rate)}
                aria-label={`Reading speed ${rate}x`}
                className={`px-2 py-0.5 rounded text-[11px] font-mono font-medium tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 ${
                  audioRate === rate
                    ? 'bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100 shadow-xs'
                    : 'text-stone-500 hover:text-stone-900 dark:hover:text-stone-100'
                }`}
              >
                {rate}x
              </button>
            ))}
            {audioStatus !== 'idle' && onStopAudio && (
              <>
                <span className="h-3.5 w-px bg-stone-300 dark:bg-stone-700 mx-0.5" aria-hidden="true" />
                <button
                  type="button"
                  onClick={onStopAudio}
                  title="Stop audio playback"
                  aria-label="Stop audio playback"
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold text-red-700 dark:text-red-300 hover:bg-red-50 dark:hover:bg-red-950/50 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600"
                >
                  <Square className="w-2.5 h-2.5 fill-current" aria-hidden="true" />
                  <span>Stop</span>
                </button>
              </>
            )}
          </div>

          {/* Translation Mode Tabs */}
          <div
            role="tablist"
            aria-label="Translation mode"
            className="flex items-center gap-1 p-1 bg-stone-100 dark:bg-stone-900 rounded-lg border border-stone-200 dark:border-stone-800 text-xs"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeMode === 'scholarly'}
              onClick={() => setActiveMode('scholarly')}
              className={`px-2.5 py-1 rounded-md font-persian font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 ${
                activeMode === 'scholarly'
                  ? 'bg-white dark:bg-stone-800 text-amber-900 dark:text-amber-200 shadow-xs'
                  : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
              }`}
            >
              ترجمه اصطلاحی
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeMode === 'literal'}
              onClick={() => setActiveMode('literal')}
              className={`px-2.5 py-1 rounded-md font-persian font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 ${
                activeMode === 'literal'
                  ? 'bg-white dark:bg-stone-800 text-amber-900 dark:text-amber-200 shadow-xs'
                  : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
              }`}
            >
              ترجمه تحت‌اللفظی
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeMode === 'both'}
              onClick={() => setActiveMode('both')}
              className={`px-2.5 py-1 rounded-md font-persian font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 ${
                activeMode === 'both'
                  ? 'bg-white dark:bg-stone-800 text-amber-900 dark:text-amber-200 shadow-xs'
                  : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
              }`}
            >
              تطبیق دوگانه
            </button>
          </div>

          {/* Two-Tier AI Quality Selector (Fast vs. Scholarly) */}
          {onChangeQualityMode && (
            <div
              role="group"
              aria-label="AI quality tier"
              className="flex items-center gap-0.5 p-1 bg-stone-100 dark:bg-stone-900 rounded-lg border border-stone-200 dark:border-stone-800 text-[11px]"
            >
              <button
                type="button"
                onClick={() => onChangeQualityMode('fast')}
                aria-pressed={qualityMode === 'fast'}
                title="Fast tier: lightweight model for quicker responses and lower quota use"
                className={`px-2 py-0.5 rounded font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 ${
                  qualityMode === 'fast'
                    ? 'bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100 shadow-xs'
                    : 'text-stone-500 hover:text-stone-900 dark:hover:text-stone-100'
                }`}
              >
                Fast
              </button>
              <button
                type="button"
                onClick={() => onChangeQualityMode('scholarly')}
                aria-pressed={qualityMode === 'scholarly'}
                title="Scholarly tier: deeper philosophical reasoning and richer academic Persian"
                className={`px-2 py-0.5 rounded font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 ${
                  qualityMode === 'scholarly'
                    ? 'bg-white dark:bg-stone-800 text-amber-900 dark:text-amber-200 shadow-xs'
                    : 'text-stone-500 hover:text-stone-900 dark:hover:text-stone-100'
                }`}
              >
                Scholarly
              </button>
            </div>
          )}

          {/* Font Size Toggle */}
          <button
            type="button"
            onClick={() => setFontSize(fontSize === 'normal' ? 'large' : 'normal')}
            aria-label={fontSize === 'normal' ? 'Increase text size' : 'Reset text size'}
            className="px-2.5 py-1.5 rounded-lg border border-stone-200 dark:border-stone-800 text-stone-600 dark:text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800 text-xs font-serif font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600"
            title="Toggle Font Size"
          >
            {fontSize === 'normal' ? 'A+' : 'A-'}
          </button>
        </div>
      </div>

      {/* Lazy Translation Prompt (If imported text is not yet translated) */}
      {hasUntranslatedParagraphs && onTranslateSection && (
        <div className="p-4 rounded-2xl border border-dashed border-amber-300 dark:border-amber-800 bg-amber-50/60 dark:bg-amber-950/20 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2.5 text-amber-950 dark:text-amber-200">
            <Sparkles className="w-5 h-5 text-amber-600 shrink-0" />
            <div>
              <span className="font-semibold block">On-Demand Translation Available for This Section</span>
              <span className="text-stone-600 dark:text-stone-400 text-[11px]">
                Translates the whole section in one call and caches results permanently in your browser.
              </span>
            </div>
          </div>
          <button
            onClick={onTranslateSection}
            disabled={isTranslatingSection}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg font-semibold bg-amber-800 text-white hover:bg-amber-700 disabled:opacity-40 shadow-xs shrink-0 whitespace-nowrap transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{isTranslatingSection ? 'Translating Section...' : 'Translate Section Now'}</span>
          </button>
        </div>
      )}

      {/* Translation Error Notice */}
      {translationError && (
        <div
          role="alert"
          className="p-3.5 rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50/80 dark:bg-red-950/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-red-900 dark:text-red-200"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold block">Translation Could Not Be Completed</span>
              <span className="text-red-800/90 dark:text-red-300/90 text-[11px] block mt-0.5">
                {translationError}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
            {onTranslateSection && (
              <button
                type="button"
                onClick={onTranslateSection}
                disabled={isTranslatingSection}
                className="px-3 py-1.5 rounded-lg font-semibold border border-red-300 dark:border-red-800 bg-white dark:bg-stone-900 text-red-800 dark:text-red-200 hover:bg-red-100/60 dark:hover:bg-red-900/40 whitespace-nowrap disabled:opacity-40 transition-colors"
              >
                {isTranslatingSection ? 'Retrying...' : 'Retry Translation'}
              </button>
            )}
            {onDismissTranslationError && (
              <button
                type="button"
                onClick={onDismissTranslationError}
                aria-label="Dismiss translation error"
                className="p-1.5 rounded-lg text-red-700 dark:text-red-300 hover:bg-red-100/70 dark:hover:bg-red-900/40 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Audio Error Notice */}
      {audioError && (
        <div
          role="alert"
          className="p-3.5 rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50/80 dark:bg-red-950/30 flex items-center justify-between gap-3 text-xs text-red-900 dark:text-red-200"
        >
          <div className="flex items-center gap-2.5">
            <AlertCircle className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0" />
            <span>{audioError}</span>
          </div>
          {onDismissAudioError && (
            <button
              type="button"
              onClick={onDismissAudioError}
              aria-label="Dismiss audio error"
              className="p-1 rounded-lg text-red-700 dark:text-red-300 hover:bg-red-100/70 dark:hover:bg-red-900/40 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      )}

      {/* Single Column Header Above Paragraphs */}
      <div className="hidden lg:grid grid-cols-2 gap-6 px-2 text-[11px] text-stone-400 dark:text-stone-500">
        <div className="flex items-center justify-between pr-3">
          <span className="font-mono uppercase tracking-wider font-semibold">Original English</span>
          <span className="font-serif italic">
            Highlight any word/phrase for background · Click underlined for lexicon
          </span>
        </div>
        <div dir="rtl" className="flex items-center justify-between pl-3 font-persian">
          <span className="font-semibold text-amber-800/80 dark:text-amber-400/80">
            {activeMode === 'both'
              ? 'تطبیق همزمان اصطلاحی و تحت‌اللفظی'
              : activeMode === 'literal'
              ? 'ترجمه تحت‌اللفظی سازه‌ای'
              : 'ترجمه اصطلاحی فلسفی'}
          </span>
          <span>
            {activeMode === 'literal' ? 'ساختار جمله انگلیسی' : 'سنت مترجمان فلسفی ایران'}
          </span>
        </div>
      </div>

      {/* Synchronized Dual-Pane Reading Stage */}
      <div className="space-y-5">
        {paragraphs.map((p) => {
          const isParagraphHovered = hoveredParagraphId === p.id;
          const isUntranslated = !p.scholarlyFa || p.scholarlyFa.trim().length === 0;

          return (
            <div
              key={p.id}
              onMouseEnter={() => setHoveredParagraphId(p.id)}
              onMouseLeave={() => setHoveredParagraphId(null)}
              className={`group/para grid grid-cols-1 lg:grid-cols-2 gap-6 p-5 sm:p-6 rounded-2xl border transition-colors ${
                isParagraphHovered
                  ? 'border-amber-300/90 bg-white/95 dark:bg-stone-900/90'
                  : 'border-stone-200/80 dark:border-stone-800/80 bg-white/60 dark:bg-stone-900/40'
              }`}
            >
              {/* LEFT PANE: English Source (LTR) */}
              <div className="flex flex-col justify-between space-y-4 pr-0 lg:pr-3">
                <div className="space-y-2">
                  {/* Quiet Paragraph Marker */}
                  <div className="flex items-center justify-between text-[11px] text-stone-400 font-mono">
                    <span>§ {p.paragraphNumber}</span>
                    <span className="lg:hidden uppercase tracking-wider">English</span>
                  </div>

                  {/* English Text Content */}
                  <div
                    onMouseUp={(e) => handleParagraphSelectionEnd(e, p)}
                    onTouchEnd={(e) => handleParagraphSelectionEnd(e, p)}
                    className={`english-text text-stone-900 dark:text-stone-100 font-serif ${
                      fontSize === 'large' ? 'text-lg leading-loose' : 'text-base leading-relaxed'
                    }`}
                  >
                    {p.sentences.map((s) => renderEnglishSentence(s, p))}
                  </div>
                </div>

                {/* Quiet Paragraph Action Ribbon */}
                <div className="flex flex-wrap items-center gap-1.5 pt-3 border-t border-stone-100 dark:border-stone-800/80 text-xs text-stone-500 dark:text-stone-400">
                  {/* Listen / Pause / Resume / Stop via Gemini Natural Voice */}
                  {(() => {
                    const isThisAudioActive = activeAudioId === p.id;
                    const isThisLoading = isThisAudioActive && audioStatus === 'loading';
                    const isThisPlaying = isThisAudioActive && audioStatus === 'playing';
                    const isThisPaused = isThisAudioActive && audioStatus === 'paused';

                    return (
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onPlayAudio(p.englishText, audioRate, p.id)}
                          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                            isThisPlaying || isThisPaused
                              ? 'bg-amber-100 dark:bg-amber-950/70 text-amber-900 dark:text-amber-200 border border-amber-300 dark:border-amber-800'
                              : 'text-stone-700 dark:text-stone-300 hover:bg-amber-50 dark:hover:bg-amber-950/40'
                          }`}
                        >
                          {isThisLoading ? (
                            <Loader2 className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400 animate-spin" />
                          ) : isThisPlaying ? (
                            <Pause className="w-3.5 h-3.5 text-amber-700 dark:text-amber-300" />
                          ) : isThisPaused ? (
                            <Play className="w-3.5 h-3.5 text-amber-700 dark:text-amber-300" />
                          ) : (
                            <Volume2 className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                          )}
                          <span>
                            {isThisLoading
                              ? 'Loading...'
                              : isThisPlaying
                              ? 'Pause'
                              : isThisPaused
                              ? 'Resume'
                              : 'Listen'}
                          </span>
                        </button>

                        {(isThisLoading || isThisPlaying || isThisPaused) && onStopAudio && (
                          <button
                            type="button"
                            onClick={onStopAudio}
                            title="Stop listening"
                            aria-label="Stop listening"
                            className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium text-red-700 dark:text-red-300 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors whitespace-nowrap shrink-0"
                          >
                            <Square className="w-3 h-3 fill-current" />
                            <span>Stop</span>
                          </button>
                        )}
                      </div>
                    );
                  })()}

                  {/* Socratic Syntax Inspector */}
                  <button
                    type="button"
                    onClick={() => {
                      const targetSentence =
                        lastSentenceByParagraphRef.current.get(p.id) || p.sentences[0];
                      onOpenSentenceModal(targetSentence, p.sentences);
                    }}
                    className="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 hover:text-stone-900 dark:hover:text-stone-100 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600"
                  >
                    <Search className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
                    <span>Syntax Breakdown</span>
                  </button>

                  {/* Reconstruct Formal Argument */}
                  <button
                    type="button"
                    onClick={() => onOpenArgumentModal(p)}
                    className="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-stone-600 dark:text-stone-300 hover:bg-amber-50 dark:hover:bg-amber-950/50 hover:text-amber-900 dark:hover:text-amber-200 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600"
                  >
                    <Scale className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400" aria-hidden="true" />
                    <span>Reconstruct Argument</span>
                  </button>

                  {/* Create Study Note */}
                  <button
                    type="button"
                    onClick={() => onOpenCreateCard(p.englishText, p.scholarlyFa)}
                    className="flex items-center gap-1 px-2 py-1 rounded-md text-stone-500 hover:text-stone-900 dark:hover:text-stone-100 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors ml-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600"
                    title="Take Margin Note / Create Card"
                  >
                    <PlusCircle className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Annotate</span>
                  </button>
                </div>
              </div>

              {/* RIGHT PANE: Persian Translation (RTL) */}
              <div
                dir="rtl"
                className="flex flex-col justify-between space-y-4 pl-0 lg:pl-3 border-t lg:border-t-0 lg:border-r border-stone-200/80 dark:border-stone-800/80 pt-4 lg:pt-0"
              >
                <div className="space-y-2">
                  {/* Quiet Persian Paragraph Marker */}
                  <div className="flex items-center justify-between text-[11px] text-stone-400 font-persian">
                    <span className="font-medium text-amber-800/80 dark:text-amber-400/80">
                      بند {p.paragraphNumber}
                    </span>
                    <span className="lg:hidden">
                      {activeMode === 'literal' ? 'تحت‌اللفظی' : 'اصطلاحی'}
                    </span>
                  </div>

                  {/* Content Rendering based on Active Mode */}
                  {isUntranslated ? (
                    <div className="p-4 rounded-xl border border-dashed border-stone-300 dark:border-stone-700 text-center text-xs text-stone-400 font-persian space-y-2">
                      <p>این بند هنوز ترجمه نشده است.</p>
                      {onTranslateSection && (
                        <button
                          onClick={onTranslateSection}
                          disabled={isTranslatingSection}
                          className="px-3 py-1.5 rounded-md bg-stone-100 dark:bg-stone-800 text-stone-800 dark:text-stone-200 hover:bg-amber-100 text-xs transition-colors"
                        >
                          ترجمه بند با هوش مصنوعی
                        </button>
                      )}
                    </div>
                  ) : activeMode === 'both' ? (
                    <div className="space-y-4">
                      {/* Scholarly Section */}
                      <div className="p-3.5 rounded-xl bg-amber-50/50 dark:bg-amber-950/20 border border-amber-200/60 dark:border-amber-900/40 space-y-1.5">
                        <span className="text-[11px] font-bold text-amber-900 dark:text-amber-300 font-persian">
                          ترجمه اصطلاحی و مفهومی:
                        </span>
                        <div
                          className={`persian-text text-stone-900 dark:text-stone-100 ${
                            fontSize === 'large' ? 'text-lg leading-loose' : 'text-base leading-relaxed'
                          }`}
                        >
                          {p.scholarlyFa}
                        </div>
                      </div>

                      {/* Literal Section */}
                      <div className="p-3.5 rounded-xl bg-stone-50 dark:bg-stone-900/60 border border-stone-200 dark:border-stone-800 space-y-1.5">
                        <span className="text-[11px] font-bold text-stone-600 dark:text-stone-400 font-persian">
                          ترجمه تحت‌اللفظی (برگردان واژه به واژه ساختار):
                        </span>
                        <div
                          className={`persian-text text-stone-700 dark:text-stone-300 ${
                            fontSize === 'large' ? 'text-base leading-loose' : 'text-sm leading-relaxed'
                          }`}
                        >
                          {p.literalFa}
                        </div>
                      </div>
                    </div>
                  ) : (
                    /* Single View: Scholarly or Literal */
                    <div
                      className={`persian-text text-stone-900 dark:text-stone-100 ${
                        fontSize === 'large' ? 'text-lg leading-loose' : 'text-base leading-relaxed'
                      }`}
                    >
                      {p.sentences.length > 1 &&
                      p.sentences.some((s) => s.scholarlyFa && s.scholarlyFa !== p.scholarlyFa)
                        ? p.sentences.map((s) => renderPersianSentence(s))
                        : activeMode === 'literal'
                        ? p.literalFa || p.scholarlyFa
                        : p.scholarlyFa}
                    </div>
                  )}

                  {/* Key Concepts List (Persian side) */}
                  {(() => {
                    const dynamicTerms = getParagraphDynamicTerms(p);
                    if (dynamicTerms.length === 0) return null;
                    return (
                      <div className="flex flex-wrap items-center gap-1.5 pt-2">
                        <span className="text-[11px] text-stone-400 font-persian">مفاهیم کلیدی:</span>
                        {dynamicTerms.map((t) => {
                          const termObj = findGlossaryTerm(t.term);
                          const displayLabel = termObj
                            ? termObj.standardPersian
                            : t.fa || t.term;
                          return (
                            <button
                              type="button"
                              key={t.term}
                              onClick={() =>
                                onOpenTermModal(
                                  termObj
                                    ? {
                                        term: termObj.term,
                                        fa: t.fa || termObj.standardPersian,
                                        contextNote: t.contextNote,
                                        glossaryTerm: termObj,
                                      }
                                    : {
                                        term: t.term,
                                        fa: t.fa,
                                        contextNote: t.contextNote,
                                      },
                                  p.englishText
                                )
                              }
                              title={
                                t.contextNote
                                  ? `${t.term} — ${t.contextNote}`
                                  : `${t.term} — Click for philosophical breakdown`
                              }
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-persian bg-amber-100/70 text-amber-900 dark:bg-amber-950 dark:text-amber-300 hover:bg-amber-200 dark:hover:bg-amber-900/70 transition-colors cursor-pointer"
                            >
                              <BookMarked className="w-3 h-3 shrink-0" />
                              <span>{displayLabel}</span>
                              {t.fa && t.term && (
                                <span dir="ltr" className="text-[10px] font-serif opacity-75">
                                  ({t.term})
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    );
                  })()}
                </div>

                {/* Bottom Core Summary */}
                {p.coreIdeaFa && (
                  <div className="pt-2 text-[11px] text-stone-500 font-persian border-t border-stone-100 dark:border-stone-800">
                    💡 <span className="font-semibold text-stone-700 dark:text-stone-300">چکیده برهان:</span>{' '}
                    {p.coreIdeaFa}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Academic Section Navigation Footer */}
      <div className="pt-8 pb-12 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-stone-200 dark:border-stone-800">
        <button
          onClick={onPrevSection}
          disabled={!hasPrevSection}
          className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 hover:bg-stone-100 dark:hover:bg-stone-800 disabled:opacity-30 disabled:cursor-not-allowed text-xs font-semibold text-stone-800 dark:text-stone-200 transition-colors shadow-xs"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Previous Section</span>
        </button>

        <div className="flex items-center gap-3">
          {onToggleMarkRead && (
            <button
              onClick={onToggleMarkRead}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
                isCurrentSectionRead
                  ? 'border-emerald-600 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
                  : 'border-stone-200 dark:border-stone-800 text-stone-500 hover:text-stone-800 dark:hover:text-stone-200'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{isCurrentSectionRead ? 'Completed' : 'Mark Part as Read'}</span>
            </button>
          )}

          <span className="text-xs font-mono text-stone-400">
            Part {currentPageNumber} of {currentChapter.pages.length}
          </span>
        </div>

        <button
          onClick={onNextSection}
          disabled={!hasNextSection}
          className="w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-white dark:bg-stone-100 dark:text-stone-900 dark:hover:bg-white disabled:opacity-30 disabled:cursor-not-allowed text-xs font-semibold transition-colors shadow-xs"
        >
          <span>Next Section</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Floating Highlight-to-Understand Popover */}
      {selectionPopover &&
        (() => {
          const isPill = selectionPopover.status === 'ready';
          const boxWidth = isPill
            ? 210
            : Math.min(410, typeof window !== 'undefined' ? window.innerWidth - 24 : 410);
          const centerX =
            selectionPopover.anchorRect.left + selectionPopover.anchorRect.width / 2;
          const viewportW = typeof window !== 'undefined' ? window.innerWidth : 1024;
          const viewportH = typeof window !== 'undefined' ? window.innerHeight : 800;
          const left = Math.max(12, Math.min(viewportW - boxWidth - 12, centerX - boxWidth / 2));
          const spaceBelow = viewportH - selectionPopover.anchorRect.bottom;
          const placeAbove = isPill
            ? selectionPopover.anchorRect.top > 70
            : spaceBelow < 320 && selectionPopover.anchorRect.top > spaceBelow;
          const top = placeAbove
            ? selectionPopover.anchorRect.top - 10
            : selectionPopover.anchorRect.bottom + 10;

          return (
            <div
              ref={popoverRef}
              onMouseDown={(e) => e.stopPropagation()}
              style={{
                top: `${top}px`,
                left: `${left}px`,
                width: isPill ? 'auto' : `${boxWidth}px`,
                transform: placeAbove ? 'translateY(-100%)' : undefined,
              }}
              className="fixed z-40"
            >
              {isPill ? (
                <button
                  type="button"
                  onClick={handleTriggerSelectionLookup}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-stone-900 dark:bg-amber-600 text-white text-xs font-medium shadow-lg hover:bg-stone-800 dark:hover:bg-amber-500 transition-transform active:scale-95 whitespace-nowrap"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-300 dark:text-white" />
                  <span>Philosophical Background</span>
                </button>
              ) : (
                <div className="rounded-2xl border border-stone-200 dark:border-stone-700 bg-[#FBF9F5] dark:bg-[#0F172A] shadow-2xl overflow-hidden text-xs">
                  {/* Card Header */}
                  <div className="flex items-center justify-between gap-2 px-4 py-2.5 border-b border-stone-200 dark:border-stone-800 bg-white/70 dark:bg-stone-900/70">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="font-serif font-bold italic text-stone-900 dark:text-stone-100 truncate">
                        “{selectionPopover.selectedText}”
                      </span>
                      {selectionPopover.status === 'loaded' &&
                        selectionPopover.result?.traditionOrOrigin && (
                          <span
                            dir="auto"
                            className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-100 text-amber-900 dark:bg-amber-950/70 dark:text-amber-300 truncate max-w-[180px]"
                          >
                            {selectionPopover.result.traditionOrOrigin}
                          </span>
                        )}
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectionPopover(null)}
                      aria-label="Close philosophical background"
                      className="p-1 rounded-md text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 shrink-0"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Card Body */}
                  <div className="p-4 space-y-3 max-h-[65vh] overflow-y-auto overscroll-contain">
                    {selectionPopover.status === 'loading' && (
                      <div
                        aria-live="polite"
                        className="flex items-center gap-2.5 py-2 text-stone-600 dark:text-stone-300"
                      >
                        <Loader2 className="w-4 h-4 text-amber-600 animate-spin shrink-0" aria-hidden="true" />
                        <span>Tracing philosophical history &amp; context…</span>
                      </div>
                    )}

                    {selectionPopover.status === 'error' && (
                      <div className="space-y-2 text-red-700 dark:text-red-300">
                        <div className="flex items-start gap-2">
                          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                          <span>{selectionPopover.error}</span>
                        </div>
                        <button
                          type="button"
                          onClick={handleTriggerSelectionLookup}
                          className="px-2.5 py-1 rounded-md border border-red-300 dark:border-red-800 text-[11px] font-semibold hover:bg-red-50 dark:hover:bg-red-950/40"
                        >
                          Try again
                        </button>
                      </div>
                    )}

                    {selectionPopover.status === 'loaded' && selectionPopover.result && (
                      <>
                        {/* Scholarly Persian Equivalent & Contextual Meaning */}
                        <div
                          dir="rtl"
                          className="p-2.5 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/70 dark:border-amber-900/40 font-persian space-y-1"
                        >
                          <div className="flex items-center justify-between gap-2 text-[11px] text-amber-800/80 dark:text-amber-300/80">
                            <span>معادل و معنای فلسفی:</span>
                            {selectionPopover.result.standardPersian &&
                              selectionPopover.result.standardPersian.trim() !==
                                selectionPopover.result.contextualMeaningFa.trim() && (
                                <span className="font-semibold">
                                  معادل رایج: {selectionPopover.result.standardPersian}
                                </span>
                              )}
                          </div>
                          <p className="text-sm font-bold text-stone-900 dark:text-stone-100">
                            {selectionPopover.result.contextualMeaningFa ||
                              selectionPopover.result.standardPersian}
                          </p>
                        </div>

                        {/* Key Thinkers */}
                        {selectionPopover.result.keyThinkers && (
                          <div className="text-[11px] text-stone-600 dark:text-stone-300 bg-stone-100/80 dark:bg-stone-900/70 rounded-lg px-2.5 py-1.5 leading-relaxed">
                            <span className="font-semibold text-stone-800 dark:text-stone-200">
                              Key Thinkers:{' '}
                            </span>
                            <span>{selectionPopover.result.keyThinkers}</span>
                          </div>
                        )}

                        {/* Philosophical History & Context (English) */}
                        <div className="space-y-1">
                          <span className="text-[10px] font-mono uppercase tracking-wider text-stone-400 dark:text-stone-500 block">
                            Philosophical History &amp; Context
                          </span>
                          <p className="text-stone-700 dark:text-stone-300 leading-relaxed font-serif">
                            {selectionPopover.result.philosophicalBackgroundEn}
                          </p>
                        </div>

                        {/* Philosophical History & Context (Persian) */}
                        <p
                          dir="rtl"
                          className="text-stone-600 dark:text-stone-400 leading-relaxed font-persian pt-1 border-t border-stone-200/60 dark:border-stone-800/60"
                        >
                          {selectionPopover.result.philosophicalBackgroundFa}
                        </p>

                        {/* Footer Actions */}
                        <div className="flex items-center justify-between gap-2 pt-2 border-t border-stone-200/80 dark:border-stone-800">
                          <button
                            type="button"
                            onClick={() =>
                              onPlayAudio(selectionPopover.selectedText, audioRate)
                            }
                            className="inline-flex items-center gap-1 text-[11px] text-stone-500 hover:text-amber-700 dark:hover:text-amber-400"
                          >
                            <Volume2 className="w-3.5 h-3.5" />
                            <span>Listen</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              const res = selectionPopover.result!;
                              const targetTerm =
                                res.canonicalConcept?.trim() || res.selectedText;
                              const sentenceCtx = selectionPopover.sentenceText;
                              setSelectionPopover(null);
                              onOpenTermModal(
                                {
                                  term: targetTerm,
                                  fa: res.standardPersian || res.contextualMeaningFa,
                                  contextNote: res.philosophicalBackgroundFa,
                                  glossaryTerm: findGlossaryTerm(targetTerm),
                                },
                                sentenceCtx
                              );
                            }}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-100 dark:bg-amber-950/70 text-amber-900 dark:text-amber-300 hover:bg-amber-200 dark:hover:bg-amber-900/70 font-semibold text-[11px] transition-colors"
                          >
                            <BookOpen className="w-3.5 h-3.5" />
                            <span>Full Lexicon</span>
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })()}
    </div>
  );
};
