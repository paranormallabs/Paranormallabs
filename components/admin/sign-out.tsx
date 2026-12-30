'use client';
import {useRouter} from 'next/navigation';
import {createClient} from '@/lib/supabase/client';
export function SignOut(){const router=useRouter();return <button className="remove-button" onClick={async()=>{const supabase=createClient();await supabase.auth.signOut();router.replace('/ingresar');router.refresh();}}>Cerrar sesión</button>}
