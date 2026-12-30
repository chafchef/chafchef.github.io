import React,{useEffect,useRef,useState} from 'react'
import {ArrowUpRight,ArrowRight,ArrowLeft,ArrowDown,X} from 'lucide-react'
import {menu_items,disclaimer,section_intros} from './menu.json'
import lighting from './menuLighting.json'
import wix from './wix-menu.json'

const courses=Object.groupBy(menu_items,item=>item.section)
const food=Object.keys(courses).filter(name=>name!=='Artisanal Elixirs')
const beverages=['Artisanal Elixirs']
const intros={[wix[0].section]:wix[0].intro,...section_intros}
const money=value=>'$'+value.toLocaleString('en-US')
const url=(path,small=false)=>'./'+path+(small?'.small.webp':'.webp')

// Lift midtones in sRGB while keeping black and white fixed.
const curves={
 light:'0 .157 .30 .432 .557 .674 .787 .896 1',
 medium:'0 .19 .35 .495 .62 .73 .83 .92 1',
 strong:'0 .23 .41 .56 .69 .79 .87 .94 1'
}
function MenuLighting(){
 return <svg width="0" height="0" style={{position:'absolute'}} aria-hidden="true">
  <defs>{Object.entries(curves).map(([name,values])=>
   <filter key={name} id={'menu-'+name} colorInterpolationFilters="sRGB">
    <feComponentTransfer>
     <feFuncR type="table" tableValues={values}/>
     <feFuncG type="table" tableValues={values}/>
     <feFuncB type="table" tableValues={values}/>
    </feComponentTransfer>
   </filter>
  )}</defs>
 </svg>
}
function tone(path){
 return lighting[path]?{'--menu-light':'url(#menu-'+lighting[path]+')'}:undefined
}

function Gallery({variant,title}){
 const [photo,setPhoto]=useState(variant.hero_image)
 const images=variant.gallery_images
 if(!photo)return <div className="missing">Photo not yet available</div>
 const index=images.indexOf(photo)
 const move=step=>setPhoto(images[(index+step+images.length)%images.length])
 return <>
  <img key={photo} style={tone(photo)} className="dish-photo" src={url(photo)} alt={title+' · '+variant.label}/>
  {images.length>1&&<div className="gallery-controls">
   <button aria-label="Previous photo" onClick={()=>move(-1)}><ArrowLeft/></button>
   <span aria-live="polite">{index+1} / {images.length}</span>
   <button aria-label="Next photo" onClick={()=>move(1)}><ArrowRight/></button>
  </div>}
 </>
}

function Details({item,close}){
 const ref=useRef()
 useEffect(()=>{ref.current.showModal()},[])
 const [id,choose]=useState(item.default_variant_id)
 const [extras,setExtras]=useState([])
 const variant=item.variants.find(v=>v.variant_id===id)
 const total=extras.reduce((sum,x)=>sum+x.surcharge_usd,variant.price_usd)
 const captions=[...new Set([item.instagram_subtitle,item.variants.length>1&&variant.official_instagram_name].filter(Boolean))]
 return <dialog ref={ref} aria-labelledby="dish-name" onClose={close}
  onClick={e=>{if(e.target===ref.current)ref.current.close()}}>
  <article>
   <button aria-label="Close" onClick={()=>ref.current.close()}><X/></button>
   <Gallery key={id} variant={variant} title={item.display_title}/>
   <small>{item.section}</small>
   <h3 id="dish-name">{item.display_title}</h3>
   {captions.map(text=><p className="caption" key={text}>{text}</p>)}
   <p>{item.description}</p>
   {item.variants.length>1&&<label>Choose a version
    <select value={id} onChange={e=>choose(e.target.value)}>
     {item.variants.map(v=><option key={v.variant_id} value={v.variant_id}>{v.label} — {money(v.price_usd)}</option>)}
    </select>
   </label>}
   {variant.description&&variant.description!==item.description&&<p>{variant.description}</p>}
   {item.customizations.length>0&&<fieldset><legend>Optional extras</legend>
    {item.customizations.map(x=><label key={x.label}>
     <input type="checkbox" checked={extras.includes(x)} onChange={e=>setExtras(e.target.checked?[...extras,x]:extras.filter(y=>y!==x))}/>
     {x.label}<b>+{money(x.surcharge_usd)}</b>
    </label>)}
   </fieldset>}
   <dl><div><dt>Total</dt><dd aria-live="polite">{money(total)}</dd></div></dl>
   <p className="caption">{disclaimer}</p>
  </article>
 </dialog>
}

export default function Dining({drinks=false}){
 const groups=drinks?beverages:food
 const [expanded,setExpanded]=useState([groups[0]])
 const [dish,select]=useState(null)
 const [active,setActive]=useState(groups[0])
 const menuRef=useRef(null)

 // Keep the desktop rail in sync with the section at the reading position.
 useEffect(()=>{
  if(drinks)return
  const media=window.matchMedia('(min-width:1100px)')
  let frame=0
  function update(){
   frame=0
   if(!media.matches)return
   const headings=[...menuRef.current.querySelectorAll('[data-menu-heading]')]
   const readingLine=Math.min(170,window.innerHeight*.28)
   let current=headings[0]
   for(const heading of headings){
    if(heading.getBoundingClientRect().top<=readingLine)current=heading
    else break
   }
   if(current)setActive(current.dataset.menuHeading)
  }
  function request(){if(!frame)frame=requestAnimationFrame(update)}
  window.addEventListener('scroll',request,{passive:true})
  window.addEventListener('resize',request)
  media.addEventListener('change',request)
  request()
  return ()=>{cancelAnimationFrame(frame);window.removeEventListener('scroll',request);window.removeEventListener('resize',request);media.removeEventListener('change',request)}
 },[drinks,expanded])

 // Reveal only the cards that enter view, without hiding any content by default.
 useEffect(()=>{
  const media=window.matchMedia('(min-width:1100px) and (prefers-reduced-motion:no-preference)')
  let observer
  function observe(){
   observer?.disconnect()
   if(!media.matches||!('IntersectionObserver' in window))return
   observer=new IntersectionObserver(entries=>{
    for(const entry of entries){
     if(entry.isIntersecting){entry.target.classList.add('card-revealed');observer.unobserve(entry.target)}
    }
   },{threshold:.12})
   menuRef.current.querySelectorAll('.grid .card:not(.card-revealed)').forEach(card=>observer.observe(card))
  }
  media.addEventListener('change',observe)
  observe()
  return ()=>{observer?.disconnect();media.removeEventListener('change',observe)}
 },[drinks,expanded])

 function jumpTo(title,index){
  setExpanded(current=>current.includes(title)?current:[...current,title])
  setActive(title)
  const heading=document.getElementById('heading-'+index)
  if(!heading)return
  heading.focus({preventScroll:true})
  const smooth=window.matchMedia('(min-width:1100px) and (prefers-reduced-motion:no-preference)').matches
  heading.scrollIntoView({block:'start',behavior:smooth?'smooth':'auto'})
 }
 const all=expanded.length===groups.length
 return <section ref={menuRef} id="experiences" className={drinks?"panel":"panel food-menu"}>
  <MenuLighting/>
  <small>{drinks?'From the bar':'From the kitchen'}</small>
  <div className="row"><h2>{drinks?'Artisanal Elixirs':'Experiences'}</h2>
   {drinks?<a className="line" href="#experiences">Explore experiences <ArrowRight size={18}/></a>:
    <button className="line" aria-expanded={all} onClick={()=>setExpanded(all?[]:groups)}>
     {all?'Show less':'View all dishes'} <ArrowDown size={18}/>
    </button>}
  </div>
  {!drinks&&<p className="menu-note">Deluxe Premium Tasting Menu · Served on an irregular basis.</p>}
  <div className={drinks?"menu-layout":"menu-layout has-rail"}>
   {!drinks&&<aside className="category-rail" aria-label="Food categories" role="navigation">
    <div className="category-rail-panel">
     {groups.map((title,i)=><button key={title} type="button" aria-label={title} aria-controls={'course-'+i}
      aria-current={active===title?'location':undefined} onClick={()=>jumpTo(title,i)}>
      <span className="category-number" aria-hidden="true">{String(i+1).padStart(2,'0')}</span>
      <span className="category-name">{title}</span>
     </button>)}
    </div>
   </aside>}
   <div className="menu-courses">
  {groups.map((title,i)=>{
   const open=expanded.includes(title)
   const signature=title==="Signature Selections"
   return <React.Fragment key={title}>
   {i===1&&!drinks&&<div className="category-links" role="navigation" aria-label="Food categories">
    <small id="category-index" tabIndex={-1}>Browse by category</small>
    <div>{groups.slice(1).map((name,index)=>
     <button key={name} aria-controls={'course-'+(index+1)} onClick={()=>jumpTo(name,index+1)}>
      {name}<ArrowDown size={15} aria-hidden="true"/>
     </button>
    )}</div>
   </div>}
   <section className={signature?"course signature":"course"}>
    {!drinks&&<h3><button id={'heading-'+i} data-menu-heading={title} aria-expanded={open} aria-controls={'course-'+i}
     onClick={()=>setExpanded(current=>current.includes(title)?current.filter(n=>n!==title):[...current,title])}>
     {signature?<span>Signature <em>Selections</em></span>:title}<ArrowDown size={23} aria-hidden="true"/>
    </button></h3>}
    {intros[title]&&<p className="course-intro">{intros[title]}</p>}
    <div id={'course-'+i} hidden={!open}>
     {open&&<div className="grid">{courses[title].map(item=>
      <button className="card" data-item={item.item_id} key={item.item_id} onClick={()=>select(item)}>
       <div className={drinks?"cocktail-frame":undefined} data-drink={drinks?item.item_id:undefined}>
       <img style={tone(item.hero_image)} loading="lazy" src={url(item.hero_image,!drinks)} alt=""
        srcSet={drinks?undefined:url(item.hero_image,!drinks)+' 1x, '+url(item.hero_image)+' 2x'}/></div>
       <span>{item.display_title}<ArrowUpRight size={21}/></span>
       {item.default_variant_id==='regular-flan'&&<div className="caption">Pictured: Special Chocoflan</div>}
      </button>)}</div>}
     {open&&i>0&&!drinks&&<button className="line category-back" onClick={()=>{
      const index=document.getElementById('category-index')
      index.focus({preventScroll:true})
      index.scrollIntoView()
     }}>Back to categories <ArrowDown size={15} aria-hidden="true"/></button>}
    </div>
   </section>
   </React.Fragment>
  })}
   </div>
  </div>
  <p className="caption">{disclaimer}</p>
  {dish&&<Details item={dish} close={()=>select(null)}/>}
 </section>
}
