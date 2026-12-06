import React from 'react';
import { BookOpen, Layers, Moon, Sun, ChevronLeft, ChevronRight, Menu, PlusCircle } from 'lucide-react';
import { Book, Chapter } from '../types';

interface HeaderProps {
  currentBook: Book;
  currentChapter: Chapter;
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  onOpenLibrary: () => void;
  onOpenStudyDeck: () => void;
  onOpenImporter: () => void;
  studyCardCount: number;
  isDarkMode: boolean;
  onToggleTheme: () => void;
  isSidebarOpen?: boolean;
  onToggleSidebar?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentBook,
  currentPage,
  totalPages,
  onPageChange,
  onOpenLibrary,
  onOpenStudyDeck,
  onOpenImporter,
  studyCardCount,
  isDarkMode,
  onToggleTheme,
  isSidebarOpen,
  onToggleSidebar,
}) => {
  return (
    <header className="sticky top-0 z-40 flex items-center justify-between gap-4 px-4 sm:px-6 h-14 border-b border-stone-200 bg-[#FBF9F5]/95 backdrop-blur-md dark:border-stone-800 dark:bg-[#0F172A]/95 transition-colors">
      {/* Zone 1: Brand Logo (Left) & Sidebar Toggle */}
      <div className="flex items-center gap-3 sm:gap-3.5 shrink-0">
        <button
          type="button"
          onClick={onOpenLibrary}
          aria-label="Open library and switch book"
          className="flex items-center gap-2.5 text-left transition-opacity hover:opacity-85 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600"
          title="Library & Books"
        >
          <div className="w-8 h-8 rounded-lg bg-[#1B1E23] text-[#EEF0F2] dark:bg-stone-100 dark:text-[#1B1E23] flex items-center justify-center shrink-0">
            <svg
              className="w-5 h-5"
              viewBox="0 0 28 24"
              fill="currentColor"
              aria-hidden="true"
            >
              {/* Center vertical parallel-pane divider */}
              <rect x="13.1" y="2" width="1.8" height="20" />
              {/* Left (RTL) bars */}
              <rect x="2.5" y="4.5" width="8.3" height="2.4" />
              <rect x="4.8" y="10.8" width="6" height="2.4" />
              <rect x="2.5" y="17.1" width="8.3" height="2.4" />
              {/* Right (LTR) bars */}
              <rect x="17.2" y="4.5" width="8.3" height="2.4" />
              <rect x="17.2" y="10.8" width="8.3" height="2.4" />
              <rect x="17.2" y="17.1" width="5.5" height="2.4" />
            </svg>
          </div>
          <div className="flex flex-col">
            <span
              translate="no"
              className="text-sm font-sans font-semibold tracking-tight text-stone-900 dark:text-stone-100 whitespace-nowrap leading-tight"
            >
              InLine
            </span>
            <span className="hidden sm:block text-[11px] text-stone-500 dark:text-stone-400 font-sans whitespace-nowrap leading-tight">
              read philosophy and more
            </span>
          </div>
        </button>

        {onToggleSidebar && (
          <>
            <span className="h-5 w-px bg-stone-200 dark:bg-stone-800 hidden sm:block" aria-hidden="true" />
            <button
              type="button"
              onClick={onToggleSidebar}
              aria-expanded={isSidebarOpen}
              aria-label={isSidebarOpen ? 'Hide table of contents' : 'Show table of contents'}
              title="Toggle Table of Contents (B)"
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 ${
                isSidebarOpen
                  ? 'border-amber-300 bg-amber-50/80 text-amber-900 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200'
                  : 'border-stone-200 dark:border-stone-800 text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800'
              }`}
            >
              <Menu className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">Contents</span>
            </button>
          </>
        )}
      </div>

      {/* Zone 2: Book Switcher, Part Paginator & Import */}
      <div className="flex items-center gap-3 sm:gap-5 text-sm font-medium text-stone-600 dark:text-stone-300 min-w-0">
        <button
          type="button"
          onClick={onOpenLibrary}
          className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg border border-stone-200 dark:border-stone-800 bg-white/70 dark:bg-stone-900/70 hover:bg-stone-100 dark:hover:bg-stone-800 text-xs transition-colors whitespace-nowrap min-w-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600"
          title="Switch book or view library"
        >
          <BookOpen className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400 shrink-0" aria-hidden="true" />
          <span className="font-semibold text-stone-900 dark:text-stone-100 shrink-0">
            {currentBook.authorEn}:
          </span>
          <span className="text-stone-600 dark:text-stone-400 truncate max-w-[190px]">
            {currentBook.titleEn}
          </span>
          <ChevronRight className="w-3 h-3 text-stone-400 shrink-0" aria-hidden="true" />
        </button>

        {/* Part Paginator */}
        <div className="flex items-center gap-1 bg-stone-100 dark:bg-stone-900/80 p-1 rounded-lg border border-stone-200 dark:border-stone-800 shrink-0">
          <button
            type="button"
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage <= 1}
            aria-label="Previous part"
            title="Previous Part"
            className="p-1 rounded hover:bg-white dark:hover:bg-stone-800 disabled:opacity-30 disabled:cursor-not-allowed transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600"
          >
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
          </button>
          <span className="px-2 text-xs font-mono font-medium text-stone-700 dark:text-stone-300 tabular-nums whitespace-nowrap">
            Part {currentPage} / {totalPages}
          </span>
          <button
            type="button"
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage >= totalPages}
            aria-label="Next part"
            title="Next Part"
            className="p-1 rounded hover:bg-white dark:hover:bg-stone-800 disabled:opacity-30 disabled:cursor-not-allowed transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600"
          >
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Quick Importer Action */}
        <button
          type="button"
          onClick={onOpenImporter}
          className="hidden lg:flex items-center gap-1.5 text-xs text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 transition-colors whitespace-nowrap px-2 py-1 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600"
        >
          <PlusCircle className="w-3.5 h-3.5 text-stone-500" aria-hidden="true" />
          <span>Import Text</span>
        </button>
      </div>

      {/* Zone 3: Theme Toggle & Study Cards */}
      <div className="flex items-center gap-2.5 shrink-0">
        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={isDarkMode ? 'Switch to light theme' : 'Switch to dark theme'}
          className="p-2 rounded-lg border border-stone-200 dark:border-stone-800 text-stone-600 dark:text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600"
        >
          {isDarkMode ? (
            <Sun className="w-4 h-4 text-amber-400" aria-hidden="true" />
          ) : (
            <Moon className="w-4 h-4 text-stone-700" aria-hidden="true" />
          )}
        </button>

        <button
          type="button"
          onClick={onOpenStudyDeck}
          className="flex items-center gap-2 px-3.5 py-1.5 text-xs font-semibold text-white bg-stone-900 dark:bg-stone-100 dark:text-stone-900 rounded-lg hover:bg-stone-800 dark:hover:bg-white transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600"
        >
          <Layers className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Study Cards</span>
          {studyCardCount > 0 && (
            <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-amber-600 text-white font-mono font-bold tabular-nums leading-none">
              {studyCardCount}
            </span>
          )}
        </button>
      </div>
    </header>
  );
};
