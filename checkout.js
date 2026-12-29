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
 style.textContent=`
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
 function payInline(root,order,due,unlock){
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
     pane.remove();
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
   try{
     const sdk=window.Cashfree({mode:'production'});
     Promise.resolve(sdk.checkout({
       paymentSessionId:order.session,redirectTarget:frame,
       appearance:{width:'100%',height:'100%'}
     })).then(response=>{
       if(done)return;
       if(response?.paymentDetails||response?.redirect)verify();
       else verify(true);
     },()=>verify(true));
   }catch{verify(true)}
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
     btn.textContent='Continue to payment · '+currency(total);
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
       payInline(root,result,due,()=>lock(false));
     }catch(err){error.textContent=err.message;lock(false);}
   };
 };
})();
