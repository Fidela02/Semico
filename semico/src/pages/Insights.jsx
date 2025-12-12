// src/pages/Insights.jsx
import { useEffect, useState } from "react";
import Card from "../components/Card.jsx";
import ModuleHeader from "../components/ModuleHeader";

import GoodPng from "../assets/Good.png";
import BadPng from "../assets/Bad.png";
import GreatPng from "../assets/Great.png";
import OkayPng from "../assets/Okay.png";
import TerriblePng from "../assets/Terrible.png";

import HeartPng from "../assets/Heart.png";

const MOOD_HISTORY_STORAGE_KEY = "semico_mood_history";
const JOURNAL_STORAGE_KEY = "semico_journal_entries";
const REFLECTION_HISTORY_KEY = "semico_reflection_history";
const TOTAL_REFLECTION_PROMPTS = 3;

const MOODS = [
  { id: "terrible", label: "Terrible", icon: TerriblePng },
  { id: "bad", label: "Bad", icon: BadPng },
  { id: "okay", label: "Okay", icon: OkayPng },
  { id: "good", label: "Good", icon: GoodPng },
  { id: "great", label: "Great", icon: GreatPng },
];

function getTodayKey() {
  return new Date().toISOString().slice(0, 10);
}

function computeMoodStats(history) {
  if (!Array.isArray(history) || history.length === 0) {
    return {
      currentStreak: 0,
      weekCount: 0,
      allTime: 0,
      mostCommon: null,
    };
  }

  const allTime = history.length;

  // current streak
  const dateSet = new Set(history.map((h) => h.date));
  let currentStreak = 0;
  const d = new Date();

  while (true) {
    const key = d.toISOString().slice(0, 10);
    if (dateSet.has(key)) {
      currentStreak += 1;
      d.setDate(d.getDate() - 1);
    } else {
      break;
    }
  }

  // last 7 days
  const now = new Date();
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(now.getDate() - 6);

  const weekCount = history.filter((entry) => {
    const entryDate = new Date(entry.date);
    if (Number.isNaN(entryDate.getTime())) return false;
    return entryDate >= sevenDaysAgo && entryDate <= now;
  }).length;

  // most common mood
  const counts = {};
  for (const entry of history) {
    if (!entry.moodId) continue;
    counts[entry.moodId] = (counts[entry.moodId] || 0) + 1;
  }

  let bestId = null;
  let bestCount = 0;
  Object.entries(counts).forEach(([id, count]) => {
    if (count > bestCount) {
      bestCount = count;
      bestId = id;
    }
  });

  const bestMood = MOODS.find((m) => m.id === bestId) || null;
  const mostCommon =
    bestMood && bestCount > 0 ? { mood: bestMood, count: bestCount } : null;

  return { currentStreak, weekCount, allTime, mostCommon };
}

function computeJournalStats(entries) {
  if (!Array.isArray(entries) || entries.length === 0) {
    return { total: 0, last30Days: 0 };
  }

  const total = entries.length;

  const now = new Date();
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(now.getDate() - 29);

  const last30Days = entries.filter((entry) => {
    if (!entry.createdAt) return false;
    const d = new Date(entry.createdAt);
    if (Number.isNaN(d.getTime())) return false;
    return d >= thirtyDaysAgo && d <= now;
  }).length;

  return { total, last30Days };
}

function computeReflectionToday(history) {
  if (!Array.isArray(history) || history.length === 0) {
    return { completed: 0, total: TOTAL_REFLECTION_PROMPTS };
  }
  const todayKey = getTodayKey();
  const todayEntry = history.find((entry) => entry.date === todayKey);
  return {
    completed: todayEntry?.completed || 0,
    total: TOTAL_REFLECTION_PROMPTS,
  };
}

export default function Insights() {
  const [moodHistory, setMoodHistory] = useState([]);
  const [journalEntries, setJournalEntries] = useState([]);
  const [reflectionHistory, setReflectionHistory] = useState([]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(MOOD_HISTORY_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) setMoodHistory(parsed);
      }
    } catch (err) {
      console.error("Error loading mood history:", err);
    }
  }, []);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(JOURNAL_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) setJournalEntries(parsed);
      }
    } catch (err) {
      console.error("Error loading journal entries:", err);
    }
  }, []);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(REFLECTION_HISTORY_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) setReflectionHistory(parsed);
      }
    } catch (err) {
      console.error("Error loading reflection history:", err);
    }
  }, []);

  const moodStats = computeMoodStats(moodHistory);
  const journalStats = computeJournalStats(journalEntries);
  const reflectionToday = computeReflectionToday(reflectionHistory);
  const reflectionPercent =
    (reflectionToday.completed / reflectionToday.total) * 100;

  const mostCommonMood = moodStats.mostCommon;

  return (
    <div className="page insights-page">
      <ModuleHeader />

      <Card title="Your check-in streaks" className="card--with-mascot">
        <div className="home-mascot">
          <img src={HeartPng} alt="Heart" className="home-mascot-img" />
        </div>

        <div className="insights-streaks">
          <div className="insight-pill">
            <p className="insight-label">Current streak</p>
            <p className="insight-number">{moodStats.currentStreak}</p>
            <p className="insight-caption">
              {moodStats.currentStreak === 1
                ? "day in a row you’ve checked in"
                : "days in a row you’ve checked in"}
            </p>
          </div>

          <div className="insight-pill">
            <p className="insight-label">This week</p>
            <p className="insight-number">{moodStats.weekCount}</p>
            <p className="insight-caption">check-ins in the last 7 days</p>
          </div>

          <div className="insight-pill">
            <p className="insight-label">All-time mood check-ins</p>
            <p className="insight-number">{moodStats.allTime}</p>
            <p className="insight-caption">
              every time you paused to notice yourself
            </p>
          </div>
        </div>
      </Card>

      <Card title="Mood patterns">
        <div className="insight-row">
          <div className="insight-box">
            <p className="insight-label">Most common mood</p>

            {mostCommonMood ? (
              <>
                <p
                  className="insight-number"
                  style={{ display: "flex", alignItems: "center", gap: 10 }}
                >
                  <img
                    src={mostCommonMood.mood.icon}
                    alt={mostCommonMood.mood.label}
                    style={{ width: 34, height: 34, objectFit: "contain" }}
                  />
                  {mostCommonMood.mood.label}
                </p>

                <p className="insight-caption">
                  You’ve checked in like this {mostCommonMood.count}{" "}
                  {mostCommonMood.count === 1 ? "time" : "times"}.
                </p>
              </>
            ) : (
              <>
                <p className="insight-number">–</p>
                <p className="insight-caption">
                  Once you’ve checked in a few times, I’ll show you patterns
                  here.
                </p>
              </>
            )}
          </div>

          <div className="insight-box">
            <p className="insight-label">Gentle reminder</p>
            <p className="insight-caption">
              Insights are not judgments. They’re here to help you notice what
              you need, not to tell you how to feel.
            </p>
          </div>
        </div>
      </Card>

      <Card title="Journaling activity">
        <div className="insight-row">
          <div className="insight-box">
            <p className="insight-label">Total entries</p>
            <p className="insight-number">{journalStats.total}</p>
            <p className="insight-caption">
              Every entry is a little snapshot of your heart.
            </p>
          </div>

          <div className="insight-box">
            <p className="insight-label">Last 30 days</p>
            <p className="insight-number">{journalStats.last30Days}</p>
            <p className="insight-caption">
              Times you’ve checked in with your words recently.
            </p>
          </div>
        </div>
      </Card>

      <Card title="Today’s reflections">
        <div className="insight-reflection-progress">
          <div className="insight-reflection-header">
            <span className="insight-label small">Reflections completed</span>
            <span className="insight-label small">
              {reflectionToday.completed}/{reflectionToday.total}
            </span>
          </div>

          <div className="insight-progress-bar">
            <div
              className="insight-progress-fill"
              style={{ width: `${reflectionPercent}%` }}
            />
          </div>

          <p className="insight-reminder">
            It’s okay if you don’t finish all of them. Showing up at all is
            already progress.
          </p>
        </div>
      </Card>
    </div>
  );
}
