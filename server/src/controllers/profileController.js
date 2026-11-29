import Profile from '../models/Profile.js';
import { deleteFile } from '../utils/uploader.js';

export const getProfile = async (req, res) => {
  try {
    const profile = await Profile.findOne();
    res.json({ success: true, data: profile || null });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const updateProfile = async (req, res) => {
  try {
    let profile = await Profile.findOne();
    if (!profile) {
      profile = new Profile(req.body);
    } else {
      // Auto-delete replaced profile picture
      if (req.body.profileImage && profile.profileImage && req.body.profileImage !== profile.profileImage) {
        await deleteFile(profile.profileImage);
      }
      Object.assign(profile, req.body);
    }
    await profile.save();
    res.json({ success: true, message: 'Profile updated successfully.', data: profile });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
