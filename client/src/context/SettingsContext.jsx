import React, { createContext, useContext, useEffect, useState } from 'react';
import axios from 'axios';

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
      root.style.setProperty('--color-muted', s.textColor.length === 7 ? `${s.textColor}a0` : s.textColor);
      root.style.setProperty('--color-text-subtle', s.textColor.length === 7 ? `${s.textColor}66` : s.textColor);
    }
    if (s.surfaceColor) {
      root.style.setProperty('--color-surface', s.surfaceColor);
      root.style.setProperty('--color-surface-hover', `${s.surfaceColor}ee`);
      root.style.setProperty('--color-surface-subtle', `${s.surfaceColor}f8`);
    }
    if (s.borderColor) {
      root.style.setProperty('--color-border', s.borderColor);
      root.style.setProperty('--color-border-subtle', `${s.borderColor}99`);
    }
    if (s.accentColor) {
      root.style.setProperty('--color-accent', s.accentColor);
      root.style.setProperty('--color-accent-hover', s.accentColor);
      root.style.setProperty('--color-accent-muted', `${s.accentColor}24`);
      root.style.setProperty('--color-accent-subtle', `${s.accentColor}12`);
    }
  };

  useEffect(() => {
    // Apply cached colors immediately on first mount to prevent any color flash
    applyColors(settings);

    let isMounted = true;
    const fetchSettings = async () => {
      try {
        const res = await axios.get('/api/settings');
        if (isMounted && res.data && res.data.data) {
          const fetched = res.data.data;
          setSettings(prev => ({ ...prev, ...fetched }));
          applyColors(fetched);
          try {
            localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(fetched));
          } catch {}
        }
      } catch (err) {
        // Fallback cleanly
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
