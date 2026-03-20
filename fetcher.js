const RSSParser = require('rss-parser');
const { addArticles } = require('./database');
const { categorize } = require('./categorizer');

const parser = new RSSParser({
  timeout: 15000,
  headers: {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8',
  },
});

// Sources with confirmed working RSS feeds
const SOURCES = [
  {
    name: "L'Express",
    url: 'https://lexpress.mu/rss.xml',
    color: '#1a73e8',
  },
  {
    name: 'ION News',
    url: 'https://ionnews.mu/feed',
    color: '#f57c00',
  },
  {
    name: 'Le Mauricien',
    url: 'https://lemauricien.com/feed',
    color: '#00897b',
  },
  {
    name: 'MBC',
    url: 'https://www.mbcradio.tv/rss.xml',
    color: '#8e24aa',
  },
  {
    name: 'Mauritius Times',
    url: 'https://mauritiustimes.com/feed',
    color: '#c62828',
  },
  {
    name: 'ICT.io',
    url: 'https://ict.io/feed',
    color: '#2e7d32',
  },
  {
    name: 'BIZweek',
    url: 'https://bizweek.mu/feed',
    color: '#0d47a1',
  },
  {
    name: 'INFORMUS',
    url: 'https://informus.mu/feed',
    color: '#e65100',
  },
  {
    name: "L'Eco Austral",
    url: 'https://www.ecoaustral.com/feed',
    color: '#00695c',
  },
  {
    name: 'Scoop MU',
    url: 'https://scoop.mu/feed',
    color: '#ad1457',
  },
];

function cleanHTML(html) {
  if (!html) return '';
  // Strip HTML tags, decode common entities, trim
  return html
    .replace(/<[^>]*>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function truncateToLines(text, maxLines = 10) {
  if (!text) return '';
  // Approximate: ~80 chars per line, max 10 lines = 800 chars
  const maxChars = maxLines * 80;
  if (text.length <= maxChars) return text;
  return text.substring(0, maxChars).replace(/\s+\S*$/, '') + '...';
}

async function fetchSource(source) {
  try {
    console.log(`  Fetching ${source.name}...`);
    const feed = await parser.parseURL(source.url);
    const articles = (feed.items || []).map((item) => {
      const rawDescription =
        item.contentSnippet || item.content || item.description || '';
      const description = truncateToLines(cleanHTML(rawDescription));
      const author =
        item.creator || item.author || item['dc:creator'] || '';
      const pubDate = item.pubDate || item.isoDate || '';
      const pubTimestamp = pubDate ? Math.floor(new Date(pubDate).getTime() / 1000) : 0;

      const title = cleanHTML(item.title || '');
      const categories = categorize(title, description);

      return {
        title,
        link: item.link || '',
        description,
        author: cleanHTML(author),
        source_name: source.name,
        source_color: source.color,
        pub_date: pubDate,
        pub_timestamp: pubTimestamp,
        categories: categories.join(','),
      };
    });

    // Filter out articles without title or link
    const valid = articles.filter((a) => a.title && a.link);
    const inserted = addArticles(valid);
    console.log(
      `  ${source.name}: ${valid.length} articles parsed, ${inserted} new`
    );
    return { source: source.name, success: true, count: valid.length, inserted };
  } catch (err) {
    console.error(`  ${source.name}: ERROR - ${err.message}`);
    return { source: source.name, success: false, error: err.message };
  }
}

async function fetchAll() {
  console.log(`[${new Date().toLocaleTimeString()}] Fetching all sources...`);
  const results = await Promise.allSettled(SOURCES.map(fetchSource));
  const summary = results.map((r) => r.value || r.reason);
  const ok = summary.filter((s) => s && s.success).length;
  console.log(
    `[${new Date().toLocaleTimeString()}] Done: ${ok}/${SOURCES.length} sources OK\n`
  );
  return summary;
}

module.exports = { fetchAll, SOURCES };
