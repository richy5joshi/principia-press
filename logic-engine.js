// Combinational networks. null denotes an undriven or unresolved signal.
export const gates=['AND','OR','NOT','NAND','NOR','XOR','XNOR']
export function logic(t,a,b){
 if(t==='LED')return a
 if(t==='NOT')return a==null?null:1-a
 if(t==='NAND'||t==='NOR')return logic('NOT',logic(t.slice(1),a,b))
 if(t==='AND'&&(a===0||b===0))return 0
 if(t==='OR'&&(a===1||b===1))return 1
 if(a==null||b==null)return null
 switch(t){
 case 'AND':return a&b
 case 'OR':return a|b
 case 'XOR':return a^b
 case 'XNOR':return 1-(a^b)
 default:throw Error('Unknown gate')
 }
}
export const arity=t=>t==='IN'?0:t==='NOT'||t==='LED'?1:2
export const rows=n=>Array.from({length:2**n},(_,i)=>[...i.toString(2).padStart(n,'0')].map(Number))
export function part(type,id,x,y,label='',pins=[],value=0){
 return {type,id,x,y,label,value,pins:Array.from({length:arity(type)},(_,i)=>pins[i]??null)}
}
export function simulate(nodes,inputs={}){
 const byId=new Map(nodes.map(n=>[n.id,n])),visiting=new Set(),values=new Map(),depth=new Map()
 function visit(id){
  if(id==null)return null
  if(values.has(id))return values.get(id)
  if(visiting.has(id))throw Error('Feedback loop. Use a different source for this combinational circuit.')
  const n=byId.get(id)
  if(!n)throw Error('Missing component')
  visiting.add(id)
  const pins=n.pins.map(visit)
  const out=n.type==='IN'?(inputs[n.label]??n.value):logic(n.type,...pins)
  depth.set(id,Math.max(0,...n.pins.map(p=>depth.get(p)||0))+(gates.includes(n.type)?1:0))
  visiting.delete(id);values.set(id,out);return out
 }
 nodes.forEach(n=>visit(n.id))
 return {values,depth}
}
export function wire(nodes,src,dst,pin){
 const to=nodes.find(n=>n.id===dst),from=nodes.find(n=>n.id===src)
 if(!from||!to||from.type==='LED'||pin<0||pin>=to.pins.length)throw Error('Choose an output and an input.')
 const old=to.pins[pin];to.pins[pin]=src
 try{simulate(nodes)}catch(e){to.pins[pin]=old;throw e}
}
export function grade(nodes,task){
 const g=nodes.filter(n=>gates.includes(n.type)),count=g.length
 if(task.only&&g.some(n=>n.type!==task.only))return {error:'Use only '+task.only+' gates.'}
 if(!count)return {error:'Place and connect a gate first.'}
 if(nodes.some(n=>n.pins.includes(null)))return {error:'Connect every input pin, or remove unused gates.'}
 for(const [i,bits] of rows(task.inputs.length).entries()){
  const {values}=simulate(nodes,Object.fromEntries(bits.map((v,j)=>[task.inputs[j],v])))
  for(const [j,name] of task.outputs.entries()){
   const out=nodes.find(n=>n.type==='LED'&&n.label===name)
   const expected=Number(task.answer[i][j])
   if(!out||values.get(out.id)!==expected)return {error:task.inputs.map((k,l)=>k+'='+bits[l]).join(', ')+' → '+name+' should be '+expected+'.'}
  }
 }
 const score=Math.min(100,Math.round(100*task.min/count))
 if(task.limit&&count>task.limit)return {error:'Correct outputs. Simplify to '+task.limit+' gates to finish.',score}
 return {count,score}
}
// Generate the channel topology used by the transistor renderer.
// Each network has series stages. Each stage contains parallel branches of series transistors.
export function cmos(t,a,b){
 const vars={A:a,B:b,'Ā':1-a,'B̅':1-b}
 const stages=[]
 function stage(p,n,label){
  const branches=(sets,isP)=>sets.map(names=>({names,on:names.every(k=>vars[k]===Number(!isP))}))
  const up=branches(p,true),down=branches(n,false)
  const out=Number(up.some(r=>r.on))
  if(out===Number(down.some(r=>r.on)))throw Error('Invalid supply path')
  vars[label]=out;stages.push({up,down,out,label})
 }
 const inv=(key,out)=>stage([[key]],[[key]],out)
 if(t==='NOT')inv('A','Y')
 else if(t.includes('X')){
  inv('A','Ā');inv('B','B̅')
  const same=[['A','B'],['Ā','B̅']],different=[['A','B̅'],['Ā','B']]
  stage(t==='XOR'?different:same,t==='XOR'?same:different,'Y')
 }else{
  const series=[['A','B']],parallel=[['A'],['B']],and=t.includes('AND'),invert=t==='OR'||t==='AND'
  stage(and?parallel:series,and?series:parallel,invert?'Z':'Y')
  if(invert)inv('Z','Y')
 }
 return {vars,stages}
}
