/**
 * Utility to resolve Resume URLs for opening the live uploaded resume in a new tab.
 * Uses the live Cloudinary/Cloudflare URL directly without corrupting raw paths or falling back to hardcoded files.
 */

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

export const resolveResumeUrl = (fileUrl) => {
  if (!fileUrl || typeof fileUrl !== 'string') return '';

  // Direct Cloudinary or Cloudflare CDN URL: return clean URL to view in browser tab
  if (fileUrl.startsWith('http://') || fileUrl.startsWith('https://')) {
    // Ensure no fl_attachment artifact was previously stored
    return fileUrl.replace(/\/raw\/upload\/fl_attachment:[^/]+\//, '/raw/upload/');
  }

  // Relative path on local/custom host
  if (fileUrl.startsWith('/uploads/')) {
    const apiBase = import.meta.env.VITE_API_BASE_URL || '';
    if (apiBase && !apiBase.startsWith('/')) {
      return `${apiBase.replace(/\/+$/, '')}${fileUrl}`;
    }
  }

  return fileUrl;
};
