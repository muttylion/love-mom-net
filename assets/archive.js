(() => {
  const selector = '.news-page .article-grid > .article-item';

  async function updateArchiveLink(link) {
    try {
      const response = await fetch(link.href, { cache: 'no-cache' });
      if (!response.ok) return;
      const page = new DOMParser().parseFromString(await response.text(), 'text/html');
      const count = page.querySelectorAll(selector).length;
      if (count) link.textContent = count === 1
        ? 'Browse 1 news article ↗'
        : `Browse all ${count} news articles ↗`;
    } catch {
      // The original link works without a total, even when the request fails.
    }
  }

  const link = document.getElementById('archive-link');
  if (link) updateArchiveLink(link);

  const nav = document.querySelector('.archive-months');
  if (!nav) return;
  const cards = document.querySelectorAll(selector);
  document.getElementById('article-total').textContent = ` (${cards.length})`;
  const groups = new Map();
  const years = new Set();
  for (const card of cards) {
    const date = card.querySelector('.item-date')?.textContent.trim();
    const match = date?.match(/^([A-Za-z]+) \d{1,2}, (\d{4})\b/);
    if (!match) return;
    const [, month, year] = match;
    years.add(year);
    const id = `news-${year}-${month.toLowerCase()}`;
    if (!groups.has(id)) groups.set(id, { month, year, first: card, count: 0 });
    groups.get(id).count++;
  }

  // Rebuild static fallback links when a new story changes a month boundary.
  nav.replaceChildren();
  for (const card of cards) {
    if (card.id.startsWith('news-')) {
      card.removeAttribute('id');
      card.removeAttribute('tabindex');
    }
  }
  for (const [id, { month, year, first, count }] of groups) {
    first.id = id;
    first.tabIndex = -1;
    const jump = document.createElement('a');
    jump.href = '#' + id;
    jump.textContent = `${month}${years.size > 1 ? ' ' + year : ''} (${count})`;
    nav.append(jump);
  }
  nav.hidden = groups.size < 2;
})();
