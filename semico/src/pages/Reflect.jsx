// src/pages/Reflect.jsx
import { useEffect, useState } from "react";
import Card from "../components/Card.jsx";
import ModuleHeader from "../components/ModuleHeader";

// mascot png (top-right)
import BreathPng from "../assets/Breath.png";

// NEW: semi head shape for the timer background
import ButtonPng from "../assets/Button.png";

const REFLECTION_RESPONSES_KEY = "semico_reflection_responses";
const REFLECTION_HISTORY_KEY = "semico_reflection_history";
const TOTAL_PROMPTS = 3;

// simple breathing patterns (you can tweak the text later)
const BREATHING_PATTERNS = [
  {
    id: "478",
    name: "4–7–8 Breathing",
    description:
      "Inhale for 4, hold for 7, exhale for 8. Calm your nervous system.",
    pattern: [
      { phase: "Breathe in", seconds: 4 },
      { phase: "Hold", seconds: 7 },
      { phase: "Breathe out", seconds: 8 },
    ],
  },
  {
    id: "box",
    name: "Box Breathing",
    description: "Inhale, hold, exhale, hold – all for 4 seconds.",
    pattern: [
      { phase: "Breathe in", seconds: 4 },
      { phase: "Hold", seconds: 4 },
      { phase: "Breathe out", seconds: 4 },
      { phase: "Hold", seconds: 4 },
    ],
  },
  {
    id: "calm",
    name: "Soft Calm Breathing",
    description: "Gentle, steady breathing to soften tension.",
    pattern: [
      { phase: "Breathe in", seconds: 5 },
      { phase: "Breathe out", seconds: 5 },
    ],
  },
];

function getTodayKey() {
  return new Date().toISOString().slice(0, 10);
}

export default function Reflect() {
  const todayKey = getTodayKey();

  // breathing state
  const [activePatternId, setActivePatternId] = useState("478");
  const [isBreathing, setIsBreathing] = useState(false);
  const [phaseIndex, setPhaseIndex] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(
    BREATHING_PATTERNS[0].pattern[0].seconds
  );

  // reflection responses: 3 prompts
  const [responses, setResponses] = useState({
    1: "",
    2: "",
    3: "",
  });

  // 📝 load saved responses for today (if any)
  useEffect(() => {
    try {
      const saved = localStorage.getItem(REFLECTION_RESPONSES_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.date === todayKey && parsed.responses) {
          setResponses(parsed.responses);
        }
      }
    } catch (err) {
      console.error("Error loading reflection responses:", err);
    }
  }, [todayKey]);

  // 💾 whenever responses change, save them + update history
  useEffect(() => {
    try {
      // save today's responses
      localStorage.setItem(
        REFLECTION_RESPONSES_KEY,
        JSON.stringify({
          date: todayKey,
          responses,
        })
      );

      // count how many prompts are filled
      const completed = Object.values(responses).filter(
        (text) => text && text.trim().length > 0
      ).length;

      // update reflection history (per day)
      const existingRaw = localStorage.getItem(REFLECTION_HISTORY_KEY);
      let history = [];
      if (existingRaw) {
        const parsed = JSON.parse(existingRaw);
        if (Array.isArray(parsed)) history = parsed;
      }

      // remove old record for today, then add updated one
      const withoutToday = history.filter((entry) => entry.date !== todayKey);
      const updated = [...withoutToday, { date: todayKey, completed }];

      localStorage.setItem(REFLECTION_HISTORY_KEY, JSON.stringify(updated));
    } catch (err) {
      console.error("Error saving reflection history:", err);
    }
  }, [responses, todayKey]);

  // breathing timer effect
  useEffect(() => {
    if (!isBreathing) return;

    const pattern =
      BREATHING_PATTERNS.find((p) => p.id === activePatternId) ||
      BREATHING_PATTERNS[0];

    if (secondsLeft <= 0) {
      // move to next phase
      const nextIndex = (phaseIndex + 1) % pattern.pattern.length;
      setPhaseIndex(nextIndex);
      setSecondsLeft(pattern.pattern[nextIndex].seconds);
      return;
    }

    const timer = setTimeout(() => {
      setSecondsLeft((s) => s - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [isBreathing, secondsLeft, phaseIndex, activePatternId]);

  function handleStartStop() {
    if (isBreathing) {
      setIsBreathing(false);
      return;
    }
    const pattern =
      BREATHING_PATTERNS.find((p) => p.id === activePatternId) ||
      BREATHING_PATTERNS[0];
    setPhaseIndex(0);
    setSecondsLeft(pattern.pattern[0].seconds);
    setIsBreathing(true);
  }

  function handlePatternChange(id) {
    setActivePatternId(id);
    setIsBreathing(false);
    const pattern =
      BREATHING_PATTERNS.find((p) => p.id === id) || BREATHING_PATTERNS[0];
    setPhaseIndex(0);
    setSecondsLeft(pattern.pattern[0].seconds);
  }

  function handleResponseChange(id, value) {
    setResponses((prev) => ({
      ...prev,
      [id]: value,
    }));
  }

  const activePattern =
    BREATHING_PATTERNS.find((p) => p.id === activePatternId) ||
    BREATHING_PATTERNS[0];
  const currentPhase = activePattern.pattern[phaseIndex];

  return (
    <div className="page reflect-page">
      {/* Semico title only (no Reflect heading) */}
      <ModuleHeader />

      {/* 🌬 Breathing exercise */}
      <Card
        title="Breathing exercise"
        subtitle="Take a moment to reset your body and mind."
        className="card--with-mascot"
      >
        {/* top-right mascot (same styling as Home/Notes) */}
        <div className="home-mascot">
          <img src={BreathPng} alt="Breathing" className="home-mascot-img" />
        </div>

        <div className="breathing-tabs">
          {BREATHING_PATTERNS.map((pattern) => (
            <button
              key={pattern.id}
              type="button"
              className={
                "breathing-tab" +
                (pattern.id === activePatternId ? " breathing-tab--active" : "")
              }
              onClick={() => handlePatternChange(pattern.id)}
            >
              {pattern.name.split(" ")[0]}
            </button>
          ))}
        </div>

        <div className="breathing-main">
          {/* UPDATED: circle -> semi head PNG */}
          <div className="breathing-circle breathing-circle--shape">
            <img
              src={ButtonPng}
              alt=""
              aria-hidden="true"
              className="breathing-shape"
            />

            <div className="breathing-overlay">
              <div className="breathing-phase">
                {isBreathing ? currentPhase.phase : "Ready when you are"}
              </div>
              <div className="breathing-seconds">
                {isBreathing ? secondsLeft : "⋯"}
              </div>
            </div>
          </div>

          <div className="breathing-info">
            <p className="breathing-name">{activePattern.name}</p>
            <p className="breathing-description">{activePattern.description}</p>
            <p className="breathing-tip">
              Tip: Sit comfortably, relax your shoulders, and breathe gently
              through your nose.
            </p>
          </div>
        </div>

        <div className="breathing-controls">
          <button
            type="button"
            className={
              "breathing-btn " +
              (isBreathing ? "breathing-btn--stop" : "breathing-btn--start")
            }
            onClick={handleStartStop}
          >
            {isBreathing ? "Stop" : "Start"}
          </button>
        </div>
      </Card>

      {/* 💭 Daily reflections */}
      <Card
        title="Daily reflections"
        subtitle="Gently check in with your thoughts and feelings."
      >
        <div className="prompt-list">
          <div className="prompt-item">
            <p className="prompt-label"> ⭐ Reflection #1 ⭐</p>
            <p className="prompt-text">
              Something small I’m grateful for today is…
            </p>
            <textarea
              className="prompt-textarea"
              value={responses[1]}
              onChange={(e) => handleResponseChange(1, e.target.value)}
              placeholder="Write your reflection here…"
            />
          </div>

          <div className="prompt-item">
            <p className="prompt-label">⭐ Reflection #2 ⭐</p>
            <p className="prompt-text">
              One kind thing I did for myself (or want to do) is…
            </p>
            <textarea
              className="prompt-textarea"
              value={responses[2]}
              onChange={(e) => handleResponseChange(2, e.target.value)}
              placeholder="Write your reflection here…"
            />
          </div>

          <div className="prompt-item">
            <p className="prompt-label">⭐ Reflection #3 ⭐</p>
            <p className="prompt-text">
              One feeling I noticed today and why I might be feeling it…
            </p>
            <textarea
              className="prompt-textarea"
              value={responses[3]}
              onChange={(e) => handleResponseChange(3, e.target.value)}
              placeholder="Write your reflection here…"
            />
          </div>
        </div>

        <p className="prompt-footer">
          Prompts refresh each day. It’s okay if you don’t answer all of them.
          Even one reflection counts.
        </p>
      </Card>
    </div>
  );
}
