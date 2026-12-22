(() => {
  const root = document.getElementById('field')
  if (!root || root.hidden) return
  const all = selector => [...root.querySelectorAll(selector)]
  const query = document.getElementById('fieldQuery')
  const sections = all('.chapters section')
  const articles = all('.chapters details')
  const params = new URLSearchParams(location.search)
  const aliases = {
    cold:'体温过低 低温症', heat:'中暑 热射病', sodium:'水中毒', track:'GPS 北斗 两步路 GPX',
    storm:'打雷 雷雨 闪电', ankle:'崴脚', blister:'抽筋 水泡 磨脚', layers:'冲锋衣 排汗层 速干衣',
    allergy:'马蜂 蜂蛰', first:'CPR AED 心脏骤停', ams:'高反', bites:'虫咬 蛇咬',
    'alt-emergency':'高反 HACE HAPE', flood:'溯溪', terrain:'碎石路', water:'补水'
  }
  const index = articles.map(d => {
    const name = d.closest('section').querySelector('h2').textContent
    const body = [...d.querySelectorAll('summary,p,h3,table,figcaption')].map(e=>e.textContent).join(' ')
    return (name+' '+body+' '+(aliases[d.id]||'')).toLowerCase()
  })
  function search(){
    const terms = query.value.trim().toLowerCase().split(/\s+/)
    let count = 0
    articles.forEach((d,i)=>{
      d.hidden = !terms.every(t=>index[i].includes(t))
      if(!d.hidden) count++
    })
    sections.forEach(c=>{
      c.hidden = !c.querySelector('details:not([hidden])')
      root.querySelector('#contents a[href="#'+c.id+'"]').hidden=c.hidden
    })
    document.getElementById('contents').hidden=!count
    document.getElementById('count').textContent=count ? count+' 篇' : '未找到相关内容'
  }
  const gear=root.querySelector('#gear')
  const get=id=>document.getElementById('g-'+id)
  const topics=all('.g-topic'), models=all('.g-model')
  const selected=()=>models.filter(m=>m.querySelector('input').checked)
  const names={base:'排汗 速干 T恤',fleece:'保暖 抓绒 羽绒服',shell:'冲锋衣 雨衣 硬壳',boots:'登山鞋 徒步鞋',pole:'登山杖 手杖',carry:'背包 登山包 双肩包',drink:'水壶 水瓶 净水器 滤水器',cook:'锅 炉具 炉头',light:'头灯 照明',bag:'睡袋',pad:'睡垫 防潮垫',ice:'冰爪 防滑链',nav:'指南针 GPS',helmet:'头盔',aid:'急救包 保温毯'}
  const normalize=s=>s.toLowerCase().replace(/[\s·-]+/g,'')
  for(const t of topics){
    const id=t.id.slice(5)
    for(const m of t.querySelectorAll('.g-model')){
      const brand=m.dataset.sku.startsWith('cn')?'中关村在线':m.dataset.currency==='CNY'?'迪卡侬 decathlon':'REI'
      m._match=normalize([brand,names[id]||'',t.closest('section').querySelector('h2').textContent,t.querySelector('summary').textContent,m.querySelector('h4').textContent,m.querySelector('.g-spec').textContent].join(' '))
    }
  }
  function filterGear(){
    const words=get('search').value.trim().split(/\s+/).map(normalize)
    const tier=get('tier').value,curr=get('currency').value
    const active=!!(tier||curr||words[0])
    let count=0,total=0
    for(const m of models){
      m.hidden=!!((tier&&tier!==m.dataset.tier)||(curr==='CN'?!m.dataset.sku.startsWith('cn'):curr==='DEC'?m.dataset.currency!=='CNY'||m.dataset.sku.startsWith('cn'):curr&&curr!==m.dataset.currency)||!words.every(w=>m._match.includes(w)))
      if(!m.hidden)count++
    }
    for(const col of all('.g-col'))col.hidden=!col.querySelector('.g-model:not([hidden])')
    for(const t of topics){
      t.hidden=!t.querySelector('.g-model:not([hidden])')
      if(!t.hidden)total++
      if(active)t.open=!t.hidden
    }
    for(const u of all('.g-unit'))u.hidden=!u.querySelector('.g-topic:not([hidden])')
    get('result').textContent=count?total+' 类 · '+count+' 款':'未找到匹配的装备'
  }
  function resetGear(){
    get('search').value=get('tier').value=get('currency').value=''
    topics.forEach(t=>t.open=false)
    filterGear()
  }
  function goGear(target){
    if(!target||!gear.contains(target))return
    if(target.matches('.trip'))target.open=true
    if(target.matches('.g-topic,.g-unit')||target===gear){
      resetGear()
      if(target.matches('.g-topic'))target.open=true
    }
  }
  for(const k of ['search','tier','currency'])get(k).addEventListener('input',filterGear)
  get('reset').onclick=resetGear
  const savedKey='hujia-gear-choice-1'
  let stored=[]
  try{const r=JSON.parse(localStorage.getItem(savedKey));if(Array.isArray(r))stored=r}catch{}
  function saveLocal(key,v){try{localStorage.setItem(key,JSON.stringify(v))}catch{}}
  function readLocal(key){try{return JSON.parse(localStorage.getItem(key))||{}}catch{return {}}}
  let prices=readLocal('pack-prices')
  for(const a of all('.pack-photo')){
    const img=a.firstElementChild
    img.onerror=()=>{a.textContent='查看原商品图 ↗';a.classList.add('missing')}
    if(img.complete&&!img.naturalWidth)img.onerror()
  }
  for(const t of all('.trip')){
    const boxes=[...t.querySelectorAll('input')],key='hujia-'+t.id,old=readLocal(key)
    const [copy,clear]=t.querySelectorAll('button')
    function sync(){
      const state=boxes.map(b=>b.checked)
      saveLocal(key,state)
      t.querySelector('.g-end span').textContent='已核对 '+state.filter(Boolean).length+' 项'
    }
    boxes.forEach((b,i)=>{b.checked=old[i]===true;b.onchange=sync})
    sync()
    copy.onclick=async()=>{
      const data=[t.querySelector('summary').textContent,t.querySelector('p').textContent]
      for(const item of t.querySelectorAll('h3,label'))data.push(item.matches('h3')?'\n【'+item.textContent+'】':(item.firstChild.checked?'☑ ':'□ ')+item.textContent)
      const str=data.join('\n')
      try{await navigator.clipboard.writeText(str);copy.textContent='已复制';setTimeout(()=>copy.textContent='复制核对单',1500)}catch{prompt('复制核对单',str)}
    }
    clear.onclick=()=>{if(confirm('清除这一行程的勾选记录？')){boxes.forEach(b=>b.checked=false);sync()}}
  }

  let summary=''
  function updateBudget(){
    const chosen=selected(),sums={CNY:0,USD:0},lines=[]
    const list=get('lines');list.replaceChildren()
    for(const m of chosen){
      const name=m.querySelector('h4').textContent,spec=m.querySelector('.g-spec').textContent
      const sku=m.dataset.sku, cur=m.dataset.currency, value=prices[sku]??Number(m.dataset.price)
      const price=(cur==='CNY'?'¥':'US$')+(value/100).toFixed(2)
      sums[cur]+=value
      const entry=document.createElement('div'),link=document.createElement('a'),cost=document.createElement('strong'),del=document.createElement('button')
      link.textContent=name+' · '+spec;link.href='#'+m.closest('.g-topic').id
      cost.textContent=price;del.type='button';del.textContent='移除'
      del.setAttribute('aria-label','移除 '+name)
      del.onclick=()=>{m.querySelector('input').checked=false;updateBudget()}
      entry.append(link,cost,del)
      const field=document.createElement('label'), num=document.createElement('input')
      field.className='pack-price'
      field.textContent='自填总价 · '+cur
      num.inputMode='decimal';num.type='number';num.step='0.01';num.min=0;num.max=999999
      num.placeholder=(Number(m.dataset.price)/100).toFixed(2)
      if(prices[sku]!=null)num.value=prices[sku]/100
      num.onchange=()=>{
        if(!num.checkValidity()){num.reportValidity();num.value=prices[sku]==null?'':prices[sku]/100;return}
        if(num.value==='')delete prices[sku];else prices[sku]=Math.round(Number(num.value)*100)
        saveLocal('pack-prices',prices);updateBudget()
      }
      field.append(num);entry.append(field);list.append(entry)
      lines.push(link.textContent+' '+price)
    }
    let money=Object.keys(sums).filter(c=>chosen.some(m=>m.dataset.currency===c)).map(c=>(c==='CNY'?'¥':'US$')+(sums[c]/100).toFixed(2)).join(' / ')
    get('total').textContent=chosen.length?'清单 '+chosen.length+' 款 · '+money:'选购清单 ↓'
    get('sum').textContent=chosen.length?'合计　'+money:'尚未选择装备'
    get('copy').disabled=get('clear').disabled=!chosen.length
    summary=['虎家 · 户外装备清单',...lines,'合计 '+money,'历史报价或自填总价，按币种分计'].join('\n')
    try{localStorage.setItem(savedKey,JSON.stringify(chosen.map(m=>m.dataset.sku)))}catch{}
  }
  for(const m of models){
    const box=m.querySelector('input')
    box.checked=stored.includes(m.dataset.sku)
    box.onchange=updateBudget
  }
  get('copy').onclick=async()=>{
    try{await navigator.clipboard.writeText(summary);get('copy').textContent='已复制';setTimeout(()=>get('copy').textContent='复制清单',1500)}
    catch{window.prompt('复制清单',summary)}
  }
  get('clear').onclick=()=>{if(confirm('清空当前选购清单？')){prices={};saveLocal('pack-prices',prices);selected().forEach(m=>m.querySelector('input').checked=false);updateBudget()}}
  filterGear();updateBudget()
  for(const btn of all('.g-namecopy')){
    const value=btn.closest('.g-model').querySelector('h4').textContent
    btn.setAttribute('aria-label','复制型号 '+value)
    btn.onclick=async()=>{
      try{await navigator.clipboard.writeText(value);btn.textContent='已复制';setTimeout(()=>btn.textContent='复制型号',1500)}
      catch{window.prompt('复制型号',value)}
    }
  }

  function show(){
    const id=location.hash.slice(1)||({gear:'gear',route:'routes'}[params.get('category')])||'knowledge'
    const target=document.getElementById(id)
    goGear(target)
    const tab=target?.closest('.shelf')?.id||'knowledge'
    all('.shelf').forEach(el=>el.hidden=el.id!==tab)
    for(const a of all('.shelves a')){
      if(a.hash==='#'+tab) a.setAttribute('aria-current','page')
      else a.removeAttribute('aria-current')
    }
    if(target?.matches('.chapters details,.chapters section,#contents,#knowledge')){
      if(location.hash) query.value=''
      if(target.matches('details'))target.open=true
    }
    search()
    const title=target?.matches('.g-topic')?target.querySelector('summary span').firstChild.textContent:target?.querySelector(':scope > summary,:scope > h2')?.textContent.replace(/^\d+/,'')
    document.title=(title?title+' · ':'')+'户外资料库 | 虎家'
    if(location.hash && target && root.contains(target)){
      requestAnimationFrame(()=>target.scrollIntoView({block:'start',behavior:'instant'}))
    }
  }
  all('.perma').forEach(a=>{
    if(!navigator.clipboard)return
    const button=document.createElement('button')
    button.type='button'
    button.textContent='复制本篇链接'
    button.onclick=async()=>{
      const link=new URL(a.href)
      link.search='?section=outdoors'
      try {
        await navigator.clipboard.writeText(link.href)
        button.textContent='链接已复制'
        setTimeout(()=>button.textContent='复制本篇链接',1800)
      } catch {button.replaceWith(a)}
    }
    a.replaceWith(button)
  })
  query.value=params.get('q')||''
  query.oninput=search
  root.addEventListener('click',e=>{
    const a=e.target.closest('a')
    if(a&&a.getAttribute('href')?.startsWith('#')&&a.hash===location.hash){e.preventDefault();show()}
  })
  window.addEventListener('hashchange',show)
  show()
})()
