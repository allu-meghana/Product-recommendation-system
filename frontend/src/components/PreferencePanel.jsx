// PreferencePanel.jsx
// User fills in their preferences → triggers NLP recommendation

import { useState } from "react";

const KEYWORD_SUGGESTIONS = [
  "gaming", "rgb", "wireless", "fitness", "health", "fashion",
  "books", "productivity", "skincare", "tech", "nutrition", "traditional",
];

export default function PreferencePanel({ categories, onRecommend, loading }) {
  const [selectedCats, setSelectedCats] = useState([]);
  const [selectedKws, setSelectedKws] = useState([]);
  const [budget, setBudget] = useState("");
  const [open, setOpen] = useState(false);

  function toggleCat(cat) {
    setSelectedCats((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  }

  function toggleKw(kw) {
    setSelectedKws((prev) =>
      prev.includes(kw) ? prev.filter((k) => k !== kw) : [...prev, kw]
    );
  }

  function handleSubmit() {
    onRecommend({
      liked_categories: selectedCats,
      keywords: selectedKws,
      budget: budget ? parseInt(budget) : null,
    });
  }

  return (
    <div className="pref-panel">
      <div className="pref-header" onClick={() => setOpen(!open)}>
        <span>🎯 Set your preferences to get recommendations</span>
        <span className="pref-toggle">{open ? "▲" : "▼"}</span>
      </div>

      {open && (
        <div className="pref-body">
          {/* Category selection */}
          <div className="pref-section">
            <label className="pref-label">Favourite categories</label>
            <div className="chips">
              {categories.map((cat) => (
                <button
                  key={cat}
                  className={selectedCats.includes(cat) ? "chip active" : "chip"}
                  onClick={() => toggleCat(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Keyword selection */}
          <div className="pref-section">
            <label className="pref-label">I'm interested in…</label>
            <div className="chips">
              {KEYWORD_SUGGESTIONS.map((kw) => (
                <button
                  key={kw}
                  className={selectedKws.includes(kw) ? "chip active" : "chip"}
                  onClick={() => toggleKw(kw)}
                >
                  {kw}
                </button>
              ))}
            </div>
          </div>

          {/* Budget */}
          <div className="pref-section">
            <label className="pref-label">Max budget (₹)</label>
            <input
              type="number"
              className="budget-input"
              placeholder="e.g. 5000"
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
            />
          </div>

          <button
            className="recommend-btn"
            onClick={handleSubmit}
            disabled={loading || (selectedCats.length === 0 && selectedKws.length === 0)}
          >
            {loading ? "Finding matches…" : "Get Recommendations →"}
          </button>
        </div>
      )}
    </div>
  );
}
