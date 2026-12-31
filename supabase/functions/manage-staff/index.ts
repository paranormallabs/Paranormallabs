import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
const cors={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"authorization, x-client-info, apikey, content-type","Access-Control-Allow-Methods":"POST, OPTIONS"};
const reply=(body:Record<string,unknown>,status=200)=>new Response(JSON.stringify(body),{status,headers:{...cors,"Content-Type":"application/json"}});
function temporaryPassword(){const alphabet="ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%";const bytes=new Uint8Array(20);crypto.getRandomValues(bytes);return Array.from(bytes,b=>alphabet[b%alphabet.length]).join("")}
Deno.serve(async(req:Request)=>{
 if(req.method==="OPTIONS")return new Response("ok",{headers:cors});
 if(req.method!=="POST")return reply({error:"Método no permitido"},405);
 try{
  const url=Deno.env.get("SUPABASE_URL")!;const anon=Deno.env.get("SUPABASE_ANON_KEY")!;const service=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const authorization=req.headers.get("Authorization");if(!authorization)return reply({error:"No autorizado"},401);
  const caller=createClient(url,anon,{global:{headers:{Authorization:authorization}},auth:{persistSession:false}});
  const {data:{user},error:authError}=await caller.auth.getUser();if(authError||!user)return reply({error:"Sesión inválida"},401);
  const {data:role,error:roleError}=await caller.rpc("current_staff_role");if(roleError||role!=="administrator")return reply({error:"Solo el Administrador puede administrar usuarios"},403);
  const admin=createClient(url,service,{auth:{persistSession:false}});const body=await req.json();const action=String(body.action||"");
  if(action==="create"){
   const email=String(body.email||"").trim().toLowerCase();const full_name=String(body.full_name||"").trim();const staffRole=String(body.role||"seller");
   if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||full_name.length<2||!["administrator","commercial_management","seller"].includes(staffRole))return reply({error:"Revisá el correo, el nombre y el rol."},400);
   const password=temporaryPassword();const {data,error}=await admin.auth.admin.createUser({email,password,email_confirm:true,user_metadata:{full_name}});
   if(error||!data.user)return reply({error:error?.message||"No se pudo crear el usuario."},400);
   const {error:profileError}=await admin.from("profiles").upsert({id:data.user.id,email,full_name,role:staffRole,is_active:true,must_change_password:true,temporary_password_created_at:new Date().toISOString()},{onConflict:"id"});
   if(profileError){await admin.auth.admin.deleteUser(data.user.id);return reply({error:"No se pudo crear el perfil: "+profileError.message},500)}
   return reply({success:true,email,temporary_password:password});
  }
  if(action==="update"){
   const id=String(body.id||"");const email=String(body.email||"").trim().toLowerCase();const full_name=String(body.full_name||"").trim();const staffRole=String(body.role||"seller");const is_active=Boolean(body.is_active);
   if(!id||!email.includes("@")||full_name.length<2||!["administrator","commercial_management","seller"].includes(staffRole))return reply({error:"Datos de usuario inválidos."},400);
   const {data:existing}=await admin.from("profiles").select("role,is_active").eq("id",id).maybeSingle();
   if(!existing)return reply({error:"El usuario no existe."},404);
   if(existing.role==="administrator"&&existing.is_active&&(staffRole!=="administrator"||!is_active)){
    const {count}=await admin.from("profiles").select("id",{count:"exact",head:true}).eq("role","administrator").eq("is_active",true);
    if((count||0)<=1)return reply({error:"No se puede quitar el acceso al último administrador activo."},400);
   }
   const {error:authUpdateError}=await admin.auth.admin.updateUserById(id,{email,email_confirm:true,user_metadata:{full_name}});
   if(authUpdateError)return reply({error:authUpdateError.message},400);
   const {error}=await admin.from("profiles").update({email:email||null,full_name,role:staffRole,is_active}).eq("id",id);
   if(error)return reply({error:error.message},400);
   if(authUpdateError)return reply({error:"El perfil se actualizó, pero no los datos de Auth: "+authUpdateError.message},400);
   return reply({success:true});
  }
  if(action==="reset"){
   const id=String(body.id||"");if(!id)return reply({error:"Falta el usuario."},400);
   const password=temporaryPassword();const {error}=await admin.auth.admin.updateUserById(id,{password});
   if(error)return reply({error:error.message},400);
   const {error:profileError}=await admin.from("profiles").update({must_change_password:true,temporary_password_created_at:new Date().toISOString()}).eq("id",id);
   if(profileError)return reply({error:"La contraseña cambió, pero no se pudo activar el cambio obligatorio: "+profileError.message},500);
   return reply({success:true,temporary_password:password});
  }
  if(action==="delete"){
   const id=String(body.id||"");if(!id)return reply({error:"Falta el usuario."},400);if(id===user.id)return reply({error:"No podés eliminar tu propio usuario mientras estás conectado."},400);
   const {data:target}=await admin.from("profiles").select("role").eq("id",id).maybeSingle();if(!target)return reply({error:"El usuario no existe."},404);
   if(target.role==="administrator"){const {count}=await admin.from("profiles").select("id",{count:"exact",head:true}).eq("role","administrator").eq("is_active",true);if((count||0)<=1)return reply({error:"No se puede eliminar al último administrador activo."},400)}
   const {error}=await admin.auth.admin.deleteUser(id);if(error)return reply({error:error.message},400);return reply({success:true});
  }
  return reply({error:"Acción no válida."},400);
 }catch{return reply({error:"No se pudo procesar la solicitud."},400)}
});