import Resume from '../models/Resume.js';
import { deleteFile } from '../utils/uploader.js';

export const getActiveResume = async (req, res) => {
  try {
    let resume = await Resume.findOne({ isActive: true }).sort({ updatedAt: -1 });
    if (!resume) {
      resume = await Resume.findOne().sort({ updatedAt: -1 });
    }
    res.json({ success: true, data: resume });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const downloadActiveResume = async (req, res) => {
  try {
    let resume = await Resume.findOne({ isActive: true }).sort({ updatedAt: -1 });
    if (!resume) {
      resume = await Resume.findOne().sort({ updatedAt: -1 });
    }
    if (resume?.fileUrl) {
      return res.redirect(resume.fileUrl);
    }
    return res.status(404).json({ success: false, message: 'No active resume found' });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

export const getAllResumes = async (req, res) => {
  try {
    const resumes = await Resume.find().sort({ createdAt: -1 });
    res.json({ success: true, data: resumes });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const setResume = async (req, res) => {
  try {
    const { title, fileUrl, cloudinaryId, fileName, version } = req.body;
    
    // Automatically delete previous resume file(s) from Cloudinary / disk
    const previousResumes = await Resume.find({});
    for (const prev of previousResumes) {
      if (prev.fileUrl && prev.fileUrl !== fileUrl) {
        await deleteFile(prev.cloudinaryId || prev.fileUrl);
      }
    }

    // Keep only the active current resume in the database
    await Resume.deleteMany({});

    const newResume = await Resume.create({
      title: title || 'Pranav Bandagle - Resume',
      fileUrl,
      cloudinaryId,
      fileName: fileName || 'Pranav_Bandagle_Resume.pdf',
      version: version || 'Latest',
      isActive: true,
    });

    res.status(201).json({ success: true, data: newResume });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};
