import React, { useEffect, useState } from 'react';
import { X, Scale, BookOpen, BookmarkCheck, AlertCircle } from 'lucide-react';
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
    const premisesSummary = data.premises
      .map((p) => `${p.label}: ${p.textEn} (${p.textFa})`)
      .join('\n');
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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="argument-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-3xl max-h-[90vh] flex flex-col bg-[#F9F8F6] dark:bg-[#141311] border border-[#D4CFC5] dark:border-[#2C2A26] rounded-lg shadow-xl overflow-hidden overscroll-contain"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E3DFD7] dark:border-[#2C2A26] bg-[#F3F1EC] dark:bg-[#181715]">
          <div className="flex items-center gap-3">
            <Scale className="w-5 h-5 text-[#1E3A5F] dark:text-[#7FA8D6] shrink-0" aria-hidden="true" />
            <div>
              <h2
                id="argument-modal-title"
                className="text-base font-serif font-semibold text-[#171717] dark:text-[#EDEAE2]"
              >
                Formal Argument Reconstruction
              </h2>
              <p className="text-xs text-[#5C5852] dark:text-[#9E998E]">
                {currentBook.authorEn} · Paragraph {paragraph.paragraphNumber}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close argument reconstruction"
            className="p-1.5 rounded text-[#5C5852] dark:text-[#9E998E] hover:text-[#171717] dark:hover:text-[#EDEAE2] hover:bg-[#E3DFD7]/50 dark:hover:bg-[#2C2A26] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A5F]"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 overscroll-contain">
          {/* Passage excerpt */}
          <div className="pl-3.5 border-l-2 border-[#D4CFC5] dark:border-[#3A3732] text-xs space-y-1">
            <span className="text-[11px] font-medium tracking-wider uppercase text-[#78736A] dark:text-[#9E998E]">
              Analyzed Passage
            </span>
            <p className="font-serif italic text-[#3F3C37] dark:text-[#C5C0B6] line-clamp-3">
              “{paragraph.englishText}”
            </p>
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
                onClick={handleGenerateLive}
                className="px-2.5 py-1 rounded border border-[#8B2635]/40 dark:border-[#D48B8B]/40 bg-white dark:bg-[#1A1917] font-medium hover:bg-[#8B2635]/10 shrink-0"
              >
                Retry
              </button>
            </div>
          )}

          {!data && !isLoading && (
            <div className="text-center py-8 space-y-3 border border-[#E3DFD7] dark:border-[#2C2A26] rounded-md bg-white dark:bg-[#1A1917] px-6">
              <Scale className="w-6 h-6 text-[#1E3A5F] dark:text-[#7FA8D6] mx-auto" aria-hidden="true" />
              <h3 className="text-sm font-serif font-semibold text-[#171717] dark:text-[#EDEAE2]">
                Reconstruct Argument
              </h3>
              <p className="text-xs text-[#5C5852] dark:text-[#9E998E] max-w-md mx-auto">
                Extract deductive premises, unstated presuppositions, conclusion, and historical counter-arguments from this paragraph.
              </p>
              <button
                type="button"
                onClick={handleGenerateLive}
                className="px-4 py-2 text-xs font-medium text-white bg-[#1E3A5F] hover:bg-[#162C49] dark:bg-[#7FA8D6] dark:text-[#111110] dark:hover:bg-[#93B8E0] rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A5F]"
              >
                Extract Logical Argument
              </button>
            </div>
          )}

          {isLoading && (
            <div aria-live="polite" className="text-center py-12 space-y-2.5">
              <div className="inline-block animate-spin rounded-full h-6 w-6 border-2 border-[#1E3A5F] dark:border-[#7FA8D6] border-t-transparent" />
              <p className="text-xs text-[#5C5852] dark:text-[#9E998E]">
                Reconstructing premises and logical structure…
              </p>
            </div>
          )}

          {data && (
            <div className="space-y-6">
              {/* Argument Title & Type */}
              <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#E3DFD7] dark:border-[#2C2A26]">
                <h3 className="font-serif font-semibold text-base text-[#171717] dark:text-[#EDEAE2]">
                  {data.argumentTitle}
                </h3>
                {data.argumentType && (
                  <span className="text-xs text-[#78736A] dark:text-[#9E998E] font-mono shrink-0">
                    {data.argumentType}
                  </span>
                )}
              </div>

              {/* Formal Premises */}
              <div className="space-y-2.5">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#1E3A5F] dark:text-[#7FA8D6] flex items-center gap-1.5">
                  <Scale className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Formal Premises (مقدمات استدلال)</span>
                </span>
                <div className="rounded-md border border-[#E3DFD7] dark:border-[#2C2A26] bg-white dark:bg-[#1A1917] divide-y divide-[#E3DFD7] dark:divide-[#2C2A26]">
                  {data.premises.map((p, idx) => (
                    <div key={idx} className="p-3.5 space-y-1.5">
                      <div className="flex items-start gap-2.5">
                        <span className="px-1.5 py-0.5 rounded text-[11px] font-mono font-semibold bg-[#1E3A5F]/10 text-[#1E3A5F] dark:bg-[#7FA8D6]/15 dark:text-[#7FA8D6] shrink-0">
                          {p.label}
                        </span>
                        <p className="text-xs font-medium text-[#171717] dark:text-[#EDEAE2] leading-relaxed">
                          {p.textEn}
                        </p>
                      </div>
                      <p dir="rtl" className="text-xs font-persian text-[#5C5852] dark:text-[#9E998E] pr-1 text-right leading-relaxed">
                        {p.textFa}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Hidden Assumptions */}
              {data.hiddenAssumptions && data.hiddenAssumptions.length > 0 && (
                <div className="space-y-2">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#78736A] dark:text-[#9E998E]">
                    Implicit Assumptions (پیش‌فرض‌های پنهان نویسنده)
                  </span>
                  <div className="p-3.5 rounded-md border border-dashed border-[#D4CFC5] dark:border-[#3A3732] bg-[#F3F1EC]/60 dark:bg-[#181715] space-y-2">
                    {data.hiddenAssumptions.map((item, idx) => (
                      <div key={idx} className="text-xs space-y-1">
                        <p className="text-[#171717] dark:text-[#EDEAE2]">• {item.textEn}</p>
                        <p dir="rtl" className="text-[#5C5852] dark:text-[#9E998E] font-persian pr-3 text-right">
                          {item.textFa}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Conclusion */}
              <div className="p-4 rounded-md border border-[#1F5E3B]/30 dark:border-[#6FCF97]/30 bg-[#1F5E3B]/[0.05] dark:bg-[#6FCF97]/[0.07] space-y-2">
                <div className="flex items-start gap-2.5">
                  <span className="px-2 py-0.5 rounded text-[11px] font-mono font-semibold bg-[#1F5E3B] text-white shrink-0">
                    Conclusion (نتیجه برهان)
                  </span>
                  <p className="text-xs font-semibold text-[#171717] dark:text-[#EDEAE2] leading-relaxed">
                    {data.conclusion.textEn}
                  </p>
                </div>
                <p dir="rtl" className="text-xs font-persian text-[#1F5E3B] dark:text-[#6FCF97] text-right pr-2 leading-relaxed">
                  {data.conclusion.textFa}
                </p>
              </div>

              {/* Historical Debate Counter-Position */}
              {data.historicalDebate && (
                <div className="p-4 rounded-md border border-[#E3DFD7] dark:border-[#2C2A26] bg-[#F3F1EC] dark:bg-[#181715] space-y-2">
                  <div className="flex items-center justify-between text-xs gap-2">
                    <span className="font-semibold text-[#171717] dark:text-[#EDEAE2] flex items-center gap-1.5">
                      <BookOpen className="w-3.5 h-3.5 text-[#8B2635] dark:text-[#D48B8B]" aria-hidden="true" />
                      Historical Counter-Position: {data.historicalDebate.counterPhilosopher}
                    </span>
                    <span className="text-[#78736A] dark:text-[#9E998E] text-[11px]">
                      {data.historicalDebate.counterTradition}
                    </span>
                  </div>
                  <p className="text-xs text-[#3F3C37] dark:text-[#C5C0B6] leading-relaxed font-serif">
                    {data.historicalDebate.counterThesisEn}
                  </p>
                  <p dir="rtl" className="text-xs font-persian text-[#5C5852] dark:text-[#9E998E] text-right leading-relaxed pt-1.5 border-t border-[#E3DFD7] dark:border-[#2C2A26]">
                    {data.historicalDebate.counterThesisFa}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Modal Footer */}
        {data && (
          <div className="flex items-center justify-between px-6 py-3 border-t border-[#E3DFD7] dark:border-[#2C2A26] bg-[#F3F1EC] dark:bg-[#181715]">
            <span className="text-xs text-[#78736A] dark:text-[#9E998E]">
              Ready for export to Markdown or study notes
            </span>
            <button
              type="button"
              onClick={handleSaveCard}
              disabled={isSaved}
              className={`flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-md transition-colors ${
                isSaved
                  ? 'bg-[#1F5E3B] text-white cursor-default'
                  : 'bg-[#1E3A5F] text-white hover:bg-[#162C49] dark:bg-[#7FA8D6] dark:text-[#111110] dark:hover:bg-[#93B8E0]'
              }`}
            >
              <BookmarkCheck className="w-4 h-4" aria-hidden="true" />
              <span>{isSaved ? 'Saved to Study Deck' : 'Save as Study Card'}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
