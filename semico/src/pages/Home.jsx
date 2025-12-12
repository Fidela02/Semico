// src/pages/Home.jsx
import { useState, useEffect } from "react";
import Card from "../components/Card.jsx";
import semicoMascot from "../assets/Semi_Wave.png";

// mood face PNGs
import moodTerrible from "../assets/Terrible.png";
import moodBad from "../assets/Bad.png";
import moodOkay from "../assets/Okay.png";
import moodGood from "../assets/Good.png";
import moodGreat from "../assets/Great.png";

const MOODS = [
  { id: "terrible", label: "Terrible", icon: moodTerrible },
  { id: "bad", label: "Bad", icon: moodBad },
  { id: "okay", label: "Okay", icon: moodOkay },
  { id: "good", label: "Good", icon: moodGood },
  { id: "great", label: "Great", icon: moodGreat },
];

const PROFILE_STORAGE_KEY = "semico_profile";
const TASKS_STORAGE_KEY = "semico_tasks";
const MOOD_STORAGE_KEY = "semico_mood";
const MOOD_HISTORY_STORAGE_KEY = "semico_mood_history";

function getTodayLabel() {
  const now = new Date();
  return now.toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

function getWeekDays() {
  const today = new Date();
  const result = [];

  // show 7 days centered-ish around today
  for (let offset = -3; offset <= 3; offset++) {
    const d = new Date(today);
    d.setDate(today.getDate() + offset);
    result.push({
      key: d.toISOString().slice(0, 10),
      weekday: d.toLocaleDateString(undefined, { weekday: "short" }),
      day: d.getDate(),
      isToday: offset === 0,
    });
  }

  return result;
}

const INITIAL_TASKS = [
  { id: 1, text: "Drink some water 💧", done: false },
  { id: 2, text: "Take 3 deep breaths 🫧", done: false },
];

export default function Home() {
  const todayLabel = getTodayLabel();
  const weekDays = getWeekDays();

  // profile name (for greeting)
  const [profileName, setProfileName] = useState("");

  // mood state (with localStorage)
  const [selectedMoodId, setSelectedMoodId] = useState(() => {
    try {
      const saved = localStorage.getItem(MOOD_STORAGE_KEY);
      if (saved) return saved;
    } catch (err) {
      console.error("Error loading mood:", err);
    }
    return null;
  });

  // mood history for Insights page
  const [moodHistory, setMoodHistory] = useState(() => {
    try {
      const saved = localStorage.getItem(MOOD_HISTORY_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (err) {
      console.error("Error loading mood history:", err);
    }
    return [];
  });

  // tasks state (with localStorage)
  const [tasks, setTasks] = useState(() => {
    try {
      const saved = localStorage.getItem(TASKS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch (err) {
      console.error("Error loading tasks:", err);
    }
    return INITIAL_TASKS;
  });

  const [newTask, setNewTask] = useState("");

  // ✅ NEW: edit state
  const [editingId, setEditingId] = useState(null);
  const [editingText, setEditingText] = useState("");

  // load profile name once
  useEffect(() => {
    try {
      const saved = localStorage.getItem(PROFILE_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === "object" && parsed.name) {
          setProfileName(parsed.name);
        }
      }
    } catch (err) {
      console.error("Error loading profile:", err);
    }
  }, []);

  // save mood selection
  useEffect(() => {
    try {
      if (selectedMoodId) {
        localStorage.setItem(MOOD_STORAGE_KEY, selectedMoodId);
      }
    } catch (err) {
      console.error("Error saving mood:", err);
    }
  }, [selectedMoodId]);

  // save mood history
  useEffect(() => {
    try {
      localStorage.setItem(
        MOOD_HISTORY_STORAGE_KEY,
        JSON.stringify(moodHistory)
      );
    } catch (err) {
      console.error("Error saving mood history:", err);
    }
  }, [moodHistory]);

  // save tasks
  useEffect(() => {
    try {
      localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(tasks));
    } catch (err) {
      console.error("Error saving tasks:", err);
    }
  }, [tasks]);

  function handleMoodClick(id) {
    setSelectedMoodId(id);

    // record/check-in for today for Insights
    const todayKey = new Date().toISOString().slice(0, 10);
    setMoodHistory((prev) => {
      // keep only one record per day (latest wins)
      const filtered = prev.filter((entry) => entry.date !== todayKey);
      return [...filtered, { date: todayKey, moodId: id }];
    });
  }

  function getMoodMessage() {
    if (!selectedMoodId) {
      return "Tap how you’re feeling today. Your feelings matter here. 🌼";
    }
    const mood = MOODS.find((m) => m.id === selectedMoodId);
    if (!mood) return "Thank you for checking in. Your feelings matter here. 🌼";

    switch (mood.id) {
      case "terrible":
        return "I’m sorry today feels so heavy. You deserve gentleness and rest.🌼 ";
      case "bad":
        return "Rough days happen. You’re allowed to feel what you feel.🌼";
      case "okay":
        return "Even ‘okay’ is worth noticing. You showed up for yourself today. 🌼";
      case "good":
        return "I’m glad you’re feeling good. Savor the soft moments. 🌼";
      case "great":
        return "Yay! Celebrate this bright moment — you deserve it. 🌼";
      default:
        return "Thank you for checking in. Your feelings matter here. 🌼";
    }
  }

  function handleAddTask(e) {
    e.preventDefault();
    const trimmed = newTask.trim();
    if (!trimmed) return;

    const newItem = {
      id: Date.now(),
      text: trimmed,
      done: false,
    };

    setTasks((prev) => [...prev, newItem]);
    setNewTask("");
  }

  function handleToggleTask(id) {
    // ✅ if you're editing this task, don't toggle
    if (editingId === id) return;

    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t))
    );
  }

  // ✅ NEW: edit helpers
  function startEdit(task) {
    setEditingId(task.id);
    setEditingText(task.text);
  }

  function cancelEdit() {
    setEditingId(null);
    setEditingText("");
  }

  function saveEdit(id) {
    const trimmed = editingText.trim();
    if (!trimmed) return;

    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, text: trimmed } : t)));
    cancelEdit();
  }

  function deleteTask(id) {
    setTasks((prev) => prev.filter((t) => t.id !== id));
    if (editingId === id) cancelEdit();
  }

  return (
    <div className="page home-page">
      {/* header */}
      <header className="home-header">
        <p className="home-date">{todayLabel}</p>
        <h1 className="home-title">Semico</h1>
        <p className="home-subtitle">
          {profileName
            ? `Hi, ${profileName}! ⭐ How are you feeling today? ⭐`
            : "⭐ How are you feeling today? ⭐"}
        </p>
      </header>

      {/* mood */}
      <Card title="Mood check-in" className="card--with-mascot">
        {/* Semico mascot perched on this card */}
        <div className="home-mascot">
          <img
            src={semicoMascot}
            alt="Semico mascot"
            className="home-mascot-img"
          />
        </div>

        <div className="mood-row">
          {MOODS.map((m) => (
            <button
              key={m.id}
              type="button"
              className={
                "mood-chip" + (selectedMoodId === m.id ? " mood-chip--active" : "")
              }
              onClick={() => handleMoodClick(m.id)}
            >
              <img src={m.icon} alt={`${m.label} mood`} className="mood-emoji-img" />
              <span className="mood-text">{m.label}</span>
            </button>
          ))}
        </div>
        <p className="mood-selected-text">{getMoodMessage()}</p>
      </Card>

      {/* affirmation */}
      <Card title="Daily affirmation" subtitle="A tiny reminder, just for you">
        <p className="affirmation-text">“Tiny steps still count as growth.”</p>
      </Card>

      {/* week overview */}
      <Card title="This week">
        <div className="calendar-row">
          {weekDays.map((d) => (
            <div
              key={d.key}
              className={"calendar-pill" + (d.isToday ? " calendar-pill--today" : "")}
            >
              <span className="calendar-day">{d.weekday}</span>
              <span className="calendar-date">{d.day}</span>
            </div>
          ))}
        </div>
        <p className="calendar-note">Gentle goal: check in at least 3 days this week 💌</p>
      </Card>

      {/* tasks */}
      <Card title="My gentle tasks">
        <form className="task-form" onSubmit={handleAddTask}>
          <input
            className="task-input"
            type="text"
            placeholder="Add something kind to do for yourself…"
            value={newTask}
            onChange={(e) => setNewTask(e.target.value)}
          />
          <button type="submit" className="task-add-btn">
            +
          </button>
        </form>

        <ul className="task-list">
          {tasks.map((task) => (
            <li
              key={task.id}
              className={"task-item" + (task.done ? " task-item--done" : "")}
              onClick={() => handleToggleTask(task.id)}
            >
              <span className="task-check">{task.done ? "✅" : "⬜"}</span>

              {editingId === task.id ? (
                <input
                  className="task-edit-input"
                  value={editingText}
                  onChange={(e) => setEditingText(e.target.value)}
                  onClick={(e) => e.stopPropagation()}
                />
              ) : (
                <span className="task-text">{task.text}</span>
              )}

              <div className="task-actions" onClick={(e) => e.stopPropagation()}>
                {editingId === task.id ? (
                  <>
                    <button
                      type="button"
                      className="task-action-btn"
                      onClick={() => saveEdit(task.id)}
                    >
                      Save
                    </button>
                    <button
                      type="button"
                      className="task-action-btn"
                      onClick={cancelEdit}
                    >
                      Cancel
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      className="task-action-btn"
                      onClick={() => startEdit(task)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="task-action-btn task-action-btn--danger"
                      onClick={() => deleteTask(task.id)}
                    >
                      Delete
                    </button>
                  </>
                )}
              </div>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
