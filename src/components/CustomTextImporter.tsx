import React, { useEffect, useState, useRef } from 'react';
import { X, Upload, AlertCircle } from 'lucide-react';
import { Book } from '../types';
import {
  ParsedDocumentResult,
  autoBuildBookSections,
  compileSectionsToChapters,
  parseDocxFile,
  parseEpubFile,
  parsePdfFile,
  parseTextOrMarkdown,
} from '../utils/documentParsers';

interface CustomTextImporterProps {
  onClose: () => void;
  onImportBook: (newBook: Book) => void;
  onTranslateParagraph?: (text: string, author?: string) => Promise<{
    scholarlyFa: string;
    literalFa: string;
    keyTerms?: { term: string; fa: string }[];
    coreIdeaFa?: string;
  }>;
}

type FileKind = 'pdf' | 'epub' | 'docx' | 'txt' | 'md';

export const CustomTextImporter: React.FC<CustomTextImporterProps> = ({
  onClose,
  onImportBook,
}) => {
  const [importMode, setImportMode] = useState<'file' | 'paste'>('file');
  const [paragraphsPerPart, setParagraphsPerPart] = useState<number>(3);
  const [isParsing, setIsParsing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Paste mode inputs
  const [pasteTitle, setPasteTitle] = useState('');
  const [pasteAuthor, setPasteAuthor] = useState('');
  const [pasteText, setPasteText] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const finalizeDirectImport = (
    result: ParsedDocumentResult,
    kind: FileKind,
    overrideTitle?: string,
    overrideAuthor?: string
  ) => {
    const cleanTitle = (overrideTitle || result.title || 'Imported Book').trim();
    const cleanAuthor = (overrideAuthor || result.author || 'Academic Source').trim();

    const auto = autoBuildBookSections(result);
    if (auto.sections.length === 0) {
      throw new Error('Could not extract readable book paragraphs from this document.');
    }

    const { chapters, totalWordCount } = compileSectionsToChapters(
      auto.sections,
      cleanTitle,
      paragraphsPerPart
    );

    if (chapters.length === 0) {
      throw new Error('No sections could be built from this document.');
    }

    const totalSubParts = chapters.reduce((acc, ch) => acc + ch.pages.length, 0);

    const newBook: Book = {
      id: `imported-${Date.now()}`,
      titleEn: cleanTitle,
      titleFa: '',
      authorEn: cleanAuthor,
      authorFa: '',
      era: 'Imported Academic Text',
      originalLanguage: 'English',
      descriptionEn: `${chapters.length} section${chapters.length === 1 ? '' : 's'} · ${totalSubParts} part${totalSubParts === 1 ? '' : 's'} (${paragraphsPerPart} paragraphs each) · ~${totalWordCount.toLocaleString()} words.`,
      descriptionFa: '',
      chapters,
      fileType: kind,
      totalWordCount,
    };

    onImportBook(newBook);
    onClose();
  };

  const handleProcessFile = async (file: File) => {
    setIsParsing(true);
    setErrorMessage(null);
    const ext = file.name.split('.').pop()?.toLowerCase();

    try {
      let result: ParsedDocumentResult;
      if (ext === 'docx') {
        result = await parseDocxFile(file);
      } else if (ext === 'epub') {
        result = await parseEpubFile(file);
      } else if (ext === 'pdf') {
        result = await parsePdfFile(file);
      } else if (ext === 'md' || ext === 'txt' || ext === 'text') {
        const text = await file.text();
        result = parseTextOrMarkdown(text, file.name);
      } else {
        throw new Error(`Unsupported format (.${ext}). Supported: PDF, EPUB, DOCX, TXT, MD`);
      }

      const kind: FileKind =
        ext === 'md'
          ? 'md'
          : ext === 'docx'
          ? 'docx'
          : ext === 'epub'
          ? 'epub'
          : ext === 'pdf'
          ? 'pdf'
          : 'txt';

      finalizeDirectImport(result, kind);
    } catch (err: any) {
      console.error('Document parsing error:', err);
      setErrorMessage(err?.message || 'Failed to read file. Please verify file integrity.');
      setIsParsing(false);
    }
  };

  const handlePasteSubmit = () => {
    if (!pasteText.trim()) return;
    setIsParsing(true);
    setErrorMessage(null);
    try {
      const result = parseTextOrMarkdown(pasteText, pasteTitle.trim() || 'Imported Reading');
      finalizeDirectImport(
        result,
        'txt',
        pasteTitle.trim() || result.title,
        pasteAuthor.trim() || 'Academic Source'
      );
    } catch (err: any) {
      setErrorMessage(err?.message || 'Could not process pasted text.');
      setIsParsing(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleProcessFile(file);
    e.target.value = '';
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) handleProcessFile(file);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-stone-950/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="importer-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-xl max-h-[90vh] flex flex-col bg-[#FBF9F5] dark:bg-[#0F172A] border border-stone-200 dark:border-stone-800 rounded-2xl shadow-2xl overflow-hidden overscroll-contain"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-stone-200 dark:border-stone-800 bg-white/70 dark:bg-stone-900/70 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="p-2 rounded-lg bg-amber-100/80 dark:bg-amber-950/60 text-amber-800 dark:text-amber-400 shrink-0">
              <Upload className="w-4 h-4" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h2
                id="importer-modal-title"
                className="text-base font-serif font-bold text-stone-900 dark:text-stone-100 truncate"
              >
                Upload Book or Article
              </h2>
              <p className="text-xs text-stone-600 dark:text-stone-400 truncate">
                Opens directly in the reader with chapters on the left for editing, merging, or removing.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close importer"
            className="p-1.5 rounded-lg text-stone-500 hover:text-stone-800 dark:hover:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Error Notice */}
        {errorMessage && (
          <div className="px-6 pt-3 shrink-0">
            <div
              role="alert"
              className="p-3 rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 flex items-center justify-between gap-3 text-xs text-red-800 dark:text-red-300"
            >
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-red-600 dark:text-red-400" />
                <span>{errorMessage}</span>
              </div>
              <button
                type="button"
                onClick={() => setErrorMessage(null)}
                aria-label="Dismiss error"
                className="text-red-600 hover:text-red-900 dark:text-red-400 p-0.5"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5 overscroll-contain">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="flex flex-1 items-center gap-1 p-1 bg-stone-100 dark:bg-stone-900 rounded-lg text-xs font-medium min-w-[240px]">
              <button
                type="button"
                onClick={() => setImportMode('file')}
                className={`flex-1 py-2 px-3 rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  importMode === 'file'
                    ? 'bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100 shadow-xs'
                    : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
                }`}
              >
                Upload File
              </button>
              <button
                type="button"
                onClick={() => setImportMode('paste')}
                className={`flex-1 py-2 px-3 rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  importMode === 'paste'
                    ? 'bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100 shadow-xs'
                    : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
                }`}
              >
                Paste Text
              </button>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <span className="text-xs text-stone-600 dark:text-stone-400 whitespace-nowrap">
                Paragraphs / part:
              </span>
              <div className="inline-flex items-center gap-0.5 p-0.5 rounded-lg bg-stone-100 dark:bg-stone-900 border border-stone-200 dark:border-stone-800">
                {[2, 3, 4].map((count) => (
                  <button
                    key={count}
                    type="button"
                    onClick={() => setParagraphsPerPart(count)}
                    className={`px-2.5 py-1 rounded-md text-xs font-medium tabular-nums whitespace-nowrap shrink-0 transition-colors ${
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
          </div>

          {isParsing ? (
            <div aria-live="polite" className="border border-stone-200 dark:border-stone-800 bg-white/70 dark:bg-stone-900/40 rounded-2xl p-12 text-center space-y-3">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-amber-700 border-t-transparent" />
              <p className="text-sm font-serif font-medium text-stone-800 dark:text-stone-200">
                Cleaning clutter, extracting original sections, and loading into reader…
              </p>
              <p className="text-xs text-stone-500 dark:text-stone-400">
                Dividing each section into {paragraphsPerPart}-paragraph reading parts.
              </p>
            </div>
          ) : importMode === 'file' ? (
            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.epub,.docx,.txt,.md"
                onChange={handleFileChange}
                className="sr-only"
                aria-label="Choose document file"
              />
              <button
                type="button"
                onDragOver={(e) => e.preventDefault()}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className="w-full border-2 border-dashed border-stone-300 dark:border-stone-700 hover:border-amber-600 dark:hover:border-amber-500 bg-white/70 dark:bg-stone-900/40 rounded-2xl p-10 text-center cursor-pointer transition-colors space-y-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600"
              >
                <div className="w-12 h-12 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-400 flex items-center justify-center mx-auto border border-amber-200/70 dark:border-amber-900/50">
                  <Upload className="w-6 h-6" aria-hidden="true" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-sm font-semibold text-stone-900 dark:text-stone-100">
                    Drop your PDF or EPUB book here, or click to upload
                  </h3>
                  <p className="text-xs text-stone-600 dark:text-stone-400 max-w-md mx-auto leading-relaxed">
                    Automatically cleans headers, page numbers, and front/back clutter, extracts original sections in {paragraphsPerPart}-paragraph parts, and opens straight in the reading sidebar.
                  </p>
                </div>
                <div className="text-[11px] font-mono text-stone-500 pt-1">
                  PDF · EPUB · DOCX · TXT · MD
                </div>
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  name="pasteTitle"
                  autoComplete="off"
                  aria-label="Book or article title"
                  value={pasteTitle}
                  onChange={(e) => setPasteTitle(e.target.value)}
                  placeholder="Book or Article Title…"
                  className="px-3 py-2 text-xs rounded-lg border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-600"
                />
                <input
                  type="text"
                  name="pasteAuthor"
                  autoComplete="off"
                  aria-label="Author"
                  value={pasteAuthor}
                  onChange={(e) => setPasteAuthor(e.target.value)}
                  placeholder="Author (optional)…"
                  className="px-3 py-2 text-xs rounded-lg border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-600"
                />
              </div>
              <textarea
                rows={9}
                name="pasteText"
                aria-label="Book or article text"
                value={pasteText}
                onChange={(e) => setPasteText(e.target.value)}
                placeholder="Paste your philosophical book or article text here…"
                className="w-full px-3.5 py-2.5 text-sm font-serif rounded-lg border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 leading-relaxed focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-600"
              />
              <button
                type="button"
                onClick={handlePasteSubmit}
                disabled={!pasteText.trim() || isParsing}
                className="w-full py-2.5 text-xs font-semibold rounded-lg bg-amber-800 text-white hover:bg-amber-700 disabled:opacity-40 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600"
              >
                Import &amp; Open in Reader
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
