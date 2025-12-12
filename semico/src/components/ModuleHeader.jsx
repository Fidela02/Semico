import React from "react";

export default function ModuleHeader({ title }) {
  return (
    <div
      style={{
        textAlign: "center",
        padding: "20px 0 10px",
      }}
    >
      <h1
        style={{
          margin: 0,
          fontSize: "24px",
          color: "#7d5a3f",
          fontFamily: '"Comic Sans MS", system-ui, sans-serif',
        }}
      >
        Semico
      </h1>

      {title ? (
        <h2
          style={{
            margin: "4px 0 0",
            fontSize: "18px",
            color: "#a47b5c",
            fontFamily: '"Comic Sans MS", system-ui, sans-serif',
            opacity: 0.85,
          }}
        >
          {title}
        </h2>
      ) : null}
    </div>
  );
}
