import React, { createContext, useContext, useEffect, useState } from 'react';
import { getSettings } from '../services/api';

const defaultSettings = {
  siteTitle: 'Pranav Bandagle — Full Stack MERN & Java Developer',
  tagline: 'MERN Stack & Java Full Stack Developer based in Mumbai, India',
  accentColor: '#8A6A3B',
  bgColor: '#F6F4EF',
  textColor: '#16181B',
  surfaceColor: '#FFFFFF',
  borderColor: '#E3DFD6',
  footerText: 'Crafted with precision, clean architecture, and editorial minimalism.',
  seoDescription: 'Pranav Bandagle - Full Stack MERN & Java Developer based in Mumbai, India. Building scalable, resilient, production-grade web systems.',
  themeDefault: 'light'
};

const SettingsContext = createContext({
  settings: defaultSettings,
  updateLocalSettings: () => {},
  loading: false
});

const SETTINGS_STORAGE_KEY = 'pranav_portfolio_settings';

const getStoredSettings = () => {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (raw) return { ...defaultSettings, ...JSON.parse(raw) };
  } catch {}
  return defaultSettings;
};

const hexToRgba = (hex, alpha) => {
  if (!hex || typeof hex !== 'string') return '';
  let clean = hex.replace('#', '').trim();
  if (clean.length === 3) {
    clean = clean.split('').map(c => c + c).join('');
  }
  if (clean.length !== 6) return hex;
  const num = parseInt(clean, 16);
  if (isNaN(num)) return hex;
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};

export const SettingsProvider = ({ children }) => {
  const [settings, setSettings] = useState(getStoredSettings);
  const [loading, setLoading] = useState(false);

  const applyColors = (s) => {
    if (!s) return;
    const root = document.documentElement;
    if (s.bgColor) {
      root.style.setProperty('--color-bg', s.bgColor);
      document.body.style.backgroundColor = s.bgColor;
    }
    if (s.textColor) {
      root.style.setProperty('--color-text', s.textColor);
      document.body.style.color = s.textColor;
      // Derive readable muted and subtle text colors dynamically
      root.style.setProperty('--color-muted', hexToRgba(s.textColor, 0.65));
      root.style.setProperty('--color-text-subtle', hexToRgba(s.textColor, 0.45));
    }
    if (s.surfaceColor) {
      root.style.setProperty('--color-surface', s.surfaceColor);
      root.style.setProperty('--color-surface-hover', hexToRgba(s.surfaceColor, 0.95));
      root.style.setProperty('--color-surface-subtle', hexToRgba(s.surfaceColor, 0.98));
    }
    if (s.borderColor) {
      root.style.setProperty('--color-border', s.borderColor);
      root.style.setProperty('--color-border-subtle', hexToRgba(s.borderColor, 0.6));
    }
    if (s.accentColor) {
      root.style.setProperty('--color-accent', s.accentColor);
      root.style.setProperty('--color-accent-hover', s.accentColor);
      root.style.setProperty('--color-accent-muted', hexToRgba(s.accentColor, 0.14));
      root.style.setProperty('--color-accent-subtle', hexToRgba(s.accentColor, 0.07));
    }
  };

  useEffect(() => {
    // Apply cached colors immediately on first mount to prevent any color flash
    applyColors(settings);

    let isMounted = true;
    const fetchSettings = async () => {
      try {
        const res = await getSettings();
        if (isMounted && res.data && res.data.data) {
          const fetched = res.data.data;
          setSettings(prev => ({ ...prev, ...fetched }));
          applyColors(fetched);
          try {
            localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(fetched));
          } catch {}
        }
      } catch (err) {
        console.warn('Could not sync theme settings from backend:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchSettings();
    return () => {
      isMounted = false;
    };
  }, []);

  const updateLocalSettings = (newSettings) => {
    setSettings(prev => {
      const merged = { ...prev, ...newSettings };
      try {
        localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(merged));
      } catch {}
      return merged;
    });
    applyColors(newSettings);
  };

  return (
    <SettingsContext.Provider value={{ settings, updateLocalSettings, loading }}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => useContext(SettingsContext);
