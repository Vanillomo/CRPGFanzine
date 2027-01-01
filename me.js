(()=>{
  const groups=[['醉钰',[85]],['AB',[86]],['饭团',[87,88,89,90]]]
  const panel=document.createElement('dialog')
  panel.id='me'
  panel.setAttribute('aria-label','质量效应日志')
  panel.innerHTML=`<section>
    <h1>日志</h1>
    <div class="tab">作品</div>
    <div class="catalog"></div>
    <div class="links"><button>原书</button><button>游戏库</button></div>
    <h2></h2><button class="preview" aria-label="查看大图"><img></button>
    <button class="exit" aria-label="返回游戏库"></button>
  </section><dialog aria-label="大图"></dialog>`
  document.body.append(panel)
  const find=s=>panel.querySelector(s)
  const image=find('.preview img')
  let page=85
  function select(n){
    page=n
    const [author,pages]=groups.find(([,pages])=>pages.includes(n))
    const label=author+' / 图'+(pages.length>1?pages.indexOf(n)+1:'')
    find('h2').textContent=image.alt=label
    image.src='me-art/'+n+'.webp'
    const list=find('.catalog')
    list.replaceChildren()
    for(const [name,items] of groups){
      const active=items.includes(page)
      const row=document.createElement('button')
      row.textContent=name
      row.setAttribute('aria-expanded',active)
      row.onclick=()=>select(items[0])
      list.append(row)
      if(!active)continue
      items.forEach((item,i)=>{
        const child=document.createElement('button')
        child.className='leaf'
        child.textContent=items.length>1?'图'+(i+1):'图'
        child.setAttribute('aria-current',item===page)
        child.onclick=()=>select(item)
        list.append(child)
      })
    }
  }
  find('.preview').onclick=()=>openJournalArt(find('dialog'),[image])
  window.journals[1328670]=({originalPage,showLibrary,goToPage})=>{
    const exit=()=>{panel.close();showLibrary()}
    panel.oncancel=showLibrary
    find('.exit').onclick=find('.links button:last-child').onclick=exit
    find('.links button').onclick=()=>{panel.close();goToPage(page)}
    if(originalPage>=85 && originalPage<=90 && (page|1)!==originalPage)page=originalPage
    select(page)
    panel.showModal()
  }
})()

