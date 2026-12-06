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

  // Inline Book Title editing state
  const [isEditingBookTitle, setIsEditingBookTitle] = useState(false);
  const [bookTitleDraft, setBookTitleDraft] = useState('');
  const [bookAuthorDraft, setBookAuthorDraft] = useState('');

  // Inline Chapter Title editing state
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

  // Calculate overall reading statistics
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
        className="fixed inset-0 z-40 bg-stone-950/40 backdrop-blur-xs lg:hidden"
        onClick={onToggleOpen}
        aria-hidden="true"
      />

      {/* Main Sidebar Container */}
      <aside
        aria-label="Table of contents"
        className="fixed inset-y-0 left-0 z-50 w-80 lg:w-84 lg:sticky lg:top-14 lg:z-20 lg:h-[calc(100vh-3.5rem)] lg:self-start flex flex-col shrink-0 bg-[#F6F3ED] dark:bg-[#0B1120] border-r border-stone-200/90 dark:border-stone-800/90 shadow-xl lg:shadow-none overscroll-contain"
      >
        {/* Sidebar Header: Book Info, Multi-Book Switcher, & Collapse Toggle */}
        <div className="p-4 border-b border-stone-200 dark:border-stone-800 bg-white/60 dark:bg-stone-900/60 space-y-3">
          {/* Top Label & Collapse */}
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono uppercase tracking-wider text-amber-800 dark:text-amber-400 font-semibold">
              Table of Contents
            </span>
            <div className="flex items-center gap-1.5">
              {books.length > 1 && (
                <button
                  type="button"
                  onClick={() => setIsBookPickerOpen(!isBookPickerOpen)}
                  className="px-2 py-0.5 rounded-md text-[11px] font-sans font-semibold text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/60 hover:bg-amber-100 dark:hover:bg-amber-900/60 border border-amber-200 dark:border-amber-800 transition-colors flex items-center gap-1 whitespace-nowrap shrink-0"
                  title="Switch between your books & articles"
                >
                  <span>Switch ({books.length})</span>
                  <ChevronDown className={`w-3 h-3 transition-transform ${isBookPickerOpen ? 'rotate-180' : ''}`} />
                </button>
              )}
              <button
                type="button"
                onClick={onToggleOpen}
                className="p-1.5 rounded-lg text-stone-500 hover:text-stone-800 dark:hover:text-stone-200 hover:bg-stone-200/60 dark:hover:bg-stone-800 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600"
                title="Collapse sidebar"
                aria-label="Collapse table of contents"
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Book Quick Switcher Drawer */}
          {isBookPickerOpen && books.length > 0 ? (
            <div className="p-2 rounded-xl bg-stone-50 dark:bg-stone-900 border border-stone-200 dark:border-stone-800 space-y-1.5 max-h-56 overflow-y-auto">
              <span className="text-[10px] font-mono uppercase text-stone-400 px-1">
                Your Library ({books.length} works)
              </span>
              {books.map((b) => {
                const isConfirmingDelete = confirmDeleteBookId === b.id;
                return (
                  <div
                    key={b.id}
                    className={`w-full rounded-lg transition-colors flex flex-col text-xs ${
                      b.id === book.id
                        ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-950 dark:text-amber-100 font-semibold'
                        : 'hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-700 dark:text-stone-300'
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
                        className="flex-1 min-w-0 text-left p-2 flex items-start gap-2 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600"
                      >
                        <BookOpen className="w-3.5 h-3.5 mt-0.5 text-amber-700 dark:text-amber-400 shrink-0" aria-hidden="true" />
                        <div className="min-w-0 flex-1">
                          <div className="truncate font-serif">{b.titleEn}</div>
                          <div className="text-[10px] text-stone-500 dark:text-stone-400 truncate">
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
                          className="p-1.5 mr-1 rounded text-stone-400 hover:text-red-700 dark:hover:text-red-400 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                    {onDeleteBook && books.length > 1 && isConfirmingDelete && (
                      <div className="flex items-center justify-between gap-2 px-2 pb-2 pt-1 text-[11px] font-sans font-normal text-red-900 dark:text-red-200">
                        <span>Delete book?</span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteBookId(null)}
                            className="px-2 py-0.5 rounded border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 text-stone-700 dark:text-stone-300"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteBook(b.id);
                              setConfirmDeleteBookId(null);
                            }}
                            className="px-2 py-0.5 rounded bg-red-700 text-white font-semibold hover:bg-red-600"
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
                className="w-full text-center py-1.5 mt-1 rounded-lg border border-dashed border-amber-300 dark:border-amber-700 text-amber-800 dark:text-amber-300 text-xs font-medium hover:bg-amber-50 dark:hover:bg-amber-950/40 transition-colors flex items-center justify-center gap-1.5"
              >
                <UploadCloud className="w-3.5 h-3.5" />
                <span>+ Upload Another Book / Article</span>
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
                className="w-full px-2.5 py-1 text-xs font-serif font-bold rounded-md border border-amber-500 bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-600"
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
                  className="flex-1 min-w-0 px-2.5 py-1 text-[11px] rounded-md border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 text-stone-700 dark:text-stone-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-600"
                />
                <button
                  type="button"
                  onClick={handleSaveBookTitle}
                  aria-label="Save book title"
                  className="p-1.5 rounded-md bg-amber-800 text-white hover:bg-amber-700 shrink-0"
                >
                  <Check className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsEditingBookTitle(false)}
                  aria-label="Cancel book title edit"
                  className="p-1.5 rounded-md border border-stone-200 dark:border-stone-700 text-stone-500 hover:text-stone-800 shrink-0"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            </div>
          ) : (
            <div className="group flex items-start justify-between gap-2">
              <div className="min-w-0">
                <span className="text-[10px] font-mono uppercase tracking-wider text-amber-800 dark:text-amber-400 font-semibold block truncate">
                  {book.authorEn}
                </span>
                <h2 className="font-serif font-bold text-sm text-stone-900 dark:text-stone-100 truncate">
                  {book.titleEn}
                </h2>
                {book.titleFa && (
                  <p className="font-persian text-xs text-stone-500 truncate">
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
                  className="p-1 rounded-md text-stone-400 hover:text-amber-800 dark:hover:text-amber-300 hover:bg-stone-100 dark:hover:bg-stone-800 opacity-70 group-hover:opacity-100 transition-opacity shrink-0"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}

          {/* Reading Progress Indicator */}
          <div className="space-y-1.5 pt-1">
            <div className="flex items-center justify-between text-[11px] font-mono text-stone-500 tabular-nums">
              <span className="font-semibold text-stone-700 dark:text-stone-300">
                {progressPercent}% Complete
              </span>
              <span>
                {completedSections} / {totalSections} Parts
              </span>
            </div>
            <div className="w-full bg-stone-200 dark:bg-stone-800 h-1.5 rounded-full overflow-hidden">
              <div
                className="bg-amber-600 dark:bg-amber-500 h-full transition-[width] duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[10px] text-stone-400 font-mono pt-0.5 tabular-nums">
              <span>~{calculatedTotalWords.toLocaleString()} words</span>
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3" /> ~{estimatedReadTimeMinutes} min read
              </span>
            </div>
          </div>

          {/* Outline Search Filter */}
          <div className="relative pt-1">
            <Search className="w-3.5 h-3.5 absolute left-3 top-3 text-stone-400 pointer-events-none" aria-hidden="true" />
            <input
              type="search"
              name="toc-search"
              autoComplete="off"
              aria-label="Search sections"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search sections…"
              className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 placeholder:text-stone-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-600"
            />
          </div>

          {/* Section Organize Controls */}
          <div className="flex items-center justify-between gap-2 pt-0.5">
            <span className="text-[11px] text-stone-500 dark:text-stone-400 tabular-nums">
              {book.chapters.length} section{book.chapters.length === 1 ? '' : 's'}
            </span>
            <div className="flex items-center gap-1.5">
              {canUndoToc && onUndoTocEdit && (
                <button
                  type="button"
                  onClick={onUndoTocEdit}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 text-[11px] font-medium text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 whitespace-nowrap shrink-0 transition-colors"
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
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md border text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                  isEditMode
                    ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/50 text-amber-900 dark:text-amber-200'
                    : 'border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800'
                }`}
              >
                <SlidersHorizontal className="w-3 h-3" />
                <span>{isEditMode ? 'Done' : 'Edit Sections'}</span>
              </button>
            </div>
          </div>

          {/* Paragraphs per Part Switcher (visible in Edit mode) */}
          {isEditMode && onChangeParagraphsPerPart && (
            <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-stone-200/70 dark:border-stone-800/70">
              <span className="text-[11px] text-stone-600 dark:text-stone-400 whitespace-nowrap">
                Paragraphs / part:
              </span>
              <div className="inline-flex items-center gap-0.5 p-0.5 rounded-md bg-stone-100 dark:bg-stone-900 border border-stone-200 dark:border-stone-800">
                {[2, 3, 4].map((count) => (
                  <button
                    key={count}
                    type="button"
                    onClick={() => onChangeParagraphsPerPart(count)}
                    className={`px-2 py-0.5 rounded text-[11px] font-medium tabular-nums whitespace-nowrap shrink-0 transition-colors ${
                      paragraphsPerPart === count
                        ? 'bg-white dark:bg-stone-800 text-amber-900 dark:text-amber-200 font-semibold shadow-xs'
                        : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100'
                    }`}
                  >
                    {count}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Outline Tree: Sections & Sub-parts */}
        <div className="flex-1 overflow-y-auto p-3 space-y-2 overscroll-contain">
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
                className="rounded-xl border border-stone-200/70 dark:border-stone-800/70 bg-white/50 dark:bg-stone-900/40 overflow-hidden [content-visibility:auto] [contain-intrinsic-size:auto_72px]"
              >
                {/* Chapter Header Item */}
                {isEditingThisChapter ? (
                  <div className="p-2.5 bg-amber-50/60 dark:bg-amber-950/30 flex items-center gap-1.5">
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
                      className="flex-1 min-w-0 px-2 py-1 text-xs font-serif font-semibold rounded border border-amber-500 bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-600"
                    />
                    <button
                      type="button"
                      onClick={() => handleSaveChapterTitle(chIdx)}
                      aria-label="Save section title"
                      className="p-1.5 rounded bg-amber-800 text-white hover:bg-amber-700 shrink-0"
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
                      className="p-1.5 rounded border border-stone-200 dark:border-stone-700 text-stone-500 hover:text-stone-800 shrink-0"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ) : (
                  <div
                    className={`group/ch w-full flex items-center justify-between gap-1.5 p-2.5 transition-colors ${
                      isChapterActive
                        ? 'bg-amber-50/70 dark:bg-amber-950/30'
                        : 'hover:bg-stone-100/70 dark:hover:bg-stone-800/50'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => toggleChapter(chIdx)}
                      className="flex-1 flex items-start gap-2 min-w-0 text-left"
                    >
                      <span className="p-0.5 text-stone-400 mt-0.5 shrink-0">
                        {isExpanded ? (
                          <ChevronDown className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400" />
                        ) : (
                          <ChevronRight className="w-3.5 h-3.5" />
                        )}
                      </span>
                      <div className="min-w-0 flex-1">
                        <h3 className="font-serif font-bold text-xs text-stone-900 dark:text-stone-100 line-clamp-2 leading-snug">
                          {chapter.titleEn}
                        </h3>
                        {chapter.titleFa && (
                          <p className="font-persian text-[11px] text-stone-500 line-clamp-1 mt-0.5">
                            {chapter.titleFa}
                          </p>
                        )}
                      </div>
                    </button>

                    <div className="flex items-center gap-0.5 shrink-0">
                      <span
                        className={`text-[10px] font-mono text-stone-500 tabular-nums mr-1 ${
                          isEditMode ? 'hidden sm:inline' : 'group-hover/ch:hidden'
                        }`}
                      >
                        {chapter.pages.length} {chapter.pages.length === 1 ? 'part' : 'parts'}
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
                            className="p-1 rounded text-stone-500 hover:text-amber-800 dark:hover:text-amber-300 hover:bg-white dark:hover:bg-stone-800 transition-colors"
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
                            className="p-1 rounded text-stone-500 hover:text-amber-800 dark:hover:text-amber-300 hover:bg-white dark:hover:bg-stone-800 transition-colors"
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
                            className="p-1 rounded text-stone-400 hover:text-red-700 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* Sub-sections (3-paragraph reading parts) */}
                {isExpanded && (
                  <div className="p-1 space-y-0.5 border-t border-stone-100 dark:border-stone-800 bg-stone-50/40 dark:bg-stone-950/20">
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
                          className={`group/part flex items-center justify-between gap-1 p-1.5 rounded-lg transition-colors ${
                            isCurrentSection
                              ? 'bg-amber-100/90 text-amber-950 dark:bg-amber-950/80 dark:text-amber-100 font-semibold ring-1 ring-amber-400/60'
                              : 'text-stone-700 dark:text-stone-300 hover:bg-stone-200/50 dark:hover:bg-stone-800/60'
                          }`}
                        >
                          <div className="flex items-center gap-1.5 min-w-0 flex-1">
                            {/* Read Status Checkbox */}
                            <button
                              type="button"
                              onClick={() => onToggleMarkSectionRead?.(chIdx, targetPageIdx)}
                              aria-label={
                                page.isRead
                                  ? `Mark ${page.titleEn || `Part ${page.pageNumber}`} as unread`
                                  : `Mark ${page.titleEn || `Part ${page.pageNumber}`} as read`
                              }
                              className="p-0.5 text-stone-400 hover:text-emerald-600 transition-colors shrink-0 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600"
                              title={page.isRead ? 'Mark as unread' : 'Mark as read'}
                            >
                              {page.isRead ? (
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                              ) : (
                                <Circle className="w-3.5 h-3.5" aria-hidden="true" />
                              )}
                            </button>

                            <button
                              type="button"
                              onClick={() => onSelectSection(chIdx, targetPageIdx)}
                              className="min-w-0 flex-1 text-left py-0.5 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600"
                            >
                              <span className="text-xs line-clamp-1 block">
                                {page.titleEn || `Part ${page.pageNumber}`}
                              </span>
                              <span className="text-[10px] font-mono text-stone-400 flex items-center gap-1.5 tabular-nums">
                                <span>{page.paragraphs.length} ¶</span>
                                <span>·</span>
                                <span>~{wordCount} words</span>
                              </span>
                            </button>
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            <span
                              className={`text-[10px] font-mono text-stone-400 tabular-nums pr-1 ${
                                isEditMode ? 'hidden' : 'group-hover/part:hidden'
                              }`}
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
                                  className="p-1 rounded text-stone-400 hover:text-amber-800 dark:hover:text-amber-300 hover:bg-white dark:hover:bg-stone-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600"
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
                                  className="p-1 rounded text-stone-400 hover:text-red-700 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600"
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

        {/* Sidebar Footer: Library & Importer CTA */}
        <div className="p-3 border-t border-stone-200 dark:border-stone-800 bg-white/60 dark:bg-stone-900/60 flex items-center justify-between gap-2">
          <button
            onClick={onOpenLibrary}
            className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-stone-700 dark:text-stone-300 hover:text-stone-900 dark:hover:text-stone-100 hover:bg-stone-100 dark:hover:bg-stone-800 rounded-lg transition-colors border border-stone-200 dark:border-stone-800 whitespace-nowrap shrink-0"
          >
            <BookOpen className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400" />
            <span>Library</span>
          </button>
          <button
            onClick={onOpenImporter}
            className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-stone-900 dark:text-stone-100 bg-amber-100 dark:bg-amber-950/70 hover:bg-amber-200 dark:hover:bg-amber-900 rounded-lg transition-colors border border-amber-300 dark:border-amber-800 whitespace-nowrap shrink-0"
          >
            <UploadCloud className="w-3.5 h-3.5 text-amber-800 dark:text-amber-300" />
            <span>Import</span>
          </button>
        </div>
      </aside>
    </>
  );
};
