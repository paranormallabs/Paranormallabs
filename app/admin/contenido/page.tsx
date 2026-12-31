'use client';
import {useEffect} from 'react';
import {useRouter} from 'next/navigation';
export default function RedirectToAdminContent(){const router=useRouter();useEffect(()=>{router.replace('/admin?tab=content')},[router]);return <main className="wrap section"><p>Abriendo administración…</p></main>}
