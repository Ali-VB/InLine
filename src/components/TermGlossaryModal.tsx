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

  const canSave = !isLoading && Boolean(termData.philosophicalDefinition || termData.philosophicalDefinitionFa || termData.standardPersian);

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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="term-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-2xl max-h-[90vh] flex flex-col bg-[#FBF9F5] dark:bg-[#0F172A] border border-stone-200 dark:border-stone-800 rounded-2xl shadow-2xl overflow-hidden overscroll-contain"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-stone-200 dark:border-stone-800 bg-white/50 dark:bg-stone-900/50">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-400">
              <BookMarked className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2
                  id="term-modal-title"
                  className="text-lg font-serif font-bold text-stone-900 dark:text-stone-100 italic"
                >
                  {termData.term}
                </h2>
                <button
                  type="button"
                  onClick={() => onPlayAudio(termData.term)}
                  aria-label={`Pronounce ${termData.term}`}
                  className="p-1 rounded text-stone-500 hover:text-amber-700 dark:hover:text-amber-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600"
                  title="Pronounce term"
                >
                  <Volume2 className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
              <p dir="rtl" className="text-xs font-persian text-amber-900 dark:text-amber-300 font-semibold">
                معادل معیار فارسی: {termData.standardPersian || 'در حال استخراج…'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close concept modal"
            className="p-1.5 rounded-lg text-stone-500 hover:text-stone-800 dark:hover:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5 overscroll-contain">
          {contextNote && (
            <div className="p-3 rounded-xl border border-amber-200/80 dark:border-amber-900/50 bg-amber-50/70 dark:bg-amber-950/20 text-xs font-persian text-amber-950 dark:text-amber-200">
              <span className="font-semibold">نکته متنی در این بند: </span>
              <span>{contextNote}</span>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="p-3.5 rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50/80 dark:bg-red-950/30 flex items-center justify-between gap-3 text-xs text-red-900 dark:text-red-200"
            >
              <div className="flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
              {onRetry && (
                <button
                  type="button"
                  onClick={onRetry}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-red-300 dark:border-red-800 bg-white dark:bg-stone-900 font-semibold hover:bg-red-100/60 shrink-0"
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>Retry</span>
                </button>
              )}
            </div>
          )}

          {isLoading ? (
            <div aria-live="polite" className="py-10 flex flex-col items-center justify-center gap-3 text-center">
              <Loader2 className="w-7 h-7 text-amber-700 dark:text-amber-400 animate-spin" aria-hidden="true" />
              <div className="space-y-1">
                <p className="text-sm font-medium text-stone-800 dark:text-stone-200">
                  Analyzing philosophical concept &amp; Persian scholarly equivalents…
                </p>
                <p dir="rtl" className="text-xs font-persian text-stone-500 dark:text-stone-400">
                  در حال بررسی ریشه‌شناسی، تعریف فلسفی و معادل‌های مترجمان ایرانی
                </p>
              </div>
            </div>
          ) : (
            <>
              {/* Persian Alternatives */}
              {termData.alternativePersian && termData.alternativePersian.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="text-stone-400 font-medium">سایر معادل‌های ترجمه:</span>
                  <div className="flex items-center gap-1.5 font-persian text-stone-700 dark:text-stone-300">
                    {termData.alternativePersian.join(' · ')}
                  </div>
                </div>
              )}

              {/* Root Etymology & Origin */}
              {(termData.originLanguage || termData.rootEtymology) && (
                <div className="p-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900/60 space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-stone-600 dark:text-stone-300">
                    <Globe className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400" />
                    <span>Etymological Root: {termData.originLanguage}</span>
                  </div>
                  {termData.rootEtymology && (
                    <p className="text-xs text-stone-600 dark:text-stone-300 leading-relaxed font-serif">
                      {termData.rootEtymology}
                    </p>
                  )}
                </div>
              )}

              {/* Conceptual Definition (English & Persian) */}
              {(termData.philosophicalDefinition || termData.philosophicalDefinitionFa) && (
                <div className="space-y-3">
                  <span className="text-xs font-semibold uppercase tracking-wider text-stone-400">
                    Philosophical Definition & Context
                  </span>
                  <div className="p-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900/60 space-y-3">
                    {termData.philosophicalDefinition && (
                      <p className="text-xs font-serif text-stone-800 dark:text-stone-200 leading-relaxed">
                        {termData.philosophicalDefinition}
                      </p>
                    )}
                    {termData.philosophicalDefinitionFa && (
                      <div className={termData.philosophicalDefinition ? 'pt-3 border-t border-stone-100 dark:border-stone-800' : ''}>
                        <p className="font-persian text-xs text-stone-700 dark:text-stone-300 leading-loose text-right">
                          {termData.philosophicalDefinitionFa}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Iranian Translators Standard */}
              {termData.iranianTranslators && termData.iranianTranslators.length > 0 && (
                <div className="space-y-2.5">
                  <span className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400 flex items-center gap-1.5">
                    <UserCheck className="w-3.5 h-3.5 text-amber-700" />
                    Iranian Philosophical Translators&apos; Standards (سنت مترجمان ایرانی)
                  </span>
                  <div className="space-y-1.5">
                    {termData.iranianTranslators.map((t, idx) => (
                      <div
                        key={idx}
                        className="p-3 rounded-lg border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-900/40 flex items-center justify-between text-xs gap-3"
                      >
                        <span className="font-semibold text-stone-800 dark:text-stone-200 font-persian">
                          {t.translator}
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="font-persian font-bold text-amber-900 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/60 px-2 py-0.5 rounded">
                            «{t.translation}»
                          </span>
                          {t.note && (
                            <span className="text-[11px] text-stone-400 font-persian hidden sm:inline">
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
                <div className="p-3.5 rounded-xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/60 dark:bg-amber-950/20 text-xs space-y-1.5">
                  <div className="flex items-center gap-1.5 font-semibold text-amber-900 dark:text-amber-300">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>Common Non-Native Misconception</span>
                  </div>
                  <p className="text-stone-700 dark:text-stone-300 leading-relaxed font-serif">
                    {termData.commonPitfall}
                  </p>
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-3 border-t border-stone-200 dark:border-stone-800 bg-white/50 dark:bg-stone-900/50">
          <button
            type="button"
            onClick={() => onPlayAudio(termData.term)}
            className="flex items-center gap-1.5 text-xs text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200"
          >
            <Volume2 className="w-4 h-4 text-amber-600" />
            <span>Audio Pronunciation</span>
          </button>
          <button
            type="button"
            onClick={handleSaveCard}
            disabled={isSaved || !canSave}
            className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition-colors disabled:opacity-50 ${
              isSaved
                ? 'bg-emerald-700 text-white cursor-default'
                : 'bg-stone-900 text-white hover:bg-stone-800 dark:bg-stone-100 dark:text-stone-900 dark:hover:bg-white'
            }`}
          >
            {isSaved ? <BookmarkCheck className="w-4 h-4" /> : <BookMarked className="w-4 h-4" />}
            <span>{isSaved ? 'Saved to Study Deck' : 'Save Concept to Study Deck'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
