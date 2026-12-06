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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="library-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-2xl max-h-[85vh] flex flex-col bg-[#F9F8F6] dark:bg-[#141311] border border-[#D4CFC5] dark:border-[#2C2A26] rounded-lg shadow-xl overflow-hidden overscroll-contain"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E3DFD7] dark:border-[#2C2A26] bg-[#F3F1EC] dark:bg-[#181715]">
          <div className="flex items-center gap-3">
            <BookOpen className="w-5 h-5 text-[#1E3A5F] dark:text-[#7FA8D6] shrink-0" aria-hidden="true" />
            <div>
              <h2
                id="library-modal-title"
                className="text-base font-serif font-semibold text-[#171717] dark:text-[#EDEAE2]"
              >
                Philosophy Library &amp; Text Archive
              </h2>
              <p className="text-xs text-[#5C5852] dark:text-[#9E998E]">
                Select a work to read, import a new text, or remove texts you no longer need
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close library modal"
            className="p-1.5 rounded text-[#5C5852] dark:text-[#9E998E] hover:text-[#171717] dark:hover:text-[#EDEAE2] hover:bg-[#E3DFD7]/50 dark:hover:bg-[#2C2A26] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A5F] dark:focus-visible:ring-[#7FA8D6]"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Books List */}
        <div className="flex-1 overflow-y-auto divide-y divide-[#E3DFD7] dark:divide-[#2C2A26] bg-white dark:bg-[#1A1917] overscroll-contain">
          {books.map((book) => {
            const isSelected = book.id === currentBookId;
            const isConfirming = confirmDeleteId === book.id;

            return (
              <div
                key={book.id}
                className={`w-full transition-colors ${
                  isSelected
                    ? 'bg-[#1E3A5F]/[0.04] dark:bg-[#7FA8D6]/[0.07] border-l-2 border-l-[#1E3A5F] dark:border-l-[#7FA8D6]'
                    : 'hover:bg-[#F9F8F6] dark:hover:bg-[#1E1D1A]'
                }`}
              >
                <div className="flex items-start gap-3 px-6 py-4">
                  <button
                    type="button"
                    onClick={() => {
                      onSelectBook(book);
                      onClose();
                    }}
                    className="flex-1 min-w-0 text-left rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A5F] dark:focus-visible:ring-[#7FA8D6]"
                  >
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className="text-[11px] font-medium uppercase tracking-wider text-[#1E3A5F] dark:text-[#7FA8D6]">
                        {book.authorEn}
                      </span>
                      {book.authorFa && (
                        <>
                          <span className="text-[#D4CFC5] dark:text-[#3A3732]" aria-hidden="true">·</span>
                          <span className="text-xs text-[#5C5852] dark:text-[#9E998E] font-persian">
                            {book.authorFa}
                          </span>
                        </>
                      )}
                      <span className="text-[#D4CFC5] dark:text-[#3A3732]" aria-hidden="true">·</span>
                      <span className="text-[11px] text-[#78736A] dark:text-[#9E998E] font-mono">
                        {book.era}
                      </span>
                    </div>
                    <h3 className="font-serif font-semibold text-base text-[#171717] dark:text-[#EDEAE2]">
                      {book.titleEn}
                    </h3>
                    {book.titleFa && (
                      <p className="font-persian text-xs text-[#5C5852] dark:text-[#9E998E] mt-0.5">
                        {book.titleFa}
                      </p>
                    )}
                    <p className="text-xs text-[#5C5852] dark:text-[#9E998E] line-clamp-2 mt-1.5 font-serif">
                      {book.descriptionEn}
                    </p>
                  </button>

                  <div className="flex items-center gap-1.5 shrink-0 pt-0.5">
                    {isSelected && (
                      <span
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-[#1E3A5F]/30 dark:border-[#7FA8D6]/35 bg-[#1E3A5F]/8 dark:bg-[#7FA8D6]/12 text-[11px] font-medium text-[#1E3A5F] dark:text-[#7FA8D6]"
                        title="Currently reading"
                      >
                        <Check className="w-3 h-3" aria-hidden="true" />
                        <span>Active</span>
                      </span>
                    )}
                    {canDeleteBooks && !isConfirming && (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(book.id)}
                        title={`Delete ${book.titleEn}`}
                        aria-label={`Delete ${book.titleEn}`}
                        className="p-1.5 rounded text-[#78736A] dark:text-[#9E998E] hover:text-[#8B2635] dark:hover:text-[#D48B8B] hover:bg-[#8B2635]/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B2635]"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>

                {canDeleteBooks && isConfirming && (
                  <div className="flex items-center justify-between gap-3 px-6 py-2.5 border-t border-[#8B2635]/20 dark:border-[#D48B8B]/20 bg-[#8B2635]/[0.05] dark:bg-[#D48B8B]/[0.08] text-xs">
                    <span className="text-[#8B2635] dark:text-[#D48B8B] font-medium">
                      Remove this book from your library?
                    </span>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-2.5 py-1 rounded border border-[#D4CFC5] dark:border-[#3A3732] bg-white dark:bg-[#1A1917] text-[#171717] dark:text-[#EDEAE2] hover:bg-[#F3F1EC] dark:hover:bg-[#2C2A26] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A5F]"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteBook!(book.id);
                          setConfirmDeleteId(null);
                        }}
                        className="px-2.5 py-1 rounded bg-[#8B2635] text-white font-medium hover:bg-[#731F2C] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B2635]"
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
        <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-3.5 border-t border-[#E3DFD7] dark:border-[#2C2A26] bg-[#F3F1EC] dark:bg-[#181715]">
          <div className="flex items-center gap-3">
            <span className="text-xs text-[#5C5852] dark:text-[#9E998E] font-mono tabular-nums">
              {books.length} {books.length === 1 ? 'work' : 'works'} in archive
            </span>
            {hasHiddenStarterBooks && onRestoreStarterBooks && (
              <button
                type="button"
                onClick={onRestoreStarterBooks}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#1E3A5F] dark:text-[#7FA8D6] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A5F] rounded"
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
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-[#1E3A5F] hover:bg-[#162C49] dark:bg-[#7FA8D6] dark:text-[#111110] dark:hover:bg-[#93B8E0] rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A5F] dark:focus-visible:ring-[#7FA8D6]"
          >
            <PlusCircle className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Import Custom Text</span>
          </button>
        </div>
      </div>
    </div>
  );
};
