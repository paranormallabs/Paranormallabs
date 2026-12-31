'use client';
import {useEffect,useState} from 'react';
import {createClient} from '@/lib/supabase/client';
export function SiteImage({assetKey,fallback,alt,className}:{assetKey:string;fallback:string;alt:string;className?:string}){
 const [src,setSrc]=useState(fallback);
 useEffect(()=>{let active=true;(async()=>{const db=createClient() as unknown as import('@supabase/supabase-js').SupabaseClient;const {data}=await db.from('site_content').select('image_path').eq('content_key','asset:'+assetKey).maybeSingle();if(!active||!data?.image_path)return;const path=data.image_path;const url=path.startsWith('http')?path:db.storage.from('site-media').getPublicUrl(path).data.publicUrl;setSrc(url)})();return()=>{active=false}},[assetKey,fallback]);
 return <img src={src} alt={alt} className={className}/>;
}
