import { createBusinessProfileController } from './businessProfileController.js';

export function createBusinessController(getDatabase) {
  const {
    createMyProfile,
    getMyProfile,
    updateMyProfile
  } = createBusinessProfileController(getDatabase);

  return {
    createProfile: createMyProfile,
    getProfile: getMyProfile,
    updateProfile: updateMyProfile
  };
}
