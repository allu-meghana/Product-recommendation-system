// ProductCard.jsx
// Displays a single product with optional match score and "Find Similar" button

const EMOJIS = {
  Tech: "💻", Gaming: "🎮", Fitness: "💪", Fashion: "👗", Books: "📚", Health: "🌿",
};

export default function ProductCard({ product, showScore = false, onSimilar }) {
  const emoji = EMOJIS[product.category] || "📦";
  const score = product.match_score ?? null;

  return (
    <div className={`card ${showScore && score >= 40 ? "card-highlighted" : ""}`}>
      {showScore && score >= 40 && (
        <div className="card-badge">✦ Recommended</div>
      )}

      <div className="card-emoji">{emoji}</div>
      <div className="card-cat">{product.category}</div>
      <div className="card-name">{product.name}</div>

      {/* Tags */}
      <div className="card-tags">
        {product.tags.split(" ").slice(0, 3).map((t) => (
          <span key={t} className="tag">{t}</span>
        ))}
      </div>

      {/* Match score bar */}
      {showScore && score !== null && (
        <div className="score-wrap">
          <div className="score-row">
            <span className="score-label">Match</span>
            <span className="score-pct">{score}%</span>
          </div>
          <div className="score-bar">
            <div className="score-fill" style={{ width: `${Math.min(score, 100)}%` }} />
          </div>
        </div>
      )}

      {/* Rating */}
      <div className="card-rating">
        {"★".repeat(Math.round(product.rating))}{"☆".repeat(5 - Math.round(product.rating))}
        <span className="rating-val">{product.rating}</span>
      </div>

      <div className="card-footer">
        <span className="card-price">₹{product.price.toLocaleString()}</span>
        <button className="similar-btn" onClick={() => onSimilar(product)}>
          Find similar →
        </button>
      </div>
    </div>
  );
}
