// Term, Chinese label, definition, example, lesson, map node, related concepts.
const lexicon=[
 ['RAG','检索增强生成','先从外部资料找出相关段落，再让模型结合这些证据回答。','客服先查退货条款，再解释运费由谁承担。','2.4','rag','Embedding Rerank'],
 ['Embedding','向量表示','把文本或图片编码成一组数字，方便按含义比较相似度。','搜「能换时间吗」，也能找到写着「改期」的条款。','2.4','rag','RAG Rerank'],
 ['Rerank','重排序','对第一轮找回的候选逐一判断相关性，把更合适的证据排在前面。','同一政策有三个版本，优先展示适用于提问地区的条款。','2.4','rag','RAG Recall'],
 ['Agent','智能体','围绕目标选择下一步，调用工具，根据返回结果继续行动。','测试失败后读报错、定位代码、修改并重新运行测试。','3.1','agent','Harness MCP Skill'],
 ['Harness','执行框架','负责给模型准备上下文，安排工具执行、权限检查与失败恢复。','模型提出退款，系统先检查订单归属和授权额度。','3.4','harness','Agent Runtime MCP'],
 ['Runtime','运行时','负责启动、推进和结束一次任务的执行环境。','长任务中断后，从上个已完成步骤继续。','3.4','harness','Harness Agent'],
 ['MCP','模型上下文协议','约定应用怎样发现和使用外部服务提供的工具、资料与提示。','同一个资料服务可以接入多个支持协议的助手。','3.1','agent','Tool Skill Agent'],
 ['Tool','工具','应用提供的、可由模型请求执行的一项操作。','通过订单编号查询物流。','3.1','agent','MCP Skill'],
 ['Skill','技能','把一类任务的步骤、示例和可复用脚本组织起来，按需调用。','每次发布前自动检查版本号、整理更新说明。','1.4','general','MCP Tool'],
 ['Prompt','提示词','发给模型的任务说明，通常包括目标、材料、约束和输出要求。','把会议对话整理为负责人、行动和截止日三列。','2.3','prompt','LLM RAG'],
 ['LLM','大语言模型','在大量文本上训练，通过上下文预测后续内容的模型。','同一份资料可以用来生成摘要、回答追问或提取字段。','2.2','llm','Token Prompt'],
 ['Token','词元','模型处理文本的基本单位，可能是字、词的一部分或符号。','长文档占用更多上下文，也会影响输入费用。','2.2','llm','LLM Prompt'],
 ['Precision','查准率','被系统选中的结果里，真正符合条件的比例。','挑出十张照片，八张确实有猫，查准率是 80%。','2.1','tech','Recall'],
 ['Recall','查全率','所有符合条件的结果中，系统找到了多少。','共有二十张猫照，找到八张，查全率是 40%。','2.1','tech','Precision RAG'],
 ['PMF','产品与市场匹配','一群有相似需求的人持续选择这款产品解决问题。','第二次办活动时，主办方仍主动使用同一个邀请函工具。','4.6','biz','MVP ROI'],
 ['MVP','最小可行产品','让用户完成关键任务、验证核心假设的最小产品版本。','先让用户上传资料做核对，验证省时后再接入多个数据源。','7.5','use','PMF'],
 ['ROI','投资回报率','用净收益除以投入成本，比较同一时间范围内的回报。','投入一万元，节省一万三千元，净回报率为 30%。','4.6','growth','PMF'],
 ['SFT','监督微调','用示范输入和理想输出训练模型复现一种做法。','用人工整理过的会议纪要示范怎样标记待定事项。','train','train','DPO GRPO'],
 ['DPO','直接偏好优化','用同一输入下较好与较差的回答配对，训练模型偏向更合意的回答。','在两封客服回复中，优先选引用正确条款的那封。','train','train','SFT GRPO'],
 ['GRPO','群体相对策略优化','给同一道题生成多份答案，根据组内相对奖励调整模型生成策略。','对同一道编程题采样多个解法，比较各自通过的测试。','train','train','SFT DPO'],
 ['Golden Set','基准样例集','一批有明确预期或判分说明的样本，可反复比较不同版本。','每次改动后重跑曾经错派的会议任务。','5.3','eval','Precision Recall']
]
function termHref(dest){
 if(dest==='train')return read(nodeBook(dest))+'/9'
 const b=data.chapters[Number(dest[0])]
 return read(b)+'/'+b.sections.findIndex(([,t])=>t.startsWith(dest+' '))
}
const popup=$('#term-pop')
let termTimer,anchorTerm,termY
function hideTerm(){
 clearTimeout(termTimer);popup.hidden=true
}
function delayHide(){termTimer=setTimeout(hideTerm,210)}
function explain(word,anchor){
 const [key,name,meaning,example,dest,node,related]=lexicon.find(row=>row[0]===word)
 clearTimeout(termTimer)
 anchorTerm=anchor
 termY=window.scrollY
 popup.innerHTML='<button class="dismiss" aria-label="关闭释义">×</button><strong>'+key+' · '+name+'</strong><p>'+meaning+'</p><p>例如：'+example+'</p><div>'+related.split(' ').map(k=>'<button data-related="'+k+'">'+k+'</button>').join('')+'</div><a href="'+termHref(dest)+'">'+(dest==='train'?'阅读后训练专题':'阅读 '+dest+' 节')+'</a><a href="#focus/'+node+'">图谱定位</a><button class="term-card">保存卡片</button>'
 popup.querySelector('.term-card').insertAdjacentHTML('beforebegin','<button class="references">关联段落与练习</button>')
 popup.querySelector('.term-card').insertAdjacentHTML('beforebegin','<button class="pin-term">浮窗阅读</button>')
 popup.hidden=false
 const box=anchor.getBoundingClientRect()
 popup.style.left=Math.max(8,Math.min(innerWidth-popup.offsetWidth-8,box.left-14))+'px'
 popup.style.top=Math.max(8,box.bottom+popup.offsetHeight+14<innerHeight?box.bottom+7:box.top-popup.offsetHeight-7)+'px'
 popup.onclick=e=>{
   const k=e.target.dataset.related
   if(k)explain(k,anchor)
   else if(e.target.matches('.references'))conceptDetail(key)
   else if(e.target.matches('.pin-term')){hideTerm();pinLink(termHref(dest))}
   else if(e.target.matches('.term-card'))makeCard(key+' · '+name,meaning+'\n\n例如：'+example,'概念词典')
   else if(e.target.closest('a,.dismiss'))hideTerm()
 }
}
popup.onpointerenter=()=>clearTimeout(termTimer)
popup.onpointerleave=delayHide
popup.onfocusin=()=>clearTimeout(termTimer)
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#term-pop,.term'))hideTerm()})
window.addEventListener('scroll',()=>{if(!popup.hidden&&Math.abs(window.scrollY-termY)>5)hideTerm()},{passive:true})
function annotateTerms(article){
 const words=new Map(lexicon.map(row=>[row[0].toLowerCase(),row[0]]))
 const pattern=new RegExp('\\b('+[...words.keys()].join('|')+')\\b','gi')
 const used=new Set()
 const walker=document.createTreeWalker(article,NodeFilter.SHOW_TEXT)
 const parts=[]
 while(walker.nextNode()){
   const part=walker.currentNode
   if(part.parentElement.closest('p,li,td')&&!part.parentElement.closest('a,button,pre,code,mark,.term'))parts.push(part)
 }
 for(const part of parts){
   const section=part.parentElement.closest('[data-section]')?.dataset.section||''
   const matches=[...part.data.matchAll(pattern)].filter((m,i,all)=>all.findIndex(x=>x[0].toLowerCase()===m[0].toLowerCase())===i)
   for(const m of matches.reverse()){
     const key=words.get(m[0].toLowerCase())
     if(used.has(section+key))continue
     used.add(section+key)
     const span=document.createElement('span')
     span.className='term';span.tabIndex=0;span.setAttribute('role','button')
     span.textContent=m[0]
     const end=part.splitText(m.index)
     end.splitText(m[0].length);end.replaceWith(span)
     span.onpointerenter=e=>{
       if(e.pointerType!=='mouse'||e.buttons)return
       clearTimeout(termTimer)
       termTimer=setTimeout(()=>{if(getSelection().isCollapsed)explain(key,span)},270)
     }
     span.onpointerleave=delayHide
     span.onclick=()=>{if(getSelection().isCollapsed&&!span.closest('mark'))explain(key,span)}
     span.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();explain(key,span);popup.querySelector('button').focus()}}
   }
 }
}
function shareLink(hash){
 const url=new URL('.',location.href)
 url.hash=hash
 navigator.clipboard?.writeText(url.href).then(()=>study.notify('已复制链接'),()=>prompt('复制链接',url.href))??prompt('复制链接',url.href)
}
// Draw text locally. Long selections grow vertically instead of being cut off.
function makeCard(title,text,source){
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')
 const wrap=(value,font)=>{
   ctx.font=font
   const lines=[]
   for(const para of value.split('\n')){
     let line=''
     for(const ch of para){
       if(ctx.measureText(line+ch).width>850){lines.push(line);line=''}
       line+=ch
     }
     lines.push(line)
   }
   return lines
 }
 const heading='bold 48px Georgia, "Songti SC", serif',font='36px "Songti SC", serif'
 const heads=wrap(title,heading),lines=wrap(text,font)
 const height=410+heads.length*72+lines.length*59
 if(height>14500)return study.notify('这段文字太长，请缩短选区后再导出。')
 canvas.width=1080;canvas.height=Math.max(860,height)
 ctx.fillStyle='#fcf9ef';ctx.fillRect(0,0,1080,canvas.height)
 ctx.strokeStyle='#ad5438';ctx.lineWidth=2
 ctx.strokeRect(41,41,998,canvas.height-82)
 ctx.beginPath();ctx.arc(137,134,40,0,2*Math.PI);ctx.moveTo(137,78);ctx.lineTo(94,165);ctx.lineTo(180,165);ctx.closePath();ctx.moveTo(137,78);ctx.lineTo(137,189);ctx.stroke()
 ctx.font='30px Georgia, serif';ctx.fillStyle='#9b3c21';ctx.fillText('AI 产品大师课    /    AI Product Atlas',212,145)
 let y=265
 ctx.font=heading
 for(const line of heads){ctx.fillText(line,110,y);y+=72}
 ctx.fillStyle='#38332d';ctx.font=font;y+=18
 for(const line of lines){ctx.fillText(line,110,y);y+=59}
 ctx.fillStyle='#776b5c';ctx.font='26px Georgia, serif'
 ctx.fillText(source,110,canvas.height-154,855)
 ctx.fillText('sqs   ·   CC BY-NC-SA 4.0   ·   shiqishan319-glitch.github.io/AI-Product-Atlas',110,canvas.height-94,860)
 canvas.toBlob(blob=>{if(blob)study.download('知识卡片.png',blob,'image/png')})
}
function leaveReader(){
 gallery.close()
 document.body.classList.remove('focus-mode')
 hideTerm()
 $('#guide').close()
}
function readerPrefs(){
 const root=document.documentElement.style
 root.setProperty('--reading-size',(Number(get('font'))||18)+'px')
 root.setProperty('--leading',Number(get('leading'))||1.95)
}
function focusReading(){
 const on=document.body.classList.toggle('focus-mode')
 $('#focus-read').textContent=on?'退出专注':'专注阅读'
}
document.addEventListener('keydown',e=>{
 if(e.key!=='Escape'||$('dialog[open]'))return
 if(!popup.hidden){hideTerm();anchorTerm?.focus()}
 else if(document.body.classList.contains('focus-mode'))focusReading()
})
function notesInMargin(b){
 const rail=$('#margin')
 if(!rail)return
 rail.replaceChildren()
 for(const note of study.inks().filter(n=>n.book===b.key&&n.text)){
   const target=document.getElementById(note.id)
   if(!target)continue
   const button=document.createElement('button')
   button.textContent=note.text
   button.dataset.ref=note.id
   button.onclick=()=>study.edit(note)
   rail.append(button)
 }
}
function alignNotes(){
 const rail=$('#margin')
 if(!rail||!rail.offsetWidth)return
 const top=rail.getBoundingClientRect().top
 let bottom=0
 const list=[...rail.children].map(el=>[el,document.getElementById(el.dataset.ref)?.getBoundingClientRect().top-top]).sort((a,b)=>a[1]-b[1])
 for(const [btn,y] of list){btn.style.top=Math.max(0,y,bottom)+'px';bottom=btn.offsetTop+btn.offsetHeight+12}
}
const marginObserver=new ResizeObserver(alignNotes)
const chapterQuestions=[
 '如何安排自己的学习顺序？',
 '从回答问题到替人执行，用户把哪些决定交给了 AI？',
 '模型为什么会答错？什么时候需要检索、提示词或换模型？',
 '助手怎样规划、调用工具，又怎样知道任务已经完成？',
 '当结果存在不确定性，怎样写需求、控制风险并让用户接手？',
 '模型分数提高了，用户的任务也完成得更好吗？',
 '哪些偏好值得记？用户改了主意，助手怎样跟上？',
 '同一项模型能力放进不同业务，会改变哪一步？',
 '怎样把产品取舍、个人贡献和结果讲清楚？',
 '面对不同的面试追问，怎样用证据支撑自己的判断？'
]
function enhanceReader(b){
 readerPrefs()
 const a=$('article'),head=$('.reader-head')
 const node=atlasNodes.find(([id])=>nodeBook(id)===b)?.[0]||(b===data.chapters[0]?'root':'interview')
 const later=()=>get('later:'+b.key)==='1'
 head.querySelector('.mark-read').insertAdjacentHTML('beforebegin','<button id="later"></button><button id="reader-options">阅读设置</button><button id="focus-read">退出专注</button>')
 const show=()=>{$('#later').textContent=later()?'已加入稍后读':'稍后阅读';$('#later').setAttribute('aria-pressed',later())}
 show()
 $('#later').onclick=()=>{save('later:'+b.key,later()?'0':'1');show()}
 $('#focus-read').onclick=focusReading
 $('#reader-options').onclick=()=>{
   const el=showGuide('阅读设置','<label>字号<input type="range" min="15" max="26" name="font"><output></output></label><label>行距<input type="range" min="1.4" max="2.5" step=".05" name="leading"><output></output></label><button class="enter-focus">专注阅读</button><button class="copy-chapter">复制本篇链接</button>')
   el.querySelector('.enter-focus').onclick=()=>{el.close();focusReading();$('#focus-read').focus({preventScroll:true})}
   for(const slider of el.querySelectorAll('input')){
     slider.value=get(slider.name)||(slider.name==='font'?18:1.95)
     slider.oninput=()=>{slider.nextElementSibling.textContent=slider.value;save(slider.name,slider.value);readerPrefs()}
     slider.oninput()
   }
   el.querySelector('.copy-chapter').onclick=()=>{el.close();shareLink(read(b))}
 }
 $('.reading').insertAdjacentHTML('beforebegin','<div class="frontispiece" style="--dot:'+atlasGroups[nodeById.get(node)[4]]+'">'+studyIcon(node)+'<div><small>约 '+b.minutes+' 分钟</small><p>'+safe(b.intro||chapterQuestions[data.chapters.indexOf(b)])+'</p></div></div>')
 let section='intro'
 for(const part of a.children){
   if(/^s\d+$/.test(part.id))section=part.id
   part.dataset.section=section
 }
 for(const h of a.querySelectorAll('h1[id],h2[id]')){
   const btn=document.createElement('button')
   btn.className='copy-section'
   btn.setAttribute('aria-label','复制小节链接')
   btn.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 15l6-6M11 6l2-2a5 5 0 017 7l-3 3M13 18l-2 2a5 5 0 01-7-7l3-3"/></svg>'
   btn.onclick=()=>shareLink(read(b)+'/'+h.id.slice(1))
   h.append(btn)
   const pin=document.createElement('button')
   pin.className='pin-section'
   pin.title='浮窗阅读本节'
   pin.setAttribute('aria-label','浮窗阅读：'+b.sections[+h.id.slice(1)][1])
   pin.innerHTML=icon('pin')
   pin.onclick=()=>pinSection(b,+h.id.slice(1))
   h.append(pin)
 }
 annotateTerms(a)
 lessonPractice(a,b)
 browseImages(a)
 $('.reading').insertAdjacentHTML('beforeend','<div id="margin"></div>')
 marginObserver.disconnect()
 marginObserver.observe(a)
 notesInMargin(b);alignNotes()
 const related=(furtherReading[node]||[nodeById.get(node)[4],...atlasEdges.filter(edge=>edge.slice(0,2).includes(node)).map(([a,b])=>a===node?b:a),'eval','root']).map(nodeBook).filter(other=>other!==b)
 const links=[...new Set(related)].slice(0,3).map(other=>'<a href="'+read(other)+'">'+safe(other.title)+'</a>').join('')
 $('.reading').insertAdjacentHTML('afterend','<section class="further">'+pathFooter(b)+'<h2>延伸阅读</h2>'+links+'</section>')
}
function lessonPractice(article,b){
 const pool=data.cases.filter(q=>q.book===b.key)
 if(!pool.length)return
 for(const q of pool){
   if(!q.anchor)continue
   const anchor=article.querySelector('#'+CSS.escape(q.anchor))
   if(!anchor)continue
   const btn=document.createElement('button')
   btn.className='try-question'
   btn.setAttribute('aria-label','试着回答')
   btn.onclick=()=>session([q],false,true)
   const prompt=article.querySelector('[data-prompt="'+q.anchor+'"]')||anchor
   prompt.append(btn)
   answerToggle(article,prompt,q)
 }
 const strip=document.createElement('section')
 strip.className='lesson-practice'
 const count=Math.min(3,pool.length)
 strip.innerHTML='<strong>检验一下自己</strong><button>随机练 '+count+' 题</button><a href="#practice/book/'+encodeURIComponent(b.key)+'">全部练习 · '+pool.length+' 题</a>'
 strip.querySelector('button').onclick=()=>session(drawQuestions(pool,count),false,true)
 article.querySelector('.mark-read').before(strip)
}
