import { createSavedTenderDocument } from '../models/SavedTender.js';

const publicProjection = { _id: 0 };

export function createSavedTenderController(getDatabase) {
  const requireMsme = (req, res) => {
    if (req.user?.role !== 'msme' || typeof req.user.id !== 'string' || !req.user.id) {
      res.status(req.user?.role === 'admin' ? 403 : 401).json({
        success: false,
        message: req.user?.role === 'admin'
          ? 'Access denied. MSME accounts only.'
          : 'Not authorized. Please login.'
      });
      return false;
    }

    return true;
  };

  const saveTender = async (req, res, next) => {
    if (!requireMsme(req, res)) {
      return;
    }

    const database = getDatabase();
    if (!database) {
      return res.status(503).json({
        success: false,
        message: 'Database is unavailable. Please try again later.'
      });
    }

    const tenderId = req.body?.tenderId;
    if (typeof tenderId !== 'string' || !tenderId.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Tender ID is required.'
      });
    }

    try {
      const tender = await database.collection('tenders').findOne(
        { id: tenderId.trim() },
        { projection: publicProjection }
      );

      if (!tender) {
        return res.status(404).json({
          success: false,
          message: 'Tender not found.'
        });
      }

      const savedTender = createSavedTenderDocument({
        userId: req.user.id,
        tenderId: tender.id
      });

      await database.collection('savedTenders').insertOne(savedTender);

      return res.status(201).json({
        success: true,
        message: 'Tender saved successfully.',
        savedTender: { ...savedTender, tender }
      });
    } catch (error) {
      if (error.code === 11000) {
        return res.status(409).json({
          success: false,
          message: 'You have already saved this tender.'
        });
      }

      return next(error);
    }
  };

  const getSavedTenders = async (req, res, next) => {
    if (!requireMsme(req, res)) {
      return;
    }

    const database = getDatabase();
    if (!database) {
      return res.status(503).json({
        success: false,
        message: 'Database is unavailable. Please try again later.'
      });
    }

    try {
      const savedTenders = await database.collection('savedTenders')
        .find(
          { user: req.user.id },
          { projection: publicProjection }
        )
        .sort({ savedAt: -1 })
        .toArray();

      const tenderIds = [...new Set(savedTenders.map(({ tender }) => tender))];
      const tenders = tenderIds.length > 0
        ? await database.collection('tenders')
          .find(
            { id: { $in: tenderIds } },
            { projection: publicProjection }
          )
          .toArray()
        : [];
      const tendersById = new Map(tenders.map((tender) => [tender.id, tender]));

      const populatedSavedTenders = savedTenders.map((savedTender) => ({
        ...savedTender,
        tender: tendersById.get(savedTender.tender) ?? null
      }));

      return res.status(200).json({
        success: true,
        count: populatedSavedTenders.length,
        savedTenders: populatedSavedTenders
      });
    } catch (error) {
      return next(error);
    }
  };

  const removeSavedTender = async (req, res, next) => {
    if (!requireMsme(req, res)) {
      return;
    }

    const database = getDatabase();
    if (!database) {
      return res.status(503).json({
        success: false,
        message: 'Database is unavailable. Please try again later.'
      });
    }

    if (typeof req.params.id !== 'string' || !req.params.id.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Invalid saved tender ID.'
      });
    }

    try {
      const result = await database.collection('savedTenders').deleteOne({
        id: req.params.id.trim(),
        user: req.user.id
      });

      if (result.deletedCount === 0) {
        return res.status(404).json({
          success: false,
          message: 'Saved tender not found.'
        });
      }

      return res.status(200).json({
        success: true,
        message: 'Saved tender removed successfully.'
      });
    } catch (error) {
      return next(error);
    }
  };

  return { saveTender, getSavedTenders, removeSavedTender };
}
