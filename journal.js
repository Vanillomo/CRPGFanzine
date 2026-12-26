const logPanel=document.createElement('section')
logPanel.id='rt'
logPanel.hidden=true
document.body.append(logPanel)
window.journals=window.journals||{}
window.journals[2186680]=({showLibrary,goToPage})=>{
  const works=[
    ['菠萝','插画',32],['Paradeisos','插画',33],
    ['元龍','插画 Ⅰ',34],['元龍','插画 Ⅱ',35],
    ['宿莽','克拉克之星',36],['宿莽','决斗十诫',40]
  ]
  logPanel.hidden=false
  logPanel.innerHTML=`
    <header><button id="returnShelf">‹　游戏库</button><strong>行商浪人　 /　 任务日志</strong><button id="returnBook">翻到原书　↗</button></header>
    <article>
      <nav></nav><aside><h2>作品清单</h2><div id="entries"></div></aside>
      <section class="monitor"><header><span id="byline"></span><span id="folio"></span></header><div id="display"></div></section>
    </article>
    <dialog id="artZoom"><img alt="插画放大"><button>关闭 ×</button></dialog>`
  const find=selector=>logPanel.querySelector(selector)
  const zoom=find('#artZoom')
  const display=find('#display')
  let page=32
  function leave(){
    if(zoom.open)zoom.close()
    logPanel.hidden=true
    document.removeEventListener('keydown',handle,true)
  }
  function handle(e){
    if(zoom.open)return
    e.stopPropagation()
    if(e.key==='Escape')find('#returnShelf').click()
  }
  document.addEventListener('keydown',handle,true)
  find('#returnShelf').onclick=()=>{leave();showLibrary()}
  find('#returnBook').onclick=()=>{leave();goToPage(page)}
  zoom.querySelector('button').onclick=()=>zoom.close()
  function select(index){
    const [author,title,n]=works[index]
    page=n
    find('#byline').textContent=author+'　 /　'+title
    find('#folio').textContent='P. '+n
    display.replaceChildren()
    display.scrollTop=0
    find('#entries').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.index==index)))
    if(index<4){
      const view=document.createElement('button')
      view.className='portrait'
      view.title='放大查看'
      const img=new Image()
      img.src=source(n)
      img.alt=author+' '+title
      view.append(img)
      view.onclick=()=>{
        zoom.querySelector('img').src=img.src
        zoom.showModal()
        zoom.scrollTop=0
      }
      display.append(view)
    }else{
      const story=document.createElement('section')
      story.className='story'
      for(const [i,line] of window.rtStories[index-4].entries()){
        const block=document.createElement(i?'p':'h2')
        block.textContent=i?line:title
        story.append(block)
      }
      display.append(story)
    }
  }
  for(const [filter,label] of ['全部','插画','文章'].entries()){
    const tab=document.createElement('button')
    tab.textContent=label
    tab.onclick=()=>{
      find('nav').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b===tab)))
      find('#entries').replaceChildren()
      works.forEach(([author,title,n],i)=>{
        if(filter && filter!==(i<4?1:2))return
        const item=document.createElement('button')
        item.dataset.index=i
        item.innerHTML=`<img alt="" src="covers/thumb${n}.webp"><span>${author}<small>${title}</small></span><b>›</b>`
        item.onclick=()=>select(i)
        find('#entries').append(item)
      })
      find('#entries button').click()
    }
    find('nav').append(tab)
  }
  find('nav button').click()
}


