// AH Blood Connect — OTP login Edge Function
// Secret (Supabase Dashboard > Edge Functions > Secrets): BULKSMSDHAKA_API_KEY
// Never put the SMS API key in public website code.
import { createClient } from "jsr:@supabase/supabase-js@2";
const cors = {"Access-Control-Allow-Origin":"https://mssujonsarkar11-wq.github.io","Access-Control-Allow-Headers":"authorization,apikey,content-type","Access-Control-Allow-Methods":"POST,OPTIONS"};
const json=(b:unknown,s=200)=>new Response(JSON.stringify(b),{status:s,headers:{...cors,"Content-Type":"application/json"}});
async function sha(t:string){const h=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(t));return [...new Uint8Array(h)].map(x=>x.toString(16).padStart(2,"0")).join("");}
Deno.serve(async(req)=>{
  if(req.method==="OPTIONS")return new Response("ok",{headers:cors});
  const {action,phone,code}=await req.json().catch(()=>({}));
  const p=String(phone||"").replace(/\D/g,"").replace(/^880/,"0");
  if(!/^01[3-9]\d{8}$/.test(p))return json({ok:false,error:"invalid_phone"},400);
  const db=createClient(Deno.env.get("SUPABASE_URL")!,Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  if(action==="send"){
    const since=new Date(Date.now()-3600e3).toISOString();
    const {count}=await db.from("otp_codes").select("*",{count:"exact",head:true}).eq("phone",p).gte("created_at",since);
    if((count??0)>=3)return json({ok:false,error:"rate_limited"},429);
    const otp=String(Math.floor(100000+Math.random()*900000));
    await db.from("otp_codes").insert({phone:p,code_hash:await sha(p+otp),expires_at:new Date(Date.now()+5*60e3).toISOString()});
    const key=Deno.env.get("BULKSMSDHAKA_API_KEY");
    if(!key)return json({ok:false,error:"sms_not_configured"},503);
    const r=await fetch("https://bulksmsdhaka.net/api/v2/sms/send",{method:"POST",headers:{Authorization:`Bearer ${key}`,"Content-Type":"application/json"},body:JSON.stringify({to:"880"+p.slice(1),sender_id:"1234",message:`AH Blood Connect OTP: ${otp}. 5 minute valid. Karo sathe share korben na.`})});
    if(!r.ok)return json({ok:false,error:"sms_failed",status:r.status},502);
    return json({ok:true});
  }
  if(action==="verify"){
    const {data}=await db.from("otp_codes").select("*").eq("phone",p).is("used_at",null).gt("expires_at",new Date().toISOString()).order("created_at",{ascending:false}).limit(1).maybeSingle();
    if(!data||data.code_hash!==await sha(p+String(code||"")))return json({ok:false,error:"wrong_code"},401);
    await db.from("otp_codes").update({used_at:new Date().toISOString()}).eq("id",data.id);
    return json({ok:true,phone:p});
  }
  return json({ok:false,error:"bad_action"},400);
});
