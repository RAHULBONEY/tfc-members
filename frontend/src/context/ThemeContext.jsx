import React, { createContext, useContext, useState, useEffect } from "react";

const ThemeContext = createContext();

export const THEMES = {

  light: {
    bg: "bg-slate-50",
    text: "text-slate-900",
    // was text-slate-500
    textMuted: "text-slate-600",
    card: "bg-white bg-none border border-slate-200 shadow-sm",
    border: "border-slate-200",
    navActive: "bg-orange-500 text-white shadow-sm",
    navInactive: "text-slate-600 hover:bg-slate-100",
    buttonPrimary: "bg-slate-900 text-white hover:bg-slate-800 shadow-sm",
    buttonGhost: "hover:bg-slate-100 text-slate-700",
    inputBg: "bg-white",
  },
  dark: {
    bg: "bg-zinc-950",
    text: "text-zinc-100",
    // was text-zinc-400
    textMuted: "text-zinc-300",
    card: "bg-zinc-900 bg-none border border-zinc-800 shadow-sm",
    border: "border-zinc-800",
    navActive: "bg-[#F8B319] text-zinc-950 font-bold shadow-sm",
    navInactive: "text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200",
    buttonPrimary: "bg-zinc-100 text-zinc-900 hover:bg-white shadow-sm",
    buttonGhost: "hover:bg-zinc-800 text-zinc-300",
    inputBg: "bg-zinc-900",
  }
};



export const ThemeProvider = ({ children }) => {
  const [mode, setMode] = useState("dark");

  const toggleTheme = () => {
    setMode(prev => (prev === "light" ? "dark" : "light"));
  };

  const theme = THEMES[mode];

  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove("light", "dark");
    root.classList.add(mode);

    if (mode === "dark") {
      document.body.classList.add("bg-zinc-950");
    } else {
      document.body.classList.remove("bg-zinc-950");
    }
  }, [mode]);

  return (
    <ThemeContext.Provider value={{ mode, theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
