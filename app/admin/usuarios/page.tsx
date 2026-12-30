'use client';
import Link from 'next/link';
import {AdminGate} from '@/components/admin/admin-gate';
import {StaffManager} from '@/components/admin/staff-manager';
import {SignOut} from '@/components/admin/sign-out';
function Content(){return <main className="wrap admin-wrap"><header className="nav"><Link className="brand" href="/">PARANORMAL<span> LABS</span></Link><div className="admin-user"><Link href="/admin">Pedidos</Link><Link href="/admin/productos">Productos</Link><Link href="/admin/contenido">Contenido</Link><SignOut/></div></header><section className="hero admin-hero"><div className="eyebrow">Administración</div><h1>Usuarios y roles</h1><p>Invitá personal y asigná uno de los tres roles habilitados.</p></section><StaffManager/></main>}
export default function StaffPage(){return <AdminGate allowedRoles={['administrator']}><Content/></AdminGate>}
