// AH Blood Connect — OTP + account Edge Function (deployed slug: rapid-worker)
// Secret (Supabase Dashboard > Edge Functions > Secrets): BULKSMSDHAKA_API_KEY
// Never put the SMS API key or service_role key in public website code.
//
// action=send     -> mobile number-e OTP SMS
// action=verify   -> OTP check (legacy)
// action=register -> OTP verify + confirmed Supabase Auth account
//                    (email = number theke banano) + donor/receiver row
//                    user_id diye link + login session ferot.
// Login pore number+password diye jekono device theke hobe.
import { createClient } from "jsr:@supabase/supabase-js@2";
// Site Vercel + GitHub Pages duita thekei chole, Messenger webview-teo
// khule — tai origin lock na kore * (cookie/credential use hoy na,
// public anon key + rate limit diyei endpoint rokkhito).
const cors = {"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"authorization,apikey,content-type","Access-Control-Allow-Methods":"POST,OPTIONS"};
const json=(b:unknown,s=200)=>new Response(JSON.stringify(b),{status:s,headers:{...cors,"Content-Type":"application/json"}});
async function sha(t:string){const h=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(t));return [...new Uint8Array(h)].map(x=>x.toString(16).padStart(2,"0")).join("");}
const BN2EN:Record<string,string>={"রংপুর":"Rangpur","দিনাজপুর":"Dinajpur","কুড়িগ্রাম":"Kurigram","গাইবান্ধা":"Gaibandha","নীলফামারী":"Nilphamari","লালমনিরহাট":"Lalmonirhat","ঠাকুরগাঁও":"Thakurgaon","পঞ্চগড়":"Panchagarh"};
const GROUPS=["A+","A-","B+","B-","AB+","AB-","O+","O-"];
function cleanCode(code:unknown){
  return String(code||"").replace(/[০-৯]/g,(d:string)=>String("০১২৩৪৫৬৭৮৯".indexOf(d))).replace(/\D/g,"");
}
Deno.serve(async(req)=>{
  if(req.method==="OPTIONS")return new Response("ok",{headers:cors});
  const body=await req.json().catch(()=>({}));
  const {action,phone,code,password,profile}=body;
  const url=Deno.env.get("SUPABASE_URL")!;
  const svc=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const anon=Deno.env.get("SUPABASE_ANON_KEY")||"";
  const db=createClient(url,svc);
  if(action==="health"){
    const {error}=await db.from("otp_codes").select("id",{head:true}).limit(1);
    return json({ok:true,secret_configured:!!Deno.env.get("BULKSMSDHAKA_API_KEY"),otp_table:!error,register:true,reset:true,version:"2026-12-24-cors-fix"});
  }
  const p=String(phone||"").replace(/\D/g,"").replace(/^880/,"0");
  if(!/^01[3-9]\d{8}$/.test(p))return json({ok:false,error:"invalid_phone"},400);
  if(action==="send"){
    const key=Deno.env.get("BULKSMSDHAKA_API_KEY");
    if(!key)return json({ok:false,error:"sms_not_configured"},503);
    const since=new Date(Date.now()-3600e3).toISOString();
    const {count,error:countErr}=await db.from("otp_codes").select("*",{count:"exact",head:true}).eq("phone",p).gte("created_at",since);
    if(countErr)return json({ok:false,error:"otp_table_missing"},503);
    if((count??0)>=3)return json({ok:false,error:"rate_limited"},429);
    const otp=String(Math.floor(100000+Math.random()*900000));
    const r=await fetch("https://bulksmsdhaka.net/api/v2/sms/send",{method:"POST",headers:{Authorization:`Bearer ${key}`,"Content-Type":"application/json"},body:JSON.stringify({to:"880"+p.slice(1),sender_id:"1234",message:`Welcome to AH Blood Connect!\n\nYour verification OTP is ${otp}. Valid for 10 minutes.\n\nBe a donor, Be a lifesaver. ❤️`})});
    const prov=await r.json().catch(()=>null);
    if(!r.ok||!prov?.success)return json({ok:false,error:"sms_failed",status:r.status,provider_code:prov?.error?.code||null,provider_message:prov?.error?.message||null},502);
    const {error:insErr}=await db.from("otp_codes").insert({phone:p,code_hash:await sha(p+otp),expires_at:new Date(Date.now()+10*60e3).toISOString()});
    if(insErr)return json({ok:false,error:"otp_table_missing"},503);
    return json({ok:true});
  }
  async function verifyOtp(){
    const c=cleanCode(code);
    const {data,error}=await db.from("otp_codes").select("*").eq("phone",p).is("used_at",null).gt("expires_at",new Date().toISOString()).order("created_at",{ascending:false}).limit(5);
    if(error)return {ok:false,error:"otp_table_missing",status:503};
    const hash=await sha(p+c);
    const hit=(data||[]).find((r:any)=>r.code_hash===hash);
    if(!hit)return {ok:false,error:(data&&data.length)?"wrong_code":"expired_code",status:401};
    /* Ekhan-e used mark korbo na. Account/reset success holei
       consumeOtp() cholbe; fail hole eki code meyad-er moddhe
       abar use kora jabe. */
    return {ok:true,id:hit.id};
  }
  async function consumeOtp(){
    await db.from("otp_codes").update({used_at:new Date().toISOString()})
      .eq("phone",p).is("used_at",null);
  }
  if(action==="verify"){
    const v=await verifyOtp();
    if(!v.ok)return json({ok:false,error:v.error},v.status||401);
    await consumeOtp();
    return json({ok:true,phone:p});
  }
  if(action==="reset"){
    const pw=String(password||"");
    if(pw.length<6)return json({ok:false,error:"weak_password"},400);
    const v=await verifyOtp();
    if(!v.ok)return json({ok:false,error:v.error},v.status||401);
    const email="p"+p+"@ahbloodconnect.app";
    const lr=await fetch(url+"/auth/v1/admin/users?per_page=1000",{headers:{apikey:svc,Authorization:`Bearer ${svc}`}});
    const lj=await lr.json().catch(()=>null);
    const user=(lj?.users||[]).find((u:any)=>u.email===email);
    if(!user)return json({ok:false,error:"no_account",otp_reusable:true},404);
    const ur=await fetch(url+"/auth/v1/admin/users/"+user.id,{method:"PUT",
      headers:{apikey:svc,Authorization:`Bearer ${svc}`,"Content-Type":"application/json"},
      body:JSON.stringify({password:pw})});
    if(!ur.ok)return json({ok:false,error:"reset_failed",otp_reusable:true},502);
    await consumeOtp();
    return json({ok:true,phone:p});
  }
  if(action==="register"){
    const prof=(profile&&typeof profile==="object")?profile:{};
    const pw=String(password||"");
    if(pw.length<6)return json({ok:false,error:"weak_password"},400);
    const name=String(prof.name||"").trim();
    const group=String(prof.group||"");
    const gender=prof.gender==="female"?"female":"male";
    const district=BN2EN[String(prof.district||"")]||String(prof.district||"");
    const upazila=String(prof.upazila||"").trim();
    const role=["donor","receiver","both"].includes(prof.role)?prof.role:"donor";
    if(name.length<2||!GROUPS.includes(group)||!Object.values(BN2EN).includes(district)||upazila.length<2)
      return json({ok:false,error:"invalid_profile"},400);
    const v=await verifyOtp();
    if(!v.ok)return json({ok:false,error:v.error},v.status||401);
    const email="p"+p+"@ahbloodconnect.app";
    const cleanProfile={...prof,phone:p,name,group,gender,role,
      district:String(prof.district||district),upazila};
    const metaProfile={...cleanProfile};
    if(metaProfile.photo&&String(metaProfile.photo).length>60000)delete metaProfile.photo;
    // confirmed account banao (email confirm lagbe na)
    let userId:string|null=null;
    const cr=await fetch(url+"/auth/v1/admin/users",{method:"POST",
      headers:{apikey:svc,Authorization:`Bearer ${svc}`,"Content-Type":"application/json"},
      body:JSON.stringify({email,password:pw,email_confirm:true,
        user_metadata:{phone:p,name,role,profile:metaProfile}})});
    const cj=await cr.json().catch(()=>null);
    if(cr.ok&&cj?.id)userId=cj.id;
    else{
      // account age thekei thakle: password millei session diye link koro
      const lr=await fetch(url+"/auth/v1/token?grant_type=password",{method:"POST",
        headers:{apikey:anon,"Content-Type":"application/json"},
        body:JSON.stringify({email,password:pw})});
      const lj=await lr.json().catch(()=>null);
      if(!lr.ok||!lj?.access_token)
        return json({ok:false,error:"account_exists",otp_reusable:true},409);
      userId=lj.user?.id||null;
      // metadata refresh
      await fetch(url+"/auth/v1/user",{method:"PUT",
        headers:{apikey:anon,Authorization:`Bearer ${lj.access_token}`,"Content-Type":"application/json"},
        body:JSON.stringify({data:{phone:p,name,role,profile:metaProfile}})}).catch(()=>null);
    }
    // donor / receiver row link (status/total chhobo na — admin verify korbe)
    const table=role==="receiver"?"receivers":"donors";
    // referral: nijer code diye nije register korle gonona hobe na
    const refRaw=String(prof.refCode||"").toUpperCase();
    const ownCode=(()=>{const s="ahblood:"+p;let h1=0x811c9dc5,h2=0x01000193;
      for(let i=0;i<s.length;i++){h1^=s.charCodeAt(i);h1=Math.imul(h1,0x01000193)>>>0;
        h2=Math.imul(h2^s.charCodeAt(i),0x85ebca6b)>>>0;}
      return ("AH"+(h1.toString(36)+h2.toString(36)).toUpperCase()
        .replace(/[^A-Z0-9]/g,"")+"00000000").slice(0,10);})();
    const refCode=(/^AH[A-Z0-9]{8}$/.test(refRaw)&&refRaw!==ownCode)?refRaw:"";
    const note=(refCode?"[REF:"+refCode+"] ":"")+
      (role==="both"?"রক্তদাতা ও রক্তগ্রহীতা (Donor + Receiver) · ":"")+
      "জন্ম তারিখ: "+(prof.dob||"")+" · আগে রক্তদান: "+
      (prof.prevCount?prof.prevCount+" বার (নিজের দেওয়া, যাচাই হয়নি)":"এর আগে দেই নাই")+
      (prof.lastUnknown?" · শেষ রক্তদান: সঠিক মনে নেই":"")+
      " · বর্তমানে: "+(prof.currentCity||"")+(prof.currentArea?" · "+prof.currentArea:"");
    const row:any={name,blood_group:group,gender,mobile:p,district,upazila,
      area:String(prof.area||"").trim()||null,
      hide_number:gender==="female"||!!prof.hideNumber,
      user_id:userId,current_city:prof.currentCity||null,
      current_area:prof.currentArea||null,
      date_of_birth:prof.dob||null,
      referred_by_code:refCode||null};
    if(table==="donors"){
      row.last_donation_date=prof.last||null;
      row.platelet_willing=!!prof.platelet;
      row.available=prof.availState!=="unavailable"&&!prof.paused;
      row.note=note.slice(0,200);
      if(prof.photo&&String(prof.photo).length<250000)row.photo_url=prof.photo;
    }
    let up=await db.from(table).upsert(row,{onConflict:"mobile"});
    if(up.error){ // user_id/current_*/date_of_birth column na thakle bad diye
      const slim={...row};delete slim.user_id;delete slim.current_city;
      delete slim.current_area;delete slim.date_of_birth;
      delete slim.referred_by_code; // column na thakle note marker-i thakbe
      up=await db.from(table).upsert(slim,{onConflict:"mobile"});
    }
    if(up.error)return json({ok:false,error:"profile_save_failed",
      otp_reusable:true,detail:up.error.message||null},502);
    // login session ferot dao
    const sr=await fetch(url+"/auth/v1/token?grant_type=password",{method:"POST",
      headers:{apikey:anon,"Content-Type":"application/json"},
      body:JSON.stringify({email,password:pw})});
    const sj=await sr.json().catch(()=>null);
    if(!sr.ok||!sj?.access_token)
      return json({ok:false,error:"account_created_login_failed",otp_reusable:true},502);
    await consumeOtp();
    return json({ok:true,phone:p,session:sj,profile:cleanProfile});
  }
  return json({ok:false,error:"bad_action"},400);
});
