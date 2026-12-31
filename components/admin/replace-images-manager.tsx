'use client';
import {useEffect,useState} from 'react';
import {createClient} from '@/lib/supabase/client';
type Row={id:string;content_key:string;title:string|null;image_path:string|null};
const assets=[
 {id:'home-banner',name:'Banner superior de portada',file:'banner-superior.webp',fallback:'/Paranormallabs/images/banner-superior.webp'},
 {id:'home-dept-paranormal',name:'Imagen del botón Paranormal',file:'1.jpeg',fallback:'/Paranormallabs/images/1.jpeg'},
 {id:'home-dept-ufologico',name:'Imagen del botón Ufología',file:'2.jpeg',fallback:'/Paranormallabs/images/2.jpeg'},
 {id:'home-dept-holistico',name:'Imagen del botón Holístico',file:'3.jpeg',fallback:'/Paranormallabs/images/3.jpeg'},
 {id:'admin-login',name:'Acceso administrativo',file:'Administracion.jpeg',fallback:'/Paranormallabs/images/Administracion.jpeg'},
 {id:'cart-header',name:'Encabezado del carrito',file:'carrito-departamento.jpeg.jpeg',fallback:'/Paranormallabs/images/carrito-departamento.jpeg.jpeg'},
 {id:'department-paranormal',name:'Encabezado del departamento Paranormal',file:'paranormal-departamento.jpeg',fallback:'/Paranormallabs/images/paranormal-departamento.jpeg'},
 {id:'department-ufologico',name:'Encabezado del departamento Ufología',file:'ufologia-departamento.jpeg.jpeg',fallback:'/Paranormallabs/images/ufologia-departamento.jpeg.jpeg'},
 {id:'department-holistico',name:'Encabezado del departamento Holístico',file:'holistico-departamento.jpeg.jpeg',fallback:'/Paranormallabs/images/holistico-departamento.jpeg.jpeg'}
];
export function ReplaceImagesManager(){
 const [rows,setRows]=useState<Row[]>([]);const [busy,setBusy]=useState<string|null>(null);const [error,setError]=useState('');const [message,setMessage]=useState('');
 const db=createClient() as unknown as import('@supabase/supabase-js').SupabaseClient;
 async function load(){const {data,error}=await db.from('site_content').select('id,content_key,title,image_path').like('content_key','asset:%');if(error)setError('No se pudo cargar el listado de imágenes: '+error.message);else setRows((data||[]) as Row[])}
 useEffect(()=>{void load()},[]);
 const current=(id:string)=>rows.find(r=>r.content_key==='asset:'+id);
 const history=(id:string)=>rows.filter(r=>r.content_key.startsWith('asset-history:'+id+':'));
 const url=(path:string|null)=>path?(path.startsWith('http')?path:db.storage.from('site-media').getPublicUrl(path).data.publicUrl):null;
 async function replace(asset:{id:string;name:string},file:File){setBusy(asset.id);setError('');setMessage('');if(!file.type.startsWith('image/')||file.size>10*1024*1024){setError('Elegí una imagen válida de hasta 10 MB.');setBusy(null);return}
 const path='site-assets/'+asset.id+'/'+crypto.randomUUID()+'.'+(file.name.split('.').pop()?.toLowerCase()||'jpg');
 const upload=await db.storage.from('site-media').upload(path,file,{upsert:false,contentType:file.type});if(upload.error){setError('No se pudo subir la imagen: '+upload.error.message);setBusy(null);return}
 const old=current(asset.id);if(old?.image_path){const archive=await db.from('site_content').insert({content_key:'asset-history:'+asset.id+':'+crypto.randomUUID(),title:asset.name+' · versión anterior',body:old.image_path,image_path:old.image_path});if(archive.error){await db.storage.from('site-media').remove([path]);setError('No se pudo conservar la imagen anterior: '+archive.error.message);setBusy(null);return}}
 const result=old?await db.from('site_content').update({title:asset.name,image_path:path,body:file.name}).eq('id',old.id):await db.from('site_content').insert({content_key:'asset:'+asset.id,title:asset.name,body:file.name,image_path:path});
 if(result.error){await db.storage.from('site-media').remove([path]);setError('No se pudo guardar el reemplazo: '+result.error.message)}else{setMessage('Imagen reemplazada. La versión anterior quedó guardada.');await load()}setBusy(null)}
 async function restore(asset:{id:string;name:string},old:Row){if(!old.image_path)return;setBusy(asset.id);setError('');const active=current(asset.id);if(active?.image_path){const saved=await db.from('site_content').insert({content_key:'asset-history:'+asset.id+':'+crypto.randomUUID(),title:asset.name+' · versión anterior',body:active.image_path,image_path:active.image_path});if(saved.error){setError('No se pudo guardar la versión actual antes de restaurar.');setBusy(null);return}}
 const result=active?await db.from('site_content').update({image_path:old.image_path,title:asset.name}).eq('id',active.id):await db.from('site_content').insert({content_key:'asset:'+asset.id,title:asset.name,image_path:old.image_path});
 if(result.error)setError('No se pudo restaurar la imagen: '+result.error.message);else{await db.from('site_content').delete().eq('id',old.id);setMessage('Se restauró la versión seleccionada.');await load()}setBusy(null)}
 async function removeOld(old:Row){if(!window.confirm('¿Eliminar definitivamente esta versión anterior?'))return;const result=await db.from('site_content').delete().eq('id',old.id);if(result.error){setError('No se pudo eliminar la versión.');return}if(old.image_path&&!old.image_path.startsWith('http'))await db.storage.from('site-media').remove([old.image_path]);setRows(items=>items.filter(x=>x.id!==old.id));setMessage('Versión anterior eliminada.')}
 return <div className="manager"><div className="manager-head"><div><h2>Reemplazar imágenes</h2><p>Imágenes del diseño de la página. Las fotos de productos se administran desde Productos y stock.</p></div></div>{error&&<p className="form-error" role="alert">{error}</p>}{message&&<p className="success-text" role="status">{message}</p>}<div className="manager-list">{assets.map(asset=>{const active=current(asset.id);const oldVersions=history(asset.id);return <article className="manager-product site-asset-row" key={asset.id}><div className="manager-product-info"><strong>{asset.name}</strong><small>{asset.file}</small><img className="site-asset-preview" src={url(active?.image_path||null)||asset.fallback} alt={asset.name}/><small>{active?'Imagen personalizada':'Imagen original del diseño'}</small></div><div className="site-asset-controls"><label className="text-action">Reemplazar imagen<input type="file" accept="image/*" disabled={busy===asset.id} onChange={e=>{const f=e.target.files?.[0];if(f)void replace(asset,f);e.currentTarget.value=''}}/></label>{oldVersions.length>0&&<div className="site-asset-history"><strong>Versiones anteriores guardadas ({oldVersions.length})</strong>{oldVersions.map(old=><div className="photo-row" key={old.id}>{old.image_path&&<img src={url(old.image_path)||''} alt="Versión anterior"/>}<span>{old.title||'Imagen anterior'}</span><button type="button" className="text-action" disabled={busy===asset.id} onClick={()=>void restore(asset,old)}>Restaurar</button><button type="button" className="remove-button" onClick={()=>void removeOld(old)}>Eliminar</button></div>)}</div>}</div></article>})}</div></div>
}
