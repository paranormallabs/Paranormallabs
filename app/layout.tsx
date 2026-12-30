import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = { title: 'Paranormal Labs | Investigación y exploración', description: 'Instrumentos y recursos para investigación paranormal, ufología y bienestar holístico.' };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="es"><body>{children}</body></html>; }
