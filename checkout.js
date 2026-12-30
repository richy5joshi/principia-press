(() => {

 const api = async (path,data) => {
   const res=await fetch('https://vrbprgiabkrmiknzyjyt.supabase.co/functions/v1/pp-cart/'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
   const result=await res.json();
   if(!res.ok) throw Error(result.error||'Please try again.');
   return result;
 };
 const currency=n=>'₹'+n;

 let active=null;
 const style=document.createElement('style');
 style.textContent=`#pp-cart .pp-methods{border:0;margin:20px 0 12px;padding:0;min-width:0}
#pp-cart .pp-methods legend{font-size:19px;font-weight:700;margin-bottom:10px}
#pp-cart .pp-methods label{display:flex;align-items:center;gap:12px;padding:13px;border:1px solid #c9d5d0;margin:0 0 8px;border-radius:12px;background:white;cursor:pointer}
#pp-cart .pp-methods label:has(:checked){background:#eef7ec;border-color:#137854;box-shadow:inset 0 0 0 1px #137854}
#pp-cart .pp-methods input[type=radio]{width:18px;height:18px;flex:none;margin:0;padding:0;accent-color:#137854}
#pp-cart .pp-methods small{display:block;font-weight:400;color:#52665f;font-size:13px;line-height:1.5}
#pp-cart .pp-frame.pp-direct{height:auto;min-height:0;padding:20px;box-sizing:border-box}
#pp-cart .pp-direct h3{font:600 22px/1.3 system-ui;margin:0 0 18px;color:#103c31}
#pp-cart .pp-fields{display:grid;gap:16px;grid-template-columns:1fr 1fr;margin-bottom:16px}
#pp-cart .pp-fields>div{min-width:0;font-size:14px}
#pp-cart .pp-fields>div:nth-child(-n+2){grid-column:1/-1}
#pp-cart .pp-field{height:46px;margin-top:6px;border:1px solid #9fb7ac;border-radius:9px;padding:0 10px;overflow:hidden;background:white}
#pp-cart .pp-field:focus-within{outline:2px solid #137854}
#pp-cart .pp-apps>div{height:52px;margin-bottom:10px}
#pp-cart #pp-qr:not(:empty){width:220px;height:220px;margin:18px auto}
#pp-cart .pp-direct [role=alert]{color:#9b311e}
#pp-cart .pp-direct .pp-alt{font-size:15px}

  #pp-cart.pp-paying {padding:0;width:min(100%,480px);overflow:auto}
  #pp-cart.pp-paying > :not(.pp-payment){display:none!important}
  .pp-payment{display:flex;flex-direction:column;min-height:100%;background:white}
  .pp-payment header.pp-head{position:static;display:flex;justify-content:space-between;align-items:center;gap:8px;background:#103c31;color:white;padding:15px 16px;width:100%;box-sizing:border-box}
  #pp-cart .pp-head button,#pp-cart .pp-check{background:white;color:#103c31;border:1px solid #abcabb;border-radius:9px;padding:10px 13px;font-size:14px;cursor:pointer}
  #pp-cart .pp-secure{padding:12px 16px;line-height:1.4;background:#eff5ea;font-size:14px;overflow-wrap:anywhere}
  #pp-cart .pp-frame{width:100%;min-height:520px;height:calc(100dvh - 138px)}
  #pp-cart .pp-frame iframe{border:0;display:block;width:100%!important;height:100%!important}
  #pp-cart .pp-check{margin:10px 16px;align-self:center}
  #pp-cart .pp-result{padding:15px;background:#e9f5ea;overflow-wrap:anywhere;margin:10px 0}
 `;
 style.textContent+=`#pp-cart{--ink:#103c31;--line:#dce5df;--muted:#566c65;box-sizing:border-box;scrollbar-width:thin}
#pp-cart *,#pp-cart *:before,#pp-cart *:after{box-sizing:border-box}
#pp-cart::backdrop{background:#051e19a8;backdrop-filter:blur(4px)}
#pp-cart[open]:not(.pp-paying){display:block;margin:auto;inset:0;width:min(460px,100%);height:fit-content;max-height:94dvh;background:#fafbf6;padding:0 26px 20px;border-radius:22px;box-shadow:0 25px 90px #061d1938;color:var(--ink);font:15px/1.4 "Segoe UI",system-ui,sans-serif}
#pp-cart .pp-line:first-child{position:sticky;top:0;z-index:2;background:white;border-bottom:1px solid var(--line);margin:0 -26px;padding:12px 26px;font:700 20px Georgia,serif}
#pp-cart .pp-line:first-child strong{display:flex;gap:10px;align-items:center}
#pp-cart .pp-line:first-child strong:before{content:"";width:30px;height:30px;background:url("principia-press.webp") center/contain no-repeat}
#pp-cart .pp-line:first-child button{border-radius:50%;width:36px;height:36px;background:#f0f4ef;color:var(--ink);font:24px/1 Arial;padding:0;text-decoration:none}
#pp-cart h2#pp-title{font:700 29px/1.15 Georgia,serif;letter-spacing:-.6px;margin:22px 0 4px}
#pp-cart .pp-status{font-size:13px;color:var(--muted);margin:0 0 13px}
#pp-cart .pp-item{grid-template-columns:43px minmax(0,1fr) auto;gap:13px;padding:12px 0;border-color:var(--line);font-size:15px}
#pp-cart .pp-item img{width:43px;border-radius:2px 4px 4px 2px;box-shadow:1px 3px 6px #103c3126}
#pp-cart .pp-item button:not(.pp-pay){padding:6px 0;min-height:32px;color:var(--muted);font-size:13px;text-decoration:none}
#pp-cart .pp-item button:hover{color:#a83224;text-decoration:underline}
#pp-cart .pp-item b,#pp-cart #pp-due{font-variant-numeric:tabular-nums}
#pp-cart .pp-line.pp-sum{padding:13px 0 6px;font:600 15px/1.4 "Segoe UI",sans-serif;border-color:var(--line)}
#pp-cart input:not([type=radio]):not([type=checkbox]){margin:5px 0 0;min-width:0;padding:10px 12px;background:white;border:1px solid #bdccc5;border-radius:9px;height:44px;box-shadow:0 1px 2px #103c3106}
#pp-cart :is(input,button,a):focus-visible{outline:3px solid #25835e;outline-offset:2px}
#pp-cart .pp-code{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:end;gap:8px;margin:4px 0 10px}
#pp-cart .pp-code button{height:44px;white-space:nowrap;padding:0 18px;text-decoration:none;font:600 14px "Segoe UI",sans-serif;color:#103c31;background:#e0eedf;border:1px solid #c4dac6;border-radius:9px}
#pp-cart .pp-code button:hover{background:#d2e8ce}
#pp-cart .pp-code+p{padding:10px 13px;border:1px dashed #a9bf81;background:#f1f8e3;border-radius:9px;font-size:12px;color:#456344;margin:0 0 12px;line-height:1.6}
#pp-cart .pp-code+p b{font-size:13px;letter-spacing:.5px;color:#1e553a}
#pp-cart .pp-message{font-size:13px;margin:6px 0 12px}
#pp-cart .pp-message:empty,#pp-cart [role=alert]:empty{display:none}
#pp-cart form .pp-line{font:650 18px/1.3 "Segoe UI",sans-serif;padding:12px 0;border-color:var(--line)}
#pp-cart #pp-due{font-size:24px;letter-spacing:-.6px}
#pp-cart .pp-details{background:white;margin:18px -26px 0;padding:22px 26px 12px;border-top:1px solid var(--line);min-width:0}
#pp-cart .pp-details .pp-methods{margin:0 0 15px}
#pp-cart .pp-details .pp-methods legend,#pp-cart .pp-delivery{display:block;padding:0;font:700 21px/1.25 Georgia,serif;letter-spacing:-.3px;margin:0 0 12px}
#pp-cart .pp-details .pp-methods label{padding:11px 12px;gap:11px;border-radius:12px;min-height:64px;transition:background .15s,border-color .15s}
#pp-cart .pp-details .pp-methods label:hover{border-color:#76a390}
#pp-cart .pp-details .pp-methods label:has(:checked){background:#f0f8ee;border-color:#1b7055;box-shadow:inset 0 0 0 .5px #1b7055}
#pp-cart .pp-details .pp-methods small{font-size:12px;margin-top:2px;line-height:1.35}
#pp-cart .pp-methods svg{width:25px;height:25px;color:#356b58;flex:none}
#pp-cart .pp-details input[type=radio]{order:3;margin-left:auto;accent-color:#126445}
#pp-cart .pp-contact{display:grid;grid-template-columns:minmax(0,1.28fr) minmax(0,1fr);gap:10px}
#pp-cart .pp-contact label{font-size:13px;margin:0;min-width:0}
#pp-cart .pp-details p{color:var(--muted);font-size:13px;margin:9px 0 15px}
#pp-cart .pp-details .pp-pay,#pp-cart .pp-direct .pp-pay{margin:0;border-radius:11px;min-height:50px;box-shadow:0 4px 10px #103c3115;font-size:16px;display:flex;align-items:center;justify-content:center;gap:12px}
#pp-cart .pp-details .pp-pay:after{content:"→";font-size:21px;line-height:1}
#pp-cart .pp-details [role=alert]{font-size:14px;padding:10px 0}
#pp-cart .pp-safe{display:flex;align-items:center;justify-content:center;gap:6px;color:var(--muted);margin-top:11px;font-size:12px}
#pp-cart .pp-safe svg{width:14px;height:14px}
#pp-cart button.pp-back:not(.pp-pay){color:#416254;font-size:14px;margin:8px auto 0;text-decoration:none}
#pp-cart .pp-back:before{content:"← ";margin-right:4px}
#pp-cart .pp-back:hover{text-decoration:underline}
#pp-cart .pp-direct .pp-field{display:flex;align-items:center;border-radius:10px;background:white}
#pp-cart .pp-payment .pp-head{padding:16px 20px}
#pp-cart .pp-payment .pp-head button,#pp-cart .pp-payment .pp-check{font:600 14px/1.4 "Segoe UI",sans-serif;text-decoration:none;border:1px solid var(--line);background:white;padding:10px 14px;border-radius:10px;color:var(--ink)}
#pp-cart .pp-payment .pp-secure{padding:12px 20px}
#pp-cart .pp-direct #pp-qr:not(:empty){box-shadow:0 0 0 10px white,0 0 0 11px var(--line);border-radius:4px;margin-block:30px}
#pp-cart .pp-direct .pp-method-body:has(#pp-qr) p{text-align:center}
#pp-open{display:inline-flex;align-items:center;gap:9px;box-shadow:0 6px 24px #102f2933}
#pp-open:before{content:"";width:20px;height:20px;background:center/contain no-repeat url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23103c31' stroke-width='1.9' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M2 4h3l3 12h11l3-9H6'/%3E%3Ccircle cx='9' cy='20' r='1'/%3E%3Ccircle cx='18' cy='20' r='1'/%3E%3C/svg%3E")}
@media(min-width:850px){
 #pp-cart[open]:not(.pp-paying):has(.pp-details){display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.12fr);grid-template-rows:auto;grid-auto-rows:max-content;align-content:start;width:min(950px,94vw);padding:0;max-height:94dvh;background:linear-gradient(90deg,#fafbf6 47.17%,white 47.17%)}
 #pp-cart:has(.pp-details)>:not(.pp-payment){grid-column:1;min-width:0;margin-inline:28px}
 #pp-cart:has(.pp-details)>.pp-line:first-child{grid-column:1/-1;grid-row:1;margin:0;padding:13px 28px}
 #pp-cart:has(.pp-details)>h2#pp-title{margin-inline:28px}
 #pp-cart:has(.pp-details) #pp-checkout,#pp-cart:has(.pp-details) #pp-checkout form{display:contents}
 #pp-cart .pp-details{grid-column:2;grid-row:2/15;padding:22px 28px 24px;margin:0;border:none;border-left:1px solid var(--line)}
 #pp-cart #pp-checkout form>:not(.pp-details){grid-column:1;min-width:0;margin-inline:28px}
 #pp-cart:has(.pp-details)>.pp-back{justify-self:center;margin:10px auto 18px}
 #pp-cart:has(.pp-details)>.pp-list{max-height:max(155px,32dvh);overflow:auto;scrollbar-width:thin}
}
@media(max-width:849px){
 #pp-cart[open]:not(.pp-paying){width:min(100%,510px);padding:0 18px max(16px,env(safe-area-inset-bottom))}
 #pp-cart .pp-line:first-child{margin:0 -18px;padding:10px 18px}
 #pp-cart .pp-details{margin-inline:-18px;padding:20px 18px 14px}
}
@media(max-width:540px){
 #pp-cart[open]:not(.pp-paying){margin:0;max-height:100dvh;height:100dvh;width:100%;border-radius:0}
 #pp-cart h2#pp-title{margin-top:16px;font-size:27px}
 #pp-cart .pp-item{padding:10px 0;gap:10px;font-size:14px}
 #pp-cart .pp-contact{grid-template-columns:1fr}
 #pp-cart .pp-details .pp-methods label{padding:10px;gap:9px}
 #pp-cart .pp-code+p{padding:8px 10px}
}
`;
 document.head.append(style);
 function payInline(root,order,due,unlock,method){
   const pane=document.createElement('section');
   pane.className='pp-payment';
   pane.innerHTML=`<header class="pp-head"><button type="button">← Back to cart</button><strong>Principia Press</strong></header>
     <div class="pp-secure" role="status"></div>
     <div class="pp-frame" id="pp-cashfree"></div>
     <button type="button" class="pp-check">Check payment status</button>`;
   const back=pane.querySelector('button'),frame=pane.querySelector('.pp-frame');
   const status=pane.querySelector('.pp-secure'),check=pane.querySelector('.pp-check');
   status.textContent='Secure payment · '+currency(due)+' · Powered by Cashfree';
   root.querySelector('.pp-result')?.remove();
   root.append(pane);
   root.classList.add('pp-paying');
   root.setAttribute('aria-label','Secure payment');
   root.removeAttribute('aria-labelledby');
   root.scrollTop=0;
   back.focus();
   active=order.id;
   let checking=false,done=false;
   function leave(){
     if(done)return;
     done=true;
     active=null;
     root.removeEventListener('close',closed);
     dispose();pane.remove();
     root.classList.remove('pp-paying');
     root.removeAttribute('aria-label');
     root.setAttribute('aria-labelledby','pp-title');
     unlock();
   }
   function report(text){
     const note=document.createElement('div');
     note.className='pp-result';
     note.setAttribute('role','status');
     note.textContent=text+' Order '+order.id;
     root.querySelector('h2').after(note);
     root.scrollTop=0;
   }
   async function verify(exit=false){
     if(checking||done)return;
     checking=true;check.disabled=true;
     status.textContent='Checking payment…';
     let result;
     try{result=await api('verify',{id:order.id})}catch{}
     checking=false;
     if(done)return;
     check.disabled=false;
     if(result && ['sent','pending'].includes(result.state)){
       leave();
       inputCode="";window.pressComplete(result.ids);
       report(result.state==='sent'?'Payment confirmed. Check your inbox for your e-books.':'Payment confirmed. Your email is pending. Please do not pay again.');
       return;
     }
     const text='Payment not confirmed. If you were debited, please do not pay again.';
     if(exit||!root.open){leave();report(text);}
     else status.textContent=text+' Check again shortly. Order '+order.id;
   }
   function closed(){verify(true)}
   root.addEventListener('close',closed);
   back.onclick=()=>verify(true);
   check.onclick=()=>verify();
   let sdk, running=false, components=[],fallback=false;
   function dispose(){
     for(const c of components.splice(0)){try{c.destroy()}catch{}}
   }
   function hosted(){
     if(done||running||fallback)return;
     fallback=true;
     dispose();
     frame.replaceChildren();
     frame.classList.remove('pp-direct');
     try{
       Promise.resolve(sdk.checkout({paymentSessionId:order.session,redirectTarget:frame,appearance:{width:'100%',height:'100%'}}))
       .then(r=>verify(!r?.paymentDetails&&!r?.redirect),()=>verify(true));
     }catch{verify(true)}
   }
   function message(t){
     if(!done&&!fallback)feedback.textContent=t;
   }
   function mount(name,selector,values={},ready,failed){
     const element=sdk.create(name,{values});
     components.push(element);
     element.on('loaderror',()=>{if(!done&&!fallback)failed()});
     element.on('ready',()=>{if(!done&&!fallback)ready?.(element)});
     element.mount(selector);
     return element;
   }
   async function pay(element){
     if(running||done||fallback)return;
     running=true;
     alternate.disabled=true;
     frame.querySelectorAll('button').forEach(b=>b.disabled=true);
     try{
       const result=await sdk.pay({paymentMethod:element,paymentSessionId:order.session,
        returnUrl:'https://principiapress.in/ebooks.html?order='+order.id,redirect:'if_required'});
       if(done)return;
       await verify();
       if(!done&&result?.error){
         running=false;
         alternate.disabled=false;
         frame.querySelectorAll('button').forEach(b=>b.disabled=false);
         message('Payment did not complete. If you have not been charged, try another method.');
       }
     }catch{
       if(done)return;
       await verify();
       if(!done){running=false;alternate.disabled=false;message('Could not start this method. Check payment status before trying another option.')}
     }
   }
   frame.classList.add('pp-direct');
   frame.innerHTML='<h3></h3><div class="pp-method-body"></div><p role="alert"></p><button type="button" class="pp-alt">More payment options</button>';
   const body=frame.querySelector('.pp-method-body'),feedback=frame.querySelector('[role=alert]'),alternate=frame.querySelector('.pp-alt');
   alternate.onclick=hosted;
   const problem=()=>message('This option could not load. Choose More payment options below.');
   try{
     sdk=window.Cashfree({mode:'production'});
     if(method==='other'){hosted();return}
     if(method==='card'){
       frame.querySelector('h3').textContent='Credit or debit card';
       const fields=[['cardNumber','Card number'],['cardHolder','Name on card'],['cardExpiry','Expiry (MM/YY)'],['cardCvv','CVV']];
       body.innerHTML='<div class="pp-fields">'+fields.map(([type,title])=>'<div><strong>'+title+'</strong><div class="pp-field" id="pp-'+type+'"></div></div>').join('')+'</div><p>Cashfree securely handles your card details.</p><button type="button" class="pp-pay" disabled>Pay '+currency(due)+'</button>';
       const submit=body.querySelector('button');
       let ready=0;
       const controls=fields.map(([type])=>mount(type,'#pp-'+type,{},()=>{if(++ready===4)submit.disabled=false},problem));
       submit.onclick=()=>{
         if(!controls.every(c=>c.isComplete())){message('Check your card number, name, expiry and CVV.');return}
         message('');pay(controls[0]);
       };
     }else{
       frame.querySelector('h3').textContent='Pay by UPI';
       const mobile=/Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
       body.innerHTML='<div class="pp-apps"></div><button class="pp-pay" type="button">Show UPI QR code</button><div id="pp-qr"></div><p>Scan with any UPI app and approve '+currency(due)+'.</p>';
       const show=body.querySelector('button'),apps=body.querySelector('.pp-apps');
       show.onclick=()=>{
         if(running||done)return;
         show.hidden=true;show.style.display='none';apps.hidden=true;
         try{mount('upiQr','#pp-qr',{size:'220px'},pay,problem)}catch{problem()}
       };
       if(mobile){
         for(const [id,title] of [['gpay','Google Pay'],['phonepe','PhonePe'],['paytm','Paytm'],['default','Other UPI apps']]){
           const slot=document.createElement('div');
           slot.id='pp-app-'+id;apps.append(slot);
           try{
             const app=mount('upiApp','#'+slot.id,{upiApp:id,buttonText:title,buttonIcon:true},null,()=>slot.remove());
             app.on('click',()=>{if(!running){message('Approve the payment in your UPI app.');pay(app)}});
           }catch{slot.remove()}
         }
       }else show.click();
     }
   }catch{problem()}

 }
 let inputCode='';
 const returning=new URL(location.href).searchParams.get('order');
 if(returning && /^pp_[0-9a-f]{32}$/.test(returning)){
   window.addEventListener('DOMContentLoaded',async()=>{await window.pressReady; await Promise.resolve();
     const dialog=document.getElementById('pp-cart');
     if(!dialog)return;
     const status=document.createElement('section');
     status.setAttribute('role','status');
     dialog.querySelector('h2').after(status);
     if(!dialog.open)dialog.showModal();
     status.textContent='Confirming your payment…';
     let message='We could not confirm payment yet. If debited, please do not pay again. Refresh or contact support.';
     try{
       const result=await api('verify',{id:returning});
       if(['sent','pending'].includes(result.state)){
         window.pressComplete(result.ids);
         message=result.state==='sent'?'Payment confirmed. Check your inbox and spam folder for all your e-books.':'Payment confirmed. Your email is pending. Please do not pay again. Refresh to check delivery.';
         if(result.state==='sent')history.replaceState(null,'',location.pathname);
       }
     }catch{}
     status.textContent=message+' Order '+returning;
     status.style.overflowWrap='anywhere';
   },{once:true});
 }

 window.pressCheckout=(panel,ids,subtotal,complete)=>{
   const root=panel.closest('dialog');
   root.querySelector('.pp-sum b').textContent='Subtotal';
   panel.innerHTML=`<form>
    <div class="pp-code"><input name="coupon" aria-label="Coupon code" placeholder="Coupon code" maxlength="24"><button type="button">Apply</button></div>
    <p class="ed-offer"><button type="button" class="ed-use" aria-label="Use coupon NEWYEAR20">Use code</button><b>NEWYEAR20</b> · ₹20 off your cart<br>29 Dec, 2 PM to 31 Dec, 2 PM IST, 2026</p>
    <div role="status" class="pp-message"></div>
    <div class="pp-line"><b>Order total</b><b id="pp-due"></b></div>
    <div class="pp-details"><fieldset class="pp-methods"><legend>Payment method</legend>
      <label><input type="radio" name="payment" value="upi" checked><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="2" width="14" height="20" rx="3"/><path d="M11 18h2M8 10h8m-3-3 3 3-3 3"/></svg><span>UPI<small>Google Pay, PhonePe, Paytm or QR code</small></span></label>
      <label><input type="radio" name="payment" value="card"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="3"/><path d="M2 10h20M6 15h4"/></svg><span>Credit or debit card<small>Visa, Mastercard or RuPay</small></span></label>
      <label><input type="radio" name="payment" value="other"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="m2 9 10-6 10 6H2Zm3 3v6m7-6v6m7-6v6M2 21h20"/></svg><span>Other payment methods<small>Net banking and wallets</small></span></label>
    </fieldset>
    <strong class="pp-delivery">Delivery details</strong><div class="pp-contact"><label>Delivery email<input name="email" placeholder="you@example.com" required type="email" maxlength="254" autocomplete="email"></label>
    <label>Mobile number<input name="phone" placeholder="10 digits" required inputmode="numeric" pattern="[0-9]{10}" maxlength="10" autocomplete="tel-national"></label>
    </div><p>All your e-books will arrive in one email.</p>
    <label style="display:flex;align-items:flex-start;gap:10px;color:#36534b;font:14px/1.4 Arial,sans-serif;cursor:pointer;margin:10px 0 14px"><input type="checkbox" name="newsletter" style="appearance:auto;flex:0 0 18px;width:18px;height:18px;min-height:18px;margin:1px 0;padding:0;accent-color:#103b34"><span>Email me new book releases and offers from Principia Press. <small style="display:block;font-size:13px">Optional. Unsubscribe anytime.</small></span></label>
    <button class="pp-pay" type="submit"></button>
    <div role="alert"></div><div class="pp-safe"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="10" width="16" height="12" rx="3"/><path d="M7 10V7a5 5 0 1 1 10 0v3m-5 5v2"/></svg> Secure checkout with Cashfree</div></div></form>`;
   const form=panel.querySelector('form'),f=form.elements;
   const btn=form.querySelector('[type=submit]'),notice=form.querySelector('.pp-message'),error=form.querySelector('[role=alert]');
   const payload=()=>({ids,code:f.coupon.value.trim()});
   if(Date.now()>=Date.parse('2026-12-31T14:00:00+05:30'))form.querySelector('p').hidden=true;
   const offer=form.querySelector('.ed-use');
   offer.onclick=()=>{f.coupon.value='NEWYEAR20';apply()};
   f.coupon.value=inputCode;
   let version=0,due=subtotal;
   function update(total){
     due=total;
     form.querySelector('#pp-due').textContent=currency(total);
     btn.textContent=({upi:'Continue with UPI',card:'Enter card details',other:'More payment options'})[f.payment.value]+' · '+currency(total);
   }
   function reset(){
     offer.disabled=false;offer.textContent='Use code';
     version++;inputCode=f.coupon.value;
     update(subtotal);btn.disabled=!!inputCode.trim();notice.textContent=btn.disabled?'Apply or clear your code to continue.':'';error.textContent='';
   }
   async function apply(){
     reset();const n=version;btn.disabled=true;
     try{
       const q=await api('quote',payload());if(n!==version)return;
       notice.textContent=q.discount?'NEWYEAR20 applied · −₹20':'';
       if(q.discount){offer.disabled=true;offer.textContent='Applied ✓'}
       update(q.total);btn.disabled=false;
     }catch(e){if(n===version)notice.textContent=e.message;}
   }
   form.querySelector('.pp-code button').onclick=apply;
   f.coupon.oninput=reset;
   f.coupon.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();apply();}};
   form.querySelector('.pp-methods').onchange=()=>update(due);
   reset();if(inputCode)apply();
   form.onsubmit=async e=>{
     e.preventDefault();if(btn.disabled||active)return;
     const data={...payload(),expected:due,email:f.email.value.trim(),phone:f.phone.value,newsletter:f.newsletter.checked};
     const lock=value=>{
       Array.from(f).forEach(control=>control.disabled=value);
       if(!value){update(due);offer.disabled=due<subtotal}
     };
     lock(true);error.textContent='';
     btn.textContent='Preparing secure payment…';
     try{
       if(!window.Cashfree)throw Error('Payment options could not load. Please refresh.');
       const result=await api('orders',data);
       if(!form.isConnected||!root.open){lock(false);return;}
       payInline(root,result,due,()=>lock(false),f.payment.value);
     }catch(err){error.textContent=err.message;lock(false);}
   };
 };
})();
