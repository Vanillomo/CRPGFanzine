function registerJournal({id,appId,entries,stories,heading,artCount,spread,lastPage}){
  const panel = document.createElement('dialog')
  panel.id = id
  document.body.append(panel)
  window.journals[appId] = ({showLibrary,goToPage}) => {
    panel.innerHTML = `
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
        large.querySelector('div').replaceChildren(...Array.from(viewer.children,img=>img.cloneNode()))
        large.showModal()
        large.scrollTop = 0
      }
      content.replaceChildren(viewer)
      get('footer').textContent = '第 '+pages.join('–')+' 页'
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
      selected = i
      const [author,title,page] = entries[i]
      currentPage = page
      for(const button of list.children)button.setAttribute('aria-pressed',String(Number(button.dataset.index)===i))
      get('h2').textContent = i<artCount ? author+'　·　'+title : title
      content.scrollTop = 0
      if(i<artCount)return showArt(spread.includes(page)?spread:[page])
      content.replaceChildren()
      get('footer').textContent = author+'　 /　 第 '+page+'–'+(entries[i+1]?.[2]-1 || lastPage)+' 页'
      for(const paragraph of stories[i-artCount]){
        const p = document.createElement('p')
        p.textContent = paragraph
        content.append(p)
      }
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
  artCount:4,spread:[22,23],lastPage:30,
  entries: [
    ['Dann','插画 Ⅰ',20],['Dann','插画 Ⅱ',21],
    ['欧阳桂花','插画 Ⅰ',22],['欧阳桂花','插画 Ⅱ',23],
    ['宿莽','矮人能用精灵的长靴潜行吗',24],['随意','前夕',28]
  ]
})
registerJournal({
  id:'bg3',appId:1086940,heading:'博德之门 III',stories:window.bgStories,
  artCount:7,spread:[12,13],lastPage:18,
  entries:[
    ['Dann','插画 Ⅰ',6],['Dann','插画 Ⅱ',7],
    ['白芷','插画 Ⅰ',8],['白芷','插画 Ⅱ',9],
    ['菠萝','插画',10],['萧衍','插画',11],
    ['Paradeisos','跨页插画',12],
    ['随意','德卡里奥斯教授的工作时间和其他传闻',14]
  ]
})


