const paths={
 pin:'<rect x="3" y="4" width="14" height="12" rx="2"/><rect x="9" y="10" width="12" height="10" rx="2" fill="var(--panel)"/>',
 search:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>',
 book:'<path d="M12 6Q8 3 2 5v15q6-2 10 1 4-3 10-1V5q-6-2-10 1v15"/>',
 file:'<path d="M5 2h9l5 5v15H5zM14 2v6h5M9 13h6M9 17h6"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1"/>',
 moon:'<path d="M20 15A9 9 0 019 4a9 9 0 1011 11Z"/>',
 grid:'<path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z"/>',
 list:'<path d="M3 5h2m4 0h12M3 12h2m4 0h12M3 19h2m4 0h12"/>',
 download:'<path d="M4 15v5h16v-5M12 3v12m-5-5 5 5 5-5"/>'
}
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+paths[k]+'</svg>'
for(const el of $$('[data-icon]'))el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon))
const save=(k,v)=>{try{localStorage.setItem('pm:'+k,v)}catch{}}
const get=k=>{try{return localStorage.getItem('pm:'+k)}catch{}}
const safe=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const read=b=>'#read/'+encodeURIComponent(b.key)
let light=get('theme')!=='dark', data, books, study, tab='course', filter='全部', mode=get('view')||'grid', active, request
function draw(){
 if($('#home').hidden)return
 if(mode==='grid')for(const canvas of $$('.cover canvas'))paint(canvas,+canvas.dataset.kind,light)
}
function theme(){
 document.documentElement.classList.toggle('light',light)
 $('#theme').innerHTML=icon(light?'moon':'sun')
 draw()
}
theme()
$('#theme').onclick=()=>{light=!light;save('theme',light?'light':'dark');theme()}
let resize
window.addEventListener('resize',()=>{clearTimeout(resize);resize=setTimeout(draw,100)})
const desc=[
 '从对话框到 Agent，看懂四类产品形态与背后的用户需求。',
 '拆开大模型、Prompt、RAG 和多模态，理解产品背后的技术选择。',
 '从意图识别到多智能体协作，看一个任务如何被执行。',
 '给不确定的模型输出设计交互、预期和失败后的退路。',
 '从一条错误记录出发，搭建评估指标、测试集和反馈闭环。',
 '长期使用中，什么值得记住？用户怎样修改和忘记？',
 '对比编程、语音和搜索产品，练习拆解真实业务场景。',
 '讲清项目里最重要的一次判断、取舍和验证。',
 '按产品体验、实践、趋势、方法和商业判断分类练习。'
]
const tones=['#9883ff','#39c9ff','#ff8e63','#5cead8','#e878ff','#80aaff','#ff7e95','#bc8eff','#75efc0']
const mainNodes=['root','root','tech','agent','design','eval','memory','use','interview','interview']
const themes=atlasNodes.filter(([id,,,,group])=>id===group&&id!=='root')
const nodeById=new Map(atlasNodes.map(n=>[n[0],n]))
function indexBank(){
 const sourceNode=new Map(atlasNodes.map(([id,,,,,key])=>[key,id]))
 const specific={'2.2':'llm','2.3':'prompt','2.4':'rag','2.5':'multi','3.4':'harness','4.6':'growth','7.3':'coding','7.7':'ads'}
 for(const [index,q] of data.cases.entries()){
   const b=books.find(b=>b.key===q.book)
   const chapter=+b.key.slice(0,2)
   const code=b.sections[+q.section?.slice(1)]?.[1].split(' ')[0]
   q.index=index
   q.node=sourceNode.get(b.key)||specific[code]||mainNodes[chapter]
   if(chapter===2&&/多模态|视频质量|图像/.test(q.title))q.node='multi'
   const group=nodeById.get(q.node)[4]
   q.theme=group==='root'||q.node==='interview'?'design':group
   if(chapter===8)q.theme='use'
   if(chapter===9){
     q.theme=code==='9.5'?'biz':code==='9.2'?'use':'design'
     if(/评估|指标|测试|评分|验证|回归/.test(q.title))q.theme='eval'
     else if(/Agent|Skill|工作流/.test(q.title))q.theme='agent'
     else if(/广告|市场规模|定价|出海|竞争优势/.test(q.title))q.theme='biz'
     else if(/模型|算法/.test(q.title))q.theme='tech'
   }
   q.source=q.anchor?(b.group==='主课'?b.title.split(' ')[0]+' · '+(code||'随堂练习'):b.title):'专题查阅与练习'
 }
}
function forNode(id){
 const exact=data.cases.filter(q=>q.node===id)
 const group=nodeById.get(id)[4]
 if(id==='root')return data.cases
 if(id!==group&&exact.length)return exact
 return data.cases.filter(q=>q.theme===group)
}
function renderPractice(){
 const id=location.hash.split('/')[2]
 const bookScope=location.hash.startsWith('#practice/book/')&&books.find(b=>encodeURIComponent(b.key)===id)
 const concept=location.hash.startsWith('#practice/concept/')&&lexicon.find(t=>encodeURIComponent(t[0])===id)
 const nodeScope=location.hash.startsWith('#practice/node/')&&nodeById.get(id)
 const selectedTheme=nodeScope?(id==='root'?'全部':id):filter
 let pool=data.cases.filter(q=>filter==='全部'||q.theme===filter)
 if(bookScope)pool=data.cases.filter(q=>q.book===bookScope.key)
 if(nodeScope)pool=forNode(id)
 if(concept)pool=conceptCases(concept)
 const shown=study.filterQuestions(pool)
 $('.bar h1').textContent=bookScope?bookScope.title+' · 自测':nodeScope?nodeScope[1]+' · 自测':'自测练习'
 $('#filters').innerHTML='<button aria-pressed="'+(selectedTheme==='全部')+'" data-theme="全部">全部</button>'+
  themes.map(([key,title])=>'<button aria-pressed="'+(selectedTheme===key)+'" data-theme="'+key+'">'+title+'</button>').join('')+
  '<span class="total">'+shown.length+' 题</span>'
 if(concept){
   $('.bar h1').textContent=concept[0]+' · 相关自测'
   $('#filters').innerHTML='<button id="back-concept">查看释义</button><button data-theme="全部">全部练习</button><span class="total">'+shown.length+' 题</span>'
   $('#back-concept').onclick=()=>conceptDetail(concept[0])
 }else if(bookScope||nodeScope){
   const origin=bookScope?read(bookScope):'#home/'+id
   $('#filters').innerHTML='<a href="'+origin+'">'+(bookScope?'回到原文':'回到图谱')+'</a><button data-theme="全部">全部练习</button><span class="total">'+shown.length+' 题</span>'
 }
 const label=q=>[bookScope||nodeScope&&q.node===id?'':nodeById.get(selectedTheme==='全部'?q.theme:q.node)[1],q.level,q.kind].filter(Boolean).join(' · ')
 $('#items').innerHTML=shown.map(q=>'<details class="case" id="q'+q.index+'"><summary><small>'+safe(label(q))+'</small><h2>'+safe(q.title)+'</h2></summary></details>').join('')
 for(const el of $$('#items .case')){
   el.addEventListener('toggle',()=>{
     if(!el.open||el.children.length>1)return
     const q=data.cases[+el.id.slice(1)]
     const addr='#read/'+encodeURIComponent(q.book)+'/'
     el.insertAdjacentHTML('beforeend','<div class="solution">'+q.problem+
       '<button class="show-answer"></button><div class="full-answer" hidden>'+q.answer+'</div>'+
       (q.anchor?'<a class="origin-link" href="'+addr+q.anchor+'">查看原题 · '+safe(q.source)+'</a>':'')+
       (q.example&&q.section?'<a class="origin-link" href="'+addr+q.section.slice(1)+'">回看本节</a>':'')+'</div>')
     study.answer(el,q)
     answerSteps(el.querySelector('.show-answer'),q,open=>{el.querySelector('.full-answer').hidden=!open})
     if(shown.length>1){
       const next=document.createElement('button')
       next.textContent='再来一题'
       next.className='another'
       el.querySelector('.solution').append(next)
     }
   })
   study.indicate(el,data.cases[+el.id.slice(1)])
 }
 study.practiceBar(pool)
}
function renderTopics(){
 const list=$('#topic-index')
 list.innerHTML=themes.map(([key,title])=>{
   const rows=atlasNodes.filter(([,,,,group,book])=>group===key&&data.topics.some(b=>b.key===book))
   return '<section><h3>'+title+'</h3>'+rows.map(([id,,,,,book])=>{
     const b=data.topics.find(t=>t.key===book)
     return '<a href="'+read(b)+'" style="--dot:'+atlasGroups[key]+'">'+studyIcon(id)+safe(b.title)+'</a>'
   }).join('')+'</section>'
 }).join('')
}

function update(){
 $('#items').onclick=null
 const practice=tab==='practice',course=tab==='course'
 $('.bar h1').textContent=$('nav [aria-current]').textContent
 $('#start').hidden=!course
 $('.mode').hidden=!course
 $('#exam-controls').hidden=!practice
 for(const el of $$('.mode button'))el.setAttribute('aria-pressed',el.dataset.icon===mode)
 $('#filters').innerHTML=''
 $('#items').className=practice?'practice':course?mode:'notes'
 if(tab==='notes')study.notebook()
 else if(practice){renderPractice()}else{
   const items=data.chapters.slice(1)
   $('#items').innerHTML=items.map((b,i)=>{

    const cover=manuscript?'<div class="cover drawing" style="--dot:'+atlasGroups[nodeById.get(mainNodes[i+1])[4]]+'">'+studyIcon(i===8?'prompt':mainNodes[i+1])+'<b>第'+('一二三四五六七八九'[i])+'章</b></div>':'<div class="cover" style="--tone:'+tones[i]+'"><b>CH. 0'+(i+1)+'</b><canvas aria-hidden="true" data-kind="'+(i+1)+'"></canvas></div>'
    return '<a class="card" href="'+read(b)+'">'+cover+'<div class="blurb">' +'<h2>'+safe(b.title.replace(/^第.章 /,'').split('：')[0])+'</h2><p>'+safe(b.intro||desc[i])+'</p></div></a>'
   }).join('')+'<a class="preface" href="'+read(data.chapters[0])+'">课前导读 · 写在前面</a>'
 }
 if(course)study.markLinks($('#items'))
 const last=books.find(b=>b.key===get('last'))
 if(last){
  $('#start').href=read(last)
  $('#start span').textContent='继续阅读'
  $('#start').title=last.title
 }
 draw()
}
$('#filters').onclick=e=>{
 const key=e.target.dataset.theme
 if(!key)return
 location.hash=key==='全部'?'practice':'practice/theme/'+key
}
for(const link of $$('nav a,.brand,footer a'))link.addEventListener('click',()=>{
 if(link.hash===location.hash)route()
})
for(const el of $$('.mode button'))el.onclick=()=>{mode=el.dataset.icon;save('view',mode);update()}
function failed(el){
 el.innerHTML='<p>内容加载失败，请检查网络后重试。 <button class="retry">重新加载</button></p>'
 el.querySelector('button').onclick=()=>location.reload()
}
const progress=$('#progress')
function track(){
 if(!active)return
 const p=Math.max(0,Math.min(1,scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)))
 progress.style.width=p*100+'%'
 const children=$('article').children
 const blocks=Array.from(children).filter(el=>!el.hidden)
 const baseline=$('header').offsetHeight+32
 let lo=0,hi=blocks.length
 while(hi-lo>1){
  const mid=(lo+hi)>>1
  if(blocks[mid].getBoundingClientRect().top<=baseline)lo=mid
  else hi=mid
 }
 const section=blocks[lo].dataset.section
 if(/^s\d+$/.test(section||''))study.visit(active,+section.slice(1))
 save('bookmark:'+active.key,JSON.stringify({i:Array.prototype.indexOf.call(children,blocks[lo]),section,offset:100-blocks[lo].getBoundingClientRect().top,hash:location.hash}))
}
window.addEventListener('scroll',track,{passive:true})
async function route(reload=false){
 if(splitMode)setPair(false)
 if(room.open)room.close()
 study.leave()
 leaveReader()
 const hash=location.hash.slice(1).split('/')
 const reader=$('#reader')
 if(topicsModal.open&&hash[0]!=='topics')topicsModal.close()
 active=null;progress.style.width=0
 request?.abort()
 request=new AbortController()
 let key
 try{key=decodeURIComponent(hash[1])}catch{key=''}
 const b=hash[0]==='read'&&books.find(x=>x.key===key)
 $('#home').hidden=!!b;reader.hidden=!b
 if(b)restoreDesk(b)
 if(!b)for(const sheet of sheets.values())sheet.fold()
 layoutSheets()
 document.title=(b?b.title+' · ':'')+'AI 产品大师课'
 if(!b){
   const next=['course','practice','notes'].includes(hash[0])?hash[0]:'home'
   const onMap=next==='home'
   $('#library').hidden=onMap
   $('#map').hidden=!onMap
   $('footer').hidden=onMap
   for(const el of $$('nav a')){
     if(el.hash==='#'+next)el.setAttribute('aria-current','page')
     else el.removeAttribute('aria-current')
   }
   window.scrollTo(0,0)
   if(onMap){
     if(hash[0]==='home'&&!hash[1])save('journey','-1')
     showMap(hash[0]==='home'?hash[1]:null)
     applyMapMode()
     if(hash[0]==='focus')cameraTarget(hash[1])
     if(hash[0]==='topics'&&!topicsModal.open)topicsModal.showModal()
     return
   }
   filter=hash[1]==='theme'&&themes.some(t=>t[0]===hash[2])?hash[2]:'全部'
   if(next!=='practice'||['book','node','concept','due'].includes(hash[1])||/^\d+$/.test(hash[1]))study.resetFilter()
   tab=next;update()
   if(hash[0]==='practice'&&hash[1]==='due'){
     const due=data.cases.filter(q=>study.matches(q,'due'))
     if(due.length)session(due,true)
   }
   if(hash[0]==='practice'&&/^\d+$/.test(hash[1])){
    const el=document.getElementById('q'+hash[1])
    if(el){
     if(hash[2]==='answer')el.addEventListener('toggle',()=>el.querySelector('.show-answer').openAnswer(),{once:true})
     el.open=true;el.scrollIntoView();return
    }
   }
   return
 }
 window.scrollTo(0,0)
 const isMain=b.group==='主课'
 const fromMap=atlasNodes.find(n=>n[5]===b.key)?.[0]||mainNodes[+b.key.slice(0,2)]
 const back='home/'+(nodeById.has(hash[3])?hash[3]:fromMap)
 $('footer').hidden=false
 for(const el of $$('nav a'))el.removeAttribute('aria-current')
 const next=isMain?data.chapters[data.chapters.indexOf(b)+1]:null
 reader.innerHTML='<div class="reader-head"><a href="#'+back+'">'+icon('grid')+safe(nodeById.get(back.split('/')[1])?.[1]||'全景')+' · 节点</a><a href="'+b.pdf+'" target="_blank">'+icon('file')+'PDF</a></div><div class="reading"><aside><details open><summary>本篇目录</summary><div></div></details></aside><article>正在加载…</article></div>'
 try{
  const resSignal=request.signal
  const res=await fetch('text/'+encodeURIComponent(b.key)+'.html',{signal:request.signal})
  if(!res.ok)throw Error()
  const body=await res.text()
  if(request.signal!==resSignal)return
  $('article').innerHTML='<h1>'+safe(b.title)+'</h1>'+body+(next?'<a class="next" href="'+read(next)+'">下一章 · '+safe(next.title)+'</a>':'')
  const toc=$('aside details')
  toc.open=innerWidth>850&&!reader.classList.contains('comparing')
  $('aside div').innerHTML=b.sections.map(([level,t],i)=>'<button class="'+level+'" data-s="'+i+'">'+safe(t)+'</button>').join('')
  const jump=i=>{
    if(innerWidth<=850||reader.classList.contains('comparing'))toc.open=false
    const dest=document.getElementById(/^\d+$/.test(i)?'s'+i:i)
    if(dest&&$('article').contains(dest)){
      revealAnswer(dest)
      dest.scrollIntoView()
      if(String(i).startsWith('p-'))dest.classList.add('located')
    }
  }
  toc.onclick=e=>{if(e.target.dataset.s)jump(e.target.dataset.s)}
  let saved
  try{saved=JSON.parse(get('bookmark:'+b.key)||'null')}catch{saved=null}
  study.reader(b)
  enhanceReader(b)
  const block=saved&&$('article').children[saved.i]
  if(block&&(!hash[2]||(reload===true&&saved.hash===location.hash))){
    revealAnswer(block)
    window.scrollBy(0,block.getBoundingClientRect().top-100+saved.offset)
  }
  else if(hash[2]?.startsWith('ink-'))study.locate(hash[2])
  else if(hash[2])jump(hash[2])
  active=b;save('last',b.key);track()
 }catch(e){if(e.name!=='AbortError')failed($('article'))}
}
const dialog=$('dialog'),input=$('input'),topicsModal=$('#topics-modal')
$('#all-topics').onclick=()=>{if(data)location.hash='topics'}
topicsModal.onclose=()=>{if(location.hash==='#topics')location.hash='#home'}
topicsModal.onclick=e=>{if(e.target===topicsModal)topicsModal.close()}
let downloads=false
function search(){
 const term=input.value.trim().toLowerCase()
 const hits=[]
 if(downloads){
  $('#results').innerHTML=[data.chapters[0],...data.topics].filter(b=>b.pdf.toLowerCase().includes(term)||b.title.toLowerCase().includes(term)).map(b=>'<a href="'+b.pdf+'" download><small>PDF</small>'+safe(b.pdf.slice(0,-4))+'</a>').join('')||'<p>没有匹配的 PDF。</p>'
  dialog.scrollTop=0
  return
 }
 if(term)for(const [id,name] of atlasNodes){
   if(name.toLowerCase().includes(term))hits.push(['知识图谱',name,'#focus/'+id])
   for(const [leaf] of leafNotes[id]){
     if(leaf.toLowerCase().includes(term))hits.push(['图谱 · '+name,leaf,'#focus/'+id+'/'+encodeURIComponent(leaf)])
   }
 }
 for(const b of books){
  if(b.title.toLowerCase().includes(term))hits.push([b.group,b.title,read(b)])
 }
 for(const [i,q] of data.cases.entries())if(q.title.toLowerCase().includes(term))hits.push(['练习',q.title,'#practice/'+i])
 if(term)for(const b of books)b.sections.forEach(([,s],i)=>{
  if(s.toLowerCase().includes(term))hits.push([b.title,s,read(b)+'/'+i])
 })
 fullResults(term,hits)
}
function openDialog(files){
 if(!data)return
 $('#concepts').hidden=files
 downloads=files
 input.placeholder=files?'选择要下载的 PDF':'搜索课程与练习'
 dialog.setAttribute('aria-label',input.placeholder)
 input.value='';search();dialog.showModal();input.focus()
}
const dictionary=document.createElement('button')
dictionary.type='button';dictionary.id='concepts';dictionary.textContent='概念索引'
dictionary.onclick=conceptIndex
dialog.querySelector('button').before(dictionary)
$('#search').onclick=()=>openDialog(false)
$('#downloads').onclick=()=>openDialog(true)
input.oninput=search
input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();$('#results a')?.click()}}
$('#results').onclick=e=>{
 const link=e.target.closest('a')
 if(link){dialog.close();if(!downloads&&link.hash===location.hash)route()}
}
dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
window.addEventListener('keydown',e=>{
 if(!$('dialog[open]')&&(e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();$('#search').click()}
})
if(!navigator.platform.includes('Mac'))$('kbd').textContent='Ctrl K'
history.scrollRestoration='manual'
fetch('library.json').then(r=>r.json()).then(async d=>{
 data=d;books=[...data.chapters,...data.topics]
 indexBank();renderTopics()
 study=await createStudy()
 setupPlan()
 if(location.hash==='#notes')restoreDesk()
 window.addEventListener('hashchange',route)
 return route(performance.getEntriesByType('navigation')[0]?.type==='reload')
}).catch(err=>{console.error(err);failed($('#home'))})
