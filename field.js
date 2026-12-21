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
  function show(){
    const id=location.hash.slice(1)||({gear:'gear',route:'routes'}[params.get('category')])||'knowledge'
    const target=document.getElementById(id)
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
    const title=target?.querySelector(':scope > summary,:scope > h2')?.textContent.replace(/^\d+/,'')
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
