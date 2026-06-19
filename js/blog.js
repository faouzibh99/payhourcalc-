/* ==========================================================================
   PayHourCalc.com — Blog engine
   Fetches data/posts.json and renders:
   - Home page latest-posts grid
   - Blog listing grid (with ad injection every 3 cards)
   - Single article page (TOC, related posts, prev/next)
   ========================================================================== */

(function () {
  'use strict';

  let _postsCache = null;

  async function fetchPosts() {
    if (_postsCache) return _postsCache;
    try {
      const res = await fetch('data/posts.json');
      if (!res.ok) throw new Error('Failed to load posts');
      _postsCache = await res.json();
      return _postsCache;
    } catch (e) {
      console.error('[Blog] Could not load posts.json', e);
      return [];
    }
  }

  function formatDate(iso) {
    const d = new Date(iso + 'T00:00:00');
    return d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  }

  function slugUrl(id) {
    return `blog-post.html?slug=${encodeURIComponent(id)}`;
  }

  function postCardHtml(post) {
    return `
      <a class="post-card" href="${slugUrl(post.id)}">
        <div class="post-card-img"><img src="${post.image}" alt="${escapeHtml(post.title)}" loading="lazy"></div>
        <div class="post-card-body">
          <span class="post-cat">${escapeHtml(post.category)}</span>
          <h3>${escapeHtml(post.title)}</h3>
          <p>${escapeHtml(post.excerpt)}</p>
          <div class="post-meta"><span>${formatDate(post.date)}</span><span>·</span><span>${escapeHtml(post.readTime)}</span></div>
        </div>
      </a>`;
  }

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  function adSlotHtml(index) {
    return `<div class="adsense-slot rectangle" data-slot="blog-grid-${index}" data-size="336x280" style="grid-column: span 1;"></div>`;
  }

  /* ---------- Home page grid ---------- */
  async function renderHomeGrid(containerId, count) {
    const container = document.getElementById(containerId);
    if (!container) return;
    const posts = await fetchPosts();
    const latest = posts.slice(0, count);
    if (!latest.length) {
      container.innerHTML = '<p>Blog posts are loading… if this persists, please refresh the page.</p>';
      return;
    }
    container.innerHTML = latest.map(postCardHtml).join('');
  }

  /* ---------- Blog listing grid (with ad injection every 3 cards) ---------- */
  async function renderBlogGrid(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;
    const posts = await fetchPosts();
    if (!posts.length) {
      container.innerHTML = '<p>Unable to load blog posts right now. Please refresh the page.</p>';
      return;
    }
    let html = '';
    posts.forEach((post, i) => {
      html += postCardHtml(post);
      if ((i + 1) % 3 === 0 && i !== posts.length - 1) {
        html += adSlotHtml(i);
      }
    });
    container.innerHTML = html;
  }

  /* ---------- Single article page ---------- */
  function getSlugFromUrl() {
    const params = new URLSearchParams(window.location.search);
    return params.get('slug');
  }

  function buildToc(contentHtml) {
    const wrapper = document.createElement('div');
    wrapper.innerHTML = contentHtml;
    const headings = wrapper.querySelectorAll('h2[id]');
    if (!headings.length) return '';
    const items = Array.from(headings).map(h => `<li><a href="#${h.id}">${h.textContent}</a></li>`).join('');
    return `<nav class="toc"><h2>On this page</h2><ol>${items}</ol></nav>`;
  }

  function injectAdsIntoContent(contentHtml) {
    let count = 0;
    return contentHtml
      .replace(/\[AD1\]/g, () => `<div class="adsense-slot banner" data-slot="article-ad-1" data-size="responsive"></div>`)
      .replace(/\[AD2\]/g, () => `<div class="adsense-slot banner" data-slot="article-ad-2" data-size="responsive"></div>`)
      .replace(/\[AD3\]/g, () => `<div class="adsense-slot banner" data-slot="article-ad-3" data-size="responsive"></div>`);
  }

  function authorInitials() {
    return 'PH';
  }

  async function renderArticlePage() {
    const root = document.getElementById('articleRoot');
    if (!root) return;

    const slug = getSlugFromUrl();
    const posts = await fetchPosts();

    if (!slug || !posts.length) {
      root.innerHTML = '<p>Article not found. <a href="blog.html">Back to blog</a></p>';
      return;
    }

    const index = posts.findIndex(p => p.id === slug);
    const post = posts[index];

    if (!post) {
      root.innerHTML = '<p>Sorry, we couldn\'t find that article. <a href="blog.html">Back to blog</a></p>';
      return;
    }

    // SEO meta
    document.title = `${post.title} | PayHourCalc Blog`;
    setMeta('description', post.metaDescription || post.excerpt);
    setMeta('og:title', post.title, true);
    setMeta('og:description', post.metaDescription || post.excerpt, true);
    setMeta('og:image', post.image, true);
    setMeta('og:type', 'article', true);
    const canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) canonical.href = `https://payhourcalc.com/blog-post.html?slug=${post.id}`;

    // JSON-LD Article schema
    const ldScript = document.createElement('script');
    ldScript.type = 'application/ld+json';
    ldScript.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: post.title,
      description: post.metaDescription || post.excerpt,
      image: post.image,
      datePublished: post.date,
      author: { '@type': 'Organization', name: 'PayHourCalc' },
      publisher: { '@type': 'Organization', name: 'PayHourCalc' }
    });
    document.head.appendChild(ldScript);

    const contentWithAds = injectAdsIntoContent(post.content);
    const toc = buildToc(contentWithAds);

    const prev = posts[index + 1]; // older
    const next = posts[index - 1]; // newer

    const related = posts
      .filter(p => p.id !== post.id && p.category === post.category)
      .slice(0, 3);
    const fallback = posts.filter(p => p.id !== post.id && p.category !== post.category).slice(0, 3 - related.length);
    const relatedPosts = related.concat(fallback);

    root.innerHTML = `
      <div class="article-header">
        <span class="eyebrow">${escapeHtml(post.category)}</span>
        <h1>${escapeHtml(post.title)}</h1>
        <div class="article-meta">
          <span>${formatDate(post.date)}</span><span>·</span><span>${escapeHtml(post.readTime)}</span>
        </div>
      </div>
      <div class="article-cover"><img src="${post.image}" alt="${escapeHtml(post.title)}"></div>

      <div class="article-layout">
        <div>
          ${toc}
          <div class="article-body">${contentWithAds}</div>

          <div class="tags">${(post.tags || []).map(t => `<span class="tag">${escapeHtml(t)}</span>`).join('')}</div>

          <div class="share-row">
            <span>Share:</span>
            <a class="share-btn" target="_blank" rel="noopener" href="https://twitter.com/intent/tweet?url=${encodeURIComponent(location.href)}&text=${encodeURIComponent(post.title)}" aria-label="Share on X"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M18.9 2H22l-7.6 8.7L23.3 22H16.8l-5.2-6.8L5.6 22H2.5l8.2-9.3L1.7 2h6.7l4.7 6.2L18.9 2zm-1.2 18h1.7L7.4 4H5.6l12.1 16z"/></svg></a>
            <a class="share-btn" target="_blank" rel="noopener" href="https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(location.href)}" aria-label="Share on LinkedIn"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M4.98 3.5C4.98 4.88 3.87 6 2.5 6S0 4.88 0 3.5 1.12 1 2.5 1s2.48 1.12 2.48 2.5zM.5 8.25h4V23h-4V8.25zM8.5 8.25h3.83v2.01h.05c.53-1 1.84-2.06 3.79-2.06 4.05 0 4.8 2.67 4.8 6.13V23h-4v-6.7c0-1.6-.03-3.66-2.23-3.66-2.24 0-2.58 1.75-2.58 3.55V23h-4V8.25z"/></svg></a>
            <a class="share-btn" target="_blank" rel="noopener" href="https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(location.href)}" aria-label="Share on Facebook"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.99 3.66 9.13 8.44 9.88v-6.99H7.9v-2.89h2.54V9.79c0-2.5 1.49-3.89 3.77-3.89 1.09 0 2.23.2 2.23.2v2.45h-1.26c-1.24 0-1.63.77-1.63 1.56v1.88h2.78l-.45 2.89h-2.33v6.99C18.34 21.13 22 16.99 22 12z"/></svg></a>
          </div>

          <div class="author-box">
            <div class="author-avatar">${authorInitials()}</div>
            <div>
              <h4>PayHourCalc Team</h4>
              <p>Practical guides on timesheets, overtime, and pay — written to be useful, not just SEO filler.</p>
            </div>
          </div>

          <div class="prev-next">
            ${prev ? `<a class="pn-card prev" href="${slugUrl(prev.id)}"><span>← Previous</span><h4>${escapeHtml(prev.title)}</h4></a>` : '<div></div>'}
            ${next ? `<a class="pn-card next" href="${slugUrl(next.id)}"><span>Next →</span><h4>${escapeHtml(next.title)}</h4></a>` : '<div></div>'}
          </div>
        </div>

        <aside>
          <div class="sidebar-widget">
            <div class="adsense-slot rectangle" data-slot="sidebar-1" data-size="336x280"></div>
          </div>
          <div class="sidebar-widget">
            <h3>Related Articles</h3>
            ${relatedPosts.map(p => `
              <a class="related-post" href="${slugUrl(p.id)}">
                <img src="${p.image}" alt="${escapeHtml(p.title)}" loading="lazy">
                <h5>${escapeHtml(p.title)}</h5>
              </a>`).join('')}
          </div>
          <div class="sidebar-widget">
            <h3>Try the calculator</h3>
            <p style="font-size:0.88rem;color:var(--ink-soft);margin-bottom:14px;">Calculate your exact work hours and overtime in seconds.</p>
            <a href="index.html" class="btn btn-primary btn-block">Open calculator</a>
          </div>
        </aside>
      </div>
    `;

    // re-run adsense slot fill + FAQ accordion logic for dynamically injected content
    document.querySelectorAll('.adsense-slot').forEach(slot => {
      if (!slot.textContent.trim()) {
        slot.textContent = `Ad slot: ${slot.dataset.slot || ''} (${slot.dataset.size || 'responsive'})`;
      }
    });
  }

  function setMeta(name, content, isProperty) {
    const attr = isProperty ? 'property' : 'name';
    let el = document.querySelector(`meta[${attr}="${name}"]`);
    if (!el) {
      el = document.createElement('meta');
      el.setAttribute(attr, name);
      document.head.appendChild(el);
    }
    el.setAttribute('content', content);
  }

  window.PayHourBlog = {
    fetchPosts,
    renderHomeGrid,
    renderBlogGrid,
    renderArticlePage,
  };
})();
