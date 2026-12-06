import React, { useEffect, useState } from 'react';
import { X, Sparkles, Scale, BookOpen, BookmarkCheck, AlertCircle } from 'lucide-react';
import { ArgumentReconstruction, ParagraphPair, Book, Chapter } from '../types';

interface ArgumentModalProps {
  paragraph: ParagraphPair;
  currentBook: Book;
  currentChapter: Chapter;
  onClose: () => void;
  onSaveStudyCard: (card: {
    type: 'argument';
    title: string;
    englishQuote: string;
    persianQuote: string;
    commentary: string;
    tags: string[];
  }) => void;
  onLiveReconstruct?: (passage: string) => Promise<ArgumentReconstruction | null>;
}

export const ArgumentModal: React.FC<ArgumentModalProps> = ({
  paragraph,
  currentBook,
  onClose,
  onSaveStudyCard,
  onLiveReconstruct,
}) => {
  const [data, setData] = useState<ArgumentReconstruction | undefined>(
    paragraph.argumentReconstruction
  );
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const handleGenerateLive = async () => {
    if (!onLiveReconstruct) return;
    setIsLoading(true);
    setError(null);
    try {
      const res = await onLiveReconstruct(paragraph.englishText);
      if (res) setData(res);
    } catch (e: any) {
      setError(e?.message || 'Unable to reconstruct argument right now.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveCard = () => {
    if (!data) return;
    const premisesSummary = data.premises.map((p) => `${p.label}: ${p.textEn} (${p.textFa})`).join('\n');
    const conclusionSummary = `Conclusion: ${data.conclusion.textEn} (${data.conclusion.textFa})`;
    const commentary = `${data.argumentTitle}\n\n[Formal Premises]\n${premisesSummary}\n\n${conclusionSummary}\n\n[Historical Counter-Position (${data.historicalDebate?.counterPhilosopher})]\n${data.historicalDebate?.counterThesisEn}\n${data.historicalDebate?.counterThesisFa}`;

    onSaveStudyCard({
      type: 'argument',
      title: data.argumentTitle,
      englishQuote: paragraph.englishText,
      persianQuote: paragraph.scholarlyFa,
      commentary,
      tags: ['argument', currentBook.authorEn, data.argumentType || 'deduction'],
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
        aria-labelledby="argument-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-3xl max-h-[90vh] flex flex-col bg-[#FBF9F5] dark:bg-[#0F172A] border border-stone-200 dark:border-stone-800 rounded-2xl shadow-2xl overflow-hidden overscroll-contain"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-stone-200 dark:border-stone-800 bg-white/50 dark:bg-stone-900/50">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-400">
              <Scale className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h2
                id="argument-modal-title"
                className="text-base font-serif font-bold text-stone-900 dark:text-stone-100"
              >
                Formal Argument Reconstruction
              </h2>
              <p className="text-xs text-stone-500 dark:text-stone-400">
                {currentBook.authorEn} · Paragraph {paragraph.paragraphNumber}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close argument reconstruction"
            className="p-1.5 rounded-lg text-stone-500 hover:text-stone-800 dark:hover:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 overscroll-contain">
          {/* Passage excerpt */}
          <div className="p-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-white/60 dark:bg-stone-900/40 text-xs space-y-2">
            <span className="text-[11px] font-semibold tracking-wider uppercase text-stone-400 dark:text-stone-500">
              Analyzed Passage
            </span>
            <p className="font-serif italic text-stone-700 dark:text-stone-300 line-clamp-3">
              “{paragraph.englishText}”
            </p>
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
                onClick={handleGenerateLive}
                className="px-2.5 py-1 rounded-md border border-red-300 dark:border-red-800 bg-white dark:bg-stone-900 font-semibold hover:bg-red-100/60 shrink-0"
              >
                Retry
              </button>
            </div>
          )}

          {!data && !isLoading && (
            <div className="text-center py-8 space-y-3">
              <Sparkles className="w-8 h-8 text-amber-600 dark:text-amber-400 mx-auto" aria-hidden="true" />
              <h3 className="text-sm font-semibold text-stone-900 dark:text-stone-100">
                Reconstruct Argument
              </h3>
              <p className="text-xs text-stone-500 dark:text-stone-400 max-w-md mx-auto">
                Extract deductive premises, unstated presuppositions, conclusion, and historical counter-arguments from this paragraph.
              </p>
              <button
                type="button"
                onClick={handleGenerateLive}
                className="px-4 py-2 text-xs font-semibold text-white bg-amber-800 hover:bg-amber-700 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600"
              >
                Extract Logical Argument
              </button>
            </div>
          )}

          {isLoading && (
            <div aria-live="polite" className="text-center py-12 space-y-2">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-amber-600 border-t-transparent" />
              <p className="text-xs text-stone-500 dark:text-stone-400">
                Philosophical hermeneutics in progress…
              </p>
            </div>
          )}

          {data && (
            <div className="space-y-6">
              {/* Argument Title & Type */}
              <div className="flex items-center justify-between pb-3 border-b border-stone-200 dark:border-stone-800">
                <h3 className="font-serif font-bold text-base text-stone-900 dark:text-stone-100">
                  {data.argumentTitle}
                </h3>
                {data.argumentType && (
                  <span className="text-xs text-stone-500 font-mono">
                    {data.argumentType}
                  </span>
                )}
              </div>

              {/* Formal Premises */}
              <div className="space-y-3">
                <span className="text-xs font-semibold uppercase tracking-wider text-amber-800 dark:text-amber-400 flex items-center gap-1.5">
                  <Scale className="w-3.5 h-3.5" /> Formal Premises (مقدمات استدلال)
                </span>
                <div className="space-y-2.5">
                  {data.premises.map((p, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900/60 space-y-1.5"
                    >
                      <div className="flex items-center gap-2">
                        <span className="px-1.5 py-0.5 rounded text-[11px] font-mono font-bold bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                          {p.label}
                        </span>
                        <p className="text-xs font-medium text-stone-800 dark:text-stone-200">
                          {p.textEn}
                        </p>
                      </div>
                      <p className="text-xs font-persian text-stone-600 dark:text-stone-400 pr-7 text-right">
                        {p.textFa}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Hidden Assumptions */}
              {data.hiddenAssumptions && data.hiddenAssumptions.length > 0 && (
                <div className="space-y-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                    Implicit Assumptions (پیش‌فرض‌های پنهان نویسنده)
                  </span>
                  <div className="p-3 rounded-xl border border-dashed border-stone-300 dark:border-stone-700 bg-stone-50/50 dark:bg-stone-900/30 space-y-2">
                    {data.hiddenAssumptions.map((item, idx) => (
                      <div key={idx} className="text-xs space-y-1">
                        <p className="text-stone-700 dark:text-stone-300">• {item.textEn}</p>
                        <p className="text-stone-500 dark:text-stone-400 font-persian pr-3 text-right">
                          {item.textFa}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Conclusion */}
              <div className="p-4 rounded-xl border border-emerald-300 dark:border-emerald-900/60 bg-emerald-50/50 dark:bg-emerald-950/20 space-y-2">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-emerald-600 text-white">
                    Conclusion (نتیجه برهان)
                  </span>
                  <p className="text-xs font-bold text-emerald-900 dark:text-emerald-200">
                    {data.conclusion.textEn}
                  </p>
                </div>
                <p className="text-xs font-persian text-emerald-800 dark:text-emerald-300 text-right pr-2">
                  {data.conclusion.textFa}
                </p>
              </div>

              {/* Historical Debate Counter-Position */}
              {data.historicalDebate && (
                <div className="p-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-100/70 dark:bg-stone-900/70 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-stone-800 dark:text-stone-200 flex items-center gap-1.5">
                      <BookOpen className="w-3.5 h-3.5 text-stone-500" />
                      Historical Counter-Position: {data.historicalDebate.counterPhilosopher}
                    </span>
                    <span className="text-stone-500 text-[11px]">
                      {data.historicalDebate.counterTradition}
                    </span>
                  </div>
                  <p className="text-xs text-stone-700 dark:text-stone-300 leading-relaxed">
                    {data.historicalDebate.counterThesisEn}
                  </p>
                  <p className="text-xs font-persian text-stone-600 dark:text-stone-400 text-right leading-relaxed pt-1 border-t border-stone-200 dark:border-stone-800">
                    {data.historicalDebate.counterThesisFa}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Modal Footer */}
        {data && (
          <div className="flex items-center justify-between px-6 py-3 border-t border-stone-200 dark:border-stone-800 bg-white/50 dark:bg-stone-900/50">
            <span className="text-xs text-stone-400">
              Ready for export to Obsidian or study notes
            </span>
            <button
              onClick={handleSaveCard}
              disabled={isSaved}
              className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition-colors ${
                isSaved
                  ? 'bg-emerald-700 text-white cursor-default'
                  : 'bg-stone-900 text-white hover:bg-stone-800 dark:bg-stone-100 dark:text-stone-900 dark:hover:bg-white'
              }`}
            >
              {isSaved ? <BookmarkCheck className="w-4 h-4" /> : <Sparkles className="w-4 h-4" />}
              <span>{isSaved ? 'Saved to Study Deck' : 'Save as Study Card'}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
