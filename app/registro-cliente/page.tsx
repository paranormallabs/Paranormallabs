'use client';
import Link from 'next/link';
import {useState} from 'react';
import {createClient} from '@/lib/supabase/client';
export default function CustomerRegistrationPage(){
 const [form,setForm]=useState({full_name:'',email:'',phone:'',address_line:'',city:'',department_region:'',postal_code:'',customer_note:''});
 const [busy,setBusy]=useState(false);const [error,setError]=useState('');const [sent,setSent]=useState(false);
 const change=(key:keyof typeof form,value:string)=>setForm(old=>({...old,[key]:value}));
 async function submit(e:React.FormEvent){e.preventDefault();setBusy(true);setError('');const db=createClient() as unknown as import('@supabase/supabase-js').SupabaseClient;
  const {error}=await db.from('customer_applications').insert({...form,full_name:form.full_name.trim(),email:form.email.trim().toLowerCase(),phone:form.phone.trim(),status:'pending'});
  if(error){setError(error.code==='23505'?'Ya existe una solicitud pendiente para ese correo.':error.message.includes('row-level security')?'No se pudo enviar la solicitud. Revisá los datos e intentá nuevamente.':error.message);setBusy(false);return;}
  setSent(true);setBusy(false);
 }
 return <main className="wrap auth-wrap"><div className="cart-return"><Link href="/">← Volver a la tienda</Link></div>{sent?<section className="auth-card"><div className="eyebrow">Solicitud recibida</div><h1>Gracias por registrarte</h1><p>Tu solicitud quedó pendiente de aprobación. Cuando sea aprobada, el equipo de Paranormal Labs te entregará una contraseña temporal para ingresar. En el primer acceso deberás cambiarla.</p><Link className="add-button inline-button" href="/ingresar">Ir a ingresar</Link></section>:<form className="auth-card" onSubmit={submit}><div className="eyebrow">Cuenta de cliente</div><h1>Solicitar acceso</h1><p>Completá tus datos. Una vez aprobada la solicitud podrás ver los precios y realizar compras.</p>
 <label>Nombre completo<input required minLength={2} value={form.full_name} onChange={e=>change('full_name',e.target.value)}/></label>
 <label>Correo electrónico<input type="email" required value={form.email} onChange={e=>change('email',e.target.value)}/></label>
 <label>Teléfono<input required minLength={5} value={form.phone} onChange={e=>change('phone',e.target.value)}/></label>
 <label>Dirección<input value={form.address_line} onChange={e=>change('address_line',e.target.value)}/></label>
 <div className="form-pair"><label>Ciudad<input value={form.city} onChange={e=>change('city',e.target.value)}/></label><label>Departamento<input value={form.department_region} onChange={e=>change('department_region',e.target.value)}/></label></div>
 <label>Código postal<input value={form.postal_code} onChange={e=>change('postal_code',e.target.value)}/></label>
 <label>Comentario (opcional)<textarea rows={3} value={form.customer_note} onChange={e=>change('customer_note',e.target.value)}/></label>
 {error&&<p className="form-error" role="alert">{error}</p>}<button className="add-button submit-button" disabled={busy}>{busy?'Enviando solicitud…':'Enviar solicitud'}</button><p className="fine-print">¿Ya tenés una cuenta aprobada? <Link href="/ingresar">Ingresá aquí</Link>.</p></form>}</main>
}