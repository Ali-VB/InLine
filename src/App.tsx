/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { PHILOSOPHY_BOOKS } from './data/philosophyBooks';
import {
  ConceptMatchCandidate,
  findGlossaryTerm,
  normalizeConceptKey,
} from './data/philosophicalGlossary';
import {
  Book,
  Chapter,
  Page,
  ParagraphPair,
  SentencePair,
  PhilosophicalTerm,
  ContextualLookupResult,
  StudyCard,
  ArgumentReconstruction,
} from './types';
import { Header } from './components/Header';
import { DualReader } from './components/DualReader';
import { TableOfContentsSidebar } from './components/TableOfContentsSidebar';
import { ArgumentModal } from './components/ArgumentModal';
import { SentenceAnalysisModal } from './components/SentenceAnalysisModal';
import { TermGlossaryModal } from './components/TermGlossaryModal';
import { CreateCardModal } from './components/CreateCardModal';
import { StudyDeckDrawer } from './components/StudyDeckDrawer';
import { BookSelectorModal } from './components/BookSelectorModal';
import { CustomTextImporter } from './components/CustomTextImporter';
import { loadCustomBooksFromDb, saveCustomBooksToDb } from './utils/bookStorage';
import {
  getCachedAudioBlob,
  getCachedLookup,
  getCachedParagraphTranslation,
  getCachedTerm,
  saveCachedAudioBlob,
  saveCachedLookup,
  saveCachedParagraphTranslation,
  saveCachedTerm,
} from './utils/cacheStorage';
import {
  mergeBookChapters,
  rechunkBookChapters,
  rechunkChapterWithTitle,
  splitChapterAtPage,
} from './utils/documentParsers';

const STORAGE_KEY_CARDS = 'falsafa_study_cards_v1';
const STORAGE_KEY_THEME = 'falsafa_theme_v1';
const STORAGE_KEY_VOICE = 'falsafa_voice_v1';
const STORAGE_KEY_HIDDEN_BOOKS = 'falsafa_hidden_starter_books_v1';
const STORAGE_KEY_QUALITY = 'falsafa_quality_mode_v1';

export type NarratorVoice = 'Charon' | 'Kore' | 'Zephyr' | 'Puck' | 'Fenrir';
export type QualityMode = 'fast' | 'scholarly';

function hashTextKey(text: string): string {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(36);
}

function getParagraphTranslationCacheKey(englishText: string): string {
  const trimmed = englishText.trim();
  return `tr_v1_${trimmed.length}_${hashTextKey(trimmed)}`;
}

export default function App() {
  // Theme state
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem(STORAGE_KEY_THEME);
    if (saved) return saved === 'dark';
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  useEffect(() => {
    document.documentElement.style.colorScheme = isDarkMode ? 'dark' : 'light';
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute('content', isDarkMode ? '#0F172A' : '#FBF9F5');
    }
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem(STORAGE_KEY_THEME, 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem(STORAGE_KEY_THEME, 'light');
    }
  }, [isDarkMode]);

  // Table of Contents Sidebar State (Open by default on wide screens)
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return window.innerWidth >= 1024;
    }
    return true;
  });

  // Books Library & Reading Session state
  const [hiddenStarterBookIds, setHiddenStarterBookIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_HIDDEN_BOOKS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed.filter((id) => typeof id === 'string');
      }
    } catch {
      // ignore invalid storage
    }
    return [];
  });

  const [books, setBooks] = useState<Book[]>(() => {
    const visibleStarters = PHILOSOPHY_BOOKS.filter((b) => {
      try {
        const saved = localStorage.getItem(STORAGE_KEY_HIDDEN_BOOKS);
        if (!saved) return true;
        const hidden = JSON.parse(saved);
        return !Array.isArray(hidden) || !hidden.includes(b.id);
      } catch {
        return true;
      }
    });
    return visibleStarters.length > 0 ? visibleStarters : [PHILOSOPHY_BOOKS[0]];
  });
  const [hasLoadedBooksDb, setHasLoadedBooksDb] = useState(false);

  const initialUrlParamsRef = useRef<{
    book: string | null;
    chapter: number;
    part: number;
  } | null>(null);
  if (initialUrlParamsRef.current === null && typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    const chRaw = Number.parseInt(params.get('chapter') || '1', 10);
    const ptRaw = Number.parseInt(params.get('part') || '1', 10);
    initialUrlParamsRef.current = {
      book: params.get('book'),
      chapter: Number.isFinite(chRaw) && chRaw > 0 ? chRaw - 1 : 0,
      part: Number.isFinite(ptRaw) && ptRaw > 0 ? ptRaw - 1 : 0,
    };
  }

  const [currentBookId, setCurrentBookId] = useState<string>(() => {
    const requestedBook = initialUrlParamsRef.current?.book;
    if (requestedBook && books.some((b) => b.id === requestedBook)) {
      return requestedBook;
    }
    return books[0].id;
  });
  const [currentChapterIndex, setCurrentChapterIndex] = useState<number>(() => {
    const requestedBook = initialUrlParamsRef.current?.book;
    const matched = requestedBook ? books.find((b) => b.id === requestedBook) : books[0];
    if (!matched) return 0;
    const chIdx = Math.min(
      Math.max(0, initialUrlParamsRef.current?.chapter ?? 0),
      Math.max(0, matched.chapters.length - 1)
    );
    return chIdx;
  });
  const [currentPageIndex, setCurrentPageIndex] = useState<number>(() => {
    const requestedBook = initialUrlParamsRef.current?.book;
    const matched = requestedBook ? books.find((b) => b.id === requestedBook) : books[0];
    if (!matched) return 0;
    const chIdx = Math.min(
      Math.max(0, initialUrlParamsRef.current?.chapter ?? 0),
      Math.max(0, matched.chapters.length - 1)
    );
    const ch = matched.chapters[chIdx];
    return Math.min(
      Math.max(0, initialUrlParamsRef.current?.part ?? 0),
      Math.max(0, (ch?.pages.length ?? 1) - 1)
    );
  });
  const [isTranslatingSection, setIsTranslatingSection] = useState<boolean>(false);
  const [translationError, setTranslationError] = useState<string | null>(null);
  const [qualityMode, setQualityMode] = useState<QualityMode>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_QUALITY);
      if (saved === 'fast' || saved === 'scholarly') return saved;
    } catch {
      // ignore storage read error
    }
    return 'scholarly';
  });
  const [bookChunkSizes, setBookChunkSizes] = useState<Record<string, number>>({});
  const [tocUndoStack, setTocUndoStack] = useState<
    Array<{
      bookId: string;
      titleEn: string;
      authorEn: string;
      chapters: Chapter[];
      chapterIndex: number;
      pageIndex: number;
    }>
  >([]);

  // Load persisted custom books from IndexedDB (supports full-length PDF/EPUB books beyond 5MB)
  useEffect(() => {
    let mounted = true;
    loadCustomBooksFromDb().then((customBooks) => {
      if (!mounted) return;
      const visibleStarters = PHILOSOPHY_BOOKS.filter(
        (b) => !hiddenStarterBookIds.includes(b.id)
      );
      const combined = [...customBooks, ...visibleStarters];
      const nextBooks = combined.length > 0 ? combined : [PHILOSOPHY_BOOKS[0]];
      setBooks(nextBooks);

      const requested = initialUrlParamsRef.current;
      if (requested?.book) {
        const matchedCustom = customBooks.find((b) => b.id === requested.book);
        if (matchedCustom) {
          const chIdx = Math.min(
            Math.max(0, requested.chapter),
            Math.max(0, matchedCustom.chapters.length - 1)
          );
          const ptIdx = Math.min(
            Math.max(0, requested.part),
            Math.max(0, (matchedCustom.chapters[chIdx]?.pages.length ?? 1) - 1)
          );
          setCurrentBookId(matchedCustom.id);
          setCurrentChapterIndex(chIdx);
          setCurrentPageIndex(ptIdx);
        }
      }
      setHasLoadedBooksDb(true);
    });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_HIDDEN_BOOKS, JSON.stringify(hiddenStarterBookIds));
    } catch {
      // ignore storage quota
    }
  }, [hiddenStarterBookIds]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_QUALITY, qualityMode);
    } catch {
      // ignore storage quota
    }
  }, [qualityMode]);

  // Sync custom books state to IndexedDB
  useEffect(() => {
    if (!hasLoadedBooksDb) return;
    const customOnly = books.filter(
      (b) => b.id.startsWith('imported-') || b.id.startsWith('custom-')
    );
    saveCustomBooksToDb(customOnly);
  }, [books, hasLoadedBooksDb]);

  const currentBook = books.find((b) => b.id === currentBookId) || books[0] || PHILOSOPHY_BOOKS[0];
  const currentChapter: Chapter = currentBook.chapters[currentChapterIndex] || currentBook.chapters[0];
  const currentPage: Page = currentChapter.pages[currentPageIndex] || currentChapter.pages[0];

  // Hydrate cached paragraph translations from IndexedDB for current section (works for starter & imported books)
  useEffect(() => {
    if (!hasLoadedBooksDb || !currentPage) return;
    const missing = currentPage.paragraphs.filter(
      (p) => !p.scholarlyFa || p.scholarlyFa.trim().length === 0
    );
    if (missing.length === 0) return;

    let cancelled = false;
    const targetBookId = currentBook.id;
    const targetChapterIdx = currentChapterIndex;
    const targetPageIdx = currentPageIndex;

    Promise.all(
      missing.map(async (p) => ({
        id: p.id,
        cached: await getCachedParagraphTranslation(getParagraphTranslationCacheKey(p.englishText)),
      }))
    ).then((results) => {
      if (cancelled) return;
      const hitMap = new Map(
        results.filter((r) => r.cached && r.cached.scholarlyFa).map((r) => [r.id, r.cached!])
      );
      if (hitMap.size === 0) return;

      setBooks((prevBooks) =>
        prevBooks.map((b) => {
          if (b.id !== targetBookId) return b;
          return {
            ...b,
            chapters: b.chapters.map((ch, cIdx) => {
              if (cIdx !== targetChapterIdx) return ch;
              return {
                ...ch,
                pages: ch.pages.map((page, pIdx) => {
                  if (pIdx !== targetPageIdx) return page;
                  return {
                    ...page,
                    paragraphs: page.paragraphs.map((p) => {
                      if (p.scholarlyFa && p.scholarlyFa.trim().length > 0) return p;
                      const cached = hitMap.get(p.id);
                      if (!cached) return p;
                      return {
                        ...p,
                        scholarlyFa: cached.scholarlyFa,
                        literalFa: cached.literalFa,
                        keyTerms: cached.keyTerms ?? p.keyTerms,
                        keyTermDetails: cached.keyTermDetails ?? p.keyTermDetails,
                        coreIdeaFa: cached.coreIdeaFa ?? p.coreIdeaFa,
                        sentences: p.sentences.map((s) => ({
                          ...s,
                          scholarlyFa: cached.scholarlyFa,
                          literalFa: cached.literalFa,
                        })),
                      };
                    }),
                  };
                }),
              };
            }),
          };
        })
      );
    });

    return () => {
      cancelled = true;
    };
  }, [hasLoadedBooksDb, currentBook.id, currentChapterIndex, currentPageIndex]);

  // Sync reading position to URL query parameters without reloading
  useEffect(() => {
    if (!hasLoadedBooksDb || typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    url.searchParams.set('book', currentBook.id);
    url.searchParams.set('chapter', String(currentChapterIndex + 1));
    url.searchParams.set('part', String(currentPageIndex + 1));
    window.history.replaceState({}, '', url.toString());
  }, [hasLoadedBooksDb, currentBook.id, currentChapterIndex, currentPageIndex]);

  // Study Cards state
  const [studyCards, setStudyCards] = useState<StudyCard[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY_CARDS);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error(e);
      }
    }
    return [
      {
        id: 'initial-card-1',
        type: 'argument',
        title: 'Space is an A Priori Intuition, Not an Empirical Concept',
        englishQuote:
          'Space is not an empirical concept which has been derived from outer experiences. For in order that certain sensations be referred to something outside me... the representation of space must already be their foundation.',
        persianQuote:
          'مکان مفهومی تجربی نیست که از تجارب بیرونی انتزاع شده باشد. چه، برای آنکه پاره‌ای از احساس‌ها به چیزی بیرون از من ارجاع داده شوند... بازنمود مکان باید از پیش بنیان و زمینه آنها باشد.',
        commentary:
          'Kant’s First Transcendental Argument for Space: We cannot derive the concept of space from outer experience because experiencing any object as outer and distinct already presupposes spatial relations.',
        tags: ['Kant', 'Space', 'Transcendental Aesthetic', 'A Priori'],
        bookTitle: 'Critique of Pure Reason',
        author: 'Immanuel Kant',
        chapterTitle: 'Transcendental Aesthetic: Section I & II',
        pageNumber: 2,
        createdAt: new Date().toISOString(),
      },
      {
        id: 'initial-card-2',
        type: 'vocabulary',
        title: 'Concept: A Priori (پیشینی)',
        englishQuote: 'a priori',
        persianQuote: 'پیشینی / مستقل از هرگونه تجربه حسی',
        commentary:
          'Characterized in Kant by strict universality and necessity (e.g. 7+5=12). Standard Persian translation by Dariush Ashouri and Karim Mojtahedi: «پیشینی». Distinct from innate ideas.',
        tags: ['Epistemology', 'Kant', 'Lexicon'],
        bookTitle: 'Critique of Pure Reason',
        author: 'Immanuel Kant',
        chapterTitle: 'Transcendental Aesthetic: Section I & II',
        pageNumber: 1,
        createdAt: new Date().toISOString(),
      },
    ];
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_CARDS, JSON.stringify(studyCards));
  }, [studyCards]);

  // Audio state & controller refs
  const [audioStatus, setAudioStatus] = useState<'idle' | 'loading' | 'playing' | 'paused'>('idle');
  const [activeAudioId, setActiveAudioId] = useState<string | null>(null);
  const [audioRate, setAudioRate] = useState<number>(1.0);
  const [audioError, setAudioError] = useState<string | null>(null);
  const [voiceName, setVoiceName] = useState<NarratorVoice>(() => {
    const saved = localStorage.getItem(STORAGE_KEY_VOICE);
    if (saved && ['Charon', 'Kore', 'Zephyr', 'Puck', 'Fenrir'].includes(saved)) {
      return saved as NarratorVoice;
    }
    return 'Charon';
  });

  const audioElementRef = useRef<HTMLAudioElement | null>(null);
  const audioAbortRef = useRef<AbortController | null>(null);
  const audioCacheRef = useRef<Map<string, string>>(new Map());
  const isPlayingAudio = audioStatus === 'playing';

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_VOICE, voiceName);
  }, [voiceName]);

  useEffect(() => {
    if (audioElementRef.current) {
      audioElementRef.current.playbackRate = audioRate;
    }
  }, [audioRate]);

  useEffect(() => {
    return () => {
      audioAbortRef.current?.abort();
      if (audioElementRef.current) {
        audioElementRef.current.pause();
        audioElementRef.current = null;
      }
      audioCacheRef.current.forEach((url) => URL.revokeObjectURL(url));
      audioCacheRef.current.clear();
    };
  }, []);

  // Active Modals state
  const [activeArgumentParagraph, setActiveArgumentParagraph] = useState<ParagraphPair | null>(null);
  const [activeSentence, setActiveSentence] = useState<SentencePair | null>(null);
  const [activeSentenceParagraphSentences, setActiveSentenceParagraphSentences] = useState<
    SentencePair[] | undefined
  >(undefined);
  const [activeTerm, setActiveTerm] = useState<PhilosophicalTerm | null>(null);
  const [activeTermContextNote, setActiveTermContextNote] = useState<string | undefined>(undefined);
  const [isLoadingTerm, setIsLoadingTerm] = useState<boolean>(false);
  const [termError, setTermError] = useState<string | null>(null);
  const [pendingTermRequest, setPendingTermRequest] = useState<{
    concept: ConceptMatchCandidate;
    sentenceContext?: string;
  } | null>(null);
  const termCacheRef = useRef<Map<string, PhilosophicalTerm>>(new Map());
  const termAbortRef = useRef<AbortController | null>(null);
  const [isCreateCardOpen, setIsCreateCardOpen] = useState(false);
  const [initialCardQuoteEn, setInitialCardQuoteEn] = useState('');
  const [initialCardQuoteFa, setInitialCardQuoteFa] = useState('');
  const [isStudyDeckOpen, setIsStudyDeckOpen] = useState(false);
  const [isLibraryOpen, setIsLibraryOpen] = useState(false);
  const [isImporterOpen, setIsImporterOpen] = useState(false);

  // Keyboard shortcuts: B toggles outline sidebar; Escape closes mobile drawer
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isInputFocused =
        !!target &&
        (['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) || target.isContentEditable);

      if ((e.key === 'b' || e.key === 'B') && !e.metaKey && !e.ctrlKey && !e.altKey && !isInputFocused) {
        setIsSidebarOpen((prev) => !prev);
        return;
      }

      const hasOpenModal =
        !!activeArgumentParagraph ||
        !!activeSentence ||
        !!activeTerm ||
        isCreateCardOpen ||
        isStudyDeckOpen ||
        isLibraryOpen ||
        isImporterOpen;

      if (e.key === 'Escape' && !hasOpenModal && isSidebarOpen && window.innerWidth < 1024) {
        setIsSidebarOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    activeArgumentParagraph,
    activeSentence,
    activeTerm,
    isCreateCardOpen,
    isStudyDeckOpen,
    isLibraryOpen,
    isImporterOpen,
    isSidebarOpen,
  ]);

  // Section Navigation Handlers
  const hasPrevSection = currentPageIndex > 0 || currentChapterIndex > 0;
  const hasNextSection =
    currentPageIndex < currentChapter.pages.length - 1 ||
    currentChapterIndex < currentBook.chapters.length - 1;

  const handlePrevSection = () => {
    setTranslationError(null);
    handleStopAudio();
    if (currentPageIndex > 0) {
      setCurrentPageIndex((prev) => prev - 1);
    } else if (currentChapterIndex > 0) {
      const prevChIdx = currentChapterIndex - 1;
      const prevCh = currentBook.chapters[prevChIdx];
      setCurrentChapterIndex(prevChIdx);
      setCurrentPageIndex(prevCh.pages.length - 1);
    }
  };

  const handleNextSection = () => {
    setTranslationError(null);
    handleStopAudio();
    if (currentPageIndex < currentChapter.pages.length - 1) {
      setCurrentPageIndex((prev) => prev + 1);
    } else if (currentChapterIndex < currentBook.chapters.length - 1) {
      setCurrentChapterIndex((prev) => prev + 1);
      setCurrentPageIndex(0);
    }
  };

  const handleSelectSection = (chapterIndex: number, pageIndex: number) => {
    setTranslationError(null);
    handleStopAudio();
    setCurrentChapterIndex(chapterIndex);
    setCurrentPageIndex(pageIndex);
  };

  // Toggle Read Status on a Section
  const handleToggleMarkSectionRead = (chapterIndex: number, pageIndex: number) => {
    setBooks((prevBooks) => {
      return prevBooks.map((b) => {
        if (b.id !== currentBook.id) return b;
        const newChapters = b.chapters.map((ch, cIdx) => {
          if (cIdx !== chapterIndex) return ch;
          const newPages = ch.pages.map((p, pIdx) => {
            if (pIdx !== pageIndex) return p;
            return { ...p, isRead: !p.isRead };
          });
          return { ...ch, pages: newPages };
        });
        return { ...b, chapters: newChapters };
      });
    });
  };

  // Lazy / On-Demand Section Translation (checks IndexedDB cache first, then translates whole section in one batch call)
  const handleTranslateCurrentSection = async () => {
    const untranslated = currentPage.paragraphs.filter(
      (p) => !p.scholarlyFa || p.scholarlyFa.trim().length === 0
    );
    if (untranslated.length === 0) return;

    setIsTranslatingSection(true);
    setTranslationError(null);

    const targetBookId = currentBook.id;
    const targetChapterIdx = currentChapterIndex;
    const targetPageIdx = currentPageIndex;
    const workingParagraphs = currentPage.paragraphs.map((p) => ({ ...p }));

    const commitParagraphs = (snapshot: ParagraphPair[]) => {
      setBooks((prevBooks) =>
        prevBooks.map((b) => {
          if (b.id !== targetBookId) return b;
          return {
            ...b,
            chapters: b.chapters.map((ch, cIdx) => {
              if (cIdx !== targetChapterIdx) return ch;
              return {
                ...ch,
                pages: ch.pages.map((page, pIdx) => {
                  if (pIdx !== targetPageIdx) return page;
                  return { ...page, paragraphs: snapshot };
                }),
              };
            }),
          };
        })
      );
    };

    const applyTranslationToParagraph = (
      p: ParagraphPair,
      trans: {
        scholarlyFa?: string;
        literalFa?: string;
        keyTerms?: any[];
        keyTermDetails?: Array<{ term: string; fa: string; contextNote?: string }>;
        coreIdeaFa?: string;
      }
    ): ParagraphPair => {
      const rawKeyTerms = Array.isArray(trans.keyTerms) ? trans.keyTerms : [];
      const keyTermDetails = Array.isArray(trans.keyTermDetails)
        ? trans.keyTermDetails
        : rawKeyTerms
            .filter((k: any) => k && typeof k.term === 'string' && k.term.trim().length > 0)
            .map((k: any) => ({
              term: String(k.term).trim(),
              fa: String(k.fa || '').trim(),
              contextNote: k.contextNote ? String(k.contextNote).trim() : undefined,
            }));

      const scholarlyFa = String(trans.scholarlyFa || '').trim();
      const literalFa = String(trans.literalFa || '').trim();
      const keyTerms =
        keyTermDetails.length > 0
          ? keyTermDetails.map((k) => k.term)
          : Array.isArray(trans.keyTerms)
          ? trans.keyTerms.filter((t): t is string => typeof t === 'string')
          : [];
      const coreIdeaFa = String(trans.coreIdeaFa || '').trim();

      void saveCachedParagraphTranslation(getParagraphTranslationCacheKey(p.englishText), {
        scholarlyFa,
        literalFa,
        keyTerms,
        keyTermDetails,
        coreIdeaFa,
      });

      return {
        ...p,
        scholarlyFa,
        literalFa,
        keyTerms,
        keyTermDetails,
        coreIdeaFa,
        sentences: p.sentences.map((s) => ({
          ...s,
          scholarlyFa,
          literalFa,
        })),
      };
    };

    try {
      // Step 1: Hydrate any paragraphs already persisted in IndexedDB
      const remainingIndices: number[] = [];
      let hydratedAny = false;

      for (let i = 0; i < workingParagraphs.length; i++) {
        const p = workingParagraphs[i];
        if (p.scholarlyFa && p.scholarlyFa.trim().length > 0) continue;
        const cached = await getCachedParagraphTranslation(
          getParagraphTranslationCacheKey(p.englishText)
        );
        if (cached && cached.scholarlyFa) {
          workingParagraphs[i] = {
            ...p,
            scholarlyFa: cached.scholarlyFa,
            literalFa: cached.literalFa,
            keyTerms: cached.keyTerms ?? p.keyTerms,
            keyTermDetails: cached.keyTermDetails ?? p.keyTermDetails,
            coreIdeaFa: cached.coreIdeaFa ?? p.coreIdeaFa,
            sentences: p.sentences.map((s) => ({
              ...s,
              scholarlyFa: cached.scholarlyFa,
              literalFa: cached.literalFa,
            })),
          };
          hydratedAny = true;
        } else {
          remainingIndices.push(i);
        }
      }

      if (hydratedAny) {
        commitParagraphs([...workingParagraphs]);
      }

      if (remainingIndices.length === 0) return;

      // Step 2: Translate remaining paragraphs in chunks of up to 12 in one API call per section
      const BATCH_SIZE = 12;
      for (let start = 0; start < remainingIndices.length; start += BATCH_SIZE) {
        const batchIndices = remainingIndices.slice(start, start + BATCH_SIZE);
        const batchPayload = batchIndices.map((idx) => ({
          id: workingParagraphs[idx].id,
          englishText: workingParagraphs[idx].englishText,
        }));

        const res = await fetch('/api/translate-section', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            paragraphs: batchPayload,
            author: currentBook.authorEn,
            workTitle: currentBook.titleEn,
            qualityMode,
          }),
        });

        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(data?.error || `Section translation failed (${res.status})`);
        }

        const returnedList = Array.isArray(data.translations) ? data.translations : [];
        const byId = new Map<string, any>();
        for (const item of returnedList) {
          if (item && typeof item.id === 'string' && typeof item.scholarlyFa === 'string' && item.scholarlyFa.trim()) {
            byId.set(item.id, item);
          }
        }

        const missedIndices: number[] = [];
        for (const idx of batchIndices) {
          const p = workingParagraphs[idx];
          const match = byId.get(p.id);
          if (match) {
            workingParagraphs[idx] = applyTranslationToParagraph(p, match);
          } else {
            missedIndices.push(idx);
          }
        }
        commitParagraphs([...workingParagraphs]);

        // Fallback per-paragraph only if any paragraph id was omitted in batch response
        for (const idx of missedIndices) {
          const p = workingParagraphs[idx];
          const trans = await handleTranslateParagraph(p.englishText, currentBook.authorEn);
          workingParagraphs[idx] = applyTranslationToParagraph(p, trans);
          commitParagraphs([...workingParagraphs]);
        }
      }
    } catch (e: any) {
      console.error('Section translation error:', e);
      setTranslationError(
        e?.message || 'Unable to translate this section right now. Please try again.'
      );
    } finally {
      setIsTranslatingSection(false);
    }
  };

  // Stop & Reset Audio Playback
  const handleStopAudio = () => {
    audioAbortRef.current?.abort();
    audioAbortRef.current = null;
    if (audioElementRef.current) {
      audioElementRef.current.onended = null;
      audioElementRef.current.onerror = null;
      audioElementRef.current.pause();
      audioElementRef.current.currentTime = 0;
      audioElementRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setActiveAudioId(null);
    setAudioStatus('idle');
  };

  // Realistic Gemini TTS Narrator with Play / Pause / Resume / Stop & caching
  const handlePlayAudio = async (
    text: string,
    speed = audioRate,
    itemId = 'global-audio'
  ) => {
    if (!text || !text.trim()) return;
    setAudioError(null);

    // Toggle Pause / Resume / Cancel if interacting with the currently active item
    if (activeAudioId === itemId) {
      if (audioStatus === 'loading') {
        handleStopAudio();
        return;
      }
      if (audioStatus === 'playing' && audioElementRef.current) {
        audioElementRef.current.pause();
        setAudioStatus('paused');
        return;
      }
      if (audioStatus === 'paused' && audioElementRef.current) {
        audioElementRef.current.playbackRate = speed;
        await audioElementRef.current.play();
        setAudioStatus('playing');
        return;
      }
    }

    // Stop any previous audio cleanly before starting new item
    handleStopAudio();
    setActiveAudioId(itemId);
    setAudioStatus('loading');

    const cacheKey = `${voiceName}:${text.trim()}`;
    let objectUrl = audioCacheRef.current.get(cacheKey);
    const controller = new AbortController();
    audioAbortRef.current = controller;

    try {
      if (!objectUrl) {
        const cachedBlob = await getCachedAudioBlob(cacheKey);
        if (controller.signal.aborted) return;
        if (cachedBlob) {
          objectUrl = URL.createObjectURL(cachedBlob);
          audioCacheRef.current.set(cacheKey, objectUrl);
        }
      }

      if (!objectUrl) {
        const res = await fetch('/api/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({ text: text.trim(), voiceName }),
        });

        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(data?.error || `Voice generation failed (${res.status})`);
        }
        if (!data.audioBase64) {
          throw new Error('No audio returned from voice narrator.');
        }

        const binaryStr = atob(data.audioBase64);
        const bytes = new Uint8Array(binaryStr.length);
        for (let i = 0; i < binaryStr.length; i++) {
          bytes[i] = binaryStr.charCodeAt(i);
        }
        const blob = new Blob([bytes], { type: data.mimeType || 'audio/wav' });
        void saveCachedAudioBlob(cacheKey, blob);
        objectUrl = URL.createObjectURL(blob);
        audioCacheRef.current.set(cacheKey, objectUrl);
      }

      if (controller.signal.aborted) return;

      const audio = new Audio(objectUrl);
      audio.playbackRate = speed;
      audioElementRef.current = audio;

      audio.onended = () => {
        if (audioElementRef.current === audio) {
          audioElementRef.current = null;
        }
        setActiveAudioId(null);
        setAudioStatus('idle');
      };

      audio.onerror = () => {
        if (audioElementRef.current === audio) {
          audioElementRef.current = null;
        }
        setActiveAudioId(null);
        setAudioStatus('idle');
        setAudioError('Audio playback failed in this browser.');
      };

      await audio.play();
      setAudioStatus('playing');
    } catch (e: any) {
      if (e?.name === 'AbortError') return;
      console.error('Gemini TTS playback error:', e);
      setActiveAudioId(null);
      setAudioStatus('idle');
      setAudioError(e?.message || 'Unable to generate realistic voice audio right now.');
    } finally {
      if (audioAbortRef.current === controller) {
        audioAbortRef.current = null;
      }
    }
  };

  // API Helper: Dual-Mode Translation
  const handleTranslateParagraph = async (text: string, author?: string) => {
    const res = await fetch('/api/translate-dual', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        englishText: text,
        author,
        workTitle: currentBook.titleEn,
        qualityMode,
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data?.error || `Translation failed (${res.status})`);
    }
    return data;
  };

  // API Helper: Live Argument Reconstruction
  const handleLiveReconstruct = async (passage: string): Promise<ArgumentReconstruction | null> => {
    const res = await fetch('/api/reconstruct-argument', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        passage,
        author: currentBook.authorEn,
        workTitle: currentBook.titleEn,
        qualityMode,
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data?.error || `Argument reconstruction failed (${res.status})`);
    }
    return data;
  };

  // API Helper: Live Sentence Breakdown
  const handleLiveAnalyze = async (sentence: string) => {
    const res = await fetch('/api/analyze-sentence', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sentence, qualityMode }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data?.error || `Sentence analysis failed (${res.status})`);
    }
    return data;
  };

  // Concept Deep-Dive Inspector (Static glossary first, then cached /api/explain-term)
  const handleCloseTermModal = () => {
    termAbortRef.current?.abort();
    termAbortRef.current = null;
    setActiveTerm(null);
    setActiveTermContextNote(undefined);
    setIsLoadingTerm(false);
    setTermError(null);
    setPendingTermRequest(null);
  };

  const handleInspectConcept = async (
    concept: ConceptMatchCandidate,
    sentenceContext?: string
  ) => {
    termAbortRef.current?.abort();
    termAbortRef.current = null;

    setActiveTermContextNote(concept.contextNote);

    const staticMatch = concept.glossaryTerm || findGlossaryTerm(concept.term);
    if (staticMatch) {
      setActiveTerm(staticMatch);
      setIsLoadingTerm(false);
      setTermError(null);
      setPendingTermRequest(null);
      return;
    }

    const cacheKey = `${normalizeConceptKey(currentBook.authorEn)}:${normalizeConceptKey(concept.term)}`;
    const cached = termCacheRef.current.get(cacheKey);
    if (cached) {
      setActiveTerm(cached);
      setIsLoadingTerm(false);
      setTermError(null);
      setPendingTermRequest(null);
      return;
    }

    const controller = new AbortController();
    termAbortRef.current = controller;

    const persistentTerm = await getCachedTerm(cacheKey);
    if (controller.signal.aborted) return;
    if (persistentTerm) {
      termCacheRef.current.set(cacheKey, persistentTerm);
      setActiveTerm(persistentTerm);
      setIsLoadingTerm(false);
      setTermError(null);
      setPendingTermRequest(null);
      termAbortRef.current = null;
      return;
    }

    setActiveTerm({
      term: concept.term,
      standardPersian: concept.fa || 'در حال استخراج معادل فارسی...',
      alternativePersian: [],
      originLanguage: '',
      rootEtymology: '',
      philosophicalDefinition: '',
      philosophicalDefinitionFa: '',
      iranianTranslators: [],
    });
    setPendingTermRequest({ concept, sentenceContext });
    setIsLoadingTerm(true);
    setTermError(null);

    try {
      const res = await fetch('/api/explain-term', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          term: concept.term,
          author: currentBook.authorEn,
          sentenceContext,
          qualityMode,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.error || `Concept lookup failed (${res.status})`);
      }

      if (controller.signal.aborted) return;

      const enriched: PhilosophicalTerm = {
        term: data.term || concept.term,
        standardPersian: data.standardPersian || concept.fa || concept.term,
        alternativePersian: Array.isArray(data.alternativePersian) ? data.alternativePersian : [],
        originLanguage: data.originLanguage || '',
        rootEtymology: data.rootEtymology || '',
        philosophicalDefinition: data.philosophicalDefinition || '',
        philosophicalDefinitionFa: data.philosophicalDefinitionFa || '',
        authorAssociation: currentBook.authorEn,
        iranianTranslators: Array.isArray(data.iranianTranslators) ? data.iranianTranslators : [],
        commonPitfall: data.commonPitfall || undefined,
      };
      termCacheRef.current.set(cacheKey, enriched);
      void saveCachedTerm(cacheKey, enriched);
      setActiveTerm(enriched);
      setPendingTermRequest(null);
    } catch (e: any) {
      if (e?.name === 'AbortError') return;
      console.error('Concept lookup error:', e);
      setTermError(e?.message || 'Unable to load detailed concept explanation right now.');
    } finally {
      if (termAbortRef.current === controller) {
        termAbortRef.current = null;
        setIsLoadingTerm(false);
      }
    }
  };

  const contextLookupCacheRef = useRef<Map<string, ContextualLookupResult>>(new Map());

  const handleLookupInContext = async (params: {
    selectedText: string;
    sentenceContext?: string;
    paragraphContext?: string;
    paragraphId?: string;
  }): Promise<ContextualLookupResult> => {
    const cacheKey = `${currentBook.id}:${params.paragraphId || ''}:${normalizeConceptKey(
      params.selectedText
    )}`;
    const cached = contextLookupCacheRef.current.get(cacheKey);
    if (cached) return cached;

    const persistentCached = await getCachedLookup(cacheKey);
    if (persistentCached) {
      contextLookupCacheRef.current.set(cacheKey, persistentCached);
      return persistentCached;
    }

    const glossaryFallback = findGlossaryTerm(params.selectedText);

    try {
      const res = await fetch('/api/lookup-in-context', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          selectedText: params.selectedText,
          sentenceContext: params.sentenceContext,
          paragraphContext: params.paragraphContext,
          author: currentBook.authorEn,
          workTitle: currentBook.titleEn,
          qualityMode,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.error || `Context lookup failed (${res.status})`);
      }

      const contextualMeaningFa = String(data.contextualMeaningFa || data.standardPersian || '').trim();
      const philosophicalBackgroundEn = String(data.philosophicalBackgroundEn || '').trim();
      const philosophicalBackgroundFa = String(data.philosophicalBackgroundFa || '').trim();

      if (!contextualMeaningFa || (!philosophicalBackgroundEn && !philosophicalBackgroundFa)) {
        throw new Error('Could not generate concept explanation right now. Please try again.');
      }

      const result: ContextualLookupResult = {
        selectedText: data.selectedText || params.selectedText,
        standardPersian: String(data.standardPersian || contextualMeaningFa).trim(),
        contextualMeaningFa,
        traditionOrOrigin: data.traditionOrOrigin ? String(data.traditionOrOrigin).trim() : undefined,
        keyThinkers: data.keyThinkers ? String(data.keyThinkers).trim() : undefined,
        philosophicalBackgroundEn,
        philosophicalBackgroundFa,
        canonicalConcept: data.canonicalConcept
          ? String(data.canonicalConcept).trim()
          : glossaryFallback?.term || params.selectedText,
      };
      contextLookupCacheRef.current.set(cacheKey, result);
      void saveCachedLookup(cacheKey, result);
      return result;
    } catch (err) {
      if (glossaryFallback) {
        const result: ContextualLookupResult = {
          selectedText: params.selectedText,
          standardPersian: glossaryFallback.standardPersian,
          contextualMeaningFa: glossaryFallback.standardPersian,
          traditionOrOrigin: glossaryFallback.originLanguage,
          keyThinkers: glossaryFallback.authorAssociation,
          philosophicalBackgroundEn: glossaryFallback.philosophicalDefinition,
          philosophicalBackgroundFa: glossaryFallback.philosophicalDefinitionFa,
          canonicalConcept: glossaryFallback.term,
        };
        contextLookupCacheRef.current.set(cacheKey, result);
        void saveCachedLookup(cacheKey, result);
        return result;
      }
      throw err;
    }
  };

  // Study Card Actions
  const handleSaveCard = (cardData: Omit<StudyCard, 'id' | 'createdAt'>) => {
    const newCard: StudyCard = {
      ...cardData,
      id: `card-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      createdAt: new Date().toISOString(),
    };
    setStudyCards((prev) => [newCard, ...prev]);
  };

  const handleDeleteCard = (id: string) => {
    setStudyCards((prev) => prev.filter((c) => c.id !== id));
  };

  const handleClearAllCards = () => {
    setStudyCards([]);
  };

  // Import New Custom Book (direct load -> open left-side Table of Contents immediately)
  const handleImportBook = (newBook: Book) => {
    setBooks((prev) => [newBook, ...prev]);
    setCurrentBookId(newBook.id);
    setCurrentChapterIndex(0);
    setCurrentPageIndex(0);
    setIsSidebarOpen(true);
    setTranslationError(null);
  };

  // Left-Sidebar Table of Contents Management Handlers
  const activeParagraphsPerPart = bookChunkSizes[currentBook.id] || 3;

  const pushTocUndoSnapshot = () => {
    setTocUndoStack((prev) => [
      ...prev.slice(-19),
      {
        bookId: currentBook.id,
        titleEn: currentBook.titleEn,
        authorEn: currentBook.authorEn,
        chapters: currentBook.chapters,
        chapterIndex: currentChapterIndex,
        pageIndex: currentPageIndex,
      },
    ]);
  };

  const handleRenameBook = (newTitle: string, newAuthor?: string) => {
    const cleanTitle = newTitle.trim();
    if (!cleanTitle) return;
    pushTocUndoSnapshot();
    setBooks((prev) =>
      prev.map((b) =>
        b.id === currentBook.id
          ? {
              ...b,
              titleEn: cleanTitle,
              authorEn: newAuthor !== undefined && newAuthor.trim() ? newAuthor.trim() : b.authorEn,
            }
          : b
      )
    );
  };

  const handleRenameChapter = (chapterIndex: number, newTitle: string) => {
    const cleanTitle = newTitle.trim();
    if (!cleanTitle) return;
    pushTocUndoSnapshot();
    setBooks((prev) =>
      prev.map((b) => {
        if (b.id !== currentBook.id) return b;
        return {
          ...b,
          chapters: b.chapters.map((ch, idx) =>
            idx === chapterIndex
              ? rechunkChapterWithTitle(ch, cleanTitle, activeParagraphsPerPart)
              : ch
          ),
        };
      })
    );
  };

  const handleDeleteChapter = (chapterIndex: number) => {
    if (currentBook.chapters.length <= 1) return;
    pushTocUndoSnapshot();
    const nextChapters = currentBook.chapters
      .filter((_, idx) => idx !== chapterIndex)
      .map((ch, idx) => ({ ...ch, chapterNumber: idx + 1 }));

    setBooks((prev) =>
      prev.map((b) => (b.id === currentBook.id ? { ...b, chapters: nextChapters } : b))
    );

    if (currentChapterIndex === chapterIndex) {
      const nextChIdx = Math.min(chapterIndex, nextChapters.length - 1);
      setCurrentChapterIndex(nextChIdx);
      setCurrentPageIndex(0);
    } else if (currentChapterIndex > chapterIndex) {
      setCurrentChapterIndex((prev) => Math.max(0, prev - 1));
    }
  };

  const handleMergeChapterWithPrevious = (chapterIndex: number) => {
    if (chapterIndex <= 0 || chapterIndex >= currentBook.chapters.length) return;
    pushTocUndoSnapshot();
    const prevChapterPageCount = currentBook.chapters[chapterIndex - 1].pages.length;
    const mergedChapters = mergeBookChapters(
      currentBook.chapters,
      chapterIndex,
      activeParagraphsPerPart
    );

    setBooks((prev) =>
      prev.map((b) => (b.id === currentBook.id ? { ...b, chapters: mergedChapters } : b))
    );

    if (currentChapterIndex === chapterIndex) {
      setCurrentChapterIndex(chapterIndex - 1);
      setCurrentPageIndex(
        Math.min(
          mergedChapters[chapterIndex - 1].pages.length - 1,
          Math.max(0, prevChapterPageCount - 1)
        )
      );
    } else if (currentChapterIndex > chapterIndex) {
      setCurrentChapterIndex((prev) => Math.max(0, prev - 1));
    }
  };

  const handleDeletePage = (chapterIndex: number, pageIndex: number) => {
    const targetChapter = currentBook.chapters[chapterIndex];
    if (!targetChapter) return;
    if (targetChapter.pages.length <= 1) {
      if (currentBook.chapters.length > 1) {
        handleDeleteChapter(chapterIndex);
      }
      return;
    }

    pushTocUndoSnapshot();
    const remainingPages = targetChapter.pages.filter((_, pIdx) => pIdx !== pageIndex);
    const updatedChapters = currentBook.chapters.map((ch, idx) =>
      idx === chapterIndex
        ? rechunkChapterWithTitle(
            { ...ch, pages: remainingPages },
            ch.titleEn,
            activeParagraphsPerPart
          )
        : ch
    );

    setBooks((prev) =>
      prev.map((b) => (b.id === currentBook.id ? { ...b, chapters: updatedChapters } : b))
    );

    if (currentChapterIndex === chapterIndex) {
      const newPageCount = updatedChapters[chapterIndex].pages.length;
      if (currentPageIndex >= newPageCount) {
        setCurrentPageIndex(Math.max(0, newPageCount - 1));
      }
    }
  };

  const handleSplitChapterAtPage = (chapterIndex: number, pageIndex: number) => {
    if (pageIndex <= 0) return;
    pushTocUndoSnapshot();
    const splitChapters = splitChapterAtPage(
      currentBook.chapters,
      chapterIndex,
      pageIndex,
      activeParagraphsPerPart
    );

    setBooks((prev) =>
      prev.map((b) => (b.id === currentBook.id ? { ...b, chapters: splitChapters } : b))
    );

    if (currentChapterIndex === chapterIndex && currentPageIndex >= pageIndex) {
      setCurrentChapterIndex(chapterIndex + 1);
      setCurrentPageIndex(currentPageIndex - pageIndex);
    } else if (currentChapterIndex > chapterIndex) {
      setCurrentChapterIndex((prev) => prev + 1);
    }
  };

  const handleChangeParagraphsPerPart = (count: number) => {
    pushTocUndoSnapshot();
    setBookChunkSizes((prev) => ({ ...prev, [currentBook.id]: count }));
    const updatedChapters = rechunkBookChapters(currentBook.chapters, count);
    setBooks((prev) =>
      prev.map((b) => (b.id === currentBook.id ? { ...b, chapters: updatedChapters } : b))
    );
    setCurrentPageIndex(0);
  };

  const handleUndoTocEdit = () => {
    const activeUndoItems = tocUndoStack.filter((item) => item.bookId === currentBook.id);
    if (activeUndoItems.length === 0) return;
    const lastSnapshot = activeUndoItems[activeUndoItems.length - 1];
    const lastIdx = tocUndoStack.lastIndexOf(lastSnapshot);

    setTocUndoStack((prev) => prev.filter((_, idx) => idx !== lastIdx));
    setBooks((prev) =>
      prev.map((b) =>
        b.id === currentBook.id
          ? {
              ...b,
              titleEn: lastSnapshot.titleEn,
              authorEn: lastSnapshot.authorEn,
              chapters: lastSnapshot.chapters,
            }
          : b
      )
    );
    setCurrentChapterIndex(
      Math.min(lastSnapshot.chapterIndex, Math.max(0, lastSnapshot.chapters.length - 1))
    );
    setCurrentPageIndex(lastSnapshot.pageIndex);
  };

  const handleDeleteBook = (bookId: string) => {
    if (books.length <= 1) return;
    const isStarter = PHILOSOPHY_BOOKS.some((b) => b.id === bookId);
    if (isStarter) {
      setHiddenStarterBookIds((prev) => (prev.includes(bookId) ? prev : [...prev, bookId]));
    }
    const remaining = books.filter((b) => b.id !== bookId);
    setBooks(remaining);
    if (currentBookId === bookId && remaining[0]) {
      handleStopAudio();
      setTranslationError(null);
      setCurrentBookId(remaining[0].id);
      setCurrentChapterIndex(0);
      setCurrentPageIndex(0);
    }
  };

  const handleRestoreStarterBooks = () => {
    setHiddenStarterBookIds([]);
    setBooks((prev) => {
      const existingIds = new Set(prev.map((b) => b.id));
      const missingStarters = PHILOSOPHY_BOOKS.filter((b) => !existingIds.has(b.id));
      return [...prev, ...missingStarters];
    });
  };

  const canUndoToc = tocUndoStack.some((item) => item.bookId === currentBook.id);

  return (
    <div className="min-h-full flex flex-col bg-[#FBF9F5] text-stone-900 dark:bg-[#0F172A] dark:text-stone-100 transition-colors">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:px-3 focus:py-1.5 focus:rounded-lg focus:bg-stone-900 focus:text-white dark:focus:bg-stone-100 dark:focus:text-stone-900 text-xs font-semibold"
      >
        Skip to reading content
      </a>

      {/* Top Bar Header */}
      <Header
        currentBook={currentBook}
        currentChapter={currentChapter}
        currentPage={currentPage.pageNumber}
        totalPages={currentChapter.pages.length}
        onPageChange={(page) => setCurrentPageIndex(page - 1)}
        onOpenLibrary={() => setIsLibraryOpen(true)}
        onOpenStudyDeck={() => setIsStudyDeckOpen(true)}
        onOpenImporter={() => setIsImporterOpen(true)}
        studyCardCount={studyCards.length}
        isDarkMode={isDarkMode}
        onToggleTheme={() => setIsDarkMode(!isDarkMode)}
        isSidebarOpen={isSidebarOpen}
        onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
      />

      {/* Main Layout Area */}
      <div className="flex-1 flex relative">
        {/* Collapsible Left Sidebar: Table of Contents */}
        <TableOfContentsSidebar
          book={currentBook}
          books={books}
          onSelectBook={(selected) => {
            setTranslationError(null);
            handleStopAudio();
            setCurrentBookId(selected.id);
            setCurrentChapterIndex(0);
            setCurrentPageIndex(0);
          }}
          currentChapterIndex={currentChapterIndex}
          currentPageIndex={currentPageIndex}
          isOpen={isSidebarOpen}
          onToggleOpen={() => setIsSidebarOpen(!isSidebarOpen)}
          onSelectSection={handleSelectSection}
          onToggleMarkSectionRead={handleToggleMarkSectionRead}
          onOpenImporter={() => setIsImporterOpen(true)}
          onOpenLibrary={() => setIsLibraryOpen(true)}
          onRenameBook={handleRenameBook}
          onRenameChapter={handleRenameChapter}
          onDeleteChapter={handleDeleteChapter}
          onMergeChapterWithPrevious={handleMergeChapterWithPrevious}
          onDeletePage={handleDeletePage}
          onSplitChapterAtPage={handleSplitChapterAtPage}
          paragraphsPerPart={activeParagraphsPerPart}
          onChangeParagraphsPerPart={handleChangeParagraphsPerPart}
          onUndoTocEdit={handleUndoTocEdit}
          canUndoToc={canUndoToc}
          onDeleteBook={handleDeleteBook}
        />

        {/* Main Dual-Pane Reading Workstation */}
        <main id="main-content" tabIndex={-1} className="flex-1 min-w-0 flex flex-col focus:outline-none">
          <DualReader
            currentBook={currentBook}
            currentChapter={currentChapter}
            currentPageNumber={currentPage.pageNumber}
            currentSectionTitle={currentPage.titleEn}
            paragraphs={currentPage.paragraphs}
            onOpenArgumentModal={(p) => setActiveArgumentParagraph(p)}
            onOpenSentenceModal={(s, sentences) => {
              setActiveSentence(s);
              setActiveSentenceParagraphSentences(sentences);
            }}
            onOpenTermModal={handleInspectConcept}
            onLookupSelection={handleLookupInContext}
            onOpenCreateCard={(quoteEn, quoteFa) => {
              setInitialCardQuoteEn(quoteEn || '');
              setInitialCardQuoteFa(quoteFa || '');
              setIsCreateCardOpen(true);
            }}
            onPlayAudio={handlePlayAudio}
            onStopAudio={handleStopAudio}
            isPlayingAudio={isPlayingAudio}
            audioStatus={audioStatus}
            activeAudioId={activeAudioId}
            audioRate={audioRate}
            onChangeAudioRate={setAudioRate}
            voiceName={voiceName}
            onChangeVoiceName={(v) => {
              handleStopAudio();
              setVoiceName(v as NarratorVoice);
            }}
            audioError={audioError}
            onDismissAudioError={() => setAudioError(null)}
            isSidebarOpen={isSidebarOpen}
            onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
            hasPrevSection={hasPrevSection}
            hasNextSection={hasNextSection}
            onPrevSection={handlePrevSection}
            onNextSection={handleNextSection}
            onTranslateSection={handleTranslateCurrentSection}
            isTranslatingSection={isTranslatingSection}
            translationError={translationError}
            onDismissTranslationError={() => setTranslationError(null)}
            isCurrentSectionRead={currentPage.isRead}
            onToggleMarkRead={() => handleToggleMarkSectionRead(currentChapterIndex, currentPageIndex)}
            qualityMode={qualityMode}
            onChangeQualityMode={setQualityMode}
          />
        </main>
      </div>

      {/* Modals & Inspection Tools */}
      {activeArgumentParagraph && (
        <ArgumentModal
          paragraph={activeArgumentParagraph}
          currentBook={currentBook}
          currentChapter={currentChapter}
          onClose={() => setActiveArgumentParagraph(null)}
          onSaveStudyCard={(card) => {
            handleSaveCard({
              ...card,
              bookTitle: currentBook.titleEn,
              author: currentBook.authorEn,
              chapterTitle: currentChapter.titleEn,
              pageNumber: currentPage.pageNumber,
            });
          }}
          onLiveReconstruct={handleLiveReconstruct}
        />
      )}

      {activeSentence && (
        <SentenceAnalysisModal
          sentence={activeSentence}
          paragraphSentences={activeSentenceParagraphSentences}
          currentBook={currentBook}
          onClose={() => {
            setActiveSentence(null);
            setActiveSentenceParagraphSentences(undefined);
          }}
          onSaveStudyCard={(card) => {
            handleSaveCard({
              ...card,
              bookTitle: currentBook.titleEn,
              author: currentBook.authorEn,
              chapterTitle: currentChapter.titleEn,
              pageNumber: currentPage.pageNumber,
            });
          }}
          onPlayAudio={(t) => handlePlayAudio(t, audioRate)}
          onLiveAnalyze={handleLiveAnalyze}
        />
      )}

      {activeTerm && (
        <TermGlossaryModal
          termData={activeTerm}
          currentBook={currentBook}
          isLoading={isLoadingTerm}
          error={termError}
          contextNote={activeTermContextNote}
          onRetry={
            pendingTermRequest
              ? () =>
                  handleInspectConcept(
                    pendingTermRequest.concept,
                    pendingTermRequest.sentenceContext
                  )
              : undefined
          }
          onClose={handleCloseTermModal}
          onSaveStudyCard={(card) => {
            handleSaveCard({
              ...card,
              bookTitle: currentBook.titleEn,
              author: currentBook.authorEn,
              chapterTitle: currentChapter.titleEn,
              pageNumber: currentPage.pageNumber,
            });
          }}
          onPlayAudio={(t) => handlePlayAudio(t, audioRate)}
        />
      )}

      {isCreateCardOpen && (
        <CreateCardModal
          initialEnglishQuote={initialCardQuoteEn}
          initialPersianQuote={initialCardQuoteFa}
          currentBook={currentBook}
          currentChapter={currentChapter}
          currentPage={currentPage.pageNumber}
          onClose={() => setIsCreateCardOpen(false)}
          onSaveCard={handleSaveCard}
        />
      )}

      {/* Study Deck Drawer */}
      <StudyDeckDrawer
        isOpen={isStudyDeckOpen}
        onClose={() => setIsStudyDeckOpen(false)}
        cards={studyCards}
        onDeleteCard={handleDeleteCard}
        onClearAll={handleClearAllCards}
        onImportCards={(imported) => setStudyCards(imported)}
      />

      {/* Library Selector Modal */}
      {isLibraryOpen && (
        <BookSelectorModal
          books={books}
          currentBookId={currentBook.id}
          onSelectBook={(selected) => {
            setTranslationError(null);
            handleStopAudio();
            setCurrentBookId(selected.id);
            setCurrentChapterIndex(0);
            setCurrentPageIndex(0);
          }}
          onDeleteBook={handleDeleteBook}
          onRestoreStarterBooks={handleRestoreStarterBooks}
          hasHiddenStarterBooks={hiddenStarterBookIds.length > 0}
          onClose={() => setIsLibraryOpen(false)}
          onOpenImporter={() => setIsImporterOpen(true)}
        />
      )}

      {/* Custom Text Importer Modal (PDF, EPUB, DOCX, TXT, MD) */}
      {isImporterOpen && (
        <CustomTextImporter
          onClose={() => setIsImporterOpen(false)}
          onImportBook={handleImportBook}
          onTranslateParagraph={handleTranslateParagraph}
        />
      )}
    </div>
  );
}
