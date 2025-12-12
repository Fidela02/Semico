import React, { useRef, useState, useEffect } from "react";

export default function DrawingPad() {
  const canvasRef = useRef(null);
  const ctxRef = useRef(null);

  const [drawing, setDrawing] = useState(false);
  const [mode, setMode] = useState("brush"); // brush or eraser
  const [color, setColor] = useState("#d37a7a");
  const [brushSize, setBrushSize] = useState(4);

  const colors = [
    "#f7b3b8", "#fbcdb0", "#fce5a3", "#fdf5c5",
    "#cfe9f7", "#c7f3dd", "#e6c8f7", "#f2bfd7",
    "#eac7a8", "#d9b89a", "#c7a98a", "#b89e8c",
    "#a7a3ab"
  ];

  useEffect(() => {
    const canvas = canvasRef.current;
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;

    const ctx = canvas.getContext("2d");
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctxRef.current = ctx;
  }, []);

  const startDrawing = (e) => {
    const ctx = ctxRef.current;
    ctx.beginPath();
    ctx.moveTo(e.nativeEvent.offsetX, e.nativeEvent.offsetY);
    setDrawing(true);
  };

  const draw = (e) => {
    if (!drawing) return;

    const ctx = ctxRef.current;
    ctx.lineWidth = brushSize;
    ctx.strokeStyle = mode === "eraser" ? "#fff7f4" : color;

    ctx.lineTo(e.nativeEvent.offsetX, e.nativeEvent.offsetY);
    ctx.stroke();
  };

  const stopDrawing = () => {
    setDrawing(false);
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    const ctx = ctxRef.current;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  };

  // ⭐ NEW: Download as PNG
  const handleDownload = () => {
    const canvas = canvasRef.current;
    const link = document.createElement("a");
    link.download = "semico_drawing.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  return (
    <div className="drawing-pad">
      <h2 className="drawing-title">Drawing Pad</h2>

      <div className="drawing-controls">
        <button
          className={mode === "brush" ? "active" : ""}
          onClick={() => setMode("brush")}
        >
          Brush
        </button>
        <button
          className={mode === "eraser" ? "active" : ""}
          onClick={() => setMode("eraser")}
        >
          Eraser
        </button>
      </div>

      <div className="drawing-colors">
        {colors.map((c, i) => (
          <div
            key={i}
            className={`color-swatch ${c === color ? "selected" : ""}`}
            style={{ background: c }}
            onClick={() => setColor(c)}
          />
        ))}
      </div>

      <div className="drawing-size">
        <span>Brush size: {brushSize}px</span>
        <input
          type="range"
          min="2"
          max="20"
          value={brushSize}
          onChange={(e) => setBrushSize(e.target.value)}
        />
      </div>

      <div className="drawing-canvas-wrapper">
        <canvas
          ref={canvasRef}
          className="drawing-canvas"
          onMouseDown={startDrawing}
          onMouseMove={draw}
          onMouseUp={stopDrawing}
          onMouseLeave={stopDrawing}
        />
      </div>

      <div className="drawing-bottom-buttons">
        <button onClick={clearCanvas}>Clear</button>

        {/* ⭐ NEW: Download Button */}
        <button onClick={handleDownload}>Download</button>
      </div>
    </div>
  );
}
