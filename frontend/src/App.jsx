import { useState, useEffect } from "react";
import ProductCard from "./components/ProductCard";
import PreferencePanel from "./components/PreferencePanel";
import SearchBar from "./components/SearchBar";
import "./App.css";

const API = "http://localhost:8000";

export default function App() {
  const [view, setView] = useState("home"); // "home" | "recommend" | "search" | "similar"
  const [products, setProducts] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [searchResults, setSearchResults] = useState([]);
  const [similarResults, setSimilarResults] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState([]);
  const [activeCategory, setActiveCategory] = useState("All");

  // Load all products and categories on mount
  useEffect(() => {
    fetch(`${API}/products`)
      .then((r) => r.json())
      .then(setProducts);

    fetch(`${API}/categories`)
      .then((r) => r.json())
      .then((cats) => setCategories(["All", ...cats]));
  }, []);

  // ── Handlers ────────────────────────────────────────────────────────────────

  async function handleRecommend(prefs) {
    setLoading(true);
    try {
      const res = await fetch(`${API}/recommend?top_n=8`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(prefs),
      });
      const data = await res.json();
      setRecommendations(data);
      setView("recommend");
    } finally {
      setLoading(false);
    }
  }

  async function handleSearch(query) {
    if (!query.trim()) return;
    setLoading(true);
    try {
      const res = await fetch(`${API}/search?q=${encodeURIComponent(query)}`);
      const data = await res.json();
      setSearchResults(data);
      setView("search");
    } finally {
      setLoading(false);
    }
  }

  async function handleSimilar(product) {
    setSelectedProduct(product);
    setLoading(true);
    try {
      const res = await fetch(`${API}/similar/${product.id}?top_n=4`);
      const data = await res.json();
      setSimilarResults(data);
      setView("similar");
    } finally {
      setLoading(false);
    }
  }

  // ── Filtered products for home grid ─────────────────────────────────────────
  const filteredProducts =
    activeCategory === "All"
      ? products
      : products.filter((p) => p.category === activeCategory);

  // ── Render ───────────────────────────────────────────────────────────────────
  return (
    <div className="app">
      {/* Header */}
      <header className="header">
        <div className="header-inner">
          <div className="logo" onClick={() => setView("home")}>
            <span className="logo-icon">◈</span>
            <span className="logo-text">RecoAI</span>
            <span className="logo-sub">NLP Recommendations</span>
          </div>
          <nav className="nav">
            <button className={view === "home" ? "nav-btn active" : "nav-btn"} onClick={() => setView("home")}>Browse</button>
            <button className={view === "recommend" ? "nav-btn active" : "nav-btn"} onClick={() => setView("recommend")}>For You</button>
          </nav>
        </div>
      </header>

      <main className="main">
        {/* Search bar always visible */}
        <SearchBar onSearch={handleSearch} loading={loading} />

        {/* Preference Panel */}
        <PreferencePanel categories={categories.filter(c => c !== "All")} onRecommend={handleRecommend} loading={loading} />

        {/* View: Recommendations */}
        {view === "recommend" && (
          <section className="section">
            <div className="section-header">
              <h2>Recommended for you</h2>
              <span className="badge purple">{recommendations.length} results · NLP matched</span>
            </div>
            <div className="grid">
              {recommendations.map((p) => (
                <ProductCard key={p.id} product={p} showScore onSimilar={handleSimilar} />
              ))}
            </div>
          </section>
        )}

        {/* View: Search */}
        {view === "search" && (
          <section className="section">
            <div className="section-header">
              <h2>Search results</h2>
              <span className="badge teal">{searchResults.length} results · TF-IDF search</span>
            </div>
            <div className="grid">
              {searchResults.map((p) => (
                <ProductCard key={p.id} product={p} showScore onSimilar={handleSimilar} />
              ))}
            </div>
          </section>
        )}

        {/* View: Similar products */}
        {view === "similar" && selectedProduct && (
          <section className="section">
            <div className="section-header">
              <h2>Similar to "{selectedProduct.name}"</h2>
              <span className="badge amber">Cosine similarity · content-based</span>
            </div>
            <div className="grid">
              {similarResults.map((p) => (
                <ProductCard key={p.id} product={p} showScore onSimilar={handleSimilar} />
              ))}
            </div>
            <button className="back-btn" onClick={() => setView("home")}>← Back to all products</button>
          </section>
        )}

        {/* View: Home - all products */}
        {view === "home" && (
          <section className="section">
            <div className="section-header">
              <h2>All products</h2>
              <span className="badge gray">{filteredProducts.length} products</span>
            </div>
            {/* Category filter chips */}
            <div className="chips">
              {categories.map((cat) => (
                <button
                  key={cat}
                  className={activeCategory === cat ? "chip active" : "chip"}
                  onClick={() => setActiveCategory(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>
            <div className="grid">
              {filteredProducts.map((p) => (
                <ProductCard key={p.id} product={p} onSimilar={handleSimilar} />
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
