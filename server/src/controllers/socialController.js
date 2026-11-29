import SocialLink from '../models/SocialLink.js';

export const getSocials = async (req, res) => {
  try {
    const filter = req.admin ? {} : { isVisible: true };
    const socials = await SocialLink.find(filter).sort({ order: 1 });
    res.json({ success: true, count: socials.length, data: socials });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const createSocial = async (req, res) => {
  try {
    const count = await SocialLink.countDocuments();
    const social = await SocialLink.create({
      ...req.body,
      order: req.body.order ?? count,
    });
    res.status(201).json({ success: true, data: social });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

export const updateSocial = async (req, res) => {
  try {
    const social = await SocialLink.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!social) {
      return res.status(404).json({ success: false, message: 'Social link not found.' });
    }
    res.json({ success: true, data: social });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

export const deleteSocial = async (req, res) => {
  try {
    const social = await SocialLink.findByIdAndDelete(req.params.id);
    if (!social) {
      return res.status(404).json({ success: false, message: 'Social link not found.' });
    }
    res.json({ success: true, message: 'Social link deleted.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const reorderSocials = async (req, res) => {
  try {
    const { items } = req.body;
    if (!Array.isArray(items)) {
      return res.status(400).json({ success: false, message: 'Invalid payload.' });
    }
    const updates = items.map(item =>
      SocialLink.findByIdAndUpdate(item.id, { order: item.order })
    );
    await Promise.all(updates);
    res.json({ success: true, message: 'Socials reordered successfully.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
