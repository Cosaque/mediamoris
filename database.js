const Database = require('better-sqlite3');
const path = require('path');

const db = new Database(path.join(__dirname, 'mediamoris.db'));

// Enable WAL mode for better concurrent read performance
db.pragma('journal_mode = WAL');

db.exec(`
  CREATE TABLE IF NOT EXISTS articles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    link TEXT NOT NULL UNIQUE,
    description TEXT,
    author TEXT,
    source_name TEXT NOT NULL,
    source_color TEXT,
    pub_date TEXT,
    pub_timestamp INTEGER,
    fetched_at INTEGER DEFAULT (strftime('%s', 'now'))
  );

  CREATE INDEX IF NOT EXISTS idx_pub_timestamp ON articles(pub_timestamp DESC);
  CREATE INDEX IF NOT EXISTS idx_source ON articles(source_name);
`);

const insertArticle = db.prepare(`
  INSERT OR IGNORE INTO articles (title, link, description, author, source_name, source_color, pub_date, pub_timestamp)
  VALUES (@title, @link, @description, @author, @source_name, @source_color, @pub_date, @pub_timestamp)
`);

function addArticles(articles) {
  const insertMany = db.transaction((items) => {
    let inserted = 0;
    for (const item of items) {
      const result = insertArticle.run(item);
      if (result.changes > 0) inserted++;
    }
    return inserted;
  });
  return insertMany(articles);
}

const getArticles = db.prepare(`
  SELECT * FROM articles
  ORDER BY pub_timestamp DESC
  LIMIT @limit OFFSET @offset
`);

const getArticlesBySource = db.prepare(`
  SELECT * FROM articles
  WHERE source_name = @source
  ORDER BY pub_timestamp DESC
  LIMIT @limit OFFSET @offset
`);

const getSources = db.prepare(`
  SELECT source_name, source_color, COUNT(*) as count
  FROM articles
  GROUP BY source_name
  ORDER BY source_name
`);

module.exports = {
  db,
  addArticles,
  getArticles,
  getArticlesBySource,
  getSources,
};
