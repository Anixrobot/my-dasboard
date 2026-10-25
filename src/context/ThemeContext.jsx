import React, { createContext, useContext, useState, useEffect } from 'react';

export const ThemeContext = createContext();

export function ThemeProvider({ children }) {
  const [themeMode, setThemeMode] = useState(() => {
    return localStorage.getItem('aeux_theme_mode') || 'forest';
  });

  useEffect(() => {
    localStorage.setItem('aeux_theme_mode', themeMode);
    // Set data-theme attribute on document root for potential global css
    document.documentElement.setAttribute('data-theme', themeMode);
  }, [themeMode]);

  const toggleTheme = () => {
    setThemeMode((prev) => (prev === 'forest' ? 'midnight' : 'forest'));
  };

  const isMidnight = themeMode === 'midnight';

  return (
    <ThemeContext.Provider value={{ themeMode, setThemeMode, toggleTheme, isMidnight }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}

