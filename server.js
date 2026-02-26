const express = require('express');
const path = require('path');
const { getArticles, getArticlesBySource, getSources } = require('./database');
const { fetchAll, SOURCES } = require('./fetcher');

const app = express();
const PORT = process.env.PORT || 3000;
const FETCH_INTERVAL = 10 * 60 * 1000; // 10 minutes

// Serve static frontend files
app.use(express.static(path.join(__dirname, 'public')));

// API: Get articles with pagination
app.get('/api/articles', (req, res) => {
  const limit = Math.min(parseInt(req.query.limit) || 20, 100);
  const offset = parseInt(req.query.offset) || 0;
  const source = req.query.source || null;

  try {
    let articles;
    if (source) {
      articles = getArticlesBySource.all({ source, limit, offset });
    } else {
      articles = getArticles.all({ limit, offset });
    }
    res.json({ articles, offset, limit, hasMore: articles.length === limit });
  } catch (err) {
    console.error('API error:', err.message);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// API: Get list of sources
app.get('/api/sources', (req, res) => {
  try {
    const sources = getSources.all();
    res.json({ sources });
  } catch (err) {
    console.error('API error:', err.message);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// API: Trigger manual refresh
app.post('/api/refresh', async (req, res) => {
  try {
    const results = await fetchAll();
    res.json({ results });
  } catch (err) {
    console.error('Refresh error:', err.message);
    res.status(500).json({ error: 'Refresh failed' });
  }
});

// Initial fetch on startup
fetchAll().then(() => {
  console.log('Initial fetch complete.');
});

// Schedule periodic fetching
setInterval(fetchAll, FETCH_INTERVAL);

app.listen(PORT, () => {
  console.log(`MediaMoris running at http://localhost:${PORT}`);
});
