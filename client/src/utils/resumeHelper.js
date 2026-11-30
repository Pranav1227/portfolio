/**
 * Utility to resolve Resume URLs for opening the live uploaded resume in a new tab.
 * Uses the live Cloudinary/Cloudflare URL directly without corrupting raw paths or falling back to hardcoded files.
 * On mobile browsers, direct raw PDF streams cause automatic file downloads instead of opening;
 * routing via Google Docs Viewer guarantees inline visual display on mobile without downloading.
 */

export const isAndroid = () => {
  if (typeof window === 'undefined') return false;
  return /Android/i.test(navigator.userAgent);
};

export const isIOS = () => {
  if (typeof window === 'undefined') return false;
  return /iPhone|iPad|iPod/i.test(navigator.userAgent);
};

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
      // Always store the clean direct URL in storage to prevent nested viewer chains
      const clean = getCleanDirectPdfUrl(url);
      sessionStorage.setItem('pranav_active_resume_url', clean || url);
    }
  } catch {}
};

/**
 * Strips any Google Docs or Drive viewer wrapper layers to retrieve the true direct PDF file URL.
 */
export const unwrapViewerUrl = (url) => {
  if (!url || typeof url !== 'string') return '';
  let curr = url.trim();
  while (curr.includes('docs.google.com/viewer') || curr.includes('drive.google.com/viewerng')) {
    const match = curr.match(/[?&]url=([^&]+)/);
    if (match && match[1]) {
      try {
        curr = decodeURIComponent(match[1]);
      } catch {
        break;
      }
    } else {
      break;
    }
  }
  return curr;
};

/**
 * Returns the sanitized direct file URL (stripping attachments or local relative prefixes).
 */
export const getCleanDirectPdfUrl = (fileUrl) => {
  if (!fileUrl || typeof fileUrl !== 'string') return '';
  let cleanUrl = unwrapViewerUrl(fileUrl);

  // Clean raw Cloudinary fl_attachment if present
  cleanUrl = cleanUrl.replace(/\/raw\/upload\/fl_attachment:[^/]+\//, '/raw/upload/');

  // Relative path on local/custom host
  if (cleanUrl.startsWith('/uploads/')) {
    const apiBase = import.meta.env.VITE_API_BASE_URL || '';
    if (apiBase && !apiBase.startsWith('/')) {
      cleanUrl = `${apiBase.replace(/\/+$/, '')}${cleanUrl}`;
    }
  }

  return cleanUrl;
};

/**
 * Resolves the optimal URL to view the resume in a new tab.
 * - On Android: Uses Google Docs Viewer to avoid involuntary background file download.
 * - On iOS & Desktop: Uses the native high-res PDF URL because iOS Safari & desktop browsers render PDFs directly.
 */
export const resolveResumeUrl = (fileUrl, { forceDirect = false } = {}) => {
  const directUrl = getCleanDirectPdfUrl(fileUrl);
  if (!directUrl) return '';

  if (forceDirect) return directUrl;

  // On Android devices, direct raw PDF streams force a file download dialog.
  // Using Google Docs Viewer renders the PDF directly inside a tab.
  if (isAndroid() && (directUrl.startsWith('http://') || directUrl.startsWith('https://'))) {
    return `https://docs.google.com/viewer?url=${encodeURIComponent(directUrl)}`;
  }

  // Fallback for generic mobile devices that are not iOS (e.g. mobile Chrome on other handhelds)
  if (isMobileDevice() && !isIOS() && (directUrl.startsWith('http://') || directUrl.startsWith('https://'))) {
    return `https://docs.google.com/viewer?url=${encodeURIComponent(directUrl)}`;
  }

  return directUrl;
};
