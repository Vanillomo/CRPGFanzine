(()=>{
  // Source PDF leaves. Each extracted JPEG is a single work, including spreads.
  const works=[
    ['醉钰','图',44,45],
    ['欧阳桂花','图1',46,46],
    ['欧阳桂花','图2',47,47],
    ['欧阳桂花','图3',48,49],
    ['欧阳桂花','图4',50,51]
  ].map(([author,title,page,end])=>({author,title,page,end}))
  const journal=document.createElement('dialog')
  journal.id='km'
  journal.setAttribute('aria-label','拥王者作品日志')
  journal.innerHTML=`<article>
    <nav aria-label="阅读方式"><button aria-current="page">作品</button><button data-book>原书</button><button data-games>游戏库</button></nav>
    <button class="kmExit" aria-label="关闭，返回游戏库"></button>
    <div class="volume">
      <aside><h1>作品</h1><div class="catalog"></div></aside>
      <section><h2></h2><button class="drawing" aria-label="放大插画"></button></section>
    </div>
  </article><dialog aria-label="原稿大图"></dialog>`
  document.body.append(journal)
  const get=s=>journal.querySelector(s)
  let selected=works[0]
  const rows=new Map()
  function title(element,value){
    const first=document.createElement('span')
    first.textContent=value[0]
    element.replaceChildren(first,value.slice(1))
  }
  title(get('h1'),'作品')
  function select(work){
    selected=work
    for(const [item,button] of rows){
      button.setAttribute('aria-pressed',item===work)
      if(item===work)button.closest('details').open=true
    }
    title(get('h2'),work.author+' / '+work.title)
    const img=new Image()
    img.alt=work.author+' / '+work.title
    img.src='km-art/'+work.page+'.jpeg'
    get('.drawing').replaceChildren(img)
  }
  for(const author of new Set(works.map(w=>w.author))){
    const group=document.createElement('details')
    group.open=true
    const summary=document.createElement('summary')
    summary.textContent=author
    group.append(summary)
    for(const work of works.filter(w=>w.author===author)){
      const button=document.createElement('button')
      button.textContent=work.title
      button.setAttribute('aria-label',author+' / '+work.title)
      button.onclick=()=>select(work)
      rows.set(work,button)
      group.append(button)
    }
    get('.catalog').append(group)
  }
  get('.drawing').onclick=()=>openJournalArt(get('dialog'),get('.drawing').children)
  window.journals[640820]=({originalPage,showLibrary,goToPage})=>{
    const back=()=>{journal.close();showLibrary()}
    get('[data-games]').onclick=get('.kmExit').onclick=back
    journal.oncancel=()=>showLibrary()
    get('[data-book]').onclick=()=>{journal.close();goToPage(selected.page)}
    for(const group of get('.catalog').children)group.open=true
    select(works.find(w=>originalPage>=w.page && originalPage<=w.end) || selected)
    journal.showModal()
    get('.catalog').scrollTop=0
  }
})()
