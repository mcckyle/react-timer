//File name: main.jsx
//Author: Kyle McColgan
//Date: 9 December 2026
//Description: This file contains the main entry point component for the React timer project.

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import App from "./App.jsx";
import { ThemeProvider } from "./context/ThemeContext.jsx";

import "./components/theme.css";
import "./index.css";

const rootElement = document.getElementById("root");

if (!rootElement)
{
  throw new Error("Unable to initialize Focus Timer: root element not found!");
}

createRoot(rootElement).render(
  <StrictMode>
    <ThemeProvider>
      <App />
    </ThemeProvider>
  </StrictMode>
);
