"""
Product Recommendation System - Backend API
Uses NLP (TF-IDF) + Cosine Similarity to recommend products
"""

from fastapi import FastAPI, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from sklearn.preprocessing import MinMaxScaler
import pandas as pd

# ── App setup ────────────────────────────────────────────────────────────────
app = FastAPI(title="Product Recommendation API", version="1.0.0")

# Allow React frontend (running on port 3000) to call this API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Sample product data ───────────────────────────────────────────────────────
# In a real project this would come from a database
PRODUCTS = [
    {"id": 1,  "name": "Mechanical Keyboard",        "category": "Tech",    "price": 7499,  "rating": 4.5, "tags": "gaming typing rgb switches mechanical clicky"},
    {"id": 2,  "name": "Noise Cancelling Headphones","category": "Tech",    "price": 12999, "rating": 4.7, "tags": "wireless audio noise cancelling premium audiophile focus"},
    {"id": 3,  "name": "4K Monitor",                 "category": "Tech",    "price": 22999, "rating": 4.6, "tags": "display 4k gaming professional ultrawide work"},
    {"id": 4,  "name": "Gaming Mouse",               "category": "Gaming",  "price": 3299,  "rating": 4.4, "tags": "gaming precision rgb high dpi esports"},
    {"id": 5,  "name": "PS5 Controller",             "category": "Gaming",  "price": 5999,  "rating": 4.8, "tags": "gaming console wireless haptic feedback dualsense"},
    {"id": 6,  "name": "RGB LED Strip",              "category": "Gaming",  "price": 899,   "rating": 4.2, "tags": "rgb lighting gaming setup decoration ambient"},
    {"id": 7,  "name": "Yoga Mat Premium",           "category": "Fitness", "price": 2499,  "rating": 4.5, "tags": "yoga fitness non-slip exercise health workout"},
    {"id": 8,  "name": "Whey Protein Powder",        "category": "Fitness", "price": 1899,  "rating": 4.3, "tags": "protein fitness nutrition muscle building health supplement"},
    {"id": 9,  "name": "Running Shoes",              "category": "Fitness", "price": 4999,  "rating": 4.6, "tags": "running fitness health lightweight marathon shoes"},
    {"id": 10, "name": "Printed Kurta",              "category": "Fashion", "price": 1299,  "rating": 4.1, "tags": "ethnic fashion casual cotton printed traditional"},
    {"id": 11, "name": "Denim Jacket",               "category": "Fashion", "price": 2799,  "rating": 4.3, "tags": "fashion western casual denim jacket outfit"},
    {"id": 12, "name": "Silk Saree",                 "category": "Fashion", "price": 5499,  "rating": 4.7, "tags": "fashion ethnic traditional silk saree festival banarasi"},
    {"id": 13, "name": "Atomic Habits",              "category": "Books",   "price": 499,   "rating": 4.9, "tags": "books self-help productivity habits mindset improvement"},
    {"id": 14, "name": "Clean Code",                 "category": "Books",   "price": 699,   "rating": 4.8, "tags": "books programming software engineering code practices tech"},
    {"id": 15, "name": "The Alchemist",              "category": "Books",   "price": 349,   "rating": 4.7, "tags": "books fiction inspiration journey philosophy soul"},
    {"id": 16, "name": "Turmeric Face Mask",         "category": "Health",  "price": 349,   "rating": 4.4, "tags": "skincare natural health turmeric face glow beauty"},
    {"id": 17, "name": "Multivitamin Pack",          "category": "Health",  "price": 799,   "rating": 4.5, "tags": "health supplements immunity vitamins daily wellness"},
    {"id": 18, "name": "Green Tea Box",              "category": "Health",  "price": 299,   "rating": 4.6, "tags": "health wellness antioxidant organic green tea drink"},
    {"id": 19, "name": "Smart Watch",                "category": "Tech",    "price": 15999, "rating": 4.5, "tags": "smartwatch fitness health tracking wearable tech wireless"},
    {"id": 20, "name": "Resistance Bands Set",       "category": "Fitness", "price": 799,   "rating": 4.3, "tags": "fitness workout resistance bands home exercise strength"},
]

# ── NLP Engine ────────────────────────────────────────────────────────────────
# TF-IDF converts product text into numeric vectors.
# Cosine similarity then measures how "close" two products are.

df = pd.DataFrame(PRODUCTS)

# Combine name + category + tags into one text field for NLP
df["text"] = df["name"] + " " + df["category"] + " " + df["tags"]

vectorizer = TfidfVectorizer(stop_words="english")
tfidf_matrix = vectorizer.fit_transform(df["text"])   # shape: (20 products, N words)

# Pre-compute similarity between ALL pairs of products (20x20 matrix)
product_similarity = cosine_similarity(tfidf_matrix)  # values 0.0 → 1.0

# ── Pydantic Models (request/response shapes) ─────────────────────────────────
class UserPreferences(BaseModel):
    liked_categories: List[str] = []   # e.g. ["Tech", "Gaming"]
    keywords: List[str] = []           # e.g. ["gaming", "rgb", "wireless"]
    budget: Optional[int] = None       # max price in ₹

class RecommendedProduct(BaseModel):
    id: int
    name: str
    category: str
    price: int
    rating: float
    tags: str
    match_score: float   # 0 → 100, how well it matches the user

# ── Helper: score a product against user preferences ──────────────────────────
def compute_match_score(product: dict, prefs: UserPreferences) -> float:
    score = 0.0
    text = (product["name"] + " " + product["tags"] + " " + product["category"]).lower()

    # +25 per keyword match (NLP text matching)
    for kw in prefs.keywords:
        if kw.lower() in text:
            score += 25

    # +20 if category matches
    if product["category"] in prefs.liked_categories:
        score += 20

    # +10 bonus for high-rated products
    if product["rating"] >= 4.5:
        score += 10

    # budget filter: if over budget, halve the score
    if prefs.budget and product["price"] > prefs.budget:
        score *= 0.5

    return min(round(score, 1), 99.0)   # cap at 99%

# ── Routes ────────────────────────────────────────────────────────────────────

@app.get("/")
def root():
    return {"message": "Product Recommendation API is running!"}


@app.get("/products", response_model=List[dict])
def get_all_products():
    """Return all products (no recommendations)."""
    return PRODUCTS


@app.get("/categories")
def get_categories():
    """Return unique category list."""
    return sorted(df["category"].unique().tolist())


@app.post("/recommend", response_model=List[RecommendedProduct])
def recommend(prefs: UserPreferences, top_n: int = Query(default=6, ge=1, le=20)):
    """
    Core recommendation endpoint.
    
    How it works:
    1. Score every product against the user's preferences using NLP keyword matching
    2. Sort by score descending
    3. Return top N results
    """
    results = []
    for product in PRODUCTS:
        score = compute_match_score(product, prefs)
        results.append({**product, "match_score": score})

    # Sort: first by match_score, then by rating for ties
    results.sort(key=lambda x: (x["match_score"], x["rating"]), reverse=True)
    return results[:top_n]


@app.get("/similar/{product_id}", response_model=List[RecommendedProduct])
def get_similar(product_id: int, top_n: int = Query(default=4, ge=1, le=10)):
    """
    Content-based filtering: find products similar to a given product.
    Uses pre-computed TF-IDF cosine similarity matrix.
    """
    # Find the row index of the product
    matches = df[df["id"] == product_id]
    if matches.empty:
        return []

    idx = matches.index[0]
    sim_scores = list(enumerate(product_similarity[idx]))

    # Sort by similarity score, skip itself (score=1.0)
    sim_scores = sorted(sim_scores, key=lambda x: x[1], reverse=True)
    sim_scores = [s for s in sim_scores if s[0] != idx][:top_n]

    result = []
    for i, score in sim_scores:
        product = PRODUCTS[i]
        result.append({**product, "match_score": round(score * 100, 1)})
    return result


@app.get("/search")
def search_products(q: str = Query(..., min_length=1)):
    """
    NLP-powered search: transform query into TF-IDF vector and find closest products.
    """
    query_vec = vectorizer.transform([q])
    scores = cosine_similarity(query_vec, tfidf_matrix)[0]

    results = []
    for i, score in enumerate(scores):
        product = PRODUCTS[i]
        results.append({**product, "match_score": round(score * 100, 1)})

    results.sort(key=lambda x: x["match_score"], reverse=True)
    return [r for r in results if r["match_score"] > 0][:8]
