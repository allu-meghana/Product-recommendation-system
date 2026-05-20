// SearchBar.jsx
// NLP-powered search using TF-IDF on the backend

import { useState } from "react";

export default function SearchBar({ onSearch, loading }) {
  const [query, setQuery] = useState("");

  function handleKey(e) {
    if (e.key === "Enter") onSearch(query);
  }

  return (
    <div className="search-bar">
      <span className="search-icon">🔍</span>
      <input
        type="text"
        className="search-input"
        placeholder="Search products using NLP… e.g. 'wireless gaming setup'"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={handleKey}
      />
      <button
        className="search-btn"
        onClick={() => onSearch(query)}
        disabled={loading || !query.trim()}
      >
        Search
      </button>
    </div>
  );
}
