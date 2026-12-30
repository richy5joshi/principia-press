window.pressReady.then(()=>{
const spotlight = document.querySelector('.spotlight');
if (spotlight) {
  const shelf = [...document.querySelectorAll('.shelf a')];
  const link = spotlight.querySelector('a');
  const controls = spotlight.querySelector('.spot-controls');
  const pad = n => String(n).padStart(2, '0');
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  const cover = link.querySelector('img');
  const caption = link.querySelector('span');
  let index = 0;
  let change = 0;
  controls.hidden = false;
  controls.querySelectorAll('button').forEach((button, i) => {
    button.onclick = () => {
      index = (index + (i ? 1 : -1) + shelf.length) % shelf.length;
      const book = shelf[index];
      link.href = book.href;
      link.querySelector('.book-price').textContent = book.querySelector('.book-price').textContent;
      const request = ++change;
      cover.src = book.querySelector('img').src;
      cover.getAnimations().forEach(animation => animation.cancel());
      caption.getAnimations().forEach(animation => animation.cancel());
      cover.decode().then(() => {
        if (request !== change || !motion.matches) return;
        const direction = i ? 1 : -1;
        cover.animate([
          {opacity: .25, transform: 'perspective(850px) translateX(' + direction * 38 + 'px) rotateY(' + direction * 35 + 'deg) rotate(-9deg)'},
          {opacity: 1, transform: 'perspective(850px) translateX(0) rotateY(0) rotate(-9deg)'}
        ], {duration: 430, easing: 'cubic-bezier(.16,.78,.22,1)'});
        caption.animate([{opacity: .2, translate: '0 6px'}, {opacity: 1, translate: '0 0'}], 250);
      }).catch(() => { /* The image element still provides its normal fallback. */ });
      link.querySelector('span').textContent = book.querySelector('h3').firstChild.textContent.trim();
      spotlight.querySelector('#position').textContent = pad(index + 1) + ' / ' + pad(shelf.length);
      spotlight.style.setProperty('--panel', getComputedStyle(book.firstElementChild).backgroundColor);
    };
  });
}

const toolbar = document.querySelector('.store-tools');
if (toolbar) {
  const form = document.querySelector('.store-search');
  const query = form.elements.q;
  const filters = toolbar.querySelectorAll('[data-filter]');
  const reset = toolbar.querySelector('.results button');
  const status = toolbar.querySelector('[role=status]');
  const params = new URLSearchParams(location.search);
  query.value = params.get('q') || '';
  let topic = [...filters].some(b => b.dataset.filter === params.get('topic')) ? params.get('topic') : '0';
  const order = toolbar.querySelector('#book-order');
  const available = toolbar.querySelector('#available');
  const grid = document.querySelector('.book-grid');
  if (order && [...order.options].some(o => o.value === params.get('sort'))) order.value = params.get('sort');
  if (available) available.checked = params.get('available') === '1';
  const key = 'principia-saved';
  let saved = new Set();
  let temporary = false;
  try {
    saved = new Set(JSON.parse(localStorage.getItem(key) || '[]'));
  } catch { temporary = true; }

  const books = [...document.querySelectorAll('.book-card')].map(card => {
    const id = card.querySelector('.book-cover').getAttribute('href');
    const title = card.querySelector('h2').textContent.trim();
    const text = [card.textContent, filters[card.dataset.topic].textContent, id.split('.')[0], 'VLSI'].join(' ').toLowerCase();
    const save = document.createElement('button');
    save.className = 'save';
    save.setAttribute('aria-label', 'Save ' + title);
    save.innerHTML = '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8"><path d="M12 21 3 12C-3 5 6 -1 12 6 18 -1 27 5 21 12Z"/></svg>';
    card.append(save);
    save.onclick = () => {
      saved.has(id) ? saved.delete(id) : saved.add(id);
      try { localStorage.setItem(key, JSON.stringify([...saved])); }
      catch { temporary = true; }
      render();
      if (card.hidden) filters[5].focus();
    };
    const price = Number(card.querySelector('.book-price').textContent.replace(/[^0-9.]/g,''));
    return {card, id, text, save, title, price, offline: !!card.querySelector('.pp-offline')};
  });

  function sortBooks() {
    const by = order?.value;
    const sorted = [...books];
    if (by === 'title') sorted.sort((a,b)=>a.title.localeCompare(b.title,'en'));
    if (by === 'low' || by === 'high') sorted.sort((a,b)=>(a.price-b.price)*(by==='low'?1:-1));
    for (const book of sorted) grid.append(book.card);
  }
  function render() {
    const words = query.value.trim().toLowerCase().split(/\s+/);
    let count = 0;
    for (const {card, id, text, save, offline} of books) {
      const match = topic === '0' || topic === card.dataset.topic || (topic === '5' && saved.has(id));
      card.hidden = (available?.checked && offline) || !match || !words.every(word => text.includes(word));
      if (!card.hidden) count++;
      save.setAttribute('aria-pressed', String(saved.has(id)));
      save.title = saved.has(id) ? 'Remove from saved' : 'Save for later';
    }
    filters.forEach(b => b.setAttribute('aria-pressed', String(topic === b.dataset.filter)));
    filters[5].textContent = 'Saved (' + saved.size + ')';
    status.textContent = count ? count + (count === 1 ? ' e-book' : ' e-books')
      : topic === '5' && !saved.size ? 'Use the heart on a book to save it here.' : 'No matches. Try another title or topic.';
    if (temporary && saved.size) status.textContent += ' Saved for this page only.';
    reset.hidden = topic === '0' && !query.value && !available?.checked && (!order || order.value === 'featured');
    const url = new URL(location.href);
    if (query.value) url.searchParams.set('q', query.value);
    else url.searchParams.delete('q');
    if (topic !== '0') url.searchParams.set('topic', topic);
    else url.searchParams.delete('topic');
    if (available?.checked) url.searchParams.set('available','1');
    else url.searchParams.delete('available');
    if (order && order.value !== 'featured') url.searchParams.set('sort',order.value);
    else url.searchParams.delete('sort');
    toolbar.dispatchEvent(new Event('resultschange'));
    if (url.href !== location.href) history.replaceState(null, '', url);
  }

  filters.forEach(b => b.onclick = () => { topic = b.dataset.filter; render(); });
  if (order) order.onchange = () => { sortBooks(); render(); };
  if (available) available.onchange = render;
  if (order) sortBooks();
  query.oninput = render;
  form.onsubmit = event => { event.preventDefault(); render(); query.blur(); };
  reset.onclick = () => { query.value = ''; topic = '0'; if (order) {order.value='featured'; available.checked=false; sortBooks();} render(); filters[0].focus(); };
  toolbar.hidden = false;
  render();
}
const artwork = document.querySelector('.service-art');
if (artwork && 'IntersectionObserver' in window) {
  const reveal = new IntersectionObserver(entries => {
    if (entries.some(entry => entry.isIntersecting)) {
      artwork.classList.add('shown');
      reveal.disconnect();
    }
  }, {threshold: .5});
  reveal.observe(artwork);
}

});