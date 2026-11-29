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

export const SettingsProvider = ({ children }) => {
  const [settings, setSettings] = useState(defaultSettings);
  const [loading, setLoading] = useState(true);

  const applyColors = (s) => {
    const root = document.documentElement;
    if (s.bgColor) {
      root.style.setProperty('--color-bg', s.bgColor);
      document.body.style.backgroundColor = s.bgColor;
    }
    if (s.textColor) {
      root.style.setProperty('--color-text', s.textColor);
      document.body.style.color = s.textColor;
    }
    if (s.surfaceColor) {
      root.style.setProperty('--color-surface', s.surfaceColor);
    }
    if (s.borderColor) {
      root.style.setProperty('--color-border', s.borderColor);
    }
    if (s.accentColor) {
      root.style.setProperty('--color-accent', s.accentColor);
      root.style.setProperty('--color-accent-muted', `${s.accentColor}24`);
      root.style.setProperty('--color-accent-subtle', `${s.accentColor}12`);
    }
  };

  useEffect(() => {
    let isMounted = true;
    const fetchSettings = async () => {
      try {
        const res = await axios.get('/api/settings');
        if (isMounted && res.data && res.data.data) {
          const fetched = res.data.data;
          setSettings(prev => ({ ...prev, ...fetched }));
          applyColors(fetched);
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
    setSettings(prev => ({ ...prev, ...newSettings }));
    applyColors(newSettings);
  };

  return (
    <SettingsContext.Provider value={{ settings, updateLocalSettings, loading }}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => useContext(SettingsContext);
