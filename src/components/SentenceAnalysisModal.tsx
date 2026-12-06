import React, { useEffect, useState } from 'react';
import {
  X,
  Search,
  Volume2,
  BookmarkCheck,
  Sparkles,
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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="sentence-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-2xl max-h-[90vh] flex flex-col bg-[#FBF9F5] dark:bg-[#0F172A] border border-stone-200 dark:border-stone-800 rounded-2xl shadow-2xl overflow-hidden overscroll-contain"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-6 py-4 border-b border-stone-200 dark:border-stone-800 bg-white/50 dark:bg-stone-900/50">
          <div className="flex items-center gap-3 min-w-0">
            <div className="p-2 rounded-lg bg-indigo-100 dark:bg-indigo-950/60 text-indigo-800 dark:text-indigo-400 shrink-0">
              <Search className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h2
                id="sentence-modal-title"
                className="text-base font-serif font-bold text-stone-900 dark:text-stone-100 truncate"
              >
                Socratic Sentence &amp; Syntax Analysis
              </h2>
              <p className="text-xs text-stone-500 dark:text-stone-400">
                Grammatical decomposition for non-native readers
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {sentencesList.length > 1 && (
              <div className="flex items-center gap-1 bg-stone-100 dark:bg-stone-900 px-1.5 py-1 rounded-lg border border-stone-200 dark:border-stone-800 text-xs">
                <button
                  type="button"
                  onClick={() => setActiveIndex((prev) => Math.max(0, prev - 1))}
                  disabled={activeIndex === 0 || isLoading}
                  aria-label="Previous sentence"
                  className="p-0.5 rounded hover:bg-white dark:hover:bg-stone-800 disabled:opacity-30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600"
                >
                  <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
                <span className="px-1 font-mono text-[11px] tabular-nums text-stone-600 dark:text-stone-300">
                  {activeIndex + 1} / {sentencesList.length}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setActiveIndex((prev) => Math.min(sentencesList.length - 1, prev + 1))
                  }
                  disabled={activeIndex === sentencesList.length - 1 || isLoading}
                  aria-label="Next sentence"
                  className="p-0.5 rounded hover:bg-white dark:hover:bg-stone-800 disabled:opacity-30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600"
                >
                  <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={onClose}
              aria-label="Close sentence analysis"
              className="p-1.5 rounded-lg text-stone-500 hover:text-stone-800 dark:hover:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 overscroll-contain">
          {/* Target Sentence Box */}
          <div className="p-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900/60 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-400">
                Original Academic Sentence
              </span>
              <button
                type="button"
                onClick={() => onPlayAudio(activeSentence.english)}
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600"
              >
                <Volume2 className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" aria-hidden="true" />
                <span>Listen Pronunciation</span>
              </button>
            </div>
            <p className="font-serif text-sm text-stone-900 dark:text-stone-100 leading-relaxed">
              “{activeSentence.english}”
            </p>
            {activeSentence.scholarlyFa && (
              <div className="pt-2 border-t border-stone-100 dark:border-stone-800">
                <p dir="rtl" className="font-persian text-xs text-stone-600 dark:text-stone-400 leading-relaxed text-right">
                  {activeSentence.scholarlyFa}
                </p>
              </div>
            )}
          </div>

          {error && (
            <div
              role="alert"
              className="p-3.5 rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50/80 dark:bg-red-950/30 flex items-center justify-between gap-3 text-xs text-red-900 dark:text-red-200"
            >
              <div className="flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{error}</span>
              </div>
              <button
                type="button"
                onClick={handleLiveAnalyze}
                className="px-2.5 py-1 rounded-md border border-red-300 dark:border-red-800 bg-white dark:bg-stone-900 font-semibold hover:bg-red-100/60 shrink-0"
              >
                Retry
              </button>
            </div>
          )}

          {!breakdown && !isLoading && (
            <div className="text-center py-6 space-y-3">
              <p className="text-xs text-stone-500 dark:text-stone-400 max-w-md mx-auto">
                Deconstruct this sentence’s subject-predicate core, subordinate clauses, and logical proposition.
              </p>
              <button
                type="button"
                onClick={handleLiveAnalyze}
                className="px-4 py-2 text-xs font-semibold text-white bg-indigo-700 hover:bg-indigo-600 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
              >
                Deconstruct Sentence Structure
              </button>
            </div>
          )}

          {isLoading && (
            <div aria-live="polite" className="text-center py-8 space-y-2">
              <div className="inline-block animate-spin rounded-full h-7 w-7 border-4 border-indigo-600 border-t-transparent" />
              <p className="text-xs text-stone-500">Deconstructing clauses and proposition…</p>
            </div>
          )}

          {breakdown && (
            <div className="space-y-4">
              {/* Main Clause & Subject-Verb */}
              <div className="p-4 rounded-xl border border-indigo-200 dark:border-indigo-900/60 bg-indigo-50/50 dark:bg-indigo-950/20 space-y-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-indigo-900 dark:text-indigo-300 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                  Independent Main Clause (هسته گزاره اصلی)
                </span>
                <p className="text-xs font-serif font-semibold text-indigo-950 dark:text-indigo-100">
                  {breakdown.mainClause}
                </p>
                {breakdown.syntacticSubject && (
                  <div className="flex flex-wrap items-center gap-3 text-[11px] text-indigo-800 dark:text-indigo-300 pt-1 font-mono">
                    <span>Subject: {breakdown.syntacticSubject}</span>
                    <span aria-hidden="true">·</span>
                    <span>Verb: {breakdown.syntacticVerb || 'operative verb'}</span>
                  </div>
                )}
              </div>

              {/* Subordinate Clauses */}
              {breakdown.subordinateClauses && breakdown.subordinateClauses.length > 0 && (
                <div className="space-y-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                    Subordinate &amp; Qualifying Clauses (بندهای وابسته و قیدی)
                  </span>
                  <div className="space-y-1.5">
                    {breakdown.subordinateClauses.map((clause: string, i: number) => (
                      <div
                        key={i}
                        className="p-2.5 rounded-lg border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-900/40 text-xs text-stone-700 dark:text-stone-300"
                      >
                        • {clause}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Core Proposition (Simplified) */}
              <div className="p-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900/60 space-y-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                  Core Proposition in Plain Terms (مفهوم بنیادین به زبان ساده)
                </span>
                <p className="text-xs text-stone-800 dark:text-stone-200 leading-relaxed">
                  {breakdown.corePropositionEn}
                </p>
                <p dir="rtl" className="text-xs font-persian text-stone-600 dark:text-stone-400 text-right leading-relaxed pt-1 border-t border-stone-100 dark:border-stone-800">
                  {breakdown.corePropositionFa}
                </p>
              </div>

              {/* Difficult Vocabulary */}
              {breakdown.difficultVocabulary && breakdown.difficultVocabulary.length > 0 && (
                <div className="space-y-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                    Specialized Vocabulary
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {breakdown.difficultVocabulary.map((vocab: any, i: number) => (
                      <div
                        key={i}
                        className="p-2.5 rounded-lg border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900/40 flex items-center justify-between gap-2 text-xs"
                      >
                        <span className="font-semibold text-stone-800 dark:text-stone-200">{vocab.word}</span>
                        <span dir="rtl" className="font-persian text-amber-800 dark:text-amber-400">{vocab.persianTranslation}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-3 border-t border-stone-200 dark:border-stone-800 bg-white/50 dark:bg-stone-900/50">
          <button
            type="button"
            onClick={() => onPlayAudio(activeSentence.english)}
            className="flex items-center gap-1.5 text-xs text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 rounded"
          >
            <Volume2 className="w-4 h-4 text-amber-600" aria-hidden="true" />
            <span>Pronounce Sentence</span>
          </button>
          <button
            type="button"
            onClick={handleSaveCard}
            disabled={isSaved}
            className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 ${
              isSaved
                ? 'bg-emerald-700 text-white cursor-default'
                : 'bg-stone-900 text-white hover:bg-stone-800 dark:bg-stone-100 dark:text-stone-900 dark:hover:bg-white'
            }`}
          >
            {isSaved ? <BookmarkCheck className="w-4 h-4" aria-hidden="true" /> : <Sparkles className="w-4 h-4" aria-hidden="true" />}
            <span>{isSaved ? 'Saved to Study Deck' : 'Save to Study Deck'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
