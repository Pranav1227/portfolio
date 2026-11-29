import Project from '../models/Project.js';
import { deleteFile } from '../utils/uploader.js';

export const getProjects = async (req, res) => {
  try {
    const { featured } = req.query;
    const filter = {};
    
    // If not admin, restrict to isVisible
    if (!req.admin) {
      filter.isVisible = true;
    }
    if (featured === 'true') {
      filter.featured = true;
    }

    const projects = await Project.find(filter).sort({ order: 1, createdAt: -1 });
    res.json({ success: true, count: projects.length, data: projects });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const getProjectBySlug = async (req, res) => {
  try {
    const { slug } = req.params;
    const project = await Project.findOne({ slug: slug.toLowerCase() });

    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found.' });
    }

    // Find next and previous projects for navigation
    const allProjects = await Project.find({ isVisible: true }).sort({ order: 1, createdAt: -1 });
    const currentIndex = allProjects.findIndex(p => p.slug === project.slug);
    
    const prevProject = currentIndex > 0 ? {
      title: allProjects[currentIndex - 1].title,
      slug: allProjects[currentIndex - 1].slug,
    } : null;

    const nextProject = currentIndex < allProjects.length - 1 ? {
      title: allProjects[currentIndex + 1].title,
      slug: allProjects[currentIndex + 1].slug,
    } : null;

    res.json({
      success: true,
      data: project,
      navigation: {
        prev: prevProject,
        next: nextProject,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const createProject = async (req, res) => {
  try {
    const count = await Project.countDocuments();
    let { slug, title } = req.body;
    
    if (!slug && title) {
      slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    }

    const project = await Project.create({
      ...req.body,
      slug,
      order: req.body.order ?? count,
    });
    res.status(201).json({ success: true, data: project });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

export const updateProject = async (req, res) => {
  try {
    const existingProject = await Project.findById(req.params.id);
    if (!existingProject) {
      return res.status(404).json({ success: false, message: 'Project not found.' });
    }

    // Auto-delete removed images from Cloudinary / disk
    if (req.body.images && Array.isArray(req.body.images)) {
      const newUrls = new Set(req.body.images.map(img => img.url).filter(Boolean));
      if (existingProject.images && Array.isArray(existingProject.images)) {
        for (const oldImg of existingProject.images) {
          if (oldImg.url && !newUrls.has(oldImg.url)) {
            await deleteFile(oldImg.url);
          }
        }
      }
    }

    const project = await Project.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    res.json({ success: true, data: project });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

export const deleteProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found.' });
    }

    // Delete all project gallery images from Cloudinary / disk
    if (project.images && Array.isArray(project.images)) {
      for (const img of project.images) {
        if (img.url) {
          await deleteFile(img.url);
        }
      }
    }

    await Project.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Project deleted successfully.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const reorderProjects = async (req, res) => {
  try {
    const { items } = req.body;
    if (!Array.isArray(items)) {
      return res.status(400).json({ success: false, message: 'Invalid payload.' });
    }

    const updates = items.map(item =>
      Project.findByIdAndUpdate(item.id, { order: item.order })
    );
    await Promise.all(updates);

    res.json({ success: true, message: 'Projects reordered successfully.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
