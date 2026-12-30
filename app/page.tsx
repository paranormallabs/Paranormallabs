'use client';
import Link from 'next/link';
import {useEffect,useState} from 'react';
import {createClient} from '@/lib/supabase/client';
import type {Tables} from '@/types/database';
const departments=[
 {slug:'paranormal',name:'Paranormal',tag:'Investigación de lo inexplicable',description:'Equipamiento e instrumentos para explorar fenómenos y documentar experiencias.',symbol:'01',color:'#ef3340'},
 {slug:'ufologico',name:'Ufología',tag:'Exploración del fenómeno UAP',description:'Herramientas, óptica y recursos para observación e investigación del cielo.',symbol:'02',color:'#49d17d'},
 {slug:'holistico',name:'Holístico y espiritual',tag:'Conexión, equilibrio y bienestar',description:'Artículos para prácticas espirituales, introspección y armonía personal.',symbol:'03',color:'#aa7cff'}
];
export default function Home(){
 const [content,setContent]=useState<Record<string,Tables<'site_content'>>>({});
 useEffect(()=>{let active=true;(async()=>{const supabase=createClient();const {data}=await supabase.from('site_content').select('content_key,title,body,image_path');const rows=(data??[]) as unknown as Tables<'site_content'>[];if(active)setContent(Object.fromEntries(rows.map(x=>[x.content_key,x])))})();return()=>{active=false}},[]);
 const heroPath=content['home-hero']?.image_path;const supabase=createClient();const heroImage=heroPath?(heroPath.startsWith('http')?heroPath:supabase.storage.from('site-media').getPublicUrl(heroPath).data.publicUrl):null;
 return <main className="wrap"><div className="top-banner"><img src="/Paranormallabs/images/banner-superior.webp" alt="Paranormal Labs — Diseño, fabricación y desarrollo de nuevas tecnologías para la investigación paranormal" /></div><section className="hero" style={heroImage?{backgroundImage:'linear-gradient(90deg,rgba(8,9,12,.96),rgba(8,9,12,.68)),url('+heroImage+')',backgroundSize:'cover',backgroundPosition:'center'}:undefined}><h1>Tecnología, equipamiento e insumos especializados para la investigación paranormal, la ufología y el mundo esotérico.</h1></section><section id="departamentos" className="departments">{departments.map(d=><Link className="department" href={'/tienda/'+d.slug} key={d.slug} style={{'--accent':d.color,backgroundImage:'linear-gradient(180deg,rgba(8,9,12,.48),rgba(8,9,12,.88)),url(/Paranormallabs/images/'+(d.symbol==='01'?'1':d.symbol==='02'?'2':'3')+'.jpeg)',backgroundSize:'cover',backgroundPosition:'center'} as React.CSSProperties}><div><div className="symbol">{d.symbol}</div><h2>{d.name}</h2><div className="eyebrow" style={{color:d.color}}>{d.tag}</div><p>{d.description}</p></div><span className="enter">EXPLORAR DEPARTAMENTO ↗</span></Link>)}</section><footer className="footer">© {new Date().getFullYear()} Paranormal Labs · Uruguay</footer></main>
}
