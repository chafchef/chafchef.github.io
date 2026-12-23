import wix from './wix-menu.json'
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
 return <section className="hero">
  <img key={id} src={photo(id)} alt={title}/>
  <div className="intro">
   <small>Nashville, TN &nbsp; / &nbsp; Est. 2024</small>
   <h1>This is Chaf <i>Chef</i>.</h1>
   <p>A highly exclusive dining experience.<br/>Dinner is served on an irregular basis.</p>
   <a className="pill" href="#experiences">Explore experiences <ArrowDown size={18}/></a>
  </div>
  <div className="controls"><span aria-live="polite">0{index+1} &nbsp; / &nbsp; 04　 {title}</span>
   {[-1,1].map(step=><button key={step} aria-label={step<0?'Previous dish':'Next dish'} onClick={()=>set((index+4+step)%4)}>{step<0?<ArrowLeft/>:<ArrowRight/>}</button>)}
  </div>
 </section>
}
const groups=[
 {title:wix[0].section,intro:wix[0].intro,items:menu.slice(0,3)},
 {title:wix[3].section,intro:wix[3].intro,items:menu.slice(3,9)},
 {title:wix[9].section,intro:wix[9].intro,items:menu.slice(9,10)},
 {title:'More from the Kitchen',items:menu.slice(10)}
]
function Experiences(){
 const [expanded,setExpanded]=useState([0])
 const all=expanded.length===groups.length
 const [dish,select]=useState(menu[0])
 const info=wix[dish[0]===12?0:dish[0]]
 function show(item){
  select(item)
  ref.current.showModal()
  ref.current.scrollTop=0
 }
 const ref=useRef()
 return <section id="experiences" className="panel">
 <small>From the kitchen</small>
 <div className="row"><h2>Experiences</h2><button className="line" aria-expanded={all} onClick={()=>setExpanded(all?[]:groups.map((_,i)=>i))}>{all?'Show less':'View all dishes'} {all?<ArrowDown size={18} style={{transform:'rotate(180deg)'}}/>:<ArrowRight size={18}/>}</button></div>
 <p className="menu-note">Deluxe Premium Tasting Menu · Served on an irregular basis.</p>
 {groups.map(({title,items,intro},i)=>{
  const open=expanded.includes(i)
  return <section className="course" key={title}>
   <h3><button aria-expanded={open} aria-controls={'course-'+i}
    onClick={()=>setExpanded(open?expanded.filter(n=>n!==i):[...expanded,i])}>
    {title}<ArrowDown size={23} aria-hidden="true"/>
   </button></h3>
   {intro&&<p className="course-intro">{intro}</p>}
   <div id={'course-'+i} hidden={!open}>
    <div className="grid">{items.map(item=><button className="card" key={item[0]} onClick={()=>show(item)}>
     <img loading="lazy" src={photo(item[0])} alt=""/><span>{item[1]}<ArrowUpRight size={21}/></span>
    </button>)}</div>
   </div>
  </section>
 })}
 <dialog ref={ref} aria-label={info?.name||dish[1]} onClick={e=>{if(e.target===ref.current)ref.current.close()}}>
 <article><button aria-label="Close" onClick={()=>ref.current.close()}><X/></button>
  <img src={photo(dish[0])} alt={dish[1]}/>
  {info&&<small>{info.section}</small>}
  <h3>{info?.name||dish[1]}</h3>
  <p>{info?.description||dish[2]}</p>
  {info&&<>
   <dl>{info.prices.map(([label,price])=><div key={label}><dt>{label}</dt><dd>{price}</dd></div>)}</dl>

  </>}
 </article></dialog>
 </section>
}
function Chefs(){
 const viewer=useRef()
 const [selected,setSelected]=useState(null)
 function show(src,alt){
  setSelected({src,alt})
  viewer.current.showModal()
 }
 return <>
  <section className="mast">
   <small>Chaf Chef　 /　 The team issue</small>
   <h1>Our <i>Chefs</i></h1>
   <div className="jump">{chefs.map(({name})=><a key={name} href={'#chefs/'+name.split(' ')[0]}>{name.split(' ')[0]} <ArrowDown size={15}/></a>)}</div>
  </section>
  {chefs.map(({id,name,role,bio},i)=>{
   const first=name.split(' ')[0]
   const cover=photo(first)
   return <section className="profile" id={'chefs/'+first} key={name}>
    <button className="cover" onClick={()=>show(cover,name+' magazine cover')} aria-label={'Enlarge '+first+' cover'}><img src={cover} alt={name+' magazine cover'}/></button>
    <div>
     <small>Profile　0{i+1} / 04</small>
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
  <dialog className="reader" ref={viewer} onClose={()=>setSelected(null)} aria-label={selected?.alt} onClick={e=>{if(e.target===viewer.current)viewer.current.close()}}>
   <button className="dismiss" aria-label="Close" onClick={()=>viewer.current.close()}><X/></button>
   {selected&&<button key={selected.src} className="zoom" aria-label="Toggle image zoom" onClick={e=>e.currentTarget.classList.toggle("large")}><img {...selected}/></button>}
  </dialog>
 </>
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
  const target=document.getElementById(route.slice(1))
  if(target) target.scrollIntoView()
  else window.scrollTo(0,0)
 },[route])
 const brand=<a className="brand" href="#home"><img src={photo(28)} alt=""/>Chaf Chef</a>
 return <>
 <header onClick={e=>{if(e.target.closest('a'))toggle(false)}}>{brand}
 <nav className={open?'open':''}><a href="#home">Home</a><a href="#experiences">Experiences</a><a href="#chefs">Our Chefs</a></nav>
 <a className="pill" href="#contact">Contact us <ArrowUpRight size={17}/></a>
 <button className="mobile" aria-label="Menu" aria-expanded={open} onClick={()=>toggle(!open)}>{open?<X/>:<Menu/>}</button></header>
 <main>{route.split('/')[0]==='#chefs'?<Chefs/>:contact?<Contact email={email}/>:
 <><Hero/><Experiences/>
 <section id="team" className="panel"><small>The people behind the plates</small><h2>Our <i>Chefs</i></h2>
 <p>Chaf Chef started in a dorm at Chaffin Place in 2024. Three kitchens later, we’ve gained roughly one countertop and kept the same four friends.</p>
 <a className="line" href="#chefs">Meet the four Chefs <ArrowRight size={18}/></a></section></>}</main>
 <footer>{brand}<span>A dorm room cooking project · No orders or reservations</span><a href={'mailto:'+email}>{email}</a></footer></>
}
createRoot(document.getElementById('root')).render(<App/>)

