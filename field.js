(()=>{
 const field=document.getElementById('field')
 if(!field||field.hidden)return
 const $=s=>field.querySelector(s), all=s=>[...field.querySelectorAll(s)]
 const query=$('#fieldQuery'),items=all('.chapters details')
 for(const d of items){
  const a=document.createElement('a')
  a.href='#'+d.id;a.className='share-note';a.textContent='本篇链接 · 长按复制'
  d.append(a)
 }
 function search(){
  const key=query.value.trim().toLowerCase()
  let n=0
  for(const d of items){d.hidden=!d.textContent.toLowerCase().includes(key);if(!d.hidden)n++}
  for(const c of all('.chapters section'))c.hidden=!c.querySelector('details:not([hidden])')
  $('#count').textContent=n?n+' 篇':'没找到，换个词试试'
 }
 function show(){
  const p=new URLSearchParams(location.search)
  const id=location.hash.slice(1)||({gear:'gear',route:'routes'}[p.get('category')])||'knowledge'
  const target=document.getElementById(id)
  const tab=target?.closest('.shelf')?.id||'knowledge'
  for(const el of all('.shelf'))el.hidden=el.id!==tab
  for(const a of all('.shelves a')){if(a.hash==='#'+tab)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')}
  if(target?.matches('.chapters details')){query.value='';target.open=true}
  search()
  if(location.hash&&target)requestAnimationFrame(()=>target.scrollIntoView({block:'start',behavior:'instant'}))
 }
 query.value=new URLSearchParams(location.search).get('q')||''
 query.oninput=search
 field.addEventListener('click',e=>{const a=e.target.closest('a');if(a&&a.hash&&a.hash===location.hash)show()})
 window.addEventListener('hashchange',show);show()
})()
