import { createSavedTenderDocument } from '../models/SavedTender.js';

const publicProjection = { _id: 0 };

export function createSavedTenderController(getDatabase) {
  const requireUser = (req, res) => {
    if (!req.user || typeof req.user.id !== 'string' || !req.user.id) {
      res.status(401).json({
        success: false,
        message: 'Not authorized. Please login.'
      });
      return false;
    }
    return true;
  };

  const saveTender = async (req, res, next) => {
    if (!requireUser(req, res)) {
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

    const cleanTenderId = tenderId.trim();

    try {
      const tender = await database.collection('tenders').findOne(
        { id: cleanTenderId },
        { projection: publicProjection }
      );

      if (!tender) {
        return res.status(404).json({
          success: false,
          message: 'Tender not found.'
        });
      }

      // Check if already saved
      const existing = await database.collection('savedTenders').findOne({
        user: req.user.id,
        tender: cleanTenderId
      });

      if (existing) {
        return res.status(200).json({
          success: true,
          message: 'Tender is already in your saved list.',
          savedTender: { ...existing, tender }
        });
      }

      const savedTender = createSavedTenderDocument({
        userId: req.user.id,
        tenderId: cleanTenderId,
        notes: typeof req.body?.notes === 'string' ? req.body.notes : ''
      });

      await database.collection('savedTenders').insertOne(savedTender);

      return res.status(201).json({
        success: true,
        message: 'Tender saved successfully.',
        savedTender: { ...savedTender, tender }
      });
    } catch (error) {
      if (error.code === 11000) {
        return res.status(200).json({
          success: true,
          message: 'You have already saved this tender.'
        });
      }

      return next(error);
    }
  };

  const getSavedTenders = async (req, res, next) => {
    if (!requireUser(req, res)) {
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

      const populatedSavedTenders = savedTenders.map((savedTender) => {
        const tenderData = tendersById.get(savedTender.tender);
        if (!tenderData) return null;
        return {
          ...tenderData,
          savedId: savedTender.id,
          savedAt: savedTender.savedAt,
          notes: savedTender.notes,
          trackingStatus: savedTender.trackingStatus,
          tender: tenderData
        };
      }).filter(Boolean);

      return res.status(200).json({
        success: true,
        count: populatedSavedTenders.length,
        savedTenders: populatedSavedTenders
      });
    } catch (error) {
      return next(error);
    }
  };

  const checkSaved = async (req, res, next) => {
    if (!requireUser(req, res)) {
      return;
    }

    const database = getDatabase();
    if (!database) {
      return res.status(503).json({ success: false, message: 'Database is unavailable.' });
    }

    const tenderId = req.params.tenderId?.trim();
    if (!tenderId) {
      return res.status(400).json({ success: false, message: 'Tender ID is required.' });
    }

    try {
      const savedDoc = await database.collection('savedTenders').findOne({
        user: req.user.id,
        tender: tenderId
      });

      return res.status(200).json({
        success: true,
        saved: Boolean(savedDoc),
        savedId: savedDoc?.id || null
      });
    } catch (error) {
      return next(error);
    }
  };

  const removeSavedTender = async (req, res, next) => {
    if (!requireUser(req, res)) {
      return;
    }

    const database = getDatabase();
    if (!database) {
      return res.status(503).json({
        success: false,
        message: 'Database is unavailable. Please try again later.'
      });
    }

    const targetId = req.params.id?.trim();
    if (!targetId) {
      return res.status(400).json({
        success: false,
        message: 'Invalid saved tender ID.'
      });
    }

    try {
      // Allow deleting by either the saved document ID (saved-tender-...) or the tender ID directly
      const result = await database.collection('savedTenders').deleteOne({
        $or: [
          { id: targetId, user: req.user.id },
          { tender: targetId, user: req.user.id }
        ]
      });

      if (result.deletedCount === 0) {
        return res.status(404).json({
          success: false,
          message: 'Saved tender not found in your list.'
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

  return { saveTender, getSavedTenders, checkSaved, removeSavedTender };
}
