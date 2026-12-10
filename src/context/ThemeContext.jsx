//File name: ThemeContext.jsx
//Author: Kyle McColgan
//Date: 9 December 2026
//Description: This file contains the theming context component for the timer React project.

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, useLayoutEffect } from "react";

const ThemeContext = createContext(undefined);
const THEME_STORAGE_KEY = "timer-theme";
const DARK_MEDIA_QUERY = "(prefers-color-scheme: dark)";
const THEMES = Object.freeze({
  LIGHT: "light",
  DARK: "dark"
});
const THEME_COLORS = Object.freeze({
  light: "#f3f7fc",
  dark: "#060916"
});

function getSystemTheme()
{
  if (typeof window === "undefined")
  {
    return THEMES.DARK;
  }

  return window.matchMedia?.(DARK_MEDIA_QUERY)?.matches ? THEMES.DARK : THEMES.LIGHT;
}

function getInitialTheme()
{
  try
  {
    const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);

    if ((savedTheme === THEMES.LIGHT) || (savedTheme === THEMES.DARK))
    {
      return {
        theme: savedTheme,
        manual: true
      };
    }
  }
  catch
  {
    //Local storage unavailable...
  }

  return {
    theme: getSystemTheme(),
    manual: false
  };
}

function applyTheme(theme)
{
  const root = document.documentElement;

  root.dataset.theme = theme;

  //Keep browser chrome synchronized with the application.
  const themeColor = THEME_COLORS[theme];
  document
    .querySelectorAll('meta[name="theme-color"]')
    .forEach(meta =>
    {
      meta.content = themeColor;
    });
}

function saveTheme(theme)
{
  try
  {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  }
  catch
  {
    //Theme selection remains functional without persistence.
  }
}

export function ThemeProvider({ children })
{
  const [initialTheme] = useState(getInitialTheme);
  const [theme, setTheme] = useState(initialTheme.theme);
  const hasManualTheme = useRef(initialTheme.manual);

  //Synchronize the document with React state.
  useLayoutEffect(() =>
  {
    applyTheme(theme);
  }, [theme]);

  //Toggle and persist the selected theme.
  const toggleTheme = useCallback(() =>
  {
    const nextTheme = theme === THEMES.DARK ? THEMES.LIGHT : THEMES.DARK;
    hasManualTheme.current = true;
    saveTheme(nextTheme);
    setTheme(nextTheme);
  }, [theme]);

  //Follow operating-system preferences until
  //the user explicitly selects an application theme.
  useEffect(() =>
  {
    if (hasManualTheme.current)
    {
      return;
    }

    const media = window.matchMedia?.(DARK_MEDIA_QUERY);

    if (!media)
    {
      return;
    }

    const handleSystemTheme = event =>
    {
      if (hasManualTheme.current)
      {
        return;
      }
      setTheme(event.matches ? THEMES.DARK : THEMES.LIGHT);
    };

    //Modern browser support.
    if (media.addEventListener)
    {
      media.addEventListener("change", handleSystemTheme);

      return () => media.removeEventListener("change", handleSystemTheme);
    }

    //Legacy browser support.
    if (media.addListener)
    {
      media.addListener(handleSystemTheme);
      return () => media.removeListener(handleSystemTheme);
    }
  }, []);

  const value = useMemo(
    () => ({
      theme,
      toggleTheme
    }), [theme, toggleTheme]
  );

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};

export function useTheme()
{
  const context = useContext(ThemeContext);

  if (!context)
  {
    throw new Error("useTheme must be used inside ThemeProvider.");
  }

  return context;
}
