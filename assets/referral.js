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
 "আজ আপনি অন্য কারও প্রয়োজনে রক্ত দিন, কাল আপনার প্রয়োজনে অন্য কেউ এগিয়ে আসবে।",
 "আপনার কয়েক মিনিটের সময়, অন্য কারও জীবনে এনে দিতে পারে নতুন সকাল।",
 "রক্তের কোনো বিকল্প নেই, আর মানবতার কোনো সীমানা নেই।",
 "আজকের আপনার ছোট্ট সহযোগিতা, কারও পরিবারের কাছে হতে পারে সবচেয়ে বড় উপহার।",
 "রক্তদানে হয় না কোনো ক্ষতি, বরং বাড়ে মানুষের প্রতি মানুষের ভালোবাসা।",
 "আপনি হয়তো একজন সাধারণ মানুষ, কিন্তু আপনার রক্তই কারও কাছে অসাধারণ এক আশার নাম।",
 "রক্তদানের জন্য বড়লোক হতে হয় না, শুধু একটি মানবিক মনই যথেষ্ট।",
 "মানুষ মানুষের জন্য, জীবন জীবনের জন্য। রক্তের প্রয়োজনে এগিয়ে আসুন।",
 "আপনার রক্তের গ্রুপটি শুধু একটি পরিচয় নয়, এটি কারও জীবনে আশার কারণ হতে পারে।",
 "পৃথিবীটা আরও সুন্দর হতো, যদি বিপদের সময়ে সবাই সবার পাশে দাঁড়াত।",
 "আজ আপনার রক্তে বাঁচুক একটি প্রাণ, কাল আপনার জন্যও এগিয়ে আসুক কোনো মানবিক মানুষ।",
 "রক্তের সম্পর্ক শুধু পরিবারে নয়, রক্তদানের মাধ্যমেও তৈরি হয়।",
 "এক ব্যাগ রক্ত হয়তো আপনার কাছে সামান্য, কিন্তু কারও কাছে পুরো পৃথিবী।",
 "মানুষের পাশে দাঁড়ানোর জন্য পরিচিত হতে হয় না, প্রয়োজন শুধু একটি মানবিক মন।",
 "আপনার রক্তে যদি বাঁচে একটি প্রাণ, এর চেয়ে বড় অর্জন আর কী হতে পারে!",
 "বিপদের সময় পাশে দাঁড়ানোই প্রকৃত মানবতার পরিচয়।",
 "রক্ত দিন, ভালোবাসা ছড়ান, মানবতার বন্ধন আরও দৃঢ় করুন।",
 "আজ যিনি রক্তের অপেক্ষায়, কাল তিনিই হতে পারেন অন্য কারও আশার আলো।",
 "মানুষের জন্য কিছু করার সুযোগ বারবার আসে না, সুযোগ পেলে এগিয়ে আসুন।",
 "একটি রক্তদান, একটি পরিবারে ফিরিয়ে দিতে পারে হাসি।",
 "রক্তের কোনো ধর্ম নেই, নেই কোনো জাতিভেদ; রক্তদানে পরিচয় হোক শুধু মানুষ হিসেবে।",
 "আপনার একটু আন্তরিকতা কারও কঠিন সময়কে সহজ করে দিতে পারে।",
 "জীবন বাঁচানোর আনন্দের সঙ্গে পৃথিবীর অন্য কোনো আনন্দের তুলনা হয় না।",
 "রক্তদাতা শুধু রক্ত দেন না, তিনি একটি পরিবারের আশাও বাঁচিয়ে রাখেন।",
 "মানবতা তখনই সুন্দর, যখন আমরা একে অপরের প্রয়োজনে পাশে দাঁড়াই।",
 "আজ অন্যের পাশে দাঁড়ান, আগামীকাল আপনার পাশেও কেউ দাঁড়াবে।",
 "আপনি একা হয়তো পুরো পৃথিবী বদলাতে পারবেন না, কিন্তু একজন মানুষের পৃথিবী বদলে দিতে পারেন।",
 "মানুষের বিপদে মানুষের পরিচয় পাওয়া যায়।",
 "রক্তের প্রয়োজনে কাউকে একা থাকতে দেবেন না।",
 "একটি ছোট্ট শেয়ারও পৌঁছে দিতে পারে জরুরি রক্তের সন্ধান।",
 "আপনার পরিচিত একজন মানুষও হতে পারেন কারও জীবন বাঁচানোর মাধ্যম।",
 "সহযোগিতা কখনো ছোট হয় না, বিশেষ করে যখন তা একটি জীবন বাঁচানোর কাজে আসে।",
 "আজকের সহযোগিতা আগামী দিনের জন্য তৈরি করুক একটি মানবিক সমাজ।",
 "নিজের জন্য নয়, মানুষের জন্যও বাঁচতে শিখুন।",
 "মানুষের কল্যাণে এগিয়ে আসাই হোক আমাদের সবচেয়ে সুন্দর অভ্যাস।",
 "রক্তদানের সাহস দেখান, মানবতার সৌন্দর্য ছড়িয়ে দিন।",
 "ভালো কাজের জন্য বড় আয়োজন লাগে না, লাগে একটি সুন্দর মন।",
 "আপনার রক্তের গ্রুপটি জেনে রাখুন, প্রয়োজনে অন্যের পাশে দাঁড়ান।",
 "একজন রক্তদাতা, অসংখ্য মানুষের অনুপ্রেরণা।",
 "আসুন, রক্তের প্রয়োজনে পরিচয় নয়, মানবতাকেই প্রাধান্য দিই।",
 "পৃথিবীতে রেখে যান এমন কিছু ভালো কাজ, যা কারও জীবনে আশার কারণ হয়ে থাকবে।",
 "মানুষের জন্য করা ভালো কাজ কখনো বৃথা যায় না।",
 "রক্তদানের মাধ্যমে তৈরি হোক অপরিচিত মানুষের মাঝে আত্মার বন্ধন।",
 "আপনার সামর্থ্য অনুযায়ী এগিয়ে আসুন, কারণ মানবতার কোনো ছোট-বড় অবদান নেই।",
 "রক্তের প্রয়োজনে একটি ফোন, একটি শেয়ার, একটি উদ্যোগ—বদলে দিতে পারে অনেক কিছু।"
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
