(() => {

 const api = async (path,data) => {
   const res=await fetch('https://vrbprgiabkrmiknzyjyt.supabase.co/functions/v1/pp-cart/'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
   const result=await res.json();
   if(!res.ok) throw Error(result.error||'Please try again.');
   return result;
 };
 const currency=n=>'₹'+n;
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
     btn.textContent='Pay with Cashfree - '+currency(total);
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
     e.preventDefault();if(btn.disabled)return;
     const data={...payload(),expected:due,email:f.email.value.trim(),phone:f.phone.value};
     const lock=value=>Array.from(f).forEach(control=>control.disabled=value);
     lock(true);error.textContent='';
     try{
       const result=await api('orders',data);
       if(!form.isConnected)return;
       if(!window.Cashfree)throw Error('Cashfree could not load. Please refresh.');
       const response=await window.Cashfree({mode:'production'}).checkout({paymentSessionId:result.session,redirectTarget:'_self'});
       if(response?.error)throw Error('Could not open Cashfree. Please try again.');
       lock(false);
     }catch(err){error.textContent=err.message;lock(false);}
   };
 };
})();
