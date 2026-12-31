'use client';
import {useEffect} from 'react';
import {usePathname} from 'next/navigation';
import {createClient} from '@/lib/supabase/client';
export function ActivityTracker(){const path=usePathname();useEffect(()=>{let active=true;(async()=>{const db=createClient() as unknown as import('@supabase/supabase-js').SupabaseClient;const {data:{user}}=await db.auth.getUser();if(!active||!user)return;await db.rpc('log_staff_activity',{p_event_type:'page_view',p_route:path,p_metadata:{}})})();return()=>{active=false}},[path]);return null}
