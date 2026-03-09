const express = require("express");
const fetch   = require("node-fetch");
const app     = express();
const PORT    = process.env.PORT || 3000;

// ── CORS: allow requests from any Squarespace domain ──────────
app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET");
  next();
});

// ── /search?q=amazing+fantasy+15 ─────────────────────────────
app.get("/search", async (req, res) => {
  const q = req.query.q;
  if (!q) return res.status(400).json({ error: "Missing q param" });
  try {
    const url = `https://www.pricecharting.com/api/products?q=${encodeURIComponent(q)}&category=comic-books&status=price-guide`;
    const r   = await fetch(url, { headers: { "User-Agent": "ComicPriceProxy/1.0" } });
    const j   = await r.json();
    res.json(j);
  } catch (e) {
    res.status(502).json({ error: "Upstream fetch failed", detail: e.message });
  }
});

// ── /product?id=123 ───────────────────────────────────────────
app.get("/product", async (req, res) => {
  const id = req.query.id;
  if (!id) return res.status(400).json({ error: "Missing id param" });
  try {
    const url = `https://www.pricecharting.com/api/product?id=${encodeURIComponent(id)}`;
    const r   = await fetch(url, { headers: { "User-Agent": "ComicPriceProxy/1.0" } });
    const j   = await r.json();
    res.json(j);
  } catch (e) {
    res.status(502).json({ error: "Upstream fetch failed", detail: e.message });
  }
});

// ── Health check (also used by keep-alive pings) ──────────────
app.get("/ping", (req, res) => res.json({ ok: true, ts: Date.now() }));

app.listen(PORT, () => console.log(`Proxy running on port ${PORT}`));
