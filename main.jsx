import Heritage,{Collaborators} from './Heritage'
import Dining from './Dining'
import Contact from './Contact'
import React,{useState,useEffect,useRef} from 'react'
import {createRoot} from 'react-dom/client'
import {ArrowUpRight,ArrowRight,ArrowLeft,ArrowDown,X,Menu} from 'lucide-react'
import '@fontsource/instrument-serif/latin-400.css'
import '@fontsource/instrument-serif/latin-400-italic.css'
import '@fontsource/dm-sans/latin-400.css'
import './style.css'
import {chefs,menu} from './content'

const email='chaffinchef@gmail.com'
const slides=[0,11,10,7]
const photo=id=>'./'+id+'.webp'
function Hero(){
 const [index,set]=useState(0)
 const [id,title]=menu[slides[index]]
 const hero=useRef(null)
 useEffect(()=>{
  const el=hero.current
  const motion=window.matchMedia('(min-width:1100px) and (prefers-reduced-motion:no-preference)')
  let frame=0
  function update(){
   frame=0
   if(!motion.matches){el.style.removeProperty('--hero-scale');el.style.removeProperty('--hero-shift');return}
   const rect=el.getBoundingClientRect()
   const progress=Math.max(0,Math.min(1,-rect.top/Math.max(rect.height,1)))
   el.style.setProperty('--hero-scale',String(1+progress*.14))
   el.style.setProperty('--hero-shift',`${progress*rect.height*.04}px`)
  }
  function request(){if(!frame)frame=requestAnimationFrame(update)}
  window.addEventListener('scroll',request,{passive:true})
  window.addEventListener('resize',request)
  motion.addEventListener('change',request)
  request()
  return ()=>{cancelAnimationFrame(frame);window.removeEventListener('scroll',request);window.removeEventListener('resize',request);motion.removeEventListener('change',request)}
 },[])
 return <section className="hero" ref={hero}>
  <img key={id} src={photo(id)} alt={title}/>
  <div className="intro">
   <small>Nashville, TN &nbsp; / &nbsp; Est. 2024</small>
   <h1>This is Chaf <i>Chef</i>.</h1>
   <p>A highly exclusive dining experience.<br/>Dinner is served on an irregular basis.</p>
   <a className="pill" href="#experiences">Explore experiences <ArrowDown size={18}/></a>
  </div>
  <div className="controls"><span aria-live="polite">{title}</span>
   {[-1,1].map(step=><button key={step} aria-label={step<0?'Previous dish':'Next dish'} onClick={()=>set((index+4+step)%4)}>{step<0?<ArrowLeft/>:<ArrowRight/>}</button>)}
  </div>
 </section>
}
const profileLinkName=({name,shortName})=>shortName||name.split(' ')[0]
function Chefs(){
 const viewer=useRef()
 const [selected,setSelected]=useState(null)
 function show(src,alt){
  setSelected({src,alt})
  viewer.current.showModal()
 }
 return <>
  <section className="mast">
   <h1>Our <i>Chefs</i></h1>
   <a className="line collaborators-link" href="#chefs/collaborators">Distinguished Collaborators <ArrowDown size={15}/></a>
  </section>
  {chefs.map(chef=>{
   const {id,name,role,bio}=chef
   const first=profileLinkName(chef)
   const cover=photo(first)
   return <section className="profile" id={'chefs/'+first} key={name}>
    <button className="cover" onClick={()=>show(cover,name+' magazine cover')} aria-label={'Enlarge '+first+' cover'}><img src={cover} alt={name+' magazine cover'}/></button>
    <div>
     <h2>{name}</h2>
     <strong>{role}</strong>
     <p>{bio}</p>
     <div className="aside">
      <button onClick={()=>show(photo(id),name+' from the team email')} aria-label={'Enlarge '+first+' portrait'}><img src={photo(id)} alt={name}/></button>
      <button className="line" onClick={()=>show(cover,name+' magazine cover')}>Read the cover <ArrowUpRight size={18}/></button>
     </div>
    </div>
   </section>
  })}
  <Collaborators/>
  <dialog className="reader" ref={viewer} onClose={()=>setSelected(null)} aria-label={selected?.alt} onClick={e=>{if(e.target===viewer.current)viewer.current.close()}}>
   <button className="dismiss" aria-label="Close" onClick={()=>viewer.current.close()}><X/></button>
   {selected&&<button key={selected.src} className="zoom" aria-label="Toggle image zoom" onClick={e=>e.currentTarget.classList.toggle("large")}><img {...selected}/></button>}
  </dialog>
 </>
}
function Videos(){
 const videos=[
  {title:'Chef David Cooks',id:'IVPpK_fdHzc'},
  {title:'Chef Miguel Cooks',id:'9XCLR-uivhY'}
 ]
 return <section className="panel videos">
  <small>From the kitchen</small>
  <h1>Culinary <i>Films</i></h1>
  <div className="video-grid">
   {videos.map(({title,id})=><section key={id}>
    <iframe title={title} src={'https://www.youtube-nocookie.com/embed/'+id}
     referrerPolicy="strict-origin-when-cross-origin" allow="encrypted-media; picture-in-picture; fullscreen" allowFullScreen/>
    <h2>{title}</h2>
    <a className="line" href={'https://www.youtube.com/watch?v='+id} target="_blank" rel="noopener">
     Watch on YouTube <ArrowUpRight size={16}/>
    </a>
   </section>)}
  </div>
 </section>
}

function App(){
 const [route,routeTo]=useState(location.hash)
 const [open,toggle]=useState(false)
 const contact=route==='#contact'
 useEffect(()=>{
 const change=()=>routeTo(location.hash)
 window.addEventListener('hashchange',change)
 return ()=>window.removeEventListener('hashchange',change)
 },[])
 useEffect(()=>{
  const target=route==="#beverages"?null:document.getElementById(route.slice(1))
  if(target) target.scrollIntoView()
  else window.scrollTo(0,0)
 },[route])
 const brand=<a className="brand" href="#home"><img src={photo(28)} alt=""/>Chaf Chef</a>
 return <>
 <header onClick={e=>{if(e.target.closest('a'))toggle(false)}}>{brand}
 <nav className={open?'open':''}><a href="#home">Home</a><a href="#experiences">Experiences</a><a href="#beverages">Artisanal Elixirs</a><a href="#heritage">Our Heritage</a><a href="#chefs">Our Chefs</a><a href="#videos">Films</a></nav>
 <a className="pill" href="#contact">Contact us <ArrowUpRight size={17}/></a>
 <button className="mobile" aria-label="Menu" aria-expanded={open} onClick={()=>toggle(!open)}>{open?<X/>:<Menu/>}</button></header>
 <main>{route==='#heritage'?<Heritage/>:route==='#videos'?<Videos/>:route==='#beverages'?<Dining drinks/>:route.split('/')[0]==='#chefs'?<Chefs/>:contact?<Contact email={email}/>:
 <><Hero/><Dining/>
 <section id="team" className="panel"><small>The people behind the plates</small><h2>Our <i>Chefs</i></h2>
 <p>Chaf Chef started in a dorm at Chaffin Place in 2024. Three kitchens later, we’ve gained roughly one countertop and kept the same four friends.</p>
 <a className="line" href="#chefs">Meet the four Chefs <ArrowRight size={18}/></a></section></>}</main>
 <footer>{brand}
 <div className="socials">
  <a className="pill" href="https://www.tiktok.com/@chaffinchef" target="_blank" rel="noopener noreferrer">TikTok <ArrowUpRight size={16}/></a>
  <a className="pill" href="https://www.instagram.com/chaf_chef/" target="_blank" rel="noopener noreferrer">Instagram <ArrowUpRight size={16}/></a>
  <a className="pill" href="https://www.linkedin.com/in/chaffin-chef-65b994380/" target="_blank" rel="noopener noreferrer">LinkedIn <ArrowUpRight size={16}/></a>
 </div>
 <span>A dorm room cooking project · No orders or reservations</span><a href={'mailto:'+email}>{email}</a></footer></>
}
createRoot(document.getElementById('root')).render(<App/>)

