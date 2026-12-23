/* AH Helper — AH Blood assistant, rule-based smart assistant.
   No AI API / no key: answers from site data + fixed accurate info only.
   Unknown -> says so and points to admin. No medical diagnosis. */
(function(){
"use strict";
var DISTRICTS_BN=["রংপুর","দিনাজপুর","কুড়িগ্রাম","গাইবান্ধা","নীলফামারী","লালমনিরহাট","ঠাকুরগাঁও","পঞ্চগড়"];
var DISTRICTS_EN={rangpur:"রংপুর",rongpur:"রংপুর",dinajpur:"দিনাজপুর",kurigram:"কুড়িগ্রাম",gaibandha:"গাইবান্ধা",gaybandha:"গাইবান্ধা",gaibanda:"গাইবান্ধা",nilphamari:"নীলফামারী",nilfamari:"নীলফামারী",lalmonirhat:"লালমনিরহাট",lalmonirhaat:"লালমনিরহাট",thakurgaon:"ঠাকুরগাঁও",takurgaon:"ঠাকুরগাঁও",panchagarh:"পঞ্চগড়",panchagor:"পঞ্চগড়",ponchogor:"পঞ্চগড়"};
var UPAZILAS_EN={mithapukur:"মিঠাপুকুর",gangachara:"গঙ্গাচড়া",taraganj:"তারাগঞ্জ",badarganj:"বদরগঞ্জ",pirganj:"পীরগঞ্জ",kaunia:"কাউনিয়া",pirgacha:"পীরগাছা",biral:"বিরল",parbatipur:"পার্বতীপুর",fulbari:"ফুলবাড়ী",nageshwari:"নাগেশ্বরী",ulipur:"উলিপুর",palashbari:"পলাশবাড়ী",gobindaganj:"গোবিন্দগঞ্জ",saidpur:"সৈয়দপুর",jaldhaka:"জলঢাকা",domar:"ডোমার",patgram:"পাটগ্রাম",kaliganj:"কালীগঞ্জ",boda:"বোদা",debiganj:"দেবীগঞ্জ",tetulia:"তেঁতুলিয়া",ranisankail:"রানীশংকৈল"};
var UPAZILAS=["মিঠাপুকুর","গঙ্গাচড়া","তারাগঞ্জ","বদরগঞ্জ","পীরগঞ্জ","কাউনিয়া","পীরগাছা","বিরল","পার্বতীপুর","ফুলবাড়ী","নাগেশ্বরী","উলিপুর","পলাশবাড়ী","গোবিন্দগঞ্জ","সৈয়দপুর","জলঢাকা","ডোমার","পাটগ্রাম","কালীগঞ্জ","বোদা","দেবীগঞ্জ","তেঁতুলিয়া","রানীশংকৈল"];
var COMPAT={"O-":["O-"],"O+":["O-","O+"],"A-":["O-","A-"],"A+":["O-","O+","A-","A+"],"B-":["O-","B-"],"B+":["O-","O+","B-","B+"],"AB-":["O-","A-","B-","AB-"],"AB+":["O-","O+","A-","A+","B-","B+","AB-","AB+"]};
var BADGES="🩸 First Drop (১–৪ বার)\n🥉 Bronze Donor (৫–৯)\n🥈 Silver Donor (১০–১৪)\n🥇 Gold Donor (১৫–১৯)\n💎 Platinum Donor (২০–২৪)\n🏆 Diamond Donor (২৫–২৯)\n👑 Elite Lifesaver (৩০–৩৪)\n🌟 Blood Guardian (৩৫–৩৯)\n🔥 Legendary Donor (৪০–৪৪)\n❤️ Humanity Hero (৪৫–৪৯)\n👑 Ultimate Lifesaver (৫০+)\n\nব্যাজ জমতে থাকে — নতুন ব্যাজ পেলে আগেরটা মুছে যায় না। ব্যাজ পেতে অ্যাডমিনের যাচাই (verified) লাগবে।";

function bnNum(s){return String(s).replace(/[০-৯]/g,function(d){return "০১২৩৪৫৬৭৮৯".indexOf(d);});}
function parseGroup(t){
 var s=bnNum(t).toLowerCase();
 var m=s.match(/(?:^|[^a-z])(ab|a|b|o)\s*(\+|-|positive|posetive|posetiv|pozitive|negative|negetive|negativ|pos|neg)(?![a-z])/);
 if(m)return m[1].toUpperCase()+(m[2]==="+"||m[2].indexOf("pos")===0?"+":"-");
 var bnMap=[["এবি","AB"],["ও","O"],["এ","A"],["বি","B"]];
 for(var i=0;i<bnMap.length;i++){
   var re=new RegExp(bnMap[i][0]+"\\s*(পজিটিভ|নেগেটিভ|\\+|-)");
   var mm=s.match(re);
   if(mm)return bnMap[i][1]+(mm[1]==="পজিটিভ"||mm[1]==="+"?"+":"-");
 }
 return "";
}
function parseDistrict(t){
 for(var i=0;i<DISTRICTS_BN.length;i++)if(t.indexOf(DISTRICTS_BN[i])>-1)return DISTRICTS_BN[i];
 var s=t.toLowerCase();
 for(var k in DISTRICTS_EN)if(s.indexOf(k)>-1)return DISTRICTS_EN[k];
 return "";
}
function parseUpazila(t){for(var i=0;i<UPAZILAS.length;i++)if(t.indexOf(UPAZILAS[i])>-1)return UPAZILAS[i];var s=t.toLowerCase();for(var k in UPAZILAS_EN)if(s.indexOf(k)>-1)return UPAZILAS_EN[k];return "";}
function has(t,words){return words.some(function(w){return t.indexOf(w)>-1;});}

function parseAge(low){
 var s=bnNum(low);
 var m=s.match(/(?:বয়স|বয়স|byos|boyos|boyes|bayosh|boyosh|age)\D{0,12}?(\d{1,3})/);
 if(m)return parseInt(m[1],10);
 m=s.match(/(\d{1,3})\s*(?:বছর|bosor|bochor|bochhor|years?|yrs?)\b/);
 if(m)return parseInt(m[1],10);
 return null;
}
function parseWeight(low){
 var s=bnNum(low);
 var m=s.match(/(?:ওজন|ojon|weight)\D{0,12}?(\d{2,3})/);
 if(m)return parseInt(m[1],10);
 m=s.match(/(\d{2,3})\s*(?:কেজি|kg|kilo)\b/);
 if(m)return parseInt(m[1],10);
 return null;
}
/* Pure intent parser (also unit-tested in node).
   Priority: eligibility (age/weight/"dite parbo") BEFORE blood-need,
   so "amr byos 17 rokto dite parbo?" is never read as "rokto lagbe". */
function parse(text){
 var t=String(text||"").trim(), low=bnNum(t).toLowerCase();
 var group=parseGroup(t), district=parseDistrict(t), upazila=parseUpazila(t);
 var age=parseAge(low), weight=parseWeight(low);
 var intent="unknown";
 var bloodWord=has(low,["রক্ত","rokto","roktho","raktto","blood","dan kor","দান কর"]);
 var canGive=has(low,["দিতে পার","dite par","deta par","dite parbo","parbo","parbu","parbe","parben","parbi","pari ki","parbo ki","parbona","parbo na","donate korte par","dan korte par","দান করতে পার"]);
 var wantGive=has(low,["দিতে চাই","dite chai","deta chai","donate korte chai","dan korte chai","দান করতে চাই","donor hobo","donor hote chai","দাতা হব","দাতা হতে"]);
 var eligWord=has(low,["যোগ্যতা","joggota","joggo","eligible","eligibility","বয়স","বয়স","byos","boyos","boyes","bayosh","boyosh","ওজন","ojon","weight","কতদিন পর","কত দিন পর","koto din por","koydin por","koto mas por","কত মাস পর","আবার দিতে","abar dite","abar rokto","gap","interval","শেষ রক্ত","shesh rokto","last rokto","last donation","কবে আবার","kobe abar"]);
 if(has(low,["ব্যাজ","badge","bej","সম্মাননা","sommanona","sammanona","achievement"]))intent="badge";
 else if(age!==null||weight!==null||eligWord||(bloodWord&&canGive)||canGive&&has(low,["rokto","blood","রক্ত"]))intent="eligibility";
 else if(has(low,["কোন গ্রুপ","kon group","কাকে দিতে","kake dite","কার কাছ থেকে","kar theke","kar kach theke","মিলে যায়","mile jay","compat","universal","সর্বজনীন","sobai ke dite","sobaike dite","sobar theke","সবাইকে দিতে"]))intent="compat";
 else if(has(low,["প্লাটিলেট","platelet","pletlet","platilet","platelate"]))intent="platelet";
 else if(has(low,["পোস্টার","poster"]))intent="poster";
 else if(has(low,["সমন্বয়ক","somonnoyok","coordinator","স্বেচ্ছাসেবী","swechasebi","volunteer","স্বেচ্ছাসেবক"]))intent="coordinator";
 else if(has(low,["লগইন","login","log in","প্রোফাইল","profile","পাসওয়ার্ড","password","passward","ভুলে গেছি","vule gesi","bhule gechi","vule gechi"]))intent="account";
 else if(wantGive||has(low,["রেজিস্ট্রেশন","register","registration","rejistration","যুক্ত হ","jukto ho","jogdan","সাইন আপ","signup","sign up","নিবন্ধন","nibondhon","account khul","অ্যাকাউন্ট খুল"]))intent="register";
 else if(has(low,["অনুরোধ","onurodh","জরুরি","joruri","emergency","request","রোগীর জন্য","rogir jonno","হাসপাতালে লাগবে","hospital e lagbe","hospitale lagbe"]))intent="request";
 else if(has(low,["টাকা","taka","দাম","dam","খরচ","khoroch","khoroc","ফি ","fee","চার্জ","charge","price","cost","বিকাশ","bkash","free naki","ফ্রি নাকি"]))intent="cost";
 else if(has(low,["নিরাপদ","nirapod","ক্ষতি","khoti","side effect","ঝুঁকি","jhuki","durbol","দুর্বল","matha ghor","মাথা ঘোর"]))intent="safety";
 else if(has(low,["কত ব্যাগ","koy bag","koto bag","কতটুকু","koto tuku","kototuku","পরিমাণ","poriman","koto ml"]))intent="amount";
 else if(has(low,["otp","ওটিপি","code ase","code ashe","কোড আসে"]))intent="verify";
 else if(group||district||upazila||has(low,["রক্ত লাগবে","rokto lagbe","blood lagbe","রক্ত দরকার","rokto dorkar","blood dorkar","দাতা খুঁজ","data khuj","donor khuj","রক্তদাতা","roktodata","donor","খুঁজে দাও","khuje dao","khuje din","খুঁজুন","khujun","lagbe","লাগবে","chai","চাই"]))intent="donors";
 else if(has(low,["টাকা","taka","দাম","dam","খরচ","khoroch","khoroc","ফি","fee","চার্জ","charge","price","cost","বিকাশ","bkash","free naki","ফ্রি নাকি","taka lagbe naki"]))intent="cost";
 else if(has(low,["নিরাপদ","nirapod","ক্ষতি","khoti","side effect","safe","ঝুঁকি","jhuki","durbol","দুর্বল","matha ghor","মাথা ঘোর","osustho","অসুস্থ","jor ache","জ্বর"]))intent="safety";
 else if(has(low,["কত ব্যাগ","koy bag","koto bag","কতটুকু","koto tuku","kototuku","পরিমাণ","poriman","ml","মিলি"]))intent="amount";
 else if(has(low,["খাবার","khabar","খেয়ে","kheye","খেতে","khete","ki khabo","কী খাব","পানি","pani","প্রস্তুতি","prostuti","khali pete","খালি পেটে","আগে কী","age ki"]))intent="prepare";
 else if(has(low,["মহিলা","mohila","মেয়ে","meye","নারী","nari","female","গর্ভবতী","gorvoboti","pregnan","পিরিয়ড","period","মাসিক","masik"]))intent="female";
 else if(has(low,["otp","ওটিপি","কোড আসে","code ase","code ashe","ভেরিফাই","verify","যাচাই","jachai","verified"]))intent="verify";
 else if(has(low,["কীভাবে কাজ","কিভাবে কাজ","kivabe kaj","কী এই","কি এই","ki ei","ওয়েবসাইট","website","সাইট","site","ah blood","আলহেরা","al hera","সম্পর্কে","somporke","about","hemomate","মানবিক বন্ধু"]))intent="about";
 else if(has(low,["যোগাযোগ","jogajog","contact","অ্যাডমিন","admin","ফোন নম্বর","phone number","নম্বর দাও","number dao","number din"]))intent="contact";
 else if(has(low,["ধন্যবাদ","dhonnobad","dhonnobad","thanks","thank"]))intent="thanks";
 else if(has(low,["হাই","হ্যালো","hello","hi","আসসালামু","assalamu","সালাম","salam"]))intent="hello";
 return {intent:intent,group:group,district:district,upazila:upazila,age:age,weight:weight,text:t};
}
if(typeof module!=="undefined"&&module.exports){module.exports={parse:parse,parseGroup:parseGroup,parseDistrict:parseDistrict,parseAge:parseAge,parseWeight:parseWeight};return;}

/* ---------- browser widget ---------- */
var prefix=document.body.getAttribute("data-prefix");
if(prefix==null){prefix=/\/(profile|login|register|admin|activities|guidelines|coordinators|poster|privacy|terms)\//.test(location.pathname)?"../":"";}
var onHome=!!document.getElementById("donors");

var fab=document.createElement("button");
fab.className="ah-asst-fab";fab.type="button";fab.setAttribute("aria-label","AH Helper খুলুন");
fab.innerHTML='<span class="dot"></span>💬 AH Helper';
var panel=document.createElement("section");
panel.className="ah-asst-panel";panel.setAttribute("aria-label","AH Helper — AH Blood সহায়ক");
panel.innerHTML=
 '<div class="ah-asst-head"><span class="ava">🩸</span><span><b>AH Helper</b><small>রক্তের প্রয়োজনে আপনার মানবিক বন্ধু</small></span>'+
 '<button type="button" data-close aria-label="বন্ধ করুন">✕</button></div>'+
 '<div class="ah-asst-msgs" data-msgs></div>'+
 '<div class="ah-asst-quick">'+
 ["রক্ত লাগবে","O+ রক্তদাতা রংপুর","রেজিস্ট্রেশন করব","ব্যাজ কীভাবে পাব","রক্ত দিতে পারব কি"].map(function(q){return '<button type="button" data-q="'+q+'">'+q+'</button>';}).join("")+
 '</div>'+
 '<form class="ah-asst-form"><input data-in type="text" placeholder="লিখুন: O+ রক্ত লাগবে রংপুরে" aria-label="প্রশ্ন লিখুন" autocomplete="off"><button type="submit">পাঠান</button></form>';
document.body.appendChild(fab);document.body.appendChild(panel);
var msgs=panel.querySelector("[data-msgs]"), input=panel.querySelector("[data-in]");

function addMsg(text,who){
 var d=document.createElement("div");d.className="ah-asst-msg "+(who||"bot");d.textContent=text;
 msgs.appendChild(d);msgs.scrollTop=msgs.scrollHeight;return d;
}
function addActions(list){
 if(!list||!list.length)return;
 var wrap=document.createElement("div");wrap.className="ah-asst-acts";
 list.forEach(function(a){
  var b=document.createElement("button");b.type="button";b.textContent=a.label;
  b.addEventListener("click",function(){a.run();});wrap.appendChild(b);
 });
 msgs.appendChild(wrap);msgs.scrollTop=msgs.scrollHeight;
}
function go(path){location.href=prefix+path;}
function scrollToId(id){var el=document.getElementById(id);if(el){el.scrollIntoView({behavior:"smooth",block:"start"});return true;}return false;}

/* count ready donors from site data when available (home/activities pages) */
function donorCount(group,district){
 try{
  if(typeof state==="undefined"||!state.donors)return null;
  var n=state.donors.filter(function(d){
   if(group&&d.group!==group)return false;
   if(district&&d.district!==district)return false;
   return typeof eligibility==="function"?eligibility(d).ready:true;
  }).length;
  return {n:n,demo:(typeof DEMO_MODE!=="undefined"&&DEMO_MODE)};
 }catch(e){return null;}
}
function bn(n){return String(n).replace(/\d/g,function(d){return "০১২৩৪৫৬৭৮৯"[d];});}

function applyDonorFilter(p){
 if(!onHome){
  try{sessionStorage.setItem("ahAsstFilter",JSON.stringify(p));}catch(e){}
  go("#donors");return;
 }
 if(p.group){
  var chip=document.querySelector('#groupChips [data-g="'+p.group+'"]');
  if(chip)chip.click();
 }
 var fd=document.getElementById("fDistrict");
 if(fd&&p.district){fd.value=p.district;fd.dispatchEvent(new Event("change",{bubbles:true}));}
 var fu=document.getElementById("fUpazila");
 if(fu&&p.upazila){fu.value=p.upazila;fu.dispatchEvent(new Event("change",{bubbles:true}));}
 var ready=document.getElementById("tReady");
 if(ready&&ready.getAttribute("aria-pressed")!=="true")ready.click();
 scrollToId("donors");
}
function openRequest(p){
 if(!onHome){try{sessionStorage.setItem("ahAsstRequest",JSON.stringify(p));}catch(e){}go("#emergency");return;}
 var form=document.getElementById("emergency");
 if(form){
  if(p.group){var g=form.querySelector('[name="group"]');if(g)g.value=p.group;}
  if(p.district){var d=form.querySelector('[name="district"]');if(d)d.value=p.district;}
 }
 scrollToId("emergency");
}

function answer(p){
 var g=p.group,d=p.district;
 switch(p.intent){
  case "hello":
   addMsg("আসসালামু আলাইকুম! আমি AH Helper — AH Blood Connect-এর মানবিক বন্ধু।\nরক্ত লাগলে গ্রুপ আর জেলা লিখুন — যেমন: “O+ রক্ত লাগবে রংপুরে”। রক্তদাতা হিসেবে যুক্ত হতে চাইলে লিখুন “রেজিস্ট্রেশন”।");
   break;
  case "thanks":addMsg("আপনাকেও ধন্যবাদ। রক্তের প্রয়োজনে পাশে আছি আমরা। 🩸");break;
  case "donors":{
   if(!g&&!d&&!p.upazila){
    addMsg("কোন গ্রুপের রক্ত লাগবে, আর কোন জেলায়? যেমন লিখুন: “B+ রক্ত লাগবে দিনাজপুরে”।\nচাইলে এখনই সব রক্তদাতা দেখতে পারেন:");
    addActions([{label:"👥 রক্তদাতা দেখুন",run:function(){applyDonorFilter(p);}},
                {label:"🩸 জরুরি অনুরোধ করুন",run:function(){openRequest(p);}}]);
    break;
   }
   var c=donorCount(g,d);
   var where=(g?g+" গ্রুপের ":"")+(d?d+" জেলায় ":"")+(p.upazila?p.upazila+" উপজেলায় ":"");
   if(c){
    addMsg(where+"এখন রক্ত দিতে প্রস্তুত আছেন "+bn(c.n)+" জন।"+(c.demo?"\n(এটি ডেমো তথ্য — সাইট এখনো চালু হওয়ার আগের পর্যায়ে আছে।)":"")+"\nনিচে তালিকা সাজিয়ে দিলাম। মেয়ে রক্তদাতার নম্বর সরাসরি দেখা যায় না, সমন্বয়কের মাধ্যমে যোগাযোগ করতে হয়।");
   }else{
    addMsg(where+"রক্তদাতার তালিকা খুলে দিচ্ছি।");
   }
   applyDonorFilter(p);
   addActions([{label:"🩸 পাওয়া না গেলে জরুরি অনুরোধ করুন",run:function(){openRequest(p);}}]);
   break;}
  case "request":
   addMsg("জরুরি রক্তের অনুরোধ করতে রেজিস্ট্রেশন লাগে না। ফর্মে গ্রুপ, কয় ব্যাগ, হাসপাতাল আর মোবাইল নম্বর দিন — অনুরোধ ৪৮ ঘণ্টা সক্রিয় থাকে। রক্ত পেয়ে গেলে নম্বর দিয়ে অনুরোধ বন্ধ করে দেবেন।\n⚠ রক্তের জন্য কেউ টাকা চাইলে দেবেন না — এটি প্রতারণা হতে পারে।");
   openRequest(p);break;
  case "register":
   addMsg("রক্তদাতা হিসেবে যুক্ত হতে রেজিস্ট্রেশন করুন। শেষ ধাপে মোবাইলে OTP কোড যাবে, সেটা দিলেই অ্যাকাউন্ট তৈরি হবে। এরপর অ্যাডমিন যাচাই করলে verified ব্যাজ পাবেন।");
   addActions([{label:"✚ রেজিস্ট্রেশন করুন",run:function(){go("register/");}}]);break;
  case "account":
   addMsg("লগইন হয় মোবাইল নম্বর আর পাসওয়ার্ড দিয়ে — যেকোনো ফোন/ব্রাউজার থেকে। পাসওয়ার্ড ভুলে গেলে লগইন পেজে “পাসওয়ার্ড ভুলে গেছেন?” থেকে OTP দিয়ে নতুন পাসওয়ার্ড বসাতে পারবেন।");
   addActions([{label:"↪ লগইন করুন",run:function(){go("login/");}},
               {label:"👤 আমার প্রোফাইল",run:function(){go("profile/");}}]);break;
  case "badge":
   addMsg("রক্তদানের সংখ্যা অনুযায়ী ব্যাজ পাওয়া যায়:\n\n"+BADGES);
   addActions([{label:"🏆 সম্মাননা পেজ দেখুন",run:function(){go("activities/");}}]);break;
  case "eligibility":{
   var head="";
   if(p.age!==null&&p.age<18)head="না, এখন রক্ত দিতে পারবেন না। আপনার বয়স "+bn(p.age)+" বছর — রক্ত দিতে কমপক্ষে ১৮ বছর হতে হবে। ১৮ বছর হলে তখন দিতে পারবেন, ইনশাআল্লাহ।\n\n";
   else if(p.age!==null&&p.age>60)head="সাধারণত না। আপনার বয়স "+bn(p.age)+" বছর — রক্তদানের সাধারণ বয়সসীমা ১৮–৬০ বছর। বিশেষ ক্ষেত্রে ডাক্তার/ব্লাড ব্যাংক সিদ্ধান্ত নেবে।\n\n";
   else if(p.age!==null)head="বয়সের দিক থেকে পারবেন — আপনার বয়স "+bn(p.age)+" বছর, সীমা ১৮–৬০ বছর। তবে ওজন আর সুস্থতাও ঠিক থাকতে হবে।\n\n";
   if(p.weight!==null&&p.weight<45)head+="ওজনের দিক থেকে এখন পারবেন না — আপনার ওজন "+bn(p.weight)+" কেজি, কমপক্ষে ৪৫–৫০ কেজি লাগে।\n\n";
   else if(p.weight!==null)head+="ওজন ঠিক আছে ("+bn(p.weight)+" কেজি)।\n\n";
   addMsg(head+"সাধারণভাবে রক্ত দিতে পারবেন যদি:\n• বয়স ১৮–৬০ বছর\n• ওজন কমপক্ষে ৪৫–৫০ কেজি\n• ছেলেরা শেষ রক্তদানের ৯০ দিন পর, মেয়েরা ১২০ দিন পর আবার দিতে পারেন\n• সুস্থ থাকেন, জ্বর/অসুখ না থাকে\n\nএটি সাধারণ তথ্য — আপনার শরীরের অবস্থা অনুযায়ী চূড়ান্ত সিদ্ধান্ত ডাক্তার/ব্লাড ব্যাংক নেবে। আমি রোগ নির্ণয় করতে পারি না।");
   addActions([{label:"📖 নির্দেশনা পড়ুন",run:function(){go("guidelines/");}},
               {label:"✚ রক্তদাতা হিসেবে যুক্ত হোন",run:function(){go("register/");}}]);break;}
  case "compat":{
   if(g){
    addMsg(g+" রোগীকে রক্ত দিতে পারবেন এই গ্রুপের দাতারা: "+COMPAT[g].join(", ")+"।\nO- সবাইকে দিতে পারেন (সর্বজনীন দাতা), AB+ সবার কাছ থেকে নিতে পারেন। তবে হাসপাতালে ক্রসম্যাচ পরীক্ষা ছাড়া রক্ত দেওয়া হয় না।");
    addActions([{label:"👥 "+g+" দাতা খুঁজুন",run:function(){applyDonorFilter(p);}}]);
   }else{
    addMsg("O- গ্রুপ সবাইকে রক্ত দিতে পারেন, AB+ গ্রুপ সবার কাছ থেকে নিতে পারেন। আপনার গ্রুপটা লিখুন — যেমন “A+ কাকে দিতে পারবে” — তাহলে ঠিক তালিকাটা বলছি। হাসপাতালে ক্রসম্যাচ পরীক্ষা সবসময় লাগে।");
   }
   break;}
  case "platelet":
   addMsg("প্লাটিলেট রক্তের একটি অংশ — ডেঙ্গু বা ক্যান্সারের রোগীদের প্রায়ই লাগে। দাতা খোঁজার সময় “প্লাটিলেট” ফিল্টার চালু করলে প্লাটিলেট দিতে আগ্রহী দাতারা দেখা যাবে।");
   addActions([{label:"👥 রক্তদাতা খুঁজুন",run:function(){applyDonorFilter(p);}}]);break;
  case "poster":
   addMsg("রক্ত দিয়েছেন? নাম, গ্রুপ, তারিখ আর ছবি দিয়ে সুন্দর পোস্টার বানাতে পারবেন, ফেসবুকে শেয়ারও করা যাবে।");
   addActions([{label:"🎨 পোস্টার বানান",run:function(){go("poster/");}}]);break;
  case "coordinator":
   addMsg("প্রতিটি জেলায় সমন্বয়ক থাকবেন — মেয়ে রক্তদাতার সাথে যোগাযোগ সমন্বয়কের মাধ্যমে হয়। সমন্বয়ক/স্বেচ্ছাসেবী হতে চাইলে ওই পেজ থেকে আবেদন করুন।");
   addActions([{label:"🤝 সমন্বয়ক পেজ",run:function(){go("coordinators/");}}]);break;
  case "about":
   addMsg("AH Blood Connect Rangpur হলো আলহেরা অ্যাসোসিয়েশনের রক্তদাতা নেটওয়ার্ক — রংপুর বিভাগের ৮ জেলায়। এখানে রক্তদাতা খোঁজা যায়, জরুরি রক্তের অনুরোধ করা যায় (রেজিস্ট্রেশন ছাড়াই), আর রক্তদাতা হিসেবে যুক্ত হওয়া যায়।");
   addActions([{label:"👥 রক্তদাতা খুঁজুন",run:function(){applyDonorFilter(p);}},
               {label:"✚ যুক্ত হোন",run:function(){go("register/");}}]);break;
  case "cost":
   addMsg("রক্তদান সম্পূর্ণ ফ্রি — রক্তের জন্য টাকা নেওয়া হয় না। কেউ রক্তের বদলে টাকা চাইলে সেটা প্রতারণা, টাকা দেবেন না। হাসপাতালের নিজস্ব পরীক্ষা/ব্যাগের খরচ থাকতে পারে, সেটা হাসপাতাল ঠিক করে।");break;
  case "safety":
   addMsg("সুস্থ মানুষের জন্য রক্তদান সাধারণত নিরাপদ। দেওয়ার পর কিছুক্ষণ বিশ্রাম নিন, পানি খান। মাথা ঘোরা/দুর্বল লাগলে বসে পড়ুন আর দায়িত্বে থাকা ব্যক্তিকে জানান।\nআপনার কোনো অসুখ থাকলে রক্ত দেওয়ার আগে ডাক্তারের পরামর্শ নিন — আমি রোগ নির্ণয় করতে পারি না।");break;
  case "amount":
   addMsg("একবারে সাধারণত প্রায় ৪৫০ মিলিলিটার (এক ব্যাগ) রক্ত নেওয়া হয়। শরীর কয়েক সপ্তাহে তা পূরণ করে ফেলে।");break;
  case "prepare":
   addMsg("রক্ত দেওয়ার আগে:\n• হালকা খাবার খেয়ে আসুন, খালি পেটে নয়\n• পর্যাপ্ত পানি পান করুন\n• আগের রাতে ভালো ঘুম দিন\n• পরিচয়পত্র সঙ্গে রাখুন\nদেওয়ার পর কিছুক্ষণ বিশ্রাম নিন, ভারী কাজ এড়িয়ে চলুন।");break;
  case "female":
   addMsg("মেয়েরা রক্ত দিতে পারেন — সাধারণত ১২০ দিন পরপর। গর্ভাবস্থায় ও সন্তান জন্মের পর নির্দিষ্ট সময় রক্ত দেওয়া যায় না। মাসিক চলাকালীন দেওয়া যাবে কিনা তা শরীরের অবস্থার উপর নির্ভর করে — ডাক্তার/ব্লাড ব্যাংকের পরামর্শ নিন।\nএই সাইটে মেয়ে দাতার নম্বর সরাসরি দেখানো হয় না, সমন্বয়কের মাধ্যমে যোগাযোগ হয়।");break;
  case "verify":
   addMsg("রেজিস্ট্রেশনের শেষ ধাপে মোবাইলে OTP কোড পাঠানো হয়, কোড দিলেই অ্যাকাউন্ট তৈরি হয়। এরপর অ্যাডমিন তথ্য যাচাই করলে verified ব্যাজ পাবেন — ব্যাজ শুধু যাচাইয়ের পরই মেলে।\nOTP না এলে কিছুক্ষণ অপেক্ষা করে আবার পাঠান; বারবার চেষ্টা করলে সাময়িক সীমা (ঘণ্টায় ৩ বার) লাগতে পারে।");break;
  case "contact":
   addMsg("সরাসরি যোগাযোগের জন্য সাইটের নিচে (ফুটারে) তথ্য দেওয়া আছে। জরুরি রক্ত লাগলে অনুরোধ ফর্ম পূরণ করুন — সেটাই সবচেয়ে দ্রুত পথ।");
   addActions([{label:"🩸 জরুরি অনুরোধ করুন",run:function(){openRequest(p);}}]);break;
  default:
   addMsg("দুঃখিত, এটা আমি জানি না। আমি সাইটের তথ্য দিয়ে সাহায্য করতে পারি — রক্তদাতা খোঁজা, জরুরি অনুরোধ, রেজিস্ট্রেশন, ব্যাজ আর রক্তদানের সাধারণ নিয়ম।\nঅন্য বিষয়ে অ্যাডমিনের সাথে যোগাযোগ করুন (সাইটের ফুটারে তথ্য আছে)। রক্ত লাগলে গ্রুপ আর জেলা লিখুন, যেমন: “O+ রক্ত লাগবে রংপুরে”।");
 }
}

var greeted=false;
function openPanel(){
 panel.classList.add("open");
 if(!greeted){greeted=true;
  addMsg("আসসালামু আলাইকুম! আমি AH Helper, আপনার মানবিক বন্ধু। রক্ত লাগলে গ্রুপ আর জেলা লিখুন — যেমন “O+ রক্ত লাগবে রংপুরে”।");
 }
 setTimeout(function(){input.focus();},60);
}
fab.addEventListener("click",function(){
 if(panel.classList.contains("open"))panel.classList.remove("open");else openPanel();
});
panel.querySelector("[data-close]").addEventListener("click",function(){panel.classList.remove("open");});
document.addEventListener("keydown",function(e){if(e.key==="Escape")panel.classList.remove("open");});
panel.querySelectorAll("[data-q]").forEach(function(b){
 b.addEventListener("click",function(){ask(b.getAttribute("data-q"));});
});
function ask(text){
 addMsg(text,"me");
 setTimeout(function(){answer(parse(text));},250);
}
panel.querySelector("form").addEventListener("submit",function(e){
 e.preventDefault();
 var v=input.value.trim();if(!v)return;
 input.value="";ask(v);
});
window.AH_ASSISTANT={open:openPanel,ask:ask,parse:parse};

/* pending action from another page */
try{
 var pf=sessionStorage.getItem("ahAsstFilter");
 if(pf&&onHome){sessionStorage.removeItem("ahAsstFilter");applyDonorFilter(JSON.parse(pf));}
 var pr=sessionStorage.getItem("ahAsstRequest");
 if(pr&&onHome){sessionStorage.removeItem("ahAsstRequest");openRequest(JSON.parse(pr));}
}catch(e){}
})();
