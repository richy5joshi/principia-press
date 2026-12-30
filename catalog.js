globalThis.pressBooks = {
  "5-dya-de-theory": {
    "name": "Digital Electronics in 5 Days",
    "price": 29,
    "cover": "digital-electronics-5-days.webp"
  },
  "7-days-of-pd": {
    "name": "Physical Design in 7 Days",
    "price": 49,
    "cover": "physical-design-7-days.webp"
  },
  "200-de-qnsss": {
    "name": "200+ DE FAQs for Interview Prep",
    "price": 59,
    "cover": "digital-electronics-interview.webp"
  },
  "dv-100-qns": {
    "name": "Design & Verification Interview Questions",
    "price": 49,
    "cover": "design-verification-interview.webp"
  },
  "rtl-100-qns": {
    "name": "RTL Design 100 FAQs for Interview Prep",
    "price": 49,
    "cover": "rtl-design-interview.webp"
  }
};


// Fetch public fields only. Keep direct payment links inactive while the live price is loading.
const deskURL='https://vrbprgiabkrmiknzyjyt.supabase.co/functions/v1/pp-desk'
const deskPost=async body=>{
 const r=await fetch(deskURL,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(10000)})
 const data=await r.json()
 if(!r.ok)throw Error(data.error||'Try again later.')
 return data
}
const paths={'5-dya-de-theory':'de-5-days.html','7-days-of-pd':'physical-design-7-days.html','200-de-qnsss':'de-faqs.html','dv-100-qns':'design-verification.html','rtl-100-qns':'rtl-design.html','dv-theory':'dv-theory.html'}
const formLinks='https://payments.cashfree.com/forms/'
const loadingLinks=[...document.querySelectorAll('a[href^="'+formLinks+'"]')]
for(const a of loadingLinks){a.dataset.shopId=a.href.split('/').pop();a.removeAttribute('href');a.textContent='Checking price…'}
window.pressReady=deskPost({action:'catalog'}).then(rows=>{
 const next={},grid=document.querySelector('.book-grid')
 for(const b of rows){
  const file=paths[b.id],price=b.available?'₹'+b.price:'Temporarily unavailable'
  if(b.available)next[b.id]={name:b.title,price:b.price,cover:b.cover||'principia-press.webp'}
  const here=file&&(location.pathname.endsWith('/'+file)||b.id==='dv-theory'&&location.pathname.endsWith('/dv_theory.html'))
  if(here){
   const priceNode=document.querySelector('.book-price')
   if(priceNode)priceNode.textContent=price
   const heading=document.querySelector('main h1')||document.querySelector('h1')
   if(heading&&heading.textContent.trim().replace(/\s+/g,' ')!==b.title)heading.textContent=b.title
  }
  if(file)for(const a of document.querySelectorAll('a[href="'+file+'"]')){
    const p=a.querySelector('.book-price');if(p)p.textContent=price
    const title=a.querySelector('h3')||a.querySelector('[aria-live]');if(title)title.textContent=b.title
    const pic=a.querySelector('img');if(pic&&b.cover){pic.src=b.cover;pic.alt=b.title}
  }
  if(here&&b.id==='dv-theory'&&b.available)for(const old of document.querySelectorAll('.pp-offline')){
    const a=document.createElement('a');a.dataset.shopId=b.id;old.replaceWith(a)
  }
  if(!grid)continue
  let card=file?grid.querySelector('a[href="'+file+'"]')?.closest('.book-card'):null
  if(!card&&b.available&&!file){
    card=grid.querySelector('.book-card').cloneNode(true)
    const category=b.category.toLowerCase()
    card.dataset.topic=category.includes('physical')?'2':category.includes('rtl')?'3':category.includes('verif')?'4':category.includes('digital')?'1':'0'
    card.id=b.id;const cover=card.querySelector('.book-cover');cover.href='#'+b.id;cover.setAttribute('aria-label',b.title)
    card.querySelector('.details-btn')?.remove();card.querySelector('.book-meta')?.remove()
    card.querySelector('.buy-btn').dataset.shopId=b.id
    grid.append(card)
  }
  if(!card)continue
  if(b.cover){const img=card.querySelector('.book-cover img');img.src=b.cover;img.alt=b.title;img.removeAttribute('srcset')}
  card.querySelector('h2').textContent=b.title
  if(b.description)card.querySelector('.book-description').textContent=b.description
  if(b.category)card.querySelector('.book-category').textContent=b.category
  card.querySelector('.book-price').textContent='₹'+b.price
  if(b.available&&card.querySelector('.pp-offline')){
    const a=document.createElement('a');a.dataset.shopId=b.id;card.querySelector('.pp-offline').replaceWith(a)
  }
 }
 for(const a of document.querySelectorAll('[data-shop-id]')){
  if(!next[a.dataset.shopId]){const span=document.createElement('span');span.className='pp-offline';span.textContent='Temporarily unavailable';a.replaceWith(span)}
  else a.textContent='Add to cart'
 }
 window.pressBooks=next
}).catch(()=>{
 for(const a of loadingLinks)a.textContent='Refresh to check price'
 const msg=document.createElement('p');msg.setAttribute('role','status');msg.textContent='Live listings are unavailable. Refresh before checkout.';document.querySelector('header')?.after(msg)
})
const enquiry=document.getElementById('press-enquiry')
if(enquiry){
 const topic=new URLSearchParams(location.search).get('service')
 if([...enquiry.elements.topic.options].some(x=>x.value===topic))enquiry.elements.topic.value=topic
 enquiry.onsubmit=async event=>{
  event.preventDefault()
  const button=enquiry.querySelector('button'),status=enquiry.querySelector('[role=status]')
  if(button.disabled)return
  button.disabled=true;status.textContent='Sending…'
  try{const r=await deskPost({action:'request',...Object.fromEntries(new FormData(enquiry))})
    status.textContent='Request received. Save your reference '+r.reference+'. We will reply by email.';enquiry.reset()
  }catch{status.textContent='Could not confirm submission. Check your details or email principiapressofficial@gmail.com.'}
  finally{button.disabled=false}
 }
}

