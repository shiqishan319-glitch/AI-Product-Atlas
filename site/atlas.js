const $=q=>document.querySelector(q)
const $$=q=>[...document.querySelectorAll(q)]
const journeys=[
 ['AI 产品经理入门','从产品形态到验证效果',['root','tech','design','eval']],
 ['Agent 专项突破','从任务拆解到执行环境',['agent','harness','memory','browser']],
 ['AI 产品面试冲刺','先复习概念，再练案例和表达',['tech','use','interview','questions']],
 ['AI 产品实战','发现需求，做原型，复盘和增长',['biz','co','error','growth']],
 ['AI 技术前沿','从多模态到生成式世界和用户模拟',['multi','research','game','sim']]
]
function nodeBook(id){
 if(id==='questions')return data.chapters[9]
 const key=nodeById.get(id)[5]
 return books.find(b=>b.key===key||b.key.startsWith(key+'-'))
}
function nodeLink(id){
 const b=nodeBook(id)
 return read(b)+(id==='multi'?'/4':'')
}
function showGuide(title,content){
 const el=$('#guide')
 el.innerHTML='<form method="dialog"><h2>'+safe(title)+'</h2><button>关闭</button></form><section>'+content+'</section>'
 if(!el.open)el.showModal()
 el.scrollTop=0
 el.onclick=e=>{if(e.target===el||e.target.closest('a'))el.close()}
 return el
}
function pathsMenu(){
 const el=showGuide('学习路径',journeys.map(([title,hint,steps],i)=>
   '<button class="journey" data-route="'+i+'">'+studyIcon(steps[0])+'<span>'+title+'<small>'+hint+'</small></span><small>'+
   steps.filter(id=>get('read:'+nodeBook(id).key)==='1').length+' / '+steps.length+'</small></button>').join(''))
 for(const btn of el.querySelectorAll('[data-route]'))btn.onclick=()=>{
   el.close();location.hash='path/'+btn.dataset.route
   save('journey',btn.dataset.route);applyMapMode()
 }
}
$('#paths').onclick=pathsMenu
$('#personal').onclick=()=>location.hash=location.hash==='#mastery'?'home':'mastery'
function resumeLinks(){
 const last=books.find(b=>b.key===get('last'))
 const target=$('#map-top p')
 target.replaceChildren()
 if(last){
   let section
   try{section=JSON.parse(get('bookmark:'+last.key))?.section}catch{}
   const name=(/^s\d+$/.test(section)&&last.sections[+section.slice(1)]?.[1])||last.title
   const link=document.createElement('a')
   link.href=read(last)
   link.textContent='续读 · '+name
   link.title=name
   target.append(link)
 }
 const due=data.cases.filter(q=>study.matches(q,'due')).length
 if(due)target.insertAdjacentHTML('beforeend','<a href="#practice/due">今日复习 '+due+' 题</a>')
 if(!target.children.length)target.textContent='选择知识点，展开关联内容'
}
function applyMapMode(){
 const [mode,value]=location.hash.slice(1).split('/')
 const path=mode==='path'&&/^[0-4]$/.test(value)&&journeys[Number(value)]
 const personal=mode==='mastery',label=$('#route-label')
 const steps=path?path[2]:[]
 $('#map').classList.toggle('journey-on',!!path)
 $('#map').classList.toggle('mastery',personal)
 $('#personal').setAttribute('aria-pressed',personal)
 label.hidden=!path&&!personal
 if(path){
   save('journey',value)
   label.innerHTML='<button id="change-path">'+path[0]+'</button><div>'+steps.map((id,i)=>
     '<a href="'+nodeLink(id)+'" title="'+safe(nodeBook(id).title)+'">'+(i+1)+' · '+(id==='questions'?'分类练习':nodeById.get(id)[1])+'</a>').join('')+'</div><a href="#home">全景</a>'
   $('#change-path').onclick=pathsMenu
 }else if(personal){
   label.innerHTML='<div><span>未探索</span><span>学习中</span><span>已读</span><span>✓ 已掌握</span><span>● 待复习</span></div><a href="#home">全景</a>'
 }
 for(const btn of $$('#plane .vertex')){
   const id=btn.dataset.node
   const step=steps.indexOf(id)
   const extra=id==='interview'&&steps.includes('questions')
   btn.dataset.step=step>=0?String(step+1)+(extra?'·4':''):''
   btn.style.setProperty('--delay',Math.max(step,0)*140+'ms')
   const info=study.mastery(id,nodeBook(id))
   markPriority(btn,id)
   btn.dataset.level=personal?info.state:''
   btn.title=info.summary
   if(personal)btn.setAttribute('aria-description',info.summary)
   else btn.setAttribute('aria-description',btn.dataset.progress?'已读 '+btn.dataset.progress+' 篇':'')
 }
}
function cameraTarget(id){
 const btn=$$('#plane .vertex').find(el=>el.dataset.node===id)
 if(btn)btn.dispatchEvent(new Event('spotlight'))
}
function pathFooter(b){
 const journey=journeys[Number(get('journey')??-1)]
 if(!journey)return ''
 const pos=journey[2].findIndex(id=>nodeBook(id)===b)
 if(pos<0)return ''
 const next=journey[2][pos+1]
 return '<a href="#path/'+journeys.indexOf(journey)+'">'+journey[0]+' · '+(pos+1)+' / '+journey[2].length+'</a>'+
   (next?'<a href="'+nodeLink(next)+'">下一步 · '+safe(nodeBook(next).title)+'</a>':'<a href="#practice">练习巩固</a>')
}
let indexFetch
function loadIndex(){
 return indexFetch??=fetch('search.json').then(r=>r.json()).then(rows=>rows.map(([book,id,text])=>({book,id,text,lower:text.toLowerCase()}))).catch(err=>{indexFetch=null;throw err})
}
async function fullResults(term,hits){
 const results=$('#results')
 const render=()=>{
   const group=new Map()
   for(const [label,title,href] of hits){
     if(!group.has(href))group.set(href,[label,title])
   }
   const rows=[...group]
   results.replaceChildren()
   let count=0
   function more(){
     results.querySelector('button')?.remove()
     for(const [href,[label,title]] of rows.slice(count,count+36)){
       const a=document.createElement('a'),small=document.createElement('small')
       if(href.startsWith('#concept/'))a.onclick=e=>{e.preventDefault();conceptDetail(href.slice(9))}
       a.href=href;small.textContent=label;a.append(small)
       const at=title.toLowerCase().indexOf(term)
       if(at>=0&&term){
         const mark=document.createElement('mark')
         mark.textContent=title.slice(at,at+term.length)
         a.append(title.slice(0,at),mark,title.slice(at+term.length))
       }else a.append(title)
       results.append(a)
     }
     count+=36
     if(count<rows.length){
       const btn=document.createElement('button')
       btn.textContent='更多结果 · 还有 '+(rows.length-count)+' 条';btn.onclick=more
       results.append(btn)
     }
   }
   more()
   dialog.scrollTop=0
 }
 if(!term)return render()
 const concepts=lexicon.filter(([key,name])=>[key,name].some(s=>s.toLowerCase().includes(term)))
 for(const [word,,,,,node] of concepts)hits.unshift(['图谱 · '+nodeById.get(node)[1],word,'#focus/'+node+'/'+encodeURIComponent(word)])
 for(const [word,name] of concepts)hits.splice(1,0,['概念',word+' · '+name,'#concept/'+word])
 render()
 if(!hits.length)results.innerHTML='<p>正在检索全文…</p>'
 try{
   const rows=await loadIndex()
   if(input.value.trim().toLowerCase()!==term||downloads)return
   const text=[],answers=[]
   for(const row of rows){
     const i=row.lower.indexOf(term)
     if(i<0)continue
     const snippet=(i>24?'…':'')+row.text.slice(Math.max(0,i-24),i+term.length+48)+(row.text.length>i+term.length+48?'…':'')
     if(typeof row.book==='number')answers.push(['练习与解答',snippet,'#practice/'+row.book+'/answer'])
     else{
       const b=books.find(b=>b.key===row.book)
       text.push([b.title,snippet,read(b)+'/'+row.id])
     }
   }
   hits.push(...text,...answers)
   render()
   if(!hits.length)results.innerHTML='<p>没有找到相关内容。</p>'
 }catch{results.insertAdjacentHTML('beforeend','<p>全文索引未加载，重新搜索可重试。</p>')}
}
let installPrompt
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e})
const workerReady='serviceWorker' in navigator?
 navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).catch(()=>null):Promise.resolve(null)
async function offlineMenu(){
 const el=showGuide('离线阅读','<p id="ready">正在准备离线正文…</p><p>图谱、正文和练习自动保存在本机。配图可单独下载，PDF 请在下载菜单中保存。</p><button id="save-images" disabled>下载全部配图 · 约 73 MB</button><p role="status"></p><button id="install-app">安装到设备</button><p id="install-help" hidden>在浏览器菜单中选择「安装应用」或「添加到主屏幕」。</p>')
 const pictures=el.querySelector('#save-images'),status=el.querySelector('[role=status]')
 el.querySelector('#install-app').onclick=async()=>{
   if(!installPrompt){el.querySelector('#install-help').hidden=false;return}
   await installPrompt.prompt();installPrompt=null
 }
 const reg=await Promise.race([workerReady,new Promise(resolve=>setTimeout(resolve,15000))])
 if(!el.querySelector('#ready'))return
 el.querySelector('#ready').textContent=reg?'正文和题库已可离线使用':'离线缓存未就绪，请联网后重试。'
 if(!reg)return
 pictures.disabled=false
 pictures.onclick=async()=>{
   pictures.disabled=true
   try{
     const paths=await fetch('pictures.json').then(r=>r.json())
     const cache=await caches.open('atlas:'+reg.scope+':pictures')
     let count=0
     for(const path of paths){
       if(!await cache.match(path))await cache.add(path)
       status.textContent='已保存 '+(++count)+' / '+paths.length+' 张'
     }
     pictures.textContent='配图已全部保存'
   }catch{status.textContent='下载中断，联网后可继续。';pictures.disabled=false}
 }
}
$('#offline').onclick=offlineMenu
