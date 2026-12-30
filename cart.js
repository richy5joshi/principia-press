(() => {
  const books = window.pressBooks;
  const key = 'principia.cart.v1';
  const read = () => {
    try {
      const ids = JSON.parse(localStorage.getItem(key));
      if (Array.isArray(ids)) return new Set(ids.filter(id => typeof id === 'string' && Object.hasOwn(books,id)));
    } catch {}
    return new Set();
  };
  let selected = read(), temporary = false;
  const tray = document.createElement('dialog');
  tray.id = 'pp-cart';
  tray.setAttribute('aria-labelledby','pp-title');
  tray.innerHTML = `
    <div class="pp-line"><strong>Principia Press</strong><button type="button" aria-label="Close cart">×</button></div>
    <h2 id="pp-title">Your order</h2>
    <p class="pp-status" role="status"></p>
    <div class="pp-list"></div>
    <div class="pp-line pp-sum"><b>Total</b><b id="pp-total"></b></div>
    <section id="pp-checkout"></section>
    <button type="button" class="pp-back">Continue browsing</button>`;
  const open = document.createElement('button');
  open.id = 'pp-open';
  open.type = 'button';
  open.setAttribute('aria-haspopup','dialog');
  const nav=document.querySelector('body > header .bar');
  (nav||document.body).append(open);
  document.body.append(tray);
  const count=document.createElement('span');
  count.className='ed-count';
  open.append('Cart ',count);
  open.setAttribute('aria-controls','pp-cart');
  const find = selector => tray.querySelector(selector);
  open.onclick = () => tray.showModal();
  find('button').onclick = find('.pp-back').onclick = () => tray.close();
  tray.onclick = e => {
    if(e.target !== tray) return;
    const b = tray.getBoundingClientRect();
    if(e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom) tray.close();
  };
  const buttons = [];
  for (const link of document.querySelectorAll('a[href^="https://payments.cashfree.com/forms/"]')) {
    const id = new URL(link.href).pathname.split('/').pop();
    if (!Object.hasOwn(books,id)) continue;
    const button = document.createElement('button');
    button.className = 'pp-add';
    button.type = 'button';
    button.onclick = () => {
      if (!selected.has(id)) {selected.add(id); save();}
      tray.showModal();
    };
    link.replaceWith(button);
    buttons.push({button,id});
  }
  const group = document.querySelector('#add-results');
  function matches(){
    return buttons.filter(({button,id})=>{
      const card = button.closest('.book-card');
      return card && !card.hidden && !selected.has(id);
    });
  }
  function refreshGroup(){
    if (!group) return;
    const items = matches();
    group.hidden = items.length < 2;
    const total = items.reduce((sum,item)=>sum+books[item.id].price,0);
    group.textContent = 'Add ' + items.length + ' books · ₹' + total;
    group.title = items.map(({id})=>books[id].name).join(', ');
  }
  if (group) {
    group.closest('.store-tools').addEventListener('resultschange',refreshGroup);
    group.onclick = () => {
      for (const {id} of matches()) selected.add(id);
      save();
      tray.showModal();
    };
  }
  function save(){
    try {localStorage.setItem(key,JSON.stringify([...selected]));}
    catch {temporary = true;}
    render();
  }
  window.pressComplete=ids=>{ids.forEach(id=>selected.delete(id));save();};
  function render(){
    const ids = [...selected];
    refreshGroup();
    count.textContent=String(ids.length);
    open.setAttribute('aria-label','Cart ('+ids.length+')');
    open.classList.toggle('has-items',ids.length>0);
    buttons.forEach(({button,id}) => {
      button.textContent = selected.has(id) ? 'View cart' : 'Add to cart';
      button.setAttribute('aria-label',button.textContent+' · '+books[id].name);
    });
    find('.pp-status').textContent = (ids.length ? ids.length+' e-book'+(ids.length===1?'':'s')+' · One digital copy per title' : 'Your cart is empty. Choose a book to get started.') + (temporary?' Cart saved on this page only.':'');
    const rows = find('.pp-list');
    rows.replaceChildren();
    for (const id of ids){
      const book = books[id];
      const row = document.createElement('div');
      row.className = 'pp-item';
      row.innerHTML = '<img alt=""><div><strong></strong><br><button type="button">Remove</button></div><b></b>';
      row.querySelector('img').src = book.cover;
      row.querySelector('strong').textContent = book.name;
      row.querySelector('b').textContent = '₹'+book.price;
      row.querySelector('button').setAttribute('aria-label','Remove '+book.name);
      row.querySelector('button').onclick = () => {
        selected.delete(id); save(); (find('.pp-item button') || find('.pp-back')).focus();
      };
      rows.append(row);
    }
    const total = ids.reduce((sum,id)=>sum+books[id].price,0);
    find('#pp-total').textContent = '₹'+total;
    find('.pp-sum').hidden = !ids.length;
    const panel = find('#pp-checkout');
    const current=panel.querySelector('form');
    const draft=current?{email:current.elements.email.value,phone:current.elements.phone.value,newsletter:current.elements.newsletter?.checked,method:current.elements.payment.value}:null;
    panel.replaceChildren();
    if (!ids.length) {
      panel.innerHTML = '<a class="pp-pay" href="ebooks.html">Browse e-books</a>';
      return;
    }
    if (typeof window.pressCheckout === 'function') {
      window.pressCheckout(panel,ids,total,purchased=>{
        purchased.forEach(id=>selected.delete(id));
        save();
      });
      if(draft){
        const controls=panel.querySelector('form')?.elements;
        if(controls){
          controls.email.value=draft.email;controls.phone.value=draft.phone;
          controls.payment.value=draft.method; if(controls.newsletter)controls.newsletter.checked=!!draft.newsletter;
          panel.querySelector('.pp-methods').dispatchEvent(new Event('change'));
        }
      }
    } else {
      panel.innerHTML = '<p>Each title currently has its own Cashfree checkout.</p>';
      for(const id of ids) {
        const a = document.createElement('a');
        a.href = 'https://payments.cashfree.com/forms/'+id;
        a.target = '_blank'; a.rel = 'noopener noreferrer';
        a.className = 'pp-pay';
        a.textContent = 'Pay ₹'+books[id].price+' · '+books[id].name;
        panel.append(a);
      }
    }
  }
  window.addEventListener('storage',e=>{if(e.key===key || e.key===null){selected=read();render();}});
  window.addEventListener('pageshow',()=>{if(!temporary){selected=read();render();}});
  render();
})();
