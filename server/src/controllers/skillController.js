import Skill from '../models/Skill.js';

export const getSkills = async (req, res) => {
  try {
    const filter = req.admin ? {} : { isVisible: true };
    const skills = await Skill.find(filter).sort({ order: 1 });
    res.json({ success: true, count: skills.length, data: skills });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const createSkill = async (req, res) => {
  try {
    const count = await Skill.countDocuments();
    const skill = await Skill.create({
      ...req.body,
      order: req.body.order ?? count,
    });
    res.status(201).json({ success: true, data: skill });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

export const updateSkill = async (req, res) => {
  try {
    const skill = await Skill.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!skill) {
      return res.status(404).json({ success: false, message: 'Skill category not found.' });
    }
    res.json({ success: true, data: skill });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

export const deleteSkill = async (req, res) => {
  try {
    const skill = await Skill.findByIdAndDelete(req.params.id);
    if (!skill) {
      return res.status(404).json({ success: false, message: 'Skill category not found.' });
    }
    res.json({ success: true, message: 'Skill category deleted successfully.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const reorderSkills = async (req, res) => {
  try {
    const { items } = req.body;
    if (!Array.isArray(items)) {
      return res.status(400).json({ success: false, message: 'Invalid payload.' });
    }
    const updates = items.map(item =>
      Skill.findByIdAndUpdate(item.id, { order: item.order })
    );
    await Promise.all(updates);
    res.json({ success: true, message: 'Skills reordered successfully.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
