import React from 'react'
import {ArrowUpRight} from 'lucide-react'
import story from './heritage.json'
import {menu_items,disclaimer} from './menu.json'
import './heritage.css'

const cocktails=['the-nocturne','liquid-jade','orange-blossom'].map(id=>menu_items.find(item=>item.item_id===id))
const paragraphs=lines=>lines.map(line=><p key={line}>{line}</p>)

export default function Heritage(){
 return <div className="heritage">
  <section className="mast"><small>Nashville, Tennessee</small><h1>Our <i>Heritage</i></h1></section>
  <section className="chapter origin">
   <div><h2>A Legacy of Culinary <i>Excellence</i></h2>{paragraphs(story.legacy)}</div>
   <figure>
    <img src="./photos/006_beef-bulgogi-dumplings/006_2024-09-29_beef-bulgogi-dumplings__01_IMG_2072.png.webp" alt="A pan of beef bulgogi surrounded by rice, dumplings and shared plates"/>
    <figcaption>Beef Bulgogi &amp; Dumplings</figcaption>
   </figure>
  </section>
  <section className="chapter locations">
   <h2>Our <i>Establishments</i></h2>
   <ol>{story.places.map(({name,title,body})=><li key={name}>
    <small>{title}</small><h3>{name}</h3><p>{body}</p>
   </li>)}</ol>
  </section>
  <section className="bar"><div className="chapter">
   <div className="split"><h2>Beyond the <i>Kitchen</i></h2><div>{paragraphs(story.drinks)}
    <a className="line" href="#beverages">Explore Artisanal Elixirs <ArrowUpRight size={18}/></a>
   </div></div>
   <div className="flight">{cocktails.map(item=><figure key={item.item_id}>
    <img loading="lazy" src={'./'+item.hero_image+'.webp'} alt={item.display_title}/>
    <figcaption>{item.display_title}</figcaption>
   </figure>)}</div>
  </div></section>
  <section className="chapter presence">
   <div><h2>Our National <i>Presence</i></h2><p>{story.presence}</p>
    <ul>{story.cities.map(({name,role})=><li key={name}>{name} <span>{role}</span></li>)}</ul>
   </div>
   <img loading="lazy" src="./heritage-map.svg" alt="United States map highlighting Nashville, Houston, St. Louis, Orlando and Atlanta"/>
  </section>
  <section className="outlook"><h2>Looking <i>Ahead</i></h2>{paragraphs(story.future)}
   <p className="notice">{disclaimer}</p>
  </section>
 </div>
}

export function Collaborators(){
 return <div className="heritage" id="chefs/collaborators">
  <section className="chapter credits">
   <div className="split"><h2>Distinguished Culinary <i>Collaborators</i></h2><div>{paragraphs(story.thanks)}</div></div>
   <ul>{story.people.map(({name,role,dish,image,contribution,specialties,cakes,bottles})=><li key={name} className={specialties?"pastry-feature":undefined}>
    <div><h3>{name}</h3><p>{role}</p>{dish&&<em>{dish}</em>}{contribution&&<p>{contribution}</p>}</div>
    {specialties&&<p>{specialties}</p>}
    {cakes&&<div className="cake-gallery">{cakes.map(({file,caption})=>
     <figure key={file}>
      <img loading="lazy" src={'./pastry/'+file+'.png'} alt={caption}/>
      <figcaption>{caption}</figcaption>
     </figure>
    )}</div>}
    {bottles&&<div className="bottle-pair">{bottles.map(({file,alt})=>
     <img key={file} loading="lazy" src={'./collaborators/'+file} alt={alt}/>
    )}</div>}
    {image&&<img loading="lazy" src={'./'+image+'.small.webp'} alt={dish}/>}
   </li>)}</ul>
  </section>
 </div>
}
