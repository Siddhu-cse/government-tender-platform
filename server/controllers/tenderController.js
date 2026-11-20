import { createTenderDocument } from '../models/Tender.js';

const editableFields = [
  'title',
  'department',
  'category',
  'description',
  'location',
  'estimatedValue',
  'publishDate',
  'closingDate',
  'requirements',
  'sourceUrl',
  'sourceType',
  'lastCheckedAt',
  'status'
];

export function createTenderController(getDatabase) {
  const createTender = async (req, res, next) => {
    const database = getDatabase();

    if (!database) {
      return res.status(503).json({
        success: false,
        message: 'Database is unavailable. Please try again later.'
      });
    }

    let tender;

    try {
      tender = createTenderDocument({
        ...req.body,
        createdBy: req.user?.id
      });
    } catch (error) {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }

    try {
      await database.collection('tenders').insertOne(tender);

      return res.status(201).json({
        success: true,
        message: 'Tender created successfully.',
        tender
      });
    } catch (error) {
      return next(error);
    }
  };

  const getAllTenders = async (req, res, next) => {
    const database = getDatabase();

    if (!database) {
      return res.status(503).json({
        success: false,
        message: 'Database is unavailable. Please try again later.'
      });
    }

    try {
      const { search = '', category = '', state = '' } = req.query;
      const normalizedSearch = String(search).trim();
      const normalizedCategory = String(category).trim();
      const normalizedState = String(state).trim();
      const filter = {};

      if (normalizedSearch) {
        const escapedSearch = normalizedSearch.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const searchPattern = new RegExp(escapedSearch, 'i');
        filter.$or = [
          { title: searchPattern },
          { category: searchPattern },
          { department: searchPattern },
          { description: searchPattern }
        ];
      }

      if (normalizedCategory) {
        filter.category = new RegExp(
          `^${normalizedCategory.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`,
          'i'
        );
      }

      if (normalizedState) {
        filter.location = new RegExp(
          normalizedState.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
          'i'
        );
      }

      const tenders = await database.collection('tenders')
        .find(filter, { projection: { _id: 0 } })
        .sort({ createdAt: -1 })
        .toArray();

      return res.status(200).json({
        success: true,
        count: tenders.length,
        tenders
      });
    } catch (error) {
      return next(error);
    }
  };

  const getTenderById = async (req, res, next) => {
    const database = getDatabase();

    if (!database) {
      return res.status(503).json({
        success: false,
        message: 'Database is unavailable. Please try again later.'
      });
    }

    try {
      const tender = await database.collection('tenders').findOne(
        { id: req.params.id },
        { projection: { _id: 0 } }
      );

      if (!tender) {
        return res.status(404).json({
          success: false,
          message: 'Tender not found.'
        });
      }

      return res.status(200).json({ success: true, tender });
    } catch (error) {
      return next(error);
    }
  };

  const updateTender = async (req, res, next) => {
    const database = getDatabase();

    if (!database) {
      return res.status(503).json({
        success: false,
        message: 'Database is unavailable. Please try again later.'
      });
    }

    if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
      return res.status(400).json({
        success: false,
        message: 'Tender updates must be a JSON object.'
      });
    }

    const updates = Object.fromEntries(
      editableFields
        .filter((field) => Object.hasOwn(req.body, field))
        .map((field) => [field, req.body[field]])
    );

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Provide at least one tender field to update.'
      });
    }

    try {
      const collection = database.collection('tenders');
      const existingTender = await collection.findOne({ id: req.params.id });

      if (!existingTender) {
        return res.status(404).json({
          success: false,
          message: 'Tender not found.'
        });
      }

      let validatedTender;

      try {
        validatedTender = createTenderDocument({ ...existingTender, ...updates });
      } catch (error) {
        return res.status(400).json({
          success: false,
          message: error.message
        });
      }

      const validatedUpdates = Object.fromEntries(
        editableFields.map((field) => [field, validatedTender[field]])
      );

      const tender = await collection.findOneAndUpdate(
        { id: req.params.id },
        { $set: { ...validatedUpdates, updatedAt: new Date() } },
        {
          returnDocument: 'after',
          includeResultMetadata: false,
          projection: { _id: 0 }
        }
      );

      if (!tender) {
        return res.status(404).json({
          success: false,
          message: 'Tender not found.'
        });
      }

      return res.status(200).json({
        success: true,
        message: 'Tender updated successfully.',
        tender
      });
    } catch (error) {
      return next(error);
    }
  };

  const deleteTender = async (req, res, next) => {
    const database = getDatabase();

    if (!database) {
      return res.status(503).json({
        success: false,
        message: 'Database is unavailable. Please try again later.'
      });
    }

    try {
      const result = await database.collection('tenders').deleteOne({
        id: req.params.id
      });

      if (result.deletedCount === 0) {
        return res.status(404).json({
          success: false,
          message: 'Tender not found.'
        });
      }

      return res.status(200).json({
        success: true,
        message: 'Tender deleted successfully.'
      });
    } catch (error) {
      return next(error);
    }
  };

  return {
    createTender,
    getAllTenders,
    getTenderById,
    updateTender,
    deleteTender
  };
}
