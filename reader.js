const games = [
  ['博德之门3',5,1086940],
  ['神界：原罪2',19,435150],
  ['战锤40K：行商浪人',31,2186680],
  ['开拓者：拥王者',43,640820],
  ['开拓者：正义之怒',52,1184370],
  ['龙腾世纪',66,47810],
  ['质量效应',84,1328670],
  ['异域镇魂曲',91,466300,null,95]
]
const $ = id => document.getElementById(id)
const stage = $('stage')
const frame = $('float')
const library = $('library')
const modal = document.querySelector('dialog')
// Keep original PDF references stable. The two inside covers are blank.
const last = 104
const source = n => 'pages/'+n+'.webp'
function sheet(n){
  if(n===1)return source('封面')
  if(n===last)return source('封底')
  if(n===2 || n===last-1)return null
  return source(n-2)
}
let reader, single, current = 1
function update(index) {
  current = index+1
  const edge = current===1 || current===last
  frame.classList.toggle('edge',edge)
  frame.style.transform = single || !edge ? '' : 'translateX('+(current===1?-25:25)+'%)'
  const right = index+1
  $('counter').defaultValue = edge ? (current===1?'封面':'封底') : (right-1)+'–'+right+' / '+(last-2)
  $('counter').value=$('counter').defaultValue
  $('prev').disabled = current===1
  $('next').disabled = current===last
  // The right leaf is one page ahead of the original PDF numbering.
  const section = !edge && games.find(([,start,id,,end],i)=>
    window.journals?.[id] && right>=start+1 && right<=(end!==undefined?end+1:games[i+1]?.[1]??last))
  $('game').hidden = !section
  if(section) {
    $('game').textContent = section[0]+' ↗'
    $('game').onclick = ()=>openGame(section,right-1)
  }
  for(let i=Math.max(1,current-3);i<=Math.min(last,current+5);i++){
    const url=sheet(i)
    if(url) document.querySelector('[data-number="'+i+'"]').firstElementChild.setAttribute('src',url)
  }
}
function layout(){
  const width = stage.clientWidth*.93
  const height = stage.clientHeight*.94
  single = false
  const w = Math.floor(Math.min(width/(single?1:2),height*.705))
  const h = Math.round(w/.705)
  frame.style.width = w*(single?1:2)+'px'
  frame.style.height = h+'px'
  if(reader) reader.destroy()
  const book = document.createElement('div')
  frame.replaceChildren(book)
  book.id='book'
  for(let n=1;n<=last;n++){
    const page=document.createElement('div')
    page.className='page'
    page.dataset.number=n
    const image = new Image()
    image.alt = n===1?'封面':n===last?'封底':'第 '+(n-1)+' 页'
    image.draggable = false
    image.style.cssText = 'display:block;width:100%;height:100%;pointer-events:none'
    if(sheet(n)) page.append(image)
    else page.style.backgroundColor='#fff'
    book.append(page)
  }
  reader=new St.PageFlip(book,{width:w,height:h,size:'stretch',minWidth:w,minHeight:1,maxWidth:w,maxHeight:h,
    showCover:true,usePortrait:single,autoSize:false,startPage:current-1,flippingTime:720,maxShadowOpacity:.38})
  reader.on('flip',e=>update(e.data))
  reader.loadFromHTML(Array.from(book.children))
  update(reader.getCurrentPageIndex())
}
function openGame(game,originalPage){
  const [name,start,id]=game
  library.hidden=true
  // Register a journal renderer by Steam ID or section name.
  const journal=window.journals?.[id || name]
  if(journal) return journal({name,start,showLibrary,goToPage,originalPage})
  goToPage(start)
}
function goToPage(n){
  library.hidden=true
  reader.turnToPage(n+1)
}
function showLibrary(){
  library.hidden=false
}
// The book uses PDF order for spread boundaries, independent of the library.
const shelfOrder=[435150,1086940,47810,1328670,640820,1184370,2186680,466300]
for(const idOnShelf of shelfOrder){
  const game=games.find(g=>g[2]===idOnShelf)
  const [name,start,id,art]=game
  const button=document.createElement('button')
  const img=new Image()
  img.src=id?'covers/'+id+'.jpg':source(art)
  img.alt=''
  button.append(img,name)
  button.onclick=()=>openGame(game)
  $('grid').append(button)
}
$('choose').onclick=showLibrary
$('back').onclick=()=>library.hidden=true
$('prev').onclick=()=>reader.flipPrev()
$('next').onclick=()=>reader.flipNext()
$('zoom').onclick=()=>{
  const count=single || current===1 || current===last?1:2
  $('detail').replaceChildren()
  $('detail').style.cssText='display:flex;width:'+count*1310+'px'
  for(let i=0;i<count;i++){
    const img=new Image()
    const url=sheet(current+i)
    if(url) img.src=url
    else img.style.backgroundColor='#fff'
    img.style.width=100/count+'%'
    $('detail').append(img)
  }
  modal.showModal()
  modal.scrollTo(0,0)
}
$('close').onclick=()=>modal.close()
const pageField=$('counter')
pageField.onfocus=()=>pageField.select()
pageField.onclick=()=>{if(pageField.value===pageField.defaultValue)pageField.select()}
pageField.oninput=()=>pageField.setCustomValidity('')
pageField.onblur=()=>{
  pageField.value=pageField.defaultValue
  pageField.setCustomValidity('')
}
pageField.onkeydown=e=>{
  e.stopPropagation()
  if(e.key==='Escape')pageField.blur()
  if(e.key!=='Enter'||e.isComposing)return
  const value=pageField.value.trim()
  const number=Number(value)
  if(!/^\d+$/.test(value)||number>last-1){
    pageField.setCustomValidity('请输入 0–103，0 为封面，103 为封底')
    pageField.reportValidity()
    pageField.select()
    return
  }
  pageField.blur()
  reader.turnToPage(number)
}
document.onkeydown=e=>{
  if(modal.open)return
  if(document.querySelector('dialog[open]'))return
  if(e.key==='Escape' && library.hidden){showLibrary();return}
  if(!library.hidden)return
  if(e.key==='ArrowRight')$('next').click()
  if(e.key==='ArrowLeft')$('prev').click()
}
let timer
window.onresize=()=>{
  clearTimeout(timer)
  timer=setTimeout(layout,180)
}
layout()
