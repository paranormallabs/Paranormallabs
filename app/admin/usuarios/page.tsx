import Link from 'next/link';
import {redirect} from 'next/navigation';
import {createClient} from '@/lib/supabase/server';
import {StaffManager} from '@/components/admin/staff-manager';
import {SignOut} from '@/components/admin/sign-out';
export default async function StaffPage(){const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();if(!user)redirect('/ingresar');const {data:role,error}=await supabase.rpc('current_staff_role');if(error||role!=='administrator')redirect('/admin');return <main className="wrap admin-wrap"><header className="nav"><Link className="brand" href="/">PARANORMAL<span> LABS</span></Link><div className="admin-user"><Link href="/admin">Pedidos</Link><Link href="/admin/productos">Productos</Link><SignOut/></div></header><section className="hero admin-hero"><div className="eyebrow">Administración</div><h1>Usuarios y roles</h1><p>Invitá personal y asigná uno de los tres roles habilitados.</p></section><StaffManager/></main>}