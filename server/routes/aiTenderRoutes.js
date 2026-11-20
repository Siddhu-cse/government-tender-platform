import { Router } from 'express';
import { syncLiveIndianGovtTenders } from '../services/aiTenderService.js';
import { createAuthMiddleware } from '../middleware/authMiddleware.js';

export function createAiTenderRouter(getDatabase) {
  const router = Router();
  const { protect } = createAuthMiddleware(getDatabase);

  // Sync live Indian Govt tenders via Gemini, Grok, or curated official sources
  router.post('/sync', protect, async (req, res, next) => {
    const database = getDatabase();
    if (!database) {
      return res.status(503).json({
        success: false,
        message: 'Database is unavailable. Please try again later.'
      });
    }

    const { apiKey, provider, category, state } = req.body || {};

    try {
      const result = await syncLiveIndianGovtTenders({
        database,
        apiKey,
        provider,
        category,
        state
      });

      return res.status(200).json({
        success: true,
        message: `Successfully synchronized live Indian Government tenders using ${result.provider}.`,
        details: result
      });
    } catch (error) {
      return res.status(400).json({
        success: false,
        message: error.message || 'Failed to synchronize live tenders.'
      });
    }
  });

  // Check AI sync configuration status
  router.get('/status', (req, res) => {
    const hasGemini = Boolean(process.env.GEMINI_API_KEY);
    const hasGrok = Boolean(process.env.GROK_API_KEY);

    return res.status(200).json({
      success: true,
      configuredProviders: {
        gemini: hasGemini,
        grok: hasGrok,
        curatedIndianGovtCatalog: true
      },
      supportedModels: [
        'gemini-2.0-flash',
        'gemini-1.5-flash',
        'grok-2-latest'
      ]
    });
  });

  return router;
}
