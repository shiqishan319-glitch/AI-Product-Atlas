// One record per annotation or question. No personal data is sent to the site.
async function createStudy(){
 const menu=$('#ink-menu'),editor=$('#ink-editor'),body=editor.querySelector('textarea')
 const bookMap=new Map(books.map(b=>[b.key,b]))
 // Preserve the original storage keys for answers and section progress after copy edits.
 const originalTitles=new Map([
   ['要修复「改完标题，刷新又变回旧值」的问题，分别用 2023 年的 ChatGPT 和 Claude Code，哪些步骤需要自己动手？','你最近一周用 Claude Code 做的事，如果让你用 2023 年的 ChatGPT 做，会有哪些地方过不去？'],
   ['如果要帮团队选一款编程 Agent，你会怎么比较这几款产品？','这几个编程 Agent 你自己都用过，怎么给团队做个选型建议？'],
   ['选一项小红书蒲公英的产品设计，迁移到巨量星图时，哪些可以沿用，哪些需要调整？','把你在蒲公英做过的一项产品改造放到星图，你会怎么改？'],
   ['2.3 Prompt Engineering：怎样把需求说清楚','2.3 Prompt Engineering：你已经在做的事']
 ])
 const storageTitle=title=>originalTitles.get(title)??title
 const keyFor=q=>'q:'+q.book+':'+storageTitle(q.storageTitle??q.title)
 const records=new Map(),seen=new Set()
 let db,noticeTimer,scope='',selection,editing
 const notify=(message,sticky=false)=>{
   const box=$('#study-msg')
   box.textContent=message;box.hidden=false
   clearTimeout(noticeTimer)
   if(!sticky)noticeTimer=setTimeout(()=>box.hidden=true,3200)
 }
 const open=()=>new Promise((resolve,reject)=>{
   const req=indexedDB.open('ai-product-atlas',1)
   req.onupgradeneeded=()=>req.result.createObjectStore('study',{keyPath:'id'})
   req.onsuccess=()=>resolve(req.result)
   req.onerror=()=>reject(req.error)
   req.onblocked=()=>reject(Error('blocked'))
 })
 function transaction(mode,run){
   return new Promise((resolve,reject)=>{
     const tx=db.transaction('study',mode)
     tx.onabort=()=>reject(tx.error)
     const result=run(tx.objectStore('study'))
     tx.oncomplete=()=>resolve(result?.result)
   })
 }
 try{
   db=await open()
   for(const item of await transaction('readonly',store=>store.getAll()))records.set(item.id,item)
   db.onversionchange=()=>db.close()
 }catch{
   notify('浏览器未开放本地数据库，笔记和答题暂时无法保存。',true)
 }
 for(const b of books)if(get('read:'+b.key)==='1')seen.add(b.key)
 const checked='<svg class="tick" aria-hidden="true" viewBox="0 0 24 24"><path d="M2 13l6 6Q16 6 22 3M3 12l5 5 8-10" fill="none" stroke="currentColor" stroke-width="1.7"/></svg>'
 function markLinks(root){
   for(const a of root.querySelectorAll('a:is(.card,.preface,.topic-link,.map-read),#topic-index a')){
     const done=seen.has(decodeURIComponent(a.hash.split('/')[1]))
     a.querySelector('.tick')?.remove()
     if(done)(a.querySelector('h2')||a).insertAdjacentHTML('beforeend',checked)
   }
 }
 const branchBooks=new Map()
 for(const [,,,,group,key] of atlasNodes){
   if(!branchBooks.has(group))branchBooks.set(group,new Set())
   branchBooks.get(group).add(books.find(b=>b.key===key||b.key.startsWith(key+'-')).key)
 }
 branchBooks.get('biz').add(data.chapters[9].key)
 branchBooks.set('root',new Set(bookMap.keys()))
 const graphNodes=new Map()
 function graphMark(button,n){
   graphNodes.set(button,n)
   const keys=[...branchBooks.get(n.group)]
   const count=keys.filter(k=>seen.has(k)).length
   button.querySelector('.tick')?.remove()
   if(seen.has(n.book.key))button.insertAdjacentHTML('beforeend',checked)
   const progress=n.hub?count+'/'+keys.length:''
   button.dataset.progress=progress
   button.setAttribute('aria-description',[seen.has(n.book.key)?'已读':'',progress?'分支进度 '+progress:''].filter(Boolean).join('，'))
 }
 function refreshProgress(){
   markLinks($('#topic-index'))
   for(const [button,n] of graphNodes)graphMark(button,n)
 }
 const sectionKey=(b,i)=>'section:'+b.key+':'+storageTitle(b.sections[i][1])
 function visit(b,i){
   if(b.sections[i]&&!get(sectionKey(b,i)))save(sectionKey(b,i),'started')
 }
 function reader(b){
   const buttons=b.sections.map(([,title],i)=>{
     const btn=document.createElement('button')
     btn.className='read-section'
     btn.setAttribute('aria-label','标记本节已读：'+title)
     btn.onclick=()=>{
       const k=sectionKey(b,i)
       if(seen.has(b.key)){
         b.sections.forEach((_,j)=>save(sectionKey(b,j),'done'))
         save('read:'+b.key,'0')
         seen.delete(b.key)
       }
       save(k,get(k)==='done'?'started':'done')
       if(b.sections.every((_,j)=>get(sectionKey(b,j))==='done')){
         seen.add(b.key)
         save('read:'+b.key,'1')
       }
       render();refreshProgress()
     }
     document.getElementById('s'+i).append(btn)
     return btn
   })
   const render=()=>{
     buttons.forEach((btn,i)=>{
       const done=seen.has(b.key)||get(sectionKey(b,i))==='done'
       btn.setAttribute('aria-pressed',done)
       btn.title=done?'取消本节已读':'标记本节已读'
       $('aside [data-s="'+i+'"]').classList.toggle('section-done',done)
     })
     for(const btn of $$('.mark-read')){
       const done=seen.has(b.key)
       btn.innerHTML=done?checked+'已读':'标为已读'
       btn.setAttribute('aria-pressed',done)
       btn.title=done?'取消已读':'标记这篇文章为已读'
     }
   }
   for(const target of [$('.reader-head a:last-child'),$('article .next')]){
     const btn=document.createElement('button')
     btn.className='mark-read'
     if(target)target.before(btn)
     else $('article').append(btn)
     btn.onclick=()=>{
       const done=!seen.has(b.key)
       try{localStorage.setItem('pm:read:'+b.key,done?'1':'0')}
       catch{return notify('无法保存已读进度，请允许本站使用本地存储。')}
       if(done)seen.add(b.key)
       else{
         seen.delete(b.key)
         b.sections.forEach((_,i)=>{
           if(get(sectionKey(b,i))==='done')save(sectionKey(b,i),'started')
         })
       }
       render();refreshProgress()
     }
   }
   render()
   paintInk(b)
 }
 // Practice records use source + title, never the display index.
 const filters={due:'到期复习',star:'收藏',review:'待复习',done:'已掌握',written:'已作答'}
 const record=q=>records.get(keyFor(q))
 function mastery(id,b){
   const pool=forNode(id)
   const items=pool.map(record).filter(Boolean)
   const code=['llm','prompt','rag','multi'].includes(id)?readingPaths[id][0]:null
   const sections=b.sections.flatMap(([,title],i)=>!code||title.startsWith(code+' ')?[get(sectionKey(b,i))]:[])
   const readCount=seen.has(b.key)?sections.length:sections.filter(x=>x==='done').length
   const mastered=items.filter(r=>r.state==='done'&&(!r.due||r.due>Date.now())).length
   let state=items.length||sections.some(Boolean)?'学习中':'未探索'
   if(readCount&&readCount===sections.length)state='已读'
   if(mastered&&mastered===pool.length)state='已掌握'
   if(items.some(r=>r.state==='review'||r.due&&r.due<=Date.now()))state='待复习'
   return {state,summary:state+' · 已读 '+readCount+'/'+sections.length+' 节 · 已掌握 '+mastered+'/'+pool.length+' 题'}
 }
 function schedule(item,state){
   const levels=[3,7,14,30]
   item.level=state==='done'?Math.min(item.state==='done'?(item.level||0)+1:0,levels.length-1):0
   item.state=state
   item.due=state?Date.now()+86400000*(state==='review'?1:levels[item.level]):0
 }
 function archive(item){
   if(!item.text.trim())return
   const versions=item.versions||[]
   item.versions=[...versions,{text:item.text,updated:item.updated,state:item.state}]
 }
 function mergeAnswer(local,incoming){
   const [older,newer]=local.updated>incoming.updated?[incoming,local]:[local,incoming]
   const history=[...(older.versions||[]),...(newer.versions||[])]
   if(older.text.trim()&&older.text!==newer.text)history.push({text:older.text,updated:older.updated,state:older.state})
   const unique=new Map(history.map(v=>[JSON.stringify([v.updated,v.text,v.state]),v]))
   return {...newer,versions:[...unique.values()].sort((a,b)=>a.updated-b.updated)}
 }
 async function rate(q,state,text){
   const id=keyFor(q)
   const item={kind:'answer',star:false,state:'',text:'',...record(q),id}
   if(item.text.trim()!==text.trim())archive(item)
   item.text=text;item.updated=Date.now()
   schedule(item,state)
   await transaction('readwrite',s=>s.put(item))
   records.set(id,item)
   return item
 }
 function matches(q,f){
   const item=records.get(keyFor(q))
   if(f==='due')return item?.state&&(item.due||item.updated+86400000)<=Date.now()
   return f==='star'?item?.star:f==='written'?item?.text.trim():item?.state===f
 }
 const tags={level:'',kind:''}
 function filterQuestions(pool){
   return pool.filter(q=>(!tags.level||q.level===tags.level)&&(!tags.kind||q.kind===tags.kind)&&(!scope||matches(q,scope)))
 }
 function resetFilter(){scope=tags.level=tags.kind=''}
 function practiceBar(pool){
   examControls(pool,filterQuestions(pool))
   const select=document.createElement('select')
   const menus=document.createElement('div')
   menus.className='practice-menus'
   $('#filters .total').before(menus)
   select.setAttribute('aria-label','筛选练习记录')
   select.add(new Option('学习记录',''))
   for(const [f,title] of Object.entries(filters))select.add(new Option(title,f))
   select.value=scope
   select.onchange=()=>{scope=select.value;renderPractice();$('#filters [aria-label="筛选练习记录"]').focus()}
   for(const [key,label,options] of [
     ['level','全部等级',['了解','掌握','熟练']],
     ['kind','全部题型',['概念辨析','产品设计','问题诊断','数据评估','行业判断','经历表达']]
   ]){
     const menu=document.createElement('select')
     menu.name=key
     menu.setAttribute('aria-label','筛选'+label.slice(2))
     menu.add(new Option(label,''))
     for(const opt of options)menu.add(new Option(opt,opt))
     menu.value=tags[key]
     menu.onchange=()=>{tags[key]=menu.value;renderPractice();$('#filters [name='+key+']').focus()}
     menus.append(menu)
   }
   menus.append(select)
   if(scope||tags.level||tags.kind){
     const reset=document.createElement('button')
     reset.textContent='清除筛选'
     reset.onclick=()=>{resetFilter();renderPractice()}
     $('#filters .total').before(reset)
   }
   if(!filterQuestions(pool).length)$('#items').innerHTML='<p class="study-empty">这里还没有符合条件的练习。</p>'
 }
 function indicate(el,q){
   const item=records.get(keyFor(q)),label=el.querySelector('small')
   if(label.dataset.base===undefined)label.dataset.base=label.textContent
   label.textContent=label.dataset.base
   const flags=[item?.star?'★':'',filters[item?.state]||(item?.text.trim()?'已作答':'')].filter(Boolean)
   if(flags.length)label.insertAdjacentHTML('beforeend','<span class="study-flags">'+flags.join(' ')+'</span>')
 }
 const dirty=new Map()
 window.addEventListener('beforeunload',e=>{
   if(dirty.size||editor.open&&body.value!==editing.text){e.preventDefault();e.returnValue=true}
 })
 function answer(el,q){
   const id=keyFor(q)
   const item={id,kind:'answer',text:'',star:false,state:'',...records.get(id)}
   const div=document.createElement('div')
   div.className='answer-pad'
   div.innerHTML='<textarea rows="2" aria-label="我的回答" placeholder="先写下你的回答…"></textarea><div><button data-flag="star">☆ 收藏</button><button data-flag="review">待复习</button><button data-flag="done">已掌握</button><small role="status"></small></div>'
   el.querySelector('.solution .show-answer').before(div)
   const field=div.querySelector('textarea'),status=div.querySelector('small')
   const actions=document.createElement('div')
   actions.className='question-actions'
   actions.innerHTML='<button>复制题目链接</button><button>保存题卡</button><small></small>'
   div.append(actions)
   actions.firstElementChild.onclick=()=>shareLink('#practice/'+q.index)
   actions.children[1].onclick=()=>makeCard(q.title,plain(q.problem||q.answer),q.source)
   field.value=item.text
   const compare=document.createElement('button')
   compare.textContent='对比回答'
   compare.hidden=!item.versions?.length
   compare.onclick=()=>compareAnswers(item)
   actions.lastElementChild.before(compare)
   const show=()=>{
     actions.lastElementChild.textContent=item.due?'下次复习 · '+new Date(item.due).toLocaleDateString('zh-CN'):''
     for(const btn of div.querySelectorAll('[data-flag]')){
       const f=btn.dataset.flag,on=f==='star'?item.star:item.state===f
       if(f==='star')btn.textContent=on?'★ 收藏':'☆ 收藏'
       btn.setAttribute('aria-pressed',on)
     }
   }
   show()
   let revision=0
   async function persist(){
     const rev=++revision
     const snapshot={...item,updated:Date.now()}
     item.updated=snapshot.updated
     dirty.set(id,snapshot)
     records.set(id,snapshot)
     status.textContent='保存中'
     try{
       await transaction('readwrite',store=>store.put(snapshot))
       if(rev!==revision||dirty.get(id)!==snapshot)return
       dirty.delete(id)
       indicate(el,q)
       status.textContent='已保存'
     }catch{
       status.textContent='未保存'
       notify('回答未保存，请先复制文字，检查浏览器存储后再试。',true)
     }
   }
   // Keep one baseline per editing session; autosave still persists every keystroke.
   let newAttempt=true
   field.onblur=()=>{newAttempt=true}
   field.oninput=()=>{
     if(newAttempt){
       archive(item)
       compare.hidden=!item.versions?.length
       newAttempt=false
     }
     item.text=field.value;persist()
   }
   div.onclick=e=>{
     const f=e.target.dataset.flag
     if(!f)return
     if(f==='star')item.star=!item.star
     else schedule(item,item.state===f?'':f)
     show();persist()
   }
   el.addEventListener('toggle',()=>{
     if(!el.open&&scope&&!matches(q,scope)&&el.isConnected){
       el.remove()
       const remaining=$$('#items .case').length
       if(!remaining)return renderPractice()
       $('#filters .total').textContent=remaining+' 题'
     }
   })
 }
 // Store the quotation and its surrounding text so edits before it don't displace a note.
 const inks=()=>[...records.values()].filter(r=>r.kind==='ink').sort((a,b)=>b.updated-a.updated)
 function findOffset(text,item){
   const at=text.indexOf(item.quote)
   if(at<0||text.indexOf(item.quote,at+1)<0)return at
   const excerpt=item.before+item.quote+item.after
   const start=text.indexOf(excerpt)
   return start>=0&&text.indexOf(excerpt,start+1)<0?start+item.before.length:-1
 }
 const feather='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 22L17 7M6 19C5 11 11 3 22 2L19 10L14 12L17 13Q12 19 6 19Z" stroke="currentColor" fill="none" stroke-linejoin="round" stroke-width="1.5"/></svg>'
 function paintInk(b){
   const article=$('article')
   for(const btn of article.querySelectorAll('.ink-pen'))btn.remove()
   for(const mark of article.querySelectorAll('mark[data-ink]'))mark.replaceWith(...mark.childNodes)
   article.normalize()
   const notes=inks().filter(item=>item.book===b.key)
   if(!notes.length)return
   const text=article.textContent
   const ranges=notes.map(item=>({item,start:findOffset(text,item)}))
     .filter(r=>r.start>=0).sort((a,b)=>a.start-b.start)
   const walker=document.createTreeWalker(article,NodeFilter.SHOW_TEXT)
   const parts=[]
   let pos=0
   while(walker.nextNode()){
     const node=walker.currentNode
     parts.push({node,pos,end:pos+node.length})
     pos+=node.length
   }
   let boundary=text.length
   for(const {item,start} of ranges.reverse()){
     const end=start+item.quote.length
     if(end>boundary)continue
     boundary=start
     let first=true,last
     for(const part of parts){
       if(part.end<=start||part.pos>=end)continue
       const node=part.node
       const span=document.createRange()
       span.setStart(node,Math.max(0,start-part.pos))
       span.setEnd(node,Math.min(node.length,end-part.pos))
       if(!span.toString().trim())continue
       const mark=document.createElement('mark')
       last=mark
       mark.dataset.ink=item.id
       mark.title=item.text||'编辑划线'
       span.surroundContents(mark)
       if(first){
         mark.id=item.id
         if(!mark.closest('a')){
           mark.tabIndex=0
           mark.setAttribute('role','button')
           mark.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();edit(item)}}
         }
         first=false
       }
     }
     if(item.text&&last){
       const pen=document.createElement('button')
       pen.type='button';pen.className='ink-pen'
       pen.setAttribute('aria-label','编辑笔记')
       pen.innerHTML=feather
       pen.onclick=()=>edit(item)
       ;(last.closest('a')||last).after(pen)
     }
   }
 }
 function locate(id){
   const mark=document.getElementById(id)
   if(!mark)return notify('原文位置已变化，划线原句和笔记仍在「我的笔记」里。')
   revealAnswer(mark)
   mark.scrollIntoView({block:'center'})
   mark.focus({preventScroll:true})
 }
 function hideMenu(){menu.hidden=true;selection=null}
 function capture(){
   const sel=window.getSelection(),article=$('article')
   if(!active||!sel?.rangeCount||sel.isCollapsed||editor.open||!article?.contains(sel.anchorNode)||!article.contains(sel.focusNode))return hideMenu()
   const range=sel.getRangeAt(0)
   const raw=range.toString(),quote=raw.trim()
   if(!quote||range.cloneContents().querySelector('.mark-read,.next,.lesson-practice'))return hideMenu()
   const prev=document.createRange()
   prev.selectNodeContents(article)
   prev.setEnd(range.startContainer,range.startOffset)
   const start=prev.toString().length+raw.indexOf(quote),end=start+quote.length,text=article.textContent
   selection={book:active.key,kind:'ink',quote,before:text.slice(Math.max(0,start-48),start),after:text.slice(end,end+48),text:''}
   const rect=range.getBoundingClientRect()
   menu.hidden=false
   menu.style.left=Math.max(8,Math.min(innerWidth-menu.offsetWidth-8,rect.left+(rect.width-menu.offsetWidth)/2))+'px'
   const top=rect.top-menu.offsetHeight-9
   menu.style.top=(top>$('header').offsetHeight?top:Math.min(innerHeight-menu.offsetHeight-8,rect.bottom+9))+'px'
 }
 document.addEventListener('selectionchange',capture)
 menu.onmousedown=e=>e.preventDefault()
 window.addEventListener('scroll',()=>{if(selection)capture()},{passive:true})
 document.addEventListener('keydown',e=>{if(e.key==='Escape')hideMenu()})
 $('#reader').addEventListener('click',e=>{
   const mark=e.target.closest('mark[data-ink]')
   if(mark&&getSelection().isCollapsed&&!mark.closest('a'))edit(records.get(mark.dataset.ink))
 })
 function edit(item){
   editing=item
   editor.querySelector('blockquote').textContent=item.quote
   body.value=item.text
   $('#erase-ink').hidden=!records.has(item.id)
   $('#erase-ink').textContent=item.text?'删除划线和笔记':'删除划线'
   editor.querySelector('p').textContent=''
   editor.showModal()
 }
 async function commitInk(item,remove=false){
   const buttons=editor.querySelectorAll('button')
   buttons.forEach(b=>b.disabled=true)
   try{
     const note={...item,updated:Date.now()}
     await transaction('readwrite',store=>remove?store.delete(note.id):store.put(note))
     if(remove)records.delete(note.id)
     else records.set(note.id,note)
   }catch{
     const msg='保存失败，请先复制文字，再检查本地存储。'
     if(editor.open)editor.querySelector('p').textContent=msg
     else notify(msg)
     return
   }finally{buttons.forEach(b=>b.disabled=false)}
   editor.close()
   syncNoteSheets()
   if(active?.key===item.book){paintInk(active);notesInMargin(active);alignNotes()}
   else if(tab==='notes'&&!$('#home').hidden)notebook()
   notify(remove?'已删除':item.text?'笔记已保存':'已划线')
 }
 $('#save-ink').onclick=()=>commitInk({...editing,text:body.value.trim()})
 $('#close-ink').onclick=()=>editor.close()
 $('#erase-ink').onclick=()=>{if(confirm('要删除这处划线和附带的笔记吗？'))commitInk(editing,true)}
 menu.onclick=async e=>{
   const i=[...menu.children].indexOf(e.target)
   if(i<0||!selection)return
   const item=selection
   if(i===3||i===5){
     const sel=getSelection()
     const node=sel.rangeCount?sel.getRangeAt(0).startContainer:null
     const part=(node?.nodeType===1?node:node?.parentElement)?.closest('p[id],li[id],h2[id],h3[id],h4[id],tr[id],pre[id]')
     const id=part?.id||''
     if(i===5)pinQuote(active,sel.toString().trim()||item.quote,id.replace(/^s(?=\d)/,''))
     else shareLink(read(active)+(id?'/'+id.replace(/^s(?=\d)/,''):''))
   }else if(i===4){
     makeCard(active.title,item.quote,'阅读摘录')
   }else if(i===2){
     try{await navigator.clipboard.writeText(item.quote);notify('已复制')}
     catch{return notify('请使用浏览器的复制功能。')}
   }else{
     const text=$('article').textContent,at=findOffset(text,item)
     if(at<0)return notify('这句话重复出现，请多选几个字帮助定位。')
     for(const old of inks().filter(r=>r.book===item.book)){
       const start=findOffset(text,old)
       if(start>=0&&start<at+item.quote.length&&start+old.quote.length>at){
         hideMenu();getSelection().removeAllRanges()
         return edit(old)
       }
     }
     item.id='ink-'+crypto.randomUUID()
     if(i===0)commitInk(item)
     else edit(item)
   }
   hideMenu();getSelection().removeAllRanges()
 }
 function download(name,text,type){
   const link=document.createElement('a')
   link.href=URL.createObjectURL(new Blob([text],{type}))
   link.download=name
   link.click()
   setTimeout(()=>URL.revokeObjectURL(link.href),10000)
 }
 function markdown(){
   const lines=['# AI 产品大师课 · 我的笔记']
   for(const b of books){
     const notes=inks().filter(n=>n.book===b.key)
     if(!notes.length)continue
     lines.push('## '+b.title)
     for(const n of notes){
       lines.push('> '+n.quote.replaceAll('\n','\n> '))
       if(n.text)lines.push(n.text)
       lines.push('[阅读原文]('+location.href.split('#')[0]+read(b)+')')
     }
   }
   download('我的笔记.md',lines.join('\n\n'),'text/markdown;charset=utf-8')
 }
 const prefs=['last','theme','view','font','leading','journey',...books.flatMap(b=>['read:'+b.key,'bookmark:'+b.key,'later:'+b.key,...b.sections.map((_,i)=>sectionKey(b,i))])]
 async function backup(){
   try{
     if(dirty.size)return notify('仍有未保存的回答，请先确认保存状态。')
     const entries=await transaction('readonly',s=>s.getAll())
     const settings=Object.fromEntries(prefs.map(k=>[k,localStorage.getItem('pm:'+k)]).filter(([,v])=>v!==null))
     const file={format:'ai-product-atlas',version:1,settings,entries}
     download('学习备份-'+new Date().toISOString().slice(0,10)+'.json',JSON.stringify(file,null,2),'application/json')
   }catch{notify('备份失败，请确认浏览器允许本地存储。')}
 }
 function validate(file){
   if(file?.format!=='ai-product-atlas'||file.version!==1||!Array.isArray(file.entries)||!file.settings||typeof file.settings!=='object')return false
   const ids=new Set()
   for(const r of file.entries){
     if(!r||typeof r.id!=='string'||ids.has(r.id)||typeof r.text!=='string'||!Number.isFinite(r.updated))return false
     ids.add(r.id)
     if(r.kind==='ink'){
       if(!/^ink-[a-f0-9-]{36}$/.test(r.id)||!bookMap.has(r.book)||!['quote','before','after'].every(k=>typeof r[k]==='string')||!r.quote.trim())return false
     }else if(r.kind!=='answer'||!r.id.startsWith('q:')||typeof r.star!=='boolean'||!['','review','done'].includes(r.state))return false
     if(r.due!==undefined&&!Number.isFinite(r.due))return false
     if(r.versions!==undefined&&(!Array.isArray(r.versions)||!r.versions.every(v=>
       v&&typeof v.text==='string'&&Number.isFinite(v.updated)&&['','review','done'].includes(v.state))))return false
     if(r.level!==undefined&&(!Number.isInteger(r.level)||r.level<0||r.level>3))return false
   }
   for(const [k,v] of Object.entries(file.settings)){
     if(!prefs.includes(k)||typeof v!=='string')return false
     if(k.startsWith('section:')&&!['started','done'].includes(v))return false
     if(k==='theme'&&!['light','dark'].includes(v)||k==='view'&&!['grid','list'].includes(v)||k==='last'&&!bookMap.has(v))return false
     if((k.startsWith('read:')||k.startsWith('later:'))&&!['0','1'].includes(v))return false
     if(k==='font'&&!(+v>=15&&+v<=26)||k==='leading'&&!(+v>=1.4&&+v<=2.5)||k==='journey'&&!/^(?:-1|[0-4])$/.test(v))return false
     if(k.startsWith('bookmark:')){
       const pos=JSON.parse(v)
       if(!Number.isInteger(pos.i)||!Number.isFinite(pos.offset))return false
     }
   }
   return true
 }
 async function restore(upload){
   let file
   try{
     file=JSON.parse(await upload.text())
     if(!validate(file))throw Error()
   }catch{return notify('无法识别这份备份，请选择本站导出的 JSON 文件。')}
   if(!confirm('将合并 '+file.entries.length+' 条记录。相同记录保留较新的版本，已读合并，阅读位置和偏好采用备份。继续吗？'))return
   try{
     await transaction('readwrite',store=>{
       for(const item of file.entries){
         const check=store.get(item.id)
         check.onsuccess=()=>{
           const local=check.result
           if(local&&item.kind==='answer')store.put(mergeAnswer(local,item))
           else if(!local||item.updated>local.updated)store.put(item)
         }
       }
     })
     for(const [key,value] of Object.entries(file.settings)){
       if(key.startsWith('section:')&&get(key)==='done')continue
       if((key.startsWith('read:')||key.startsWith('later:'))&&value==='0'&&get(key)==='1')continue
       localStorage.setItem('pm:'+key,value)
     }
     location.reload()
   }catch{notify('恢复未完成，请检查本地存储空间后重新导入。',true)}
 }
 function notebook(){
   const root=$('#items'),notes=inks()
   root.innerHTML='<details class="note-menu"><summary>更多</summary><div class="note-actions"><button>导出笔记</button><button>备份学习记录</button><button>导入备份</button><input type="file" accept=".json" hidden></div></details>'+
    '<p class="local-hint">已读 '+seen.size+' / '+books.length+' 篇 · '+notes.length+' 处划线 · 本机保存</p>'
   const [md,all,load]=root.querySelectorAll('button')
   md.disabled=!notes.length
   md.onclick=markdown;all.onclick=backup
   const input=root.querySelector('input')
   load.onclick=()=>input.click()
   input.onchange=()=>{if(input.files.length)restore(input.files[0]);input.value=''}
   const queue=books.filter(b=>get('later:'+b.key)==='1')
   if(queue.length){
     const section=document.createElement('section')
     section.innerHTML='<h2>稍后阅读</h2>'
     for(const b of queue){
       const row=document.createElement('div')
       row.innerHTML='<a href="'+read(b)+'">'+safe(b.title)+' · '+b.minutes+' 分钟</a><button>移除</button>'
       row.querySelector('button').onclick=()=>{save('later:'+b.key,'0');notebook()}
       section.append(row)
     }
     root.append(section)
   }
   if(!notes.length&&!queue.length){
     const last=bookMap.get(get('last'))||data.chapters[1]
     root.insertAdjacentHTML('beforeend','<div class="study-empty">'+feather+'<p>阅读时选中一句话，就能划线、写笔记。</p><a href="'+read(last)+'">'+safe(last.title)+'</a></div>')
   }
   for(const key of new Set(notes.map(r=>r.book))){
     const b=bookMap.get(key)
     const section=document.createElement('section')
     section.innerHTML='<h2>'+safe(b.title)+'</h2>'
     for(const n of notes.filter(r=>r.book===key)){
       const row=document.createElement('div')
       row.innerHTML='<a href="'+read(b)+'/'+n.id+'"><blockquote>'+safe(n.quote)+'</blockquote>'+(n.text?'<p>'+safe(n.text)+'</p>':'')+'</a><button>编辑</button><button>卡片</button>'
       row.lastElementChild.onclick=()=>makeCard(b.title,n.quote,'阅读摘录')
       row.querySelector('button').onclick=()=>edit(n)
       const pin=document.createElement('button')
       pin.textContent='浮窗'
       pin.onclick=()=>pinNote(n)
       row.querySelector('button').before(pin)
       section.append(row)
     }
     root.append(section)
   }
 }
 refreshProgress()
 return {graphMark,markLinks,reader,locate,leave:hideMenu,notebook,answer,indicate,filterQuestions,practiceBar,resetFilter,record,mastery,visit,rate,matches,inks,edit,notify,download}
}
