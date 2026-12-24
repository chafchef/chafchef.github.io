import {ArrowUpRight as ArrowUpRightIcon} from 'lucide-react'
import React,{useState} from 'react'
const endpoint='https://formspree.io/f/mgayzqkd'
const miguel='Complaint about Executive Chef Miguel'
const nik='Complaint about Director of Beverages Nikolas'
const reasons=['Suggestion','Comment','Complaint','Complaint about Sous Chef Joey',
 'Complaint about ATL Joey',miguel,'Complaint about Chef David',nik]

export default function Contact({email}){
 const [reason,choose]=useState('')
 const [confirmed,confirm]=useState(false)
 const special=reason===miguel||reason===nik
 const blocked=special&&(!confirmed||reason===nik)
 const [goodChoice,setGoodChoice]=useState(false)
 function change(value){
  setGoodChoice(false)
  choose(value)
  confirm(false)
 }
 const [status,setStatus]=useState('idle')
 const sending=status==='sending'
 async function submit(e){
  e.preventDefault()
  if(blocked||sending)return
  const form=e.currentTarget
  const fields=new FormData(form)
  fields.set('reason',reason)
  fields.set('_subject','Chaf Chef | '+reason)
  setStatus('sending')
  try{
   const response=await fetch(endpoint,{
    method:'POST',body:fields,headers:{Accept:'application/json'},
    signal:AbortSignal.timeout(10000)
   })
   const result=await response.json()
   if(/activat|confirm your email/i.test(result.message||'')){
    setStatus('activation')
    return
   }
   if(!response.ok || result.ok===false || result.success===false || result.errors?.length) throw new Error()
   form.reset()
   change('')
   setStatus('sent')
  }catch(error){
   setStatus(error.name==='TimeoutError'?'timeout':'error')
  }
 }
 return <section className="contact panel">
  <div><small>Nashville, Tennessee</small>
   <h2>Contact <i>us</i></h2>
   <p>Compliments go straight to the kitchen. Complaints go straight to Joey.</p>
   <a className="line" href={'mailto:'+email}>{email} <ArrowUpRightIcon/></a>
   <div className="contact-map">
    <iframe title="Chaf Chef on Google Maps in Nashville" loading="lazy" allowFullScreen
     referrerPolicy="strict-origin-when-cross-origin"
     src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2480!2d-86.8057218!3d36.1476329!2m3!1f0!2f0!3f0!3m2!1i600!2i360!4f13.1!3m3!1m2!1s0x886467a4879264a1%3A0xd79d10562bab45b!2sChaf%20Chef!5e0!3m2!1sen!2sus!4v1798070400000!5m2!1sen!2sus"/>
    <a className="line" href="https://maps.app.goo.gl/FZDnQVt13AKb7t3aA" target="_blank" rel="noopener noreferrer">
     Open in Google Maps <ArrowUpRightIcon size={17}/>
    </a>
   </div>
  </div>
  <form onSubmit={submit} onChange={()=>setStatus("idle")}>
   <fieldset disabled={sending}>
   <label>Name<input name="name" autoComplete="name" required pattern=".*\S.*" maxLength={80}/></label>
   <label>Email<input name="email" type="email" autoComplete="email" required maxLength={150}/></label>
   <label>Reason for contacting
    <select required value={reason} onChange={e=>change(e.target.value)}>
     <option disabled value="">Choose a reason</option>
     {reasons.map(r=><option key={r}>{r}</option>)}
    </select>
   </label>
   <div aria-live="polite">{goodChoice&&<div className="decision">Good Choice</div>}{special&&<div className="decision">
    {!confirmed?<>{reason===miguel?'He doesn’t have a dad.':'He’s gay.'} Do you still want to complain?
     <div><button type="button" onClick={()=>confirm(true)}>Yes, proceed</button>
     <button type="button" onClick={()=>{change('');setGoodChoice(reason===nik)}}>Never mind</button></div></>:
     reason===nik?<>Well, he made the website, so you can’t complain. L + Ratio.
      <div><button type="button" onClick={()=>change('')}>Pick another reason</button></div></>:
      'All right. We’ll let Miguel know.'}
   </div>}</div>
   <label>Message<textarea name="message" rows={4} required maxLength={1000}/></label>
   {!blocked&&<button className="pill" type="submit">{sending?'Sending…':'Send message'} <ArrowUpRightIcon/></button>}
   </fieldset>
   <div role="status">
    {status==='sent'&&<span>Thanks! Your message was submitted.</span>}
    {status==='activation'&&<span>This form is awaiting email verification. Please contact {email} directly.</span>}
    {status==='timeout'&&<span>The email service didn’t respond in time. Your message is still here. Delivery is uncertain, so retrying may send a duplicate.</span>}
    {status==='error'&&<span>We couldn’t confirm your submission. Please try again or email {email} directly.</span>}
   </div>
  </form>
 </section>
}

