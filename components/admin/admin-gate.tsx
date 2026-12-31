'use client';
import {createContext,useContext,useEffect,useMemo,useState,type ReactNode} from 'react';
import {useRouter} from 'next/navigation';
import {createClient} from '@/lib/supabase/client';
export type StaffRole='administrator'|'commercial_management'|'seller';
const RoleContext=createContext<StaffRole|null>(null);
export function useAdminRole(){return useContext(RoleContext)}
export function AdminGate({allowedRoles,children}:{allowedRoles:StaffRole[];children:ReactNode}){
 const router=useRouter();const [role,setRole]=useState<StaffRole|null>(null);const [loading,setLoading]=useState(true);const allowed=useMemo(()=>allowedRoles.join('|'),[allowedRoles]);
 useEffect(()=>{let active=true;(async()=>{const supabase=createClient();const {data:{user}}=await supabase.auth.getUser();if(!user){router.replace('/ingresar');return}const {data:mustChange,error:flagError}=await supabase.rpc('is_password_change_required');if(flagError){router.replace('/ingresar?error=verificacion');return}if(mustChange){router.replace('/cambiar-clave');return}const {data,error}=await supabase.rpc('current_staff_role');if(error||!data){router.replace('/ingresar?error=sin-acceso');return}const current=data as StaffRole|'customer';if(current==='customer'){router.replace('/');return}if(!allowed.split('|').includes(current)){router.replace('/ingresar?error=sin-acceso');return}if(active){setRole(current);setLoading(false)}})();return()=>{active=false}},[allowed,router]);
 if(loading||!role)return <main className="wrap section"><p>Verificando permisos…</p></main>;
 return <RoleContext.Provider value={role}>{children}</RoleContext.Provider>
}