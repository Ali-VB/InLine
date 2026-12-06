import React, { useEffect, useState } from 'react';
import { X, Plus, Sparkles } from 'lucide-react';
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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-card-title"
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-xl flex flex-col bg-[#FBF9F5] dark:bg-[#0F172A] border border-stone-200 dark:border-stone-800 rounded-2xl shadow-2xl overflow-hidden overscroll-contain"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-stone-200 dark:border-stone-800 bg-white/50 dark:bg-stone-900/50">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-400">
              <Plus className="w-4 h-4" aria-hidden="true" />
            </div>
            <div>
              <h2
                id="create-card-title"
                className="text-sm font-serif font-bold text-stone-900 dark:text-stone-100"
              >
                Annotate &amp; Create Study Card
              </h2>
              <p className="text-xs text-stone-500">
                {currentBook.authorEn} · Part {currentPage}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close study card dialog"
            className="p-1.5 rounded-lg text-stone-500 hover:text-stone-800 dark:hover:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto max-h-[80vh] overscroll-contain">
          {/* Card Type Selector */}
          <div className="space-y-1.5">
            <span className="text-xs font-semibold text-stone-600 dark:text-stone-400 block">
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
                  className={`p-2 rounded-lg border text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 ${
                    type === item.id
                      ? 'border-amber-700 bg-amber-50 text-amber-900 dark:border-amber-500 dark:bg-amber-950/40 dark:text-amber-200 font-semibold'
                      : 'border-stone-200 dark:border-stone-800 text-stone-600 dark:text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-900'
                  }`}
                >
                  <div className="text-xs">{item.label}</div>
                  <div className="text-[10px] font-persian text-stone-400 dark:text-stone-500">
                    {item.sub}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Title */}
          <div className="space-y-1">
            <label htmlFor="card-title" className="text-xs font-semibold text-stone-600 dark:text-stone-400 block">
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
              className="w-full px-3 py-2 text-xs rounded-lg border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-600"
            />
          </div>

          {/* English Quote */}
          <div className="space-y-1">
            <label htmlFor="card-english-quote" className="text-xs font-semibold text-stone-600 dark:text-stone-400 block">
              English Source Quote
            </label>
            <textarea
              id="card-english-quote"
              name="englishQuote"
              rows={2}
              value={englishQuote}
              onChange={(e) => setEnglishQuote(e.target.value)}
              placeholder="English quotation…"
              className="w-full px-3 py-2 text-xs font-serif rounded-lg border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-600"
            />
          </div>

          {/* Persian Quote */}
          <div className="space-y-1">
            <label htmlFor="card-persian-quote" className="text-xs font-semibold text-stone-600 dark:text-stone-400 block">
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
              className="w-full px-3 py-2 text-xs font-persian rounded-lg border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-600"
            />
          </div>

          {/* Student Commentary */}
          <div className="space-y-1">
            <label htmlFor="card-commentary" className="text-xs font-semibold text-stone-600 dark:text-stone-400 block">
              Personal Commentary &amp; Study Notes (English or Persian)
            </label>
            <textarea
              id="card-commentary"
              name="commentary"
              rows={3}
              value={commentary}
              onChange={(e) => setCommentary(e.target.value)}
              placeholder="What makes this argument crucial? What counter-premise would an empiricist raise?…"
              className="w-full px-3 py-2 text-xs rounded-lg border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-600"
            />
          </div>

          {/* Tags */}
          <div className="space-y-1.5">
            <label htmlFor="card-tag-input" className="text-xs font-semibold text-stone-600 dark:text-stone-400 block">
              Study Tags
            </label>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {tags.map((t) => (
                <span
                  key={t}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] bg-stone-200 dark:bg-stone-800 text-stone-700 dark:text-stone-300 font-mono"
                >
                  #{t}
                  <button
                    type="button"
                    onClick={() => handleRemoveTag(t)}
                    aria-label={`Remove tag ${t}`}
                    className="hover:text-red-500 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600"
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
                className="flex-1 px-3 py-1.5 text-xs rounded-lg border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-600"
              />
              <button
                type="button"
                onClick={handleAddTag}
                className="px-3 py-1.5 text-xs font-medium border border-stone-200 dark:border-stone-800 rounded-lg hover:bg-stone-100 dark:hover:bg-stone-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600"
              >
                Add
              </button>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-3 border-t border-stone-200 dark:border-stone-800 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-stone-900 hover:bg-stone-800 dark:bg-stone-100 dark:text-stone-900 dark:hover:bg-white rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600"
            >
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Save Study Card</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
