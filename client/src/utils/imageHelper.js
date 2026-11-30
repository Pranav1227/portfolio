/**
 * Utility to optimize image delivery (Cloudinary, Unsplash, etc.)
 * Dynamically converts Cloudinary raw image delivery to auto-format (WebP/AVIF),
 * auto-quality compression, and responsive width caps to prevent multi-megabyte payload delays.
 */
export const optimizeImageUrl = (url, { width = 1200, quality = 'auto', format = 'auto' } = {}) => {
  if (!url || typeof url !== 'string') return '';

  // Cloudinary image delivery optimization
  if (url.includes('res.cloudinary.com') && url.includes('/image/upload/')) {
    // Avoid double-inserting if already transformed
    if (!url.includes('/image/upload/f_') && !url.includes('/image/upload/q_') && !url.includes('/image/upload/w_')) {
      const transform = `f_${format},q_${quality}${width ? `,w_${width},c_limit` : ''}`;
      return url.replace('/image/upload/', `/image/upload/${transform}/`);
    }
    return url;
  }

  // Unsplash URL optimization
  if (url.includes('images.unsplash.com')) {
    const hasParams = url.includes('?');
    const base = hasParams ? url.split('?')[0] : url;
    return `${base}?auto=format&fit=crop&q=80&w=${width || 1200}`;
  }

  return url;
};
