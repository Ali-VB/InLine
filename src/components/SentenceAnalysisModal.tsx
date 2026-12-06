import React, { useEffect, useState } from 'react';
import {
  X,
  Search,
  Volume2,
  BookmarkCheck,
  BookmarkPlus,
  CheckCircle2,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { SentencePair, Book } from '../types';

interface SentenceAnalysisModalProps {
  sentence: SentencePair;
  paragraphSentences?: SentencePair[];
  currentBook: Book;
  onClose: () => void;
  onSaveStudyCard: (card: {
    type: 'argument' | 'vocabulary' | 'critique' | 'question';
    title: string;
    englishQuote: string;
    persianQuote: string;
    commentary: string;
    tags: string[];
  }) => void;
  onPlayAudio: (text: string) => void;
  onLiveAnalyze?: (sentence: string) => Promise<any>;
}

export const SentenceAnalysisModal: React.FC<SentenceAnalysisModalProps> = ({
  sentence,
  paragraphSentences,
  currentBook,
  onClose,
  onSaveStudyCard,
  onPlayAudio,
  onLiveAnalyze,
}) => {
  const sentencesList =
    paragraphSentences && paragraphSentences.length > 0 ? paragraphSentences : [sentence];
  const initialIdx = Math.max(
    0,
    sentencesList.findIndex((s) => s.id === sentence.id)
  );
  const [activeIndex, setActiveIndex] = useState(initialIdx);
  const activeSentence = sentencesList[activeIndex] || sentence;

  const [breakdownCache, setBreakdownCache] = useState<Record<string, any>>(() => {
    const init: Record<string, any> = {};
    for (const s of sentencesList) {
      if (s.grammarBreakdown) init[s.id] = s.grammarBreakdown;
    }
    return init;
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSaved, setIsSaved] = useState(false);

  const breakdown = breakdownCache[activeSentence.id] || activeSentence.grammarBreakdown;

  useEffect(() => {
    setIsSaved(false);
    setError(null);
  }, [activeSentence.id]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const handleLiveAnalyze = async () => {
    if (!onLiveAnalyze) return;
    setIsLoading(true);
    setError(null);
    try {
      const res = await onLiveAnalyze(activeSentence.english);
      if (res) {
        setBreakdownCache((prev) => ({ ...prev, [activeSentence.id]: res }));
      }
    } catch (e: any) {
      setError(e?.message || 'Unable to analyze this sentence right now.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveCard = () => {
    const commentary = `[Grammatical & Propositional Breakdown]\nMain Clause: ${
      breakdown?.mainClause || 'N/A'
    }\nCore Proposition (EN): ${breakdown?.corePropositionEn || activeSentence.english}\nCore Proposition (FA): ${
      breakdown?.corePropositionFa || activeSentence.scholarlyFa
    }`;

    onSaveStudyCard({
      type: 'vocabulary',
      title: `Sentence Syntax: ${activeSentence.english.slice(0, 45)}…`,
      englishQuote: activeSentence.english,
      persianQuote: activeSentence.scholarlyFa,
      commentary,
      tags: ['sentence-syntax', currentBook.authorEn],
    });
    setIsSaved(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="sentence-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-2xl max-h-[90vh] flex flex-col bg-[#F9F8F6] dark:bg-[#141311] border border-[#D4CFC5] dark:border-[#2C2A26] rounded-lg shadow-xl overflow-hidden overscroll-contain"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-6 py-4 border-b border-[#E3DFD7] dark:border-[#2C2A26] bg-[#F3F1EC] dark:bg-[#181715]">
          <div className="flex items-center gap-3 min-w-0">
            <Search className="w-5 h-5 text-[#1E3A5F] dark:text-[#7FA8D6] shrink-0" aria-hidden="true" />
            <div className="min-w-0">
              <h2
                id="sentence-modal-title"
                className="text-base font-serif font-semibold text-[#171717] dark:text-[#EDEAE2] truncate"
              >
                Sentence &amp; Syntax Analysis
              </h2>
              <p className="text-xs text-[#5C5852] dark:text-[#9E998E]">
                Grammatical decomposition for close reading
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {sentencesList.length > 1 && (
              <div className="flex items-center gap-1 bg-white dark:bg-[#1A1917] px-1.5 py-1 rounded-md border border-[#D4CFC5] dark:border-[#2C2A26] text-xs">
                <button
                  type="button"
                  onClick={() => setActiveIndex((prev) => Math.max(0, prev - 1))}
                  disabled={activeIndex === 0 || isLoading}
                  aria-label="Previous sentence"
                  className="p-0.5 rounded hover:bg-[#F3F1EC] dark:hover:bg-[#2C2A26] disabled:opacity-30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A5F]"
                >
                  <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
                <span className="px-1 font-mono text-[11px] tabular-nums text-[#5C5852] dark:text-[#C5C0B6]">
                  {activeIndex + 1} / {sentencesList.length}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setActiveIndex((prev) => Math.min(sentencesList.length - 1, prev + 1))
                  }
                  disabled={activeIndex === sentencesList.length - 1 || isLoading}
                  aria-label="Next sentence"
                  className="p-0.5 rounded hover:bg-[#F3F1EC] dark:hover:bg-[#2C2A26] disabled:opacity-30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A5F]"
                >
                  <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={onClose}
              aria-label="Close sentence analysis"
              className="p-1.5 rounded text-[#5C5852] dark:text-[#9E998E] hover:text-[#171717] dark:hover:text-[#EDEAE2] hover:bg-[#E3DFD7]/50 dark:hover:bg-[#2C2A26] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A5F]"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5 overscroll-contain">
          {/* Target Sentence Box */}
          <div className="p-4 rounded-md border border-[#E3DFD7] dark:border-[#2C2A26] bg-white dark:bg-[#1A1917] space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#78736A] dark:text-[#9E998E]">
                Original Academic Sentence
              </span>
              <button
                type="button"
                onClick={() => onPlayAudio(activeSentence.english)}
                className="flex items-center gap-1.5 px-2 py-1 rounded text-xs font-medium text-[#5C5852] dark:text-[#C5C0B6] hover:text-[#1E3A5F] dark:hover:text-[#7FA8D6] hover:bg-[#F3F1EC] dark:hover:bg-[#2C2A26] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A5F]"
              >
                <Volume2 className="w-3.5 h-3.5 text-[#1E3A5F] dark:text-[#7FA8D6]" aria-hidden="true" />
                <span>Listen</span>
              </button>
            </div>
            <p className="font-serif text-sm text-[#171717] dark:text-[#EDEAE2] leading-relaxed">
              “{activeSentence.english}”
            </p>
            {activeSentence.scholarlyFa && (
              <div className="pt-2 border-t border-[#E3DFD7] dark:border-[#2C2A26]">
                <p dir="rtl" className="font-persian text-xs text-[#5C5852] dark:text-[#9E998E] leading-relaxed text-right">
                  {activeSentence.scholarlyFa}
                </p>
              </div>
            )}
          </div>

          {error && (
            <div
              role="alert"
              className="p-3.5 rounded-md border border-[#8B2635]/30 dark:border-[#D48B8B]/30 bg-[#8B2635]/[0.06] dark:bg-[#D48B8B]/[0.08] flex items-center justify-between gap-3 text-xs text-[#8B2635] dark:text-[#D48B8B]"
            >
              <div className="flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{error}</span>
              </div>
              <button
                type="button"
                onClick={handleLiveAnalyze}
                className="px-2.5 py-1 rounded border border-[#8B2635]/40 dark:border-[#D48B8B]/40 bg-white dark:bg-[#1A1917] font-medium hover:bg-[#8B2635]/10 shrink-0"
              >
                Retry
              </button>
            </div>
          )}

          {!breakdown && !isLoading && (
            <div className="text-center py-6 space-y-3 border border-[#E3DFD7] dark:border-[#2C2A26] rounded-md bg-white dark:bg-[#1A1917] px-6">
              <p className="text-xs text-[#5C5852] dark:text-[#9E998E] max-w-md mx-auto">
                Deconstruct this sentence’s subject-predicate core, subordinate clauses, and logical proposition.
              </p>
              <button
                type="button"
                onClick={handleLiveAnalyze}
                className="px-4 py-2 text-xs font-medium text-white bg-[#1E3A5F] hover:bg-[#162C49] dark:bg-[#7FA8D6] dark:text-[#111110] dark:hover:bg-[#93B8E0] rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A5F]"
              >
                Deconstruct Sentence Structure
              </button>
            </div>
          )}

          {isLoading && (
            <div aria-live="polite" className="text-center py-8 space-y-2.5">
              <div className="inline-block animate-spin rounded-full h-6 w-6 border-2 border-[#1E3A5F] dark:border-[#7FA8D6] border-t-transparent" />
              <p className="text-xs text-[#5C5852] dark:text-[#9E998E]">
                Deconstructing clauses and proposition…
              </p>
            </div>
          )}

          {breakdown && (
            <div className="space-y-4">
              {/* Main Clause & Subject-Verb */}
              <div className="p-4 rounded-md border border-[#1E3A5F]/25 dark:border-[#7FA8D6]/30 bg-[#1E3A5F]/[0.04] dark:bg-[#7FA8D6]/[0.07] space-y-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#1E3A5F] dark:text-[#7FA8D6] flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Independent Main Clause (هسته گزاره اصلی)</span>
                </span>
                <p className="text-xs font-serif font-semibold text-[#171717] dark:text-[#EDEAE2]">
                  {breakdown.mainClause}
                </p>
                {breakdown.syntacticSubject && (
                  <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#5C5852] dark:text-[#C5C0B6] pt-1 font-mono">
                    <span>Subject: {breakdown.syntacticSubject}</span>
                    <span aria-hidden="true">·</span>
                    <span>Verb: {breakdown.syntacticVerb || 'operative verb'}</span>
                  </div>
                )}
              </div>

              {/* Subordinate Clauses */}
              {breakdown.subordinateClauses && breakdown.subordinateClauses.length > 0 && (
                <div className="space-y-2">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#78736A] dark:text-[#9E998E]">
                    Subordinate &amp; Qualifying Clauses (بندهای وابسته و قیدی)
                  </span>
                  <div className="rounded-md border border-[#E3DFD7] dark:border-[#2C2A26] bg-white dark:bg-[#1A1917] divide-y divide-[#E3DFD7] dark:divide-[#2C2A26]">
                    {breakdown.subordinateClauses.map((clause: string, i: number) => (
                      <div
                        key={i}
                        className="px-3.5 py-2.5 text-xs text-[#3F3C37] dark:text-[#C5C0B6]"
                      >
                        • {clause}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Core Proposition (Simplified) */}
              <div className="p-4 rounded-md border border-[#E3DFD7] dark:border-[#2C2A26] bg-white dark:bg-[#1A1917] space-y-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8B2635] dark:text-[#D48B8B]">
                  Core Proposition in Plain Terms (مفهوم بنیادین به زبان ساده)
                </span>
                <p className="text-xs text-[#171717] dark:text-[#EDEAE2] leading-relaxed font-serif">
                  {breakdown.corePropositionEn}
                </p>
                <p dir="rtl" className="text-xs font-persian text-[#5C5852] dark:text-[#C5C0B6] text-right leading-relaxed pt-2 border-t border-[#E3DFD7] dark:border-[#2C2A26]">
                  {breakdown.corePropositionFa}
                </p>
              </div>

              {/* Difficult Vocabulary */}
              {breakdown.difficultVocabulary && breakdown.difficultVocabulary.length > 0 && (
                <div className="space-y-2">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#78736A] dark:text-[#9E998E]">
                    Specialized Vocabulary
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {breakdown.difficultVocabulary.map((vocab: any, i: number) => (
                      <div
                        key={i}
                        className="px-3 py-2 rounded-md border border-[#E3DFD7] dark:border-[#2C2A26] bg-white dark:bg-[#1A1917] flex items-center justify-between gap-2 text-xs"
                      >
                        <span className="font-medium text-[#171717] dark:text-[#EDEAE2]">{vocab.word}</span>
                        <span dir="rtl" className="font-persian text-[#1E3A5F] dark:text-[#7FA8D6]">{vocab.persianTranslation}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-3 border-t border-[#E3DFD7] dark:border-[#2C2A26] bg-[#F3F1EC] dark:bg-[#181715]">
          <button
            type="button"
            onClick={() => onPlayAudio(activeSentence.english)}
            className="flex items-center gap-1.5 text-xs text-[#5C5852] dark:text-[#9E998E] hover:text-[#171717] dark:hover:text-[#EDEAE2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A5F] rounded"
          >
            <Volume2 className="w-4 h-4 text-[#1E3A5F] dark:text-[#7FA8D6]" aria-hidden="true" />
            <span>Pronounce Sentence</span>
          </button>
          <button
            type="button"
            onClick={handleSaveCard}
            disabled={isSaved}
            className={`flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A5F] ${
              isSaved
                ? 'bg-[#1F5E3B] text-white cursor-default'
                : 'bg-[#1E3A5F] text-white hover:bg-[#162C49] dark:bg-[#7FA8D6] dark:text-[#111110] dark:hover:bg-[#93B8E0]'
            }`}
          >
            {isSaved ? <BookmarkCheck className="w-4 h-4" aria-hidden="true" /> : <BookmarkPlus className="w-4 h-4" aria-hidden="true" />}
            <span>{isSaved ? 'Saved to Study Deck' : 'Save to Study Deck'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
