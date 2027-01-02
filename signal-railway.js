const letters='ABCD',ports=['Lake','Hill','Park','Port']
const colors=['#ffc15d','#86dcff','#f8a9bf','#b8ef83']
const each=(n,fn)=>Array.from({length:n},(_,j)=>fn(j)).join('')
const y=(n,i)=>168+(i-(n-1)/2)*(n===2?122:76)
const left=h=>'M112 '+h+' H162 C237 '+h+' 215 168 286 168'
const right=h=>'H352 C423 168 401 '+h+' 476 '+h+' H497'
const text=(x,y,t,c='#ecfff6',size=19)=>'<text text-anchor="middle" x="'+x+'" y="'+y+'" fill="'+c+'" font-size="'+size+'">'+t+'</text>'
const group=(x,y,t)=>'<g transform="translate('+x+' '+y+')">'+t+'</g>'
function track(d,lit){
 return '<g fill="none" stroke-linejoin="round"><path d="'+d+'" stroke="'+(lit?'#74af86':'#42675f')+'" stroke-width="23" stroke-dasharray="4 10"/><path d="'+d+'" stroke="'+(lit?'#dcff93':'#76928c')+'" stroke-width="14"/><path d="'+d+'" stroke="#173d37" stroke-width="7"/>'+(lit?'<path d="'+d+'" class="flow" stroke="#d8ff94" stroke-width="3"/>':'')+'</g>'
}
function engine(a){
 return '<g stroke="#0c2927" stroke-width="3"><path fill="'+colors[a]+'" d="M-31 7V-14Q-31-19-24-19H5Q20-19 31 3V7Z"/><path d="M3-14H9L21-4H3Z" fill="#214547"/><path stroke="#fffafa" d="M-28 2H27"/><circle cx="-17" cy="9" r="6" fill="#d9ebe7"/><circle cx="17" cy="9" r="6" fill="#d9ebe7"/></g>'+text(-13,-2,letters[a],'#102f29',16)
}
export function routeFor(settings,auto,id=0){
 return auto?[id,settings[id]]:settings.slice()
}
function scene(l,a,b,moving,reduce){
 const path=left(y(l.n,a))+' '+right(y(l.m,b))
 let out='<svg viewBox="0 0 640 336" role="img" aria-label="Train '+letters[a]+' to '+ports[b]+'"><defs><pattern id="grass" width="32" height="32" patternUnits="userSpaceOnUse"><circle cx="8" cy="8" r="1.4" fill="#42736a"/></pattern></defs><rect width="640" height="336" rx="18" fill="url(#grass)"/>'
 for(const [x,h] of [[289,54],[326,37],[353,67],[310,269],[356,277],[285,298]]){
 out+=group(x,h,'<path d="M0 0V19" stroke="#a68d66" stroke-width="5"/><path d="M0-24L-15 9H15Z" fill="#33795e"/><path d="M0-27L-11-5H11Z" fill="#5b9978"/>')
 }
 out+=each(l.n,j=>track(left(y(l.n,j)),false))+each(l.m,j=>track('M352 168 '+right(y(l.m,j)),false))+track(path,true)
 out+=each(l.n,j=>group(0,y(l.n,j),'<circle cx="42" r="11" fill="'+(a===j?'#c9fa78':'#617875')+'" stroke="#0b2521" stroke-width="5"/>'+((j!==a||!moving)?group(112,0,engine(j)):'')+text(109,34,letters[j],colors[j],16)))
 out+=each(l.m,j=>group(578,y(l.m,j),'<rect x="-46" y="-22" rx="9" width="92" height="44" fill="'+(j===b?'#c9fa78':'#33554f')+'"/>'+text(0,7,ports[j],j===b?'#102f29':'#e4f6ed',21)))
 if(moving)out+=reduce?group(497,y(l.m,b),engine(a)):'<g>'+engine(a)+'<animateMotion path="'+path+'" dur="1.45s" rotate="auto" fill="freeze"/></g>'
 return out+'</svg>'
}
const phases=['Watch','Try','Puzzle','Discover','Challenge']
export function railway(root,levels,state,reward,save){
 const progress=state.railway??={}
 let i,l,auto,settings,phase,ticket,busy=false,feedback='',demo=false,practice=false,won=false,earned=0,sensor=0
 const reduce=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches
 const $=s=>root.querySelector(s)
 const btn=(id,v,attr='')=>'<button data-train="'+id+'" '+attr+'>'+v+'</button>'
 const label=pair=>auto?'A → '+ports[pair[0]]+'  ·  B → '+ports[pair[1]]:'Train '+letters[pair[0]]+' → '+ports[pair[1]]
 function start(j){
 i=j;l=levels[i];auto=i===4;phase=ticket=sensor=earned=0
 settings=[0,0];feedback='';demo=practice=won=false;draw()
 }
 function control(k,n,name){
 if(n<=1)return ''
 const lever=(mask,caption,choices)=>btn('flip-'+k+'-'+mask,'<span>'+caption+'</span><b>'+choices[Number(!!(settings[k]&mask))]+'</b><i></i>','aria-pressed="'+!!(settings[k]&mask)+'"')
 const names=auto||k===1?ports:letters
 return '<div class="levers">'+(n===4?lever(2,name+' pair',['Upper','Lower']):'')+lever(1,n===4?'Within pair':name,n===4?['First','Second']:names)+'</div>'
 }
 function draw(){
 const [a,b]=routeFor(settings,auto,sensor)
 const objective=l.tickets[ticket]
 const tasks=phase===0?l.demo:phase===1?l.tryIt:phase===3?l.reason:won?'All deliveries completed.':label(objective)
 let actions=''
 if(phase===0)actions=btn('demo',demo?'Replay':'▶ Watch train',demo?'':'class="primary"')+(demo?btn('advance','Try it →','class="primary"'):'')
 else if(phase===3)actions=btn('advance','Take the challenge →','class="primary"')
 else if(won)actions=btn('next',i===levels.length-1?'Play again':'Next station →','class="primary"')
 else actions=btn('run',auto?'Run both trains':'Dispatch train','class="primary"')+(phase===1&&practice?btn('advance','Start puzzle →','class="primary"'):'')+(phase===2&&i!==5?btn('hint','Hint'):'')
 const interactive=phase!==0&&phase!==3&&!won
 const controls=auto?control(0,2,'Train A')+control(1,2,'Train B'):control(0,l.n,'Train')+control(1,l.m,'Station')
 root.innerHTML='<div class="rail"><div class="between"><h2>Signal Railway</h2><select aria-label="Railway level">'+each(levels.length,j=>'<option value="'+j+'" '+(i===j?'selected':'')+'>'+(progress[j]?'✓ ':'')+(j===5?'Boss':j+1)+' · '+levels[j].title+'</option>')+'</select></div><div class="stops">'+phases.map((p,j)=>'<span class="'+(j<=phase?'passed':'')+'" '+(j===phase?'aria-current="step"':'')+'>'+p+'</span>').join('')+'</div><div class="railgrid"><div class="gridlab"><div class="between"><strong>'+l.title+'</strong><small class="liveTrain">'+letters[a]+' → '+ports[b]+'</small></div><div class="scenery">'+scene(l,a,b,false,reduce)+'</div><div class="railkey"><span>● Selected track</span><span>'+ (auto?'Sensor reads train ID':'Departures → Arrivals')+'</span></div></div><section class="panel"><small>'+(i===5?'BOSS':'LEVEL '+(i+1))+' &nbsp; / &nbsp; '+phases[phase].toUpperCase()+(phase===4&&!won?' '+ticket+' of '+(l.tickets.length-1):'')+'</small><h2>'+(won?'Line complete':phase===3?l.term:phase===0?'Watch the route':phase===1?'Your turn':'Route request')+'</h2><p class="order">'+tasks+'</p>'+(interactive?'<div class="switches">'+controls+'</div>':'')+'<div class="tools">'+actions+'</div><p class="railfeedback" role="status">'+feedback+'</p></section></div></div>'
 $('.rail select').onchange=e=>{if(!busy)start(+e.target.value)}
 }
 async function dispatch(isDemo){
 busy=true
 if(isDemo)settings=auto?[0,1]:[0,0]
 const board=$('.rail')
 board.querySelectorAll('button,select').forEach(el=>el.disabled=true)
 for(let id=0;id<(auto||isDemo?2:1);id++){
 if(isDemo&&!auto&&id)settings=[l.n-1,l.m-1]
 sensor=id
 const [a,b]=routeFor(settings,auto,id)
 $('.liveTrain').textContent=letters[a]+' → '+ports[b]
 $('.railfeedback').textContent=(auto?'Sensor detects '+letters[a]+'. ':'')+'Train '+letters[a]+' to '+ports[b]+'…'
 $('.scenery').innerHTML=scene(l,a,b,true,reduce)
 await new Promise(resolve=>setTimeout(resolve,reduce?260:1550))
 if(!board.isConnected)return
 }
 busy=false
 if(isDemo){demo=true;feedback='See how the selected track changed? Now try it.'}
 else if(phase===1){practice=true;feedback='Arrived. Experiment again or start the puzzle.'}
 else if(settings.some((v,k)=>v!==l.tickets[ticket][k])){
 feedback='You sent '+label(settings)+'. Check the request and try again.'
 }else if(phase===2){
 phase=3;feedback='You chose the correct route.'
 }else if(ticket<l.tickets.length-1){
 ticket++;feedback='Delivered! Here is the next request.'
 }else{
 won=true;progress[i]=true;earned=reward('railway-'+i,i===5?60:30);save()
 feedback=earned?'You earned '+earned+' XP.':'Already completed. Your XP is saved.'
 }
 draw()
 }
 root.onclick=e=>{
 const act=e.target.closest('[data-train]')?.dataset.train
 if(!act||busy)return
 feedback=''
 if(act==='run'||act==='demo')return dispatch(act==='demo')
 if(act==='next')return start((i+1)%levels.length)
 if(act==='advance'){
 phase++
 if(phase===2||phase===4){ticket=phase===2?0:1;settings=[0,0];sensor=0
 if(settings.every((v,k)=>v===l.tickets[ticket][k]))settings=auto?[1,0]:[l.n-1,l.m-1]}
 }
 if(act==='hint')feedback=auto?'Set each train’s station separately. The sensor uses both settings.':l.n===4||l.m===4?'Choose the upper or lower two tracks first, then the first or second within that pair.':'Tap the lever until the green route matches the request.'
 if(act.startsWith('flip')){
 const [,k,mask]=act.split('-').map(Number)
 settings[k]^=mask
 if(auto)sensor=k
 }
 draw()
 if(act.startsWith('flip'))$('[data-train="'+act+'"]').focus({preventScroll:true})
 }
 start(Math.max(0,levels.findIndex((_,j)=>!progress[j])))
}
