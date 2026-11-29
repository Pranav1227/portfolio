import Certification from '../models/Certification.js';
import { deleteFile } from '../utils/uploader.js';

export const getCertifications = async (req, res) => {
  try {
    const filter = req.admin ? {} : { isVisible: true };
    const sortParam = req.query.sort;
    let sortQuery = { order: 1 };
    if (sortParam === 'desc' || sortParam === 'year_desc') {
      sortQuery = { issueYear: -1, issueDate: -1, order: 1 };
    } else if (sortParam === 'asc' || sortParam === 'year_asc') {
      sortQuery = { issueYear: 1, issueDate: 1, order: 1 };
    }
    const certs = await Certification.find(filter).sort(sortQuery);
    res.json({ success: true, count: certs.length, data: certs });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const createCertification = async (req, res) => {
  try {
    const count = await Certification.countDocuments();
    const issueYear = req.body.issueYear || req.body.issueDate || '';
    const issueDate = req.body.issueDate || req.body.issueYear || '';
    const cert = await Certification.create({
      ...req.body,
      issueYear,
      issueDate,
      order: req.body.order ?? count,
    });
    res.status(201).json({ success: true, data: cert });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

export const updateCertification = async (req, res) => {
  try {
    const existingCert = await Certification.findById(req.params.id);
    if (!existingCert) {
      return res.status(404).json({ success: false, message: 'Certification not found.' });
    }

    // Auto-delete replaced certificate image
    if (req.body.certificateImage && existingCert.certificateImage && req.body.certificateImage !== existingCert.certificateImage) {
      await deleteFile(existingCert.certificateImage);
    }

    if (req.body.issueYear && !req.body.issueDate) {
      req.body.issueDate = req.body.issueYear;
    } else if (req.body.issueDate && !req.body.issueYear) {
      req.body.issueYear = req.body.issueDate;
    }

    const cert = await Certification.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    res.json({ success: true, data: cert });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

export const deleteCertification = async (req, res) => {
  try {
    const cert = await Certification.findById(req.params.id);
    if (!cert) {
      return res.status(404).json({ success: false, message: 'Certification not found.' });
    }

    if (cert.certificateImage) {
      await deleteFile(cert.certificateImage);
    }

    await Certification.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Certification deleted.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const reorderCertifications = async (req, res) => {
  try {
    const { items } = req.body;
    if (!Array.isArray(items)) {
      return res.status(400).json({ success: false, message: 'Invalid payload.' });
    }
    const updates = items.map(item =>
      Certification.findByIdAndUpdate(item.id, { order: item.order })
    );
    await Promise.all(updates);
    res.json({ success: true, message: 'Certifications reordered successfully.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
