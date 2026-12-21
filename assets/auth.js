/* AH Blood Connect — user account / login (pre-launch)
   Flow: registration-e OTP diye mobile number verify, login password diye.
   Tai account + session ekhn ei device-ei (localStorage) thake —
   registration-e deya password-er SHA-256 hash rakha hoy, plain password na.
   Onno device theke login ekhn hobe na (pre-launch local account).
   Eta Demo/local login — bank-level security bole dabi kora hocche na. */
(function(){
"use strict";
var ACC_KEY="ah_accounts_v1", SES_KEY="ah_session_v1";
function read(k,fb){try{var v=localStorage.getItem(k);return v?JSON.parse(v):fb;}catch(e){return fb;}}
function write(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}
function cleanPhone(p){return String(p||"").replace(/[\s-]/g,"");}
function hash(text){
  if(window.crypto&&crypto.subtle&&window.TextEncoder){
    return crypto.subtle.digest("SHA-256",new TextEncoder().encode("ahbc:"+text)).then(function(buf){
      return Array.prototype.map.call(new Uint8Array(buf),function(b){return ("0"+b.toString(16)).slice(-2);}).join("");
    });
  }
  /* fallback (non-secure context): simple non-reversible mix, demo only */
  var h1=0x811c9dc5,h2=0x01000193,s="ahbc:"+text,i;
  for(i=0;i<s.length;i++){h1^=s.charCodeAt(i);h1=Math.imul(h1,0x01000193);h2=Math.imul(h2^s.charCodeAt(i),0x85ebca6b);}
  return Promise.resolve("fb"+(h1>>>0).toString(16)+(h2>>>0).toString(16));
}
function accounts(){return read(ACC_KEY,{});}
function session(){return read(SES_KEY,null);}
function setSession(acc){
  write(SES_KEY,{phone:acc.phone,name:acc.profile?acc.profile.name:acc.name,
    role:acc.role||"donor",mode:"demo-local",loginAt:new Date().toISOString()});
}
window.AH_AUTH={
  cleanPhone:cleanPhone,
  session:session,
  account:function(phone){return accounts()[cleanPhone(phone)]||null;},
  /* registration success: account toiri + sathe sathe login session */
  register:function(profile,password){
    var phone=cleanPhone(profile.phone);
    return hash(password).then(function(h){
      var all=accounts();
      all[phone]={phone:phone,role:profile.role||"donor",passHash:h,
        profile:profile,createdAt:new Date().toISOString()};
      write(ACC_KEY,all);setSession(all[phone]);
      return all[phone];
    });
  },
  login:function(phone,password){
    phone=cleanPhone(phone);
    var acc=accounts()[phone];
    if(!acc)return Promise.resolve({ok:false,reason:"not_found"});
    return hash(password).then(function(h){
      if(h!==acc.passHash)return {ok:false,reason:"wrong_password"};
      setSession(acc);return {ok:true,account:acc};
    });
  },
  logout:function(){try{localStorage.removeItem(SES_KEY);}catch(e){}},
  /* dashboard edit sync: profile poriborton account-eo rekhe dao */
  syncProfile:function(donor){
    var s=session();if(!s||!donor||cleanPhone(donor.phone)!==s.phone)return;
    var all=accounts(),acc=all[s.phone];if(!acc)return;
    acc.profile=Object.assign({},acc.profile,donor);all[s.phone]=acc;write(ACC_KEY,all);
  },
  deleteAccount:function(){
    var s=session();if(!s)return;
    var all=accounts();delete all[s.phone];write(ACC_KEY,all);
    try{localStorage.removeItem(SES_KEY);}catch(e){}
  }
};
})();
