import React, { useState, useEffect } from "react";
import DrawingPad from "../components/DrawingPad";
import ModuleHeader from "../components/ModuleHeader";

import SettingsIcon from "../assets/Settings.png";

// ---------------- SKIN PNGs ----------------
import Skin1 from "../assets/1Avatar.png";
import Skin2 from "../assets/2Avatar.png";
import Skin3 from "../assets/3Avatar.png";
import Skin4 from "../assets/4Avatar.png";
import Skin5 from "../assets/5Avatar.png";
import Skin6 from "../assets/6Avatar.png";

// ---------------- HAIR (auto-load by filename) ----------------
// expects filenames like: Black_Afro.png, Brown_Afro.png, Hazel_Braids.png, Blonde_LongHair.png, Red_ShortHair.png, etc.
const HAIR_COLORS = ["Black", "Brown", "Hazel", "Blonde", "Red"];
const HAIR_STYLES = [
  "Afro",
  "Braids",
  "BuzzCut",
  "CombOver",
  "Curly",
  "Fade",
  "Locks",
  "LongHair",
  "Pompoms",
  "ShortHair",
];

// Vite: loads all pngs in /assets
const hairFiles = import.meta.glob("../assets/*.png", {
  eager: true,
  import: "default",
});

function buildHairMap(files) {
  const map = {};
  const re = new RegExp(
    `^(${HAIR_COLORS.join("|")})_(${HAIR_STYLES.join("|")})\\.png$`
  );

  for (const [path, url] of Object.entries(files)) {
    const filename = path.split("/").pop();
    const match = filename.match(re);
    if (!match) continue;

    const [, color, style] = match;
    map[color] ||= {};
    map[color][style] = url;
  }

  return map;
}

const HAIR_MAP = buildHairMap(hairFiles);

export default function Account() {
  const stored = JSON.parse(localStorage.getItem("profile") || "{}");

  const [name, setName] = useState(stored.name || "");
  const [pronouns, setPronouns] = useState(stored.pronouns || "");
  const [birthday, setBirthday] = useState(stored.birthday || "");

  const [skinTone, setSkinTone] = useState(stored.skinTone || Skin1);

  // NEW: hair color + style name (instead of storing the image import directly)
  const [hairColor, setHairColor] = useState(stored.hairColor || "Black");
  const [hairStyleName, setHairStyleName] = useState(
    stored.hairStyleName || ""
  );

  // derived hair image url
  const hairStyle = HAIR_MAP[hairColor]?.[hairStyleName] || "";

  // ABOUT ME
  const [aboutMe, setAboutMe] = useState(stored.aboutMe || "");
  const maxLength = 120;

  const [showAvatarEditor, setShowAvatarEditor] = useState(false);

  // settings dropdown
  const [showSettings, setShowSettings] = useState(false);

  const skinOptions = [Skin1, Skin2, Skin3, Skin4, Skin5, Skin6];

  // save to localStorage
  useEffect(() => {
    localStorage.setItem(
      "profile",
      JSON.stringify({
        name,
        pronouns,
        birthday,
        skinTone,
        hairColor,
        hairStyleName,
        aboutMe,
      })
    );
  }, [name, pronouns, birthday, skinTone, hairColor, hairStyleName, aboutMe]);

  function handleClearAllData() {
    const ok = window.confirm(
      "This will clear ALL Semico data on this device (profile, journal, mood, tasks, reflections, drawing exports). Continue?"
    );
    if (!ok) return;

    localStorage.clear();

    setName("");
    setPronouns("");
    setBirthday("");
    setSkinTone(Skin1);
    setHairColor("Black");
    setHairStyleName("");
    setAboutMe("");
    setShowAvatarEditor(false);
    setShowSettings(false);

    window.alert("All data has been cleared.");
  }

  return (
    <div className="account-page page">
      {/* Settings button in the top-right */}
      <button
        type="button"
        className="settings-btn"
        onClick={() => setShowSettings((s) => !s)}
        aria-label="Open settings"
        title="Settings"
      >
        <img src={SettingsIcon} alt="Settings" className="settings-icon" />
      </button>

      {/* Settings dropdown */}
      {showSettings && (
        <div className="settings-menu">
          <button
            type="button"
            className="settings-danger"
            onClick={handleClearAllData}
          >
            Clear all data
          </button>
        </div>
      )}

      <ModuleHeader subtitle="Customize how Semico knows you." />

      {/* ----------- PROFILE CARD (Avatar + Fields) ----------- */}
      <div className="profile-card">
        <div className="profile-card-avatar">
          <div className="avatar-frame">
            {skinTone && (
              <img src={skinTone} className="avatar-base" alt="skin" />
            )}
            {hairStyle && (
              <img src={hairStyle} className="avatar-hair" alt="hair" />
            )}
          </div>
        </div>

        <div className="profile-card-fields">
          <label className="profile-label">
            Name
            <input
              className="profile-input"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </label>

          <label className="profile-label">
            Pronouns
            <input
              className="profile-input"
              value={pronouns}
              onChange={(e) => setPronouns(e.target.value)}
            />
          </label>

          <label className="profile-label">
            Birthday
            <input
              type="date"
              className="profile-input"
              value={birthday}
              onChange={(e) => setBirthday(e.target.value)}
            />
          </label>
        </div>
      </div>

      {/* ----------- ABOUT ME BOX ----------- */}
      <div className="about-box">
        <h3>⭐ About Me ⭐</h3>
        <textarea
          className="about-input"
          value={aboutMe}
          maxLength={maxLength}
          onChange={(e) => setAboutMe(e.target.value)}
          placeholder="Write a short bio about yourself..."
        />
        <p className="char-count">
          {aboutMe.length}/{maxLength}
        </p>
      </div>

      {/* ----------- CHANGE AVATAR BUTTON ----------- */}
      <button
        className="avatar-edit-btn"
        onClick={() => setShowAvatarEditor(!showAvatarEditor)}
      >
        Change avatar
      </button>

      {/* ----------- AVATAR EDITOR ----------- */}
      {showAvatarEditor && (
        <div className="avatar-editor">
          <p className="avatar-section-title">Choose skin tone</p>
          <div className="avatar-grid">
            {skinOptions.map((s, i) => (
              <div
                key={i}
                className={`avatar-choice ${
                  skinTone === s ? "avatar-choice--active" : ""
                }`}
                onClick={() => setSkinTone(s)}
              >
                <img src={s} alt="skin" />
              </div>
            ))}
          </div>

          <p className="avatar-section-title">Choose hair color</p>
          <div className="avatar-grid">
            {HAIR_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                className={`avatar-choice ${
                  hairColor === c ? "avatar-choice--active" : ""
                }`}
                onClick={() => setHairColor(c)}
              >
                {c}
              </button>
            ))}
          </div>

          <p className="avatar-section-title">Choose hairstyle</p>
          <div className="avatar-grid">
            {HAIR_STYLES.map((style) => {
              const src = HAIR_MAP[hairColor]?.[style];
              if (!src) return null;

              return (
                <div
                  key={style}
                  className={`avatar-choice ${
                    hairStyleName === style ? "avatar-choice--active" : ""
                  }`}
                  onClick={() => setHairStyleName(style)}
                >
                  <img src={src} alt={`${hairColor} ${style}`} />
                </div>
              );
            })}
          </div>
        </div>
      )}

      <DrawingPad />
    </div>
  );
}
