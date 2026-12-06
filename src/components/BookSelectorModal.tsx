import React, { useEffect, useState } from 'react';
import { X, BookOpen, PlusCircle, Check, Trash2, RotateCcw } from 'lucide-react';
import { Book } from '../types';

interface BookSelectorModalProps {
  books: Book[];
  currentBookId: string;
  onSelectBook: (book: Book) => void;
  onDeleteBook?: (bookId: string) => void;
  onRestoreStarterBooks?: () => void;
  hasHiddenStarterBooks?: boolean;
  onClose: () => void;
  onOpenImporter: () => void;
}

export const BookSelectorModal: React.FC<BookSelectorModalProps> = ({
  books,
  currentBookId,
  onSelectBook,
  onDeleteBook,
  onRestoreStarterBooks,
  hasHiddenStarterBooks = false,
  onClose,
  onOpenImporter,
}) => {
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (confirmDeleteId) {
          setConfirmDeleteId(null);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose, confirmDeleteId]);

  const canDeleteBooks = Boolean(onDeleteBook && books.length > 1);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="library-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-2xl max-h-[85vh] flex flex-col bg-[#FBF9F5] dark:bg-[#0F172A] border border-stone-200 dark:border-stone-800 rounded-2xl shadow-2xl overflow-hidden overscroll-contain"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-stone-200 dark:border-stone-800 bg-white/50 dark:bg-stone-900/50">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-stone-900 text-amber-100 dark:bg-stone-100 dark:text-stone-900">
              <BookOpen className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h2
                id="library-modal-title"
                className="text-base font-serif font-bold text-stone-900 dark:text-stone-100"
              >
                Philosophy Library &amp; Text Archive
              </h2>
              <p className="text-xs text-stone-500">
                Select a work to read, import a new text, or remove texts you no longer need
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close library modal"
            className="p-1.5 rounded-lg text-stone-500 hover:text-stone-800 dark:hover:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Books List */}
        <div className="flex-1 overflow-y-auto p-6 space-y-3 overscroll-contain">
          {books.map((book) => {
            const isSelected = book.id === currentBookId;
            const isConfirming = confirmDeleteId === book.id;

            return (
              <div
                key={book.id}
                className={`w-full rounded-xl border transition-colors ${
                  isSelected
                    ? 'border-amber-600 bg-amber-50/60 dark:bg-amber-950/30 ring-1 ring-amber-600'
                    : 'border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 hover:border-stone-400 dark:hover:border-stone-700'
                }`}
              >
                <div className="flex items-start gap-2 p-4">
                  <button
                    type="button"
                    onClick={() => {
                      onSelectBook(book);
                      onClose();
                    }}
                    className="flex-1 min-w-0 text-left rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600"
                  >
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className="text-xs font-mono font-semibold uppercase tracking-wider text-amber-800 dark:text-amber-400">
                        {book.authorEn}
                      </span>
                      {book.authorFa && (
                        <>
                          <span className="text-stone-300 dark:text-stone-700" aria-hidden="true">·</span>
                          <span className="text-xs text-stone-400 font-persian">
                            {book.authorFa}
                          </span>
                        </>
                      )}
                      <span className="text-stone-300 dark:text-stone-700" aria-hidden="true">·</span>
                      <span className="text-[11px] text-stone-500 font-mono">
                        {book.era}
                      </span>
                    </div>
                    <h3 className="font-serif font-bold text-base text-stone-900 dark:text-stone-100">
                      {book.titleEn}
                    </h3>
                    {book.titleFa && (
                      <p className="font-persian text-xs text-stone-500 dark:text-stone-400 mt-0.5">
                        {book.titleFa}
                      </p>
                    )}
                    <p className="text-xs text-stone-600 dark:text-stone-400 line-clamp-2 mt-2 font-serif">
                      {book.descriptionEn}
                    </p>
                  </button>

                  <div className="flex items-center gap-1.5 shrink-0 pt-0.5">
                    {isSelected && (
                      <div
                        className="p-1 rounded-full bg-amber-600 text-white"
                        title="Currently reading"
                        aria-hidden="true"
                      >
                        <Check className="w-3.5 h-3.5" />
                      </div>
                    )}
                    {canDeleteBooks && !isConfirming && (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(book.id)}
                        title={`Delete ${book.titleEn}`}
                        aria-label={`Delete ${book.titleEn}`}
                        className="p-1.5 rounded-lg text-stone-400 hover:text-red-700 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>

                {canDeleteBooks && isConfirming && (
                  <div className="flex items-center justify-between gap-3 px-4 py-2.5 border-t border-red-200/80 dark:border-red-900/50 bg-red-50/70 dark:bg-red-950/25 rounded-b-xl text-xs">
                    <span className="text-red-900 dark:text-red-200 font-medium">
                      Remove this book from your library?
                    </span>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-2.5 py-1 rounded-md border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteBook!(book.id);
                          setConfirmDeleteId(null);
                        }}
                        className="px-2.5 py-1 rounded-md bg-red-700 text-white font-semibold hover:bg-red-600 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Footer with Importer CTA */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 border-t border-stone-200 dark:border-stone-800 bg-white/50 dark:bg-stone-900/50">
          <div className="flex items-center gap-3">
            <span className="text-xs text-stone-500">
              {books.length} {books.length === 1 ? 'work' : 'works'} in library
            </span>
            {hasHiddenStarterBooks && onRestoreStarterBooks && (
              <button
                type="button"
                onClick={onRestoreStarterBooks}
                className="inline-flex items-center gap-1 text-xs font-medium text-amber-800 dark:text-amber-400 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 rounded"
              >
                <RotateCcw className="w-3 h-3" aria-hidden="true" />
                <span>Restore starter books</span>
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenImporter();
            }}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-stone-900 dark:text-stone-100 bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600"
          >
            <PlusCircle className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400" aria-hidden="true" />
            <span>Import Custom Text</span>
          </button>
        </div>
      </div>
    </div>
  );
};
