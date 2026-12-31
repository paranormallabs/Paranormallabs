'use client';
import {useEffect,useState} from 'react';
import {usePathname,useRouter} from 'next/navigation';
import {createClient} from '@/lib/supabase/client';
export function SessionControl(){const pathname=usePathname();const router=useRouter();const [signedIn,setSignedIn]=useState(false);
 useEffect(()=>{const db=createClient();db.auth.getUser().then(({data})=>setSignedIn(!!data.user));const {data:{subscription}}=db.auth.onAuthStateChange((_event,session)=>setSignedIn(!!session?.user));return()=>subscription.unsubscribe()},[]);
 if(pathname.startsWith('/admin')||!signedIn)return null;
 return <button type="button" className="text-action" onClick={async()=>{const db=createClient();await db.auth.signOut();setSignedIn(false);router.replace('/');router.refresh()}}>Cerrar sesión</button>;
}