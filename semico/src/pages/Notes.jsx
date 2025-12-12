// src/pages/Notes.jsx
import { useEffect, useMemo, useState } from "react";
import Card from "../components/Card.jsx";
import ModuleHeader from "../components/ModuleHeader";

// ✅ journal mascot (top-right like Home)
import journalMascot from "../assets/Journal.png";

const JOURNAL_STORAGE_KEY = "semico_journal_entries";

function formatDateTime(isoString) {
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export default function Notes() {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [entries, setEntries] = useState([]);

  // load
  useEffect(() => {
    try {
      const saved = localStorage.getItem(JOURNAL_STORAGE_KEY);
      if (!saved) return;
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) setEntries(parsed);
    } catch (err) {
      console.error("Error loading journal entries:", err);
    }
  }, []);

  // save
  useEffect(() => {
    try {
      localStorage.setItem(JOURNAL_STORAGE_KEY, JSON.stringify(entries));
    } catch (err) {
      console.error("Error saving journal entries:", err);
    }
  }, [entries]);

  const canExport = useMemo(() => entries.length > 0, [entries.length]);

  function handleSave(e) {
    e.preventDefault();

    const trimmedTitle = title.trim();
    const trimmedBody = body.trim();

    if (!trimmedTitle && !trimmedBody) return;

    const newEntry = {
      id: Date.now(),
      title: trimmedTitle || "Untitled entry",
      body: trimmedBody,
      createdAt: new Date().toISOString(),
    };

    setEntries((prev) => [newEntry, ...prev]);
    setTitle("");
    setBody("");
  }

  function handleDelete(id) {
    setEntries((prev) => prev.filter((entry) => entry.id !== id));
  }

  function handleExport() {
    if (!entries.length) {
      window.alert("Add at least one journal entry before exporting.");
      return;
    }

    let text = "Semico – Journal Export\n\n";

    // export newest -> oldest (same as your list)
    entries.forEach((entry, index) => {
      text += `Entry ${index + 1}\n`;
      text += `Date: ${formatDateTime(entry.createdAt)}\n`;
      text += `Title: ${entry.title}\n`;
      text += `${entry.body || ""}\n`;
      text += "\n------------------------------\n\n";
    });

    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = "semico-journal.txt";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  }

  return (
    <div className="page notes-page">
      {/* Semico title only (no Notes heading) */}
      <ModuleHeader />

      <Card title="My journal" subtitle="Write freely, this space is just for you" className="card--with-mascot">
        {/* ✅ top-right journal mascot */}
        <div className="home-mascot notes-mascot">
          <img
            src={journalMascot}
            alt="Journal mascot"
            className="home-mascot-img"
          />
        </div>

        <form className="journal-form" onSubmit={handleSave}>
          <input
            className="journal-input-title"
            type="text"
            placeholder="Give your entry a title…"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />

          <textarea
            className="journal-input-body"
            placeholder="How are you feeling? What’s on your mind today?"
            rows={5}
            value={body}
            onChange={(e) => setBody(e.target.value)}
          />

          <div className="journal-actions">
            <button
              type="button"
              className="journal-export"
              onClick={handleExport}
              aria-disabled={!canExport}
              title={!canExport ? "Save one entry to export" : "Export your entries"}
            >
              Export
            </button>

            <button type="submit" className="journal-save">
              New entry
            </button>
          </div>

          {!canExport && (
            <p className="journal-empty" style={{ marginTop: 8 }}>
              Save your first entry to enable export.
            </p>
          )}
        </form>
      </Card>

      <Card title="⭐ Recent entries ⭐">
        {entries.length === 0 ? (
          <p className="journal-empty">
            When you save entries, they’ll appear here. Even a few lines count as
            journaling.
          </p>
        ) : (
          <ul className="journal-list">
            {entries.map((entry) => (
              <li key={entry.id} className="journal-item">
                <div className="journal-item-main">
                  <h3 className="journal-item-title">{entry.title}</h3>
                  <p className="journal-item-date">
                    {formatDateTime(entry.createdAt)}
                  </p>
                  {entry.body && <p className="journal-item-body">{entry.body}</p>}
                </div>

                <button
                  type="button"
                  className="journal-delete"
                  onClick={() => handleDelete(entry.id)}
                  aria-label="Delete entry"
                  title="Delete"
                >
                  Delete
                </button>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card title="⭐ Helpful resources ⭐">
        <ul className="resource-list">
          <li className="resource-item">
            <h3>Help is available</h3>
            <p> Speak with someone today :</p>
            <p>
              <strong>988 Suicide &amp; Crisis Lifeline</strong>
              <br />
              Languages: English, Spanish
              <br />
              Hours: 24/7
              <br />
              <a href="tel:988">Tap here to call 988</a>
            </p>
          </li>

          <li className="resource-item">
            <h3>Learn more – California</h3>
            <p>
              <a
                href="https://www.988california.org/"
                target="_blank"
                rel="noopener noreferrer"
              >
                988 California – Information &amp; resources
              </a>
            </p>
          </li>

          <li className="resource-item">
            <h3>Learn more – National</h3>
            <p>
              <a
                href="https://988lifeline.org/"
                target="_blank"
                rel="noopener noreferrer"
              >
                988lifeline.org – Suicide &amp; Crisis Lifeline
              </a>
            </p>
          </li>
        </ul>
      </Card>
    </div>
  );
}
