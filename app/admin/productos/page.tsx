'use client';
import Link from 'next/link';
import {AdminGate,useAdminRole} from '@/components/admin/admin-gate';
import {ProductsManager} from '@/components/admin/products-manager';
import {SignOut} from '@/components/admin/sign-out';
function Content(){const role=useAdminRole() as 'administrator'|'commercial_management'|'seller';return <main className="wrap admin-wrap"><header className="nav"><Link className="brand" href="/">PARANORMAL<span> LABS</span></Link><div className="admin-user"><Link href="/admin">Pedidos</Link>{role==='administrator'&&<Link href="/admin/categorias">Categorías</Link>}{role==='administrator'&&<Link href="/admin/usuarios">Usuarios</Link>}{role==='administrator'&&<Link href="/admin/registro">Registro</Link>}<SignOut/></div></header><section className="hero admin-hero"><div className="eyebrow">Catálogo interno</div><h1>Productos y stock</h1><p>Listado consultable e imprimible de fichas de productos.</p></section><ProductsManager role={role}/></main>}
export default function ProductsPage(){return <AdminGate allowedRoles={['administrator','commercial_management','seller']}><Content/></AdminGate>}