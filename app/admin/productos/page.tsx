import Link from 'next/link';
import {redirect} from 'next/navigation';
import {createClient} from '@/lib/supabase/server';
import {ProductsManager} from '@/components/admin/products-manager';
import {SignOut} from '@/components/admin/sign-out';
export default async function ProductsPage(){const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();if(!user)redirect('/ingresar');const {data:role,error}=await supabase.rpc('current_staff_role');if(error||!role||role==='seller')redirect('/admin');return <main className="wrap admin-wrap"><header className="nav"><Link className="brand" href="/">PARANORMAL<span> LABS</span></Link><div className="admin-user"><Link href="/admin">Pedidos</Link><Link href="/admin/contenido">Contenido</Link><SignOut/></div></header><section className="hero admin-hero"><div className="eyebrow">Administración de catálogo</div><h1>Productos</h1><p>Precios independientes en pesos uruguayos y dólares, con control de stock.</p></section><ProductsManager role={role}/></main>}
