'use client';
import {useRouter} from 'next/navigation';
import {createClient} from '@/lib/supabase/client';
export function SignOut(){const router=useRouter();return <button className="remove-button" onClick={async()=>{const supabase=createClient();await (supabase as unknown as import('@supabase/supabase-js').SupabaseClient).rpc('log_staff_activity',{p_event_type:'logout',p_route:window.location.pathname,p_metadata:{}});await supabase.auth.signOut();router.replace('/ingresar');router.refresh();}}>Cerrar sesión</button>}
