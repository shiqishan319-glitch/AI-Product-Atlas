function compareAnswers(item){
 const el=showGuide('对比回答','<label>对照版本<select aria-label="对照版本"></select></label><div class="versions"></div>')
 const select=el.querySelector('select'),columns=el.querySelector('.versions')
 const label=v=>new Date(v.updated).toLocaleString('zh-CN')+' · '+({review:'待复习',done:'已掌握'}[v.state]||'未自评')
 item.versions.forEach((v,i)=>select.add(new Option((i+1)+' · '+label(v),i)))
 select.onchange=()=>{
   columns.replaceChildren()
   for(const [name,version] of [['第 '+(select.selectedIndex+1)+' 版',item.versions[select.selectedIndex]],['当前回答',item]]){
     const col=document.createElement('div')
     col.innerHTML='<strong>'+name+'</strong><small>'+label(version)+'</small><p></p>'
     col.querySelector('p').textContent=version.text||'尚未填写'
     columns.append(col)
   }
 }
 select.onchange()
}

// Keep the original links for opening a figure in another tab.
const gallery=$('#gallery')
function browseImages(article){
 const pictures=[...article.querySelectorAll('a img')]
 const canvas=gallery.querySelector('.canvas'),photo=canvas.querySelector('img')
 const [prev,minus,reset,plus,next]=gallery.querySelectorAll('.photo-controls button')
 let index=0,zoom=1,x=0,y=0,drag=null
 const clamp=(v,max)=>Math.max(-max,Math.min(max,v))
 function draw(){
   x=clamp(x,Math.max(0,(photo.offsetWidth*zoom-canvas.clientWidth)/2))
   y=clamp(y,Math.max(0,(photo.offsetHeight*zoom-canvas.clientHeight)/2))
   photo.style.transform='translate('+x+'px,'+y+'px) scale('+zoom+')'
   reset.textContent=Math.round(zoom*100)+'%'
   minus.disabled=zoom===1
   plus.disabled=zoom===6
 }
 function scale(value,e){
   const old=zoom
   zoom=Math.max(1,Math.min(6,value))
   const rect=canvas.getBoundingClientRect()
   const dx=e?e.clientX-rect.left-rect.width/2:0,dy=e?e.clientY-rect.top-rect.height/2:0
   x=dx+(x-dx)*zoom/old
   y=dy+(y-dy)*zoom/old
   draw()
 }
 function show(i){
   index=(i+pictures.length)%pictures.length
   const source=pictures[index]
   photo.src=source.src
   photo.alt=source.alt||'插图 '+(index+1)
   const caption=gallery.querySelector('.caption')
   caption.replaceChildren()
   let note=source.closest('p,figure')?.nextElementSibling
   while(note?.matches('p')&&/^(图注：|来源：|论文原图：|产品截图：|官方演示：)/.test(note.textContent)){
     const line=note.cloneNode(true)
     line.removeAttribute('id')
     line.querySelectorAll('[id]').forEach(el=>el.removeAttribute('id'))
     line.querySelectorAll('button').forEach(el=>el.remove())
     for(const el of line.querySelectorAll('mark,.term'))el.replaceWith(...el.childNodes)
     caption.append(line)
     note=note.nextElementSibling
   }
   caption.hidden=!caption.children.length
   gallery.classList.toggle('no-caption',caption.hidden)
   caption.scrollTop=0
   gallery.querySelector('form span').textContent=(index+1)+' / '+pictures.length+'　'+(source.alt||'')
   prev.hidden=next.hidden=pictures.length===1
   drag=null
   if(!gallery.open)gallery.showModal()
   scale(1)
 }
 photo.onload=draw
 photo.onerror=()=>{
   const caption=gallery.querySelector('.caption')
   gallery.classList.remove('no-caption')
   caption.hidden=false
   caption.textContent='图片未加载，请联网后重试。'
 }
 prev.onclick=()=>show(index-1)
 next.onclick=()=>show(index+1)
 minus.onclick=()=>scale(zoom/1.4)
 plus.onclick=()=>scale(zoom*1.4)
 reset.onclick=()=>scale(1)
 gallery.onkeydown=e=>{
   if(e.key==='ArrowLeft')prev.click()
   else if(e.key==='ArrowRight')next.click()
   else if(e.key==='+'||e.key==='=')plus.click()
   else if(e.key==='-')minus.click()
   else return
   e.preventDefault()
 }
 canvas.onwheel=e=>{e.preventDefault();scale(zoom*Math.exp(-e.deltaY*.002),e)}
 canvas.ondblclick=e=>scale(zoom===1?2:1,e)
 canvas.onpointerdown=e=>{
   if(!e.isPrimary)return
   canvas.setPointerCapture(e.pointerId)
   drag={sx:e.clientX,sy:e.clientY,x,y}
 }
 canvas.onpointermove=e=>{
   if(!drag||!e.isPrimary)return
   x=drag.x+e.clientX-drag.sx;y=drag.y+e.clientY-drag.sy
   draw()
 }
 canvas.onpointerup=e=>{
   if(!drag||!e.isPrimary)return
   const delta=e.clientX-drag.sx
   if(zoom===1&&Math.abs(delta)>60&&Math.abs(delta)>Math.abs(e.clientY-drag.sy))show(index-Math.sign(delta))
   drag=null
 }
 canvas.onpointercancel=()=>{drag=null}
 gallery.onclick=e=>{if(e.target===gallery)gallery.close()}
 for(const [i,pic] of pictures.entries()){
   pic.closest('a').onclick=e=>{
     if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
     e.preventDefault();show(i)
   }
 }
}

// Concept links point at existing public paragraph anchors, never a reader's notes.
function conceptPattern([word,name]){
 const chinese=name.length>2?'|'+name:''
 return new RegExp('\\b'+word+'s?\\b'+chinese,'i')
}
function conceptCases(term){
 const pattern=conceptPattern(term)
 const exact=data.cases.filter(q=>pattern.test(q.title))
 return exact.length?exact:forNode(term[5])
}
function conceptIndex(){
 dialog.close()
 const rows=lexicon.slice().sort(([a],[b])=>a.localeCompare(b))
 const guide=showGuide('概念索引','<div class="concept-grid">'+rows.map(([key,name])=>
   '<button data-concept="'+key+'"><b>'+key+'</b><span>'+name+'</span></button>').join('')+'</div>')
 for(const btn of guide.querySelectorAll('[data-concept]'))btn.onclick=()=>conceptDetail(btn.dataset.concept)
}
async function conceptDetail(word){
 dialog.close()
 hideTerm()
 const term=lexicon.find(t=>t[0]===word)
 const [key,name,meaning,example,dest,node,related]=term
 const questions=conceptCases(term)
 const guide=showGuide(key+' · '+name,'<div class="definition"><button class="all-concepts">全部概念</button><p>'+meaning+'</p><p>例如：'+example+'</p>'+
   '<div><a href="'+termHref(dest)+'">阅读原文</a><a href="#practice/concept/'+encodeURIComponent(key)+'">相关自测 · '+questions.length+' 题</a><a href="#focus/'+node+'/'+encodeURIComponent(key)+'">图谱定位</a></div>'+
   related.split(' ').map(k=>'<button data-concept="'+k+'">'+k+'</button>').join('')+
   '<h3>哪些地方也讲到了它？</h3><div class="mentions">正在查找…</div></div>')
 guide.querySelector('.all-concepts').onclick=conceptIndex
 const pin=document.createElement('button')
 pin.textContent='浮窗阅读'
 pin.onclick=()=>{guide.close();pinLink(termHref(dest))}
 guide.querySelector('.definition div').append(pin)
 for(const btn of guide.querySelectorAll('[data-concept]'))btn.onclick=()=>conceptDetail(btn.dataset.concept)
 const target=guide.querySelector('.mentions')
 try{
   const rows=await loadIndex(),pattern=conceptPattern(term)
   const matches=new Map()
   for(const row of rows){
     if(typeof row.book!=='string'||row.text.length<12)continue
     const hit=pattern.exec(row.text)
     if(!hit)continue
     const prev=matches.get(row.book)
     if(prev&&prev.text.length>=42)continue
     matches.set(row.book,{...row,at:hit.index})
   }
   target.innerHTML=[...matches.values()].map(({book,id,text,at})=>{
     const b=books.find(b=>b.key===book)
     return '<a href="'+read(b)+'/'+id+'"><strong>'+safe(b.title)+'</strong><span>'+
       (at>25?'…':'')+safe(text.slice(Math.max(0,at-25),at+58))+(at+58<text.length?'…':'')+'</span></a>'
   }).join('')||'<p>暂无其他段落。</p>'
 }catch{target.textContent='未能加载全文索引，请联网后重试。'}
}
