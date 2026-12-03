import fs from 'node:fs';
import path from 'node:path';
import {posts, site} from './build.mjs';

const esc = (s = '') => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const readTime = post => Math.max(1, Math.ceil(post.body.split(/\s+/).length / 210));
const prettyDate = value => new Intl.DateTimeFormat('en-US', {month:'short',day:'numeric',year:'numeric',timeZone:'UTC'}).format(new Date(value + 'T12:00:00Z'));
const topics = {
  'Award Travel':'Flights', 'Hotels':'Hotels', 'Credit Cards':'Credit cards',
  'Trip Report':'Trip stories','Trip Planning':'Trip stories',
};
const category = post => topics[post.tag] || 'Points strategy';
const tokyo = 'tokyo-japan-points-trip';
const postUrl = post => (post.slug === tokyo ? '/guides/' : '/posts/') + post.slug + '/';
const cover = post => post.image || '/images/tokyo-kaminarimon.jpg';
const nav = [
  ['/start/','Start here'], ['/posts/','Journal'], ['/guides/','Guides'],
  ['/cards/','Credit cards'], ['/templates/','Tools'], ['/shop/','Gear'],
];
const curated = [
  {url:'/guides/points-and-miles-start-here/', title:'Points and miles for beginners', topic:'Start here', description:'Start with a trip and decide what to earn from there.', image:'/images/tokyo-torii.jpg'},
  {url:'/guides/book-flights-with-points/', title:'How to book flights with points', topic:'Flights', description:'Find the route and cabin you want before committing rewards.', image:'/images/journal/connections.jpg'},
  {url:'/guides/book-hotels-with-points/', title:'How to book hotels with points', topic:'Hotels', description:'Compare points versus cash for the same room, dates and terms.', image:'/images/journal/resort-room.jpg'},
];
const paths = [
  ['01','New to points?','Pick a trip and work backward.','/start/'],
  ['02','Book a flight','Find award seats worth booking.','/posts/?topic=Flights'],
  ['03','Book a stay','Compare hotels and rewards.','/posts/?topic=Hotels'],
  ['04','Compare cards','Choose based on how you travel.','/cards/'],
];
function mark(route, target) {
  return route === target || route.startsWith(target) ? ' aria-current="' + (route === target ? 'page' : 'true') + '"' : '';
}
function shell(route, brand) {
  return `<a class="skip-link" href="#main">Skip to content</a><header class="ed-header"><div class="ed-top"><div class="ed-wrap"><span>Independent points &amp; travel guides</span><div><a href="/about/">About</a><a href="/contact/">Contact</a><a href="/rss.xml">RSS</a></div></div></div><div class="ed-wrap ed-brand-row">${brand}<div class="ed-brand-actions"><a class="ed-search-link" href="/search/"><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="10.5" cy="10.5" r="5.8"/><path d="m15 15 5 5"/></svg>Search</a><button type="button" class="ed-menu" aria-expanded="false" aria-controls="ed-nav">Menu</button></div></div><nav class="ed-nav" aria-label="Main navigation" id="ed-nav"><div class="ed-wrap">${nav.map(([u,l])=>`<a href="${u}"${mark(route,u)}>${l}</a>`).join('')}</div></nav></header>`;
}
function footer(brand) {
  return `<footer class="ed-footer"><div class="ed-wrap ed-footer-inner"><div>${brand.replace('class="ed-brand"', 'class="ed-brand ed-footer-brand"')}<p>Real trips, practical points advice, and the math behind the booking.</p></div><div><strong>Explore</strong><a href="/start/">Start here</a><a href="/posts/">Journal</a><a href="/guides/">Guides</a><a href="/templates/">Free tools</a></div><div><strong>About the site</strong><a href="/about/">About Kollin</a><a href="/contact/">Contact</a><a href="/work-with-me/">Partnerships</a><a href="/rss.xml">RSS feed</a></div><div><strong>Transparency</strong><a href="/disclosure/">Referral disclosure</a><a href="/privacy/">Privacy</a><a href="/terms/">Terms</a></div></div><div class="ed-wrap ed-copyright">© ${new Date().getUTCFullYear()} Reynolds Restful Getaways. Some links may earn a referral bonus. Always compare the public offer.</div></footer>`;
}
function label(text) { return `<span class="ed-kicker">${esc(text)}</span>`; }
function heading(kicker, title, link, linkLabel) {
  return `<div class="ed-section-head"><div>${kicker?label(kicker):''}<h2>${esc(title)}</h2></div>${link?`<a class="ed-text-link" href="${link}">${esc(linkLabel)}</a>`:''}</div>`;
}
function card(p, extra = '') {
  return `<article class="ed-card ${extra}"><a href="${postUrl(p)}" class="ed-card-image" tabindex="-1" aria-hidden="true"><img src="${esc(cover(p))}" loading="lazy" alt=""></a><div>${label(category(p))}<h3><a href="${postUrl(p)}">${esc(p.title)}</a></h3><p>${esc(p.description)}</p><small><time datetime="${esc(p.date)}">${prettyDate(p.date)}</time> · ${readTime(p)} min read</small></div></article>`;
}
function intro(kicker, title, description) {
  return `<header class="ed-page-intro ed-wrap">${label(kicker)}<h1>${esc(title)}</h1><p>${esc(description)}</p></header>`;
}
function homepage(newsletter) {
  const [lead] = posts;
  const select = slug => posts.find(p=>p.slug===slug);
  const top = [select('is-a-points-transfer-bonus-worth-it'),select('when-positioning-flights-are-worth-it'),select('hilton-fifth-night-free-points-math')];
  const latest = posts.slice(0,6);
  return `<main id="main" class="ed-home">
  <div class="ed-wrap ed-home-top"><div>${label('Points, miles & real trips')}<h1>Make your next trip<br> count.</h1></div><p>Find the flight. Price the stay. Know what you’ll pay before you transfer a point.</p></div>
  <section class="ed-wrap ed-spotlight" aria-label="Featured reading"><article class="ed-lead"><a class="ed-lead-image" href="${postUrl(lead)}" tabindex="-1" aria-hidden="true"><img src="${esc(cover(lead))}" alt="" fetchpriority="high"></a><div class="ed-lead-story">${label('Featured · ' + category(lead))}<h2><a href="${postUrl(lead)}">${esc(lead.title)}</a></h2><p>${esc(lead.description)}</p><small>By ${esc(site.author)} · ${readTime(lead)} min read</small></div></article>
  <aside class="ed-shortlist"><h2>Worth a read</h2>${top.map(p=>`<article><img src="${esc(cover(p))}" alt="" loading="lazy"><div>${label(category(p))}<h3><a href="${postUrl(p)}">${esc(p.title)}</a></h3></div></article>`).join('')}<a class="ed-text-link" href="/posts/">Browse the Journal</a></aside></section>
  <nav class="ed-wrap ed-pathways" aria-label="Find your next step">${paths.map(([n,t,d,u])=>`<a href="${u}"><span>${n}</span><div><strong>${t}</strong><small>${d}</small></div></a>`).join('')}</nav>
  <section class="ed-wrap ed-news-grid"><div>${heading('From the Journal','Latest posts','/posts/','All posts')}<div class="ed-list">${latest.map(p=>card(p)).join('')}</div></div>
  <aside class="ed-guide-side">${label('Save for later')}<h2>Field guides</h2><p>Start with the basics or jump straight to the booking you’re trying to make.</p>${curated.map(g=>`<a href="${g.url}"><small>${esc(g.topic)}</small><strong>${esc(g.title)}</strong></a>`).join('')}<a href="/calculator/"><small>Free tool</small><strong>Points vs. cash calculator</strong></a><a href="/templates/"><small>Free downloads</small><strong>Checklists &amp; trackers</strong></a></aside></section>
  <section class="ed-trip-band"><div class="ed-wrap">${heading('Trips we’ve taken','Out of the spreadsheet','/posts/?topic=Trip%20stories','More trip stories')}<div class="ed-trip-grid">${[select(tokyo),select('our-first-points-trip-to-paris')].map(p=>card(p)).join('')}</div></div></section>
  ${newsletter || ''}</main>`;
}
function guideHub(newsletter) {
  return `<main id="main">${intro('The reference desk','Points and miles field guides','A practical place to find the answer you need before you book. Start with the basics or go straight to flights and hotels.')}<section class="ed-wrap ed-guide-library" aria-label="Essential guides">${curated.map(g=>`<article class="ed-card"><a href="${g.url}" tabindex="-1" aria-hidden="true" class="ed-card-image"><img src="${g.image}" alt="" loading="lazy"></a><div>${label(g.topic)}<h2><a href="${g.url}">${esc(g.title)}</a></h2><p>${esc(g.description)}</p></div></article>`).join('')}</section><section class="ed-wrap ed-note ed-guide-next"><h2>Put this to work on a real trip</h2><p>Take the five-step beginner path or look through the Journal for specific examples and trip stories.</p><a href="/start/">Plan your first points trip</a><a href="/posts/?topic=Trip%20stories">Read trip stories</a></section>${newsletter || ''}</main>`;
}
function start() {
  const steps = [
    ['Pick one trip','Write down your date range, departure airports, destination and who’s coming.','Beginner roadmap','/posts/travel-rewards-beginner-roadmap/'],
    ['Take stock of your points','List the rewards you already have. Keep account numbers and passwords out of the worksheet.','Track rewards and benefits','/posts/how-i-track-credit-cards-points-and-benefits/'],
    ['Find a flight and a backup','Compare the total for everyone, check the cabin on every segment, and verify the award before transferring.','Search award availability','/posts/how-to-search-award-availability/'],
    ['Price the hotel both ways','Use the same nights and room type. Include any cash due on the award and compare cancellation rules.','Booking hotels with points','/guides/book-hotels-with-points/'],
    ['Make the booking decision','Add transfers, baggage and other cash costs. Keep your backup and write down the deadlines.','Compare points and cash','/calculator/'],
  ];
  return `<main id="main">${intro('The beginner route','Plan your first points trip','Work through five steps with a real trip in mind. You don’t have to earn more points or open a new card to start.')}<div class="ed-wrap ed-start-grid"><ol class="ed-steps">${steps.map(([t,d,l,u])=>`<li><div><h2>${t}</h2><p>${d}</p><a href="${u}">${l}</a></div></li>`).join('')}</ol><aside class="ed-note"><h2>Make a plan you can keep</h2><p>Use the free trip worksheet to collect what you find. It covers flights, hotels, points balances and your total out-of-pocket cost.</p><a class="ed-button" href="/downloads/first-points-trip-worksheet.md" download>Download trip worksheet</a></aside></div></main>`;
}
function calculator() {
  return `<main id="main">${intro('Free tool','Points vs. cash calculator','Compare the same flight or room and terms. Enter totals for the entire party and use one currency for both cash amounts.')}<div class="ed-wrap ed-start-grid"><form class="ed-tool ed-note" id="ed-calculator"><label>All-in cash price<input name="cash" type="number" min="0" step="0.01" inputmode="decimal" required placeholder="450.00"></label><label>Points needed<input name="points" type="number" min="1" step="1" inputmode="numeric" required placeholder="25000"></label><label>Cash due on the points booking<input name="fees" type="number" min="0" step="0.01" inputmode="decimal" required placeholder="50.00"></label><button class="ed-button" type="submit">Calculate value</button><output id="ed-calc-result" aria-live="polite"></output></form><aside class="ed-note"><h2>Read the result in context</h2><p>The formula is (cash price minus award cash charges) ÷ points used. A price you would never pay makes the comparison look better than it is. Compare cancellation rules and consider any points you’d earn with a paid booking.</p><a href="/posts/points-or-cash-how-i-decide/">Read the points or cash guide</a></aside></div></main>`;
}
function search() {
  return `<main id="main">${intro('Find what you need','Search Reynolds Restful Getaways','Look up a destination, award-booking question or travel rewards topic.')}<div class="ed-wrap ed-search-page"><form id="ed-search" role="search"><label for="ed-query">Search articles, guides and tools</label><div><input id="ed-query" name="q" type="search" maxlength="120" placeholder="Try Hilton or business class"><button class="ed-button">Search</button></div></form><p id="ed-search-status" aria-live="polite">Enter a search term to get started.</p><ul id="ed-results"></ul><noscript><p>Search requires JavaScript. <a href="/posts/">Browse all posts</a> or <a href="/guides/">browse guides</a>.</p></noscript></div></main>`;
}
function newPage(route, title, description, body, noindex = false) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)} | ${esc(site.name)}</title><meta name="description" content="${esc(description)}"><link rel="canonical" href="${esc(site.url + route)}">${noindex?'<meta name="robots" content="noindex,follow">':''}<link rel="icon" href="/favicon.svg"></head><body>${body}</body></html>`;
}
// Keep SEO and social previews in sync with the editorial pages they describe.
const searchCopy = {
  '/': ['Points and Miles Travel Guides', 'Plan your first award trip, find two seats on the same flight, and compare points with cash using original guides and free tools.', '/images/tokyo-pagoda.jpg'],
  '/cards/': ['Compare Travel Credit Cards', 'Compare a curated selection of travel credit cards by annual fee, benefits, and how you travel. See which card fits and when to skip it.'],
  '/guides/': ['Free Points and Miles Guides', 'Find practical guides to earning rewards, booking flights and hotels with points, and planning your first award trip.'],
  '/about/': ['About Kollin Reynolds', 'Meet Kollin Reynolds, the founder behind Reynolds Restful Getaways and its original points and miles guides.'],
  '/disclosure/': ['Affiliate and Referral Disclosure', 'See how referral links and affiliate compensation work on Reynolds Restful Getaways.'],
  '/privacy/': ['Privacy Policy', 'Learn how Reynolds Restful Getaways handles website analytics, contact messages, and newsletter requests.'],
  '/terms/': ['Terms of Use', 'Read the terms for using Reynolds Restful Getaways and its travel guides, recommendations, and tools.'],
  '/shop/': ['Recommended Travel Gear', 'Browse practical packing, charging, and comfort gear suggested by Reynolds Restful Getaways.'],
  '/contact/': ['Contact Reynolds Restful Getaways', 'Get in touch with Reynolds Restful Getaways for questions or feedback about the site and its travel guides.'],
  '/guides/points-and-miles-start-here/': ['Points and Miles for Beginners', 'Learn how to pick a trip, take stock of your rewards, and avoid transferring points before finding a bookable award.'],
  '/guides/book-flights-with-points/': ['How to Book Flights With Points', 'Find award seats, compare miles and fees, and confirm the itinerary before transferring points to book your flight.'],
  '/guides/book-hotels-with-points/': ['How to Book Hotels With Points', 'Compare a hotel award with the cash rate for the same dates and room, including fees and cancellation rules.'],
  '/guides/tokyo-japan-points-trip/': ['Our Tokyo Trip With Points and Miles', 'See how we planned our summer trip to Tokyo, where points helped, and what we would do differently next time.'],
  '/start/': ['Plan Your First Points Trip', 'Pick a trip, find an award flight and hotel, and compare your total cash cost. Includes a free five-step trip worksheet.', '/images/journal/planning-map.jpg'],
  '/calculator/': ['Points vs. Cash Calculator', 'Calculate cents per point after award fees and compare paying with cash or points for the same flight or hotel.', '/images/journal/booking-desk.jpg'],
};
function updateSearchCopy(html, route) {
  const [title, description, image] = searchCopy[route];
  const name = title === site.name ? title : title + ' | ' + site.name;
  const meta = (attribute, key, value) => {
    const pattern = new RegExp(`<meta\\b[^>]*\\b${attribute}="${key}"[^>]*>`);
    const tag = `<meta ${attribute}="${key}" content="${esc(value)}">`;
    html = pattern.test(html) ? html.replace(pattern, () => tag) : html.replace('</head>', () => tag + '</head>');
  };
  html = html.replace(/<title>[^<]*<\/title>/, () => `<title>${esc(name)}</title>`);
  meta('name', 'description', description);
  meta('property', 'og:type', 'website');
  meta('property', 'og:title', name);
  meta('property', 'og:description', description);
  meta('property', 'og:url', site.url + route);
  if (image) meta('property', 'og:image', site.url + image);
  meta('name', 'twitter:card', 'summary_large_image');
  return html;
}

export function buildEditorial(dist) {
  // Reuse the exact globe, plane, and wordmark from the previous homepage.
  const oldHome = fs.readFileSync(path.join(dist,'index.html'),'utf8');
  const original = oldHome.match(/<a class="brand" href="\/"[^>]*>[\s\S]*?<\/a>/)?.[0];
  if (!original) throw new Error('Original Reynolds Restful Getaways logo is missing.');
  const brand = original.replace('class="brand"', 'class="ed-brand"');
  const remove = ['sample-travel-card','sample-hotel-card','sample-cash-back-card'];
  for (const slug of remove) fs.rmSync(path.join(dist,'cards',slug), {recursive:true,force:true});
  const aliases = {'/posts/tokyo-japan-points-trip/':'/guides/tokyo-japan-points-trip/','/resources/':'/guides/'};
  const write = (route,html) => {
    const dir = path.join(dist,route); fs.mkdirSync(dir,{recursive:true}); fs.writeFileSync(path.join(dir,'index.html'),html);
  };
  const added = [
    ['/start/','Plan your first points trip','A five-step path and free worksheet for a real award itinerary.',start(),false],
    ['/calculator/','Points vs. cash calculator','Compare a cash price with the total points and cash due on the same booking.',calculator(),false],
    ['/search/','Search','Search the Journal, guides and free trip-planning tools.',search(),true],
  ];
  for (const page of added) write(page[0],newPage(...page));
  for (const [from,to] of Object.entries(aliases)) write(from,newPage(to,'Find the updated page','This content has moved.',`<main id="main" class="ed-wrap ed-work"><h1>This page has moved</h1><p><a href="${to}">Continue to the updated page</a>.</p></main>`,true).replace('</head>',`<meta http-equiv="refresh" content="0;url=${to}"></head>`));
  const recurse=(dir)=>{
    for(const e of fs.readdirSync(dir,{withFileTypes:true})) {
      const file=path.join(dir,e.name);
      if(e.isDirectory()) recurse(file);
      else if(e.name === 'index.html' || e.name === '404.html') {
        const route=e.name==='404.html'?'/404/':'/'+path.relative(dist,dir).split(path.sep).filter(Boolean).join('/')+(dir===dist?'':'/');
        if (route.startsWith('/go/') || route.startsWith('/consultations/')) continue;
        let html=fs.readFileSync(file,'utf8');
        if(route==='/'){
          const newsletter=html.match(/<section class="newsletter wrap">[\s\S]*?<\/section>/)?.[0];
          html=html.replace(/<main\b[^>]*>[\s\S]*?<\/main>/,()=>homepage(newsletter));
        } else if(route==='/guides/'){
          const newsletter=html.match(/<section class="newsletter wrap">[\s\S]*?<\/section>/)?.[0];
          html=html.replace(/<main\b[^>]*>[\s\S]*?<\/main>/,()=>guideHub(newsletter));
        } else if(route==='/posts/'){
          html=html.replace('<h2 id="archive-title">Browse posts</h2>','<div class="ed-section-head"><h2 id="archive-title">Browse posts</h2><a class="ed-text-link" href="/search/">Search articles</a></div>');
        } else if(route==='/cards/'){
          html=html.replace(/<h1>[\s\S]*?<\/h1>/,'<h1>Compare travel credit cards</h1>');
        } else if(route==='/templates/'){
          html=html.replace('</main>',`<section class="ed-wrap ed-tool-shelf ed-note"><h2>Plan your first points trip</h2><p>Work through a complete itinerary or run the math on a cash-versus-points booking.</p><a href="/downloads/first-points-trip-worksheet.md" download>Download the trip worksheet</a><a href="/calculator/">Points vs. cash calculator</a></section></main>`);
        }
        html=html.replace(/<body(?:\s[^>]*)?>[\s\S]*?(?=<main\b)/,()=>`<body class="rrg-editorial">${shell(route, brand)}`);
        html=html.replace(/<main>/,'<main id="main">');
        html=html.replace(/<footer\b[^>]*>[\s\S]*?<\/footer>/,()=>footer(brand));
        if(!html.includes('class="ed-footer"')) html=html.replace('</body>',()=>footer(brand)+'</body>');
        if(route!=='/posts/tokyo-japan-points-trip/') html=html.replaceAll('href="/posts/tokyo-japan-points-trip/"','href="/guides/tokyo-japan-points-trip/"');
        html=html.replace('</head>','<link rel="stylesheet" href="/editorial.css"><script defer src="/editorial.js"></script></head>');
        if(Object.hasOwn(searchCopy, route)) html=updateSearchCopy(html, route);
        fs.writeFileSync(file,html);
      }
    }
  };
  recurse(dist);
  const index=[
    ...posts.map(p=>({url:postUrl(p),title:p.title,topic:category(p),description:p.description})),
    ...curated,
    {url:'/start/',title:'Plan your first points trip',topic:'Start here',description:'A five-step path and free trip worksheet for your first award booking.'},
    {url:'/calculator/',title:'Points vs. cash calculator',topic:'Tools',description:'Calculate cents per point using the cash price and fees.'},
    {url:'/cards/',title:'Compare travel credit cards',topic:'Credit cards',description:'Compare curated travel cards by benefits, fees and who they fit.'},
    {url:'/templates/',title:'Free checklists and trackers',topic:'Tools',description:'Award searches, points tracking and a trip planning worksheet.'},
  ];
  fs.writeFileSync(path.join(dist,'search-index.json'),JSON.stringify(index));
  const sitemapFile=path.join(dist,'sitemap.xml');
  let xml=fs.readFileSync(sitemapFile,'utf8').replace(/<url>.*?<loc>(.*?)<\/loc>.*?<\/url>/gs,(all,url)=>{
    const route=new URL(url).pathname.replace(/\/?$/,'/');
    return aliases[route] || /^\/cards\/sample-/.test(route) ? '' : all;
  });
  for(const [url,, , , noindex] of added) if(!noindex) xml=xml.replace('</urlset>',`<url><loc>${esc(site.url+url)}</loc></url></urlset>`);
  fs.writeFileSync(sitemapFile,xml);
  const rss=path.join(dist,'rss.xml');
  fs.writeFileSync(rss,fs.readFileSync(rss,'utf8').replaceAll(site.url+'/posts/'+tokyo+'/',site.url+'/guides/'+tokyo+'/'));
}
