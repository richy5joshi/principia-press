import {part,simulate,gates,wire,arity} from './logic-engine.js'
export const svg=(box,s)=>'<svg viewBox="'+box+'" xmlns="http://www.w3.org/2000/svg">'+s+'</svg>'
export const line=(d,c='')=>'<path class="'+c+'" fill="none" stroke="currentColor" stroke-width="2" d="'+d+'"/>'
export const txt=(x,y,v)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" fill="currentColor">'+v+'</text>'
export const dot=(x,y,r,c='')=>'<circle class="'+c+'" cx="'+x+'" cy="'+y+'" r="'+r+'"/>'
export const signal=v=>v==null?'open':v?'high':'low'
export function symbol(t){
 const inv=t.startsWith('N')||t==='XNOR',or=t.includes('OR')
 return '<g stroke="currentColor" stroke-width="2.5" fill="none" stroke-linejoin="round">'+
 '<path d="'+(or?'M17 5 Q38 30 17 55 Q62 57 78 30 Q62 3 17 5Z':t==='NOT'?'M20 5 L78 30 L20 55 Z':'M19 5 H53 A25 25 0 0 1 53 55 H19Z')+'"/>'+
 (t.includes('X')?line('M10 5 Q31 30 10 55'):'')+(inv?dot(84,30,6):'')+'</g>'
}
export const group=(x,y,s)=>'<g transform="translate('+x+' '+y+')">'+s+'</g>'
const pinY=(n,i)=>arity(n.type)===2?16+28*i:30
const port=(id,i,x,y,v)=>'<g data-port="'+id+':'+i+'" class="'+signal(v)+'">'+dot(x,y,6,'socket')+dot(x,y,13,'hit')+'</g>'
export function board(root,task,save,stored,edited){
 const seed=()=>{
 const list=(task?.inputs||['A','B']).map((l,i)=>part('IN',i+1,24,56+i*112,l,[],i%2))
 if(!task)list.push(part('AND',4,242,112,'',[1,2]))
 return list.concat((task?.outputs||['Y']).map((l,i)=>part('LED',10+i,510,task?36+i*102:112,l,task?[]:[4])))
 }
 let nodes=seed(),undo=[],redo=[],selected=null,pending=null,drag=null,zoom=1
 try{if(Array.isArray(stored)&&stored.every(n=>[...gates,'IN','LED'].includes(n.type)&&/^[a-zA-Z0-9]*$/.test(n.label)&&[n.id,n.x,n.y,n.value,...n.pins].every(x=>x===null||Number.isInteger(x)))){simulate(stored);nodes=stored}}catch{}
 const types=task?.only?[task.only]:task?gates:['IN',...gates,'LED']
 root.innerHTML='<div class="tools">'+types.map(t=>'<button draggable="true" data-add="'+t+'">'+(t==='IN'?'Switch':t)+'</button>').join('')+'</div><div class="tools actions">'+['Undo','Redo','Delete','Reset','−','Fit','+'].map(x=>'<button data-action="'+x+'">'+x+'</button>').join('')+'<span></span></div><div class="sheet gridlab">'+svg('0 0 860 460','')+'</div><p role="status"></p>'
 const sheet=root.querySelector('.sheet'),canvas=sheet.firstChild,note=root.querySelector('p'),act=x=>root.querySelector('[data-action="'+x+'"]')
 const snapshot=()=>JSON.stringify(nodes),find=id=>nodes.find(n=>n.id===id)
 const locked=n=>task&&n&&!gates.includes(n.type)
 function draw(msg){
 const {values,depth}=simulate(nodes),v=i=>values.get(i)
 let wires='',parts=''
 for(const n of nodes){
 const {x,y,type:t,id,label}=n,val=v(id)
 let body=''
 n.pins.forEach((p,i)=>{
 const h=pinY(n,i)
 if(p!==null){
 const a=find(p),sx=a.x+100,sy=a.y+30,dx=x-sx
 const d='M'+sx+' '+sy+' C'+(sx+Math.max(48,dx*.55))+' '+sy+' '+(x-Math.max(48,dx*.55))+' '+(y+h)+' '+x+' '+(y+h)
 wires+='<g data-wire="'+id+':'+i+'">'+line(d,signal(v(p)))+(v(p)?line(d,'flow'):'')+line(d,'hit')+'</g>'
 }
 body+=line('M0 '+h+'h'+(t==='LED'?36:t.includes('OR')?25:20),signal(v(p)))
 })
 if(t!=='LED')body+=line('M'+(t==='IN'?73:t.startsWith('N')||t==='XNOR'?90:78)+' 30H100',signal(val))
 body+=t==='IN'?'<g data-toggle="'+id+'" class="'+signal(val)+'"><rect x="27" y="11" width="46" height="38" rx="10" class="socket"/>'+txt(50,36,val)+'</g>':t==='LED'?'<g class="'+signal(val)+'">'+dot(53,30,18,'lamp')+txt(53,36,val??'?')+'</g>':symbol(t)
 body+=txt(50,73,label||t)
 parts+=group(x,y,'<g data-node="'+id+'"><rect class="component '+(selected===id?'chosen':'')+'" width="100" height="80" rx="10"/>'+body+n.pins.map((p,i)=>port(id,i,0,pinY(n,i),v(p))).join('')+(t==='LED'?'':port(id,-1,100,30,val))+'</g>')
 }
 canvas.innerHTML=wires+parts
 if(pending)canvas.querySelector('[data-port="'+pending+'"]')?.classList.add('chosen')
 act('Undo').disabled=!undo.length;act('Redo').disabled=!redo.length;act('Delete').disabled=!selected||!!locked(find(selected))
 root.querySelector('.actions span').textContent=nodes.filter(n=>gates.includes(n.type)).length+' gate'+(nodes.filter(n=>gates.includes(n.type)).length===1?'':'s')+' · depth '+Math.max(0,...depth.values())
 note.textContent=msg||(pending?'Tap the opposite pin to connect. Tap again to cancel.':'Tap or drag parts to add. Join two pins by tapping each. Tap a wire to remove it or a switch to flip it.')
 }
 function commit(before){
 if(before!==snapshot()){undo.push(before);if(undo.length>70)undo.shift();redo=[];save(nodes);edited()}
 pending=null;draw()
 }
 function scale(z){zoom=Math.max(.4,Math.min(2,z));canvas.style.width=860*zoom+'px'}
 function fit(){scale(Math.min(1.35,sheet.clientWidth/860))}
 function point(e){return new DOMPoint(e.clientX,e.clientY).matrixTransform(canvas.getScreenCTM().inverse())}
 function move(n,x,y){n.x=Math.max(15,Math.min(745,Math.round(x)));n.y=Math.max(8,Math.min(374,Math.round(y)))}
 function add(t,pos){
 if(!types.includes(t))return
 if(nodes.length>=40)return draw('Workspace full. Delete a part first.')
 let id=1;while(find(id))id++
 const before=snapshot(),n=part(t,id,0,0,t==='IN'?'I'+id:t==='LED'?'Y'+id:'')
 if(pos)move(n,pos.x-50,pos.y-30)
 else{
 const options=[]
 for(let x of [174,322,470,618,742,24])for(let y=20;y<=370;y+=88)if(!nodes.some(a=>Math.abs(a.x-x)<122&&Math.abs(a.y-y)<82))options.push({x,y})
 if(!options.length)return draw('Move parts apart or drag a gate into a free space.')
 const {x,y}=options[0];move(n,x,y)
 sheet.scrollLeft=(x+50)*zoom-sheet.clientWidth/2;sheet.scrollTop=(y+40)*zoom-sheet.clientHeight/2
 }
 nodes.push(n);selected=id;commit(before)
 }
 root.ondragstart=e=>{if(e.target.dataset.add)e.dataTransfer.setData('text/plain',e.target.dataset.add)}
 canvas.ondragover=e=>e.preventDefault()
 canvas.ondrop=e=>{e.preventDefault();add(e.dataTransfer.getData('text/plain'),point(e))}
 root.onclick=e=>{
 const b=e.target.closest('button');if(!b)return
 if(b.dataset.add)return add(b.dataset.add)
 const before=snapshot()
 switch(b.dataset.action){
 case '+':return scale(zoom+.15)
 case '−':return scale(zoom-.15)
 case 'Fit':return fit()
 case 'Reset':nodes=seed();break
 case 'Delete':nodes=nodes.filter(n=>n.id!==selected);nodes.forEach(n=>n.pins=n.pins.map(i=>i===selected?null:i));break
 default:if(b.dataset.action==='Undo'){redo.push(before);nodes=JSON.parse(undo.pop())}else{undo.push(before);nodes=JSON.parse(redo.pop())}
 selected=pending=null;save(nodes);edited();return draw()
 }
 selected=null;commit(before)
 }
 canvas.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0)return
 const el=e.target.closest('[data-port],[data-wire],[data-node],[data-toggle]')
 if(!el){pending=selected=null;return draw()}
 const {port:p,wire:w,node:id,toggle}=el.dataset,before=snapshot()
 if(p){
 if(!pending||pending===p){pending=pending?null:p;return draw()}
 const [a,b]=pending.split(':').map(Number),[c,d]=p.split(':').map(Number)
 pending=null
 if((b<0)===(d<0))return draw('Connect a right output to a left input.')
 try{b<0?wire(nodes,a,c,d):wire(nodes,c,a,b)}catch(err){return draw(err.message)}
 return commit(before)
 }
 if(w){const [id,i]=w.split(':');find(+id).pins[i]=null;return commit(before)}
 if(toggle){find(+toggle).value^=1;return commit(before)}
 selected=+id;pending=null;drag={before,start:point(e),n:{...find(selected)}};canvas.setPointerCapture(e.pointerId);draw()
 }
 canvas.onpointermove=e=>{
 if(!drag||!e.isPrimary)return
 const {n,start}=drag,p=point(e);move(find(n.id),n.x+p.x-start.x,n.y+p.y-start.y);draw()
 }
 canvas.onlostpointercapture=canvas.onpointerup=()=>{if(drag){const {before}=drag;drag=null;commit(before)}}
 scale(Math.min(1.35,Math.max(.85,sheet.clientWidth/860)));draw()
 return ()=>nodes
}
