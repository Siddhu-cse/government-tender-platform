import {
  createBusinessProfileDocument,
  normalizeBusinessProfileFields
} from '../models/BusinessProfile.js';

const publicProfileProjection = { _id: 0 };
const editableFields = [
  'businessName',
  'ownerName',
  'email',
  'phone',
  'category',
  'products',
  'state',
  'city',
  'udyamNumber',
  'description'
];

export function createBusinessProfileController(getDatabase) {
  const getMyProfile = async (req, res, next) => {
    const database = getDatabase();

    if (!database) {
      return res.status(503).json({
        success: false,
        message: 'Database is unavailable. Please try again later.'
      });
    }

    try {
      const profile = await database.collection('businessProfiles').findOne(
        { user: req.user.id },
        { projection: publicProfileProjection }
      );

      if (!profile) {
        return res.status(404).json({
          success: false,
          message: 'Business profile not found.'
        });
      }

      return res.json({ success: true, profile });
    } catch (error) {
      return next(error);
    }
  };

  const createMyProfile = async (req, res, next) => {
    const database = getDatabase();

    if (!database) {
      return res.status(503).json({
        success: false,
        message: 'Database is unavailable. Please try again later.'
      });
    }

    let profile;

    try {
      profile = createBusinessProfileDocument({
        ...req.body,
        userId: req.user.id
      });
    } catch (error) {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }

    try {
      await database.collection('businessProfiles').insertOne(profile);

      return res.status(201).json({
        success: true,
        message: 'Business profile saved successfully.',
        profile
      });
    } catch (error) {
      if (error.code === 11000) {
        return res.status(409).json({
          success: false,
          message: 'A business profile already exists for this account.'
        });
      }

      return next(error);
    }
  };

  const updateMyProfile = async (req, res, next) => {
    const database = getDatabase();

    if (!database) {
      return res.status(503).json({
        success: false,
        message: 'Database is unavailable. Please try again later.'
      });
    }

    try {
      const profiles = database.collection('businessProfiles');
      const currentProfile = await profiles.findOne({ user: req.user.id });

      if (!currentProfile) {
        return res.status(404).json({
          success: false,
          message: 'Business profile not found.'
        });
      }

      if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
        return res.status(400).json({
          success: false,
          message: 'Business profile updates must be a JSON object.'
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
          message: 'Provide at least one business profile field to update.'
        });
      }

      let fields;

      try {
        fields = normalizeBusinessProfileFields({ ...currentProfile, ...updates });
      } catch (error) {
        return res.status(400).json({
          success: false,
          message: error.message
        });
      }

      const profile = await database.collection('businessProfiles').findOneAndUpdate(
        { user: req.user.id },
        { $set: { ...fields, updatedAt: new Date() } },
        {
          returnDocument: 'after',
          includeResultMetadata: false,
          projection: publicProfileProjection
        }
      );

      if (!profile) {
        return res.status(404).json({
          success: false,
          message: 'Business profile not found.'
        });
      }

      return res.json({
        success: true,
        message: 'Business profile updated successfully.',
        profile
      });
    } catch (error) {
      return next(error);
    }
  };

  return { getMyProfile, createMyProfile, updateMyProfile };
}
