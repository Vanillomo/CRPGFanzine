(()=>{
  // Work identifiers use original PDF leaf numbers, before the inside cover.
  const works = [
    ['Dann','图1',6], ['Dann','图2',7],
    ['白芷','图1',8], ['白芷','图2',9],
    ['菠萝','图',10], ['萧衍','图',11], ['Paradeisos','图',12],
    ['随意','德卡里奥斯教授的工作时间和其他传闻',14]
  ].map(([author,title,page])=>({
    author,title,page,end:worksEnd(page),label:author+' / '+title
  }))
  function worksEnd(page){
    if(page===12)return 13
    if(page===14)return 18
    return page
  }
  let active=works[0]
  const panel=document.createElement('dialog')
  panel.id='bgJournal'
  panel.setAttribute('aria-label','博德之门 III 作品日志')
  panel.innerHTML=`<article>
    <nav aria-label="阅读方式">
      <button aria-current="page"><img src="bg-journal/ico_journal_active.png" alt="">作品</button>
      <button data-original>原书</button>
      <button data-library>游戏库</button>
    </nav>
    <button data-exit aria-label="关闭，返回游戏库"></button>
    <aside>
      <h1>作品日志</h1>
      <div class="quests"></div>
    </aside>
    <section><h2></h2><div class="byline"></div><div class="entry" tabindex="0" aria-label="作品内容"></div>
      <div class="questScroll" hidden>
        <button data-up aria-label="向上滚动"></button>
        <div class="track"><button class="grip" aria-label="拖动阅读"></button></div>
        <button data-down aria-label="向下滚动"></button>
      </div></section>
  </article><dialog aria-label="插画大图"></dialog>`
  document.body.append(panel)
  const find=s=>panel.querySelector(s)
  const list=find('.quests')
  const entry=find('.entry')
  const rows=new Map()
  function select(work){
    active=work
    for(const [item,row] of rows)row.setAttribute('aria-pressed',item===work)
    rows.get(work).closest('details').open=true
    find('.byline').textContent=work.page===14 ? work.author+' / 文' : '原书 '+(work.page+1)+(work.end>work.page?'–'+(work.end+1):'')+' 页'
    rail.hidden=true
    entry.replaceChildren()
    entry.scrollTop=0
    find('h2').textContent=work.page===14 ? work.title : work.label

    if(work.page===14){
      for(const line of window.bgStories[0]){
        const p=document.createElement('p')
        p.textContent=line
        entry.append(p)
      }
      requestAnimationFrame(syncScroll)
      return
    }
    const button=document.createElement('button')
    button.className='illustration'
    const img=new Image()
    img.src='bg-journal/'+work.page+'.jpg'
    img.alt=work.label+'，点击放大'
    button.append(img)
    button.onclick=()=>{

      openJournalArt(find('dialog'),button.children)
    }
    entry.append(button)
  }
  for(const type of ['画','文']){
    const group=document.createElement('details')
    const heading=document.createElement('summary')
    heading.textContent=type
    group.open=true
    group.append(heading)
    for(const work of works){
      if((work.page===14?'文':'画')!==type)continue
      const button=document.createElement('button')
      button.textContent=work.label
      button.onclick=()=>select(work)
      rows.set(work,button)
      group.append(button)
    }
    list.append(group)
  }
  const rail=find('.questScroll')
  const grip=find('.grip')
  const track=find('.track')
  const overflow=()=>entry.scrollHeight-entry.clientHeight
  const travel=()=>track.clientHeight-grip.offsetHeight
  function syncScroll(){
    rail.hidden=active.page!==14 || overflow()<=0
    if(rail.hidden)return
    grip.style.height=Math.max(8,100*entry.clientHeight/entry.scrollHeight)+'%'
    grip.style.top=travel()*entry.scrollTop/overflow()+'px'
    find('[data-up]').disabled=entry.scrollTop<1
    find('[data-down]').disabled=entry.scrollTop>=overflow()-1
  }
  new ResizeObserver(syncScroll).observe(entry)
  find('[data-up]').onclick=()=>entry.scrollBy(0,-entry.clientHeight/4)
  find('[data-down]').onclick=()=>entry.scrollBy(0,entry.clientHeight/4)
  track.onclick=e=>{
    if(e.target===track)entry.scrollBy(0,Math.sign(e.clientY-grip.getBoundingClientRect().top)*entry.clientHeight*.85)
  }
  grip.onpointerdown=e=>{
    grip.setPointerCapture(e.pointerId)
    const top=entry.scrollTop
    grip.onpointermove=m=>entry.scrollTop=top+(m.clientY-e.clientY)*overflow()/travel()
  }
  grip.onlostpointercapture=()=>grip.onpointermove=null
  entry.onscroll=syncScroll
  window.journals[1086940]=({originalPage,showLibrary,goToPage})=>{
    const back=()=>{panel.close();showLibrary()}

    panel.oncancel=()=>showLibrary()
    find('[data-library]').onclick=find('[data-exit]').onclick=back
    find('[data-original]').onclick=()=>{panel.close();goToPage(active.page)}


    for(const group of list.children)group.open=true
    select(works.find(w=>originalPage>=w.page && originalPage<=w.end) || active)
    panel.showModal()
    syncScroll()
    list.scrollTop=0
  }
})()
