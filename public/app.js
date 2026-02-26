(() => {
  const PAGE_SIZE = 20;
  let offset = 0;
  let loading = false;
  let hasMore = true;
  let currentSource = '';
  let totalLoaded = 0;

  const feedEl = document.getElementById('feed');
  const loadMoreEl = document.getElementById('loadMore');
  const filtersEl = document.getElementById('filters');
  const sourceListEl = document.getElementById('sourceList');
  const refreshBtn = document.getElementById('refreshBtn');
  const loadingEl = document.getElementById('loading');
  const articleCountEl = document.getElementById('articleCount');

  // Relative time formatting
  function timeAgo(dateStr) {
    if (!dateStr) return '';
    const now = Date.now();
    const then = new Date(dateStr).getTime();
    const diff = Math.floor((now - then) / 1000);

    if (diff < 60) return "à l'instant";
    if (diff < 3600) return `il y a ${Math.floor(diff / 60)} min`;
    if (diff < 86400) return `il y a ${Math.floor(diff / 3600)}h`;
    if (diff < 604800) return `il y a ${Math.floor(diff / 86400)}j`;
    const d = new Date(dateStr);
    return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
  }

  // Format absolute date
  function formatDate(dateStr) {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    const date = d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
    const time = d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
    return `${date} à ${time}`;
  }

  // Build article HTML
  function renderArticle(article) {
    const el = document.createElement('div');
    el.className = 'article';

    const sourceColor = article.source_color || '#1a1a1a';

    const descHTML = article.description
      ? `<div class="article-description">${article.description}</div>`
      : '';

    const authorHTML = article.author
      ? `<span class="meta-sep">&middot;</span><span class="article-author">${article.author}</span>`
      : '';

    el.innerHTML = `
      <div class="article-header">
        <span class="article-source-tag" style="color:${sourceColor}" data-source="${article.source_name}">
          <span class="source-indicator" style="background:${sourceColor}"></span>
          ${article.source_name}
        </span>
        <span class="article-date-tag">${article.pub_date ? formatDate(article.pub_date) : ''}</span>
      </div>
      <div class="article-title">
        <a href="${article.link}" target="_blank" rel="noopener noreferrer">${article.title}</a>
      </div>
      <div class="article-meta">
        <span class="article-time">${article.pub_date ? timeAgo(article.pub_date) : ''}</span>
        ${authorHTML}
      </div>
      ${descHTML}
      <a href="${article.link}" target="_blank" rel="noopener noreferrer" class="article-read">
        Lire
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="M12 5l7 7-7 7"/></svg>
      </a>
    `;

    // Click on source tag to filter
    const sourceTag = el.querySelector('.article-source-tag');
    if (sourceTag) {
      sourceTag.addEventListener('click', () => {
        setFilter(article.source_name);
      });
    }

    return el;
  }

  // Update article count display
  function updateCount() {
    if (articleCountEl) {
      articleCountEl.textContent = totalLoaded > 0 ? `${totalLoaded} articles` : '';
    }
  }

  // Fetch articles from API
  async function loadArticles(reset = false) {
    if (loading || (!hasMore && !reset)) return;
    loading = true;

    if (reset) {
      offset = 0;
      hasMore = true;
      totalLoaded = 0;
      feedEl.innerHTML = '';
      loadingEl.style.display = 'flex';
      feedEl.appendChild(loadingEl);
    }

    loadMoreEl.style.display = 'flex';

    const params = new URLSearchParams({ limit: PAGE_SIZE, offset });
    if (currentSource) params.set('source', currentSource);

    try {
      const res = await fetch(`/api/articles?${params}`);
      const data = await res.json();

      loadingEl.style.display = 'none';

      if (data.articles.length === 0 && offset === 0) {
        feedEl.innerHTML = '<div class="empty">Aucun article disponible. Cliquez sur Rafraîchir.</div>';
      }

      for (const article of data.articles) {
        feedEl.appendChild(renderArticle(article));
      }

      offset += data.articles.length;
      totalLoaded += data.articles.length;
      hasMore = data.hasMore;
      updateCount();
    } catch (err) {
      console.error('Failed to load articles:', err);
      if (offset === 0) {
        loadingEl.innerHTML = '<span>Erreur de chargement. Réessayez.</span>';
      }
    }

    loadMoreEl.style.display = 'none';
    loading = false;
  }

  // Load sources for sidebar and filter buttons
  async function loadSources() {
    try {
      const res = await fetch('/api/sources');
      const data = await res.json();

      // Clear existing dynamic filter buttons (keep "Tout")
      const existing = filtersEl.querySelectorAll('.filter-btn:not([data-source=""])');
      existing.forEach(b => b.remove());

      // Main filter buttons (top 4 by article count)
      const mainSources = data.sources
        .sort((a, b) => b.count - a.count)
        .slice(0, 4);

      for (const s of mainSources) {
        const btn = document.createElement('button');
        btn.className = 'filter-btn';
        btn.dataset.source = s.source_name;
        btn.textContent = s.source_name;
        filtersEl.appendChild(btn);
      }

      // Sidebar source list
      sourceListEl.innerHTML = '';
      for (const s of data.sources.sort((a, b) => a.source_name.localeCompare(b.source_name))) {
        const li = document.createElement('li');
        li.dataset.source = s.source_name;
        li.innerHTML = `
          <span class="source-dot" style="background:${s.source_color || '#888'}"></span>
          <span>${s.source_name}</span>
          <span class="source-count">${s.count}</span>
        `;
        sourceListEl.appendChild(li);
      }
    } catch (err) {
      console.error('Failed to load sources:', err);
    }
  }

  // Set source filter
  function setFilter(source) {
    currentSource = currentSource === source ? '' : source;

    // Update filter buttons
    filtersEl.querySelectorAll('.filter-btn').forEach(btn => {
      const isActive = btn.dataset.source === currentSource;
      const isAll = btn.dataset.source === '' && currentSource === '';
      btn.classList.toggle('active', isActive || isAll);
    });

    // Update sidebar
    sourceListEl.querySelectorAll('li').forEach(li => {
      li.classList.toggle('active', li.dataset.source === currentSource);
    });

    loadArticles(true);
  }

  // Event: Filter button clicks
  filtersEl.addEventListener('click', (e) => {
    const btn = e.target.closest('.filter-btn');
    if (!btn) return;
    setFilter(btn.dataset.source);
  });

  // Event: Sidebar source clicks
  sourceListEl.addEventListener('click', (e) => {
    const li = e.target.closest('li');
    if (!li) return;
    setFilter(li.dataset.source);
  });

  // Event: Refresh button
  refreshBtn.addEventListener('click', async () => {
    refreshBtn.classList.add('spinning');
    try {
      await fetch('/api/refresh', { method: 'POST' });
      await loadSources();
      await loadArticles(true);
    } catch (err) {
      console.error('Refresh failed:', err);
    }
    refreshBtn.classList.remove('spinning');
  });

  // Infinite scroll
  window.addEventListener('scroll', () => {
    const scrollBottom = window.innerHeight + window.scrollY;
    const docHeight = document.documentElement.scrollHeight;
    if (scrollBottom >= docHeight - 400) {
      loadArticles();
    }
  });

  // Initial load
  loadArticles(true);
  loadSources();
})();
