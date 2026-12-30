//File name: Timer.jsx
//Author: Kyle McColgan
//Date: 29 December 2026
//Description: This file contains the parent timer component for the timer React project.

import { useState, useEffect, useRef, useCallback } from "react";
import { useTimer } from "../../hooks/useTimer";
import { useAmbientEngine } from "../../hooks/useAmbientEngine";
import { useKeyboardShortcuts } from "../../hooks/useKeyboardShortcuts";
import { useCompletionSound } from "../../hooks/useCompletionSound";
import { useTheme } from "../../context/ThemeContext.jsx";

import TimerHeader from "../TimerHeader/TimerHeader.jsx";
import AmbientBackground from "../AmbientBackground/AmbientBackground.jsx";
import TimerDisplay from "../TimerDisplay/TimerDisplay.jsx";
import VisualTimer from "../VisualTimer/VisualTimer.jsx";
import TimerControls from "../TimerControls/TimerControls.jsx";
import "./Timer.css";

const COMPLETION_DURATION = 1100;

function Timer()
{
  const { duration, setDuration, timeLeft, visualTimeLeft, setTimeLeft, running, start, pause, reset, pastTimers, clearPastTimers } = useTimer();
  const { theme, toggleTheme } = useTheme();

  const [showHistory, setShowHistory] = useState(false);
  const [mode, setMode] = useState("digital"); //"digital" || "visual".
  const [completed, setCompleted] = useState(false);
  const previousTimeRef = useRef(timeLeft);
  const resetDisabled = timeLeft === duration && !running;
  const className = [
    "timer",
    running && "is-running",
    completed && "is-complete",
  ].filter(Boolean).join(" ");

  //The ambient engine intentionally receives both clocks:
  //timeLeft -> functional/display timer state.
  //visualTimeLeft -> continuous visual clock.
  const ambient = useAmbientEngine({ duration, timeLeft, visualTimeLeft, running });

  //Detect the transition from positive remaining time to zero.
  useEffect(() =>
  {
    const previousTime = previousTimeRef.current;

    //Track every change before evaluating the transition.
    previousTimeRef.current = timeLeft;

    if (timeLeft > 0)
    {
      setCompleted(false);
      return;
    }

    //Prevent repeated completion events.
    if (previousTime <= 0)
    {
      return;
    }

    setCompleted(true);

    //Auto-clear after animation window.
    const timeoutId = window.setTimeout(() =>
    {
      setCompleted(false);
    }, COMPLETION_DURATION);
    return () => window.clearTimeout(timeoutId);
  }, [timeLeft]);

  const handleSelectDuration = useCallback((value) =>
  {
    setDuration(value);
    setTimeLeft(value);
  }, [setDuration, setTimeLeft]);

  const toggleMode = useCallback(() =>
  {
    setMode((current) => current === "digital" ? "visual" : "digital");
  }, []);

  const toggleHistory = useCallback(() =>
  {
    setShowHistory((current) => !current);
  }, []);

  useKeyboardShortcuts({
    running,
    onStart: start,
    onPause: pause,
    onReset: reset,
    onToggleMode: toggleMode,
    onToggleHistory: toggleHistory,
  });

  useCompletionSound(completed);

  return (
    <section
      className={className}
      style={ambient.style}
      aria-label="Focus timer"
    >
      <AmbientBackground />
      <TimerHeader
        theme={theme}
        toggleTheme={toggleTheme}
        duration={duration}
        onSelectDuration={handleSelectDuration}
        mode={mode}
        setMode={setMode}
        pastTimers={pastTimers}
        clearPastTimers={clearPastTimers}
        showHistory={showHistory}
        setShowHistory={setShowHistory}
      />

      <div className="stage">
        <section className="displayRegion" aria-label="Time remaining">
          {mode === "digital"
            ? <TimerDisplay timeLeft={timeLeft} />
            : <VisualTimer progress={ambient.progress} />
          }
        </section>
        <section className="controlsRegion" aria-label="Playback controls">
          <TimerControls
            running={running}
            onStart={start}
            onPause={pause}
            onReset={reset}
            resetDisabled={resetDisabled}
          />
        </section>
        <p className="timer-shortcuts">
          <kbd>Space</kbd> Start / Pause
          <kbd>R</kbd> Reset
          <kbd>M</kbd> Mode
        </p>
      </div>
    </section>
  );
};

export default Timer;
