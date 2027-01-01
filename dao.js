(()=>{
  // Original PDF leaves. The six comic pages form one ordered work.
  const items=[
    ['六元','图',67,67],
    ['梅','图1',68,68],
    ['梅','图2',69,69],
    ['梅','图3',70,70],
    ['梅','图4',71,71],
    ['梅','图5',72,72],
    ['梅','图6',73,73],
    ['莫凉','图1',74,74],
    ['莫凉','图2',75,75],
    ['AB','图1',76,76],
    ['AB','图2',77,77],
    ['gunlock','未解明的',78,83]
  ].map(([author,title,start,end])=>({author,title,start,end}))

  const panel=document.createElement('dialog')
  panel.id='dao'
  panel.setAttribute('aria-label','龙腾世纪作品日志')
  panel.innerHTML=`<article>
    <nav aria-label="阅读方式"><h1>日志</h1><div class="caption">作品目录</div><button aria-current="page">作品</button><button data-book>原书</button><button data-library>游戏库</button></nav>
    <button class="exit" aria-label="关闭，返回游戏库"></button>
    <aside>
      <div class="catalog"></div>
      <footer><button data-prev>上一件</button><button data-next>下一件</button></footer>
    </aside>
    <section><h2></h2><div class="content"></div></section>
  </article><dialog aria-label="大图"></dialog>`
  document.body.append(panel)
  const find=s=>panel.querySelector(s)
  const body=find('.content')
  const entries=find('.catalog')
  const art=find('dialog')
  let current=items[0],page=current.start
  const isText=w=>w.start===78
  function display(work,leaf=work.start){
    current=work
    page=leaf
    find('h2').textContent=work.title
    body.replaceChildren()
    body.scrollTop=0
    for(const row of entries.querySelectorAll('button')){
      const on=+row.dataset.start===work.start
      row.setAttribute('aria-pressed',on)
      if(on)row.closest('details').open=true
    }
    entries.querySelector('[aria-pressed=true]').scrollIntoView({block:'nearest'})
    const pos=items.indexOf(work)
    find('[data-prev]').disabled=pos===0 && page===work.start
    find('[data-next]').disabled=pos===items.length-1 && (isText(work)||page===work.end)
    if(isText(work)){
      for(const line of window.daoStory){
        const el=document.createElement(line.startsWith('side ')?'h3':'p')
        el.textContent=line
        body.append(el)
      }
      return
    }
    find('h2').textContent=work.author+' / '+work.title
    const view=document.createElement('button')
    view.className='preview'
    const img=new Image()
    img.src='dao-art/'+page+(page>=68 && page<=73?'.webp':'.jpg')
    img.alt=find('h2').textContent+'，点击放大'
    view.append(img)
    view.onclick=()=>openJournalArt(art,view.children)
    body.append(view)
  }
  function buildCatalog(work,leaf){
    entries.replaceChildren()
    for(const kind of ['图','文']){
      const group=document.createElement('details')
      group.open=true
      const heading=document.createElement('summary')
      heading.textContent=kind
      group.append(heading)
      for(const w of items.filter(w=>(isText(w)?'文':'图')===kind)){
        const b=document.createElement('button')
        b.dataset.start=w.start
        b.textContent=w.author+' / '+w.title
        b.onclick=()=>display(w)
        group.append(b)
      }
      entries.append(group)
    }
    display(work,leaf)

  }
  function move(step){
    const next=items[items.indexOf(current)+step]
    if(next)display(next,step<0&&!isText(next)?next.end:next.start)
  }
  find('[data-prev]').onclick=()=>move(-1)
  find('[data-next]').onclick=()=>move(1)
  window.journals[47810]=({originalPage,goToPage,showLibrary})=>{
    const back=()=>{panel.close();showLibrary()}
    panel.oncancel=()=>showLibrary()
    find('[data-library]').onclick=find('.exit').onclick=back
    find('[data-book]').onclick=()=>{panel.close();goToPage(page)}
    const matching=items.find(w=>w.start<=originalPage && originalPage<=w.end)
    buildCatalog(matching||current,matching?originalPage:page)
    panel.showModal()
    entries.querySelector('[aria-pressed=true]').scrollIntoView({block:'nearest'})
  }
})()


