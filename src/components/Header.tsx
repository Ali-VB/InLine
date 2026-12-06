import React from 'react';
import { BookOpen, Layers, Moon, Sun, ChevronLeft, ChevronRight, Menu, Plus } from 'lucide-react';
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
    <header className="sticky top-0 z-40 flex items-center justify-between gap-4 sm:gap-8 px-4 sm:px-6 h-14 border-b border-[#E3DFD7] bg-[#F9F8F6]/95 backdrop-blur-md dark:border-[#2C2A26] dark:bg-[#111110]/95 transition-colors">
      {/* Zone 1: Brand Emblem & Index Toggle */}
      <div className="flex items-center gap-3 sm:gap-4 shrink-0">
        <button
          type="button"
          onClick={onOpenLibrary}
          aria-label="Open library and switch book"
          className="flex items-center gap-2.5 text-left transition-opacity hover:opacity-80 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A5F] dark:focus-visible:ring-[#7FA8D6]"
          title="Library & Books"
        >
          <div className="w-7 h-7 rounded bg-[#171717] text-[#F9F8F6] dark:bg-[#EDEAE2] dark:text-[#111110] flex items-center justify-center shrink-0">
            <svg
              className="w-4 h-4"
              viewBox="0 0 28 24"
              fill="currentColor"
              aria-hidden="true"
            >
              <rect x="13.1" y="2" width="1.8" height="20" />
              <rect x="2.5" y="4.5" width="8.3" height="2.4" />
              <rect x="4.8" y="10.8" width="6" height="2.4" />
              <rect x="2.5" y="17.1" width="8.3" height="2.4" />
              <rect x="17.2" y="4.5" width="8.3" height="2.4" />
              <rect x="17.2" y="10.8" width="8.3" height="2.4" />
              <rect x="17.2" y="17.1" width="5.5" height="2.4" />
            </svg>
          </div>
          <div className="flex items-baseline gap-2">
            <span
              translate="no"
              className="text-base font-serif font-semibold tracking-tight text-[#171717] dark:text-[#EDEAE2] whitespace-nowrap"
            >
              InLine
            </span>
          </div>
        </button>

        {onToggleSidebar && (
          <>
            <span className="h-4 w-px bg-[#E3DFD7] dark:bg-[#2C2A26] hidden sm:block" aria-hidden="true" />
            <button
              type="button"
              onClick={onToggleSidebar}
              aria-expanded={isSidebarOpen}
              aria-label={isSidebarOpen ? 'Hide table of contents' : 'Show table of contents'}
              title="Toggle Table of Contents (B)"
              className={`inline-flex items-center gap-1.5 px-2 py-1 rounded text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A5F] dark:focus-visible:ring-[#7FA8D6] ${
                isSidebarOpen
                  ? 'text-[#1E3A5F] dark:text-[#7FA8D6] bg-[#EAE6DF]/70 dark:bg-[#22201D]'
                  : 'text-[#5C5852] dark:text-[#9E998E] hover:text-[#171717] dark:hover:text-[#EDEAE2]'
              }`}
            >
              <Menu className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">Contents</span>
            </button>
          </>
        )}
      </div>

      {/* Zone 2: Editorial Reading Navigation */}
      <nav
        aria-label="Reading navigation"
        className="flex items-center gap-4 sm:gap-6 text-xs font-medium text-[#5C5852] dark:text-[#9E998E] min-w-0"
      >
        <button
          type="button"
          onClick={onOpenLibrary}
          className="hidden md:inline-flex items-center gap-2 py-1 text-xs hover:text-[#171717] dark:hover:text-[#EDEAE2] transition-colors whitespace-nowrap min-w-0 border-b border-transparent hover:border-[#C9C3B8] dark:hover:border-[#4A463F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A5F] dark:focus-visible:ring-[#7FA8D6] rounded-xs"
          title="Switch book or view library"
        >
          <BookOpen className="w-3.5 h-3.5 text-[#1E3A5F] dark:text-[#7FA8D6] shrink-0" aria-hidden="true" />
          <span className="font-semibold text-[#171717] dark:text-[#EDEAE2] shrink-0">
            {currentBook.authorEn}
          </span>
          <span className="text-[#B8B2A6] dark:text-[#4A463F]" aria-hidden="true">/</span>
          <span className="font-serif italic text-sm text-[#5C5852] dark:text-[#A8A39A] truncate max-w-[200px]">
            {currentBook.titleEn}
          </span>
        </button>

        {/* Minimal Part Paginator */}
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage <= 1}
            aria-label="Previous part"
            title="Previous Part"
            className="p-1.5 rounded text-[#5C5852] dark:text-[#9E998E] hover:text-[#171717] dark:hover:text-[#EDEAE2] hover:bg-[#EAE6DF]/60 dark:hover:bg-[#22201D] disabled:opacity-25 disabled:cursor-not-allowed transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A5F] dark:focus-visible:ring-[#7FA8D6]"
          >
            <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
          <span className="px-1.5 text-xs font-mono text-[#171717] dark:text-[#EDEAE2] tabular-nums whitespace-nowrap">
            {currentPage} / {totalPages}
          </span>
          <button
            type="button"
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage >= totalPages}
            aria-label="Next part"
            title="Next Part"
            className="p-1.5 rounded text-[#5C5852] dark:text-[#9E998E] hover:text-[#171717] dark:hover:text-[#EDEAE2] hover:bg-[#EAE6DF]/60 dark:hover:bg-[#22201D] disabled:opacity-25 disabled:cursor-not-allowed transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A5F] dark:focus-visible:ring-[#7FA8D6]"
          >
            <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>

        {/* Import Link */}
        <button
          type="button"
          onClick={onOpenImporter}
          className="hidden lg:inline-flex items-center gap-1 text-xs text-[#5C5852] dark:text-[#9E998E] hover:text-[#171717] dark:hover:text-[#EDEAE2] border-b border-transparent hover:border-[#C9C3B8] dark:hover:border-[#4A463F] py-0.5 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A5F] dark:focus-visible:ring-[#7FA8D6] rounded-xs"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Import Text</span>
        </button>
      </nav>

      {/* Zone 3: Theme Toggle & Primary Study Deck Action */}
      <div className="flex items-center gap-3 shrink-0">
        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={isDarkMode ? 'Switch to light theme' : 'Switch to dark theme'}
          title={isDarkMode ? 'Light paper mode' : 'Dark study mode'}
          className="p-2 rounded text-[#5C5852] dark:text-[#9E998E] hover:text-[#171717] dark:hover:text-[#EDEAE2] hover:bg-[#EAE6DF]/60 dark:hover:bg-[#22201D] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A5F] dark:focus-visible:ring-[#7FA8D6]"
        >
          {isDarkMode ? (
            <Sun className="w-4 h-4" aria-hidden="true" />
          ) : (
            <Moon className="w-4 h-4" aria-hidden="true" />
          )}
        </button>

        <button
          type="button"
          onClick={onOpenStudyDeck}
          className="inline-flex items-center gap-2 px-3.5 py-1.5 text-xs font-medium text-[#F9F8F6] bg-[#1E3A5F] hover:bg-[#162D4A] dark:bg-[#EDEAE2] dark:text-[#111110] dark:hover:bg-white rounded transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A5F] dark:focus-visible:ring-[#7FA8D6]"
        >
          <Layers className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Study Cards</span>
          {studyCardCount > 0 && (
            <span className="font-mono text-[11px] opacity-80 tabular-nums">
              ({studyCardCount})
            </span>
          )}
        </button>
      </div>
    </header>
  );
};
