'use client';
import {useEffect,useState} from 'react';
import {createClient} from '@/lib/supabase/client';
type Application={id:string;full_name:string;email:string;phone:string;address_line:string|null;city:string|null;department_region:string|null;postal_code:string|null;customer_note:string|null;status:string;created_at:string};
export function CustomerApplicationsManager(){
 const [rows,setRows]=useState<Application[]>([]);const [busy,setBusy]=useState('');const [error,setError]=useState('');const [message,setMessage]=useState('');const [temporary,setTemporary]=useState<{email:string;password:string}|null>(null);const db=createClient() as unknown as import('@supabase/supabase-js').SupabaseClient;
 async function load(){const {data,error}=await db.from('customer_applications').select('*').order('created_at',{ascending:false}).limit(300);if(error)setError('No se pudieron cargar las solicitudes: '+error.message);else setRows((data||[]) as Application[])}
 useEffect(()=>{void load()},[]);
 async function action(row:Application,action:'approve'|'reject'){setBusy(row.id);setError('');setMessage('');setTemporary(null);
  const {data,error}=await db.functions.invoke('manage-customers',{body:{action,application_id:row.id}});
  if(error){let detail=error.message;const context=(error as unknown as {context?:Response}).context;if(context){try{detail=(await context.clone().json()).error||detail}catch{}}setError(detail);setBusy('');return}
  if(data?.error){setError(data.error);setBusy('');return}
  if(action==='approve'&&data?.temporary_password){setTemporary({email:row.email,password:data.temporary_password});setMessage('Cuenta aprobada. Copiá la contraseña temporal y entregásela al cliente por un canal seguro.');}
  else setMessage('Solicitud rechazada.');
  await load();setBusy('');
 }
 return <div className="manager"><section className="section"><h2>Solicitudes de clientes</h2><p className="fine-print">Al aprobar una solicitud se crea el acceso de cliente y se genera una contraseña temporal que deberá cambiar en su primer ingreso.</p>{error&&<p className="form-error" role="alert">{error}</p>}{message&&<p className="success-text" role="status">{message}</p>}{temporary&&<div className="temporary-password"><strong>Contraseña temporal para {temporary.email}</strong><code>{temporary.password}</code><button type="button" className="text-action" onClick={()=>navigator.clipboard?.writeText(temporary.password)}>Copiar contraseña</button></div>}
 {rows.length===0?<p>No hay solicitudes registradas.</p>:rows.map(row=><article className="manager-product" key={row.id}><div className="eyebrow">{row.status==='pending'?'Pendiente':row.status==='approved'?'Aprobada':'Rechazada'} · {new Date(row.created_at).toLocaleString('es-UY')}</div><h3>{row.full_name}</h3><p>{row.email} · {row.phone}</p><p>{[row.address_line,row.city,row.department_region,row.postal_code].filter(Boolean).join(', ')||'Sin dirección'}</p>{row.customer_note&&<p>Comentario: {row.customer_note}</p>}{row.status==='pending'&&<div className="manager-actions"><button className="add-button" disabled={!!busy} onClick={()=>void action(row,'approve')}>{busy===row.id?'Procesando…':'Aprobar y crear cuenta'}</button><button className="remove-button" disabled={!!busy} onClick={()=>void action(row,'reject')}>Rechazar</button></div>}</article>)}</section></div>
}