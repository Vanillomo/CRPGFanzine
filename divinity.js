function registerJournal({id,appId,entries,stories,heading,artCount,spread,lastPage}){
  const panel = document.createElement('dialog')
  panel.id = id
  document.body.append(panel)
  window.journals[appId] = ({showLibrary,goToPage}) => {
    panel.innerHTML = id==='dos' ? `
      <article>
        <nav aria-label="阅读方式">
          <button aria-current="page">作品</button>
          <button class="original">原书</button>
          <button class="shelf">游戏库</button>
        </nav>
        <aside></aside>
        <section class="folio">
          <h2></h2><div class="content"></div><footer></footer>
        </section>
        <button class="quit" aria-label="关闭日志，返回游戏库"></button>
      </article>
      <dialog class="large"><div></div><button>关闭</button></dialog>` : `
      <header><button class="shelf">${id==="dos"?"游戏库":"‹　游戏库"}</button><strong>${heading}　·　任务日志</strong><button class="original">${id==="dos"?"翻到原书":"翻到原书　↗"}</button></header>
      <article>
        <nav></nav>
        <aside></aside>
        <section class="folio">
          <h2></h2>
          <div class="content"></div>
          <footer></footer>
        </section>
      </article>
      <dialog class="large"><div></div><button>${id==="dos"?"关闭":"关闭 ×"}</button></dialog>`
    const get = selector => panel.querySelector(selector)
    const large = get('.large')
    const content = get('.content')
    const list = get('aside')
    const scroll = id==='dos' ? bindBookScroll(panel,content) : null
    let selected = 0
    let currentPage = 0
    panel.oncancel = e => {
      e.preventDefault()
      get('.shelf').click()
    }
    panel.onkeydown = e => e.stopPropagation()
    get('.shelf').onclick = () => {panel.close();showLibrary()}
    get('.original').onclick = () => {panel.close();goToPage(currentPage)}
    get('.large button').onclick = () => large.close()
    function showDosArt(){
      const [author,title,page]=entries[selected]
      const viewer=document.createElement('button')
      viewer.className='picture'
      viewer.title='放大查看'
      const img=new Image()
      img.src='dos-art/art-'+page+'.webp'
      img.alt=author+' · '+title
      viewer.append(img)
      viewer.onclick=()=>{
        openJournalArt(large,[img])
      }
      content.replaceChildren(viewer)
      get('footer').replaceChildren()
    }
    function showArt(pages) {
      currentPage = pages.includes(entries[selected][2]) ? entries[selected][2] : pages[0]
      if(spread.includes(entries[selected][2]))get('h2').textContent = entries[selected][0]+'　·　'+(pages.length===2?'跨页插画':entries[selected][1])
      const viewer = document.createElement('button')
      viewer.className = 'picture'
      viewer.title = '放大查看'
      for(const page of pages){
        const img = new Image()
        img.src = source(page)
        img.alt = entries[selected][0]+' · 第 '+page+' 页'
        viewer.append(img)
      }
      viewer.onclick = () => {
        openJournalArt(large,viewer.children)
      }
      content.replaceChildren(viewer)
      get('footer').textContent = '第 '+pages.map(n=>n+1).join('–')+' 页'
      if(spread.includes(entries[selected][2])){
        if(!entries.some(entry=>entry[2]===spread[1])){
          const nextPage = document.createElement('button')
          nextPage.textContent = pages.length===2?'查看左页':pages[0]===spread[0]?'查看右页':'查看跨页'
          nextPage.onclick = () => showArt(pages.length===2?[spread[0]]:pages[0]===spread[0]?[spread[1]]:spread)
          get('footer').append(nextPage)
          return
        }
        const toggle = document.createElement('button')
        toggle.textContent = pages.length===2?'查看单页':'查看跨页'
        toggle.onclick = () => showArt(pages.length===2?[entries[selected][2]]:spread)
        get('footer').append(toggle)
      }
    }

    function select(i){
      if(id==='dos'){

        const row=list.querySelector('[data-index="'+i+'"]')
        if(row)row.classList.add('read')
        row?.removeAttribute('aria-description')
      }
      scroll?.setReading(i>=artCount)
      selected = i
      const [author,title,page] = entries[i]
      currentPage = page
      for(const button of list.querySelectorAll("button[data-index]"))button.setAttribute('aria-pressed',String(Number(button.dataset.index)===i))
      get('h2').textContent = i<artCount ? author+'　·　'+title : title
      content.scrollTop = 0
      if(id==='dos' && i<artCount)return showDosArt()
      if(i<artCount)return showArt(spread.includes(page)?spread:[page])
      content.replaceChildren()
      get('footer').textContent = author+'　 /　 第 '+(page+1)+'–'+(entries[i+1]?.[2] || lastPage+1)+' 页'
      for(const paragraph of stories[i-artCount]){
        const p = document.createElement('p')
        if(Array.isArray(paragraph)){
          // The source PDF strokes a second copy of the emphasized text.
          const [before,emphasis,after]=paragraph
          const strong=document.createElement('strong')
          strong.textContent=emphasis
          p.append(before,strong,after)
        }else p.textContent=paragraph
        content.append(p)
      }
    }
    if(id==='dos'){
      get('.quit').onclick=get('.shelf').onclick
      for(const [start,end,group] of [[0,artCount,'图'],[artCount,entries.length,'文']]){
        const headingRow=document.createElement('h3')
        headingRow.textContent=group
        list.append(headingRow)
        for(let i=start;i<end;i++){
          const [author,title]=entries[i]
          const row=document.createElement('button')
          row.dataset.index=i
          row.setAttribute('aria-description','未读')
          row.textContent=author+'　'+title
          row.onclick=()=>select(i)
          list.append(row)
        }
      }
      panel.onclose=scroll.dispose
      panel.showModal()
      select(0)
      return
    }
    for(const [filter,label] of ['全部','插画','文章'].entries()){
      const tab = document.createElement('button')
      tab.textContent = label
      tab.onclick = () => {
        for(const sibling of get('nav').children)sibling.setAttribute('aria-pressed',String(sibling===tab))
        list.replaceChildren()
        entries.forEach(([author,title,page],i)=>{
          if(filter && filter!==(i<artCount?1:2))return
          const item = document.createElement('button')
          item.dataset.index = i
          item.innerHTML = `<img alt="" src="${id}-art/${page}.webp"><span>${author}<small>${title}</small></span>`
          item.onclick = () => select(i)
          list.append(item)
        })
        list.scrollTop = 0
        list.firstElementChild.click()
      }
      get('nav').append(tab)
    }
    panel.showModal()
    get('nav button').click()
  }
}
registerJournal({
  id:'dos',appId:435150,heading:'神界：原罪 II',stories:window.divinityStories,
  artCount:4,spread:[],lastPage:30,
  entries: [
    ['Dann','插画 Ⅰ',20],['Dann','插画 Ⅱ',21],
    ['欧阳桂花','插画 Ⅰ',22],['欧阳桂花','插画 Ⅱ',24],
    ['宿莽','矮人能用精灵的长靴潜行吗',25],['随意','前夕',28]
  ]
})


// journal.swf uses up2_id, down2_id and handle2_id with a transparent scrollBg2_id.
function bindBookScroll(panel,page){
  const rail=document.createElement('div')
  rail.className='bookScroll'
  rail.innerHTML=`
    <button aria-label="向上滚动"></button>
    <div class="track"><button role="scrollbar" aria-label="文章阅读位置" aria-controls="dosBody" aria-valuemin="0" aria-valuemax="100" aria-orientation="vertical"></button></div>
    <button aria-label="向下滚动"></button>`
  page.id='dosBody'
  page.after(rail)
  const [up,thumb,down]=rail.querySelectorAll('button')
  const track=thumb.parentElement
  let reading=false
  const extent=()=>Math.max(0,page.scrollHeight-page.clientHeight)
  const travel=()=>track.clientHeight-thumb.offsetHeight
  function sync(){
    const total=extent()
    rail.hidden=!reading || total===0
    if(rail.hidden)return
    const progress=page.scrollTop/total
    thumb.style.top=progress*travel()+'px'
    thumb.setAttribute('aria-valuenow',Math.round(100*progress))
    up.disabled=page.scrollTop<=0
    down.disabled=page.scrollTop>=total-1
  }
  const line=()=>parseFloat(getComputedStyle(page.querySelector('p')).lineHeight)
  up.onclick=()=>page.scrollBy(0,-line())
  down.onclick=()=>page.scrollBy(0,line())
  track.onclick=e=>{
    if(e.target===track)page.scrollBy(0,(e.clientY<thumb.getBoundingClientRect().top?-1:1)*page.clientHeight*.88)
  }
  thumb.onpointerdown=e=>{
    if(e.button!==0)return
    thumb.setPointerCapture(e.pointerId)
    const start=e.clientY,offset=page.scrollTop
    thumb.onpointermove=event=>{
      if(event.pointerId===e.pointerId)page.scrollTop=offset+(event.clientY-start)*extent()/Math.max(1,travel())
    }
  }
  thumb.onlostpointercapture=()=>{thumb.onpointermove=null}
  thumb.onkeydown=e=>{
    const jump={ArrowDown:line(),ArrowUp:-line(),PageUp:-page.clientHeight,PageDown:page.clientHeight,Home:-extent(),End:extent()}
    if(Object.hasOwn(jump,e.key)){
      e.preventDefault()
      page.scrollBy(0,jump[e.key])
    }
  }
  rail.onwheel=e=>{e.preventDefault();page.scrollTop+=e.deltaY*(e.deltaMode===1?line():1)}
  page.onscroll=sync
  const observer=new ResizeObserver(sync)
  observer.observe(page)
  return {
    setReading(value){
      reading=value
      page.classList.toggle('reading',value)
      requestAnimationFrame(sync)
    },
    dispose(){observer.disconnect()}
  }
}
