import type { Metadata } from 'next';
import './globals.css';
import {CartProvider} from '@/components/cart/cart-provider';
import {CartLink} from '@/components/cart/cart-link';
export const metadata: Metadata = { title: 'Paranormal Labs | Investigación y exploración', description: 'Instrumentos y recursos para investigación paranormal, ufología y bienestar holístico.' };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="es"><body><CartProvider><div className="site-top"><div className="wrap top-inner"><span>Explorá lo desconocido · Uruguay</span><CartLink/></div></div>{children}</CartProvider></body></html>; }
