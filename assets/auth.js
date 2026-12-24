/* AH Blood Connect — real backend account (Supabase Auth)
   Registration: OTP diye mobile verify -> Edge Function confirmed
   Supabase user banay (email = number theke banano) + donor/receiver
   row user_id diye link kore. Login: number + password, jekono
   device/browser theke. Demo donor data alada — account real.
   Password Supabase-e hash hoye thake, ekhane plain rakha hoy na. */
(function(){
"use strict";
var SES_KEY="ah_session_v2", PROF_KEY="ah_profile_v2";
var OLD_ACC="ah_accounts_v1", OLD_SES="ah_session_v1";
function read(k,fb){try{var v=localStorage.getItem(k);return v?JSON.parse(v):fb;}catch(e){return fb;}}
function write(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}
function del(k){try{localStorage.removeItem(k);}catch(e){}}
function cfg(){return window.AH_CONFIG||{};}
function configured(){var c=cfg();return !!(c.SUPABASE_URL&&c.SUPABASE_ANON_KEY&&
  c.SUPABASE_URL.indexOf("YOUR-")===-1&&c.SUPABASE_ANON_KEY.indexOf("YOUR-")===-1);}
function cleanPhone(p){
  var s=String(p||"").replace(/[০-৯]/g,function(d){return "0123456789"["০১২৩৪৫৬৭৮৯".indexOf(d)];})
    .replace(/\D/g,"");
  if(s.indexOf("880")===0)s="0"+s.slice(3);
  return s;
}
function emailFor(phone){return "p"+cleanPhone(phone)+"@ahbloodconnect.app";}
function session(){return read(SES_KEY,null);}
function profileCache(){return read(PROF_KEY,null);}
function saveSession(sess,profile){
  if(!sess||!sess.access_token)return null;
  var user=sess.user||{};
  var meta=user.user_metadata||{};
  var prof=profile||meta.profile||profileCache()||{};
  var phone=cleanPhone(prof.phone||meta.phone||"");
  var s={phone:phone,name:prof.name||meta.name||"",role:prof.role||meta.role||"donor",
    mode:"supabase",userId:user.id||null,accessToken:sess.access_token,
    refreshToken:sess.refresh_token||null,
    expiresAt:sess.expires_at? sess.expires_at*1000
      : Date.now()+((sess.expires_in||3600)*1000),
    loginAt:new Date().toISOString()};
  write(SES_KEY,s);
  if(prof&&prof.phone)write(PROF_KEY,prof);
  return s;
}
function authFetch(path,opts){
  var c=cfg();opts=opts||{};
  opts.headers=Object.assign({apikey:c.SUPABASE_ANON_KEY,
    "Content-Type":"application/json"},opts.headers||{});
  return fetch(c.SUPABASE_URL+path,opts);
}
function jsonOr(r){return r.json().catch(function(){return{};});}
/* Vercel-e same-origin /api/otp rewrite diye jao (CORS nai);
   GitHub Pages-e direct Edge Function. Headers/body ek-i thake. */
function otpFetch(opts){
  var c=cfg();opts=opts||{};
  opts.headers=Object.assign({apikey:c.SUPABASE_ANON_KEY,
    "Content-Type":"application/json"},opts.headers||{});
  var url=/\.vercel\.app$/.test(window.location.hostname)
    ?"/api/otp":c.SUPABASE_URL+"/functions/v1/rapid-worker";
  return fetch(url,opts);
}
/* access token meyad sesh hole refresh */
function freshToken(){
  var s=session();
  if(!s||!s.accessToken)return Promise.resolve(null);
  if(s.expiresAt&&Date.now()<s.expiresAt-60000)return Promise.resolve(s.accessToken);
  if(!s.refreshToken||!configured())return Promise.resolve(s.accessToken);
  return authFetch("/auth/v1/token?grant_type=refresh_token",{method:"POST",
    body:JSON.stringify({refresh_token:s.refreshToken})})
  .then(function(r){return jsonOr(r).then(function(j){
    if(r.ok&&j.access_token){saveSession(j);return j.access_token;}
    return s.accessToken;});})
  .catch(function(){return s.accessToken;});
}
var BN2EN={"রংপুর":"Rangpur","দিনাজপুর":"Dinajpur","কুড়িগ্রাম":"Kurigram",
  "গাইবান্ধা":"Gaibandha","নীলফামারী":"Nilphamari","লালমনিরহাট":"Lalmonirhat",
  "ঠাকুরগাঁও":"Thakurgaon","পঞ্চগড়":"Panchagarh"};
window.AH_AUTH={
  cleanPhone:cleanPhone,
  session:session,
  account:function(phone){
    var s=session(),p=profileCache();
    if(s&&p&&cleanPhone(phone)===s.phone)
      return {phone:s.phone,role:s.role,profile:p,mode:"supabase"};
    return null;
  },
  /* Registration sesh dhap: OTP code shoho Edge Function-e pathao.
     Function OTP verify kore confirmed account + donor row banay. */
  register:function(profile,password,otpCode){
    if(!configured())return Promise.resolve({ok:false,reason:"not_configured"});
    return otpFetch({method:"POST",
      headers:{Authorization:"Bearer "+cfg().SUPABASE_ANON_KEY},
      body:JSON.stringify({action:"register",phone:cleanPhone(profile.phone),
        code:String(otpCode||""),password:password,profile:profile})})
    .then(function(r){return jsonOr(r).then(function(j){
      if(r.ok&&j&&j.ok&&j.session){
        saveSession(j.session,j.profile||profile);
        return {ok:true,account:{phone:cleanPhone(profile.phone),
          profile:j.profile||profile}};
      }
      return {ok:false,reason:(j&&j.error)||"register_failed",
        status:r.status,detail:j||null};
    });})
    .catch(function(){return {ok:false,reason:"network"};});
  },
  login:function(phone,password){
    phone=cleanPhone(phone);
    if(!configured())return Promise.resolve({ok:false,reason:"not_configured"});
    var attempt=function(pw){return authFetch("/auth/v1/token?grant_type=password",{method:"POST",
      body:JSON.stringify({email:emailFor(phone),password:pw})});};
    return attempt(password).then(function(r){
      /* autofill/copy-te age-pichhe space dhukle trim kore abar */
      if(!r.ok&&String(password).trim()!==String(password))return attempt(String(password).trim());
      return r;})
    .then(function(r){return jsonOr(r).then(function(j){
      if(r.ok&&j.access_token){
        var meta=(j.user&&j.user.user_metadata)||{};
        var prof=meta.profile||null;
        saveSession(j,prof);
        /* profile metadata na thakle donor row theke anar chesta */
        /* metadata/cache purono hote pare (verified/total/badge) —
           login-er por backend theke fresh profile ano */
        return window.AH_AUTH.fetchProfile().then(function(p){
          return {ok:true,account:{phone:phone,profile:p||prof}};});
      }
      var msg=String((j&&(j.error_description||j.msg||j.message))||"");
      if(/invalid login credentials/i.test(msg))
        return {ok:false,reason:"invalid_credentials"};
      if(/email not confirmed/i.test(msg))
        return {ok:false,reason:"not_confirmed"};
      return {ok:false,reason:"login_failed",detail:msg};
    });})
    .catch(function(){return {ok:false,reason:"network"};});
  },
  sendOtp:function(phone){
    return otpFetch({method:"POST",
      headers:{Authorization:"Bearer "+cfg().SUPABASE_ANON_KEY},
      body:JSON.stringify({action:"send",phone:cleanPhone(phone)})})
    .then(function(r){return jsonOr(r);}).catch(function(){return{ok:false,error:"network"};});
  },
  resetPassword:function(phone,code,newPassword){
    return otpFetch({method:"POST",
      headers:{Authorization:"Bearer "+cfg().SUPABASE_ANON_KEY},
      body:JSON.stringify({action:"reset",phone:cleanPhone(phone),code:String(code||""),password:newPassword})})
    .then(function(r){return jsonOr(r).then(function(j){
      if(r.ok&&j&&j.ok)return{ok:true};
      return{ok:false,reason:(j&&j.error)||"reset_failed"};});})
    .catch(function(){return{ok:false,reason:"network"};});
  },
  /* backend theke nijer donor/receiver row ano (SQL policy lagbe;
     na hole metadata/cache profile-i thakbe) */
  fetchProfile:function(){
    var s=session();
    if(!s||!s.userId||!configured())return Promise.resolve(profileCache());
    function mapRow(row,publicRow){
      var cache=profileCache()||{};
      var EN2BN={};Object.keys(BN2EN).forEach(function(k){EN2BN[BN2EN[k]]=k;});
      var special=row.special_badges||row.specialBadges||cache.specialBadges||cache.special_badges||[];
      if(typeof special==="string")special=special.split(",");
      special=special.map(function(x){return String(x).trim();}).filter(Boolean)
        .filter(function(x,i,a){return a.indexOf(x)===i;});
      var isAdmin=!!(row.is_admin||row.isAdmin);
      var p=Object.assign({},cache,{
        name:row.name,group:row.blood_group||row.group,gender:row.gender,
        phone:row.mobile||row.phone||s.phone,district:EN2BN[row.district]||row.district,
        upazila:row.upazila,area:row.area||"",
        last:row.last_donation_date||null,
        total:Math.max(row.total_donations!=null?row.total_donations:(row.total||0),
          (function(){var m=String(row.note||"").match(/আগে রক্তদান:\s*([0-9০-৯]+)\s*বার/);
            return m?parseInt(m[1].replace(/[০-৯]/g,function(c){return "০১২৩৪৫৬৭৮৯".indexOf(c);}),10)||0:(cache.prevCount||0);})()),
        note:row.note||cache.note||"",
        verified:row.status?row.status==="verified":(row.is_verified==null?!!publicRow:!!row.is_verified),
        status:row.status||(row.is_verified!=null?(row.is_verified?"verified":"approved"):(publicRow?"verified":cache.status||null)),
        verificationAppliedAt:row.verification_applied_at||cache.verificationAppliedAt||null,
        verificationApplied:!!(row.verification_applied_at||/\[VERIFIED_APPLY/.test(String(row.note||""))),
        isAdmin:isAdmin,is_admin:isAdmin,
        specialBadges:special,special_badges:special,
        platelet:!!row.platelet_willing,
        availState:row.available===false?"unavailable":"available",
        paused:row.available===false,
        hideNumber:!!(row.hide_number||row.contact_via_admin),
        photo:row.photo_url||cache.photo||null,
        currentCity:row.current_city||cache.currentCity||"",
        currentArea:row.current_area||cache.currentArea||"",
        dob:row.date_of_birth||cache.dob||null});
      write(PROF_KEY,p);
      var s2=session();if(s2){s2.name=p.name;write(SES_KEY,s2);}
      return p;
    }
    return freshToken().then(function(tok){
      if(!tok)return profileCache();
      var table=s.role==="receiver"?"receivers":"donors";
      return authFetch("/rest/v1/"+table+"?user_id=eq."+s.userId+"&select=*",
        {headers:{Authorization:"Bearer "+tok}})
      .then(function(r){return r.ok?r.json():[];})
      .then(function(rows){
        var row=rows&&rows[0];
        if(row)return mapRow(row,false);
        /* donor row na pele (RLS/user_id mismatch) public verified
           view theke badge shoho fresh tottho ano */
        if(table!=="donors"||!s.phone)return profileCache();
        return authFetch("/rest/v1/donor_public?mobile=eq."+
          encodeURIComponent(s.phone)+"&select=*",
          {headers:{Authorization:"Bearer "+cfg().SUPABASE_ANON_KEY}})
        .then(function(r){return r.ok?r.json():[];})
        .then(function(pub){
          return pub&&pub[0]?mapRow(pub[0],true):profileCache();});
      }).catch(function(){return profileCache();});
    });
  },
  /* Verified howar abedon: approved (listed, unverified) user profile
     theke abedon kore. Column thakle seta, na thakle note marker
     (admin queue marker dekhei bujhbe; public note-e marker dekhay na). */
  applyVerification:function(){
    var s=session();
    if(!s||!s.userId||!configured())return Promise.resolve({ok:false,reason:"not_configured"});
    var table=s.role==="receiver"?"receivers":"donors";
    return freshToken().then(function(tok){
      if(!tok)return{ok:false,reason:"no_session"};
      function patch(b){return authFetch("/rest/v1/"+table+"?user_id=eq."+s.userId,
        {method:"PATCH",headers:{Authorization:"Bearer "+tok,Prefer:"return=minimal"},
         body:JSON.stringify(b)});}
      return patch({verification_applied_at:new Date().toISOString()})
      .then(function(r){
        if(r.ok)return{ok:true};
        var cache=profileCache()||{};
        var note=String(cache.note||"");
        if(note.indexOf("[VERIFIED_APPLY]")<0)
          note=(note+" [VERIFIED_APPLY]").trim().slice(0,200);
        return patch({note:note}).then(function(r2){
          return r2.ok?{ok:true,fallback:true}:{ok:false,reason:"apply_failed"};});
      }).catch(function(){return{ok:false,reason:"network"};});
    });
  },
  logout:function(){
    var s=session();
    del(SES_KEY);del(PROF_KEY);del(OLD_SES);
    if(s&&s.accessToken&&configured()){
      authFetch("/auth/v1/logout",{method:"POST",
        headers:{Authorization:"Bearer "+s.accessToken}}).catch(function(){});
    }
  },
  /* profile edit: cache + backend metadata + donor row */
  syncProfile:function(donor){
    var s=session();
    if(!s||!donor||cleanPhone(donor.phone)!==s.phone)return;
    var cache=profileCache()||{};
    var p=Object.assign({},cache,donor);
    /* edit sync-e badge tottho muche jabe na */
    if(donor.isAdmin==null&&donor.is_admin==null){p.isAdmin=cache.isAdmin;p.is_admin=cache.is_admin;}
    if(donor.specialBadges==null&&donor.special_badges==null){
      p.specialBadges=cache.specialBadges;p.special_badges=cache.special_badges;}
    if(donor.verified==null)p.verified=cache.verified;
    if(donor.total==null)p.total=cache.total;
    write(PROF_KEY,p);
    if(!configured()||!s.userId)return;
    freshToken().then(function(tok){
      if(!tok)return;
      authFetch("/auth/v1/user",{method:"PUT",
        headers:{Authorization:"Bearer "+tok},
        body:JSON.stringify({data:{phone:s.phone,name:p.name,
          role:s.role,profile:p}})})
      .catch(function(){});
      var table=s.role==="receiver"?"receivers":"donors";
      var body={district:BN2EN[p.district]||p.district,upazila:p.upazila,
        area:p.area||null,hide_number:!!p.hideNumber,
        current_city:p.currentCity||null,current_area:p.currentArea||null};
      if(table==="donors"){
        body.available=p.availState!=="unavailable"&&!p.paused;
        body.last_donation_date=p.last||null;
        if(p.photo&&String(p.photo).length<250000)body.photo_url=p.photo;
      }
      function patch(b){
        return authFetch("/rest/v1/"+table+"?user_id=eq."+s.userId,
          {method:"PATCH",headers:{Authorization:"Bearer "+tok,
            Prefer:"return=minimal"},body:JSON.stringify(b)});
      }
      patch(body).then(function(r){
        if(!r.ok){ /* current_* column na thakle segulo bad diye abar */
          delete body.current_city;delete body.current_area;patch(body);
        }
      }).catch(function(){});
    });
  },
  deleteAccount:function(){
    /* backend account muche fela admin/service-role chara hoy na;
       ekhn shudhu ei device theke logout */
    window.AH_AUTH.logout();
  },
  /* purono device-local account thakle janao (migration note-er jonno) */
  hasLegacyLocal:function(phone){
    var all=read(OLD_ACC,{});
    return !!all[cleanPhone(phone)];
  }
};
})();
