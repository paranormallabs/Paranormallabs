'use client';
import {useEffect} from 'react';
import {useRouter} from 'next/navigation';
export default function RedirectToAdminTab(){const router=useRouter();useEffect(()=>{router.replace('/admin?tab=users')},[router]);return <main className="wrap section"><p>Abriendo administración…</p></main>}
