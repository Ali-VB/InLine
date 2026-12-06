import React, { useEffect, useState } from 'react';
import { X, Plus, BookmarkCheck } from 'lucide-react';
import { CardType, Book, Chapter } from '../types';

interface CreateCardModalProps {
  initialEnglishQuote?: string;
  initialPersianQuote?: string;
  currentBook: Book;
  currentChapter: Chapter;
  currentPage: number;
  onClose: () => void;
  onSaveCard: (card: {
    type: CardType;
    title: string;
    englishQuote: string;
    persianQuote: string;
    commentary: string;
    tags: string[];
    bookTitle: string;
    author: string;
    chapterTitle: string;
    pageNumber: number;
  }) => void;
}

export const CreateCardModal: React.FC<CreateCardModalProps> = ({
  initialEnglishQuote = '',
  initialPersianQuote = '',
  currentBook,
  currentChapter,
  currentPage,
  onClose,
  onSaveCard,
}) => {
  const [type, setType] = useState<CardType>('argument');
  const [title, setTitle] = useState('');
  const [englishQuote, setEnglishQuote] = useState(initialEnglishQuote);
  const [persianQuote, setPersianQuote] = useState(initialPersianQuote);
  const [commentary, setCommentary] = useState('');
  const [tagInput, setTagInput] = useState('');
  const [tags, setTags] = useState<string[]>([currentBook.authorEn]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const handleAddTag = () => {
    if (tagInput.trim() && !tags.includes(tagInput.trim())) {
      setTags([...tags, tagInput.trim()]);
      setTagInput('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter((t) => t !== tagToRemove));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() && !englishQuote.trim()) return;

    onSaveCard({
      type,
      title: title.trim() || `Note: ${englishQuote.slice(0, 30)}…`,
      englishQuote,
      persianQuote,
      commentary,
      tags,
      bookTitle: currentBook.titleEn,
      author: currentBook.authorEn,
      chapterTitle: currentChapter.titleEn,
      pageNumber: currentPage,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-card-title"
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-xl flex flex-col bg-[#F9F8F6] dark:bg-[#141311] border border-[#D4CFC5] dark:border-[#2C2A26] rounded-lg shadow-xl overflow-hidden overscroll-contain"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E3DFD7] dark:border-[#2C2A26] bg-[#F3F1EC] dark:bg-[#181715]">
          <div className="flex items-center gap-2.5">
            <Plus className="w-4 h-4 text-[#1E3A5F] dark:text-[#7FA8D6] shrink-0" aria-hidden="true" />
            <div>
              <h2
                id="create-card-title"
                className="text-sm font-serif font-semibold text-[#171717] dark:text-[#EDEAE2]"
              >
                Annotate &amp; Create Study Card
              </h2>
              <p className="text-xs text-[#5C5852] dark:text-[#9E998E]">
                {currentBook.authorEn} · Part {currentPage}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close study card dialog"
            className="p-1.5 rounded text-[#5C5852] dark:text-[#9E998E] hover:text-[#171717] dark:hover:text-[#EDEAE2] hover:bg-[#E3DFD7]/50 dark:hover:bg-[#2C2A26] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A5F]"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto max-h-[80vh] overscroll-contain">
          {/* Card Type Selector */}
          <div className="space-y-1.5">
            <span className="text-xs font-semibold text-[#5C5852] dark:text-[#9E998E] block">
              Category of Annotation
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { id: 'argument', label: 'Argument', sub: 'استدلال' },
                { id: 'vocabulary', label: 'Vocabulary', sub: 'اصطلاح' },
                { id: 'critique', label: 'Critique', sub: 'نقد' },
                { id: 'question', label: 'Question', sub: 'پرسش سمینار' },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setType(item.id as CardType)}
                  className={`p-2 rounded-md border text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A5F] ${
                    type === item.id
                      ? 'border-[#1E3A5F] bg-[#1E3A5F]/[0.07] text-[#1E3A5F] dark:border-[#7FA8D6] dark:bg-[#7FA8D6]/15 dark:text-[#7FA8D6] font-semibold'
                      : 'border-[#D4CFC5] dark:border-[#2C2A26] bg-white dark:bg-[#1A1917] text-[#5C5852] dark:text-[#C5C0B6] hover:bg-[#F3F1EC] dark:hover:bg-[#24221E]'
                  }`}
                >
                  <div className="text-xs">{item.label}</div>
                  <div className="text-[10px] font-persian text-[#78736A] dark:text-[#9E998E]">
                    {item.sub}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Title */}
          <div className="space-y-1">
            <label htmlFor="card-title" className="text-xs font-semibold text-[#5C5852] dark:text-[#9E998E] block">
              Card Title / Concept Name
            </label>
            <input
              id="card-title"
              name="cardTitle"
              type="text"
              required
              autoComplete="off"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Kant’s Refutation of Relational Space…"
              className="w-full px-3 py-2 text-xs rounded-md border border-[#D4CFC5] dark:border-[#2C2A26] bg-white dark:bg-[#1A1917] text-[#171717] dark:text-[#EDEAE2] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A5F]"
            />
          </div>

          {/* English Quote */}
          <div className="space-y-1">
            <label htmlFor="card-english-quote" className="text-xs font-semibold text-[#5C5852] dark:text-[#9E998E] block">
              English Source Quote
            </label>
            <textarea
              id="card-english-quote"
              name="englishQuote"
              rows={2}
              value={englishQuote}
              onChange={(e) => setEnglishQuote(e.target.value)}
              placeholder="English quotation…"
              className="w-full px-3 py-2 text-xs font-serif rounded-md border border-[#D4CFC5] dark:border-[#2C2A26] bg-white dark:bg-[#1A1917] text-[#171717] dark:text-[#EDEAE2] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A5F]"
            />
          </div>

          {/* Persian Quote */}
          <div className="space-y-1">
            <label htmlFor="card-persian-quote" className="text-xs font-semibold text-[#5C5852] dark:text-[#9E998E] block">
              Persian Parallel Translation
            </label>
            <textarea
              id="card-persian-quote"
              name="persianQuote"
              rows={2}
              dir="rtl"
              value={persianQuote}
              onChange={(e) => setPersianQuote(e.target.value)}
              placeholder="ترجمه موازی فارسی…"
              className="w-full px-3 py-2 text-xs font-persian rounded-md border border-[#D4CFC5] dark:border-[#2C2A26] bg-white dark:bg-[#1A1917] text-[#171717] dark:text-[#EDEAE2] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A5F]"
            />
          </div>

          {/* Student Commentary */}
          <div className="space-y-1">
            <label htmlFor="card-commentary" className="text-xs font-semibold text-[#5C5852] dark:text-[#9E998E] block">
              Personal Commentary &amp; Study Notes (English or Persian)
            </label>
            <textarea
              id="card-commentary"
              name="commentary"
              rows={3}
              value={commentary}
              onChange={(e) => setCommentary(e.target.value)}
              placeholder="What makes this argument crucial? What counter-premise would an empiricist raise?…"
              className="w-full px-3 py-2 text-xs rounded-md border border-[#D4CFC5] dark:border-[#2C2A26] bg-white dark:bg-[#1A1917] text-[#171717] dark:text-[#EDEAE2] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A5F]"
            />
          </div>

          {/* Tags */}
          <div className="space-y-1.5">
            <label htmlFor="card-tag-input" className="text-xs font-semibold text-[#5C5852] dark:text-[#9E998E] block">
              Study Tags
            </label>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {tags.map((t) => (
                <span
                  key={t}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] bg-[#F3F1EC] dark:bg-[#24221E] border border-[#E3DFD7] dark:border-[#2C2A26] text-[#5C5852] dark:text-[#C5C0B6] font-mono"
                >
                  #{t}
                  <button
                    type="button"
                    onClick={() => handleRemoveTag(t)}
                    aria-label={`Remove tag ${t}`}
                    className="hover:text-[#8B2635] dark:hover:text-[#D48B8B] rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A5F]"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                id="card-tag-input"
                name="tagInput"
                type="text"
                autoComplete="off"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddTag();
                  }
                }}
                placeholder="Add tag and press Enter…"
                className="flex-1 px-3 py-1.5 text-xs rounded-md border border-[#D4CFC5] dark:border-[#2C2A26] bg-white dark:bg-[#1A1917] text-[#171717] dark:text-[#EDEAE2] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A5F]"
              />
              <button
                type="button"
                onClick={handleAddTag}
                className="px-3 py-1.5 text-xs font-medium border border-[#D4CFC5] dark:border-[#2C2A26] bg-white dark:bg-[#1A1917] rounded-md hover:bg-[#F3F1EC] dark:hover:bg-[#2C2A26] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A5F]"
              >
                Add
              </button>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-3 border-t border-[#E3DFD7] dark:border-[#2C2A26] flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-[#5C5852] dark:text-[#9E998E] hover:text-[#171717] dark:hover:text-[#EDEAE2] rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A5F]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#1E3A5F] hover:bg-[#162C49] dark:bg-[#7FA8D6] dark:text-[#111110] dark:hover:bg-[#93B8E0] rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A5F]"
            >
              <BookmarkCheck className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Save Study Card</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
