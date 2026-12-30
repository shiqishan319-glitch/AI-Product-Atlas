// Positions follow the lesson relationships; references use book keys, not catalog order.
const atlasNodes = [
 // key, title, x, y, group, reading key
 ['root','AI 产品',600,322,'root','01'],
 ['tech','技术基础',284,191,'tech','02'],
 ['llm','大语言模型',162,99,'tech','02'],
 ['prompt','Prompt',315,47,'tech','02'],
 ['rag','RAG 检索增强',101,211,'tech','02'],
 ['multi','多模态',226,309,'tech','02'],
 ['research','科研前沿',407,107,'tech','AI科研前沿热点阅读材料'],
 ['agent','Agent',604,126,'agent','03'],
 ['general','通用 Agent',496,40,'agent','通用Agent产品的发展'],
 ['harness','Harness',675,36,'agent','Agent Harness应知应会'],
 ['browser','浏览器操作',789,111,'agent','AI浏览器与Computer Use'],
 ['coding','AI Coding',405,225,'agent','AI Coding笔试心法'],
 ['enterprise','企业级 Agent',532,227,'agent','企业级AI Agent：从试点到真正落地'],
 ['design','产品设计',911,200,'design','04'],
 ['co','人机协作',957,62,'design','AI原生交互与人机协作'],
 ['memory','长期记忆',1090,120,'design','06'],
 ['mind','用户心理',1098,240,'design','AI产品背后的心理学'],
 ['companion','AI 陪伴',1043,341,'design','AI陪伴、社交与情感型产品'],
 ['create','创作工具',782,257,'design','AI创作工具产品的发展'],
 ['use','应用场景',907,443,'use','07'],
 ['search','AI 搜索',764,369,'use','AI搜索与知识工作'],
 ['edu','个性化教育',1104,447,'use','AI教育与个性化学习'],
 ['game','游戏与娱乐',1030,562,'use','AI游戏、互动娱乐与生成式世界'],
 ['hardware','环境智能',898,610,'use','AI硬件与环境智能（Ambient AI）'],
 ['robot','具身智能',773,567,'use','具身智能与机器人'],
 ['shop','智能电商',791,476,'use','AI Agent电商专项调研'],
 ['eval','评估与数据',582,496,'eval','05'],
 ['sim','用户模拟',678,601,'eval','User Simulation Agent专项调研'],
 ['error','错误分析',438,531,'eval','AI产品的错误分析与回归测试'],
 ['train','模型后训练',520,617,'eval','AI产品的数据工程与模型后训练'],
 ['biz','商业落地',266,464,'biz','AI产品的需求发现与PMF验证'],
 ['org','组织交付',105,389,'biz','AI产品的组织落地与商业交付'],
 ['growth','增长与变现',119,528,'biz','AI产品的增长、留存与商业化'],
 ['ads','广告与推荐',257,615,'biz','广告、推荐、达人数据平台'],
 ['interview','面试表达',352,565,'biz','08']
]
const atlasGroups = {
 root:'#39336e',
 tech:'#8855d9',
 agent:'#5264e8',
 design:'#079987',
 use:'#e78a2a',
 eval:'#da5085',
 biz:'#368ac9'
}
const manuscript = !new URLSearchParams(location.search).has('classic')
if(manuscript){
 document.documentElement.classList.add('manuscript')
 Object.assign(atlasGroups,{root:'#893d2b',tech:'#4c6376',agent:'#a24228',design:'#426859',use:'#90632c',eval:'#805263',biz:'#425a60'})
}
const atlasEdges = [
 ['root','tech','模型能做什么？'],['root','agent','怎样让 AI 执行任务？'],['root','design','人与 AI 怎样分工？'],
 ['root','use','哪些场景值得做？'],['root','eval','怎样判断产品变好了？'],['root','biz','需求能支撑一门生意吗？'],
 ['tech','llm','理解回答是怎样生成的'],['tech','prompt','用指令和示例描述任务'],['tech','rag','让回答有资料可查'],
 ['tech','multi','把图片和声音纳入输入'],['tech','research','跟踪新的模型能力'],['llm','prompt','输入怎样影响生成？'],
 ['llm','rag','为模型补充外部知识'],['tech','agent','从生成回答到调用工具'],
 ['agent','general','哪些任务可以交给通用助手？'],['agent','harness','谁来管理执行过程？'],['agent','browser','在网页上完成操作'],
 ['agent','coding','用代码和测试验证结果'],['agent','enterprise','把任务接进工作流程'],['harness','browser','界面变化后怎样恢复？'],
 ['general','harness','长任务要保存什么？'],['browser','co','哪些操作需要用户确认？'],
 ['design','co','选择人介入的时机'],['design','memory','下次使用要记住什么？'],['design','mind','用户为什么信任建议？'],
 ['design','companion','设计持续的关系体验'],['design','create','如何保留作者的控制权？'],['memory','companion','对话怎样跨天延续？'],
 ['mind','companion','依赖感从何而来？'],['agent','create','从起草到修改的任务拆解'],
 ['use','search','把检索结果变成答案'],['use','shop','把需求变成购买选择'],['use','edu','怎样给出恰当的提示？'],
 ['use','game','让角色回应玩家的选择'],['use','hardware','让设备感知周围环境'],['use','robot','将决策转为物理动作'],
 ['hardware','robot','怎样感知现实中的变化？'],['search','shop','搜索条件怎样影响购买？'],['companion','game','让角色记住过去的互动'],
 ['eval','sim','用模拟用户测试多轮交互'],['eval','error','从失败记录建立回归题'],['eval','train','让评测结果指导训练'],
 ['train','error','哪些错误值得补数据？'],['train','sim','让模型在模拟环境里练习'],['sim','mind','如何让模拟反映真实选择？'],
 ['eval','agent','检查任务是否真正完成'],['eval','biz','把任务效果换算成收益'],
 ['biz','org','把需求验证带进企业试点'],['biz','growth','从复用到付费'],['biz','ads','广告怎样衡量投入产出？'],
 ['biz','interview','如何讲清产品取舍？'],['growth','ads','估算获客成本和回本周期'],['org','enterprise','谁为交付结果负责？'],
 ['enterprise','error','失败后怎样复盘和修复？'],
 ['rag','prompt','检索到的资料怎样放进上下文？'],['rag','search','检索结果怎样变成可核查的答案？'],
 ['rag','eval','分别判断资料找得准不准、答案用得对不对'],['rag','train','缺的是资料，还是稳定执行的能力？'],
 ['coding','harness','怎样让代码修改经得起重复验证？'],['multi','hardware','摄像头和麦克风如何补充上下文？'],
 ['research','llm','推理模型把计算花在哪里？'],['memory','harness','长任务怎样保留必要状态？'],
 ['org','growth','怎样计算真实的交付成本？'],['edu','mind','什么时候给提示才能促进独立思考？'],
 ['create','co','如何让创作者保留修改权？'],['ads','eval','推荐是否真的带来了增量？'],
 ['interview','error','怎样用具体失败讲清迭代判断？'],['robot','game','怎样在模拟环境中验证行动？']
]

// Section numbers are the printed course numbers, independent of sidebar order.
const readingPaths={
 root:['1.1','1.3'],tech:['2.1','2.2','2.6'],llm:['2.2','2.6'],prompt:['2.3'],rag:['2.4','2.7'],multi:['2.5'],research:['2.2','2.5'],
 agent:['3.1','3.2','3.3','3.4'],general:['1.4','3.1'],harness:['3.4','6.3'],browser:['3.1','4.4'],coding:['7.3'],enterprise:['7.2','4.4'],
 design:['4.1','4.3','4.5'],co:['4.5','4.4'],memory:['6.1','6.3','6.6'],mind:['4.2','4.5'],companion:['6.7','4.7'],create:['7.2','4.5'],
 use:['7.1','7.5','7.7'],search:['2.4','7.6'],edu:['4.5','5.2'],game:['2.5','6.1'],hardware:['2.5','7.4'],robot:['2.5','5.7'],shop:['7.5','7.6'],
 eval:['5.2','5.3','5.7'],sim:['5.7','5.3'],error:['5.6','5.3'],train:['5.4','2.2'],
 biz:['4.6','7.1'],org:['5.2','7.2'],growth:['4.6','5.2'],ads:['7.7'],interview:['8.2','8.4','9.1']
}
const furtherReading={
 root:['general','biz'],tech:['research','train'],llm:['research','train'],prompt:['create','harness'],rag:['search'],multi:['create','hardware'],
 agent:['general','harness','enterprise','browser','coding'],design:['co','mind','create','companion'],memory:['companion','harness'],
 use:['search','shop','edu','game','hardware','robot'],eval:['error','sim','train'],biz:['growth','org','ads'],interview:['org','general']
}
function studyIcon(id){
 return '<svg class="study-icon" aria-hidden="true" viewBox="0 0 100 100" fill="none"><use href="studies.svg#'+id+'"/></svg>'
}
// Short margin notes resolve against real headings, so a reordered book
// keeps its deep links. A third value switches to another node's book.
const leafNotes={
 root:[['产品形态','1.1 '],['产品全景','1.3 '],['案例拆解','1.4 ']],
 tech:[['机器学习','2.1 '],['模型选型','2.6 '],['技术栈','2.7 ']],
 llm:[['生成原理','2.2 '],['推理模型','一、推理模型','research'],['模型对齐','十一、对齐','research']],
 prompt:[['提示词工程','2.3 '],['上下文工程','2.1 上下文','harness']],
 rag:[['检索增强','2.4 '],['企业知识库','企业知识库的','search']],
 multi:[['多模态原生','五、多模态','research'],['语音与视觉','语音加上眼睛','co']],
 research:[['世界模型','七、世界模型'],['交互视频','九、可交互'],['AI 科研','十、AI']],
 agent:[['意图识别','3.2 '],['多智能体','3.3 '],['运行时','3.4 ']],
 general:[['研究型助手','1.2 研究型'],['常驻助手','1.5 常驻'],['MCP 与 A2A','开放协议']],
 harness:[['工具设计','2.2 工具'],['上下文工程','2.1 上下文'],['权限与安全','1.7 权限']],
 browser:[['屏幕理解','二、模型'],['操作反馈','2.2 从知道'],['用户接管','3.2 用户']],
 coding:[['评分标准','2.1 我们'],['指令设计','三、常用指令'],['常见错误','四、常见']],
 enterprise:[['审批设计','2.2 让审批'],['权限回收','3.3 周五'],['试点落地','四、为什么']],
 design:[['体验区间','4.3 '],['兜底设计','4.4 '],['安全与合规','4.7 ']],
 co:[['对话框与画布','一、四种界面'],['进度反馈','进度：'],['撤销操作','撤销：']],
 memory:[['记忆分类','6.2 '],['多智能体记忆','6.4 '],['记忆评估','6.6 ']],
 mind:[['接受建议','2.2 用户'],['作者感','3.1 「写得'],['拟人化','1.2 为什么']],
 companion:[['记忆时机','2.2 记住'],['群聊参与','3.2 群聊'],['结束对话','4.2 设计']],
 create:[['图像编辑','一、图像'],['视频生成','二、视频'],['AI 写作','五、AI 写作']],
 use:[['语音交互','7.4 '],['场景设计','7.5 '],['搜广推','7.7 ']],
 search:[['搜索评估','怎么评估'],['研究报告','四、研究报告'],['知识库','五、知识库']],
 edu:[['误解诊断','2.1 设计'],['撤回提示','2.2 让提示'],['延迟测试','3.2 为什么']],
 game:[['角色设定','2.1 写角色'],['生成式世界','三、当世界'],['对照试玩','4.1 给渡口']],
 hardware:[['端侧决策','2.2 哪些'],['打断时机','三、什么时候'],['旁人隐私','3.2 设备']],
 robot:[['指令到动作','二、机器人'],['现场泛化','3.1 把'],['人工接管','4.2 谁在']],
 shop:[['视觉搜索','2.1 对话式'],['购物车组合','2.2 购物车'],['旅行与酒店','2.3 旅行']],
 eval:[['指标体系','5.2 '],['线上实验','5.3 '],['数据飞轮','5.4 ']],
 sim:[['人物差异','2.3 人物'],['独立回答与讨论','3.3 多个'],['行为校准','4.2 行为']],
 error:[['请求对照','2.1 把两次'],['运行记录','2.4 面对'],['回归测试','三、用八段']],
 train:[['标注分歧','2.3 两位'],['合成数据','3.3 没那么'],['环境训练','3.4 让 Agent']],
 biz:[['需求访谈','1.2 接下来'],['最小实验','三、两周'],['验证需求','四、怎样判断']],
 org:[['驻场工程师','2.3 驻场'],['试点验收','三、试点'],['投资回报','3.3 一笔']],
 growth:[['首次价值','1.2 第一次'],['留存分析','二、留存'],['付费设计','三、向用户']],
 ads:[['推荐系统','1.1 推荐'],['达人营销','1.3 达人'],['度量与归因','1.4 度量']],
 interview:[['题型识别','8.1 '],['组织回答','8.2 '],['行为面试','8.4 ']]
}
function leafLinks(n,nodes,panel){
 return leafNotes[n.id].flatMap(([name,prefix,source])=>{
   const book=source?nodes.get(source).book:n.book
   const i=book.sections.findIndex(([,title])=>title.startsWith(prefix))
   if(i<0||panel?.querySelector('a[href="'+read(book)+'/'+i+'"]'))return []
   const title=book.title+' · '+book.sections[i][1]
   return ['<a href="'+read(book)+'/'+i+'/'+n.id+'" aria-label="'+safe(name+'，'+title).replaceAll('"','&quot;')+'">'+name+'</a>']
 }).join('')
}
function materials(n,nodes){
 const sections=readingPaths[n.id].map(code=>{
   const book=data.chapters[+code.split('.')[0]]
   const i=book.sections.findIndex(([,title])=>title.startsWith(code+' '))
   return '<a class="section-link" href="'+read(book)+'/'+i+'"><small>'+code+'</small>'+safe(book.sections[i][1].slice(code.length+1))+'</a>'
 })
 const topics=(furtherReading[n.id]||[]).map(id=>nodes.get(id))
 const topicLinks=topics.map(({book,id,color})=>'<a class="topic-link" style="--dot:'+color+'" href="'+read(book)+'">'+studyIcon(id)+safe(book.title)+'</a>')
 const last=n.id==='root'&&books.find(b=>b.key===get('last'))
 const primary=n.book
 const count=forNode(n.id).length
 const scope=n.id
 const topical=primary.group!=='主课'
 const chapterLinks=topical?primary.sections.flatMap(([level,title],i)=>
   level==='h1'&&/^[一二三四五六七八九十]+、/.test(title)
    ?['<a class="section-link" href="'+read(primary)+'/'+i+'">'+safe(title)+'</a>']:[]
 ).join(''):''
 const direct=!topical&&!n.hub&&n.id!=='interview'&&n.id!=='memory'
 const target=direct?readingPaths[n.id][0]:null
 const section=primary.sections.findIndex(([,s])=>s.startsWith(target+' '))
 const start=direct?read(primary)+'/'+section:read(primary)
 const title=direct?primary.sections[section][1]:primary.title.replace(/^第.章 /,'')
 const intro=({
   llm:'模型怎样接着上文生成下一个词元？从生成原理看懂它擅长什么，什么时候会出错。',
   prompt:'拿同一个任务练习写指令、给示例、组织材料，观察回答会怎样变化。',
   rag:'资料找错了，和找对资料却答错了，分别该从哪一步查起？',
   multi:'从语音、图片到视频，看看模型怎样把不同形式的输入联系起来。'
 })[n.id]||primary.intro||desc[data.chapters.indexOf(primary)-1]
 return '<div class="panel-head"><h2>'+n.name+'</h2><button class="close-map" aria-label="关闭详情">×</button></div>'+
   '<p class="node-intro">'+safe(intro)+'</p>'+
   '<a class="map-read" href="'+start+'">'+icon('book')+'<span>'+(direct?'阅读本节':topical?'阅读专题':'阅读主课')+' · '+safe(title)+'</span></a>'+
   (last&&last!==primary?'<a class="resume" href="'+read(last)+'">继续阅读 · '+safe(last.title)+'</a>':'')+
   (count?'<a class="challenge" href="#practice/node/'+scope+'">相关自测 <span>'+count+' 题</span></a>':'')+
   (chapterLinks?'<h3>专题章节</h3>'+chapterLinks:'')+
   (direct?'<a class="resume" href="'+read(primary)+'">'+safe(primary.title)+'</a>'+sections.slice(1).join(''):'<h3>主课章节</h3>'+sections.join(''))+
   (topicLinks.length?'<h3>专题阅读</h3>'+topicLinks.join(''):'')+
   (n.id==='interview'?'<a class="topic-link" href="'+read(data.chapters[9])+'">第九章 · 产品面试分类练习</a>':'')+
   '<h3>关联知识</h3>'+n.links.map(({node,why})=>'<button class="related" data-node="'+node.id+'" style="--dot:'+node.color+'"><b>'+node.name+'</b><span>'+why+'</span></button>').join('')
}

let atlas
function showMap(id){
 if(!atlas)atlas=buildAtlas()
 atlas(id)
}
function buildAtlas(){
 const view=$('#viewport'),plane=$('#plane'),panel=$('#inspector')
 const nodes=new Map(atlasNodes.map(([id,name,x,y,group,key])=>{
   const book=books.find(b=>b.key===key||b.key.startsWith(key+'-'))
   return [id,{id,name,x,y,group,book,color:atlasGroups[group],hub:id===group,links:[]}]
 }))
 // The overview stays a tree. A selected point is the centre of its own network.
 for(const [from,to,why] of atlasEdges){
   const a=nodes.get(from),b=nodes.get(to)
   a.links.push({node:b,why});b.links.push({node:a,why})
 }
 const edges=[]
 for(const b of nodes.values()){
   if(b.id==='root')continue
   const a=nodes.get(b.hub?'root':b.group)
   b.parent=a
   edges.push({a,b,kind:b.hub?'stem':'branch'})
 }
 plane.innerHTML='<svg aria-hidden="true" class="wires"></svg>'
 let lines=d3.select('.wires').selectAll('path'),drawn=edges
 const wideButton=document.createElement('button')
 wideButton.id='wide-map';wideButton.textContent='超广角'
 $('#zoom').append(wideButton)
 const layer=d3.select(view),buttons=$$('#zoom button')
 const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)')
 let current,wide=false
 function wideLayout(w,h){
   // Each domain gets one branch and a column of chapter links.
   const groups=[...nodes.values()].filter(n=>n.hub&&n.id!=='root')
   const portrait=w<h
   const cols=portrait?2:3
   const rows=groups.length/cols
   const cw=480,ch=410
   const sx=Math.min((w-22)/(cols*cw),1.2),sy=Math.min((h-32)/(rows*ch+110),1.22)
   const scale=Math.min(sx,sy*1.42)
   const originX=w/2-cols*cw*sx/2,originY=h/2-(rows*ch+110)*sy/2+110*sy
   function place(n,x,y){
     n.cx=originX+x*sx;n.cy=originY+y*sy
     n.el.hidden=false
     n.el.classList.remove('main-node','satellite')
     n.el.classList.toggle('hub',n.hub)
     n.el.classList.toggle('origin',n.id==='root')
     n.el.style.left=n.cx+'px';n.el.style.top=n.cy+'px'
     n.branch.hidden=false
     n.branch.classList.remove('left-side')
     n.branch.style.cssText='--branch:'+n.color+';left:'+(n.cx+(n.hub?195:172)*sx)+'px;top:'+n.cy+'px;transform:translateY(-50%) scale('+scale+')'
   }
   plane.style.setProperty('--fit',scale)
   place(nodes.get('root'),cols*cw/2-152,-52)
   groups.forEach((hub,i)=>{
     const x=i%cols*cw,y=Math.floor(i/cols)*ch
     place(hub,x+55,y+44)
     const children=[...nodes.values()].filter(n=>n.parent===hub)
     children.forEach((n,j)=>place(n,x+78,y+111+j*55))
   })
   lines.style('display',null).attr('d',({a,b})=>{
     const x=a.id==='root'?b.cx-44*sx:a.cx-10*sx
     if(a.id==='root')return 'M'+a.cx+','+a.cy+' V'+originY+' H'+x+' V'+b.cy+' H'+b.cx
     return 'M'+a.cx+','+a.cy+' H'+x+' V'+b.cy+' H'+b.cx
   })
 }
 const camera=d3.zoom().clickDistance(5).scaleExtent([.65,3])
   .on('zoom',({transform:t})=>{
     plane.style.transform='translate('+t.x+'px,'+t.y+'px) scale('+t.k+')'
     buttons[1].textContent=Math.round(t.k*100)+'%'
     buttons[0].disabled=t.k<=.65;buttons[2].disabled=t.k>=camera.scaleExtent()[1]
   })
 layer.call(camera).on('dblclick.zoom',null)
 function layout(){
   resumeLinks()
   const w=view.clientWidth,h=view.clientHeight
   if(!w||!h)return
   resetBranch()
   const local=!!current
   const showLeaves=local&&!matchMedia('(hover: none)').matches
   // Fit both levels into the overview. Rotate the tree on tall screens, not the labels.
   const portrait=!local&&h>w*1.22
   const focus=current||nodes.get('root')
   const visible=local?[focus,...focus.links.map(l=>l.node)]:[...nodes.values()]
   drawn=local?focus.links.map(({node})=>({a:focus,b:node,kind:'branch'})):edges
   lines=d3.select('.wires').selectAll('path').data(drawn).join('path')
     .attr('class',e=>e.kind).attr('stroke',e=>e.b.color)
   const broad=wide&&!local
   wideButton.hidden=local||/^#(path|mastery)/.test(location.hash)
   wideButton.setAttribute('aria-pressed',broad)
   wideButton.textContent=broad?'标准视图':'超广角'
   view.classList.toggle('wide',broad)
   camera.scaleExtent([.65,broad?7:3])
   $('#overview').hidden=!current
   view.classList.toggle('local',local)
   layer.interrupt().call(camera.transform,d3.zoomIdentity)
   if(broad){
     wideLayout(w,h)
     prevSize=w+':'+h
     highlight(null)
     return
   }
   for(const n of nodes.values())n.branch.style.removeProperty('transform')
   const across=portrait?h:w,depth=portrait?w:h
   const base=Math.min(across/1200,depth/680,1.45)
   const fit=local?1:Math.min(1,base*1.29)
   plane.style.setProperty('--fit',fit)
   const curve=d3.linkHorizontal().x(p=>p.cx).y(p=>p.cy)
   const vertical=d3.linkVertical().x(p=>p.cx).y(p=>p.cy)
   const radiusX=Math.min(w*.39,w/2-(innerWidth<781?54:76),420), radiusY=Math.min(h/2-(w<370?57:innerWidth<781?43:56),275)
   const ring=visible.slice(1)
   if(local&&w<540&&ring.length>6)ring.splice(6).forEach(n=>visible.splice(visible.indexOf(n),1))
   // On very small phones extra links remain available in the detail sheet.
   const tight=w<370&&current

   for(const n of nodes.values()){
     const on=visible.includes(n),i=ring.indexOf(n)
     n.el.hidden=!on
     n.branch.hidden=!on||!showLeaves
     if(!on)continue
     let dx=0,dy=0
     if(!local){
       const x=(n.x-600)*Math.min(across/1200,base*1.23)
       const y=(n.y-340)*Math.min(depth/680,base*1.3)
       dx=portrait?-y:x
       dy=portrait?x:y
       if(portrait){
         if(n.id==='enterprise')dy-=base*42
         if(n.id==='general'||n.id==='harness')dx-=base*28
       }else if(n.id==='enterprise')dy-=base*15
     }else if(i>=0){
       const a=i*2*Math.PI/ring.length-Math.PI/2
       dx=radiusX*Math.cos(a)
       dy=radiusY*Math.sin(a)
       if(tight&&ring.length>=6){
         const place=[0,1,2,5,8,7,6,3][i]
         if(place===undefined){n.el.hidden=true;continue}
         dx=(place%3-1)*radiusX
         dy=(Math.floor(place/3)-1)*radiusY
       }
     }
     n.cx=w/2+dx;n.cy=h/2+dy
     n.el.classList.toggle('main-node',local&&n===focus)
     n.el.classList.toggle('satellite',local&&n!==focus)
     n.el.classList.toggle('hub',local?n===focus:n.hub)
     n.el.classList.toggle('origin',local?n===focus:n.id==='root')
     n.el.style.left=n.cx+'px'
     n.el.style.top=n.cy+'px'
   }
   // Bend the main branches away from Coding, creation and search.
   const bends={tech:.19,design:.16,use:-.24}
   lines.style('display',e=>(e.a.el.hidden||e.b.el.hidden||local&&e.a!==focus&&e.b!==focus)?'none':null)
   lines.attr('d',({a,b})=>{
     if(a.el.hidden||b.el.hidden)return null
     const line={source:a,target:b}
     if(manuscript&&!local){
       const dx=b.cx-a.cx,dy=b.cy-a.cy
       const bend=a.id==='root'?(bends[b.id]??.03)
         :(a.id.charCodeAt(0)%2 ? .09 : -.09)
       return 'M'+a.cx+','+a.cy+' Q'+[(a.cx+b.cx)/2+dy*bend,(a.cy+b.cy)/2-dx*bend,b.cx,b.cy].join(' ')
     }
     if(local)return 'M'+a.cx+','+a.cy+' Q'+((a.cx+b.cx)/2+(a.cy-b.cy)*.08)+','+((a.cy+b.cy)/2+(b.cx-a.cx)*.08)+' '+b.cx+','+b.cy
     return Math.abs(b.cx-a.cx)>Math.abs(b.cy-a.cy)?curve(line):vertical(line)
   })
   prevSize=w+':'+h
   highlight(current)
 }
 function highlight(node){
   const onBranch=e=>e.a===node||e.b===node||!current&&e.b===node?.parent
   const near=new Set([node])
   if(node)for(const edge of drawn.filter(onBranch)){
     near.add(edge.a);near.add(edge.b)
   }
   for(const n of nodes.values()){
     n.el.classList.toggle('dim',!!node&&!near.has(n))
     n.el.classList.toggle('chosen',node===n)
   }
   lines.classed('lit',e=>!!node&&onBranch(e)).classed('dim',e=>!!node&&!onBranch(e))
 }
 let preview,exitTimer,pending,enterTimer
 function cancelExit(){
   clearTimeout(exitTimer)
   exitTimer=null
 }
 function cancelHover(){
   clearTimeout(enterTimer)
   pending=null
 }
 function resetBranch(){
   cancelHover()
   cancelExit()
   preview?.branch.classList.remove('expanded')
   preview=null
   highlight(current)
 }
 function placeBranch(n){
   const branch=n.branch
   const width=branch.offsetWidth,height=branch.offsetHeight
   const bounds=view.getBoundingClientRect(),origin=plane.getBoundingClientRect()
   const k=d3.zoomTransform(view).k
   const left=(bounds.left-origin.left)/k,top=(bounds.top-origin.top)/k
   const right=left+bounds.width/k,bottom=top+bounds.height/k
   const obstacles=[]
   const avoid=[...plane.querySelectorAll('.vertex:not([hidden]) span,.vertex:not([hidden]) i')]
   if(!current)avoid.push($('#map-top'),$('#all-topics'))
   const gap=current||view.clientWidth>=1000?4:view.clientWidth<900?0:1
   for(const el of avoid){
     const r=el.getBoundingClientRect()
     obstacles.push([(r.left-origin.left)/k-gap,(r.top-origin.top)/k-gap,(r.right-origin.left)/k+gap,(r.bottom-origin.top)/k+gap])
   }
   const x=n.cx,y=n.cy,side=x>view.clientWidth/2?1:-1
   const radius=n.el.getBoundingClientRect().width/(2*k)
   let best
   // Try both sides, then above or below, packing into actual gaps between labels.
   const pad=3
   const minX=Math.max(left+pad,x-205-width),maxX=Math.min(right-width-pad,x+205)
   const minY=Math.max(top+pad,y-height-142),maxY=Math.min(bottom-height-pad,y+142)
   const xs=[x+radius+21,x-radius-21-width,x-width/2,minX,maxX]
   const ys=[y-height/2,y-radius-height-16,y+radius+36,minY,maxY]
   for(const [l,t,r,b] of obstacles){
     if(l>maxX+width||r<minX||t>maxY+height||b<minY)continue
     xs.push(l-width-2,r+2)
     ys.push(t-height-2,b+2)
   }
   for(const bx of xs){
     if(bx<minX||bx>maxX)continue
     for(const by of ys){
       if(by<minY||by>maxY)continue
       const dir=bx+width/2>x?1:-1
       const dx=(bx+(dir<0?width:0)-x)*dir,dy=by+height/2-y
       const score=Math.abs(dx-radius-21)+Math.abs(dy)*.7+(dir!==side?10:0)+(dx<radius?28:0)
       if(best&&best.score<=score)continue
       if(obstacles.some(([l,t,r,b])=>bx<r&&bx+width>l&&by<b&&by+height>t))continue
       best={bx,by,score,dir}
     }
   }
   // In a dense neighbourhood, keep shortcuts beside their parent over the faded background.
   if(!best){
     const dir=x+radius+width+12<right?1:-1
     const title=n.el.querySelector('span').getBoundingClientRect()
     const bx=dir>0?(title.right-origin.left)/k+6:(title.left-origin.left)/k-width-6
     best={dir,bx,by:Math.max(top,Math.min(bottom-height,y-height/2))}
   }
   const {bx,by,dir}=best
   branch.style.left=bx+'px'
   branch.style.top=by+'px'
   branch.classList.toggle('left-side',dir<0)
   const end=dir<0?width:0
   const angle=Math.atan2(by+height/2-y,bx+end-x)
   const start=x-bx+Math.cos(angle)*radius*.72,sy=y-by+Math.sin(angle)*radius*.72
   for(const [i,line] of [...branch.querySelectorAll('path')].entries()){
     const ey=(i+.5)*height/(branch.children.length-1)
     line.setAttribute('d','M'+start+','+sy+' C'+[start+dir*13,sy,end-dir*16,ey,end,ey].join(' '))
   }
 }
 function reveal(n){
   cancelHover()
   cancelExit()
   if(preview===n)return
   preview?.branch.classList.remove('expanded')
   preview=n
   if(!n.branch.hidden&&!view.classList.contains('wide')){
     placeBranch(n)
     n.branch.classList.add('expanded')
   }
   highlight(n)
 }
 // Only the detail view needs a pause before opening its chapter links.
 function hover(n){
   if(pending===n)return
   cancelHover()
   if(preview===n){cancelExit();return}
   pending=n
   enterTimer=setTimeout(()=>reveal(n),110)
 }
 function leave(n){
   if(pending===n){
     cancelHover()
     n=preview
   }
   if(!n||preview!==n||exitTimer)return
   exitTimer=setTimeout(()=>{
     exitTimer=null
     if(pending||preview!==n||n.branch.matches(':focus-within,:hover')||n.el.matches(':focus-visible,:hover'))return
     resetBranch()
   },n.branch.hidden?165:200)
 }
 // Preview nearby nodes while crossing the gaps. Only actual buttons accept clicks.
 const byButton=new Map()
 view.onpointermove=e=>{
   if(current||wide||e.buttons||e.pointerType!=='mouse')return
   const direct=byButton.get(e.target.closest('.vertex'))
   if(direct)return reveal(direct)
   const zoom=d3.zoomTransform(view)
   const [x,y]=zoom.invert(d3.pointer(e,view))
   let closest,score=Infinity
   for(const n of nodes.values()){
     const distance=Math.hypot(x-n.cx,y-n.cy)*zoom.k
     const radius=(n.hub?72:54)*Math.min(zoom.k,1.3)
     // A small preference for the current node prevents jitter on a boundary.
     const d=distance-(n===preview?9:0)
     if(d<radius&&d<score){closest=n;score=d}
   }
   if(closest)reveal(closest)
   else leave(preview)
 }
 view.onpointerleave=()=>{if(!current)leave(preview)}
 function select(n,focus=false){
   const prev=current
   current=n
   const mode=/^#(path\/[0-4]|mastery)$/.test(location.hash)?location.hash:null
   const returnTo=mode||history.state?.returnTo
   const hash=n?'#home/'+n.id:(wide?'#wide':returnTo||'#home')
   if(location.hash!==hash)history.replaceState(n&&returnTo?{returnTo}:null,'',hash)
   panel.hidden=!n
   applyMapMode()
   layout()
   if(!reducedMotion.matches){
     if(prev?.group!==n?.group)plane.animate([{opacity:.55},{opacity:1}],{duration:140,easing:'ease-out'})
     if(n&&!prev)panel.animate([{opacity:.65},{opacity:1}],{duration:110,easing:'ease-out'})
   }
   for(const item of nodes.values())item.el.setAttribute('aria-pressed',item===n)
   if(!n){
     if(focus)(prev?.el.hidden?nodes.get('root').el:prev?.el)?.focus({preventScroll:true})
     return
   }
   panel.style.setProperty('--node',n.color)
   panel.innerHTML=materials(n,nodes)
   if(n.hub)panel.querySelector('.node-intro').insertAdjacentHTML('afterend','<small class="branch-count">已读 '+n.el.dataset.progress+' 篇</small>')
   const terms=lexicon.filter(row=>row[5]===n.id)
   if(terms.length){
     panel.insertAdjacentHTML('beforeend','<h3>概念</h3><div class="glossary">'+terms.map(([term])=>'<button>'+term+'</button>').join(' ')+'</div>')
     for(const btn of panel.querySelectorAll('.glossary button'))btn.onclick=e=>{e.stopPropagation();explain(btn.textContent,btn)}
   }
   study.markLinks(panel)
   const notes=leafLinks(n,nodes,panel)
   if(notes)panel.querySelector('.node-intro').insertAdjacentHTML('afterend','<div class="section-shortcuts">'+notes+'</div>')
   for(const a of panel.querySelectorAll('a[href^="#read/"]')){
     if(a.closest('.section-shortcuts'))continue
     const parts=a.getAttribute('href').split('/')
     a.setAttribute('href',parts.join('/')+(parts.length===2?'//':'/')+n.id)
   }
   panel.scrollTop=0
   if(focus)panel.querySelector('.close-map').focus({preventScroll:true})

 }
 panel.onclick=e=>{
   const button=e.target.closest('button')
   if(button)select(nodes.get(button.dataset.node),true)
 }
 for(const n of nodes.values()){
   const btn=n.el=document.createElement('button')
   btn.dataset.node=n.id
   btn.addEventListener('spotlight',()=>{
     const token=location.hash.split('/')[2]
     const rect=btn.getBoundingClientRect()
     select(n)
     const end=btn.getBoundingClientRect()
     if(!reducedMotion.matches){
       plane.animate([{translate:(rect.x-end.x)+'px '+(rect.y-end.y)+'px',opacity:.4},{translate:'0 0',opacity:1}],{duration:350,easing:'ease-out'})
     }
     const term=lexicon.find(t=>t[5]===n.id&&encodeURIComponent(t[0])===token)
     const leaf=[...n.branch.querySelectorAll('a')].find(a=>encodeURIComponent(a.textContent)===token)
     if(term||leaf){
       const a=leaf?leaf.cloneNode(true):document.createElement('a')
       a.className='search-land'
       if(term){
         a.href=termHref(term[4])
         a.textContent=term[0]+' · '+term[1]+'　'+term[2]
       }
       panel.querySelector('.panel-head').after(a)
     }
   })
   btn.className='vertex'+(n.hub?' hub':'')+(n.id==='root'?' origin':'')
   btn.style.cssText='--node:'+n.color+';left:'+n.x+'px;top:'+n.y+'px'
   if(manuscript)btn.classList.add('study',n.hub?'major':'minor')
   btn.innerHTML='<i><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><use href="'+(manuscript?'studies':'symbols')+'.svg#'+n.id+'"/></svg></i><span>'+n.name+'</span>'
   btn.setAttribute('aria-pressed','false')
   study.graphMark(btn,n)
   btn.onclick=e=>select(n===current?null:n,e.detail===0)
   const branch=n.branch=document.createElement('div')
   branch.className='leaves'
   branch.style.setProperty('--branch',n.color)
   branch.innerHTML=leafLinks(n,nodes)
   branch.insertAdjacentHTML('afterbegin','<svg aria-hidden="true">'+ '<path/>'.repeat(branch.children.length)+'</svg>')
   // Repositioned nodes can enter a stationary pointer after a click.
   byButton.set(btn,n)
   btn.onpointermove=e=>{if((current||wide)&&!e.buttons&&e.pointerType==='mouse')hover(n)}
   btn.onpointerdown=cancelHover
   btn.onpointerleave=()=>{if(current||wide)leave(n)}
   btn.onfocus=()=>{if(btn.matches(':focus-visible')){
     if(!wide)layer.call(camera.transform,d3.zoomIdentity)
     reveal(n)
   }}
   btn.onblur=()=>leave(n)
   branch.onpointerenter=()=>reveal(n)
   branch.addEventListener('focusin',()=>reveal(n))
   branch.onpointerleave=()=>leave(n)
   branch.addEventListener('focusout',()=>leave(n))
   plane.append(btn,branch)
   if(n.hub&&n.id!=='root'){
     const tab=document.createElement('button')
     tab.textContent=n.name;tab.style.setProperty('--dot',n.color)
     tab.onclick=e=>select(n,e.detail===0)
     $('#legend').append(tab)
   }
 }
 // Accumulate rapid clicks from the intended scale, not a half-finished frame.
 let zoomTarget
 function zoomBy(scale){
   const [min,max]=camera.scaleExtent()
   const next=Math.max(min,Math.min(max,(zoomTarget??d3.zoomTransform(view).k)*scale))
   layer.interrupt()
   if(reducedMotion.matches)return layer.call(camera.scaleTo,next)
   zoomTarget=next
   layer.transition().duration(110).ease(d3.easeCubicOut)
     .on('end interrupt cancel',()=>{zoomTarget=null})
     .call(camera.scaleTo,next)
 }
 buttons[0].onclick=()=>zoomBy(1/1.22)
 buttons[1].onclick=()=>layout()
 buttons[2].onclick=()=>zoomBy(1.22)
 wideButton.onclick=()=>{location.hash=wide?'home':'wide'}
 $('#overview').onclick=()=>select(null)
 view.onclick=e=>{if(!e.defaultPrevented&&current&&!e.target.closest('button,a'))select(null)}
 document.addEventListener('keydown',e=>{
   if(e.key==='Escape'&&preview&&!$('dialog[open]')&&!$('#home').hidden&&!$('#map').hidden){
     if(preview.branch.contains(document.activeElement))preview.el.focus({preventScroll:true})
     resetBranch()
     return
   }
   if(e.key==='Escape'&&current&&!$('#map').hidden&&!$('#home').hidden&&!$('dialog[open]'))select(null,true)
 })
 let prevSize=''
 new ResizeObserver(()=>{
   const size=view.clientWidth+':'+view.clientHeight
   if(size!==prevSize)layout()
 }).observe(view)
 return id=>{
   wide=location.hash==='#wide'
   if(id&&nodes.has(id))return select(nodes.get(id))
   current=null
   panel.hidden=true
   for(const item of nodes.values())item.el.setAttribute('aria-pressed','false')
   layout()
 }
}
