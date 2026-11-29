import CustomCommand from '../models/CustomCommand.js';

// GET /api/commands - Public endpoint for Terminal to fetch visible commands
export const getVisibleCommands = async (req, res) => {
  try {
    const commands = await CustomCommand.find({ isVisible: true }).sort({ order: 1 });
    res.json({ success: true, count: commands.length, data: commands });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/commands/admin - Admin endpoint to fetch all commands
export const getAllCommands = async (req, res) => {
  try {
    const commands = await CustomCommand.find().sort({ order: 1 });
    res.json({ success: true, count: commands.length, data: commands });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/commands - Admin create command
export const createCommand = async (req, res) => {
  try {
    const { name, alias, description, output, category, isVisible } = req.body;
    
    // Normalize command name and alias
    const normalizedName = (name || '').trim().toLowerCase();
    const normalizedAlias = (alias || '').trim().toLowerCase();

    const existing = await CustomCommand.findOne({ name: normalizedName });
    if (existing) {
      return res.status(400).json({ success: false, message: `Command "${normalizedName}" already exists.` });
    }

    const count = await CustomCommand.countDocuments();
    const command = await CustomCommand.create({
      name: normalizedName,
      alias: normalizedAlias,
      description: description?.trim(),
      output: output?.trim(),
      category: category?.trim() || 'Custom',
      isVisible: isVisible !== undefined ? isVisible : true,
      order: count,
    });

    res.status(201).json({ success: true, data: command });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// PUT /api/commands/:id - Admin update command
export const updateCommand = async (req, res) => {
  try {
    const updateData = { ...req.body };
    if (updateData.name) updateData.name = updateData.name.trim().toLowerCase();
    if (updateData.alias) updateData.alias = updateData.alias.trim().toLowerCase();

    const command = await CustomCommand.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true,
    });

    if (!command) {
      return res.status(404).json({ success: false, message: 'Command not found.' });
    }

    res.json({ success: true, data: command });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// DELETE /api/commands/:id - Admin delete command
export const deleteCommand = async (req, res) => {
  try {
    const command = await CustomCommand.findByIdAndDelete(req.params.id);
    if (!command) {
      return res.status(404).json({ success: false, message: 'Command not found.' });
    }
    res.json({ success: true, message: 'Command deleted successfully.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
