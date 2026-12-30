import Link from 'next/link';
import {redirect} from 'next/navigation';
import {createClient} from '@/lib/supabase/server';
import {CategoriesManager} from '@/components/admin/categories-manager';
import {SignOut} from '@/components/admin/sign-out';
export default async function CategoriesPage(){const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();if(!user)redirect('/ingresar');const {data:role,error}=await supabase.rpc('current_staff_role');if(error||role!=='administrator')redirect('/admin');return <main className="wrap admin-wrap"><header className="nav"><Link className="brand" href="/">PARANORMAL<span> LABS</span></Link><div className="admin-user"><Link href="/admin">Pedidos</Link><Link href="/admin/productos">Productos</Link><Link href="/admin/usuarios">Usuarios</Link><Link href="/admin/contenido">Contenido</Link><SignOut/></div></header><section className="hero admin-hero"><div className="eyebrow">Administración de catálogo</div><h1>Categorías</h1><p>Creá y organizá categorías para cada uno de los tres departamentos.</p></section><CategoriesManager/></main>}
