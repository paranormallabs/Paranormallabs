'use client';
import {useEffect,useState} from 'react';
import {createClient} from '@/lib/supabase/client';
import type {Tables} from '@/types/database';
export default function AboutPage(){
 const [content,setContent]=useState<Tables<'site_content'>|null>(null);
 useEffect(()=>{let active=true;(async()=>{const {data}=await createClient().from('site_content').select('content_key,title,body,image_path').eq('content_key','about-title').maybeSingle();if(active)setContent(data as unknown as Tables<'site_content'>|null)})();return()=>{active=false}},[]);
 return <main className="wrap"><section className="section" style={{minHeight:'65vh',paddingTop:64}}><div className="eyebrow">Quiénes somos</div><h1 style={{fontFamily:'Space Grotesk',fontSize:'clamp(30px,5vw,48px)'}}>{content?.title||'Una comunidad movida por las preguntas.'}</h1><p>{content?.body||'Paranormal Labs reúne recursos para la investigación paranormal, la ufología y el mundo holístico. Trabajamos para ofrecer una experiencia clara, responsable y accesible a quienes exploran estos intereses.'}</p></section><footer className="footer">© {new Date().getFullYear()} Paranormal Labs · Uruguay</footer></main>
}
