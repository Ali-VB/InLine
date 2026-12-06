import React, { useEffect, useRef, useState } from 'react';
import {
  Volume2,
  Search,
  Scale,
  PlusCircle,
  BookMarked,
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
  Languages,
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
  audioStatus = 'idle',
  activeAudioId = null,
  audioRate,
  onChangeAudioRate,
  voiceName = 'Charon',
  onChangeVoiceName,
  audioError,
  onDismissAudioError,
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
      const result = await onLookupSelection({
        selectedText: target.selectedText,
        sentenceContext: target.sentenceText,
        paragraphContext: target.paragraphText,
        paragraphId: target.paragraphId,
      });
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
        className={`relative inline transition-colors rounded-xs px-0.5 py-0.5 ${
          isHovered
            ? 'bg-[#1E3A5F]/10 text-[#171717] dark:bg-[#7FA8D6]/18 dark:text-[#EDEAE2]'
            : 'hover:bg-black/[0.03] dark:hover:bg-white/[0.04]'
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
              className="inline border-b border-dotted border-[#8B2635] dark:border-[#D48B8B] font-medium text-[#8B2635] dark:text-[#D48B8B] hover:border-solid cursor-help text-left rounded-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A5F] dark:focus-visible:ring-[#7FA8D6]"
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
        className={`inline transition-colors rounded-xs px-1 py-0.5 ${
          isHovered
            ? 'bg-[#1E3A5F]/10 text-[#171717] dark:bg-[#7FA8D6]/18 dark:text-[#EDEAE2]'
            : ''
        }`}
      >
        {textToShow || s.english}{' '}
      </span>
    );
  };

  return (
    <div className="flex flex-col flex-1 max-w-[1320px] w-full mx-auto px-5 md:px-10 py-8 space-y-6">
      {/* Editorial Folio Title Block */}
      <header className="space-y-4 pb-5 border-b border-[#D8D3C8] dark:border-[#2C2A26]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#5C5852] dark:text-[#9E998E]">
            <span className="font-medium text-[#171717] dark:text-[#EDEAE2]">{currentBook.authorEn}</span>
            <span aria-hidden="true">·</span>
            <span className="font-serif italic text-sm truncate max-w-[320px]">{currentBook.titleEn}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono text-[#1E3A5F] dark:text-[#7FA8D6] font-medium tabular-nums">
              Part {currentPageNumber} of {currentChapter.pages.length}
            </span>
          </div>

          <div className="flex items-center gap-3 text-xs text-[#78736A] dark:text-[#9E998E] font-mono tabular-nums">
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

        <h1 className="text-2xl md:text-[30px] font-serif font-semibold tracking-tight text-[#171717] dark:text-[#EDEAE2] leading-tight text-balance">
          {currentSectionTitle || currentChapter.titleEn}
        </h1>

        {/* Unified Editorial Control Strip (Zero Boxed-Cluster Clutter) */}
        <div className="flex flex-wrap items-center justify-between gap-y-3 gap-x-6 pt-2">
          {/* Translation Perspective Tabs */}
          <div
            role="tablist"
            aria-label="Translation mode"
            className="flex items-center gap-5 border-b border-transparent text-xs"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeMode === 'scholarly'}
              onClick={() => setActiveMode('scholarly')}
              className={`pb-1.5 font-persian font-medium border-b-2 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A5F] dark:focus-visible:ring-[#7FA8D6] ${
                activeMode === 'scholarly'
                  ? 'border-[#1E3A5F] text-[#1E3A5F] dark:border-[#7FA8D6] dark:text-[#7FA8D6]'
                  : 'border-transparent text-[#6E6A63] dark:text-[#9E998E] hover:text-[#171717] dark:hover:text-[#EDEAE2]'
              }`}
            >
              ترجمه اصطلاحی
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeMode === 'literal'}
              onClick={() => setActiveMode('literal')}
              className={`pb-1.5 font-persian font-medium border-b-2 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A5F] dark:focus-visible:ring-[#7FA8D6] ${
                activeMode === 'literal'
                  ? 'border-[#1E3A5F] text-[#1E3A5F] dark:border-[#7FA8D6] dark:text-[#7FA8D6]'
                  : 'border-transparent text-[#6E6A63] dark:text-[#9E998E] hover:text-[#171717] dark:hover:text-[#EDEAE2]'
              }`}
            >
              ترجمه تحت‌اللفظی
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeMode === 'both'}
              onClick={() => setActiveMode('both')}
              className={`pb-1.5 font-persian font-medium border-b-2 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A5F] dark:focus-visible:ring-[#7FA8D6] ${
                activeMode === 'both'
                  ? 'border-[#1E3A5F] text-[#1E3A5F] dark:border-[#7FA8D6] dark:text-[#7FA8D6]'
                  : 'border-transparent text-[#6E6A63] dark:text-[#9E998E] hover:text-[#171717] dark:hover:text-[#EDEAE2]'
              }`}
            >
              تطبیق دوگانه
            </button>
          </div>

          {/* Right Controls: Voice, Quality Tier & Typography Size */}
          <div className="flex flex-wrap items-center gap-3 text-xs text-[#5C5852] dark:text-[#9E998E]">
            {/* Voice Narrator & Speed */}
            <div className="flex items-center gap-1.5">
              <Volume2 className="w-3.5 h-3.5 text-[#1E3A5F] dark:text-[#7FA8D6] shrink-0" aria-hidden="true" />
              {onChangeVoiceName && (
                <select
                  value={voiceName}
                  onChange={(e) => onChangeVoiceName(e.target.value)}
                  aria-label="Narrator voice"
                  title="Select narrator voice"
                  className="bg-transparent text-xs font-medium text-[#171717] dark:text-[#EDEAE2] pr-1 py-0.5 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A5F] dark:focus-visible:ring-[#7FA8D6]"
                >
                  <option value="Charon" className="bg-white text-[#171717] dark:bg-[#1A1917] dark:text-[#EDEAE2]">Charon</option>
                  <option value="Kore" className="bg-white text-[#171717] dark:bg-[#1A1917] dark:text-[#EDEAE2]">Kore</option>
                  <option value="Zephyr" className="bg-white text-[#171717] dark:bg-[#1A1917] dark:text-[#EDEAE2]">Zephyr</option>
                  <option value="Fenrir" className="bg-white text-[#171717] dark:bg-[#1A1917] dark:text-[#EDEAE2]">Fenrir</option>
                  <option value="Puck" className="bg-white text-[#171717] dark:bg-[#1A1917] dark:text-[#EDEAE2]">Puck</option>
                </select>
              )}
              <div className="flex items-center gap-0.5">
                {[0.75, 1.0, 1.25].map((rate) => (
                  <button
                    type="button"
                    key={rate}
                    onClick={() => onChangeAudioRate(rate)}
                    aria-label={`Reading speed ${rate}x`}
                    className={`px-1.5 py-0.5 rounded text-[11px] font-mono tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A5F] dark:focus-visible:ring-[#7FA8D6] ${
                      audioRate === rate
                        ? 'text-[#171717] dark:text-[#EDEAE2] font-semibold bg-[#EAE6DF] dark:bg-[#24221E]'
                        : 'text-[#78736A] hover:text-[#171717] dark:hover:text-[#EDEAE2]'
                    }`}
                  >
                    {rate}x
                  </button>
                ))}
              </div>
              {audioStatus !== 'idle' && onStopAudio && (
                <button
                  type="button"
                  onClick={onStopAudio}
                  title="Stop audio playback"
                  aria-label="Stop audio playback"
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium text-[#8B2635] dark:text-[#D48B8B] hover:bg-[#8B2635]/10 transition-colors whitespace-nowrap shrink-0"
                >
                  <Square className="w-2.5 h-2.5 fill-current" aria-hidden="true" />
                  <span>Stop</span>
                </button>
              )}
            </div>

            <span className="h-3.5 w-px bg-[#D8D3C8] dark:bg-[#2C2A26]" aria-hidden="true" />

            {/* Two-Tier Quality Selector */}
            {onChangeQualityMode && (
              <div
                role="group"
                aria-label="AI quality tier"
                className="flex items-center gap-0.5 p-0.5 bg-[#EFECE5] dark:bg-[#1D1C19] rounded text-[11px]"
              >
                <button
                  type="button"
                  onClick={() => onChangeQualityMode('fast')}
                  aria-pressed={qualityMode === 'fast'}
                  title="Fast tier: lightweight model for quicker responses and lower quota use"
                  className={`px-2 py-0.5 rounded-xs font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A5F] dark:focus-visible:ring-[#7FA8D6] ${
                    qualityMode === 'fast'
                      ? 'bg-white dark:bg-[#2A2824] text-[#171717] dark:text-[#EDEAE2] shadow-2xs'
                      : 'text-[#6E6A63] dark:text-[#9E998E] hover:text-[#171717] dark:hover:text-[#EDEAE2]'
                  }`}
                >
                  Fast
                </button>
                <button
                  type="button"
                  onClick={() => onChangeQualityMode('scholarly')}
                  aria-pressed={qualityMode === 'scholarly'}
                  title="Scholarly tier: deeper philosophical reasoning and richer academic Persian"
                  className={`px-2 py-0.5 rounded-xs font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A5F] dark:focus-visible:ring-[#7FA8D6] ${
                    qualityMode === 'scholarly'
                      ? 'bg-white dark:bg-[#2A2824] text-[#1E3A5F] dark:text-[#7FA8D6] font-semibold shadow-2xs'
                      : 'text-[#6E6A63] dark:text-[#9E998E] hover:text-[#171717] dark:hover:text-[#EDEAE2]'
                  }`}
                >
                  Scholarly
                </button>
              </div>
            )}

            <span className="h-3.5 w-px bg-[#D8D3C8] dark:bg-[#2C2A26]" aria-hidden="true" />

            {/* Font Size Toggle */}
            <button
              type="button"
              onClick={() => setFontSize(fontSize === 'normal' ? 'large' : 'normal')}
              aria-label={fontSize === 'normal' ? 'Increase text size' : 'Reset text size'}
              className="px-2 py-0.5 rounded text-xs font-serif font-semibold text-[#5C5852] dark:text-[#9E998E] hover:text-[#171717] dark:hover:text-[#EDEAE2] hover:bg-[#EAE6DF]/70 dark:hover:bg-[#22201D] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A5F] dark:focus-visible:ring-[#7FA8D6]"
              title="Toggle Reading Font Size"
            >
              {fontSize === 'normal' ? 'A+' : 'A−'}
            </button>
          </div>
        </div>
      </header>

      {/* Clean Editorial Translation Strip (Zero Sparkles / Zero Dashed Box) */}
      {hasUntranslatedParagraphs && onTranslateSection && (
        <div className="py-3 px-4 rounded-md border border-[#E3DFD7] dark:border-[#2C2A26] bg-[#F3F1EC] dark:bg-[#181715] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2.5 text-[#171717] dark:text-[#EDEAE2]">
            <Languages className="w-4 h-4 text-[#1E3A5F] dark:text-[#7FA8D6] shrink-0" aria-hidden="true" />
            <div>
              <span className="font-medium block">Persian translation is not yet generated for this section</span>
              <span className="text-[#6E6A63] dark:text-[#9E998E] text-[11px]">
                Translates all paragraphs in one pass and stores them locally in your browser.
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onTranslateSection}
            disabled={isTranslatingSection}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded font-medium bg-[#1E3A5F] text-white hover:bg-[#162D4A] dark:bg-[#EDEAE2] dark:text-[#111110] dark:hover:bg-white disabled:opacity-45 shrink-0 whitespace-nowrap transition-colors"
          >
            {isTranslatingSection && <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />}
            <span>{isTranslatingSection ? 'Translating Section…' : 'Translate Section'}</span>
          </button>
        </div>
      )}

      {/* Translation Error Notice */}
      {translationError && (
        <div
          role="alert"
          className="p-3.5 rounded-md border border-[#8B2635]/30 dark:border-[#D48B8B]/30 bg-[#8B2635]/5 dark:bg-[#8B2635]/15 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#731F2B] dark:text-[#F2C6C6]"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <span className="font-semibold block">Translation Could Not Be Completed</span>
              <span className="opacity-90 text-[11px] block mt-0.5">{translationError}</span>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
            {onTranslateSection && (
              <button
                type="button"
                onClick={onTranslateSection}
                disabled={isTranslatingSection}
                className="px-3 py-1 rounded font-medium border border-[#8B2635]/30 bg-white dark:bg-[#1A1917] text-[#731F2B] dark:text-[#F2C6C6] hover:bg-white/80 whitespace-nowrap disabled:opacity-40 transition-colors"
              >
                {isTranslatingSection ? 'Retrying…' : 'Retry'}
              </button>
            )}
            {onDismissTranslationError && (
              <button
                type="button"
                onClick={onDismissTranslationError}
                aria-label="Dismiss translation error"
                className="p-1 rounded hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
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
          className="p-3.5 rounded-md border border-[#8B2635]/30 dark:border-[#D48B8B]/30 bg-[#8B2635]/5 dark:bg-[#8B2635]/15 flex items-center justify-between gap-3 text-xs text-[#731F2B] dark:text-[#F2C6C6]"
        >
          <div className="flex items-center gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{audioError}</span>
          </div>
          {onDismissAudioError && (
            <button
              type="button"
              onClick={onDismissAudioError}
              aria-label="Dismiss audio error"
              className="p-1 rounded hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      )}

      {/* Parallel Folio Column Headers */}
      <div className="hidden lg:grid grid-cols-2 gap-10 pb-2 border-b border-[#E3DFD7] dark:border-[#2C2A26] text-[11px] text-[#78736A] dark:text-[#9E998E]">
        <div className="flex items-center justify-between">
          <span className="font-medium tracking-wide text-[#5C5852] dark:text-[#C5C0B6]">
            English Source
          </span>
          <span className="font-serif italic">
            Highlight text for context · Click dotted terms for lexicon
          </span>
        </div>
        <div dir="rtl" className="flex items-center justify-between font-persian">
          <span className="font-medium text-[#1E3A5F] dark:text-[#7FA8D6]">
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

      {/* Continuous Parallel Folio Spread (Hairline Dividers, Zero Stacked Cards) */}
      <div className="divide-y divide-[#E3DFD7] dark:divide-[#2C2A26]">
        {paragraphs.map((p) => {
          const isParagraphHovered = hoveredParagraphId === p.id;
          const isUntranslated = !p.scholarlyFa || p.scholarlyFa.trim().length === 0;

          return (
            <article
              key={p.id}
              onMouseEnter={() => setHoveredParagraphId(p.id)}
              onMouseLeave={() => setHoveredParagraphId(null)}
              className={`group/para grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-10 py-7 px-2 -mx-2 rounded-sm transition-colors ${
                isParagraphHovered
                  ? 'bg-black/[0.015] dark:bg-white/[0.018]'
                  : ''
              }`}
            >
              {/* LEFT FOLIO: English Source (LTR) */}
              <div className="flex flex-col justify-between space-y-5 lg:pr-2">
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-[11px] text-[#8E8980] font-mono tabular-nums">
                    <span>§ {p.paragraphNumber}</span>
                    <span className="lg:hidden font-sans">English</span>
                  </div>

                  <div
                    onMouseUp={(e) => handleParagraphSelectionEnd(e, p)}
                    onTouchEnd={(e) => handleParagraphSelectionEnd(e, p)}
                    className={`english-text text-[#171717] dark:text-[#EDEAE2] ${
                      fontSize === 'large' ? 'text-[19px] leading-[1.82]' : 'text-[17px] leading-[1.78]'
                    }`}
                  >
                    {p.sentences.map((s) => renderEnglishSentence(s, p))}
                  </div>
                </div>

                {/* Quiet Unboxed Margin Action Links */}
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-2 text-xs text-[#6E6A63] dark:text-[#9E998E]">
                  {(() => {
                    const isThisAudioActive = activeAudioId === p.id;
                    const isThisLoading = isThisAudioActive && audioStatus === 'loading';
                    const isThisPlaying = isThisAudioActive && audioStatus === 'playing';
                    const isThisPaused = isThisAudioActive && audioStatus === 'paused';

                    return (
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onPlayAudio(p.englishText, audioRate, p.id)}
                          className={`inline-flex items-center gap-1.5 py-0.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A5F] dark:focus-visible:ring-[#7FA8D6] rounded-xs ${
                            isThisPlaying || isThisPaused
                              ? 'text-[#1E3A5F] dark:text-[#7FA8D6] font-semibold'
                              : 'hover:text-[#171717] dark:hover:text-[#EDEAE2]'
                          }`}
                        >
                          {isThisLoading ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                          ) : isThisPlaying ? (
                            <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                          ) : isThisPaused ? (
                            <Play className="w-3.5 h-3.5" aria-hidden="true" />
                          ) : (
                            <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                          )}
                          <span>
                            {isThisLoading
                              ? 'Loading…'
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
                            className="inline-flex items-center gap-1 py-0.5 text-xs font-medium text-[#8B2635] dark:text-[#D48B8B] hover:underline whitespace-nowrap shrink-0"
                          >
                            <Square className="w-2.5 h-2.5 fill-current" aria-hidden="true" />
                            <span>Stop</span>
                          </button>
                        )}
                      </div>
                    );
                  })()}

                  <button
                    type="button"
                    onClick={() => {
                      const targetSentence =
                        lastSentenceByParagraphRef.current.get(p.id) || p.sentences[0];
                      onOpenSentenceModal(targetSentence, p.sentences);
                    }}
                    className="inline-flex items-center gap-1.5 py-0.5 hover:text-[#171717] dark:hover:text-[#EDEAE2] text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A5F] dark:focus-visible:ring-[#7FA8D6] rounded-xs whitespace-nowrap"
                  >
                    <Search className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Syntax</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onOpenArgumentModal(p)}
                    className="inline-flex items-center gap-1.5 py-0.5 hover:text-[#171717] dark:hover:text-[#EDEAE2] text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A5F] dark:focus-visible:ring-[#7FA8D6] rounded-xs whitespace-nowrap"
                  >
                    <Scale className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Argument</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onOpenCreateCard(p.englishText, p.scholarlyFa)}
                    className="inline-flex items-center gap-1.5 py-0.5 hover:text-[#171717] dark:hover:text-[#EDEAE2] text-xs font-medium transition-colors ml-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A5F] dark:focus-visible:ring-[#7FA8D6] rounded-xs whitespace-nowrap"
                    title="Take Margin Note / Create Card"
                  >
                    <PlusCircle className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Annotate</span>
                  </button>
                </div>
              </div>

              {/* RIGHT FOLIO: Persian Parallel Translation (RTL) */}
              <div
                dir="rtl"
                className="flex flex-col justify-between space-y-5 pt-5 lg:pt-0 border-t lg:border-t-0 lg:border-r border-[#E3DFD7] dark:border-[#2C2A26] lg:pr-8"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-[11px] text-[#8E8980] font-persian">
                    <span className="font-medium text-[#1E3A5F] dark:text-[#7FA8D6]">
                      بند {p.paragraphNumber}
                    </span>
                    <span className="lg:hidden">
                      {activeMode === 'literal' ? 'تحت‌اللفظی' : 'اصطلاحی'}
                    </span>
                  </div>

                  {isUntranslated ? (
                    <div className="py-5 px-4 rounded border border-[#E3DFD7] dark:border-[#2C2A26] bg-[#F3F1EC]/60 dark:bg-[#181715]/60 text-center text-xs text-[#6E6A63] dark:text-[#9E998E] font-persian space-y-2.5">
                      <p>این بند هنوز ترجمه نشده است.</p>
                      {onTranslateSection && (
                        <button
                          type="button"
                          onClick={onTranslateSection}
                          disabled={isTranslatingSection}
                          className="px-3.5 py-1.5 rounded bg-[#1E3A5F] text-white dark:bg-[#EDEAE2] dark:text-[#111110] text-xs font-medium hover:opacity-90 transition-opacity disabled:opacity-40"
                        >
                          ترجمه این بخش
                        </button>
                      )}
                    </div>
                  ) : activeMode === 'both' ? (
                    <div className="space-y-4">
                      <div className="space-y-1.5">
                        <span className="text-[11px] font-semibold text-[#1E3A5F] dark:text-[#7FA8D6] font-persian block">
                          ترجمه اصطلاحی و مفهومی
                        </span>
                        <div
                          className={`persian-text text-[#171717] dark:text-[#EDEAE2] ${
                            fontSize === 'large' ? 'text-[17px]' : 'text-[15.5px]'
                          }`}
                        >
                          {p.scholarlyFa}
                        </div>
                      </div>

                      <div className="pt-3.5 border-t border-[#E3DFD7]/80 dark:border-[#2C2A26]/80 space-y-1.5">
                        <span className="text-[11px] font-semibold text-[#6E6A63] dark:text-[#9E998E] font-persian block">
                          ترجمه تحت‌اللفظی (ساختاری)
                        </span>
                        <div
                          className={`persian-text text-[#4B4843] dark:text-[#C5C0B6] ${
                            fontSize === 'large' ? 'text-[15.5px]' : 'text-[14px]'
                          }`}
                        >
                          {p.literalFa}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div
                      className={`persian-text text-[#171717] dark:text-[#EDEAE2] ${
                        fontSize === 'large' ? 'text-[17px]' : 'text-[15.5px]'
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

                  {/* Clean Inline Key Concepts (No Candy Pill Badges) */}
                  {(() => {
                    const dynamicTerms = getParagraphDynamicTerms(p);
                    if (dynamicTerms.length === 0) return null;
                    return (
                      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 pt-2 text-xs font-persian">
                        <span className="text-[11px] text-[#78736A] dark:text-[#9E998E]">
                          مفاهیم کلیدی:
                        </span>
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
                              className="inline-flex items-baseline gap-1 border-b border-dotted border-[#8B2635]/50 dark:border-[#D48B8B]/50 text-[#8B2635] dark:text-[#D48B8B] hover:border-solid transition-colors cursor-pointer"
                            >
                              <span className="font-medium">{displayLabel}</span>
                              {t.fa && t.term && (
                                <span dir="ltr" className="text-[11px] font-serif opacity-75">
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

                {/* Editorial Core Summary (No Emoji) */}
                {p.coreIdeaFa && (
                  <div className="pt-2.5 text-xs text-[#5C5852] dark:text-[#9E998E] font-persian border-t border-[#E3DFD7]/70 dark:border-[#2C2A26]/70 leading-relaxed">
                    <span className="font-semibold text-[#171717] dark:text-[#EDEAE2]">
                      چکیده برهان:{' '}
                    </span>
                    {p.coreIdeaFa}
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </div>

      {/* Editorial Pagination Footer */}
      <footer className="pt-8 pb-12 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-[#D8D3C8] dark:border-[#2C2A26]">
        <button
          type="button"
          onClick={onPrevSection}
          disabled={!hasPrevSection}
          className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 py-2 rounded border border-[#D4CFC5] dark:border-[#3A3732] hover:bg-[#EFECE5] dark:hover:bg-[#1D1C19] disabled:opacity-30 disabled:cursor-not-allowed text-xs font-medium text-[#171717] dark:text-[#EDEAE2] transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Previous Section</span>
        </button>

        <div className="flex items-center gap-4">
          {onToggleMarkRead && (
            <button
              type="button"
              onClick={onToggleMarkRead}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded border text-xs font-medium transition-colors ${
                isCurrentSectionRead
                  ? 'border-[#1E3A5F] bg-[#1E3A5F]/10 text-[#1E3A5F] dark:border-[#7FA8D6] dark:bg-[#7FA8D6]/15 dark:text-[#7FA8D6]'
                  : 'border-[#D4CFC5] dark:border-[#3A3732] text-[#5C5852] dark:text-[#9E998E] hover:text-[#171717] dark:hover:text-[#EDEAE2]'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{isCurrentSectionRead ? 'Completed' : 'Mark Part as Read'}</span>
            </button>
          )}

          <span className="text-xs font-mono text-[#78736A] dark:text-[#9E998E] tabular-nums">
            Part {currentPageNumber} of {currentChapter.pages.length}
          </span>
        </div>

        <button
          type="button"
          onClick={onNextSection}
          disabled={!hasNextSection}
          className="w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-2 rounded bg-[#1E3A5F] hover:bg-[#162D4A] text-white dark:bg-[#EDEAE2] dark:text-[#111110] dark:hover:bg-white disabled:opacity-30 disabled:cursor-not-allowed text-xs font-medium transition-colors"
        >
          <span>Next Section</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </footer>

      {/* Archival Context Lookup Popover (Zero Sparkles / Zero Floating Pill) */}
      {selectionPopover &&
        (() => {
          const isReadyTrigger = selectionPopover.status === 'ready';
          const boxWidth = isReadyTrigger
            ? 200
            : Math.min(420, typeof window !== 'undefined' ? window.innerWidth - 24 : 420);
          const centerX =
            selectionPopover.anchorRect.left + selectionPopover.anchorRect.width / 2;
          const viewportW = typeof window !== 'undefined' ? window.innerWidth : 1024;
          const viewportH = typeof window !== 'undefined' ? window.innerHeight : 800;
          const left = Math.max(12, Math.min(viewportW - boxWidth - 12, centerX - boxWidth / 2));
          const spaceBelow = viewportH - selectionPopover.anchorRect.bottom;
          const placeAbove = isReadyTrigger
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
                width: isReadyTrigger ? 'auto' : `${boxWidth}px`,
                transform: placeAbove ? 'translateY(-100%)' : undefined,
              }}
              className="fixed z-40"
            >
              {isReadyTrigger ? (
                <button
                  type="button"
                  onClick={handleTriggerSelectionLookup}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#171717] dark:bg-[#EDEAE2] text-[#F9F8F6] dark:text-[#111110] text-xs font-medium shadow-lg hover:opacity-90 transition-opacity whitespace-nowrap"
                >
                  <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Philosophical Context</span>
                </button>
              ) : (
                <div className="rounded-lg border border-[#D4CFC5] dark:border-[#3A3732] bg-white dark:bg-[#1A1917] shadow-2xl overflow-hidden text-xs">
                  <div className="flex items-center justify-between gap-2 px-4 py-2.5 border-b border-[#E3DFD7] dark:border-[#2C2A26] bg-[#F9F8F6] dark:bg-[#141311]">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="font-serif font-semibold italic text-sm text-[#171717] dark:text-[#EDEAE2] truncate">
                        “{selectionPopover.selectedText}”
                      </span>
                      {selectionPopover.status === 'loaded' &&
                        selectionPopover.result?.traditionOrOrigin && (
                          <span
                            dir="auto"
                            className="text-[11px] text-[#8B2635] dark:text-[#D48B8B] truncate max-w-[180px]"
                          >
                            · {selectionPopover.result.traditionOrOrigin}
                          </span>
                        )}
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectionPopover(null)}
                      aria-label="Close philosophical background"
                      className="p-1 rounded text-[#78736A] hover:text-[#171717] dark:hover:text-[#EDEAE2] shrink-0"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="p-4 space-y-3.5 max-h-[65vh] overflow-y-auto overscroll-contain">
                    {selectionPopover.status === 'loading' && (
                      <div
                        aria-live="polite"
                        className="flex items-center gap-2.5 py-2 text-[#5C5852] dark:text-[#C5C0B6]"
                      >
                        <Loader2 className="w-4 h-4 text-[#1E3A5F] dark:text-[#7FA8D6] animate-spin shrink-0" aria-hidden="true" />
                        <span>Tracing philosophical history &amp; context…</span>
                      </div>
                    )}

                    {selectionPopover.status === 'error' && (
                      <div className="space-y-2 text-[#8B2635] dark:text-[#F2C6C6]">
                        <div className="flex items-start gap-2">
                          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                          <span>{selectionPopover.error}</span>
                        </div>
                        <button
                          type="button"
                          onClick={handleTriggerSelectionLookup}
                          className="px-2.5 py-1 rounded border border-[#8B2635]/30 text-[11px] font-medium hover:bg-[#8B2635]/5"
                        >
                          Try again
                        </button>
                      </div>
                    )}

                    {selectionPopover.status === 'loaded' && selectionPopover.result && (
                      <>
                        <div
                          dir="rtl"
                          className="pb-2.5 border-b border-[#E3DFD7] dark:border-[#2C2A26] font-persian space-y-1"
                        >
                          <div className="flex items-center justify-between gap-2 text-[11px] text-[#78736A] dark:text-[#9E998E]">
                            <span>معنای دقیق در این متن:</span>
                            {selectionPopover.result.standardPersian &&
                              selectionPopover.result.standardPersian.trim() !==
                                selectionPopover.result.contextualMeaningFa.trim() && (
                                <span className="font-medium text-[#1E3A5F] dark:text-[#7FA8D6]">
                                  معادل رایج: {selectionPopover.result.standardPersian}
                                </span>
                              )}
                          </div>
                          <p className="text-sm font-semibold text-[#171717] dark:text-[#EDEAE2]">
                            {selectionPopover.result.contextualMeaningFa ||
                              selectionPopover.result.standardPersian}
                          </p>
                        </div>

                        {selectionPopover.result.keyThinkers && (
                          <div className="text-[11px] text-[#5C5852] dark:text-[#C5C0B6] leading-relaxed">
                            <span className="font-semibold text-[#171717] dark:text-[#EDEAE2]">
                              Key Thinkers:{' '}
                            </span>
                            <span>{selectionPopover.result.keyThinkers}</span>
                          </div>
                        )}

                        <div className="space-y-1">
                          <span className="text-[11px] font-medium text-[#78736A] dark:text-[#9E998E] block">
                            Philosophical History &amp; Background
                          </span>
                          <p className="text-[#2C2A26] dark:text-[#DCD8CF] leading-relaxed font-serif text-[13.5px]">
                            {selectionPopover.result.philosophicalBackgroundEn}
                          </p>
                        </div>

                        <p
                          dir="rtl"
                          className="text-[#5C5852] dark:text-[#B8B3AA] leading-relaxed font-persian pt-2 border-t border-[#E3DFD7] dark:border-[#2C2A26]"
                        >
                          {selectionPopover.result.philosophicalBackgroundFa}
                        </p>

                        <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#E3DFD7] dark:border-[#2C2A26]">
                          <button
                            type="button"
                            onClick={() =>
                              onPlayAudio(selectionPopover.selectedText, audioRate)
                            }
                            className="inline-flex items-center gap-1 text-[11px] text-[#5C5852] dark:text-[#9E998E] hover:text-[#171717] dark:hover:text-[#EDEAE2]"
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
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#1E3A5F]/10 dark:bg-[#7FA8D6]/15 text-[#1E3A5F] dark:text-[#7FA8D6] hover:bg-[#1E3A5F]/15 font-medium text-[11px] transition-colors"
                          >
                            <BookMarked className="w-3.5 h-3.5" />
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
