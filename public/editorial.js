(() => {
  const menu = document.querySelector('.ed-menu');
  const nav = document.getElementById('ed-nav');
  if (menu && nav) {
    document.body.setAttribute('data-menu-enhanced','');
    function toggle(open) {
      menu.setAttribute('aria-expanded', String(open));
      nav.classList.toggle('ed-open', open);
    }
    menu.addEventListener('click', () => toggle(menu.getAttribute('aria-expanded') !== 'true'));
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') { toggle(false); menu.focus(); }
    });
  }
  if (document.querySelector('.journal-archive')) {
    const filters = [...document.querySelectorAll('.journal-archive button')];
    const selected = new URLSearchParams(location.search).get('topic');
    if (selected) filters.find(button => button.textContent.trim().toLowerCase() === selected.toLowerCase())?.click();
  }
  const calculator = document.getElementById('ed-calculator');
  if (calculator) calculator.addEventListener('submit', event => {
    event.preventDefault();
    const values = new FormData(calculator);
    const cash = Number(values.get('cash')), points = Number(values.get('points')), fees = Number(values.get('fees'));
    const result = document.getElementById('ed-calc-result');
    if (!calculator.reportValidity() || ![cash,points,fees].every(Number.isFinite) || points < 1 || cash < 0 || fees < 0) {
      result.textContent = 'Enter valid cash amounts and at least one point.'; return;
    }
    const diff = cash - fees;
    result.textContent = diff < 0
      ? 'The points booking costs more in cash before you spend any points.'
      : `${(diff * 100 / points).toFixed(2)} cents per point. Using points saves ${diff.toFixed(2)} in cash, in the currency you entered.`;
  });
  const search = document.getElementById('ed-search');
  if (!search) return;
  const q = document.getElementById('ed-query');
  const status = document.getElementById('ed-search-status');
  const list = document.getElementById('ed-results');
  const clean = s => s.normalize('NFKD').toLocaleLowerCase('en-US').replace(/[\u0300-\u036f]/g,'');
  let data;
  let id = 0;
  async function run() {
    const turn = ++id;
    const value = q.value.trim().slice(0,120);
    const terms = clean(value).match(/[a-z0-9]+/g) || [];
    list.replaceChildren();
    if (!terms.length) { status.textContent = 'Enter a search term to get started.'; return; }
    status.textContent = 'Searching…';
    try {
      data ||= await fetch('/search-index.json').then(res => {
        if(!res.ok) throw new Error('Search unavailable'); return res.json();
      });
      if (turn !== id) return;
      const matches = data.map(item => {
        const title = clean(item.title);
        const full = clean([item.title,item.topic,item.description].join(' '));
        return {item, score:terms.every(term=>full.includes(term)) ? 1 + terms.reduce((n,t)=>n+(title.includes(t)?2:0),0) : 0};
      }).filter(entry=>entry.score>0).sort((a,b)=>b.score-a.score);
      status.textContent = matches.length ? `${matches.length} result${matches.length===1?'':'s'} for “${value}”.` : `No results for “${value}”. Try a shorter search or visit the Journal.`;
      for (const {item} of matches) {
        const u = new URL(item.url,location.origin);
        if (u.origin !== location.origin) continue;
        const li = document.createElement('li');
        const tag = document.createElement('small');
        tag.textContent = item.topic;
        const a = document.createElement('a');
        a.href = u.pathname;
        a.textContent = item.title;
        const summary = document.createElement('p');
        summary.textContent = item.description;
        li.append(tag,document.createElement('br'),a,summary);
        list.append(li);
      }
    } catch { if (turn === id) status.textContent = 'Search is unavailable right now. You can still browse the Journal or Guides.'; }
  }
  search.addEventListener('submit', event => {
    event.preventDefault();
    const url = new URL(location.href);
    q.value.trim() ? url.searchParams.set('q',q.value.trim()) : url.searchParams.delete('q');
    history.replaceState(null,'',url);
    run();
  });
  q.value = (new URLSearchParams(location.search).get('q') || '').slice(0,120);
  if(q.value) run();
})();
