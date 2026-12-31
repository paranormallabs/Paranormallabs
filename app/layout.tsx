import type { Metadata } from 'next';
import './globals.css';
import {CartProvider} from '@/components/cart/cart-provider';
import {CartLink} from '@/components/cart/cart-link';
import {ActivityTracker} from '@/components/admin/activity-tracker';
import Link from 'next/link';
export const metadata: Metadata = { title: 'Paranormal Labs | Investigación y exploración', description: 'Instrumentos y recursos para investigación paranormal, ufología y bienestar holístico.' };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="es"><body><CartProvider><ActivityTracker/><header className="nav site-header"><div className="wrap site-header-inner"><Link className="brand" href="/">PARANORMAL<span> LABS</span></Link><nav className="navlinks" aria-label="Navegación principal"><Link href="/#departamentos">Departamentos</Link><Link href="/quienes-somos">Quiénes somos</Link><Link href="/contacto">Contacto</Link><CartLink/><Link href="/ingresar">Personal</Link></nav></div></header>{children}</CartProvider></body></html>; }
