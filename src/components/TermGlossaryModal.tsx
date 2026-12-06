import React, { useEffect, useState } from 'react';
import {
  X,
  BookMarked,
  Volume2,
  BookmarkCheck,
  Globe,
  UserCheck,
  AlertTriangle,
  Loader2,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';
import { PhilosophicalTerm, Book } from '../types';

interface TermGlossaryModalProps {
  termData: PhilosophicalTerm;
  currentBook: Book;
  isLoading?: boolean;
  error?: string | null;
  contextNote?: string;
  onRetry?: () => void;
  onClose: () => void;
  onSaveStudyCard: (card: {
    type: 'vocabulary';
    title: string;
    englishQuote: string;
    persianQuote: string;
    commentary: string;
    tags: string[];
  }) => void;
  onPlayAudio: (text: string) => void;
}

export const TermGlossaryModal: React.FC<TermGlossaryModalProps> = ({
  termData,
  currentBook,
  isLoading = false,
  error = null,
  contextNote,
  onRetry,
  onClose,
  onSaveStudyCard,
  onPlayAudio,
}) => {
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    setIsSaved(false);
  }, [termData.term]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const canSave =
    !isLoading &&
    Boolean(
      termData.philosophicalDefinition ||
        termData.philosophicalDefinitionFa ||
        termData.standardPersian
    );

  const handleSaveCard = () => {
    const translatorsStr = (termData.iranianTranslators || [])
      .map((t) => `${t.translator}: «${t.translation}»${t.note ? ` (${t.note})` : ''}`)
      .join('\n');

    const commentary = [
      `[Concept Lexicon: ${termData.term}]`,
      `Standard Persian: ${termData.standardPersian}`,
      termData.rootEtymology ? `Roots: ${termData.rootEtymology}` : '',
      translatorsStr ? `\n[Iranian Translators Standard]\n${translatorsStr}` : '',
      termData.philosophicalDefinition || termData.philosophicalDefinitionFa
        ? `\n[Conceptual Definition]\n${termData.philosophicalDefinition}\n\n${termData.philosophicalDefinitionFa}`
        : '',
    ]
      .filter(Boolean)
      .join('\n');

    onSaveStudyCard({
      type: 'vocabulary',
      title: `Concept: ${termData.term} (${termData.standardPersian})`,
      englishQuote: termData.term,
      persianQuote: termData.standardPersian,
      commentary,
      tags: ['vocabulary', termData.term, currentBook.authorEn],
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
        aria-labelledby="term-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-2xl max-h-[90vh] flex flex-col bg-[#F9F8F6] dark:bg-[#141311] border border-[#D4CFC5] dark:border-[#2C2A26] rounded-lg shadow-xl overflow-hidden overscroll-contain"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E3DFD7] dark:border-[#2C2A26] bg-[#F3F1EC] dark:bg-[#181715]">
          <div className="flex items-start gap-3">
            <BookMarked className="w-5 h-5 text-[#8B2635] dark:text-[#D48B8B] mt-0.5 shrink-0" aria-hidden="true" />
            <div>
              <div className="flex items-center gap-2">
                <h2
                  id="term-modal-title"
                  className="text-lg font-serif font-semibold text-[#171717] dark:text-[#EDEAE2] italic"
                >
                  {termData.term}
                </h2>
                <button
                  type="button"
                  onClick={() => onPlayAudio(termData.term)}
                  aria-label={`Pronounce ${termData.term}`}
                  className="p-1 rounded text-[#5C5852] dark:text-[#9E998E] hover:text-[#1E3A5F] dark:hover:text-[#7FA8D6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A5F]"
                  title="Pronounce term"
                >
                  <Volume2 className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
              <p dir="rtl" className="text-xs font-persian text-[#1E3A5F] dark:text-[#7FA8D6] font-medium">
                معادل معیار فارسی: {termData.standardPersian || 'در حال استخراج…'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close concept modal"
            className="p-1.5 rounded text-[#5C5852] dark:text-[#9E998E] hover:text-[#171717] dark:hover:text-[#EDEAE2] hover:bg-[#E3DFD7]/50 dark:hover:bg-[#2C2A26] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A5F]"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5 overscroll-contain">
          {contextNote && (
            <div className="px-3.5 py-2.5 rounded-md border-r-2 border-[#1E3A5F] dark:border-[#7FA8D6] bg-[#1E3A5F]/[0.04] dark:bg-[#7FA8D6]/[0.08] text-xs font-persian text-[#171717] dark:text-[#EDEAE2]">
              <span className="font-semibold text-[#1E3A5F] dark:text-[#7FA8D6]">نکته متنی در این بند: </span>
              <span>{contextNote}</span>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="p-3.5 rounded-md border border-[#8B2635]/30 dark:border-[#D48B8B]/30 bg-[#8B2635]/[0.06] dark:bg-[#D48B8B]/[0.08] flex items-center justify-between gap-3 text-xs text-[#8B2635] dark:text-[#D48B8B]"
            >
              <div className="flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{error}</span>
              </div>
              {onRetry && (
                <button
                  type="button"
                  onClick={onRetry}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-[#8B2635]/40 dark:border-[#D48B8B]/40 bg-white dark:bg-[#1A1917] font-medium hover:bg-[#8B2635]/10 shrink-0"
                >
                  <RefreshCw className="w-3 h-3" aria-hidden="true" />
                  <span>Retry</span>
                </button>
              )}
            </div>
          )}

          {isLoading ? (
            <div aria-live="polite" className="py-10 flex flex-col items-center justify-center gap-3 text-center">
              <Loader2 className="w-6 h-6 text-[#1E3A5F] dark:text-[#7FA8D6] animate-spin" aria-hidden="true" />
              <div className="space-y-1">
                <p className="text-sm font-medium text-[#171717] dark:text-[#EDEAE2]">
                  Analyzing philosophical concept &amp; Persian scholarly equivalents…
                </p>
                <p dir="rtl" className="text-xs font-persian text-[#5C5852] dark:text-[#9E998E]">
                  در حال بررسی ریشه‌شناسی، تعریف فلسفی و معادل‌های مترجمان ایرانی
                </p>
              </div>
            </div>
          ) : (
            <>
              {/* Persian Alternatives */}
              {termData.alternativePersian && termData.alternativePersian.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 text-xs pb-3 border-b border-[#E3DFD7] dark:border-[#2C2A26]">
                  <span className="text-[#78736A] dark:text-[#9E998E] font-medium">سایر معادل‌های ترجمه:</span>
                  <div className="flex items-center gap-1.5 font-persian text-[#171717] dark:text-[#EDEAE2]">
                    {termData.alternativePersian.join(' · ')}
                  </div>
                </div>
              )}

              {/* Root Etymology & Origin */}
              {(termData.originLanguage || termData.rootEtymology) && (
                <div className="p-4 rounded-md border border-[#E3DFD7] dark:border-[#2C2A26] bg-white dark:bg-[#1A1917] space-y-1.5">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#171717] dark:text-[#EDEAE2]">
                    <Globe className="w-3.5 h-3.5 text-[#1E3A5F] dark:text-[#7FA8D6]" aria-hidden="true" />
                    <span>Etymological Root: {termData.originLanguage}</span>
                  </div>
                  {termData.rootEtymology && (
                    <p className="text-xs text-[#5C5852] dark:text-[#C5C0B6] leading-relaxed font-serif">
                      {termData.rootEtymology}
                    </p>
                  )}
                </div>
              )}

              {/* Conceptual Definition (English & Persian) */}
              {(termData.philosophicalDefinition || termData.philosophicalDefinitionFa) && (
                <div className="space-y-2">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#78736A] dark:text-[#9E998E]">
                    Philosophical Definition &amp; Context
                  </span>
                  <div className="p-4 rounded-md border border-[#E3DFD7] dark:border-[#2C2A26] bg-white dark:bg-[#1A1917] space-y-3">
                    {termData.philosophicalDefinition && (
                      <p className="text-xs font-serif text-[#171717] dark:text-[#EDEAE2] leading-relaxed">
                        {termData.philosophicalDefinition}
                      </p>
                    )}
                    {termData.philosophicalDefinitionFa && (
                      <div className={termData.philosophicalDefinition ? 'pt-3 border-t border-[#E3DFD7] dark:border-[#2C2A26]' : ''}>
                        <p className="font-persian text-xs text-[#3F3C37] dark:text-[#C5C0B6] leading-loose text-right">
                          {termData.philosophicalDefinitionFa}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Iranian Translators Standard */}
              {termData.iranianTranslators && termData.iranianTranslators.length > 0 && (
                <div className="space-y-2">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#78736A] dark:text-[#9E998E] flex items-center gap-1.5">
                    <UserCheck className="w-3.5 h-3.5 text-[#1E3A5F] dark:text-[#7FA8D6]" aria-hidden="true" />
                    Iranian Philosophical Translators&apos; Standards (سنت مترجمان ایرانی)
                  </span>
                  <div className="rounded-md border border-[#E3DFD7] dark:border-[#2C2A26] bg-white dark:bg-[#1A1917] divide-y divide-[#E3DFD7] dark:divide-[#2C2A26]">
                    {termData.iranianTranslators.map((t, idx) => (
                      <div
                        key={idx}
                        className="px-3.5 py-2.5 flex items-center justify-between text-xs gap-3"
                      >
                        <span className="font-medium text-[#171717] dark:text-[#EDEAE2] font-persian">
                          {t.translator}
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="font-persian font-semibold text-[#1E3A5F] dark:text-[#7FA8D6]">
                            «{t.translation}»
                          </span>
                          {t.note && (
                            <span className="text-[11px] text-[#78736A] dark:text-[#9E998E] font-persian hidden sm:inline">
                              ({t.note})
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Common Pitfall */}
              {termData.commonPitfall && (
                <div className="p-3.5 rounded-md border-l-2 border-[#8B2635] dark:border-[#D48B8B] bg-[#8B2635]/[0.04] dark:bg-[#D48B8B]/[0.07] text-xs space-y-1">
                  <div className="flex items-center gap-1.5 font-semibold text-[#8B2635] dark:text-[#D48B8B]">
                    <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Common Non-Native Misconception</span>
                  </div>
                  <p className="text-[#3F3C37] dark:text-[#C5C0B6] leading-relaxed font-serif">
                    {termData.commonPitfall}
                  </p>
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-3 border-t border-[#E3DFD7] dark:border-[#2C2A26] bg-[#F3F1EC] dark:bg-[#181715]">
          <button
            type="button"
            onClick={() => onPlayAudio(termData.term)}
            className="flex items-center gap-1.5 text-xs text-[#5C5852] dark:text-[#9E998E] hover:text-[#171717] dark:hover:text-[#EDEAE2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A5F] rounded"
          >
            <Volume2 className="w-4 h-4 text-[#1E3A5F] dark:text-[#7FA8D6]" aria-hidden="true" />
            <span>Audio Pronunciation</span>
          </button>
          <button
            type="button"
            onClick={handleSaveCard}
            disabled={isSaved || !canSave}
            className={`flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-md transition-colors disabled:opacity-40 ${
              isSaved
                ? 'bg-[#1F5E3B] text-white cursor-default'
                : 'bg-[#1E3A5F] text-white hover:bg-[#162C49] dark:bg-[#7FA8D6] dark:text-[#111110] dark:hover:bg-[#93B8E0]'
            }`}
          >
            {isSaved ? <BookmarkCheck className="w-4 h-4" aria-hidden="true" /> : <BookMarked className="w-4 h-4" aria-hidden="true" />}
            <span>{isSaved ? 'Saved to Study Deck' : 'Save Concept to Study Deck'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
