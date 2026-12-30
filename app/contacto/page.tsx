'use client';
import {useEffect,useState} from 'react';
import {createClient} from '@/lib/supabase/client';
import type {Tables} from '@/types/database';
export default function ContactPage(){
 const [content,setContent]=useState<Tables<'site_content'>|null>(null);
 useEffect(()=>{let active=true;(async()=>{const {data}=await createClient().from('site_content').select('content_key,title,body,image_path').eq('content_key','contact-title').maybeSingle();if(active)setContent(data as unknown as Tables<'site_content'>|null)})();return()=>{active=false}},[]);
 return <main className="wrap"><section className="section" style={{minHeight:'65vh',paddingTop:64}}><div className="eyebrow">Contacto</div><h1 style={{fontFamily:'Space Grotesk',fontSize:'clamp(30px,5vw,48px)'}}>{content?.title||'Hablemos.'}</h1><p>{content?.body||'Consultas comerciales y atención: paranormallabsuruguay@gmail.com'}</p><p><a href="mailto:paranormallabsuruguay@gmail.com">paranormallabsuruguay@gmail.com</a></p></section><footer className="footer">© {new Date().getFullYear()} Paranormal Labs · Uruguay</footer></main>
}
