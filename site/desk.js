// Priorities affect the ink map only. Reading history is independent.
const goals={
 '系统入门':'root tech llm prompt design eval',
 '准备面试':'interview eval tech design agent use',
 '解决项目问题':'design error eval harness biz memory',
 '了解行业':'use general create search growth research'
}
const roles={
 '暂不限定':'',
 'AI 产品经理':'design agent eval tech co',
 'Agent / 技术产品':'agent harness rag memory coding',
 '策略 / 数据产品':'ads eval growth train error',
 '企业产品':'enterprise org biz harness eval',
 '消费产品':'co mind design use growth',
 '增长 / 运营':'growth biz ads create shop'
}
const interests={
 '模型与 Prompt':'llm prompt multi tech','知识库 / RAG':'rag search tech','Agent 开发':'agent harness coding browser',
 '人机交互':'co design mind memory','评测与数据':'eval error sim train','需求与增长':'biz growth ads',
 '企业落地':'enterprise org biz','创作与电商':'create shop ads','行业应用':'use hardware edu game robot companion',
 '面试表达':'interview design eval'
}
let priorities=new Set()
function markPriority(btn,id){
 const chosen=priorities.has(id)
 btn.classList.toggle('priority',chosen)
 btn.setAttribute('aria-label',nodeById.get(id)[1]+(chosen?' · 学习重点':''))
}
function prioritiesFor({goal,role,topics,days,hours}){
 const scores=new Map()
 function add(list,weight){
   if(!list)return
   list.split(' ').forEach((id,i)=>scores.set(id,(scores.get(id)||0)+weight/(1+i*.6)))
 }
 add(goals[goal],6)
 add(roles[role],7)
 topics.forEach(t=>{
   add(interests[t],12)
   const first=interests[t]?.split(' ')[0]
   if(first)scores.set(first,scores.get(first)+20)
 })
 // Short deadlines narrow the shortlist; the budget is total, not daily.
 const limit=Math.min(!days?8:+days<=2?4:+days<=7?6:8,+hours<=2?3:+hours<=6?5:8)
 return new Set([...scores].sort((a,b)=>b[1]-a[1]).slice(0,limit).map(([id])=>id))
}
function setupPlan(){
 const invite=$('#plan-invite')
 let saved
 try{saved=JSON.parse(get('plan'))}catch{}
 if(saved&&Array.isArray(saved.topics))priorities=prioritiesFor(saved)
 else saved=null
 const dismiss=()=>{invite.hidden=true;save('plan-invited','1')}
 invite.hidden=!!(saved||get('plan-invited')||!['','#home'].includes(location.hash))
 $('#plan-later').onclick=dismiss
 window.addEventListener('hashchange',()=>{if(!invite.hidden)dismiss()})
 $('#plan-start').onclick=$('#plan').onclick=()=>{
   dismiss()
   const options=obj=>Object.keys(obj).map(x=>'<option>'+x+'</option>').join('')
   const guide=showGuide('学习计划','<form id="preferences">'+
     '<label>这次想做什么？<select name="goal">'+options(goals)+'</select></label>'+
     '<label>目标岗位<select name="role">'+options(roles)+'</select></label>'+
     '<label>准备天数（选填）<input name="days" type="number" min="1" max="3650" placeholder="无截止日期"></label>'+
     '<label>预计投入多少小时？<input name="hours" type="number" min="0.5" step="0.5" placeholder="总小时数" required></label>'+
     '<fieldset><legend>想重点看什么？<small>可选 3 项</small></legend>'+
     Object.keys(interests).map(x=>'<label><input type="checkbox" name="topics" value="'+x+'">'+x+'</label>').join('')+'</fieldset>'+
     '<p><i class="ring"></i> 红圈标记重点，设置仅存本机。</p>'+
     '<div>'+(saved?'<button type="button" id="plan-clear">清除计划</button>':'')+
     '<button type="submit" class="action">标出重点</button></div></form>')
   const form=guide.querySelector('#preferences')
   const inputs=[...form.querySelectorAll('[type=checkbox]')]
   const limit=()=>{
     const full=inputs.filter(x=>x.checked).length>=3
     inputs.forEach(x=>x.disabled=full&&!x.checked)
   }
   if(saved){
     for(const key of ['goal','role','days','hours'])form.elements[key].value=saved[key]
     inputs.forEach(x=>x.checked=saved.topics.includes(x.value))
     limit()
     $('#plan-clear').onclick=()=>commit(null)
   }
   function commit(profile){
     saved=profile
     priorities=profile?prioritiesFor(profile):new Set()
     save('plan',JSON.stringify(profile))
     applyMapMode()
     guide.close()
     study.notify(get('plan')!==JSON.stringify(profile)?'本次设置仅在当前页面有效':profile?'已用红圈标出 '+priorities.size+' 个重点':'已清除学习重点')
   }
   form.onchange=limit
   form.onsubmit=e=>{
     e.preventDefault()
     const values=new FormData(form)
     commit({...Object.fromEntries(values),topics:values.getAll('topics')})
   }
 }
}

// Keep answer text searchable and addressable without showing it before the question.
const studyClues=new Map([
 ['活动一结束，用户就走了，需求成立吗？','先分清谁回来过、谁有第二次办活动的机会，再看两份名单的交集。'],
 ['完成率提高，是否够付新增成本？','按同一批用户，比较多完成的任务节省了多少钱、全量升级多花了多少钱。'],
 ['怎样测出用户会在哪一步误操作？','在用户点击前停一下，请他预测点击后的结果，并指出判断依据。'],
 ['长任务做到一半，用户回来先看什么？','把酒店、车票和付款分开看：哪些已经确定，哪些还需要等，用户下一步能做什么？']
])
function briefAnswer(q){
 if(studyClues.has(q.title))return studyClues.get(q.title)
 const template=document.createElement('template')
 template.innerHTML=q.answer
 const lines=[...template.content.querySelectorAll('p,li')].map(el=>el.textContent.trim())
 const outline=lines.find(t=>/^答题思路[：:]/.test(t))?.slice(5).trim()
 if(outline&&outline.length<=105)return outline
 const steps=[...template.content.querySelectorAll('li strong:first-child')].map(el=>el.textContent.replace(/[：:]$/,'')).filter(t=>t.length<=14)
 if(steps.length>=3)return steps.slice(0,5).join(' · ')
 const lead=lines.find(t=>t.length>8&&!/^(追问|换个问法|答题思路)[：:]/.test(t))?.replace(/^(回答|参考答案|参考解法|答)[：:]\s*/,'')||''
 const text=lead.match(/^.{9,95}?[。！？][」”]?/)?.[0]
 if(text&&text.length<plain(q.answer).trim().length*.78&&
   !/\d[\d,.]*\s*(%|％|元|小时|分钟|倍)|[=＝]/.test(text)&&
   (text.match(/[「“]/g)||[]).length===(text.match(/[」”]/g)||[]).length)return text
 return (rubrics.find(([pattern])=>pattern.test(q.title))?.slice(1)||byTheme[q.theme])[0]
}
function answerSteps(toggle,q,show){
 // Keep the reader's text offsets unchanged for existing highlights.
 const hint=document.createElement('span')
 hint.className='brief-answer'
 hint.setAttribute('role','note')
 toggle.after(hint)
 let step=0
 function set(value){
   step=value
   if(step===1&&!hint.dataset.text){
     hint.dataset.text=briefAnswer(q)
     hint.setAttribute('aria-label',hint.dataset.text)
   }
   hint.hidden=step!==1
   toggle.setAttribute('aria-label',['查看提示','查看完整答案','收起答案'][step])
   toggle.setAttribute('aria-expanded',step!==0)
   show(step===2)
 }
 toggle.onclick=()=>set((step+1)%3)
 toggle.openAnswer=()=>set(2)
 set(0)
}
function answerToggle(root,prompt,q){
 const nodes=[...root.querySelectorAll('[data-answer="'+q.anchor+'"]')]
 if(!nodes.length&&q.example){
   const extra=document.createElement('div')
   extra.className='example-answer'
   extra.innerHTML=q.answer
   extra.dataset.answer=q.anchor
   prompt.append(extra)
   nodes.push(extra)
 }
 if(!nodes.length)return
 const toggle=document.createElement('button')
 toggle.type='button'
 toggle.className='show-answer'
 if(q.example)nodes[0].before(toggle)
 else prompt.append(toggle)
 answerSteps(toggle,q,open=>{for(const el of nodes)el.hidden=!open})
}
function revealAnswer(dest){
 const parent=dest.closest('[data-answer][hidden]')
 if(parent)$('article [data-prompt="'+parent.dataset.answer+'"] .show-answer')?.openAnswer()
}
function pinLink(href){
 const [,name,n]=href.split('/')
 pinSection(books.find(b=>b.key===decodeURIComponent(name)),Number(n))
}

// Independent excerpts, not nested readers: no duplicate IDs, navigation or progress.
const sheets=new Map()
const sheetRail=document.createElement('div')
sheetRail.className='sheet-rail'
$('header').after(sheetRail)
const compactDesk=matchMedia('(max-width:850px)')
const boundSheet=(v,max)=>Math.max(8,Math.min(max-8,v))
let lastSheet=0
// Restore references by public source or local note ID. Never persist rendered HTML.
let restoringDesk=false,deskTimer,splitRatio=.5,splitMode=false
const pairButton=document.createElement('button'),divider=document.createElement('div')
pairButton.id='pair-reading'
pairButton.hidden=divider.hidden=true
divider.id='split-handle'
divider.tabIndex=0
divider.setAttribute('role','separator')
divider.setAttribute('aria-label','调整两栏宽度')
divider.setAttribute('aria-orientation','vertical')
divider.setAttribute('aria-valuemin','30')
divider.setAttribute('aria-valuemax','70')
sheetRail.after(pairButton,divider)
function resizePair(ratio){
 splitRatio=Math.min(.7,Math.max(.3,ratio))
 document.body.style.setProperty('--split',100*splitRatio+'%')
 divider.setAttribute('aria-valuenow',Math.round(splitRatio*100))
 queueDesk()
}
divider.onpointerdown=e=>divider.setPointerCapture(e.pointerId)
divider.onpointermove=e=>{
 if(divider.hasPointerCapture(e.pointerId))resizePair(e.clientX/innerWidth)
}
divider.onkeydown=e=>{
 if(['ArrowLeft','ArrowRight','Home'].includes(e.key)){
   e.preventDefault()
   resizePair(e.key==='Home'?.5:splitRatio+(e.key==='ArrowLeft'?-.05:.05))
 }
}
divider.ondblclick=()=>resizePair(.5)
pairButton.onclick=()=>setPair(!splitMode)
function setPair(on){
 splitMode=on
 for(const el of $$('header,main,footer'))el.inert=on
 document.body.classList.toggle('paired',on)
 divider.hidden=!on
 pairButton.textContent=on?'退出并排':'并排阅读'
 pairButton.setAttribute('aria-pressed',on)
 if(on)resizePair(splitRatio)
 queueDesk()
}
document.addEventListener('keydown',e=>{
 if(splitMode&&e.key==='Escape'&&!$('dialog[open]')){
   e.stopImmediatePropagation()
   setPair(false)
   pairButton.focus({preventScroll:true})
 }
},true)
function queueDesk(){
 if(!deskReady||restoringDesk)return
 clearTimeout(deskTimer)
 deskTimer=setTimeout(storeDesk,180)
}
function storeDesk(){
 if(restoringDesk)return
 clearTimeout(deskTimer)
 const items=[...sheets.values()].map(({source,side,left,top,x,y,order,pinned,offset})=>
   ({source,side,left,top,x,y,order,pinned,offset}))
 const value=JSON.stringify({items,splitMode,splitRatio,book:active?.key||get('last')})
 if(get('desk')!==value)save('desk',value)
}
let deskReady=false
window.addEventListener('pagehide',()=>{if(deskReady)storeDesk()})
function restoreDesk(book){
 if(deskReady)return
 deskReady=true
 let saved
 try{saved=JSON.parse(get('desk'))}catch{return}
 if(!Array.isArray(saved?.items))return
 restoringDesk=true
 try{
   for(const item of saved.items){
     const src=item?.source,b=books.find(b=>b.key===src?.book)
     if(!b)continue
     if(src.kind==='note'&&!study.inks().some(n=>n.id===src.id&&n.book===b.key))continue
     if(src.kind==='quote'&&(typeof src.quote!=='string'||!src.quote.trim()))continue
     if(!['note','quote','section'].includes(src.kind))continue
     if(src.kind==='section'&&(!Number.isInteger(src.index)||b.sections[src.index]?.[1]!==src.title))continue
     pinSection(b,src.index,src,item)
   }
   layoutSheets()
   if(saved.splitMode&&!pairButton.hidden&&saved.book===book?.key){
     if(Number.isFinite(saved.splitRatio))splitRatio=saved.splitRatio
     setPair(true)
   }
 }finally{restoringDesk=false}
}
function pinNote(note){
 pinSection(books.find(b=>b.key===note.book),null,{kind:'note',book:note.book,id:note.id})
}
function syncNoteSheets(){
 const notes=study.inks()
 for(const s of sheets.values()){
   if(s.source.kind!=='note')continue
   if(notes.some(n=>n.id===s.source.id))s.refresh()
   else s.close()
 }
}
function pinQuote(book,quote,anchor){
 pinSection(book,null,{kind:'quote',book:book.key,quote,anchor})
}
function layoutSheets(){
 const reader=$('#reader'),reading=!reader.hidden,mobile=compactDesk.matches
 const all=[...sheets.values()]
 const pinned=all.filter(s=>s.pinned).sort((a,b)=>b.order-a.order)
 const slots=innerWidth<1120?1:2
 for(const s of pinned.splice(slots))s.fold()
 pairButton.hidden=pinned.length!==2
 if(pairButton.hidden||!splitMode)setPair(false)
 if(splitMode)return
 if(pinned.length===2&&pinned[0].side===pinned[1].side){
   const other=pinned[1]
   other.side=other.side==='left'?'right':'left'
   other.left=other.x=null
 }
 // Preserve the top paragraph when changing the line length (including late in a chapter).
 const article=reading&&$('article')
 const edge=$('header').offsetHeight+10
 const anchor=article&&article.getBoundingClientRect().top<edge&&
   [...article.children].find(el=>el.getBoundingClientRect().bottom>edge)
 const before=anchor&&anchor.getBoundingClientRect().top
 const margins={left:0,right:0},panels=[]
 for(const s of pinned){
   if(mobile)continue
   const w=s.panel.offsetWidth,h=s.panel.offsetHeight,side=s.side
   const max=innerWidth-w
   const dock=side==='left'?64:max-64
   let x=boundSheet(s.left??dock,max)
   const y=boundSheet(s.top??(s.y==null?90:s.y-h*.4),innerHeight-h)
   // In a three-column layout keep the central reading column usable.
   if(pinned.length===2&&(side==='left'?x:max-x)+w+20>innerWidth*.38)x=s.left=dock
   s.panel.dataset.side=side
   s.panel.style.left=x+'px';s.panel.style.top=y+'px'
   panels.push({x,y,w,h})
   const width=(side==='left'?x:max-x)+w+20
   if(width<=innerWidth-390)margins[side]=width
 }
 const occupied=[]
 const available=(x,y)=>occupied.every(p=>Math.hypot(p.x-x,p.y-y)>=50)&&
   panels.every(p=>x+42<=p.x||x>=p.x+p.w||y+42<=p.y||y>=p.y+p.h)
 for(const s of all){
   if(mobile)continue
   const home=s.side==='right'?innerWidth-52:10
   let x=reading?s.x??home:home,y=reading?s.y??innerHeight-110:innerHeight-110
   x=boundSheet(x,innerWidth-42);y=boundSheet(y,innerHeight-42)
   // Try the requested spot first, then the nearest free slot on the same edge.
   if(!available(x,y)){
     const positions=[y]
     for(let top=innerHeight-58;top>72;top-=52)positions.push(top)
     positions.sort((a,b)=>Math.abs(y-a)-Math.abs(y-b))
     for(const side of [home,innerWidth-home-42]){
       const free=positions.find(t=>available(side,t))
       if(free!==undefined){x=side;y=free;break}
     }
   }
   occupied.push({x,y})
   s.orb.style.left=x+'px';s.orb.style.top=y+'px'
 }
 const comparing=reading&&!!(margins.left||margins.right)
 const toc=$('#reader aside details')
 if(comparing!==reader.classList.contains('comparing')&&toc){
   if(comparing){toc.dataset.wasOpen=toc.open;toc.open=false}
   else toc.open=!mobile&&toc.dataset.wasOpen!=='false'
 }
 reader.classList.toggle('comparing',comparing)
 for(const side of ['left','right'])reader.style.setProperty('--ref-'+side,(margins[side]||22)+'px')
 if(anchor)window.scrollBy(0,anchor.getBoundingClientRect().top-before)
}
window.addEventListener('resize',()=>{
 if(!sheets.size)return
 for(const s of sheets.values())if(!s.pinned)s.fold()
 layoutSheets()
})
function pinSection(book,index,source,restore){
 if(!book)return
 if(!deskReady)restoreDesk()
 if(!source){
   const section=book.sections[index]
   if(!section)return study.notify('暂时找不到这一节')
   source={kind:'section',book:book.key,index,title:section[1]}
 }
 const custom=source.kind!=='section'
 const key=JSON.stringify(source)
 if(sheets.has(key))return sheets.get(key).open()
 const badge=source.kind==='note'?'笔记':'摘录'
 const title=custom?badge+' · '+book.title:source.title
 const wrapper=document.createElement('div')
 wrapper.className='reference'
 wrapper.innerHTML='<button class="orb" aria-expanded="false"></button>'+
 '<section hidden><div class="ref-bar"><svg aria-label="已固定" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M7 3h10m-8 0v7l-4 5h14l-4-5V3m-3 12v7"/></svg><strong></strong><button class="fold" aria-label="收起浮窗">−</button><button class="remove" aria-label="移除浮窗">×</button></div><div class="excerpt" tabindex="0"></div></section>'
 const orb=wrapper.querySelector('.orb'),panel=wrapper.querySelector('section')
 const bar=panel.firstChild,body=panel.lastChild
 const topic=atlasNodes.find(n=>n[5]===book.key)?.[1]
 const number=title.match(/^\d+\.\d+/)?.[0]
 const short=(topic||title).replace(/^(AI |第.{1,4}章|[\d.、]+)\s*/,'').slice(0,2)
 orb.textContent=topic?short:number||short||String(index+1)
 if(topic)orb.dataset.index=number||String(index+1)
 if(custom){
   orb.textContent=badge
   let i=1
   while([...sheets.values()].some(s=>s.orb.textContent===badge&&s.orb.dataset.index===String(i)))i++
   orb.dataset.index=i
 }
 const label=topic?topic+' · '+title:title
 orb.title=bar.querySelector('strong').title=label
 orb.setAttribute('aria-label','对照阅读：'+label)
 bar.querySelector('strong').textContent=title
 panel.setAttribute('aria-label',title)
 sheetRail.append(wrapper)
 const other=[...sheets.values()].find(s=>s.pinned)||[...sheets.values()].at(-1)
 const s={orb,panel,source,pinned:false,side:other?.side==='right'?'left':'right',open:()=>show(true),fold,close,refresh:fill,offset:0}
 if(restore){
   for(const prop of ['left','top','x','y','order','offset'])if(Number.isFinite(restore[prop]))s[prop]=restore[prop]
   if(['left','right'].includes(restore.side))s.side=restore.side
   lastSheet=Math.max(lastSheet,s.order||0)
 }
 sheets.set(key,s)
 body.onscroll=()=>{if(!panel.hidden){s.offset=body.scrollTop;queueDesk()}}
 let timer,drag,moved=false
 function raise(){
   s.order=++lastSheet
   for(const ref of sheets.values())ref.panel.classList.toggle('foremost',ref===s)
 }
 function show(hold){
   clearTimeout(timer)
   if(!restoringDesk)raise()
   panel.hidden=false
   orb.setAttribute('aria-expanded','true')
   if(hold){
     s.pinned=true
     panel.classList.add('pinned')
     if(!restoringDesk)layoutSheets()
   }else{
     const {top}=orb.getBoundingClientRect(),w=panel.offsetWidth,h=panel.offsetHeight
     const neighbor=[...sheets.values()].find(other=>other.pinned)
     const side=neighbor?(neighbor.side==='right'?'left':'right'):s.side
     const dock=side==='right'?innerWidth-w-64:64
     panel.style.left=boundSheet(side===s.side?s.left??dock:dock,innerWidth-w)+'px'
     panel.style.top=boundSheet(s.top??top-h*.4,innerHeight-h)+'px'
   }
   restoreScroll()
 }
 function fold(){
   clearTimeout(timer)
   s.pinned=false
   panel.classList.remove('pinned')
   panel.hidden=true
   orb.setAttribute('aria-expanded','false')
 }
 function hide(){
   const change=s.pinned
   fold()
   if(change)layoutSheets()
 }
 function leave(){
   clearTimeout(timer)
   if(!s.pinned&&!drag)timer=setTimeout(hide,260)
 }
 function close(){
   fold()
   sheets.delete(key)
   wrapper.remove()
   layoutSheets()
 }
 wrapper.onpointerenter=e=>{
   clearTimeout(timer)
   if(e.pointerType==='mouse'&&!compactDesk.matches&&!drag&&panel.hidden)timer=setTimeout(()=>show(false),140)
 }
 wrapper.onpointerleave=leave
 panel.onpointerdown=e=>{
   if(e.target.closest('button'))return
   if(s.pinned)raise()
   else if(!bar.contains(e.target))show(true)
 }
 orb.onclick=e=>{
   if(moved&&e.detail){moved=false;return}
   if(s.pinned)hide()
   else show(true)
 }
 wrapper.onkeydown=e=>{
   if(e.key==='Escape'){hide();orb.focus({preventScroll:true});e.stopPropagation()}
   if(e.target===orb&&e.key.startsWith('Arrow')&&!compactDesk.matches){
     e.preventDefault()
     s.x=boundSheet(orb.offsetLeft+({ArrowLeft:-24,ArrowRight:24}[e.key]||0),innerWidth-42)
     s.y=boundSheet(orb.offsetTop+({ArrowUp:-24,ArrowDown:24}[e.key]||0),innerHeight-42)
     layoutSheets()
   }
 }
 panel.querySelector('.fold').onclick=()=>{hide();orb.focus({preventScroll:true})}
 panel.querySelector('.remove').onclick=close
 for(const handle of [orb,bar]){
   handle.onpointerdown=e=>{
     if(splitMode||compactDesk.matches||!e.isPrimary||e.button!==0||e.target.closest('.ref-bar button'))return
     clearTimeout(timer)
     moved=false
     const target=handle===bar?panel:orb
     drag={sx:e.clientX,sy:e.clientY,left:target.offsetLeft,top:target.offsetTop,target}
     handle.setPointerCapture(e.pointerId)
   }
   handle.onpointermove=e=>{
     if(!drag||!handle.hasPointerCapture(e.pointerId))return
     const dx=e.clientX-drag.sx,dy=e.clientY-drag.sy
     if(!moved&&Math.hypot(dx,dy)<5)return
     moved=true
     if(handle===orb&&!s.pinned)fold()
     const el=drag.target
     el.style.left=boundSheet(drag.left+dx,innerWidth-el.offsetWidth)+'px'
     el.style.top=boundSheet(drag.top+dy,innerHeight-el.offsetHeight)+'px'
   }
   handle.onlostpointercapture=()=>{
     if(!drag)return
     const el=drag.target
     drag=null
     if(moved){
       const max=innerWidth-el.offsetWidth
       const left=el.offsetLeft<24?8:el.offsetLeft>max-24?max-8:el.offsetLeft
       s.side=left>max/2?'right':'left'
       if(handle===bar){
         s.left=left;s.top=el.offsetTop
         s.x=null;s.y=s.top+el.offsetHeight*.4
         show(true)
       }else{
         s.x=left;s.y=el.offsetTop
         s.left=null;s.top=null
         layoutSheets()
       }
     }else if(handle===bar&&!s.pinned)show(true)
     if(!wrapper.matches(':hover'))leave()
   }
 }
 let ready=false
 function restoreScroll(){
   if(ready&&!panel.hidden)body.scrollTop=s.offset
 }
 function addOrigin(anchor){
   const link=document.createElement('a')
   link.href=read(book)+(anchor==null?'':'/'+encodeURIComponent(anchor))
   link.textContent='回到原文 ↗'
   link.onclick=()=>{hide();if(location.hash===link.hash)route()}
   body.append(link)
 }
 async function fill(){
   if(custom){
     const note=source.kind==='note'?study.inks().find(n=>n.id===source.id):null
     const quote=note?.quote||source.quote
     body.replaceChildren()
     if(note?.text){
       const text=document.createElement('p')
       text.textContent=note.text
       body.append(text)
     }
     const block=document.createElement('blockquote')
     block.textContent=quote
     body.append(block)
     body.classList.add('clipping')
     orb.title=title+' · '+(note?.text||quote).slice(0,40)
     orb.setAttribute('aria-label','对照阅读：'+orb.title)
     if(note){
       const edit=document.createElement('button')
       edit.textContent='编辑笔记'
       edit.onclick=()=>study.edit(note)
       body.append(edit)
     }
     addOrigin(note?.id||source.anchor)
     ready=true;restoreScroll()
     return
   }
   body.textContent='正在载入…'
   try{
     const res=await fetch('text/'+encodeURIComponent(book.key)+'.html')
     if(!res.ok)throw Error()
     const tpl=document.createElement('template')
     tpl.innerHTML=await res.text()
     const head=tpl.content.querySelector('#s'+index)
     if(!head)throw Error()
     const end=head.matches('h1')?'h1':'h1,h2'
     const group=document.createElement('div')
     for(let el=head.nextElementSibling;el&&!el.matches(end);el=head.nextElementSibling)group.append(el)
     if(!group.children.length)group.append(head)
     for(const a of group.querySelectorAll('a')){
       a.target='_blank';a.rel='noopener noreferrer'
     }
     for(const prompt of group.querySelectorAll('[data-prompt]')){
       const q=data.cases.find(q=>q.book===book.key&&q.anchor===prompt.dataset.prompt)
       if(q)answerToggle(group,prompt,q)
     }
     for(const el of group.querySelectorAll('[id]'))el.removeAttribute('id')
     body.replaceChildren(...group.childNodes)
     addOrigin(index)
     ready=true
     restoreScroll()
     for(const img of body.querySelectorAll('img'))img.addEventListener('load',restoreScroll,{once:true})
   }catch{
     body.innerHTML='本节未能载入。 <button>重新加载</button>'
     body.querySelector('button').onclick=fill
   }
 }
 fill()
 // The first click opens a movable reference; folding leaves its handle in place.
 if(!restore||restore.pinned)show(true)
}
