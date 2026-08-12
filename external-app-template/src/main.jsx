import React, { useState } from "react";
import { createRoot } from "react-dom/client";

// A telefon a ?lang=hu|en paraméterrel tölti be az appot.
const LANG = new URLSearchParams(location.search).get("lang") || "hu";
const T = {
  hu: { title: "Saját alkalmazás", hint: "Ez egy külön buildelt React app.", click: "Kattints" },
  en: { title: "Custom app", hint: "This is a separately built React app.", click: "Click me" },
}[LANG] || {};

function App() {
  const [n, setN] = useState(0);
  return (
    <div style={{ padding: 16 }}>
      <h1 style={{ fontSize: 20, margin: 0 }}>{T.title}</h1>
      <p style={{ color: "#666", fontSize: 13 }}>{T.hint}</p>
      <button onClick={() => setN(n + 1)} style={{ padding: "10px 16px", borderRadius: 12, border: 0, background: "#2563eb", color: "#fff" }}>
        {T.click} ({n})
      </button>
    </div>
  );
}
createRoot(document.getElementById("root")).render(<App />);
