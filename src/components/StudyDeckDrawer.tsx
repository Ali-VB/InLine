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
    a.download = `inline_study_deck_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handlePrintCards = () => {
    window.print();
  };

  const currentFlashcard = filteredCards[currentFlashcardIndex];

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/35 backdrop-blur-[1px]"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="study-deck-title"
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-xl h-full flex flex-col bg-[#F9F8F6] dark:bg-[#141311] border-l border-[#D4CFC5] dark:border-[#2C2A26] shadow-2xl overscroll-contain"
      >
        {/* Drawer Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E3DFD7] dark:border-[#2C2A26] bg-[#F3F1EC] dark:bg-[#181715]">
          <div className="flex items-center gap-3">
            <Layers className="w-5 h-5 text-[#1E3A5F] dark:text-[#7FA8D6] shrink-0" aria-hidden="true" />
            <div>
              <h2
                id="study-deck-title"
                className="text-base font-serif font-semibold text-[#171717] dark:text-[#EDEAE2]"
              >
                Philosophical Study Deck
              </h2>
              <p className="text-xs text-[#5C5852] dark:text-[#9E998E] font-mono tabular-nums">
                {cards.length} annotated {cards.length === 1 ? 'card' : 'cards'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close study deck"
            className="p-1.5 rounded text-[#5C5852] dark:text-[#9E998E] hover:text-[#171717] dark:hover:text-[#EDEAE2] hover:bg-[#E3DFD7]/50 dark:hover:bg-[#2C2A26] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A5F]"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Toolbar & Actions */}
        <div className="px-6 py-3 border-b border-[#E3DFD7] dark:border-[#2C2A26] bg-[#F9F8F6] dark:bg-[#141311] space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleDownloadMarkdown}
                title="Download Obsidian / Logseq Markdown"
                className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded border border-[#D4CFC5] dark:border-[#2C2A26] bg-white dark:bg-[#1A1917] hover:bg-[#F3F1EC] dark:hover:bg-[#2C2A26] text-[#171717] dark:text-[#EDEAE2] transition-colors"
              >
                <Download className="w-3.5 h-3.5 text-[#1E3A5F] dark:text-[#7FA8D6]" aria-hidden="true" />
                <span>Export .MD</span>
              </button>
              <button
                type="button"
                onClick={handleCopyMarkdown}
                title="Copy Markdown to Clipboard"
                className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded border border-[#D4CFC5] dark:border-[#2C2A26] bg-white dark:bg-[#1A1917] hover:bg-[#F3F1EC] dark:hover:bg-[#2C2A26] text-[#5C5852] dark:text-[#C5C0B6] transition-colors"
              >
                {copiedMd ? <Check className="w-3.5 h-3.5 text-[#1F5E3B] dark:text-[#6FCF97]" aria-hidden="true" /> : <Copy className="w-3.5 h-3.5" aria-hidden="true" />}
                <span>{copiedMd ? 'Copied' : 'Copy'}</span>
              </button>
              <button
                type="button"
                onClick={handlePrintCards}
                title="Print Flashcards"
                className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded border border-[#D4CFC5] dark:border-[#2C2A26] bg-white dark:bg-[#1A1917] hover:bg-[#F3F1EC] dark:hover:bg-[#2C2A26] text-[#5C5852] dark:text-[#C5C0B6] transition-colors"
              >
                <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Print</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadJson}
                title="Download JSON deck"
                className="text-[#78736A] dark:text-[#9E998E] hover:text-[#171717] dark:hover:text-[#EDEAE2] px-2 py-1.5 text-xs font-mono"
              >
                JSON
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                setFlashcardMode(!flashcardMode);
                setIsFlipped(false);
                setCurrentFlashcardIndex(0);
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded transition-colors ${
                flashcardMode
                  ? 'bg-[#1E3A5F] text-white dark:bg-[#7FA8D6] dark:text-[#111110]'
                  : 'border border-[#D4CFC5] dark:border-[#2C2A26] bg-white dark:bg-[#1A1917] text-[#171717] dark:text-[#EDEAE2] hover:bg-[#F3F1EC] dark:hover:bg-[#2C2A26]'
              }`}
            >
              <RotateCw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{flashcardMode ? 'Exit Review' : 'Flashcards'}</span>
            </button>
          </div>

          {!flashcardMode && (
            <>
              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-[#78736A] pointer-events-none" aria-hidden="true" />
                <input
                  type="search"
                  name="study-cards-search"
                  autoComplete="off"
                  aria-label="Search study cards"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search cards, quotes, or tags…"
                  className="w-full pl-9 pr-3 py-1.5 text-xs rounded-md border border-[#D4CFC5] dark:border-[#2C2A26] bg-white dark:bg-[#1A1917] text-[#171717] dark:text-[#EDEAE2] placeholder:text-[#78736A] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A5F]"
                />
              </div>

              <div className="flex items-center gap-1 border-b border-[#E3DFD7] dark:border-[#2C2A26] -mb-3 pb-0 text-xs overflow-x-auto">
                {[
                  { id: 'all', label: 'All' },
                  { id: 'argument', label: 'Arguments' },
                  { id: 'vocabulary', label: 'Vocabulary' },
                  { id: 'critique', label: 'Critiques' },
                  { id: 'question', label: 'Questions' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFilterType(tab.id as any)}
                    className={`px-2.5 py-1.5 border-b-2 -mb-[1px] font-medium transition-colors whitespace-nowrap ${
                      filterType === tab.id
                        ? 'border-[#1E3A5F] text-[#1E3A5F] dark:border-[#7FA8D6] dark:text-[#7FA8D6]'
                        : 'border-transparent text-[#5C5852] dark:text-[#9E998E] hover:text-[#171717] dark:hover:text-[#EDEAE2]'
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
            filteredCards.length === 0 ? (
              <div className="text-center py-16 text-[#78736A] text-xs">
                No cards match this filter to review.
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full space-y-6">
                <div className="text-xs font-mono text-[#78736A] dark:text-[#9E998E] tabular-nums">
                  Card {currentFlashcardIndex + 1} of {filteredCards.length}
                </div>

                <button
                  type="button"
                  onClick={() => setIsFlipped(!isFlipped)}
                  aria-label={isFlipped ? 'Show card front' : 'Flip card to show analysis'}
                  className="w-full h-80 rounded-lg border border-[#D4CFC5] dark:border-[#2C2A26] bg-white dark:bg-[#1A1917] p-6 flex flex-col justify-between cursor-pointer hover:border-[#1E3A5F] dark:hover:border-[#7FA8D6] transition-colors text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A5F]"
                >
                  <div className="w-full flex items-center justify-between text-xs text-[#78736A] dark:text-[#9E998E]">
                    <span className="uppercase tracking-wider font-mono">
                      {currentFlashcard.type} · {currentFlashcard.author}
                    </span>
                    <span className="text-[11px] text-[#1E3A5F] dark:text-[#7FA8D6]">Click to flip</span>
                  </div>

                  <div className="w-full text-center my-auto space-y-3">
                    {!isFlipped ? (
                      <div>
                        <h3 className="font-serif font-semibold text-lg text-[#171717] dark:text-[#EDEAE2]">
                          {currentFlashcard.title}
                        </h3>
                        {currentFlashcard.englishQuote && (
                          <p className="font-serif italic text-xs text-[#5C5852] dark:text-[#C5C0B6] line-clamp-4 mt-3">
                            “{currentFlashcard.englishQuote}”
                          </p>
                        )}
                      </div>
                    ) : (
                      <div className="space-y-3 overflow-y-auto max-h-56 overscroll-contain">
                        {currentFlashcard.persianQuote && (
                          <p dir="rtl" className="font-persian text-xs text-[#1E3A5F] dark:text-[#7FA8D6] leading-relaxed text-right">
                            {currentFlashcard.persianQuote}
                          </p>
                        )}
                        <p className="text-xs text-[#3F3C37] dark:text-[#C5C0B6] whitespace-pre-line leading-relaxed text-left font-serif">
                          {currentFlashcard.commentary}
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="w-full flex items-center justify-between text-[11px] text-[#78736A] dark:text-[#9E998E] font-mono tabular-nums">
                    <span>Part {currentFlashcard.pageNumber}</span>
                    <span>{isFlipped ? 'Answer / Analysis' : 'Front / Prompt'}</span>
                  </div>
                </button>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setIsFlipped(false);
                      setCurrentFlashcardIndex((prev) => Math.max(0, prev - 1));
                    }}
                    disabled={currentFlashcardIndex === 0}
                    className="px-4 py-2 text-xs font-medium rounded-md border border-[#D4CFC5] dark:border-[#2C2A26] bg-white dark:bg-[#1A1917] hover:bg-[#F3F1EC] dark:hover:bg-[#2C2A26] disabled:opacity-30"
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsFlipped(!isFlipped)}
                    className="px-4 py-2 text-xs font-medium rounded-md bg-[#1E3A5F] text-white dark:bg-[#7FA8D6] dark:text-[#111110]"
                  >
                    Flip Card
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsFlipped(false);
                      setCurrentFlashcardIndex((prev) =>
                        Math.min(filteredCards.length - 1, prev + 1)
                      );
                    }}
                    disabled={currentFlashcardIndex === filteredCards.length - 1}
                    className="px-4 py-2 text-xs font-medium rounded-md border border-[#D4CFC5] dark:border-[#2C2A26] bg-white dark:bg-[#1A1917] hover:bg-[#F3F1EC] dark:hover:bg-[#2C2A26] disabled:opacity-30"
                  >
                    Next
                  </button>
                </div>
              </div>
            )
          ) : (
            <div className="divide-y divide-[#E3DFD7] dark:divide-[#2C2A26] rounded-md border border-[#E3DFD7] dark:border-[#2C2A26] bg-white dark:bg-[#1A1917]">
              {filteredCards.length === 0 ? (
                <div className="text-center py-16 px-6 space-y-2">
                  <FileText className="w-7 h-7 text-[#78736A] mx-auto" aria-hidden="true" />
                  <p className="text-xs font-semibold text-[#171717] dark:text-[#EDEAE2]">
                    No study cards yet
                  </p>
                  <p className="text-xs text-[#5C5852] dark:text-[#9E998E] max-w-xs mx-auto">
                    Click any sentence, paragraph, or term while reading to create notes and extract arguments.
                  </p>
                </div>
              ) : (
                filteredCards.map((card) => (
                  <div key={card.id} className="p-4 space-y-2.5">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-[10px] uppercase font-mono font-semibold px-1.5 py-0.5 rounded bg-[#F3F1EC] dark:bg-[#24221E] text-[#5C5852] dark:text-[#C5C0B6]">
                            {card.type}
                          </span>
                          <span className="text-xs text-[#78736A] dark:text-[#9E998E] font-mono">
                            {card.author} · p. {card.pageNumber}
                          </span>
                        </div>
                        <h3 className="font-serif font-semibold text-sm text-[#171717] dark:text-[#EDEAE2]">
                          {card.title}
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => onDeleteCard(card.id)}
                        aria-label={`Delete card ${card.title}`}
                        className="p-1 rounded text-[#78736A] hover:text-[#8B2635] dark:hover:text-[#D48B8B] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B2635]"
                        title="Delete card"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>

                    {card.englishQuote && (
                      <p className="text-xs font-serif italic text-[#5C5852] dark:text-[#C5C0B6] line-clamp-3 pl-3 border-l-2 border-[#D4CFC5] dark:border-[#3A3732]">
                        “{card.englishQuote}”
                      </p>
                    )}

                    {card.persianQuote && (
                      <p dir="rtl" className="text-xs font-persian text-[#1E3A5F] dark:text-[#7FA8D6] line-clamp-2 text-right">
                        {card.persianQuote}
                      </p>
                    )}

                    {card.commentary && (
                      <p className="text-xs text-[#3F3C37] dark:text-[#C5C0B6] whitespace-pre-line leading-relaxed font-serif pt-1">
                        {card.commentary}
                      </p>
                    )}

                    <div className="flex flex-wrap gap-1.5 pt-1.5">
                      {card.tags.map((t) => (
                        <span
                          key={t}
                          className="text-[10px] font-mono text-[#78736A] dark:text-[#9E998E]"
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
          <div className="flex items-center justify-between gap-2 px-6 py-3 border-t border-[#E3DFD7] dark:border-[#2C2A26] bg-[#F3F1EC] dark:bg-[#181715]">
            {confirmClearAll ? (
              <div className="flex items-center gap-2 text-xs">
                <span className="text-[#8B2635] dark:text-[#D48B8B] font-medium">Delete all cards?</span>
                <button
                  type="button"
                  onClick={() => {
                    onClearAll();
                    setConfirmClearAll(false);
                  }}
                  className="px-2.5 py-1 rounded bg-[#8B2635] text-white font-medium hover:bg-[#731F2C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B2635]"
                >
                  Confirm
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClearAll(false)}
                  className="px-2 py-1 rounded text-[#5C5852] dark:text-[#C5C0B6] hover:bg-[#E3DFD7]/60 dark:hover:bg-[#2C2A26]"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClearAll(true)}
                className="text-xs text-[#78736A] hover:text-[#8B2635] dark:hover:text-[#D48B8B] transition-colors rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B2635]"
              >
                Clear All Cards
              </button>
            )}
            <button
              type="button"
              onClick={handleDownloadMarkdown}
              className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-md bg-[#1E3A5F] text-white hover:bg-[#162C49] dark:bg-[#7FA8D6] dark:text-[#111110] dark:hover:bg-[#93B8E0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A5F]"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Export All to Markdown</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
