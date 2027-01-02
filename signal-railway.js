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
function landscape(){
 const river='M358 -40 C420 68 271 78 317 180 S409 260 303 380'
 const hill=(x,h)=>group(x,h,'<ellipse cx="0" cy="15" rx="32" ry="12" fill="#0f332b" opacity=".35"/><path d="M-34 14L-6-32L30 14Z" fill="#538770"/><path d="M-6-32L30 14H4Z" fill="#366451"/><path d="M-18-12L-6-32L9-13L-3-18L-10-10Z" fill="#cbe8cd"/>')
 const fir=(x,h,j)=>group(x,h,'<ellipse cx="4" cy="9" rx="14" ry="6" fill="#102d28" opacity=".55"/><path stroke="#ae8a57" stroke-width="5" d="M0 0v10"/><path d="M0-27L-14 4H14Z" fill="'+(j%2?'#539868':'#418362')+'"/><path d="M0-27V4H14Z" fill="#245439"/><path d="M0-27L-8-11L0-15L6-12Z" fill="#95ca88"/>')
 const house=(x,h)=>group(x,h,'<rect x="-16" y="-9" width="32" height="24" rx="2" fill="#f5d39e"/><path d="M-21-6L-11-21H12L21-6Z" fill="#ee8955"/><path d="M-9 15V1H-2V15M4 0H11V7H4Z" fill="#274f43"/>')
 let bg='<rect width="640" height="336" fill="#235b47"/><path fill="#2b6a4e" d="M0 0H640V122Q520 174 410 79T0 126ZM0 289Q109 234 221 278T640 215V336H0Z"/><rect width="640" height="336" fill="url(#grass)"/>'
 bg+='<g fill="none"><path d="'+river+'" stroke="#93a866" stroke-width="67"/><path d="'+river+'" stroke="#267f86" stroke-width="55"/><path d="'+river+'" stroke="#5bc5be" stroke-width="39"/><path d="'+river+'" stroke="#bce6d3" stroke-dasharray="12 41" stroke-linecap="round" stroke-width="3"/></g>'
 bg+=hill(256,43)+hill(294,66)+hill(217,52)+house(386,71)+house(419,51)+house(276,301)
 ;[[167,31],[195,57],[248,78],[287,30],[398,93],[454,32],[247,273],[227,313],[301,254],[318,309],[407,262],[438,309],[172,318],[474,324],[372,35],[456,298]].forEach(([x,h],j)=>bg+=fir(x,h,j))
 return bg+'<g fill="#926443" stroke="#493d2c" stroke-width="3"><rect x="270" y="146" width="98" height="44" rx="5"/><path stroke="#eac293" stroke-dasharray="4 5" d="M275 151H363M275 185H363"/></g>'
}
function carriage(a){
 return '<rect x="-23" y="-14" width="46" height="25" rx="6" fill="'+colors[a]+'" stroke="#112f29" stroke-width="3"/><path d="M-15-4H15" stroke="#174043" stroke-width="8" stroke-dasharray="8 3"/><circle cx="-13" cy="10" r="5" fill="#132d26"/><circle cx="13" cy="10" r="5" fill="#132d26"/>'
}
function scene(l,a,b,moving,reduce,fast=false){
 const path=left(y(l.n,a))+' '+right(y(l.m,b))
 let out='<svg viewBox="0 0 640 336" role="img" aria-label="Train '+letters[a]+' to '+ports[b]+'"><defs><pattern id="grass" width="32" height="32" patternUnits="userSpaceOnUse"><circle cx="8" cy="8" r="1.4" fill="#42736a"/></pattern></defs><rect width="640" height="336" rx="18" fill="url(#grass)"/>'
 out+=landscape()
 out+=each(l.n,j=>track(left(y(l.n,j)),false))+each(l.m,j=>track('M352 168 '+right(y(l.m,j)),false))+track(path,true)
 out+=each(l.n,j=>group(0,y(l.n,j),'<circle cx="22" r="10" fill="'+(a===j?'#c9fa78':'#617875')+'" stroke="#0b2521" stroke-width="5"/>'+((j!==a||!moving)?group(55,0,carriage(j))+group(112,0,engine(j)):'')+text(110,34,letters[j],'white',20)))
 out+=each(l.m,j=>group(578,y(l.m,j),'<rect x="-46" y="-22" rx="9" width="92" height="44" fill="'+(j===b?'#c9fa78':'#33554f')+'"/>'+text(0,7,ports[j],j===b?'#102f29':'#e4f6ed',21)))
 if(moving&&!reduce)out+='<g>'+carriage(a)+'<animateMotion path="'+path.replace('M112','M55').replace('H497','H439')+'" dur="'+(fast?'.65s':'1.45s')+'" rotate="auto" fill="freeze"/></g>'
 if(moving)out+=reduce?group(497,y(l.m,b),engine(a)):'<g>'+engine(a)+'<animateMotion path="'+path+'" dur="'+(fast?'.65s':'1.45s')+'"  rotate="auto" fill="freeze"/></g>'
 return out+'</svg>'
}
const guide=[
 [
  "Choose where one signal goes.",
  "A doorbell can alert the upstairs or downstairs room. Your lever chooses which room gets the signal.",
  "You steered one train toward one of two stations. The lever represents a control bit.",
  "If you flip the lever, what changes?",
  [
   "The train’s destination",
   "The number of trains"
  ],
  0,
  "The same train follows the other path. The switch changes where it goes."
 ],
 [
  "Choose one of two sources for a shared line.",
  "Imagine two sensors sharing one processor input. Your switch decides which sensor the processor reads.",
  "Each train represents a sensor. The single station represents the processor input.",
  "Sensor A reads 0 and B reads 1. What reaches the processor when B is selected?",
  [
   "0",
   "1"
  ],
  1,
  "The selected value passes through unchanged. The other sensor waits."
 ],
 [
  "Choose one of four sources with two switches.",
  "A processor can read one of four registers through a shared data line. A register is a small storage location.",
  "The pair switch chooses A/B or C/D. The position switch picks one register from that pair.",
  "Which register is selected by the lower pair and the first position?",
  [
   "B",
   "C",
   "D"
  ],
  1,
  "The lower pair is C and D. Its first register is C."
 ],
 [
  "Send one signal to one of four destinations.",
  "A controller can send a write pulse to one of four memory banks. Only the chosen bank should receive it.",
  "Your train is the write pulse. Each station represents a memory bank.",
  "Which banks should receive a write pulse addressed to Park?",
  [
   "All four banks",
   "Only Park"
  ],
  1,
  "The controller enables just the addressed bank so the other three keep their data."
 ],
 [
  "Make the route change automatically when the source changes.",
  "A controller can use a sensor ID to choose where a reading goes. Set a rule for each sensor before either train arrives.",
  "The sensor reads A or B and looks up the destination you saved for that train.",
  "A is mapped to Hill and B to Lake. B arrives first. Where does it go?",
  [
   "Lake",
   "Hill"
  ],
  0,
  "The ID selects the route. Arrival order does not change the saved rule."
 ],
 [
  "Choose both a source and a destination.",
  "Inside a chip, several units can share one data path. A transfer must pick who sends data and who receives it.",
  "Your train controls select a sender. Your station controls select a receiver. The bridge is the shared data line.",
  "Can two different trains use this single shared line at the same time?",
  [
   "Yes, if the stations differ",
   "No, take turns"
  ],
  1,
  "Both transfers need the same bridge. Send one value at a time or add another path."
 ]
]
const phases=['Watch','Try','Puzzle','Discover','Challenge']
export function railway(root,levels,state,reward,save){
 const progress=state.railway??={}
 let response=null
 function purpose(){
 const [goal,why]=guide[i]
 return '<div class="railgoal"><div><small>What you’ll learn</small><strong>'+(rush?'Choose a sender and receiver for each transfer.':goal)+'</strong></div><div><small>Why it matters</small>'+(rush?'The bridge is a shared data line. Practice selecting the right source and destination without mixing up their signals.':why)+'</div></div>'
 }
 function understanding(){
 const [goal,,link,question,choices,correct,reason]=guide[i]
 if(won&&!rush)return '<div class="railcheck"><strong>What you learned</strong><p>'+goal+' '+link+'</p></div>'
 if(phase!==3||rush)return ''
 return '<div class="railcheck"><small>Your route · '+label(settings)+'</small><p>'+link+'</p><strong>'+question+'</strong><div class="tools">'+choices.map((v,j)=>btn('answer'+j,v,'aria-pressed="'+(response===j)+'"')).join('')+'</div><p role="status">'+(response===null?'':response===correct?'Correct! '+reason:'Try again. '+reason)+'</p></div>'
 }
 const ratings=state.railStars??={}
 let rush=false,score=0,strikes=0,streak=0,misses=0,usedHint=false,stars=0
 function beginRush(){
 rush=true;score=strikes=streak=0;won=false;feedback='Deliver eight requests before three wrong turns.';sensor=0
 i=5;auto=false;phase=4;ticket=0;settings=[0,0]
 const tickets=Array.from({length:16},(_,j)=>[j>>2,j%4])
 for(let j=15;j>0;j--){const r=Math.floor(Math.random()*(j+1));[tickets[r],tickets[j]]=[tickets[j],tickets[r]]}
 if(!tickets[0].some(Boolean))tickets.reverse()
 l={...levels[5],title:'Rush hour',tickets:tickets.slice(0,8)};draw()
 }
 function report(){
 const goal=l.tickets[ticket]
 const k=settings[0]!==goal[0]?0:1
 const pair=(k?l.m:l.n)===4&&!auto
 const name=auto?'Train '+letters[k]:k?'Station':'Train'
 const target=auto||k?ports[goal[k]]:letters[goal[k]]
 if(pair&&((settings[k]^goal[k])&2))return target+' is in the '+(goal[k]>=2?'lower':'upper')+' pair. Flip '+name.toLowerCase()+' pair.'
 if(pair)return 'The pair is right. Flip the '+name.toLowerCase()+' position for '+target+'.'
 return 'Switch '+name+' to '+target+'.'
 }
 function status(){
 if(rush)return '<div class="dispatchstats"><b>'+score+' pts</b><span>'+streak+' streak</span><span aria-label="'+(3-strikes)+' lives left">'+'♥'.repeat(3-strikes)+'♡'.repeat(strikes)+'</span><span>Best '+(state.railBest||0)+'</span></div>'
 return '<div class="stops">'+phases.map((p,j)=>'<span class="'+(j<=phase?'passed':'')+'" '+(j===phase?'aria-current="step"':'')+'>'+p+'</span>').join('')+'</div>'
 }

 let i,l,auto,settings,phase,ticket,busy=false,feedback='',demo=false,practice=false,won=false,earned=0,sensor=0
 const reduce=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches
 const $=s=>root.querySelector(s)
 const btn=(id,v,attr='')=>'<button data-train="'+id+'" '+attr+'>'+v+'</button>'
 const label=pair=>auto?'A → '+ports[pair[0]]+'  ·  B → '+ports[pair[1]]:'Train '+letters[pair[0]]+' → '+ports[pair[1]]
 function start(j){
 response=null;rush=false;misses=stars=0;usedHint=false;i=j;l=levels[i];auto=i===4;phase=ticket=sensor=earned=0
 settings=[0,0];feedback='';demo=practice=won=false;draw()
 }
 function control(k,n,name){
 if(n<=1)return ''
 const lever=(mask,caption,choices)=>btn('flip-'+k+'-'+mask,'<span>'+caption+'</span><b>'+choices[Number(!!(settings[k]&mask))]+'</b><i></i>','aria-pressed="'+!!(settings[k]&mask)+'"')
 const names=auto||k===1?ports:letters
 return '<div class="levers">'+(n===4?lever(2,name+' pair',k?['Lake / Hill','Park / Port']:['A / B','C / D']):'')+lever(1,n===4?name+' position':name,n===4?[names[settings[k]&2],names[(settings[k]&2)+1]]:names)+'</div>'
 }
 function draw(){
 const [a,b]=routeFor(settings,auto,sensor)
 const objective=l.tickets[ticket]
 const tasks=phase===0?l.demo:phase===1?l.tryIt:phase===3?l.reason:won?(rush?score+' points · '+ticket+' of 8 delivered': '★'.repeat(stars)+'☆'.repeat(3-stars)+' · '+misses+' wrong turns'):label(objective)
 let actions=''
 if(phase===0)actions=btn('demo',demo?'Replay':'▶ Watch train',demo?'':'class="primary"')+(demo?btn('advance','Try it →','class="primary"'):'')
 else if(phase===3&&response===guide[i][5])actions=btn('advance','Take the challenge →','class="primary"')
 else if(phase===3)actions=''
 else if(won)actions=rush?btn('rush','Race again','class="primary"')+btn('lessons','Lessons'):btn('next',i===levels.length-1?'Play again':'Next station →','class="primary"')
 else actions=btn('run',auto?'Run both trains':'Dispatch train','class="primary"')+(phase===1&&practice?btn('advance','Start puzzle →','class="primary"'):'')+((phase===2||phase===4)&&i!==5?btn('hint','Hint'):'')
 if(phase===0)actions+=btn('advance','Skip demo')
 if(phase===0&&progress[i])actions+=btn('quick','Replay challenge')
 const interactive=phase!==0&&phase!==3&&!won
 const controls=auto?control(0,2,'Train A')+control(1,2,'Train B'):control(0,l.n,'Train')+control(1,l.m,'Station')
 root.innerHTML='<div class="rail"><div class="between"><h2>Signal Railway</h2>'+btn(rush?'lessons':'rush',rush?'Back to lessons':'⚡ Rush hour','class="rushbtn"')+'<select aria-label="Railway level">'+(rush?'<option selected disabled>Rush hour</option>':'')+''+each(levels.length,j=>'<option value="'+j+'" '+(!rush&&i===j?'selected':'')+'>'+(ratings[j]?'★'.repeat(ratings[j])+' ':progress[j]?'✓ ':'')+(j===5?'Boss':j+1)+' · '+levels[j].title+'</option>')+'</select></div>'+(phase===0||rush?purpose():'')+status()+'<div class="railgrid"><div class="gridlab"><div class="between"><strong>'+l.title+'</strong><small class="liveTrain">'+letters[a]+' → '+ports[b]+'</small></div><div class="scenery">'+scene(l,a,b,false,reduce)+'</div><div class="railkey"><span>● Selected track</span><span>'+ (auto?'Sensor reads train ID':'Departures → Arrivals')+'</span></div></div><section class="panel"><small>'+(rush?'RUSH HOUR':i===5?'BOSS':'LEVEL '+(i+1))+' &nbsp; / &nbsp; '+phases[phase].toUpperCase()+(phase===4&&!won?' '+(rush?ticket+1:ticket)+' of '+(l.tickets.length-(rush?0:1)):'')+'</small><h2>'+(won?(rush?(strikes>=3?'Out of lives':'All aboard!'):'Line complete'):phase===3?l.term:phase===0?'Watch the route':phase===1?'Your turn':'Route request')+'</h2><p class="order '+(interactive&&phase!==1?'ticket':'')+'">'+tasks+'</p>'+understanding()+(interactive?'<div class="switches">'+controls+'</div>':'')+'<div class="tools">'+actions+'</div><p class="railfeedback" role="status">'+feedback+'</p></section></div></div>'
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
 $('.scenery').innerHTML=scene(l,a,b,true,reduce,rush)
 await new Promise(resolve=>setTimeout(resolve,reduce?240:rush?740:1550))
 if(!board.isConnected)return
 }
 busy=false
 if(rush){
 const right=settings.every((v,k)=>v===l.tickets[ticket][k])
 if(right){
 streak++;ticket++
 const bonus=100+25*Math.min(4,streak-1)
 score+=bonus;feedback='Delivered! +'+bonus+' points.'
 if(score>(state.railBest||0)){state.railBest=score;save()}
 }else{
 strikes++;streak=0;feedback='Wrong turn. You sent '+label(settings)+'. Try the same request again.'
 }
 won=strikes===3||ticket===8
 if(won){
 const gain=ticket===8?reward('rail-rush',50):0
 feedback=(gain?'Delivery run completed. +50 XP. ':'')+'Personal best · '+(state.railBest||0)+' points.'
 }
 draw();return
 }
 if(isDemo){demo=true;feedback='See how the selected track changed? Now try it.'}
 else if(phase===1){practice=true;feedback='Arrived. Experiment again or start the puzzle.'}
 else if(settings.some((v,k)=>v!==l.tickets[ticket][k])){
 misses++;feedback='You sent '+label(settings)+'. '+(i===5?'Check both junctions.':report())+' Please try again.'
 }else if(phase===2){
 phase=3;response=null;feedback=''
 }else if(ticket<l.tickets.length-1){
 ticket++;feedback='Delivered! Here is the next request.'
 }else{
 won=true;stars=Math.max(1,3-Math.min(2,misses)-Number(usedHint));ratings[i]=Math.max(stars,ratings[i]||0);progress[i]=true;earned=reward('railway-'+i,i===5?60:30);save()
 feedback=earned?'You earned '+earned+' XP.':'Already completed. Your XP is saved.'
 }
 draw()
 }
 root.onclick=e=>{
 const act=e.target.closest('[data-train]')?.dataset.train
 if(!act||busy)return
 feedback=''
 if(act==='rush')return beginRush()
 if(act==='lessons')return start(Math.max(0,levels.findIndex((_,j)=>!progress[j])))
 if(act==='quick'){phase=4;ticket=1;settings=[0,0];draw();return}
 if(act==='run'||act==='demo')return dispatch(act==='demo')
 if(act==='next')return start((i+1)%levels.length)
 if(act.startsWith('answer'))response=Number(act.slice(-1))
 if(act==='advance'){
 phase++
 if(phase===2||phase===4){ticket=phase===2?0:1;settings=[0,0];sensor=0
 if(settings.every((v,k)=>v===l.tickets[ticket][k]))settings=auto?[1,0]:[l.n-1,l.m-1]}
 }
 if(act==='hint'){usedHint=true;feedback=settings.every((v,k)=>v===l.tickets[ticket][k])?'Looks good. Dispatch now.':report()}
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

