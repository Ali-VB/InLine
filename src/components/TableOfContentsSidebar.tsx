import React, { useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  BookOpen,
  Search,
  CheckCircle2,
  Circle,
  Clock,
  ChevronLeft,
  UploadCloud,
  Pencil,
  Check,
  X,
  Trash2,
  ArrowUp,
  Undo2,
  Scissors,
  SlidersHorizontal,
} from 'lucide-react';
import { Book } from '../types';

interface TableOfContentsSidebarProps {
  book: Book;
  books?: Book[];
  onSelectBook?: (book: Book) => void;
  currentChapterIndex: number;
  currentPageIndex: number;
  isOpen: boolean;
  onToggleOpen: () => void;
  onSelectSection: (chapterIndex: number, pageIndex: number) => void;
  onToggleMarkSectionRead?: (chapterIndex: number, pageIndex: number) => void;
  onOpenImporter: () => void;
  onOpenLibrary: () => void;
  onRenameBook?: (newTitle: string, newAuthor?: string) => void;
  onRenameChapter?: (chapterIndex: number, newTitle: string) => void;
  onDeleteChapter?: (chapterIndex: number) => void;
  onMergeChapterWithPrevious?: (chapterIndex: number) => void;
  onDeletePage?: (chapterIndex: number, pageIndex: number) => void;
  onSplitChapterAtPage?: (chapterIndex: number, pageIndex: number) => void;
  paragraphsPerPart?: number;
  onChangeParagraphsPerPart?: (count: number) => void;
  onUndoTocEdit?: () => void;
  canUndoToc?: boolean;
  onDeleteBook?: (bookId: string) => void;
}

export const TableOfContentsSidebar: React.FC<TableOfContentsSidebarProps> = ({
  book,
  books = [],
  onSelectBook,
  currentChapterIndex,
  currentPageIndex,
  isOpen,
  onToggleOpen,
  onSelectSection,
  onToggleMarkSectionRead,
  onOpenImporter,
  onOpenLibrary,
  onRenameBook,
  onRenameChapter,
  onDeleteChapter,
  onMergeChapterWithPrevious,
  onDeletePage,
  onSplitChapterAtPage,
  paragraphsPerPart = 3,
  onChangeParagraphsPerPart,
  onUndoTocEdit,
  canUndoToc = false,
  onDeleteBook,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [isBookPickerOpen, setIsBookPickerOpen] = useState(false);
  const [confirmDeleteBookId, setConfirmDeleteBookId] = useState<string | null>(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [expandedChapters, setExpandedChapters] = useState<Record<number, boolean>>({
    [currentChapterIndex]: true,
  });

  const [isEditingBookTitle, setIsEditingBookTitle] = useState(false);
  const [bookTitleDraft, setBookTitleDraft] = useState('');
  const [bookAuthorDraft, setBookAuthorDraft] = useState('');

  const [editingChapterIdx, setEditingChapterIdx] = useState<number | null>(null);
  const [chapterTitleDraft, setChapterTitleDraft] = useState('');

  const toggleChapter = (chIdx: number) => {
    setExpandedChapters((prev) => ({
      ...prev,
      [chIdx]: !prev[chIdx],
    }));
  };

  const handleStartEditBook = () => {
    setBookTitleDraft(book.titleEn);
    setBookAuthorDraft(book.authorEn);
    setIsEditingBookTitle(true);
  };

  const handleSaveBookTitle = () => {
    if (bookTitleDraft.trim() && onRenameBook) {
      onRenameBook(bookTitleDraft, bookAuthorDraft);
    }
    setIsEditingBookTitle(false);
  };

  const handleStartEditChapter = (chIdx: number, currentTitle: string) => {
    setEditingChapterIdx(chIdx);
    setChapterTitleDraft(currentTitle);
  };

  const handleSaveChapterTitle = (chIdx: number) => {
    if (chapterTitleDraft.trim() && onRenameChapter) {
      onRenameChapter(chIdx, chapterTitleDraft);
    }
    setEditingChapterIdx(null);
    setChapterTitleDraft('');
  };

  let totalSections = 0;
  let completedSections = 0;
  let calculatedTotalWords = 0;

  book.chapters.forEach((ch) => {
    ch.pages.forEach((p) => {
      totalSections++;
      if (p.isRead) completedSections++;
      const pWords =
        p.wordCount ||
        p.paragraphs.reduce((acc, para) => acc + para.englishText.split(/\s+/).length, 0);
      calculatedTotalWords += pWords;
    });
  });

  const progressPercent =
    totalSections > 0 ? Math.round((completedSections / totalSections) * 100) : 0;
  const estimatedReadTimeMinutes = Math.max(1, Math.round(calculatedTotalWords / 200));

  if (!isOpen) return null;

  return (
    <>
      {/* Mobile Backdrop */}
      <div
        className="fixed inset-0 z-40 bg-black/40 backdrop-blur-xs lg:hidden"
        onClick={onToggleOpen}
        aria-hidden="true"
      />

      {/* Index Sidebar */}
      <aside
        aria-label="Table of contents"
        className="fixed inset-y-0 left-0 z-50 w-80 lg:w-84 lg:sticky lg:top-14 lg:z-20 lg:h-[calc(100vh-3.5rem)] lg:self-start flex flex-col shrink-0 bg-[#F3F1EC] dark:bg-[#161513] border-r border-[#E3DFD7] dark:border-[#2C2A26] shadow-xl lg:shadow-none overscroll-contain"
      >
        {/* Sidebar Header */}
        <div className="px-4 py-4 border-b border-[#E3DFD7] dark:border-[#2C2A26] space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium tracking-wide text-[#5C5852] dark:text-[#9E998E]">
              Index &amp; Chapters
            </span>
            <div className="flex items-center gap-1.5">
              {books.length > 1 && (
                <button
                  type="button"
                  onClick={() => setIsBookPickerOpen(!isBookPickerOpen)}
                  className="px-2 py-0.5 rounded text-[11px] font-medium text-[#1E3A5F] dark:text-[#7FA8D6] hover:bg-[#E7E3DB] dark:hover:bg-[#24221E] transition-colors flex items-center gap-1 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A5F] dark:focus-visible:ring-[#7FA8D6]"
                  title="Switch between your books & articles"
                >
                  <span>Switch ({books.length})</span>
                  <ChevronDown className={`w-3 h-3 transition-transform ${isBookPickerOpen ? 'rotate-180' : ''}`} />
                </button>
              )}
              <button
                type="button"
                onClick={onToggleOpen}
                className="p-1 rounded text-[#5C5852] dark:text-[#9E998E] hover:text-[#171717] dark:hover:text-[#EDEAE2] hover:bg-[#E7E3DB] dark:hover:bg-[#24221E] shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A5F] dark:focus-visible:ring-[#7FA8D6]"
                title="Collapse sidebar"
                aria-label="Collapse table of contents"
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Book Quick Switcher */}
          {isBookPickerOpen && books.length > 0 ? (
            <div className="p-2 rounded-md bg-[#F9F8F6] dark:bg-[#111110] border border-[#E3DFD7] dark:border-[#2C2A26] space-y-1 max-h-56 overflow-y-auto">
              <span className="text-[11px] text-[#78736A] px-2 py-0.5 block">
                Library ({books.length})
              </span>
              {books.map((b) => {
                const isConfirmingDelete = confirmDeleteBookId === b.id;
                return (
                  <div
                    key={b.id}
                    className={`w-full rounded transition-colors flex flex-col text-xs ${
                      b.id === book.id
                        ? 'bg-[#EAE6DF] dark:bg-[#24221E] text-[#171717] dark:text-[#EDEAE2] font-semibold'
                        : 'hover:bg-[#F3F1EC] dark:hover:bg-[#1C1B18] text-[#45423D] dark:text-[#C5C0B6]'
                    }`}
                  >
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          if (onSelectBook) onSelectBook(b);
                          setIsBookPickerOpen(false);
                          setConfirmDeleteBookId(null);
                          setIsEditingBookTitle(false);
                          setEditingChapterIdx(null);
                        }}
                        className="flex-1 min-w-0 text-left p-2 flex items-start gap-2 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A5F] dark:focus-visible:ring-[#7FA8D6]"
                      >
                        <BookOpen className="w-3.5 h-3.5 mt-0.5 text-[#1E3A5F] dark:text-[#7FA8D6] shrink-0" aria-hidden="true" />
                        <div className="min-w-0 flex-1">
                          <div className="truncate font-serif text-sm">{b.titleEn}</div>
                          <div className="text-[11px] text-[#78736A] dark:text-[#9E998E] truncate">
                            {b.authorEn}
                            {b.fileType ? ` · ${b.fileType.toUpperCase()}` : ''}
                          </div>
                        </div>
                      </button>
                      {onDeleteBook && books.length > 1 && !isConfirmingDelete && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setConfirmDeleteBookId(b.id);
                          }}
                          title={`Delete ${b.titleEn}`}
                          aria-label={`Delete ${b.titleEn}`}
                          className="p-1.5 mr-1 rounded text-[#78736A] hover:text-[#8B2635] dark:hover:text-[#D48B8B] shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B2635]"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                    {onDeleteBook && books.length > 1 && isConfirmingDelete && (
                      <div className="flex items-center justify-between gap-2 px-2 pb-2 pt-1 text-[11px] font-sans font-normal text-[#8B2635] dark:text-[#D48B8B]">
                        <span>Delete book?</span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteBookId(null)}
                            className="px-2 py-0.5 rounded border border-[#D4CFC5] dark:border-[#3A3732] bg-white dark:bg-[#1A1917] text-[#171717] dark:text-[#EDEAE2]"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteBook(b.id);
                              setConfirmDeleteBookId(null);
                            }}
                            className="px-2 py-0.5 rounded bg-[#8B2635] text-white font-semibold hover:bg-[#731F2B]"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
              <button
                type="button"
                onClick={() => {
                  setIsBookPickerOpen(false);
                  onOpenImporter();
                }}
                className="w-full text-center py-1.5 mt-1 rounded border border-[#D4CFC5] dark:border-[#3A3732] text-[#1E3A5F] dark:text-[#7FA8D6] text-xs font-medium hover:bg-[#EAE6DF]/60 dark:hover:bg-[#24221E] transition-colors flex items-center justify-center gap-1.5"
              >
                <UploadCloud className="w-3.5 h-3.5" />
                <span>Import Book or Article</span>
              </button>
            </div>
          ) : isEditingBookTitle ? (
            <div className="space-y-1.5">
              <input
                type="text"
                value={bookTitleDraft}
                onChange={(e) => setBookTitleDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSaveBookTitle();
                  if (e.key === 'Escape') setIsEditingBookTitle(false);
                }}
                aria-label="Edit book title"
                placeholder="Book title"
                autoFocus
                className="w-full px-2.5 py-1 text-sm font-serif font-semibold rounded border border-[#1E3A5F] dark:border-[#7FA8D6] bg-white dark:bg-[#111110] text-[#171717] dark:text-[#EDEAE2] focus:outline-none"
              />
              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  value={bookAuthorDraft}
                  onChange={(e) => setBookAuthorDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSaveBookTitle();
                    if (e.key === 'Escape') setIsEditingBookTitle(false);
                  }}
                  aria-label="Edit author"
                  placeholder="Author"
                  className="flex-1 min-w-0 px-2.5 py-1 text-xs rounded border border-[#D4CFC5] dark:border-[#3A3732] bg-white dark:bg-[#111110] text-[#5C5852] dark:text-[#C5C0B6] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleSaveBookTitle}
                  aria-label="Save book title"
                  className="p-1.5 rounded bg-[#1E3A5F] text-white hover:bg-[#162D4A] shrink-0"
                >
                  <Check className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsEditingBookTitle(false)}
                  aria-label="Cancel book title edit"
                  className="p-1.5 rounded border border-[#D4CFC5] dark:border-[#3A3732] text-[#5C5852] hover:text-[#171717] shrink-0"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            </div>
          ) : (
            <div className="group flex items-start justify-between gap-2">
              <div className="min-w-0">
                <span className="text-[11px] font-medium text-[#1E3A5F] dark:text-[#7FA8D6] block truncate">
                  {book.authorEn}
                </span>
                <h2 className="font-serif font-semibold text-base text-[#171717] dark:text-[#EDEAE2] truncate leading-snug">
                  {book.titleEn}
                </h2>
                {book.titleFa && (
                  <p className="font-persian text-xs text-[#78736A] dark:text-[#9E998E] truncate">
                    {book.titleFa}
                  </p>
                )}
              </div>
              {onRenameBook && (
                <button
                  type="button"
                  onClick={handleStartEditBook}
                  title="Edit book title & author"
                  aria-label="Edit book title & author"
                  className="p-1 rounded text-[#78736A] hover:text-[#171717] dark:hover:text-[#EDEAE2] opacity-60 group-hover:opacity-100 transition-opacity shrink-0"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}

          {/* Reading Progress */}
          <div className="space-y-1.5 pt-1">
            <div className="flex items-center justify-between text-[11px] font-mono text-[#78736A] dark:text-[#9E998E] tabular-nums">
              <span className="text-[#171717] dark:text-[#EDEAE2] font-medium">
                {progressPercent}% read
              </span>
              <span>
                {completedSections} / {totalSections} parts
              </span>
            </div>
            <div className="w-full bg-[#E3DFD7] dark:bg-[#2C2A26] h-1 rounded-full overflow-hidden">
              <div
                className="bg-[#1E3A5F] dark:bg-[#7FA8D6] h-full transition-[width] duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] text-[#78736A] dark:text-[#9E998E] font-mono tabular-nums">
              <span>~{calculatedTotalWords.toLocaleString()} words</span>
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3" aria-hidden="true" /> ~{estimatedReadTimeMinutes} min
              </span>
            </div>
          </div>

          {/* Search Filter */}
          <div className="relative pt-1">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-3 text-[#78736A] pointer-events-none" aria-hidden="true" />
            <input
              type="search"
              name="toc-search"
              autoComplete="off"
              aria-label="Search sections"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter chapters or passages…"
              className="w-full pl-8 pr-3 py-1.5 text-xs rounded border border-[#DCD7CE] dark:border-[#2C2A26] bg-white/80 dark:bg-[#111110] text-[#171717] dark:text-[#EDEAE2] placeholder:text-[#8E8980] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A5F] dark:focus-visible:ring-[#7FA8D6]"
            />
          </div>

          {/* Section Organize Controls */}
          <div className="flex items-center justify-between gap-2 pt-0.5">
            <span className="text-[11px] text-[#78736A] dark:text-[#9E998E] tabular-nums">
              {book.chapters.length} {book.chapters.length === 1 ? 'chapter' : 'chapters'}
            </span>
            <div className="flex items-center gap-1.5">
              {canUndoToc && onUndoTocEdit && (
                <button
                  type="button"
                  onClick={onUndoTocEdit}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-[#D4CFC5] dark:border-[#3A3732] bg-white/70 dark:bg-[#1D1C19] text-[11px] font-medium text-[#171717] dark:text-[#EDEAE2] hover:bg-white dark:hover:bg-[#262420] whitespace-nowrap shrink-0 transition-colors"
                >
                  <Undo2 className="w-3 h-3" />
                  <span>Undo</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setIsEditMode((prev) => !prev);
                  setEditingChapterIdx(null);
                }}
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                  isEditMode
                    ? 'border-[#1E3A5F] bg-[#1E3A5F] text-white dark:border-[#7FA8D6] dark:bg-[#7FA8D6] dark:text-[#111110]'
                    : 'border-[#D4CFC5] dark:border-[#3A3732] bg-white/70 dark:bg-[#1D1C19] text-[#5C5852] dark:text-[#C5C0B6] hover:text-[#171717] dark:hover:text-[#EDEAE2]'
                }`}
              >
                <SlidersHorizontal className="w-3 h-3" />
                <span>{isEditMode ? 'Done' : 'Organize'}</span>
              </button>
            </div>
          </div>

          {isEditMode && onChangeParagraphsPerPart && (
            <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#E3DFD7] dark:border-[#2C2A26]">
              <span className="text-[11px] text-[#5C5852] dark:text-[#9E998E] whitespace-nowrap">
                Paragraphs / part:
              </span>
              <div className="inline-flex items-center gap-0.5 p-0.5 rounded bg-[#EAE6DF] dark:bg-[#24221E]">
                {[2, 3, 4].map((count) => (
                  <button
                    key={count}
                    type="button"
                    onClick={() => onChangeParagraphsPerPart(count)}
                    className={`px-2 py-0.5 rounded-xs text-[11px] font-mono tabular-nums whitespace-nowrap shrink-0 transition-colors ${
                      paragraphsPerPart === count
                        ? 'bg-white dark:bg-[#111110] text-[#171717] dark:text-[#EDEAE2] font-semibold'
                        : 'text-[#5C5852] dark:text-[#9E998E] hover:text-[#171717] dark:hover:text-[#EDEAE2]'
                    }`}
                  >
                    {count}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Clean Hairline Index List (No Stacked Card Boxes) */}
        <div className="flex-1 overflow-y-auto divide-y divide-[#E3DFD7]/80 dark:divide-[#2C2A26]/80 overscroll-contain">
          {book.chapters.map((chapter, chIdx) => {
            const isChapterActive = currentChapterIndex === chIdx;
            const isExpanded = expandedChapters[chIdx] ?? (isChapterActive || searchQuery.length > 0);
            const isEditingThisChapter = editingChapterIdx === chIdx;

            const matchingPages = chapter.pages.filter((p) => {
              if (!searchQuery.trim()) return true;
              const q = searchQuery.toLowerCase();
              return (
                (p.titleEn || '').toLowerCase().includes(q) ||
                chapter.titleEn.toLowerCase().includes(q) ||
                p.paragraphs.some((para) => para.englishText.toLowerCase().includes(q))
              );
            });

            if (searchQuery.trim() && matchingPages.length === 0) {
              return null;
            }

            return (
              <div
                key={chapter.id || chIdx}
                className="[content-visibility:auto] [contain-intrinsic-size:auto_72px]"
              >
                {isEditingThisChapter ? (
                  <div className="px-4 py-2.5 bg-[#EAE6DF]/70 dark:bg-[#22201D] flex items-center gap-1.5">
                    <input
                      type="text"
                      value={chapterTitleDraft}
                      onChange={(e) => setChapterTitleDraft(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleSaveChapterTitle(chIdx);
                        if (e.key === 'Escape') {
                          setEditingChapterIdx(null);
                          setChapterTitleDraft('');
                        }
                      }}
                      aria-label="Edit section title"
                      autoFocus
                      className="flex-1 min-w-0 px-2 py-1 text-xs font-serif font-semibold rounded border border-[#1E3A5F] bg-white dark:bg-[#111110] text-[#171717] dark:text-[#EDEAE2] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => handleSaveChapterTitle(chIdx)}
                      aria-label="Save section title"
                      className="p-1.5 rounded bg-[#1E3A5F] text-white hover:bg-[#162D4A] shrink-0"
                    >
                      <Check className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingChapterIdx(null);
                        setChapterTitleDraft('');
                      }}
                      aria-label="Cancel section title edit"
                      className="p-1.5 rounded border border-[#D4CFC5] dark:border-[#3A3732] text-[#5C5852] hover:text-[#171717] shrink-0"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ) : (
                  <div
                    className={`group/ch w-full flex items-center justify-between gap-1.5 px-4 py-3 transition-colors ${
                      isChapterActive
                        ? 'bg-[#EAE6DF]/60 dark:bg-[#1F1E1B]'
                        : 'hover:bg-[#EAE6DF]/35 dark:hover:bg-[#1C1B18]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => toggleChapter(chIdx)}
                      className="flex-1 flex items-start gap-2 min-w-0 text-left"
                    >
                      <span className="p-0.5 text-[#78736A] mt-0.5 shrink-0">
                        {isExpanded ? (
                          <ChevronDown className="w-3.5 h-3.5 text-[#1E3A5F] dark:text-[#7FA8D6]" />
                        ) : (
                          <ChevronRight className="w-3.5 h-3.5" />
                        )}
                      </span>
                      <div className="min-w-0 flex-1">
                        <h3 className="font-serif font-semibold text-[13px] text-[#171717] dark:text-[#EDEAE2] line-clamp-2 leading-snug">
                          {chapter.titleEn}
                        </h3>
                        {chapter.titleFa && (
                          <p className="font-persian text-[11px] text-[#78736A] dark:text-[#9E998E] line-clamp-1 mt-0.5">
                            {chapter.titleFa}
                          </p>
                        )}
                      </div>
                    </button>

                    <div className="flex items-center gap-0.5 shrink-0">
                      <span
                        className={`text-[10px] font-mono text-[#78736A] tabular-nums ${
                          isEditMode ? 'hidden sm:inline' : 'group-hover/ch:hidden'
                        }`}
                      >
                        {chapter.pages.length} {chapter.pages.length === 1 ? 'pt' : 'pts'}
                      </span>

                      <div
                        className={`items-center gap-0.5 ${
                          isEditMode
                            ? 'flex'
                            : 'hidden group-hover/ch:flex focus-within:flex'
                        }`}
                      >
                        {onRenameChapter && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleStartEditChapter(chIdx, chapter.titleEn);
                            }}
                            title="Edit title"
                            aria-label={`Edit title for ${chapter.titleEn}`}
                            className="p-1 rounded text-[#5C5852] hover:text-[#1E3A5F] dark:hover:text-[#7FA8D6] transition-colors"
                          >
                            <Pencil className="w-3 h-3" />
                          </button>
                        )}
                        {chIdx > 0 && onMergeChapterWithPrevious && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onMergeChapterWithPrevious(chIdx);
                            }}
                            title="Merge with previous section"
                            aria-label={`Merge ${chapter.titleEn} with previous`}
                            className="p-1 rounded text-[#5C5852] hover:text-[#1E3A5F] dark:hover:text-[#7FA8D6] transition-colors"
                          >
                            <ArrowUp className="w-3 h-3" />
                          </button>
                        )}
                        {book.chapters.length > 1 && onDeleteChapter && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onDeleteChapter(chIdx);
                            }}
                            title="Delete section"
                            aria-label={`Delete ${chapter.titleEn}`}
                            className="p-1 rounded text-[#78736A] hover:text-[#8B2635] dark:hover:text-[#D48B8B] transition-colors"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {isExpanded && (
                  <div className="px-3 pb-2.5 pt-1 space-y-0.5 bg-[#ECE8E0]/45 dark:bg-[#121110]/50">
                    {matchingPages.map((page, pIdx) => {
                      const originalPageIdx = chapter.pages.indexOf(page);
                      const targetPageIdx = originalPageIdx >= 0 ? originalPageIdx : pIdx;
                      const isCurrentSection =
                        currentChapterIndex === chIdx && currentPageIndex === targetPageIdx;
                      const wordCount =
                        page.wordCount ||
                        page.paragraphs.reduce(
                          (acc, p) => acc + p.englishText.split(/\s+/).length,
                          0
                        );
                      const estMinutes = Math.max(1, Math.round(wordCount / 200));

                      return (
                        <div
                          key={page.pageNumber || pIdx}
                          className={`group/part flex items-center justify-between gap-1 px-2 py-1.5 rounded transition-colors ${
                            isCurrentSection
                              ? 'bg-[#1E3A5F] text-white dark:bg-[#EDEAE2] dark:text-[#111110] font-medium'
                              : 'text-[#3F3C37] dark:text-[#C5C0B6] hover:bg-[#E3DFD7]/60 dark:hover:bg-[#22201D]'
                          }`}
                        >
                          <div className="flex items-center gap-2 min-w-0 flex-1">
                            <button
                              type="button"
                              onClick={() => onToggleMarkSectionRead?.(chIdx, targetPageIdx)}
                              aria-label={
                                page.isRead
                                  ? `Mark ${page.titleEn || `Part ${page.pageNumber}`} as unread`
                                  : `Mark ${page.titleEn || `Part ${page.pageNumber}`} as read`
                              }
                              className={`p-0.5 transition-colors shrink-0 rounded focus-visible:outline-none ${
                                isCurrentSection
                                  ? 'text-white/80 hover:text-white dark:text-[#111110]/70 dark:hover:text-[#111110]'
                                  : 'text-[#8E8980] hover:text-[#1E3A5F] dark:hover:text-[#7FA8D6]'
                              }`}
                              title={page.isRead ? 'Mark as unread' : 'Mark as read'}
                            >
                              {page.isRead ? (
                                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                              ) : (
                                <Circle className="w-3.5 h-3.5" aria-hidden="true" />
                              )}
                            </button>

                            <button
                              type="button"
                              onClick={() => onSelectSection(chIdx, targetPageIdx)}
                              className="min-w-0 flex-1 text-left py-0.5 rounded focus-visible:outline-none"
                            >
                              <span className="text-xs line-clamp-1 block">
                                {page.titleEn || `Part ${page.pageNumber}`}
                              </span>
                              <span
                                className={`text-[10px] font-mono flex items-center gap-1.5 tabular-nums ${
                                  isCurrentSection
                                    ? 'text-white/75 dark:text-[#111110]/70'
                                    : 'text-[#78736A] dark:text-[#8E8980]'
                                }`}
                              >
                                <span>{page.paragraphs.length} ¶</span>
                                <span>·</span>
                                <span>~{wordCount} words</span>
                              </span>
                            </button>
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            <span
                              className={`text-[10px] font-mono tabular-nums pr-1 ${
                                isCurrentSection
                                  ? 'text-white/75 dark:text-[#111110]/70'
                                  : 'text-[#78736A] dark:text-[#8E8980]'
                              } ${isEditMode ? 'hidden' : 'group-hover/part:hidden'}`}
                            >
                              ~{estMinutes}m
                            </span>
                            <div
                              className={`items-center gap-0.5 ${
                                isEditMode
                                  ? 'flex'
                                  : 'hidden group-hover/part:flex group-focus-within/part:flex'
                              }`}
                            >
                              {targetPageIdx > 0 && onSplitChapterAtPage && (
                                <button
                                  type="button"
                                  onClick={() => onSplitChapterAtPage(chIdx, targetPageIdx)}
                                  title="Split into a new section starting here"
                                  aria-label="Split into a new section starting here"
                                  className="p-1 rounded opacity-75 hover:opacity-100"
                                >
                                  <Scissors className="w-3 h-3" aria-hidden="true" />
                                </button>
                              )}
                              {onDeletePage && (chapter.pages.length > 1 || book.chapters.length > 1) && (
                                <button
                                  type="button"
                                  onClick={() => onDeletePage(chIdx, targetPageIdx)}
                                  title="Remove this part"
                                  aria-label="Remove this part"
                                  className="p-1 rounded opacity-75 hover:opacity-100 hover:text-[#8B2635] dark:hover:text-[#D48B8B]"
                                >
                                  <Trash2 className="w-3 h-3" aria-hidden="true" />
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Sidebar Footer */}
        <div className="px-4 py-3 border-t border-[#E3DFD7] dark:border-[#2C2A26] flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onOpenLibrary}
            className="flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#171717] dark:text-[#EDEAE2] hover:bg-[#E7E3DB] dark:hover:bg-[#22201D] rounded transition-colors border border-[#D4CFC5] dark:border-[#3A3732] whitespace-nowrap shrink-0"
          >
            <BookOpen className="w-3.5 h-3.5 text-[#1E3A5F] dark:text-[#7FA8D6]" />
            <span>Library</span>
          </button>
          <button
            type="button"
            onClick={onOpenImporter}
            className="flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#F9F8F6] bg-[#171717] hover:bg-[#2E2D2A] dark:bg-[#EDEAE2] dark:text-[#111110] dark:hover:bg-white rounded transition-colors whitespace-nowrap shrink-0"
          >
            <UploadCloud className="w-3.5 h-3.5" />
            <span>Import</span>
          </button>
        </div>
      </aside>
    </>
  );
};
