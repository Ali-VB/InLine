import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import {
  handleAnalyzeSentence,
  handleExplainTerm,
  handleLookupInContext,
  handleReconstructArgument,
  handleStructureDocument,
  handleTranslateDual,
  handleTranslateSection,
  handleTts,
} from './api/_handlers.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '10mb' }));

app.post('/api/translate-dual', handleTranslateDual);
app.post('/api/translate-section', handleTranslateSection);
app.post('/api/reconstruct-argument', handleReconstructArgument);
app.post('/api/analyze-sentence', handleAnalyzeSentence);
app.post('/api/explain-term', handleExplainTerm);
app.post('/api/lookup-in-context', handleLookupInContext);
app.post('/api/tts', handleTts);
app.post('/api/structure-document', handleStructureDocument);

async function startServer() {
  const isProduction = process.env.NODE_ENV === 'production';
  const port = process.env.PORT || 3000;

  if (!isProduction) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  }

  app.listen(port, () => {
    console.log(`InLine server running on http://localhost:${port}`);
  });
}

startServer();
