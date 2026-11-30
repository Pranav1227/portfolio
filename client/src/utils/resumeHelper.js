/**
 * Utility to resolve Resume URLs for opening the live uploaded resume in a new tab.
 * Uses the live Cloudinary/Cloudflare URL directly without corrupting raw paths or falling back to hardcoded files.
 * On mobile browsers, direct raw PDF streams cause automatic file downloads instead of opening;
 * routing via Google Docs Viewer guarantees inline visual display on mobile without downloading.
 */

export const isMobileDevice = () => {
  if (typeof window === 'undefined') return false;
  return (
    /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) ||
    window.innerWidth < 768
  );
};

export const getCachedResumeUrl = () => {
  try {
    return sessionStorage.getItem('pranav_active_resume_url') || '';
  } catch {
    return '';
  }
};

export const setCachedResumeUrl = (url) => {
  try {
    if (url && typeof url === 'string') {
      sessionStorage.setItem('pranav_active_resume_url', url);
    }
  } catch {}
};

export const resolveResumeUrl = (fileUrl, { forceDirect = false } = {}) => {
  if (!fileUrl || typeof fileUrl !== 'string') return '';

  // Clean raw Cloudinary URL
  let cleanUrl = fileUrl.replace(/\/raw\/upload\/fl_attachment:[^/]+\//, '/raw/upload/');

  // Relative path on local/custom host
  if (cleanUrl.startsWith('/uploads/')) {
    const apiBase = import.meta.env.VITE_API_BASE_URL || '';
    if (apiBase && !apiBase.startsWith('/')) {
      cleanUrl = `${apiBase.replace(/\/+$/, '')}${cleanUrl}`;
    }
  }

  // On mobile devices, direct raw PDF links trigger an involuntary file download.
  // Using Google Docs Viewer renders the PDF directly inside the browser tab without downloading.
  if (!forceDirect && isMobileDevice() && (cleanUrl.startsWith('http://') || cleanUrl.startsWith('https://'))) {
    return `https://docs.google.com/viewer?url=${encodeURIComponent(cleanUrl)}`;
  }

  return cleanUrl;
};
