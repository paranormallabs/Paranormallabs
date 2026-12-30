'use client';
import Link from 'next/link';
import {AdminGate} from '@/components/admin/admin-gate';
import {CategoriesManager} from '@/components/admin/categories-manager';
import {SignOut} from '@/components/admin/sign-out';
function Content(){return <main className="wrap admin-wrap"><header className="nav"><Link className="brand" href="/">PARANORMAL<span> LABS</span></Link><div className="admin-user"><Link href="/admin">Pedidos</Link><Link href="/admin/productos">Productos</Link><Link href="/admin/usuarios">Usuarios</Link><Link href="/admin/contenido">Contenido</Link><SignOut/></div></header><section className="hero admin-hero"><div className="eyebrow">Administración de catálogo</div><h1>Categorías</h1><p>Creá y organizá categorías para cada uno de los tres departamentos.</p></section><CategoriesManager/></main>}
export default function CategoriesPage(){return <AdminGate allowedRoles={['administrator']}><Content/></AdminGate>}
