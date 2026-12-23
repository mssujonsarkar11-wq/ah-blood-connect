(function(){
"use strict";
if(window.__ahShell)return;window.__ahShell=true; /* sidebar ekbar-i bosbe, duplicate profile/menu na */
var prefix=document.body.getAttribute("data-prefix");
if(prefix==null){prefix=/\/(profile|login|register|admin|activities|guidelines|coordinators|poster|privacy|terms|developer)\//.test(location.pathname)?"../":"";}
var path=location.pathname;
function page(p){return path.indexOf("/"+p+"/")>-1;}
var items=[
 ["home","⌂","হোম",prefix||"./",!page("profile")&&!page("activities")&&!page("guidelines")&&!page("coordinators")&&!page("poster")&&!page("privacy")&&!page("terms")&&!page("login")&&!page("register")&&!page("admin")&&!page("developer")],
 ["donors","👥","রক্তদাতা খুঁজুন",prefix+"#donors",false],
 ["urgent","🩸","রক্তের অনুরোধ",prefix+"#urgent",false],
 ["activities","🏆","সম্মাননা",prefix+"activities/",page("activities")],
 ["profile","👤","আমার প্রোফাইল",prefix+"profile/",page("profile")],
 ["guidelines","📖","নির্দেশনা",prefix+"guidelines/",page("guidelines")],
 ["coordinators","🤝","সমন্বয়ক",prefix+"coordinators/",page("coordinators")],
 ["poster","🎨","পোস্টার",prefix+"poster/",page("poster")]
];
var links=items.map(function(i){return '<a href="'+i[3]+'"'+(i[4]?' class="on" aria-current="page"':'')+'><span class="ic">'+i[1]+'</span>'+i[2]+'</a>';}).join("");
links+='<a href="'+prefix+'register/" data-auth-register><span class="ic">✚</span>রক্তদাতা হিসেবে যুক্ত হোন</a>';
links+='<a href="'+prefix+'login/" data-auth-login><span class="ic">↪</span>লগইন করুন</a>';
links+='<a href="#" id="ahInstallEntry" style="display:none"><span class="ic">📲</span>অ্যাপ ইনস্টল করুন</a>';
var side=document.createElement("aside");side.className="ah-side";side.id="ahSide";side.setAttribute("aria-label","প্রধান মেনু");
side.innerHTML='<a class="ah-brand" href="'+(prefix||"./")+'" aria-label="AH Blood Connect — Al Hera Association"><img class="ah-logo" src="'+prefix+'assets/logo.svg" alt="AH Blood Connect logo" width="96" height="96"><span class="ah-brand-name">AH Blood Connect</span><span class="ah-brand-sub">Al Hera Association</span><small>আলহেরা অ্যাসোসিয়েশনের একটি অঙ্গ সংগঠন</small></a>'+
'<label class="ah-search"><span aria-hidden="true">⌕</span><input id="topSearch" type="search" placeholder="রক্তদাতা, এলাকা খুঁজুন..." aria-label="রক্তদাতা খুঁজুন"></label>'+
'<nav class="ah-links">'+links+'</nav>'+
'<a class="ah-links ah-cta" href="'+prefix+'#emergency" style="display:flex;align-items:center;padding:12px 14px;border-radius:13px;text-decoration:none">🩸 রক্তের অনুরোধ করুন</a>'+
'<div class="ah-slogan">রক্তের প্রয়োজনে<br>পাশে থাকার অঙ্গীকার</div>';
document.body.insertBefore(side,document.body.firstChild);
var scrim=document.createElement("div");scrim.className="ah-scrim";document.body.appendChild(scrim);
function setOpen(on){document.body.classList.toggle("ah-open",!!on);
 var b=document.getElementById("ahMenuBtn");if(b){b.setAttribute("aria-expanded",on?"true":"false");b.setAttribute("aria-label",on?"মেনু বন্ধ করুন":"মেনু খুলুন");}}
scrim.addEventListener("click",function(){setOpen(false);});
var bottom=document.createElement("nav");bottom.className="ah-bottom";bottom.setAttribute("aria-label","মোবাইল মেনু");
bottom.innerHTML='<a href="'+(prefix||"./")+'"><span class="ic">⌂</span>হোম</a>'+
'<a href="'+prefix+'#donors"><span class="ic">👥</span>রক্তদাতা</a>'+
'<a class="emg" href="'+prefix+'#emergency"><span class="ic">🩸</span>জরুরি</a>'+
'<a href="'+prefix+'profile/"'+(page("profile")?' class="on"':'')+'><span class="ic">👤</span>প্রোফাইল</a>'+
'<button type="button" id="ahMenuBtn" aria-label="মেনু খুলুন" aria-expanded="false" aria-controls="ahSide"><span class="ic">☰</span>মেনু</button>';
document.body.appendChild(bottom);
document.getElementById("ahMenuBtn").addEventListener("click",function(){setOpen(!document.body.classList.contains("ah-open"));});
side.querySelectorAll("a").forEach(function(a){a.addEventListener("click",function(){setOpen(false);});});
document.addEventListener("keydown",function(e){if(e.key==="Escape")setOpen(false);});
window.addEventListener("resize",function(){if(window.innerWidth>900)setOpen(false);});
/* search outside home -> go home donors */
var search=side.querySelector("#topSearch");
if(search&&!document.getElementById("fText")){
 search.addEventListener("keydown",function(e){if(e.key==="Enter"){e.preventDefault();var q=search.value.trim();location.href=prefix+(q?"?q="+encodeURIComponent(q):"")+"#donors";}});
}
/* admin logout keep reachable in sidebar */
var lo=document.getElementById("logoutBtn");
if(lo){lo.style.cssText="margin-top:10px;width:100%";side.querySelector(".ah-links").appendChild(lo);}
/* auth label when site.js absent */
if(window.AH_AUTH&&AH_AUTH.session()){
 var reg=side.querySelector("[data-auth-register]"),log=side.querySelector("[data-auth-login]");
 if(reg)reg.remove(); /* profile already in menu — no duplicate */
 if(log&&!document.querySelector('script[src$="site.js"]')){log.innerHTML='<span class="ic">↩</span>লগআউট করুন';log.setAttribute("href","#");
  log.addEventListener("click",function(ev){ev.preventDefault();AH_AUTH.logout();location.href=prefix||"./";});}
}
/* সহায়ক widget on every page */
if(!document.querySelector('link[href$="assets/assistant.css"]')){
 var acss=document.createElement("link");acss.rel="stylesheet";acss.href=prefix+"assets/assistant.css";document.head.appendChild(acss);}
if(!document.querySelector('script[src$="assets/assistant.js"]')){
 var ajs=document.createElement("script");ajs.src=prefix+"assets/assistant.js";document.body.appendChild(ajs);}
document.querySelectorAll('[data-ah-year]').forEach(function(el){el.textContent=new Date().getFullYear();});
})();
