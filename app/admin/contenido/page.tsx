'use client';
import Link from 'next/link';
import {AdminGate} from '@/components/admin/admin-gate';
import {ContentManager} from '@/components/admin/content-manager';
import {SignOut} from '@/components/admin/sign-out';
function Content(){return <main className="wrap admin-wrap"><header className="nav"><Link className="brand" href="/">PARANORMAL<span> LABS</span></Link><div className="admin-user"><Link href="/admin">Pedidos</Link><Link href="/admin/productos">Productos</Link><Link href="/admin/usuarios">Usuarios</Link><SignOut/></div></header><section className="hero admin-hero"><div className="eyebrow">Administración visual</div><h1>Contenido e imágenes</h1><p>Editá los bloques de contenido que utiliza la portada y las secciones del sitio.</p></section><ContentManager/></main>}
export default function ContentPage(){return <AdminGate allowedRoles={['administrator']}><Content/></AdminGate>}
