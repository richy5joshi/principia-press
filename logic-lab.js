import {railway} from './signal-railway.js?v=2'
import {rescue} from './signal-rescue.js'
import {gates,arity,logic,rows,cmos,grade} from './logic-engine.js'
import {svg,group,symbol,txt,line,dot,signal,board} from './logic-board.js'
const $=q=>document.querySelector('#lab '+q),work=$('#work'),key='pp.logic.v1'
let state={points:{},boards:{},best:{}},mode=location.hash==='#railway'?'Signal Railway':location.hash==='#rescue'?'Signal Rescue':'Learn',index=0,bits=[1,0],level=0,daily=false
try{state=JSON.parse(localStorage.getItem(key))||state}catch{}
function save(){
 try{localStorage.setItem(key,JSON.stringify(state))}catch{$('#localnote').textContent='Storage unavailable. Progress lasts until you close this page.'}
}
const xp=()=>Object.values(state.points).reduce((a,b)=>a+b,0)
function reward(id,n){
 const earned=state.points[id]?0:n
 if(earned)state.points[id]=n
 $('#progress').textContent='✦ '+xp()+' XP'
 save();return earned
}
const day=()=>Math.floor((Date.now()+19800000)/86400000)
const button=(text,attr='')=>'<button '+attr+'>'+text+'</button>'
const titles=['Learn','Build','Challenge','Signal Rescue','Signal Railway']
const icons=['M12 6Q7 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q17 3 12 6V20','M3 4H9V10H3ZM15 14H21V20H15ZM9 7H17V14M6 10V17H15','M6 4H18V9A6 6 0 0 1 6 9ZM6 6H2Q2 13 7 13M18 6H22Q22 13 17 13M12 15V20M7 21H17','M14 2L4 14H11L10 22L20 9H13Z','M5 18H19V4H5ZM5 11H19M12 4V11M8 15H10M14 15H16M8 18L5 22M16 18L19 22']
function transistor(t){
 const {stages,vars}=cmos(t,...bits)
 return stages.map(({up,down,out,label})=>{
 let s=txt(105,14,'VDD')+txt(105,304,'GND')+line('M50 24H160 M50 282H160')+line('M105 24V34M105 142V164M105 272V282M105 153H149')+txt(177,158,label+'='+out)
 ;[up,down].forEach((branches,j)=>branches.forEach(({on,names},i)=>{
 const x=branches.length===1?105:65+90*i,y=34+j*130
 const cls=on?'high':'open'
 s+=line('M105 '+y+' H'+x+' V'+(y+108)+' H105',cls)
 if(on)s+=line('M105 '+(j?272:34)+' H'+x+' v'+(j?-108:108)+' H105','flow')
 names.forEach((name,k)=>{
 const active=vars[name]===j
 s+=group(x,y+(k+.5)*108/names.length,'<g class="'+(active?'high':'low')+'"><rect x="-7" y="-14" width="14" height="28" fill="#102f2c"/>'+line('M0 -15 V-11H-6V11H0V15M-11 -12V12M-28 0H'+(j?'-11':'-19'))+(!j?dot(-15,0,4,'bubble'):'')+txt(-43,5,name+vars[name])+'</g>')
 })
 }))
 return svg('0 0 210 314',s)
 }).join('')
}
function live(t){
 const two=arity(t)===2,y=logic(t,...bits)
 let s=group(166,44,'<g transform="scale(1.8)">'+symbol(t)+'</g>')+txt(256,181,t)
 bits.slice(0,arity(t)).forEach((v,i)=>{
 const h=two?73+50*i:98
 const d='M90 '+h+' H'+(t.includes('OR')?210:201)
 s+=line(d,signal(v))+(v?line(d,'flow'):'')+group(9,h-20,'<g tabindex="0" role="button" aria-label="Toggle '+('AB'[i])+'" aria-pressed="'+!!v+'" data-bit="'+i+'" class="'+signal(v)+'"><rect class="socket" width="81" height="40" rx="11"/>'+txt(40,27,'AB'[i]+'   '+v)+'</g>')
 })
 const d='M'+(t.startsWith('N')||t==='XNOR'?328:306)+' 98H432'
 return svg('0 0 500 200',s+line(d,signal(y))+(y?line(d,'flow'):'')+'<g class="'+signal(y)+'">'+dot(458,98,26,'lamp')+txt(458,105,y)+txt(458,53,'Y')+'</g>')
}
function learn(){
 const g=data.gates[index],t=g.name
 work.innerHTML='<div class="chips">'+gates.map((a,i)=>button(svg('0 0 100 60',symbol(a))+a,'data-index="'+i+'" aria-pressed="'+(i===index)+'"')).join('')+'</div><div class="learning"><section class="gridlab"><div class="between"><h2>'+t+' gate</h2><code>Y = '+g.expression+'</code></div><div id="live"></div><p>'+g.rule+' Tap an input to flip it.</p></section><section class="panel"><h2>Truth table</h2><div id="table"></div></section></div><div class="use"><strong>In practice</strong> '+g.use+'</div><section class="panel"><h2>Inside the CMOS circuit</h2><p>'+g.network+'</p><div class="gridlab" id="mos"></div><p>Green switches conduct. The moving line traces the connected supply. pMOS turns on at 0, nMOS at 1. Matching labels share a signal.</p></section>'
 function update(){
 const n=arity(t),all=rows(n),y=logic(t,...bits)
 $('#live').innerHTML=live(t)
 $('#table').innerHTML='<div class="row">'+['A',...(n===2?['B']:[]),'Y'].map(x=>'<b>'+x+'</b>').join('')+'</div>'+all.map((r,i)=>button([...r,logic(t,...r)].map(x=>'<span>'+x+'</span>').join(''),'class="row" data-row="'+i+'" aria-pressed="'+r.every((x,j)=>bits[j]===x)+'"')).join('')+'<div role="status">Output Y = '+y+' · '+(y?'High':'Low')+'</div>'
 $('#mos').innerHTML=transistor(t)
 }
 update()
 work.onkeydown=e=>{if(e.target.matches('[data-bit]')&&['Enter',' '].includes(e.key)){e.preventDefault();work.onclick(e)}}
 work.onclick=e=>{
 const b=e.target.closest('button,[data-bit]');if(!b)return
 const {bit,row,index:i}=b.dataset
 if(i!=null){index=+i;learn()}
 else{
 if(bit!=null)bits[bit]^=1
 else if(row!=null)rows(arity(t))[row].forEach((x,i)=>bits[i]=x)
 else return
 reward(t,5);update()
 }
 work.querySelector(i!=null?'[data-index="'+i+'"]':bit!=null?'[data-bit="'+bit+'"]':'[data-row="'+row+'"]').focus({preventScroll:true})
 }
}
function mount(task,edit=()=>{}){
 const id=task?'task'+level:'free'
 return board($('#board'),task,n=>{state.boards[id]=n;save()},state.boards[id],edit)
}
function challenge(){
 const tasks=data.tasks,t=tasks[level],id='level'+level,build=t.kind==='build',stamp=day()
 const opts=tasks.map((a,i)=>'<option value="'+i+'" '+(i===level?'selected':'')+'>'+(state.points['level'+i]?'✓ ':'')+(i+1)+' · '+a.title+'</option>').join('')
 let answers=[],read
 const choices=(arr,i)=>arr.map(a=>button(a,'data-q="'+i+'" aria-pressed="false"')).join('')
 const body=build?'<p>'+t.formula+' '+(t.only?t.only+' only. ':'')+(t.limit?'Limit':'Target')+' · '+t.min+' gate'+(t.min===1?'':'s')+'</p>':t.kind==='predict'?'<p>'+t.gate+'('+t.bits.join(', ')+') → '+t.after+' → Y</p>'+choices([0,1],0):'<p>'+(t.kind==='table'?'Fill the '+t.gate+' output column.':'Which gate matches these outputs?')+'</p><div class="quiz"><div class="row"><b>A</b><b>B</b><b>Y</b></div>'+rows(2).map((r,i)=>'<div class="row"><span>'+r[0]+'</span><span>'+r[1]+'</span><span>'+(t.kind==='table'?choices([0,1],i):logic(t.gate,...r))+'</span></div>').join('')+'</div>'+(t.kind==='identify'?choices(gates,0):'')
 work.innerHTML='<section class="panel task"><div class="between"><small>'+(daily?'Daily · ':'')+(level<3?'Foundation':level<6?'Intermediate':'Advanced')+' · '+(build?50:20)+' XP</small><select aria-label="Choose challenge">'+opts+'</select></div><h2>'+t.title+'</h2>'+body+'<details><summary>Hint</summary>'+t.hint+'</details></section>'+(build?'<div id="board"></div>':'')+'<div class="tools">'+button('Check '+(build?'circuit':'answer'),'id="check" class="primary"')+button('Next level →','id="next" hidden')+'<strong role="status" id="feedback"></strong></div>'
 function clear(){$('#feedback').textContent='';$('#next').hidden=true}
 if(build)read=mount(t,clear)
 $('.task select').onchange=e=>{level=+e.target.value;daily=false;challenge()}
 $('.task').onclick=e=>{
 const b=e.target.closest('[data-q]');if(!b)return
 const i=b.dataset.q;answers[i]=b.textContent
 work.querySelectorAll('[data-q="'+i+'"]').forEach(a=>a.setAttribute('aria-pressed',a===b));clear()
 }
 $('#check').onclick=()=>{
 let result=''
 const feedback=$('#feedback')
 if(build){
 const {error,score}=grade(read(),t)
 if(error)return feedback.textContent=error
 state.best[id]=Math.max(state.best[id]||0,score)
 result=score+'% efficiency · '
 }else{
 const target=t.kind==='table'?rows(2).map(r=>logic(t.gate,...r)):t.kind==='identify'?[t.gate]:[logic(t.after,logic(t.gate,...t.bits))]
 if(target.some((a,i)=>answers[i]!==String(a)))return feedback.textContent='Try again. '+t.hint
 }
 const gain=reward(id,build?50:20)+(daily?reward('day'+stamp,15):0)
 feedback.textContent='Correct! '+result+(gain?'+'+gain+' XP · ':'')+t.why
 $('.task select').options[level].textContent='✓ '+(level+1)+' · '+t.title
 $('#next').hidden=level===tasks.length-1
 }
 $('#next').onclick=()=>{level++;daily=false;challenge();$('#modes').scrollIntoView({block:'center'})}
}
function render(){
 work.onclick=work.onkeydown=null
 $('#modes').innerHTML=titles.map((a,i)=>button(svg('0 0 24 24',line(icons[i]))+a,'aria-pressed="'+(a===mode)+'"')).join('')
 $('#daily').setAttribute('aria-pressed',daily)
 if(mode==='Learn')learn()
 else if(mode==='Build'){work.innerHTML='<div id="board"></div>';mount()}
 else if(mode==='Signal Rescue')rescue(work,data.rescue,state,reward)
 else if(mode==='Signal Railway')railway(work,data.railway,state,reward,save)
 else challenge()
}
let data
async function init(){
 data=await (await fetch('./logic-content.json?v=rail1')).json()
 level=Math.max(0,data.tasks.findIndex((_,i)=>!state.points['level'+i]))
 reward('init',0)
 $('#modes').onclick=e=>{const b=e.target.closest('button');if(b){daily=false;mode=b.textContent;history.replaceState(null,'',mode==='Signal Railway'?'#railway':mode==='Signal Rescue'?'#rescue':location.pathname);render()}}
 $('#daily').onclick=()=>{history.replaceState(null,'',location.pathname);daily=true;level=day()%data.tasks.length;mode='Challenge';render()}
 $('#progress').onclick=()=>{
 const g=gates.filter(t=>state.points[t]).length,c=data.tasks.filter((_,i)=>state.points['level'+i]).length
 const badges=[['Rush hour champion',state.points['rail-rush'],'Deliver eight trains in one run'],['Station master',Object.keys(state.railway||{}).length===data.railway.length,'Finish Signal Railway'],['Signal rescuer',Object.keys(state.rescue||{}).length===data.rescue.length,'Repair every relay'],['Signal explorer',g===7,'Try every gate'],['Circuit designer',Object.keys(state.best).length,'Solve a circuit'],['Minimalist',Object.values(state.best).includes(100),'Reach 100% efficiency'],['Daily solver',state.points['day'+day()],'Solve today’s challenge']]
 const a=$('#awards')
 a.innerHTML='<div class="between"><h2 id="awardTitle">'+xp()+' XP</h2><form method="dialog"><button>Close</button></form></div><p>'+g+'/7 gates explored · '+c+'/'+data.tasks.length+' levels solved · '+Object.values(state.rescue||{}).reduce((a,b)=>a+b,0)+'/30 rescue stars · '+Object.keys(state.railway||{}).length+'/6 railway levels · '+Object.values(state.railStars||{}).reduce((a,b)=>a+b,0)+'/18 railway stars</p>'+badges.map(([name,on,hint])=>'<p>'+(on?'✦ ':'○ ')+name+' · '+hint+'</p>').join('')+'<small>Explore a gate for 5 XP. Daily bonus +15 XP. Resets at midnight IST.</small>'
 a.showModal()
 }
 render()
}
init().catch(err=>{console.error(err);work.textContent='Logic Lab could not load. Refresh to retry.'})
