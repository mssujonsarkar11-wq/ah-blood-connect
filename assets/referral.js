/* AH Blood Connect — Referral / Invite a Friend
   Code phone theke stable hash (purono user-rao auto link pabe).
   ?ref=CODE ele localStorage-e 30 din thake, registration-e jukto hoy.
   Nijer code diye nije register korle referral gonona hoy na. */
(function(){
"use strict";
var KEY="ah_ref_v1", CLICK_KEY="ah_ref_click_v1";
function cfg(){return window.AH_CONFIG||{};}
function cleanPhone(p){return String(p||"").replace(/[০-৯]/g,function(d){return "0123456789"["০১২৩৪৫৬৭৮৯".indexOf(d)];}).replace(/\D/g,"").replace(/^880/,"0");}
function codeFor(phone){
  var s="ahblood:"+cleanPhone(phone);if(s.length<12)return "";
  var h1=0x811c9dc5,h2=0x01000193;
  for(var i=0;i<s.length;i++){h1^=s.charCodeAt(i);h1=Math.imul(h1,0x01000193)>>>0;
    h2=(Math.imul(h2^s.charCodeAt(i),0x85ebca6b))>>>0;}
  var out=(h1.toString(36)+h2.toString(36)).toUpperCase().replace(/[^A-Z0-9]/g,"");
  return ("AH"+out+"00000000").slice(0,10);
}
function validCode(c){return /^AH[A-Z0-9]{8}$/.test(String(c||"").toUpperCase());}
function read(k){try{return JSON.parse(localStorage.getItem(k)||"null");}catch(e){return null;}}
function write(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}
function pending(){
  var r=read(KEY);
  if(!r||!validCode(r.code)||Date.now()-r.ts>30*864e5)return "";
  return String(r.code).toUpperCase();
}
function pendingFor(phone){
  var c=pending();
  if(!c)return "";
  if(c===codeFor(phone))return ""; /* self-referral block */
  return c;
}
function capture(){
  try{
    var c=new URLSearchParams(location.search).get("ref");
    if(!c||!validCode(c))return;
    c=c.toUpperCase();
    var s=window.AH_AUTH&&AH_AUTH.session();
    if(s&&s.phone&&codeFor(s.phone)===c)return; /* nijer link */
    write(KEY,{code:c,ts:Date.now()});
    /* click count: ek device theke dine ekbar-i */
    var today=new Date().toISOString().slice(0,10),seen=read(CLICK_KEY)||{};
    if(seen[c]===today)return;
    seen[c]=today;write(CLICK_KEY,seen);
    var cf=cfg();if(!cf.SUPABASE_URL||!cf.SUPABASE_ANON_KEY)return;
    fetch(cf.SUPABASE_URL+"/rest/v1/referral_clicks",{method:"POST",
      headers:{apikey:cf.SUPABASE_ANON_KEY,Authorization:"Bearer "+cf.SUPABASE_ANON_KEY,
        "Content-Type":"application/json",Prefer:"return=minimal"},
      body:JSON.stringify({code:c})}).catch(function(){});
  }catch(e){}
}
function linkFor(phone){
  var base=location.origin+location.pathname.replace(/\/(profile|register|login|admin|activities|guidelines|coordinators|poster|privacy|terms|developer)\/.*$/,"/");
  if(!/\/$/.test(base))base+="/";
  return base+"register/?ref="+codeFor(phone);
}
var SHARE_TEXT="আসসালামু আলাইকুম। AH Blood Connect Rangpur-এ রক্তদাতা হিসেবে যুক্ত হোন। আপনার এক ব্যাগ রক্ত কারও জীবন বাঁচাতে পারে।";
function shareUrls(link){
  var t=encodeURIComponent(SHARE_TEXT),u=encodeURIComponent(link);
  return{
    facebook:"https://www.facebook.com/sharer/sharer.php?u="+u,
    messenger:"fb-messenger://share/?link="+u,
    whatsapp:"https://wa.me/?text="+t+"%20"+u
  };
}
function bn(n){return String(n).replace(/\d/g,function(d){return "০১২৩৪৫৬৭৮৯"[d];});}
function stats(code){
  var cf=cfg();
  function fallback(){
    /* SQL na cholle: public approved/verified donor note marker theke
       successful count; total = successful (fake number na) */
    return fetch(cf.SUPABASE_URL+"/rest/v1/donor_public?select=id&note=ilike."+
      encodeURIComponent("*[REF:"+code+"]*"),
      {headers:{apikey:cf.SUPABASE_ANON_KEY,Authorization:"Bearer "+cf.SUPABASE_ANON_KEY}})
    .then(function(r){return r.ok?r.json():[];})
    .then(function(rows){var n=(rows||[]).length;return{total:n,successful:n};})
    .catch(function(){return{total:0,successful:0};});
  }
  if(!cf.SUPABASE_URL||!cf.SUPABASE_ANON_KEY)return Promise.resolve({total:0,successful:0});
  return fetch(cf.SUPABASE_URL+"/rest/v1/rpc/referral_stats",{method:"POST",
    headers:{apikey:cf.SUPABASE_ANON_KEY,Authorization:"Bearer "+cf.SUPABASE_ANON_KEY,
      "Content-Type":"application/json"},
    body:JSON.stringify({p_code:code})})
  .then(function(r){if(!r.ok)throw 0;return r.json();})
  .then(function(j){
    var row=Array.isArray(j)?j[0]:j;if(!row)throw 0;
    var ok=parseInt(row.successful,10)||0,tot=parseInt(row.total,10)||0;
    return{total:Math.max(tot,ok),successful:ok};})
  .catch(fallback);
}
var DESC=
 '<p>একটি ছোট উদ্যোগও কারও জীবনে বড় পরিবর্তন আনতে পারে।</p>'+
 '<p>আপনার পরিচিত বন্ধু, পরিবার কিংবা আশপাশের মানুষদের AH Blood Connect Rangpur-এ যুক্ত হওয়ার আমন্ত্রণ জানান।</p>'+
 '<p>হয়তো আপনার রেফার করা একজন মানুষই কোনো একদিন জরুরি মুহূর্তে কারও রক্তের প্রয়োজন মেটাতে এগিয়ে আসবেন।</p>'+
 '<p>নিজে যুক্ত থাকুন, অন্যকেও যুক্ত করুন। আপনার একটি রেফার হতে পারে কারও বেঁচে থাকার আশার অংশ।</p>'+
 '<p class="ref-final">❤️ রক্তদানের বন্ধন ছড়িয়ে পড়ুক রংপুরের প্রতিটি প্রান্তে।</p>';
function prefix(){
  return /\/(profile|register|login)\//.test(location.pathname)?"../":"";
}
function renderInto(el){
  if(!el)return;
  var s=window.AH_AUTH&&AH_AUTH.session();
  var head='<div class="ref-head"><span class="ref-ic" aria-hidden="true">❤️</span>'+
    '<h2>অন্যকে যুক্ত করুন, রক্তদানের বন্ধন ছড়িয়ে দিন ❤️</h2></div>'+
    '<div class="ref-desc">'+DESC+"</div>";
  if(!s||!s.phone){
    el.innerHTML=head+'<div class="ref-actions">'+
      '<a class="btn btn-red ref-btn-main" href="'+prefix()+'register/">রেজিস্ট্রেশন করুন</a>'+
      '<a class="btn ref-btn-soft" href="'+prefix()+'login/">লগইন করুন</a></div>'+
      '<p class="ref-note">লগইন করলেই আপনার নিজের Referral Link পাবেন।</p>';
    return;
  }
  var code=codeFor(s.phone),link=linkFor(s.phone),u=shareUrls(link);
  el.innerHTML=head+
   '<div class="ref-stats">'+
     '<div class="ref-stat"><b data-ref-total>…</b><small>Total Referrals</small></div>'+
     '<div class="ref-stat"><b data-ref-ok>…</b><small>Successful Registrations</small></div>'+
   "</div>"+
   '<label class="ref-link-label">আপনার Referral Link</label>'+
   '<div class="ref-link-row"><input readonly value="'+link+'" aria-label="Referral Link" data-ref-input>'+
   '<button type="button" class="btn btn-red" data-ref-copy>Copy Link</button></div>'+
   '<div class="ref-actions">'+
     '<button type="button" class="btn btn-red ref-btn-main" data-ref-share>Share Referral Link</button>'+
     '<a class="btn ref-btn-fb" target="_blank" rel="noopener" href="'+u.facebook+'">Facebook</a>'+
     '<a class="btn ref-btn-msg" target="_blank" rel="noopener" href="'+u.messenger+'">Messenger</a>'+
     '<a class="btn ref-btn-wa" target="_blank" rel="noopener" href="'+u.whatsapp+'">WhatsApp</a>'+
   "</div>"+
   '<p class="ref-note" data-ref-msg aria-live="polite"></p>';
  var msg=el.querySelector("[data-ref-msg]");
  el.querySelector("[data-ref-copy]").addEventListener("click",function(){
    var inp=el.querySelector("[data-ref-input]");inp.select();
    function done(){msg.textContent="✅ Link কপি হয়েছে।";}
    if(navigator.clipboard&&navigator.clipboard.writeText)
      navigator.clipboard.writeText(link).then(done,function(){document.execCommand("copy");done();});
    else{document.execCommand("copy");done();}
  });
  el.querySelector("[data-ref-share]").addEventListener("click",function(){
    if(navigator.share){
      navigator.share({title:"AH Blood Connect Rangpur",text:SHARE_TEXT,url:link})
        .catch(function(){});
    }else{
      var inp=el.querySelector("[data-ref-input]");inp.select();
      if(navigator.clipboard)navigator.clipboard.writeText(link).catch(function(){});
      msg.textContent="✅ Link কপি হয়েছে — যেখানে খুশি পাঠিয়ে দিন।";
    }
  });
  stats(code).then(function(st){
    var t=el.querySelector("[data-ref-total]"),o=el.querySelector("[data-ref-ok]");
    if(t)t.textContent=bn(st.total);if(o)o.textContent=bn(st.successful);
  });
}
var QUOTES=[
 "আপনার এক ব্যাগ রক্ত কারও জীবনের নতুন সকাল হতে পারে।",
 "রক্তদান মানে শুধু রক্ত দেওয়া নয়, একজন মানুষকে বাঁচার আশা দেওয়া।",
 "আজ আপনি কারও পাশে দাঁড়ালে, কাল হয়তো কেউ আপনার পাশে দাঁড়াবে।",
 "একজন রক্তদাতা মানে একজন নীরব জীবনরক্ষাকারী।",
 "রক্তের কোনো বিকল্প নেই, কিন্তু আপনার দানই হতে পারে কারও শেষ ভরসা।",
 "মানুষ মানুষের জন্য — রক্তদান তার সবচেয়ে সুন্দর প্রমাণ।",
 "আপনার সামান্য সময় আর এক ব্যাগ রক্ত বাঁচাতে পারে একটি পরিবার।",
 "জরুরি মুহূর্তে আপনার রক্তই হতে পারে কারও জীবন-মৃত্যুর পার্থক্য।",
 "রক্ত দিন, জীবন বাঁচান — মানবতার বন্ধন আরও শক্ত হোক।",
 "প্রতিটি রক্তদান একটি নতুন জীবনের গল্পের শুরু।"
];
function renderQuote(el){
  if(!el)return;
  el.innerHTML='<div class="quote-ic" aria-hidden="true">🩸❤️</div>'+
   '<p class="quote-text" aria-live="off"></p>'+
   '<p class="quote-foot">মানুষ মানুষের জন্য, রক্তের প্রয়োজনে পাশে থাকুন। ❤️ — AH Blood Connect Rangpur</p>';
  var txt=el.querySelector(".quote-text"),bag=[],last=-1;
  function next(){
    if(!bag.length){bag=QUOTES.map(function(_,i){return i;});
      for(var i=bag.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));
        var t=bag[i];bag[i]=bag[j];bag[j]=t;}
      if(bag[bag.length-1]===last&&bag.length>1){
        var t2=bag[bag.length-1];bag[bag.length-1]=bag[0];bag[0]=t2;}}
    last=bag.pop();return QUOTES[last];
  }
  txt.textContent=next();
  var reduced=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
  if(reduced)return;
  setInterval(function(){
    if(document.hidden)return;
    txt.classList.add("fading");
    setTimeout(function(){txt.textContent=next();txt.classList.remove("fading");},600);
  },10000);
}
window.AH_REF={codeFor:codeFor,validCode:validCode,pending:pending,
  pendingFor:pendingFor,linkFor:linkFor,shareUrls:shareUrls,stats:stats,quotes:QUOTES,
  clear:function(){try{localStorage.removeItem(KEY);}catch(e){}}};
capture();
document.addEventListener("DOMContentLoaded",function(){
  document.querySelectorAll("[data-referral-section]").forEach(renderInto);
  document.querySelectorAll("[data-quote-section]").forEach(renderQuote);
});
})();
