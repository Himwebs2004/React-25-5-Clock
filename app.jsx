import React, { useState, useEffect, useRef } from "react";
import "./App.css";

const App = () => {
  const [breakLength, setBreakLength] = useState(5); // minutes
  const [sessionLength, setSessionLength] = useState(25); // minutes
  const [timeLeft, setTimeLeft] = useState(25 * 60); // seconds
  const [isRunning, setIsRunning] = useState(false);
  const [timerLabel, setTimerLabel] = useState("Session");
  const timerRef = useRef(null);
  const beepRef = useRef(null);

  // Format seconds to mm:ss
  const formatTime = (sec) => {
    const m = Math.floor(sec / 60).toString().padStart(2, "0");
    const s = (sec % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  // Start/Pause timer
  const handleStartStop = () => {
    if (isRunning) {
      clearInterval(timerRef.current);
      setIsRunning(false);
    } else {
      setIsRunning(true);
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    }
  };

  // Reset timer
  const handleReset = () => {
    clearInterval(timerRef.current);
    setIsRunning(false);
    setBreakLength(5);
    setSessionLength(25);
    setTimeLeft(25 * 60);
    setTimerLabel("Session");
    beepRef.current.pause();
    beepRef.current.currentTime = 0;
  };

  // Update break/session lengths
  const handleBreakChange = (amount) => {
    setBreakLength((prev) => {
      const newVal = prev + amount;
      if (newVal < 1 || newVal > 60) return prev;
      return newVal;
    });
  };

  const handleSessionChange = (amount) => {
    setSessionLength((prev) => {
      const newVal = prev + amount;
      if (newVal < 1 || newVal > 60) return prev;
      if (!isRunning) setTimeLeft(newVal * 60);
      return newVal;
    });
  };

  // Handle timer switch between Session and Break
  useEffect(() => {
    if (timeLeft < 0) {
      beepRef.current.play();
      if (timerLabel === "Session") {
        setTimerLabel("Break");
        setTimeLeft(breakLength * 60);
      } else {
        setTimerLabel("Session");
        setTimeLeft(sessionLength * 60);
      }
    }
  }, [timeLeft, breakLength, sessionLength, timerLabel]);

  // Cleanup interval on unmount
  useEffect(() => {
    return () => clearInterval(timerRef.current);
  }, []);

  return (
    <div className="App">
      <h1>25 + 5 Clock</h1>

      <div className="length-controls">
        <div>
          <h2 id="break-label">Break Length</h2>
          <button id="break-decrement" onClick={() => handleBreakChange(-1)}>-</button>
          <span id="break-length">{breakLength}</span>
          <button id="break-increment" onClick={() => handleBreakChange(1)}>+</button>
        </div>

        <div>
          <h2 id="session-label">Session Length</h2>
          <button id="session-decrement" onClick={() => handleSessionChange(-1)}>-</button>
          <span id="session-length">{sessionLength}</span>
          <button id="session-increment" onClick={() => handleSessionChange(1)}>+</button>
        </div>
      </div>

      <div className="timer">
        <h2 id="timer-label">{timerLabel}</h2>
        <span id="time-left">{formatTime(timeLeft)}</span>
      </div>

      <div className="controls">
        <button id="start_stop" onClick={handleStartStop}>{isRunning ? "Pause" : "Start"}</button>
        <button id="reset" onClick={handleReset}>Reset</button>
      </div>

      <audio
        id="beep"
        ref={beepRef}
        src="https://www.soundjay.com/button/beep-07.mp3"
        preload="auto"
      />
    </div>
  );
};

export default App;
