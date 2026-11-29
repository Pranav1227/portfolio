import Experience from '../models/Experience.js';

export const getExperiences = async (req, res) => {
  try {
    const filter = req.admin ? {} : { isVisible: true };
    const experiences = await Experience.find(filter).sort({ order: 1, createdAt: -1 });
    res.json({ success: true, count: experiences.length, data: experiences });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const createExperience = async (req, res) => {
  try {
    const count = await Experience.countDocuments();
    const experience = await Experience.create({
      ...req.body,
      order: req.body.order ?? count,
    });
    res.status(201).json({ success: true, data: experience });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

export const updateExperience = async (req, res) => {
  try {
    const experience = await Experience.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!experience) {
      return res.status(404).json({ success: false, message: 'Experience item not found.' });
    }
    res.json({ success: true, data: experience });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

export const deleteExperience = async (req, res) => {
  try {
    const experience = await Experience.findByIdAndDelete(req.params.id);
    if (!experience) {
      return res.status(404).json({ success: false, message: 'Experience item not found.' });
    }
    res.json({ success: true, message: 'Experience deleted successfully.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const reorderExperiences = async (req, res) => {
  try {
    const { items } = req.body; // array of { id, order }
    if (!Array.isArray(items)) {
      return res.status(400).json({ success: false, message: 'Invalid payload. Array required.' });
    }

    const updates = items.map(item =>
      Experience.findByIdAndUpdate(item.id, { order: item.order })
    );
    await Promise.all(updates);

    res.json({ success: true, message: 'Reordered successfully.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
