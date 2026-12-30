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
 const limit=Math.min(+days<=2?4:+days<=7?6:8,+hours<=2?3:+hours<=6?5:8)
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
     '<label>还有几天准备？<input name="days" type="number" min="1" max="3650" placeholder="天数" required></label>'+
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
 // CSS labels keep the article's text offsets stable for saved highlights.
 function expand(open){
   toggle.setAttribute('aria-expanded',open)
   toggle.setAttribute('aria-label',open?'收起答案':'显示答案')
   for(const el of nodes)el.hidden=!open
 }
 toggle.onclick=()=>expand(toggle.getAttribute('aria-expanded')!=='true')
 if(q.example)nodes[0].before(toggle)
 else prompt.append(toggle)
 expand(false)
}
function revealAnswer(dest){
 const parent=dest.closest('[data-answer][hidden]')
 if(parent)$('article [data-prompt="'+parent.dataset.answer+'"] .show-answer')?.click()
}
function pinLink(href){
 const [,name,n]=href.split('/')
 pinSection(books.find(b=>b.key===decodeURIComponent(name)),Number(n))
}

// Independent excerpts, not nested readers: no duplicate IDs, navigation or progress.
const sheets=new Map()
let topSheet=15
function pinSection(book,index){
 const section=book?.sections[index]
 if(!section)return study.notify('暂时找不到这一节')
 const key=book.key+':'+index
 if(sheets.has(key))return sheets.get(key).open()
 const title=section[1]
 const wrapper=document.createElement('div')
 wrapper.className='reference'
 wrapper.innerHTML='<button class="orb" aria-expanded="false">'+icon('book')+'</button>'+
 '<section hidden><div class="ref-bar"><strong></strong><button class="fold" aria-label="收起浮窗">−</button><button class="remove" aria-label="移除浮窗">×</button></div><div class="excerpt" tabindex="0"></div></section>'
 const orb=wrapper.querySelector('.orb'),panel=wrapper.querySelector('section')
 const bar=panel.firstChild,body=panel.lastChild
 orb.setAttribute('aria-label','对照阅读：'+title)
 bar.querySelector('strong').textContent=title
 panel.setAttribute('aria-label',title)
 document.body.append(wrapper)
 let x=sheets.size%2?20:innerWidth-62,y=innerHeight-110,pinned=false,timer,drag,moved=false
 const clamp=(v,max)=>Math.max(8,Math.min(max-8,v))
 for(let i=0;i<sheets.size;i++){
   if(![...sheets.values()].some(s=>Math.hypot(s.orb.getBoundingClientRect().left-x,s.orb.getBoundingClientRect().top-y)<46))break
   y-=52
   if(y<20){x-=52;y=innerHeight-90}
 }
 function position(){
   x=clamp(x,innerWidth-orb.offsetWidth)
   y=clamp(y,innerHeight-orb.offsetHeight)
   wrapper.style.left=x+'px';wrapper.style.top=y+'px'
   if(panel.hidden)return
   const w=panel.offsetWidth,h=panel.offsetHeight
   panel.style.left=clamp(x+orb.offsetWidth/2>innerWidth/2?x-w-6:x+orb.offsetWidth+6,innerWidth-w)+'px'
   panel.style.top=clamp(y-h*.4,innerHeight-h)+'px'
 }
 function raise(){wrapper.style.zIndex=++topSheet}
 function show(hold){
   clearTimeout(timer)
   pinned=hold
   raise()
   panel.hidden=false
   orb.setAttribute('aria-expanded','true')
   position()
 }
 function hide(){
   clearTimeout(timer)
   pinned=false
   panel.hidden=true
   orb.setAttribute('aria-expanded','false')
 }
 function leave(){
   clearTimeout(timer)
   if(!pinned&&!drag)timer=setTimeout(hide,260)
 }
 function close(){
   hide()
   window.removeEventListener('resize',position)
   sheets.delete(key)
   wrapper.remove()
 }
 sheets.set(key,{open:()=>show(true),orb})
 window.addEventListener('resize',position)
 position()
 wrapper.onpointerenter=e=>{
   clearTimeout(timer)
   if(e.pointerType==='mouse'&&!pinned&&!drag&&panel.hidden)timer=setTimeout(()=>show(false),140)
 }
 wrapper.onpointerleave=leave
 wrapper.onpointerdown=raise
 panel.onpointerdown=()=>{pinned=true;clearTimeout(timer)}
 orb.onclick=e=>{
   if(moved&&e.detail){moved=false;return}
   if(pinned)hide()
   else show(true)
 }
 wrapper.onkeydown=e=>{
   if(e.key==='Escape'){hide();orb.focus();e.stopPropagation()}
   if(e.target===orb&&e.key.startsWith('Arrow')){
     e.preventDefault()
     x+=({ArrowLeft:-24,ArrowRight:24}[e.key]||0)
     y+=({ArrowUp:-24,ArrowDown:24}[e.key]||0)
     position()
   }
 }
 panel.querySelector('.fold').onclick=()=>{hide();orb.focus()}
 panel.querySelector('.remove').onclick=close
 for(const handle of [orb,bar]){
   handle.onpointerdown=e=>{
     if(!e.isPrimary||e.button!==0||handle===bar&&e.target.closest('button'))return
     clearTimeout(timer)
     moved=false
     drag={sx:e.clientX,sy:e.clientY,x,y,left:panel.offsetLeft,top:panel.offsetTop}
     handle.setPointerCapture(e.pointerId)
   }
   handle.onpointermove=e=>{
     if(!drag||!handle.hasPointerCapture(e.pointerId))return
     const dx=e.clientX-drag.sx,dy=e.clientY-drag.sy
     if(!moved&&Math.hypot(dx,dy)<5)return
     moved=true;x=drag.x+dx;y=drag.y+dy
     position()
     if(handle===bar){
       panel.style.left=clamp(drag.left+dx,innerWidth-panel.offsetWidth)+'px'
       panel.style.top=clamp(drag.top+dy,innerHeight-panel.offsetHeight)+'px'
     }
   }
   handle.onlostpointercapture=()=>{drag=null;if(!wrapper.matches(':hover'))leave()}
 }
 async function fill(){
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
     const link=document.createElement('a')
     link.href=read(book)+'/'+index
     link.textContent='回到原文 ↗'
     link.onclick=hide
     body.append(link)
   }catch{
     body.innerHTML='本节未能载入。 <button>重新加载</button>'
     body.querySelector('button').onclick=fill
   }
 }
 fill()
 // The first click opens a movable reference; folding leaves its handle in place.
 show(true)
}
