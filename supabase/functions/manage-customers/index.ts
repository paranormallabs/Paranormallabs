import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
const cors={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"authorization, x-client-info, apikey, content-type","Access-Control-Allow-Methods":"POST, OPTIONS"};
const reply=(body:Record<string,unknown>,status=200)=>new Response(JSON.stringify(body),{status,headers:{...cors,"Content-Type":"application/json"}});
function temporaryPassword(){const alphabet="ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%";const bytes=new Uint8Array(22);crypto.getRandomValues(bytes);return Array.from(bytes,b=>alphabet[b%alphabet.length]).join("")}
Deno.serve(async(req:Request)=>{
 if(req.method==="OPTIONS")return new Response("ok",{headers:cors});if(req.method!=="POST")return reply({error:"Método no permitido"},405);
 try{
  const url=Deno.env.get("SUPABASE_URL")!;const anon=Deno.env.get("SUPABASE_ANON_KEY")!;const service=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const authorization=req.headers.get("Authorization");if(!authorization)return reply({error:"No autorizado"},401);
  const caller=createClient(url,anon,{global:{headers:{Authorization:authorization}},auth:{persistSession:false}});
  const {data:{user},error:authError}=await caller.auth.getUser();if(authError||!user)return reply({error:"Sesión inválida"},401);
  const {data:role,error:roleError}=await caller.rpc("current_staff_role");if(roleError||role!=="administrator")return reply({error:"Solo el Administrador puede aprobar clientes"},403);
  const admin=createClient(url,service,{auth:{persistSession:false}});const body=await req.json();const action=String(body.action||"");const id=String(body.application_id||"");
  if(!id)return reply({error:"Falta la solicitud."},400);
  const {data:application,error:readError}=await admin.from("customer_applications").select("*").eq("id",id).maybeSingle();
  if(readError||!application)return reply({error:"No se encontró la solicitud."},404);
  if(application.status!=="pending")return reply({error:"Esta solicitud ya fue procesada."},409);
  if(action==="reject"){
   const {error}=await admin.from("customer_applications").update({status:"rejected",reviewed_at:new Date().toISOString(),reviewed_by:user.id}).eq("id",id).eq("status","pending");
   if(error)return reply({error:error.message},400);return reply({success:true});
  }
  if(action==="approve"){
   const password=temporaryPassword();
   const {data:created,error:createError}=await admin.auth.admin.createUser({email:application.email,password,email_confirm:true,user_metadata:{full_name:application.full_name}});
   if(createError||!created.user)return reply({error:createError?.message||"No se pudo crear el usuario de acceso."},400);
   const {error:profileError}=await admin.from("profiles").upsert({id:created.user.id,email:application.email,full_name:application.full_name,role:"customer",is_active:true,must_change_password:true,temporary_password_created_at:new Date().toISOString()},{onConflict:"id"});
   if(profileError){await admin.auth.admin.deleteUser(created.user.id);return reply({error:"No se pudo crear el perfil de cliente: "+profileError.message},500)}
   const {error:updateError}=await admin.from("customer_applications").update({status:"approved",reviewed_at:new Date().toISOString(),reviewed_by:user.id,linked_user_id:created.user.id}).eq("id",id).eq("status","pending");
   if(updateError){await admin.auth.admin.deleteUser(created.user.id);return reply({error:"No se pudo cerrar la solicitud: "+updateError.message},500)}
   return reply({success:true,email:application.email,temporary_password:password});
  }
  return reply({error:"Acción no válida."},400);
 }catch(error){return reply({error:error instanceof Error?error.message:"No se pudo procesar la solicitud."},400)}
});