const RSSParser = require('rss-parser');
const { execSync } = require('child_process');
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
    url: 'https://allafrica.com/tools/headlines/rdf/mauritius/headlines.rdf',
    color: '#1a73e8',
  },
  {
    name: 'ION News',
    url: 'https://ionnews.mu/feed/',
    color: '#f57c00',
  },
  {
    name: 'Le Mauricien',
    url: 'https://www.lemauricien.com/feed/',
    color: '#00897b',
  },
  {
    name: 'MBC',
    url: 'https://www.mbcradio.tv/rss.xml',
    color: '#8e24aa',
  },
  {
    name: 'Mauritius Times',
    url: 'https://www.mauritiustimes.com/mt/feed/',
    color: '#c62828',
  },
  {
    name: 'ICT.io',
    url: 'https://ict.io/feed/',
    color: '#2e7d32',
  },
  {
    name: 'BIZweek',
    url: 'https://bizweek.mu/feed/',
    color: '#0d47a1',
  },
  {
    name: 'INFORMUS',
    url: 'https://news.google.com/rss/search?q=site:informus.mu&hl=fr&gl=MU&ceid=MU:fr',
    color: '#e65100',
  },
  {
    name: "L'Eco Austral",
    url: 'https://ecoaustral.com/feed/',
    color: '#00695c',
  },
  {
    name: 'Scoop MU',
    url: 'https://scoop.mu/feed/',
    color: '#ad1457',
  },
];

function fetchUrlWithPython(url) {
  const pythonScript = `
import urllib.request
import sys
try:
    req = urllib.request.Request(
        "${url}",
        headers={
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
            'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8'
        }
    )
    with urllib.request.urlopen(req, timeout=15) as response:
        sys.stdout.buffer.write(response.read())
except Exception as e:
    print(str(e), file=sys.stderr)
    sys.exit(1)
`;
  const base64Script = Buffer.from(pythonScript).toString('base64');
  const stdout = execSync(`echo "${base64Script}" | base64 -d | python3`, { encoding: 'utf-8' });
  return stdout;
}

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
    
    // Only apply cache buster to Le Mauricien and Mauritius Times
    let fetchUrl = source.url;
    if (source.name === "Le Mauricien" || source.name === "Mauritius Times") {
      fetchUrl = source.url.includes('?') 
        ? `${source.url}&_t=${Date.now()}` 
        : `${source.url}?_t=${Date.now()}`;
    }
      
    let feed;
    try {
      feed = await parser.parseURL(fetchUrl);
    } catch (normalErr) {
      console.log(`    Standard fetch failed for ${source.name} (${normalErr.message}), trying python fallback...`);
      const xmlString = fetchUrlWithPython(fetchUrl);
      feed = await parser.parseString(xmlString);
    }
    
    let items = feed.items || [];
    
    if (source.name === "L'Express") {
      // Filter items from AllAfrica feed that are specifically from L'Express
      items = items.filter(item => {
        const desc = item.contentSnippet || item.content || item.description || '';
        const title = item.title || '';
        return desc.includes("[L'Express]") || title.includes("[L'Express]");
      }).map(item => {
        // Strip the [L'Express] tag from the description
        let rawDescription = item.contentSnippet || item.content || item.description || '';
        rawDescription = rawDescription.replace(/\[L'Express\]\s*/i, '');
        return {
          ...item,
          description: rawDescription
        };
      });
    }

    const articles = items.map((item) => {
      const rawDescription =
        item.contentSnippet || item.content || item.description || '';
      const description = truncateToLines(cleanHTML(rawDescription));
      const author =
        item.creator || item.author || item['dc:creator'] || '';
      const pubDate = item.pubDate || item.isoDate || '';
      const pubTimestamp = pubDate ? Math.floor(new Date(pubDate).getTime() / 1000) : 0;

      let title = cleanHTML(item.title || '');
      
      // Clean Google News title suffix if needed
      if (source.name === "INFORMUS") {
        title = title.replace(/\s*-\s*informus\.mu\s*$/i, '');
      }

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
    `[${new Date().toLocaleTimeString( { hour12: false })}] Done: ${ok}/${SOURCES.length} sources OK\n`
  );
  return summary;
}

module.exports = { fetchAll, SOURCES };
