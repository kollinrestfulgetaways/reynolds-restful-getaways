import fs from 'node:fs';
import path from 'node:path';
import { posts, site } from './build.mjs';

const escapeHtml = (value = '') => String(value).replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[char]);

const journal = '/posts/';
const tokyo = 'tokyo-japan-points-trip';
const href = post => post.slug === tokyo ? `/guides/${tokyo}/` : `${journal}${post.slug}/`;
const date = value => new Intl.DateTimeFormat('en-US', {
  dateStyle: 'long', timeZone: 'UTC',
}).format(new Date(`${value}T12:00:00Z`));
const duration = post => Math.max(1, Math.ceil(post.body.trim().split(/\s+/).length / 210));
const categories = new Map([
  ['Trip Report', 'Trip stories'], ['Trip Planning', 'Trip stories'],
  ['Award Travel', 'Flights'], ['Hotels', 'Hotels'],
  ['Credit Cards', 'Credit cards'], ['Basics', 'Points strategy'],
  ['Points Strategy', 'Points strategy'], ['Organization', 'Points strategy'],
]);
const category = post => categories.get(post.tag) || 'Points strategy';
const image = post => post.image && !post.image.endsWith('.svg') ? post.image : (
  category(post) === 'Flights' ? '/images/journal/connections.jpg' :
  category(post) === 'Hotels' ? '/images/journal/city-hotel-room.jpg' : '/images/tokyo-kaminarimon.jpg'
);

function metadata(title, description, route, imagePath, type) {
  const name = escapeHtml(`${title} | ${site.name}`);
  const summary = escapeHtml(description);
  const url = escapeHtml(site.url + route);
  const imageUrl = /^https?:\/\//i.test(imagePath) ? imagePath : site.url + imagePath;
  return `<title>${name}</title><meta name="description" content="${summary}"><link rel="canonical" href="${url}"><meta property="og:type" content="${type}"><meta property="og:title" content="${name}"><meta property="og:description" content="${summary}"><meta property="og:url" content="${url}"><meta property="og:image" content="${escapeHtml(imageUrl)}">`;
}

function renderCard(post) {
  const url = href(post);
  return `<article class="guide-card journal-card" data-category="${escapeHtml(category(post))}"><a class="guide-image" href="${url}" tabindex="-1" aria-hidden="true"><img src="${escapeHtml(image(post))}" alt="" loading="lazy"><span>${escapeHtml(category(post))}</span></a><div class="guide-text"><small><time datetime="${escapeHtml(post.date)}">${date(post.date)}</time> · ${duration(post)} min read</small><h3><a href="${url}">${escapeHtml(post.title)}</a></h3><p>${escapeHtml(post.description)}</p></div></article>`;
}

function markNavigation(html, isJournal = false) {
  const newLink = `<a${isJournal ? ' class="current" aria-current="page"' : ''} href="/posts/">Journal</a>`;
  return html.replace(/(<nav class="nav-links"[^>]*>)([\s\S]*?)(<\/nav>)/,
    (_, start, links, end) => start + newLink + (isJournal ? links.replace('class="current"', 'class=""') : links) + end);
}

function articleBody(post) {
  const chapters = [];
  const body = post.html.replace(/<h2>(.*?)<\/h2>/g, (_, title) => {
    const id = `section-${chapters.length + 1}`;
    chapters.push({ id, title });
    return `<h2 id="${id}">${title}</h2>`;
  });
  const contents = chapters.length > 1 ? `<nav class="journal-contents" aria-label="In this article"><h2>In this article</h2><ul>${chapters.map(({ id, title }) => `<li><a href="#${id}">${title.replace(/<\/?a\b[^>]*>/g, '')}</a></li>`).join('')}</ul></nav>` : '';
  const takeaway = post.takeaway ? `<div class="journal-takeaway"><span class="eyebrow">Quick take</span><p>${escapeHtml(post.takeaway)}</p></div>` : '';
  const credit = post.imageSource && post.imageCredit ? `<figcaption class="wrap journal-photo-credit"><a href="${escapeHtml(post.imageSource)}">${escapeHtml(post.imageCredit)}</a></figcaption>` : '';
  const hero = `<figure class="journal-cover"><div class="article-image journal-image"><img src="${escapeHtml(image(post))}" alt="${escapeHtml(post.imageAlt || '')}" fetchpriority="high"></div>${credit}</figure>`;
  const related = posts.filter(p => p.slug !== post.slug).sort((a, b) =>
    Number(category(b) === category(post)) - Number(category(a) === category(post))
  ).slice(0, 3);
  return `<main id="main" class="journal">
  <article aria-labelledby="article-title">
    <header class="wrap article-head"><a class="back" href="/posts/">← All posts</a><span class="eyebrow">${escapeHtml(category(post))}</span><h1 id="article-title">${escapeHtml(post.title)}</h1><p>${escapeHtml(post.description)}</p><div class="byline">By ${escapeHtml(site.author)} · <time datetime="${escapeHtml(post.date)}">${date(post.date)}</time> · ${duration(post)} min read</div></header>
    ${hero}
    <div class="wrap article-layout"><div class="prose">${takeaway}${contents}${body}</div><aside class="article-aside"><span class="eyebrow">Trip planning tools</span><h3>Put your next trip on paper.</h3><p>Keep dates, prices, award searches and booking deadlines in one place.</p><a class="text-link" href="/templates/">Browse free templates →</a></aside></div>
  </article>
  <section class="wrap journal-related" aria-labelledby="related-title"><h2 id="related-title">Keep reading</h2><div class="guide-grid">${related.map(renderCard).join('')}</div><a class="text-link" href="/posts/">All posts →</a></section>
</main>`;
}

export function buildJournal({ dist, overlay }) {
  // Keep the journal on the same header, footer and styles as the rest of the live site.
  const guideShell = fs.readFileSync(path.join(overlay, 'guides/index.html'), 'utf8');
  const link = '<link rel="stylesheet" href="/journal.css">';
  const shell = markNavigation(guideShell, true).replace('</head>', link + '<link rel="alternate" type="application/rss+xml" title="Travel journal RSS" href="/rss.xml"></head>');
  const makePage = (meta, main) => shell
    .replace(/<title>[\s\S]*?(?=<meta name="twitter:card")/, () => meta)
    .replace(/<main\b[^>]*>[\s\S]*?<\/main>/, () => main);
  const write = (route, html) => {
    const dir = path.join(dist, route);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'index.html'), html);
  };

  // Patch only the modern site's navigation; the legacy template already links to the journal.
  function addJournalNav(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const file = path.join(dir, entry.name);
      if (entry.isDirectory()) addJournalNav(file);
      else if (entry.name === 'index.html') {
        const html = fs.readFileSync(file, 'utf8');
        if (html.includes('class="nav-links"')) fs.writeFileSync(file, markNavigation(html));
      }
    }
  }
  addJournalNav(dist);
  const filters = ['All posts', ...new Set(categories.values())].filter(group =>
    group === 'All posts' || posts.some(post => category(post) === group));
  write(journal, makePage(
    metadata('Travel Journal', 'Trip reports, award flight strategies, hotel points and practical lessons from Reynolds Restful Getaways.', journal, '/images/paris-eiffel-street.jpg', 'website'),
    `<main id="main" class="journal"><header class="wrap journal-intro"><span class="eyebrow">Reynolds Restful Getaways</span><h1>Travel journal</h1><p>Find trip stories, points math and the booking choices worth thinking through before you spend.</p></header><section class="wrap journal-archive" aria-labelledby="archive-title"><h2 id="archive-title">Browse posts</h2><div class="filters" aria-label="Filter posts">${filters.map((label, i) => `<button type="button" aria-pressed="${i === 0}">${escapeHtml(label)}</button>`).join('')}</div><div class="guide-grid">${posts.map(renderCard).join('')}</div></section></main>`,
  ));

  for (const post of posts) {
    if (post.slug === tokyo) continue; // Preserve the redesigned Tokyo story and its gallery and referral disclosure.
    write(href(post), makePage(
      metadata(post.title, post.description, href(post), image(post), 'article') + `<meta property="article:published_time" content="${escapeHtml(post.date)}">`,
      articleBody(post),
    ));
  }

  const home = path.join(dist, 'index.html');
  const latest = posts.slice(0, 3);
  const latestSection = `<section class="wrap journal journal-latest" aria-labelledby="journal-latest-title"><div class="journal-section-heading"><div><span class="eyebrow">From the travel journal</span><h2 id="journal-latest-title">Latest posts</h2></div><a class="text-link" href="/posts/">Browse all posts →</a></div><div class="guide-grid">${latest.map(renderCard).join('')}</div></section>`;
  fs.writeFileSync(home, fs.readFileSync(home, 'utf8')
    .replace('</head>', link + '</head>')
    .replace('</main>', () => latestSection + '</main>'));
}
