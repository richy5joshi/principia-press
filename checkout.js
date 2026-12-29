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
       window.pressComplete(result.ids);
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
   window.addEventListener('DOMContentLoaded',async()=>{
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
    <p>NEWYEAR20 · ₹20 off one order<br>29 Dec, 2 PM to 31 Dec, 2 PM IST, 2026</p>
    <div role="status" class="pp-message"></div>
    <div class="pp-line"><b>Order total</b><b id="pp-due"></b></div>
    <fieldset class="pp-methods"><legend>Payment method</legend>
      <label><input type="radio" name="payment" value="upi" checked><span>UPI<small>Google Pay, PhonePe, Paytm or QR code</small></span></label>
      <label><input type="radio" name="payment" value="card"><span>Credit or debit card<small>Visa, Mastercard or RuPay</small></span></label>
      <label><input type="radio" name="payment" value="other"><span>Other payment methods<small>Net banking and wallets</small></span></label>
    </fieldset>
    <label>Delivery email<input name="email" required type="email" maxlength="254" autocomplete="off"></label>
    <label>Mobile number<input name="phone" required inputmode="numeric" pattern="[0-9]{10}" maxlength="10" autocomplete="off"></label>
    <p>All selected e-books in one email.</p>
    <button class="pp-pay" type="submit"></button>
    <div role="alert"></div></form>`;
   const form=panel.querySelector('form'),f=form.elements;
   const btn=form.querySelector('[type=submit]'),notice=form.querySelector('.pp-message'),error=form.querySelector('[role=alert]');
   const payload=()=>({ids,code:f.coupon.value.trim()});
   if(Date.now()>=Date.parse('2026-12-31T14:00:00+05:30'))form.querySelector('p').hidden=true;
   f.coupon.value=inputCode;
   let version=0,due=subtotal;
   function update(total){
     due=total;
     form.querySelector('#pp-due').textContent=currency(total);
     btn.textContent=({upi:'Continue with UPI',card:'Enter card details',other:'More payment options'})[f.payment.value]+' · '+currency(total);
   }
   function reset(){
     version++;inputCode=f.coupon.value;
     update(subtotal);btn.disabled=!!inputCode.trim();notice.textContent=btn.disabled?'Apply or clear your code to continue.':'';error.textContent='';
   }
   async function apply(){
     reset();const n=version;btn.disabled=true;
     try{
       const q=await api('quote',payload());if(n!==version)return;
       notice.textContent=q.discount?'NEWYEAR20 applied · −₹20':'';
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
     const data={...payload(),expected:due,email:f.email.value.trim(),phone:f.phone.value};
     const lock=value=>Array.from(f).forEach(control=>control.disabled=value);
     lock(true);error.textContent='';
     try{
       if(!window.Cashfree)throw Error('Payment options could not load. Please refresh.');
       const result=await api('orders',data);
       if(!form.isConnected||!root.open){lock(false);return;}
       payInline(root,result,due,()=>lock(false),f.payment.value);
     }catch(err){error.textContent=err.message;lock(false);}
   };
 };
})();
