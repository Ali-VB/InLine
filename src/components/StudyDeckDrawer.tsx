import React, { useEffect, useState } from 'react';
import {
  X,
  Layers,
  Search,
  Download,
  Printer,
  Copy,
  Trash2,
  FileText,
  RotateCw,
  Check,
} from 'lucide-react';
import { StudyCard, CardType } from '../types';

interface StudyDeckDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cards: StudyCard[];
  onDeleteCard: (id: string) => void;
  onClearAll: () => void;
  onImportCards: (cards: StudyCard[]) => void;
}

export const StudyDeckDrawer: React.FC<StudyDeckDrawerProps> = ({
  isOpen,
  onClose,
  cards,
  onDeleteCard,
  onClearAll,
}) => {
  const [filterType, setFilterType] = useState<CardType | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [flashcardMode, setFlashcardMode] = useState(false);
  const [currentFlashcardIndex, setCurrentFlashcardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [copiedMd, setCopiedMd] = useState(false);
  const [confirmClearAll, setConfirmClearAll] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setConfirmClearAll(false);
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const filteredCards = cards.filter((c) => {
    const matchesType = filterType === 'all' || c.type === filterType;
    const matchesSearch =
      c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.englishQuote.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.persianQuote.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.commentary.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesType && matchesSearch;
  });

  // Markdown Generator for Obsidian / Logseq
  const generateMarkdownExport = () => {
    let md = `# Philosophical Study Notes & Annotations\n`;
    md += `Exported on: ${new Date().toISOString().split('T')[0]}\n`;
    md += `Total Cards: ${cards.length}\n\n`;
    md += `---\n\n`;

    cards.forEach((card, idx) => {
      md += `## ${idx + 1}. ${card.title}\n`;
      md += `> [!NOTE] Metadata\n`;
      md += `> - **Type**: #${card.type}\n`;
      md += `> - **Work**: ${card.author} — *${card.bookTitle}*\n`;
      md += `> - **Location**: Chapter: ${card.chapterTitle} (Page ${card.pageNumber})\n`;
      md += `> - **Tags**: ${card.tags.map((t) => `#${t}`).join(' ')}\n\n`;

      if (card.englishQuote) {
        md += `### Source Excerpt (English)\n`;
        md += `> ${card.englishQuote.replace(/\n/g, '\n> ')}\n\n`;
      }

      if (card.persianQuote) {
        md += `### Persian Parallel Translation (فارسی)\n`;
        md += `> ${card.persianQuote.replace(/\n/g, '\n> ')}\n\n`;
      }

      if (card.commentary) {
        md += `### Commentary & Philosophical Analysis\n`;
        md += `${card.commentary}\n\n`;
      }

      md += `---\n\n`;
    });

    return md;
  };

  const handleDownloadMarkdown = () => {
    const md = generateMarkdownExport();
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `philosophy_study_notes_${new Date().toISOString().split('T')[0]}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopyMarkdown = () => {
    const md = generateMarkdownExport();
    navigator.clipboard.writeText(md);
    setCopiedMd(true);
    setTimeout(() => setCopiedMd(false), 2000);
  };

  const handleDownloadJson = () => {
    const jsonStr = JSON.stringify(cards, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `falsafa_study_deck_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handlePrintCards = () => {
    window.print();
  };

  const currentFlashcard = filteredCards[currentFlashcardIndex];

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-stone-950/40 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="study-deck-title"
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-xl h-full flex flex-col bg-[#FBF9F5] dark:bg-[#0F172A] border-l border-stone-200 dark:border-stone-800 shadow-2xl overscroll-contain"
      >
        {/* Drawer Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-stone-200 dark:border-stone-800 bg-white/60 dark:bg-stone-900/60">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-stone-900 text-amber-100 dark:bg-stone-100 dark:text-stone-900">
              <Layers className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h2
                id="study-deck-title"
                className="text-base font-serif font-bold text-stone-900 dark:text-stone-100"
              >
                Philosophical Study Deck
              </h2>
              <p className="text-xs text-stone-500 font-mono tabular-nums">
                {cards.length} Annotated Cards Ready for Export
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close study deck"
            className="p-1.5 rounded-lg text-stone-500 hover:text-stone-900 dark:hover:text-stone-100 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Toolbar & Actions */}
        <div className="px-6 py-3 border-b border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-900/30 space-y-3">
          {/* Export Buttons */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <button
                onClick={handleDownloadMarkdown}
                title="Download Obsidian / Logseq Markdown"
                className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-md border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-800 dark:text-stone-200 transition-colors"
              >
                <Download className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400" />
                <span>Export .MD</span>
              </button>
              <button
                onClick={handleCopyMarkdown}
                title="Copy Markdown to Clipboard"
                className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-700 dark:text-stone-300 transition-colors"
              >
                {copiedMd ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedMd ? 'Copied' : 'Copy'}</span>
              </button>
              <button
                onClick={handlePrintCards}
                title="Print 3x5 Flashcards"
                className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-700 dark:text-stone-300 transition-colors"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print</span>
              </button>
              <button
                onClick={handleDownloadJson}
                title="Download JSON deck"
                className="text-stone-500 hover:text-stone-900 dark:hover:text-stone-100 p-1.5 text-xs"
              >
                JSON
              </button>
            </div>

            {/* Flashcard Mode Toggle */}
            <button
              onClick={() => {
                setFlashcardMode(!flashcardMode);
                setIsFlipped(false);
                setCurrentFlashcardIndex(0);
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                flashcardMode
                  ? 'bg-amber-800 text-white dark:bg-amber-600'
                  : 'bg-stone-200 dark:bg-stone-800 text-stone-800 dark:text-stone-200 hover:bg-stone-300'
              }`}
            >
              <RotateCw className="w-3.5 h-3.5" />
              <span>{flashcardMode ? 'Exit Review' : 'Flashcards'}</span>
            </button>
          </div>

          {!flashcardMode && (
            <>
              {/* Search Bar */}
              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-stone-400 pointer-events-none" aria-hidden="true" />
                <input
                  type="search"
                  name="study-cards-search"
                  autoComplete="off"
                  aria-label="Search study cards"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search cards, quotes, or tags…"
                  className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-600"
                />
              </div>

              {/* Category Segmented Tabs */}
              <div className="flex items-center gap-1 p-1 bg-stone-100 dark:bg-stone-900/60 rounded-lg text-xs overflow-x-auto">
                {[
                  { id: 'all', label: 'All' },
                  { id: 'argument', label: 'Arguments' },
                  { id: 'vocabulary', label: 'Vocabulary' },
                  { id: 'critique', label: 'Critiques' },
                  { id: 'question', label: 'Questions' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setFilterType(tab.id as any)}
                    className={`px-2.5 py-1 rounded-md font-medium transition-colors whitespace-nowrap ${
                      filterType === tab.id
                        ? 'bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100 shadow-xs'
                        : 'text-stone-600 dark:text-stone-400 hover:text-stone-900'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Drawer Content */}
        <div className="flex-1 overflow-y-auto p-6 overscroll-contain">
          {flashcardMode ? (
            /* Flashcard Practice Mode */
            filteredCards.length === 0 ? (
              <div className="text-center py-16 text-stone-400 text-xs">
                No cards match this filter to review.
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full space-y-6">
                <div className="text-xs font-mono text-stone-400 tabular-nums">
                  Card {currentFlashcardIndex + 1} of {filteredCards.length}
                </div>

                {/* Flip Card Container */}
                <button
                  type="button"
                  onClick={() => setIsFlipped(!isFlipped)}
                  aria-label={isFlipped ? 'Show card front' : 'Flip card to show analysis'}
                  className="w-full h-80 rounded-2xl border-2 border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-6 flex flex-col justify-between shadow-sm cursor-pointer hover:border-amber-600 transition-colors text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600"
                >
                  <div className="w-full flex items-center justify-between text-xs text-stone-400">
                    <span className="uppercase tracking-wider font-mono">
                      {currentFlashcard.type} · {currentFlashcard.author}
                    </span>
                    <span className="text-[11px] text-amber-600">Click to flip</span>
                  </div>

                  <div className="w-full text-center my-auto space-y-3">
                    {!isFlipped ? (
                      <div>
                        <h3 className="font-serif font-bold text-lg text-stone-900 dark:text-stone-100">
                          {currentFlashcard.title}
                        </h3>
                        {currentFlashcard.englishQuote && (
                          <p className="font-serif italic text-xs text-stone-600 dark:text-stone-400 line-clamp-4 mt-3">
                            “{currentFlashcard.englishQuote}”
                          </p>
                        )}
                      </div>
                    ) : (
                      <div className="space-y-3 overflow-y-auto max-h-56 overscroll-contain">
                        {currentFlashcard.persianQuote && (
                          <p dir="rtl" className="font-persian text-xs text-amber-900 dark:text-amber-300 leading-relaxed text-right">
                            {currentFlashcard.persianQuote}
                          </p>
                        )}
                        <p className="text-xs text-stone-700 dark:text-stone-300 whitespace-pre-line leading-relaxed text-left font-serif">
                          {currentFlashcard.commentary}
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="w-full flex items-center justify-between text-[11px] text-stone-400 font-mono tabular-nums">
                    <span>Part {currentFlashcard.pageNumber}</span>
                    <span>{isFlipped ? 'Answer / Analysis' : 'Front / Prompt'}</span>
                  </div>
                </button>

                {/* Controls */}
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => {
                      setIsFlipped(false);
                      setCurrentFlashcardIndex((prev) => Math.max(0, prev - 1));
                    }}
                    disabled={currentFlashcardIndex === 0}
                    className="px-4 py-2 text-xs font-semibold rounded-lg border border-stone-200 dark:border-stone-800 hover:bg-stone-100 disabled:opacity-30"
                  >
                    Previous
                  </button>
                  <button
                    onClick={() => setIsFlipped(!isFlipped)}
                    className="px-4 py-2 text-xs font-semibold rounded-lg bg-amber-100 dark:bg-amber-950 text-amber-900 dark:text-amber-200"
                  >
                    Flip Card
                  </button>
                  <button
                    onClick={() => {
                      setIsFlipped(false);
                      setCurrentFlashcardIndex((prev) =>
                        Math.min(filteredCards.length - 1, prev + 1)
                      );
                    }}
                    disabled={currentFlashcardIndex === filteredCards.length - 1}
                    className="px-4 py-2 text-xs font-semibold rounded-lg border border-stone-200 dark:border-stone-800 hover:bg-stone-100 disabled:opacity-30"
                  >
                    Next
                  </button>
                </div>
              </div>
            )
          ) : (
            /* Card List Mode */
            <div className="space-y-4">
              {filteredCards.length === 0 ? (
                <div className="text-center py-16 space-y-2">
                  <FileText className="w-8 h-8 text-stone-400 mx-auto" />
                  <p className="text-xs font-semibold text-stone-600 dark:text-stone-400">
                    No study cards yet
                  </p>
                  <p className="text-xs text-stone-400 max-w-xs mx-auto">
                    Click any sentence, paragraph, or term while reading to create notes and extract arguments.
                  </p>
                </div>
              ) : (
                filteredCards.map((card) => (
                  <div
                    key={card.id}
                    className="p-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 space-y-3 shadow-xs hover:border-amber-600 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-[10px] uppercase font-mono font-bold px-1.5 py-0.5 rounded bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300">
                            {card.type}
                          </span>
                          <span className="text-xs text-stone-400 font-mono">
                            {card.author} · p. {card.pageNumber}
                          </span>
                        </div>
                        <h3 className="font-serif font-bold text-sm text-stone-900 dark:text-stone-100">
                          {card.title}
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => onDeleteCard(card.id)}
                        aria-label={`Delete card ${card.title}`}
                        className="p-1 rounded text-stone-400 hover:text-red-600 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600"
                        title="Delete card"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>

                    {card.englishQuote && (
                      <p className="text-xs font-serif italic text-stone-600 dark:text-stone-400 line-clamp-3 bg-stone-50 dark:bg-stone-900/60 p-2.5 rounded-lg border border-stone-100 dark:border-stone-800">
                        “{card.englishQuote}”
                      </p>
                    )}

                    {card.persianQuote && (
                      <p dir="rtl" className="text-xs font-persian text-amber-900 dark:text-amber-300 line-clamp-2 text-right">
                        {card.persianQuote}
                      </p>
                    )}

                    {card.commentary && (
                      <p className="text-xs text-stone-700 dark:text-stone-300 whitespace-pre-line leading-relaxed font-serif pt-1">
                        {card.commentary}
                      </p>
                    )}

                    <div className="flex flex-wrap gap-1 pt-2 border-t border-stone-100 dark:border-stone-800">
                      {card.tags.map((t) => (
                        <span
                          key={t}
                          className="text-[10px] font-mono text-stone-400 dark:text-stone-500"
                        >
                          #{t}
                        </span>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {/* Drawer Footer */}
        {cards.length > 0 && !flashcardMode && (
          <div className="flex items-center justify-between gap-2 px-6 py-3 border-t border-stone-200 dark:border-stone-800 bg-white/60 dark:bg-stone-900/60">
            {confirmClearAll ? (
              <div className="flex items-center gap-2 text-xs">
                <span className="text-red-700 dark:text-red-300 font-medium">Delete all cards?</span>
                <button
                  type="button"
                  onClick={() => {
                    onClearAll();
                    setConfirmClearAll(false);
                  }}
                  className="px-2.5 py-1 rounded bg-red-700 text-white font-semibold hover:bg-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                >
                  Confirm
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClearAll(false)}
                  className="px-2 py-1 rounded text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClearAll(true)}
                className="text-xs text-stone-500 hover:text-red-600 transition-colors rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600"
              >
                Clear All Cards
              </button>
            )}
            <button
              type="button"
              onClick={handleDownloadMarkdown}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Export All to Obsidian</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
