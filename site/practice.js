function plain(html){
 const temp=document.createElement('template')
 temp.innerHTML=html
 return temp.content.textContent.trim()
}
function examControls(pool,shown){
 const box=$('#exam-controls'),due=shown.filter(q=>study.matches(q,'due'))
 box.innerHTML='<button>随机一题</button><button>模拟面试</button>'+(due.length?'<button>今日复习 · '+due.length+'</button>':'')
 box.children[0].disabled=!shown.length
 box.children[0].onclick=()=>pick($('#items .case[open]'))
 function pick(current){
   const next=drawQuestions(study.filterQuestions(pool).filter(q=>'q'+q.index!==current?.id),1)[0]
   const el=next?$('#q'+next.index):current
   if(!el)return renderPractice()
   if(/^#practice\/\d+/.test(location.hash))history.replaceState(null,'','#practice/'+el.id.slice(1))
   for(const item of $$('#items .case[open]'))if(item!==el)item.open=false
   el.open=true
   el.querySelector('summary').focus({preventScroll:true})
   el.scrollIntoView({block:'start'})
 }
 $('#items').onclick=e=>{
   if(e.target.matches('.another'))pick(e.target.closest('.case'))
 }
 box.children[1].disabled=!shown.length
 box.children[1].onclick=()=>interview(study.filterQuestions(pool))
 if(due.length)box.children[2].onclick=()=>session(due,true)
}
const room=$('#interview')
let clock,examOrigin
room.onclose=()=>{
 clearInterval(clock)
 if(examOrigin===location.hash&&tab==='practice'&&!$('#home').hidden)renderPractice()
}
function examPage(title,html){
 clearInterval(clock)
 room.innerHTML='<form method="dialog"><h2>'+title+'</h2><button>退出</button></form><section>'+html+'</section>'
 if(!room.open){examOrigin=location.hash;room.showModal()}
 room.scrollTop=0
 return room.querySelector('section')
}
function drawQuestions(pool,count){
 const list=pool.slice()
 for(let i=list.length-1;i>0;i--){
   const j=Math.floor(Math.random()*(i+1))
   ;[list[i],list[j]]=[list[j],list[i]]
 }
 return list.slice(0,count)
}
function interview(pool){
 const options=[['all','全部方向',data.cases],...themes.map(([id,name])=>[id,name,forNode(id)])]
   .map(([id,name,items])=>[id,name,study.filterQuestions(items)]).filter(([,name,items])=>items.length)
 if(pool.length&&pool.length<data.cases.length)options.unshift(['current','当前题组',pool])
 const box=examPage('模拟面试','<p>每轮最多 5 题，按题目要求计时，默认 2 分钟。可以口述或写下回答，揭晓后自行评价。</p>'+
  '<label>选择方向<select aria-label="选择方向">'+options.map(([id,label,items])=>'<option value="'+id+'">'+label+' · '+items.length+' 题</option>').join('')+'</select></label><button class="action">开始面试</button>')
 box.querySelector('button').onclick=()=>{
   session(drawQuestions(options[box.querySelector('select').selectedIndex][2],5),false)
 }
}
// Choose a self-check rubric by the judgment the prompt asks for.
// Keep the course's own follow-up when one was written for this question.
const rubrics=[
 [/走红|爆发|竞争|格局|趋势|机会|挑战|发展|战略|未来|看好|护城河|取代/, '用一个具体的使用场景说明变化发生在哪一步。','分开讲短期吸引力和长期留下来的理由。','看到什么用户行为，你会改变这个判断？'],
 [/误|错|失败|排查|故障|不理想|下降|变差|掉到|忽略|退步|不一致/, '说清预期结果、实际结果和首次出现差异的环节。','用一次只改一个条件的对照，排除另一个可能原因。','如果复现不了，你会先补哪条记录？'],
 [/成本|打平|定价|预算|收费|毛利|估算|付费|赚|投入|值多少钱/, '写清计算周期、分母和增量成本。','算出决策会反转的临界条件，说明采用哪个方案。','哪项假设对结果最敏感？怎样用少量数据验证？'],
 [/评估|评测|指标|测试|验证|判断|准确率|采纳率|效果|实验/, '给出可复核的判分条件和对照组。','解释平均数可能掩盖哪类失败，再选一项护栏指标。','如果总分上升但关键人群退步，你会放量吗？'],
 [/区别|差异|不同|对比|还是|相比|选择|选型|怎么选|哪一个/, '让两个方案完成同一个任务，说清关键差异。','给出当前选择、舍弃的好处和更换方案的条件。','如果最重要的约束取消，你会改选吗？'],
 [/解释|一句话|是什么|什么是|讲清|怎么理解|如何理解|大白话/, '先用一句话说清它解决哪个问题。','补一个从输入到结果的例子，点出最容易混淆的概念。','换一个行业，能再举一个例子吗？'],
 [/权限|隐私|风险|授权|安全|信任|打扰|同意/, '分清谁能看到资料、谁有权决定、谁承担影响。','给出需要确认的动作和出错后的恢复办法。','如果用户临时撤回同意，已经开始的任务怎么办？'],
 [/设计|优化|改进|交互|产品经理|规划|开发|搭建|构建/, '从一个具体用户的任务讲到关键操作。','限定第一版的范围，给出失败处置和验收条件。','如果只能保留一个操作，你会选哪个？']
]
const byTheme={
 tech:['指出输入、处理步骤和预期输出。','用一个反例检验方法的适用范围。','如果换一批资料后效果下滑，你会先检查哪里？'],
 agent:['区分模型的选择和程序执行的动作。','说清交付结果由谁验收，失败后怎样继续。','任务中断后，怎样避免重复执行？'],
 design:['说清用户当时看到什么，为什么会做出这个选择。','把建议落在可观察的行为变化上。','如果用户连续两次拒绝建议，你会怎样修改设计？'],
 use:['说明这个场景里原先最费力的步骤。','比较使用前后的实际结果和人工投入。','换成使用频率低一半的人，方案还成立吗？'],
 eval:['说明样本来自哪里，合格怎样判定。','找一个整体数字看不出来的失败。','哪些案例要留下做回归？怎样独立验收？'],
 biz:['点明谁使用、谁付费、收益落在哪一方。','给出继续投入或停止的条件。','如果调用成本翻倍，你会保留哪些环节？']
}
function coaching(q){
 const temp=document.createElement('template')
 temp.innerHTML=q.answer
 const follow=[...temp.content.querySelectorAll('p,li')].find(e=>/^追问[：:]/.test(e.textContent.trim()))
 const rubric=rubrics.find(([pattern])=>pattern.test(q.title))?.slice(1)||byTheme[q.theme]
 const question=follow?.textContent.replace(/^追问[：:]\s*/,'')||rubric[2]
 return '<h4>得分点 · 对照自评</h4><ul>'+rubric.slice(0,2).map(s=>'<li>'+safe(s)+'</li>').join('')+
  '</ul><h4>面试追问</h4><p>'+safe(question)+'</p>'
}
function session(list,review,lesson=false){
 const results=[]
 function step(i){
   const q=list[i],title=(lesson?'随堂练习':review?'到期复习':'模拟面试')+'　'+(i+1)+' / '+list.length
   const box=examPage(title,'<h3>'+safe(q.title)+'</h3>'+q.problem+
     '<textarea rows="5" aria-label="本轮回答" placeholder="可以写下来，也可以口述…"></textarea><div class="exam-foot"><time></time><button class="action">'+(lesson?'查看提示':'查看解答')+'</button></div><div class="feedback"></div>')
   const deadline=Date.now()+(q.seconds??120)*1000
   function tick(){
     const left=Math.max(0,Math.ceil((deadline-Date.now())/1000))
     box.querySelector('time').textContent=left?Math.floor(left/60)+':'+String(left%60).padStart(2,'0'):'时间到 · 可继续作答'
     if(!left)clearInterval(clock)
   }
   if(!review&&!lesson){tick();clock=setInterval(tick,250)}
   const field=box.querySelector('textarea')
   box.querySelector('.action').onclick=()=>{
     if(lesson&&!box.querySelector('.feedback').children.length){
       const hint=document.createElement('p')
       hint.textContent=briefAnswer(q)
       box.querySelector('.feedback').append(hint)
       box.querySelector('.action').textContent='查看完整答案'
       return
     }
     clearInterval(clock)
     const old=study.record(q)
     box.querySelector('.exam-foot').remove()
     const feedback=box.querySelector('.feedback')
     feedback.innerHTML=(old?.text?'<details><summary>上次回答</summary><p>'+safe(old.text)+'</p></details>':'')+
       coaching(q)+'<h4>参考解法</h4>'+q.answer+
       '<p class="hint">自评后保存本次回答，口述时保留原文。</p><div class="exam-foot"><button data-rate="review">还需复习</button><button class="action" data-rate="done">已掌握</button></div><p role="alert"></p>'
     // Reading a source should not interrupt the interview or discard the draft.
     for(const link of feedback.querySelectorAll('a[href]')){
       link.target='_blank'
       link.rel='noopener'
     }
     room.scrollTop+=feedback.getBoundingClientRect().top-room.getBoundingClientRect().top-room.querySelector('form').offsetHeight-12
     for(const btn of feedback.querySelectorAll('button[data-rate]'))btn.onclick=async()=>{
       const buttons=feedback.querySelectorAll('button')
       buttons.forEach(b=>b.disabled=true)
       try{
         const item=await study.rate(q,btn.dataset.rate,field.value.trim()||old?.text||'')
         results.push({q,item})
         if(!room.open)return
         if(i+1<list.length)step(i+1)
         else finish()
       }catch{
         feedback.querySelector('[role=alert]').textContent='未保存，请检查本地存储后重试。'
         buttons.forEach(b=>b.disabled=false)
       }
     }
   }
 }
 function finish(){
   results.sort((a,b)=>a.item.due-b.item.due)
   const summary=examPage('本轮复习清单','<p>已掌握 '+results.filter(x=>x.item.state==='done').length+' / '+results.length+' 题</p>'+
     results.map(({q,item})=>'<a class="review-row" href="#practice/'+q.index+'"><small>'+new Date(item.due).toLocaleDateString('zh-CN')+' · '+(item.state==='done'?'巩固':'复习')+'</small>'+safe(q.title)+'</a>').join('')+'<button class="action">完成</button>')
   summary.onclick=e=>{
     const link=e.target.closest('a')
     if(link){
       examOrigin=null
       if(link.hash===location.hash)route()
     }
     if(link||e.target.closest('button'))room.close()
   }
 }
 step(0)
}
