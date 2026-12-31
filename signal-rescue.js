import {logic,rows} from './logic-engine.js'
import {group,svg,txt,line,dot,signal,symbol} from './logic-board.js'

export function trace(chips,[a,b,c,d]){
 const pair=(t,x,y)=>t?logic(t,x,y):null
 const top=pair(chips[0],a,b),bottom=d==null?c:pair(chips[1],c,d)
 return [top,bottom,pair(chips.at(-1),top,bottom)]
}
export function rescue(root,levels,state,reward){
 const scores=state.rescue??={}
 let i=levels.findIndex((_,j)=>!scores[j])
 if(i<0)i=0
 let t,patterns,chips,slot,row,tries,hint,done,message,testing=false
 function start(j){
 i=j;t=levels[i];patterns=rows(Math.log2(t.target.length));chips=Array(patterns[0].length-1).fill(null)
 row=patterns.length-2;slot=tries=0;done=hint=false;message=''
 draw()
 }
 const btn=(action,label,opts='')=>'<button data-move="'+action+'" '+opts+'>'+label+'</button>'
 const stars=n=>'★'.repeat(n)+'☆'.repeat(3-n)
 function circuit(){
 const bits=patterns[row],quad=bits.length===4,[top,bottom,y]=trace(chips,bits)
 const path=(d,v)=>line(d,signal(v))+(v?line(d,'flow'):'')
 const socket=(j,x,h,v)=>{
 const g=chips[j]
 return group(x,h,'<g data-move="pick'+j+'" role="button" tabindex="0" aria-label="Socket '+(j+1)+' '+(g||'empty')+'" class="chip '+(slot===j?'active':'')+'"><rect width="104" height="84" rx="15"/>'+txt(52,-9,'G'+(j+1))+(g?group(2,1,symbol(g)):txt(52,38,'?'))+txt(52,75,g||'Choose')+'</g>')+group(x+114,h+22,'<g class="'+signal(v)+'">'+txt(0,0,v??'·')+'</g>')
 }
 let s=''
 bits.forEach((v,j)=>{
 const h=[60,114,205,259][j]
 s+=path(j===2&&!quad?'M74 205H258Q275 205 275 188V186Q275 171 290 171H310':'M74 '+h+'H140',v)
 s+=group(10,h-21,'<g tabindex="0" role="button" aria-label="Flip '+('ABCD'[j])+'" data-move="flip'+j+'" class="'+signal(v)+'"><rect class="socket" width="64" height="42" rx="10"/>'+txt(32,28,'ABCD'[j]+' '+v)+'</g>')
 })
 s+=path('M244 87 C284 87 270 135 310 135',top)+socket(0,140,45,top)
 if(quad)s+=path('M244 232 C284 232 270 171 310 171',bottom)+socket(1,140,190,bottom)
 s+=socket(chips.length-1,310,111,y)+path('M414 153H474',y)+'<g class="'+signal(y)+'">'+dot(498,153,24,'lamp')+txt(498,160,y??'?')+'</g>'+txt(498,110,'OUT')+txt(487,224,'Goal '+t.target[row])
 return svg('0 0 546 294',s)
 }
 function draw(){
 const solved=levels.filter((_,j)=>scores[j]).length
 root.innerHTML='<div class="rescue"><div class="between"><h2>Signal Rescue</h2><span>'+solved+' / '+levels.length+' repaired</span></div><div class="route">'+levels.map((l,j)=>btn('map'+j,(j+1)+'<small>'+stars(scores[j]||0)+'</small>','aria-label="Level '+(j+1)+' '+l.title+'" aria-pressed="'+(i===j)+'"')).join('')+'</div><div class="mission"><div class="gridlab"><div class="between"><strong>'+String(i+1).padStart(2,'0')+' / '+t.title+'</strong><small>'+(testing?'Testing…':done?'Repaired':'Live probe')+'</small></div>'+circuit()+'<div class="samples">'+patterns.map((r,j)=>{
 const y=trace(chips,r)[2]
 return btn('test'+j,r.join(''),'aria-pressed="'+(j===row)+'" class="'+(y==null?'':y==t.target[j]?'ok':'bad')+'"')
 }).join('')+'</div><p>Tap a bit or a test pattern to trace the signal.</p></div><section class="panel"><h2>'+ (done?'Signal restored':'Repair the circuit')+'</h2><p>'+t.goal+'</p>'+
 (done?'<div class="won">'+stars(scores[i])+'</div><p>Gates in order · '+chips.join(' → ')+'</p>':'<p><strong>Pick a gate for G'+(slot+1)+'</strong></p><div class="tray">'+t.keys.map(g=>btn('set'+g,svg('0 0 100 60',symbol(g))+g,'aria-pressed="'+(chips[slot]===g)+'"')).join('')+'</div>')+
 '<p class="result" role="status">'+(message||'Select a socket to change its gate. Earn three stars on your first test without a hint.')+'</p><div class="tools">'+(done?btn('next',i===levels.length-1?'Play again':'Next repair →','class="primary"')+btn('retry','Replay'):btn('run','Test all '+patterns.length+' patterns','class="primary" '+(chips.includes(null)||testing?'disabled':''))+btn('hint','Hint')+btn('retry','Reset'))+'</div>'+(hint&&!done?'<p>'+t.hint+'</p>':'')+'</section></div></div>'
 }
 async function run(){
 testing=true
 const token=root.firstChild
 let wrong=-1,pass=0
 for(let j=0;j<patterns.length;j++){
 if(!token.isConnected)return
 row=j
 if(trace(chips,patterns[j])[2]==t.target[j])pass++
 else if(wrong<0)wrong=j
 token.querySelector('.gridlab svg').outerHTML=circuit()
 token.querySelectorAll('.samples button').forEach((b,k)=>b.setAttribute('aria-pressed',k===j))
 token.querySelector('.result').textContent='Testing '+(j+1)+' of '+patterns.length+' · '+pass+' passed'
 await new Promise(resolve=>setTimeout(resolve,110))
 }
 if(!token.isConnected)return
 testing=false
 if(wrong>=0){
 row=wrong;tries++
 message=pass+'/'+patterns.length+' passed. For '+patterns[row].join('')+', output must be '+t.target[row]+'. Change a gate and retry.'
 }else{
 done=true
 const n=Math.max(1,3-Number(hint)-Math.min(2,tries))
 scores[i]=Math.max(scores[i]||0,n)
 let gain=0
 for(let j=1;j<=n;j++)gain+=reward('rescue-'+i+'-'+j,10)
 message='All '+pass+' patterns passed. '+n+' stars this run. '+(gain?'+'+gain+' XP':'Best score saved.')
 }
 draw()
 }
 root.onkeydown=e=>{if(e.target.matches('g[data-move]')&&['Enter',' '].includes(e.key)){e.preventDefault();root.onclick(e)}}
 root.onclick=e=>{
 const a=e.target.closest('[data-move]')?.dataset.move
 if(!a||testing)return
 const j=Number(a.slice(-1))
 if(a.startsWith('map'))return start(+a.slice(3))
 if(a==='next')return start((i+1)%levels.length)
 if(a==='retry')return start(i)
 if(a.startsWith('test'))row=+a.slice(4)
 if(a.startsWith('flip'))row^=1<<(patterns[0].length-1-j)
 if(!done){
 if(a.startsWith('pick'))slot=j
 if(a.startsWith('set')){
 chips[slot]=a.slice(3);message=''
 if(chips.includes(null))slot=chips.indexOf(null)
 }
 if(a==='hint')hint=true
 if(a==='run'&&!chips.includes(null))return run()
 }
 draw()
 root.querySelector('[data-move="'+a+'"]')?.focus({preventScroll:true})
 }
 start(i)
}
