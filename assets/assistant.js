/* AH Helper — AH Blood assistant, rule-based smart assistant.
   No AI API / no key: answers from site data + fixed accurate info only.
   Unknown -> says so and points to admin. No medical diagnosis. */
(function(){
"use strict";
var DISTRICTS_BN=["রংপুর","দিনাজপুর","কুড়িগ্রাম","গাইবান্ধা","নীলফামারী","লালমনিরহাট","ঠাকুরগাঁও","পঞ্চগড়"];
var DISTRICTS_EN={rangpur:"রংপুর",rongpur:"রংপুর",dinajpur:"দিনাজপুর",kurigram:"কুড়িগ্রাম",gaibandha:"গাইবান্ধা",gaybandha:"গাইবান্ধা",gaibanda:"গাইবান্ধা",nilphamari:"নীলফামারী",nilfamari:"নীলফামারী",lalmonirhat:"লালমনিরহাট",lalmonirhaat:"লালমনিরহাট",thakurgaon:"ঠাকুরগাঁও",takurgaon:"ঠাকুরগাঁও",panchagarh:"পঞ্চগড়",panchagor:"পঞ্চগড়",ponchogor:"পঞ্চগড়",rngpur:"রংপুর",rngpr:"রংপুর",dnjpur:"দিনাজপুর",dnjpr:"দিনাজপুর",krgrm:"কুড়িগ্রাম",kurigrm:"কুড়িগ্রাম",gibndha:"গাইবান্ধা",gbndha:"গাইবান্ধা",nilphmri:"নীলফামারী",nlphmri:"নীলফামারী",llmnirht:"লালমনিরহাট",lmnirhat:"লালমনিরহাট",thkrgn:"ঠাকুরগাঁও",thakurgao:"ঠাকুরগাঁও",pnchgrh:"পঞ্চগড়",panchagr:"পঞ্চগড়"};
var UPAZILAS_EN={mithapukur:"মিঠাপুকুর",gangachara:"গঙ্গাচড়া",taraganj:"তারাগঞ্জ",badarganj:"বদরগঞ্জ",pirganj:"পীরগঞ্জ",kaunia:"কাউনিয়া",pirgacha:"পীরগাছা",biral:"বিরল",parbatipur:"পার্বতীপুর",fulbari:"ফুলবাড়ী",nageshwari:"নাগেশ্বরী",ulipur:"উলিপুর",palashbari:"পলাশবাড়ী",gobindaganj:"গোবিন্দগঞ্জ",saidpur:"সৈয়দপুর",jaldhaka:"জলঢাকা",domar:"ডোমার",patgram:"পাটগ্রাম",kaliganj:"কালীগঞ্জ",boda:"বোদা",debiganj:"দেবীগঞ্জ",tetulia:"তেঁতুলিয়া",ranisankail:"রানীশংকৈল",mithapukr:"মিঠাপুকুর",mthpkr:"মিঠাপুকুর",gngachara:"গঙ্গাচড়া",taragnj:"তারাগঞ্জ",badargnj:"বদরগঞ্জ",pirgnj:"পীরগঞ্জ",kauniya:"কাউনিয়া",pirgcha:"পীরগাছা",parbtipur:"পার্বতীপুর",fulbri:"ফুলবাড়ী",nageswari:"নাগেশ্বরী",ulipor:"উলিপুর",palasbari:"পলাশবাড়ী",gobindagnj:"গোবিন্দগঞ্জ",saidpor:"সৈয়দপুর",jaldhka:"জলঢাকা",patgrm:"পাটগ্রাম",kalignj:"কালীগঞ্জ",debignj:"দেবীগঞ্জ",tetuliya:"তেঁতুলিয়া",ranisankil:"রানীশংকৈল"};
var DISTRICT_UPAZILAS={
 "রংপুর":["রংপুর সদর","গঙ্গাচড়া","তারাগঞ্জ","বদরগঞ্জ","মিঠাপুকুর","পীরগঞ্জ","কাউনিয়া","পীরগাছা"],
 "দিনাজপুর":["দিনাজপুর সদর","বিরল","বোচাগঞ্জ","কাহারোল","বীরগঞ্জ","খানসামা","চিরিরবন্দর","পার্বতীপুর","ফুলবাড়ী","হাকিমপুর","নবাবগঞ্জ","বিরামপুর","ঘোড়াঘাট"],
 "কুড়িগ্রাম":["কুড়িগ্রাম সদর","নাগেশ্বরী","ভূরুঙ্গামারী","ফুলবাড়ী","রাজারহাট","উলিপুর","চিলমারী","রৌমারী","চর রাজিবপুর"],
 "গাইবান্ধা":["গাইবান্ধা সদর","সাদুল্লাপুর","পলাশবাড়ী","গোবিন্দগঞ্জ","ফুলছড়ি","সাঘাটা","সুন্দরগঞ্জ"],
 "নীলফামারী":["নীলফামারী সদর","সৈয়দপুর","জলঢাকা","কিশোরগঞ্জ","ডোমার","ডিমলা"],
 "লালমনিরহাট":["লালমনিরহাট সদর","আদিতমারী","কালীগঞ্জ","হাতীবান্ধা","পাটগ্রাম"],
 "ঠাকুরগাঁও":["ঠাকুরগাঁও সদর","পীরগঞ্জ","রানীশংকৈল","হরিপুর","বালিয়াডাঙ্গী"],
 "পঞ্চগড়":["পঞ্চগড় সদর","বোদা","আটোয়ারী","দেবীগঞ্জ","তেঁতুলিয়া"]};
var UPAZILAS=["মিঠাপুকুর","গঙ্গাচড়া","তারাগঞ্জ","বদরগঞ্জ","পীরগঞ্জ","কাউনিয়া","পীরগাছা","বিরল","পার্বতীপুর","ফুলবাড়ী","নাগেশ্বরী","উলিপুর","পলাশবাড়ী","গোবিন্দগঞ্জ","সৈয়দপুর","জলঢাকা","ডোমার","পাটগ্রাম","কালীগঞ্জ","বোদা","দেবীগঞ্জ","তেঁতুলিয়া","রানীশংকৈল"];
var COMPAT={"O-":["O-"],"O+":["O-","O+"],"A-":["O-","A-"],"A+":["O-","O+","A-","A+"],"B-":["O-","B-"],"B+":["O-","O+","B-","B+"],"AB-":["O-","A-","B-","AB-"],"AB+":["O-","O+","A-","A+","B-","B+","AB-","AB+"]};
var BADGES="🩸 First Drop (১–৪ বার)\n🥉 Bronze Donor (৫–৯)\n🥈 Silver Donor (১০–১৪)\n🥇 Gold Donor (১৫–১৯)\n💎 Platinum Donor (২০–২৪)\n🏆 Diamond Donor (২৫–২৯)\n👑 Elite Lifesaver (৩০–৩৪)\n🌟 Blood Guardian (৩৫–৩৯)\n🔥 Legendary Donor (৪০–৪৪)\n❤️ Humanity Hero (৪৫–৪৯)\n👑 Ultimate Lifesaver (৫০+)\n\nব্যাজ জমতে থাকে — নতুন ব্যাজ পেলে আগেরটা মুছে যায় না। ব্যাজ পেতে অ্যাডমিনের যাচাই (verified) লাগবে।";

function bnNum(s){return String(s).replace(/[০-৯]/g,function(d){return "০১২৩৪৫৬৭৮৯".indexOf(d);});}
function parseGroup(t){
 var s=bnNum(t).toLowerCase();
 var m=s.match(/(?:^|[^a-z0])(ab|a|b|o|0)\s*(\+|-|positive|posetive|posetiv|pozitive|positiv|pstv|psitiv|postive|negative|negetive|negativ|negetiv|ngtv|negitive|pos|neg)(?![a-z])/);
 if(m)return (m[1]==="0"?"O":m[1].toUpperCase())+((m[2]==="+"||/^(pos|pstv|psitiv)/.test(m[2]))?"+":"-");
 var bnMap=[["এবি","AB"],["ও","O"],["এ","A"],["বি","B"]];
 for(var i=0;i<bnMap.length;i++){
   var re=new RegExp(bnMap[i][0]+"\\s*(পজিটিভ|পজিটিপ|পজিটিব|নেগেটিভ|নেগেটিপ|নেগেটিব|\\+|-)");
   var mm=s.match(re);
   if(mm)return bnMap[i][1]+(mm[1].indexOf("পজি")===0||mm[1]==="+"?"+":"-");
 }
 return "";
}
function parseDistrict(t){
 for(var i=0;i<DISTRICTS_BN.length;i++)if(t.indexOf(DISTRICTS_BN[i])>-1)return DISTRICTS_BN[i];
 var s=t.toLowerCase();
 for(var k in DISTRICTS_EN)if(s.indexOf(k)>-1)return DISTRICTS_EN[k];
 var toks=wordTokens(t);
 for(var j=0;j<toks.length;j++){
  if(DISTRICTS_EN[toks[j]])return DISTRICTS_EN[toks[j]];
  var skd=skeleton(toks[j]),dhits={};
  for(var kk in DISTRICTS_EN)if(skeleton(kk)===skd&&kk[0]===toks[j][0])dhits[DISTRICTS_EN[kk]]=1;
  var dk=Object.keys(dhits);if(dk.length===1&&skd.length>=3)return dk[0];
  for(var k2 in DISTRICTS_EN)if(fuzzyTokenMatch(toks[j],k2))return DISTRICTS_EN[k2];
  for(var b=0;b<DISTRICTS_BN.length;b++)if(fuzzyTokenMatch(toks[j],DISTRICTS_BN[b]))return DISTRICTS_BN[b];
 }
 return "";
}
function allUpazilas(){var out=[];DISTRICTS_BN.forEach(function(d){DISTRICT_UPAZILAS[d].forEach(function(u){if(out.indexOf(u)<0)out.push(u);});});return out;}
function parseUpazila(t){
 var all=allUpazilas().sort(function(a,b){return b.length-a.length;});
 for(var i=0;i<all.length;i++)if(t.indexOf(all[i])>-1)return all[i];
 var s=t.toLowerCase();
 for(var k in UPAZILAS_EN)if(s.indexOf(k)>-1)return UPAZILAS_EN[k];
 var utoks=wordTokens(t);
 for(var uj=0;uj<utoks.length;uj++){
  var sku=skeleton(utoks[uj]),uhits={};
  for(var uk in UPAZILAS_EN)if(skeleton(uk)===sku&&uk[0]===utoks[uj][0])uhits[UPAZILAS_EN[uk]]=1;
  var ukk=Object.keys(uhits);if(ukk.length===1&&sku.length>=3)return ukk[0];
  for(var uk2 in UPAZILAS_EN)if(fuzzyTokenMatch(utoks[uj],uk2))return UPAZILAS_EN[uk2];
 }
 var sadar={rangpur:"রংপুর সদর",dinajpur:"দিনাজপুর সদর",kurigram:"কুড়িগ্রাম সদর",gaibandha:"গাইবান্ধা সদর",nilphamari:"নীলফামারী সদর",lalmonirhat:"লালমনিরহাট সদর",thakurgaon:"ঠাকুরগাঁও সদর",panchagarh:"পঞ্চগড় সদর"};
 if(/sadar|sodor|সদর/.test(s))for(var d in sadar)if(s.indexOf(d)>-1)return sadar[d];
 return "";}
function upazilaInDistrict(upazila,district){
 if(!upazila||!district)return true;
 return (DISTRICT_UPAZILAS[district]||[]).indexOf(upazila)>-1;}
function has(t,words){return words.some(function(w){return t.indexOf(w)>-1;});}
/* ---- typo tolerance: variant map + bounded edit distance ----
   Short words (aj/kal/din/bag) are exact-token only, so "ajob"/"kalo"/
   "bagane" never match. Longer key words allow 1 edit (2 for very long),
   same first letter required for Latin, to avoid false positives. */
function editDist(a,b){
 var m=a.length,n=b.length;if(Math.abs(m-n)>2)return 99;
 var prev=[],cur=[],i,j;
 for(j=0;j<=n;j++)prev[j]=j;
 for(i=1;i<=m;i++){cur[0]=i;
  for(j=1;j<=n;j++){var cost=a[i-1]===b[j-1]?0:1;
   cur[j]=Math.min(prev[j]+1,cur[j-1]+1,prev[j-1]+cost);
   if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])cur[j]=Math.min(cur[j],prev[j-2]+1);}
  var tmp=prev;prev=cur;cur=tmp;}
 return prev[n];
}
function wordTokens(t){return bnNum(String(t||"")).toLowerCase().match(/[a-z\u0980-\u09FF]+/g)||[];}
function fuzzyTokenMatch(tok,word){
 if(tok===word)return true;
 if(word.length<5)return false;
 var latin=/^[a-z]+$/.test(word);
 if(latin&&tok[0]!==word[0])return false;
 var max=word.length>=9?2:1;
 return editDist(tok,word)<=max;
}
var CANON={
 rokto:["rokto","roktho","roktto","rakto","raktto","rocto","rkto","rokta","রক্ত","রকত","রক্ট"],
 blood:["blood","blod","bloood","blud","bld","bloo"],
 lagbe:["lagbe","lagbee","lagbo","lagba","lagbey","lgbe","lgbee","lagb","lgb","lage","লাগবে","লাগব","লাগবো"],
 dorkar:["dorkar","dorker","darcar","drkar","dorkr","দরকার"],
 bag:["bag","bags","baag","beg","begs","bg","byag","bagg","ব্যাগ","বেগ","ব্যাগের"],
 joruri:["joruri","jururi","jorori","joruree","jruri","jorri","urgent","argent","urgnt","জরুরি","জরুরী","জরুর"],
 registration:["registration","rejistration","registation","regestration","rejistation","rgistration","regstration","rejistreson","registreson","রেজিস্ট্রেশন","রেজিষ্ট্রেশন","রেজিস্টেশন"],
 donor:["donor","donar","doner","donour","dnr","donr","রক্তদাতা","রক্ত দাতা"],
 tarikh:["tarikh","taric","tarik","tarekh","তারিখ","তারিক"],
 agamikal:["agamikal","agamikaal","agamikale","আগামীকাল","আগামিকাল","আগামিকালকে"],
 ajke:["ajke","ajkei","ajoi","ajkey","আজকে","আজই","আজ"],
 kalke:["kalke","কালকে"],
 hospital:["hospital","haspatal","hospitel","hsptal","hospita","হাসপাতাল","হাসপাতল"],
 operation:["operation","oparetion","opareson","অপারেশন"],
 sizar:["sizar","sijar","cesarean","caesarean","সিজার"],
 platelet:["platelet","pletlet","platilet","platelate","প্লাটিলেট"],
 profile:["profile","profaile","profil","প্রোফাইল"],
 login:["login","logine","lgin","logn","লগইন","লগ ইন"],
 password:["password","passward","pasword","psword","passwrd","পাসওয়ার্ড","পাসওয়ার্ড"],
 district:["district","distric","জেলা"],
 upazila:["upazila","upojila","উপজেলা"],
 mohila:["mohila","mahila","মহিলা"],
 purush:["purush","purus","পুরুষ"],
 grohita:["grohita","grohitha","গ্রহীতা","রক্তগ্রহীতা"],
 agrohi:["agrohi","agruhi","আগ্রহী"],
 gopon:["gopon","gupon","গোপন"],
 sadharon:["sadharon","sadharan","সাধারণ"],
 onnanno:["onnanno","onnano","অন্যান্য"],
 durghotona:["durghotona","durgotona","দুর্ঘটনা"],
 thalassemia:["thalassemia","thalasemia","থ্যালাসেমিয়া","থ্যালাসেমিয়া"],
 cancer:["cancer","canser","ক্যান্সার"],
 volunteer:["volunteer","volentiar","স্বেচ্ছাসেবী"],
 coordinator:["coordinator","cordinator","সমন্বয়ক"],
 badge:["badge","bej","badege","badg","ব্যাজ","বেজ"],
 poster:["poster","postar","পোস্টার"],
 otp:["otp","ওটিপি","ও টি পি"],
 chai:["chai","chii","chi","চাই","চায়"],
 dibo:["dibo","dbo","dibo.","দিবো","দেবো","দিব"],
 parbo:["parbo","prbo","parbu","parbe","parben","parbi","পারবো","পারব","পারবেন"],
 dite:["dite","deta","dite.","দিতে"],
 hobo:["hobo","hbo","হবো","হব"],
 korbo:["korbo","krbo","korben","করবো","করব"],
 kivabe:["kivabe","kivbe","kbhabe","কীভাবে","কিভাবে","কেমনে","kemne","kmne"],
 keno:["keno","kno","কেন","কেনো"],
 kemon:["kemon","kmn","কেমন"],
 sob:["sob","sb","shob","সব"],
 acho:["acho","aco","আছো","আছ"],
 khujbo:["khujbo","khuj","khuje","khujun","খুঁজবো","খুঁজে","খুজ"],
 pabo:["pabo","pbo","পাবো","পাব"],
 ase:["ase","ashe","আসে"],
 jabe:["jabe","jbe","যাবে"],
 boyos:["boyos","byos","boyes","bayosh","boyosh","bys","বয়স","বয়স"],
 ojon:["ojon","ojn","ওজন"],
 ajke2:["aj","আজ"],
 kal:["kal","কাল"],
 din:["din","দিন"],
 ha:["ha","haa","hae","ho","হ্যাঁ","হ্যা","হুম"],
 na:["na","না","nah"],
 confirm:["confirm","confrm","cnfrm","cnfirm","নিশ্চিত"],
 submit:["submit","sbmit","ssubmit","সাবমিট"],
 edit:["edit","edt","এডিট"],
 cancel:["cancel","cncl","cansel","বাতিল","batil","btl"],
 bodlao:["bodlao","bodlabo","বদলাও","বদলাবো"],
 bad:["bad","বাদ"],
 dao:["dao","দাও"],
 din2:["din","দিন"],
 male:["male","ml","পুরুষ","ছেলে","chele","chle"],
 female:["female","fml","মহিলা","নারী","মেয়ে","mohila","meye","mye"],
 group:["group","grp","গ্রুপ"],
 district2:["jela","জেলা"],
 upazila2:["upojela","উপজেলা"],
 rogi:["rogi","rogir","রোগী","রোগীর"],
 sizar2:["sijar","সিজার"],
 operation2:["opareson","অপারেশন"],
 somossa:["somossa","somosya","সমস্যা"],
 number:["number","nmbr","নম্বর","নাম্বার"],
 mobile:["mobile","mbl","মোবাইল"],
 name:["name","nam","নাম"],
 thikana:["thikana","ঠিকানা"],
 verified:["verified","verifide","ভেরিফাইড","যাচাইকৃত"],
 jachai:["jachai","যাচাই"],
 sommanona:["sommanona","সম্মাননা"],
 eligibility:["eligibility","eligible","যোগ্যতা","joggota"]
};
var CANON_REV={};
Object.keys(CANON).forEach(function(k){CANON[k].forEach(function(v){CANON_REV[v]=k;});});
var CANON_STOP={diner:1,dine:1,bela:1,bale:1,kalo:1,ajob:1,bagane:1,moddhe:1,maddhe:1,donation:1,donate:1,needed:1,need:1,patient:1,rogir:1,rogi:1};
function skeleton(w){return String(w).replace(/[aeiou]/g,"").replace(/(.)\1+/g,"$1");}
function canonicalToken(tok){
 if(CANON_STOP[tok])return tok;
 if(CANON_REV[tok])return CANON_REV[tok];
 /* dropped-vowel forms: lgbe->lagbe, dbo->dibo, prbo->parbo, dnr->donor.
    Only when the consonant skeleton matches exactly one concept. */
 if(/^[a-z]{2,}$/.test(tok)){
  var sk=skeleton(tok),hits={};
  Object.keys(CANON).forEach(function(k){CANON[k].forEach(function(v){
   if(/^[a-z]+$/.test(v)&&skeleton(v)===sk&&v[0]===tok[0])hits[k]=1;});});
  var hk=Object.keys(hits);
  if(hk.length===1&&sk.length>=3)return hk[0];
 }
 if(tok.length<4)return tok;
 var best="",bestD=99,ties=0;
 Object.keys(CANON).forEach(function(k){CANON[k].forEach(function(v){
  if(fuzzyTokenMatch(tok,v)){var d=editDist(tok,v);
   if(d<bestD){bestD=d;best=k;ties=1;}else if(d===bestD&&best!==k)ties++;}});});
 return (best&&ties===1)?best:tok;
}
/* Canonicalize key flow/intent words token by token; other text (names,
   hospital names) is preserved in the original string elsewhere. */
function canonicalize(t){
 return bnNum(String(t||"")).toLowerCase().replace(/[a-z\u0980-\u09FF]+/g,function(tok){return canonicalToken(tok);});
}

function parseAge(low){
 var s=bnNum(low);
 var m=s.match(/(?:বয়স|বয়স|boyos|age)\D{0,12}?(\d{1,3})/);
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
 var t=String(text||"").trim(), low=canonicalize(t);
 var group=parseGroup(t), district=parseDistrict(t), upazila=parseUpazila(t);
 var age=parseAge(low), weight=parseWeight(low);
 var intent="unknown";
 var bloodWord=has(low,["রক্ত","rokto","roktho","raktto","blood","dan kor","দান কর"]);
 var canGive=has(low,["দিতে পার","dite parbo","parbo","pari ki","parbo ki","parbona","parbo na","donate korte par","can i donate","can donate"]);
 var wantGive=has(low,["দিতে চাই","dite chai","donate korte chai","দান করতে চাই","donor hobo","donor hote chai","দাতা হব","দাতা হতে","data hobo","data hote chai","rokto dibo","রক্ত দিবো","রক্ত দেবো"]);
 var eligWord=has(low,["যোগ্যতা","joggota","joggo","eligible","eligibility","বয়স","বয়স","byos","boyos","boyes","bayosh","boyosh","ওজন","ojon","weight","কতদিন পর","কত দিন পর","koto din por","koydin por","koto mas por","কত মাস পর","আবার দিতে","abar dite","abar rokto","gap","interval","শেষ রক্ত","shesh rokto","last rokto","last donation","কবে আবার","kobe abar"]);
 var formFill=has(low,["form fill","ফর্ম পূরণ","form puron","form ta puron","form fillup","fill kore dao","fill kore din","puron kore dao","puron kore din","পূরণ করে দাও","পূরণ করে দিন"]);
 var regWord=has(low,["রেজিস্ট্রেশন","register","registration","rejistration","যুক্ত হ","jukto ho","jogdan","সাইন আপ","signup","sign up","নিবন্ধন","nibondhon","account khul","অ্যাকাউন্ট খুল"]);
 var reqWord=has(low,["অনুরোধ","onurodh","emergency","request","রোগীর জন্য","rogir jonno","হাসপাতালে লাগবে","hospital e lagbe","hospitale lagbe"]);
 var needWord=has(low,["রক্ত লাগবে","rokto lagbe","blood lagbe","রক্ত দরকার","rokto dorkar","blood dorkar","platelet lagbe","প্লাটিলেট লাগবে","lagbe","লাগবে","dorkar","দরকার","rokto chai","রক্ত চাই","blood chai"]);
 var howWord=has(low,["কীভাবে","কিভাবে","kivabe","কী করব","ki korbo","কী করতে","ki korte","how"]);
 var kb=kbMatch(low);
 /* 1) explicit form-filling first: "registration form puron korun",
       "2 bag rokto lagbe" (patient weight in the same message must
       never turn a blood request into an eligibility answer) */
 if(formFill&&regWord)intent="register";
 else if(formFill&&(reqWord||needWord||bloodWord))intent="request";
 else if(parseBags(t)&&needWord)intent="request";
 else if(needWord&&bloodWord&&!group&&!district&&!canGive&&!wantGive)intent="request";
 else if(needWord&&!bloodWord&&!group&&!district&&low.split(/\s+/).length<=3)intent="clarify";
 else if(needWord&&(group||district||upazila||parsePhone(t)||has(low,["hospital","হাসপাতাল","sizar","সিজার","operation","অপারেশন","rogir","রোগীর"]))&&!canGive)intent="request";
 else if(wantGive&&!canGive)intent="register";
 /* 2) specific website Q&A before generic intents, so "otp ase na",
       "password vule gechi", "profile edit kivabe" get exact answers.
       A plain how-to question answers; it does not start a form. */
 else if(kb&&kb.id!=="capability"&&(howWord||low.indexOf("?")>-1||has(low,["ase na","আসে না","vule","ভুলে","pacchi na","পাচ্ছি না","ki korbo","কী করব","chai","চাই","hobo","হব","dao","দাও","din","দিন","keno","কেন","mane","মানে","kothay","কোথায়","kokhon","কখন"])))intent="kb";
 else if(has(low,["ব্যাজ","badge","bej","সম্মাননা","sommanona","sammanona","achievement"])&&!has(low,["verified","যাচাই","jachai"]))intent="badge";
 else if(age!==null||weight!==null||eligWord||(bloodWord&&canGive))intent="eligibility";
 else if(has(low,["কোন গ্রুপ","kon group","কাকে দিতে","kake dite","কার কাছ থেকে","kar theke","kar kach theke","মিলে যায়","mile jay","compat","universal","সর্বজনীন","sobai ke dite","sobaike dite","sobar theke","সবাইকে দিতে"]))intent="compat";
 else if(has(low,["প্লাটিলেট","platelet","pletlet","platilet","platelate"]))intent="platelet";
 else if(has(low,["পোস্টার","poster"]))intent="poster";
 else if(has(low,["সমন্বয়ক","somonnoyok","coordinator","স্বেচ্ছাসেবী","swechasebi","volunteer","স্বেচ্ছাসেবক"]))intent="coordinator";
 else if(has(low,["লগইন","login","log in","প্রোফাইল","profile","পাসওয়ার্ড","password","passward","ভুলে গেছি","vule gesi","bhule gechi","vule gechi"]))intent="account";
 else if(regWord)intent="register";
 else if(reqWord||has(low,["জরুরি","joruri"]))intent="request";
 else if(has(low,["নম্বর কারা","number kara","নম্বর দেখা","number dekha","privacy","গোপন","gopon","মেয়ে দাতার নম্বর","meye datar number"]))intent="privacy";
 else if(has(low,["কতক্ষণ থাকবে","kotokkhon thakbe","মেয়াদ","meyad","expire","বন্ধ করব","bondho korbo","close korbo","অনুরোধ বন্ধ"]))intent="expiry";
 else if(has(low,["তথ্য বদল","tottho bodl","profile edit","প্রোফাইল বদল","account delete","অ্যাকাউন্ট মুছ","delete korbo","muche fel"]))intent="editdelete";
 else if(has(low,["কত সময় লাগে","koto somoy lage","কতক্ষণ লাগে","kotokkhon lage","process","প্রক্রিয়া","prokriya","কীভাবে হয়","kivabe hoy"]))intent="process";
 else if(has(low,["ডায়াবেটিস","diabetes","উচ্চ রক্তচাপ","blood pressure","bp ache","হিমোগ্লোবিন","hemoglobin","ট্যাটু","tattoo","অ্যান্টিবায়োটিক","antibiotic","ওষুধ খাই","osudh khai","রোজা","roja","fasting","ধূমপান","dhumpan","smoking"]))intent="healthcheck";
 else if(has(low,["ডেঙ্গু","dengue","থ্যালাসেমিয়া","thalassemia","প্লাজমা","plasma","rare group","দুর্লভ গ্রুপ","durlov group"]))intent="condition";
 else if(has(low,["ক্যাম্প","camp","রক্তদান কর্মসূচি","roktodan kormosuchi"]))intent="camp";
 else if(has(low,["টাকা","taka","দাম","dam","খরচ","khoroch","khoroc","ফি","fee","চার্জ","charge","price","cost","বিকাশ","bkash","free naki","ফ্রি নাকি"]))intent="cost";
 else if(has(low,["নিরাপদ","nirapod","ক্ষতি","khoti","side effect","safe","ঝুঁকি","jhuki","durbol","দুর্বল","matha ghor","মাথা ঘোর","osustho","অসুস্থ","jor ache","জ্বর"]))intent="safety";
 else if(has(low,["কত ব্যাগ","koy bag","koto bag","কতটুকু","koto tuku","kototuku","পরিমাণ","poriman","koto ml","ml","মিলি"]))intent="amount";
 else if(has(low,["খাবার","khabar","খেয়ে","kheye","খেতে","khete","ki khabo","কী খাব","পানি","pani","প্রস্তুতি","prostuti","khali pete","খালি পেটে","আগে কী","age ki"]))intent="prepare";
 else if(has(low,["মহিলা","mohila","মেয়ে","meye","নারী","nari","female","গর্ভবতী","gorvoboti","pregnan","পিরিয়ড","period","মাসিক","masik"]))intent="female";
 else if(has(low,["otp","ওটিপি","কোড আসে","code ase","code ashe","ভেরিফাই","verify","যাচাই","jachai","verified"]))intent="verify";
 else if(kb)intent="kb";
 else if(group||district||upazila||needWord||has(low,["দাতা খুঁজ","data khuj","donor khuj","রক্তদাতা","roktodata","donor","খুঁজে দাও","khuje dao","খুঁজুন","khujun","chai","চাই"]))intent="donors";
 else if(has(low,["কীভাবে কাজ","কিভাবে কাজ","kivabe kaj","কী এই","কি এই","ki ei","ওয়েবসাইট","website","সাইট","site","ah blood","আলহেরা","al hera","সম্পর্কে","somporke","about"]))intent="about";
 else if(has(low,["যোগাযোগ","jogajog","contact","অ্যাডমিন","admin","ফোন নম্বর","phone number","নম্বর দাও","number dao","number din"]))intent="contact";
 else if(has(low,["ধন্যবাদ","dhonnobad","thanks","thank"]))intent="thanks";
 else if(has(low,["হাই","হ্যালো","hello","hi","আসসালামু","assalamu","সালাম","salam","kemon acho","কেমন আছো","kemon achen"]))intent="hello";
 else if(has(low,["sob","সব"])||has(low,["keno","কেন"]))intent="clarify";
 else if(wordTokens(low).some(function(w){return ["rokto","blood","lagbe","donor","registration","joruri","hospital","badge","login","password","otp","profile","chai","dibo","parbo","district","upazila","group","rogi","somossa","number","mobile","verified","jachai","sommanona"].indexOf(w)>-1;}))intent="clarify";
 return {intent:intent,group:group,district:district,upazila:upazila,age:age,weight:weight,text:t};
}

/* ---------- conversational form filling (pure parsing; no defaults) ---------- */
function cleanVal(v){return String(v||"").replace(/^[\s:：\-–—]+|[\s,;।]+$/g,"").trim();}
function parsePhone(t){var s=bnNum(t).replace(/[\s\-()]/g,"");var m=s.match(/(?:\+?88)?(01[3-9]\d{8})/);return m?m[1]:"";}
function parseBags(t){
 var s=canonicalize(t);
 var m=s.match(/(\d{1,2})\s*(?:\+|ta|টা)?\s*(?:bag|ব্যাগ)/);if(m)return +m[1]>=5?"5+":String(+m[1]);
 var words=[["এক","1"],["দুই","2"],["দু","2"],["তিন","3"],["চার","4"],["পাঁচ","5+"],["ek","1"],["ekta","1"],["dui","2"],["duita","2"],["du","2"],["tin","3"],["tinta","3"],["char","4"],["charta","4"],["pach","5+"],["panch","5+"],["pachta","5+"]];
 for(var i=0;i<words.length;i++){var re=new RegExp("(^|[^a-z])"+words[i][0]+"\\s*(bag|ব্যাগ)");if(re.test(s))return words[i][1];}
 return "";
}
function dhakaTodayStr(now){
 now=now||new Date();
 try{
  var parts=new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Dhaka",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(now);
  var o={};parts.forEach(function(x){o[x.type]=x.value;});
  if(o.year&&o.month&&o.day)return o.year+"-"+o.month+"-"+o.day;
 }catch(e){}
 var d=new Date(now.getTime()+6*3600000);
 return d.toISOString().slice(0,10);
}
function addDaysStr(dateStr,n){
 var p=dateStr.split("-"),d=new Date(Date.UTC(+p[0],+p[1]-1,+p[2]+n));
 return d.toISOString().slice(0,10);
}
function diffDaysStr(a,b){
 var pa=a.split("-"),pb=b.split("-");
 return Math.round((Date.UTC(+pa[0],+pa[1]-1,+pa[2])-Date.UTC(+pb[0],+pb[1]-1,+pb[2]))/86400000);
}
function expandYear(y,kind,now){
 if(y>=100)return y;
 var curY=+dhakaTodayStr(now).slice(0,4);
 if(kind==="dob")return (2000+y>curY)?1900+y:2000+y;
 if(kind==="last")return (2000+y>curY)?1900+y:2000+y;
 return 2000+y; /* request/other: 26 -> 2026 */
}
var MONTHS={january:1,jan:1,february:2,feb:2,march:3,mar:3,april:4,apr:4,may:5,june:6,jun:6,july:7,jul:7,august:8,aug:8,september:9,sep:9,sept:9,october:10,oct:10,november:11,nov:11,december:12,dec:12,
 "জানুয়ারি":1,"ফেব্রুয়ারি":2,"মার্চ":3,"এপ্রিল":4,"মে":5,"জুন":6,"জুলাই":7,"আগস্ট":8,"সেপ্টেম্বর":9,"অক্টোবর":10,"নভেম্বর":11,"ডিসেম্বর":12};
/* Returns {date:"YYYY-MM-DD"} or {error:"..."} or {} when no date-like text.
   kind: "request" (2-digit year -> 20yy, dd-mm allowed), "dob", "last". */
function parseDateDetailed(t,kind,now){
 var s=bnNum(String(t||"")),low=s.toLowerCase(),m;
 m=low.match(/(?<!\d)(\d{4})[-\/.](\d{1,2})[-\/.](\d{1,2})(?!\d)/);
 if(m){var v=validDate(+m[1],+m[2],+m[3]);return v?{date:v}:{error:"তারিখটা ঠিক নয় ("+m[0]+")। দিন-মাস-বছর হিসেবে লিখুন, যেমন: 25-12-2026।"};}
 m=low.match(/(?<!\d)(\d{1,2})[-\/.](\d{1,2})[-\/.](\d{2,4})(?!\d)/);
 if(m){var y=expandYear(+m[3],kind,now),v2=validDate(y,+m[2],+m[1]);
  return v2?{date:v2}:{error:"তারিখটা ঠিক নয় ("+m[0]+")। দিন-মাস-বছর হিসেবে লিখুন, যেমন: 25-12-26 বা 25/12/2026।"};}
 /* 25 December 2026 / December 25, 2026 / ২৫ ডিসেম্বর */
 var monNames=Object.keys(MONTHS).join("|");
 m=low.match(new RegExp("(?<!\\d)(\\d{1,2})\\s+("+monNames+")(?:\\s*,?\\s*(\\d{2,4}))?"));
 if(!m){var m2=low.match(new RegExp("("+monNames+")\\s+(\\d{1,2})(?:\\s*,?\\s*(\\d{2,4}))?"));
  if(m2)m=[m2[0],m2[2],m2[1],m2[3]];}
 if(m){
  var yy=m[3]?expandYear(+m[3],kind,now):+dhakaTodayStr(now).slice(0,4);
  var v3=validDate(yy,MONTHS[m[2]],+m[1]);
  if(!v3)return{error:"তারিখটা ঠিক নয়। যেমন লিখুন: 25 December 2026।"};
  if(kind==="request"&&!m[3]&&diffDaysStr(v3,dhakaTodayStr(now))<0)v3=addDaysStr(v3,365),v3=validDate(+v3.slice(0,4),+v3.slice(5,7),+v3.slice(8,10))||v3;
  return{date:v3};
 }
 if(kind==="request"){
  m=low.match(/(?<!\d)(\d{1,2})[-\/.](\d{1,2})(?![-\/.\d])/);
  if(m){
   var today=dhakaTodayStr(now),y0=+today.slice(0,4);
   var v4=validDate(y0,+m[2],+m[1]);
   if(!v4)return{error:"তারিখটা ঠিক নয় ("+m[0]+")। যেমন লিখুন: 25-12 বা 25-12-26।"};
   if(diffDaysStr(v4,today)<0)v4=validDate(y0+1,+m[2],+m[1]);
   return{date:v4};
  }
 }
 return {};
}
function parseDateAny(t,kind,now){
 var r=parseDateDetailed(t,kind||"request",now);
 return r.date||"";
}
function parseTimeAny(t){
 var s=bnNum(String(t||"")).toLowerCase(),m;
 var dp=/(bikal|bikel|বিকাল|বিকেল|sondha|shondha|সন্ধ্যা|rat|raat|রাত|dupur|দুপুর)/.test(s)?"pm":
        /(sokal|shokal|সকাল|vor|ভোর)/.test(s)?"am":null;
 m=s.match(/(?<!\d)(\d{1,2})(?::([0-5]\d))?\s*(?:ta|tay|টা|টায়|টার)(?![a-z\u0980-\u09FF])/);
 if(m&&+m[1]>=1&&+m[1]<=12){
  var th=+m[1]%12;if(dp==="pm"||(!dp&&th>=1&&th<=7))th+=12; /* bare 5ta in needed context = বিকাল ৫টা */
  if(dp==="am")th=+m[1]%12;
  return String(th).padStart(2,"0")+":"+(m[2]||"00");
 }
 m=s.match(/(?<!\d)([01]?\d|2[0-3])[:.]([0-5]\d)(?!\d)/);
 if(m)return String(+m[1]).padStart(2,"0")+":"+m[2];
 m=s.match(/(?<!\d)(\d{1,2})(?::([0-5]\d))?\s*(am|pm)(?![a-z])/);
 if(m){var h=+m[1]%12;if(m[3]==="pm")h+=12;return String(h).padStart(2,"0")+":"+(m[2]||"00");}
 var daypart=null;
 if(/(bikal|bikel|বিকাল|বিকেল|sondha|shondha|সন্ধ্যা|rat|raat|রাত|dupur|দুপুর)/.test(s))daypart="pm";
 else if(/(sokal|shokal|সকাল|vor|ভোর)/.test(s))daypart="am";
 if(daypart){
  m=s.match(/(?<!\d)(\d{1,2})(?::([0-5]\d))?\s*(?:ta|tay|টা|টায়|টার)?(?![\d])/);
  /* only trust a bare hour when it is not part of a date/phone/bag count */
  if(m&&+m[1]>=1&&+m[1]<=12&&!/(bag|ব্যাগ|din|দিন|kg|কেজি)/.test(s.slice(m.index,m.index+14))){
   var hh=+m[1]%12;if(daypart==="pm")hh+=12;
   return String(hh).padStart(2,"0")+":"+(m[2]||"00");
  }
 }
 return "";
}
function whenLabelForDiff(diff){
 if(diff<=0)return "আজই লাগবে";
 if(diff===1)return "আগামীকাল লাগবে";
 if(diff<=3)return "২–৩ দিনের মধ্যে";
 return "নির্দিষ্ট তারিখে লাগবে";
}
/* Emergency "when" parser. Returns {when,date?,time?} / {error} / {}.
   "1 din" = needed within 1 day -> tomorrow's date (form needed_at is
   end of that day, same semantics as আগামীকাল). */
function parseNeededWhen(text,now){
 now=now||new Date();
 var raw=String(text||""),s=canonicalize(raw),toks=wordTokens(raw);
 var today=dhakaTodayStr(now);
 if(/(2|দুই|dui)\s*[-–—]\s*(3|তিন|tin)\s*(din|dein|day|days|দিন)/.test(bnNum(s))||
    /(dui|দুই)\s+(tin|তিন)\s+(din|দিন)/.test(bnNum(s)))
  return{when:"২–৩ দিনের মধ্যে"};
 var det=parseDateDetailed(raw,"request",now);
 if(det.error)return{error:det.error};
 if(det.date){
  var diff=diffDaysStr(det.date,today),time=parseTimeAny(raw);
  if(diff<0)return{error:"“"+det.date+"” তারিখটা পার হয়ে গেছে। আজ ("+today+") বা পরের তারিখ লিখুন, অথবা নিচের বাটন থেকে বেছে নিন।"};
  if(diff===0&&time){
   var need=new Date(det.date+"T"+time+":00+06:00");
   if(need<now)return{error:"আজ "+time+" সময়টা পার হয়ে গেছে। পরের সময় বা আগামীকালের তারিখ লিখুন, অথবা বাটন থেকে বেছে নিন।"};
  }
  var out={when:whenLabelForDiff(diff),date:det.date};if(time)out.time=time;return out;
 }
 /* N din / ek din / within 1 din / 1 diner moddhe / 2 din por */
 var numWords={ek:1,dui:2,tin:3,char:4,pach:5,panch:5,"এক":1,"দুই":2,"তিন":3,"চার":4,"পাঁচ":5};
 var nm=bnNum(s).match(/(?:within\s+)?(\d{1,2}|ek|dui|tin|char|pach|panch|এক|দুই|তিন|চার|পাঁচ)\s*(diner|দিনের|din|dein|deen|day|days|দিন)(?:er|এর)?(?:\s+(?:moddhe|maddhe|মধ্যে|por|পরে|পর))?/);
 if(nm&&!/koto|কত|koy|কয়/.test(s)){
  var n=/^\d+$/.test(nm[1])?+nm[1]:numWords[nm[1]];
  if(n!==undefined&&n<=60){
   var dstr=addDaysStr(today,n),o2={when:whenLabelForDiff(n),date:dstr};
   var tm=parseTimeAny(raw);if(tm)o2.time=tm;
   return o2;
  }
 }
 function tokHas(list){return toks.some(function(tok){return list.indexOf(tok)>-1||list.some(function(w){return fuzzyTokenMatch(tok,w);});});}
 if(tokHas(["ajke","ajkei","ajoi","aj","আজকে","আজই","আজ","ekhon","ekhoni","এখনই","today"])||s.indexOf("ajke")>-1)
  {var o3={when:"আজই লাগবে",date:today};var t3=parseTimeAny(raw);if(t3)o3.time=t3;return o3;}
 if(tokHas(["agamikal","kalke","kal","tomorrow","tmrw","আগামীকাল","আগামিকাল","কালকে","কাল"])||s.indexOf("agamikal")>-1||s.indexOf("kalke")>-1)
  {var o4={when:"আগামীকাল লাগবে",date:addDaysStr(today,1)};var t4=parseTimeAny(raw);if(t4)o4.time=t4;return o4;}
 return {};
}
function validDate(y,mo,d){var dt=new Date(y,mo-1,d);if(dt.getFullYear()!==y||dt.getMonth()!==mo-1||dt.getDate()!==d)return "";return y+"-"+String(mo).padStart(2,"0")+"-"+String(d).padStart(2,"0");}
function labeled(t,labels){
 var parts=String(t).split(/[,;\n।]+/);
 for(var i=0;i<parts.length;i++){
  var p=parts[i].trim(),low=bnNum(p).toLowerCase();
  for(var j=0;j<labels.length;j++){
   var lab=labels[j],idx=low.indexOf(lab);
   if(idx===0||idx===1){
    var rest=cleanVal(p.slice(idx+lab.length).replace(/^(হলো|হচ্ছে|is|:|：|=|-)+/i,""));
    if(rest)return rest;
   }
  }
 }
 return "";
}
function extractDetails(text,type){
 var t=String(text||""),low=canonicalize(t),d={};
 var group=parseGroup(t),district=parseDistrict(t),upazila=parseUpazila(t),phone=parsePhone(t);
 if(group)d.group=group;if(district)d.district=district;if(upazila)d.upazila=upazila;if(phone)d.phone=phone;
 if(type==="request"){
  var bags=parseBags(t);if(bags)d.bags=bags;
  if(has(low,["জরুরি না","joruri na","not urgent","সাধারণ","sadharon","normal priority","priority normal"]))d.priority="normal";
  else if(has(low,["খুব জরুরি","khub joruri","very urgent","priority urgent","urgent priority"]))d.priority="urgent";
  if(has(low,["সিজার","sizar","cesarean","caesarean","প্রসব","prosab","delivery"]))d.reason="সিজার / প্রসব";
  else if(has(low,["অপারেশন","operation","সার্জারি","surgery"]))d.reason="অপারেশন";
  else if(has(low,["দুর্ঘটনা","durghotona","accident","এক্সিডেন্ট"]))d.reason="দুর্ঘটনা";
  else if(has(low,["থ্যালাসেমিয়া","thalassemia","থ্যালাসেমিয়া"]))d.reason="থ্যালাসেমিয়া";
  else if(has(low,["ক্যান্সার","cancer","কেমো","chemo"]))d.reason="ক্যান্সার / কেমোথেরাপি";
  else if(has(low,["অন্যান্য","onnanno","other"]))d.reason="অন্যান্য";
  var nw=parseNeededWhen(t);
  if(nw.when){d.when=nw.when;if(nw.date)d.date=nw.date;if(nw.time)d.time=nw.time;}
  var w=parseWeight(low);if(w)d.patientWeight=w;
  d.hospital=labeled(t,["হাসপাতালের নাম","হাসপাতাল","hospital er nam","hospital name","hospital","haspatal"]);
  if(!d.hospital){
   var hm=t.match(/([^\n,;।]{2,70}?(?:হাসপাতাল|hospital|haspatal|ক্লিনিক|clinic))/i)||t.match(/([^\n,;।]{2,70}?(?:মেডিকেল কলেজ|medical college))/i);
   if(hm){var words=cleanVal(hm[1]).split(/\s+/).filter(function(w){
     return !/^(rokto|রক্ত|lagbe|লাগবে|dorkar|দরকার|bag|ব্যাগ|e|te|তে|hospital:|হাসপাতাল:)$/i.test(w)&&!/^(o|a|b|ab)[+-]$/i.test(w)&&!/^\d+$/.test(w);});
     d.hospital=words.slice(-5).join(" ");}
  }
  d.contactName=labeled(t,["কার সাথে কথা বলবেন","যোগাযোগের নাম","contact name","contact","স্বজনের নাম","নাম","nam","name"]);
  if(d.contactName)d.contactName=cleanVal(d.contactName.replace(/(?:\+?88)?01[3-9]\d{8}/g,"").replace(/\b(o|a|b|ab)[+-]\b/gi,""));
  d.area=labeled(t,["এলাকা","area","upazila","উপজেলা"]);
  if(d.area&&!d.upazila&&UPAZILAS.indexOf(d.area)>-1)d.upazila=d.area;
  d.note=labeled(t,["অতিরিক্ত তথ্য","note","extra"]);
 }else{
  if(has(low,["উভয়ই","ubhoyi","both","দুটোই","dutoi","duita-i"]))d.role="both";
  else if(has(low,["রক্তগ্রহীতা","roktogrohita","receiver","রোগী হিসেবে","rogi hisebe","grohita"]))d.role="receiver";
  else if(has(low,["রক্তদাতা","roktodata","donor","দাতা হিসেবে","data hisebe"]))d.role="donor";
  if(has(low,["female"]))d.gender="female";
  else if(has(low,["male"]))d.gender="male";
  d.name=labeled(t,["আমার নাম","নাম","amar nam","nam","name"]);
  if(d.name)d.name=cleanVal(d.name.replace(/(?:\+?88)?01[3-9]\d{8}/g,""));
  if(!d.name){var nm=t.match(/(?:ami|আমি)\s+([A-Za-z\u0980-\u09FF. ]{2,40}?)(?:,|;|।| phone| mobile| number| নম্বর| মোবাইল|$)/i);if(nm&&!/rokto|রক্ত|donor|দাতা/i.test(nm[1]))d.name=cleanVal(nm[1]);}
  var dobLab=labeled(t,["জন্ম তারিখ","জন্মতারিখ","dob","date of birth","jonmo tarikh"]);
  var lastLab=labeled(t,["সর্বশেষ রক্তদান","শেষ রক্তদান","last donation","shesh rokto","last"]);
  if(dobLab)d.dob=parseDateAny(dobLab,"dob");
  if(lastLab)d.last=parseDateAny(lastLab,"last");
  if(!d.dob&&!d.last){var dt=parseDateAny(t,"dob");if(dt)d.dob=dt;}
  if(has(low,["এর আগে দেই নাই","age dei nai","kokhono dei nai","কখনো দেইনি","never donated","first time","প্রথমবার"]))d.neverDonated=true;
  var pc=low.match(/(?:আগে|age|mot|মোট)\D{0,16}?(\d{1,3})\s*(?:বার|bar|times?)/)||low.match(/(\d{1,3})\s*(?:বার|bar)\s*(?:রক্ত|rokto|blood)?\s*(?:দিয়েছি|diyechi|dici|disi|donate)/);
  if(pc&&+pc[1]>=1)d.prevCount=pc[1];
  if(has(low,["সঠিক মনে নেই","sothik mone nei","তারিখ মনে নেই","tarikh mone nei","mone nai tarikh"]))d.lastUnknown=true;
  if(has(low,["রক্ত দিতে আগ্রহী","dite agrohi","available","প্রস্তুত আছি","prostut achi","agrohi achi"]))d.availability="available";
  else if(has(low,["এখন দিতে পারব না","ekhon dite parbo na","unavailable","সাময়িকভাবে পারব না","ekhon parbo na","এখন পারব না"]))d.availability="unavailable";
  else if(has(low,["নিশ্চিত নই","nishchit noi","not confirmed","sure na","nishchit na"]))d.availability="not_confirmed";
  if(has(low,["প্লাটিলেট দিতে প্রস্তুত","platelet dite prostut","platelet yes","প্লাটিলেট হ্যাঁ"]))d.platelet="yes";
  else if(has(low,["প্লাটিলেট না","platelet na","platelet no"]))d.platelet="no";
  if(has(low,["নম্বর গোপন","number gopon","গোপন থাকুক","gopon thakuk","hidden","privacy hidden"]))d.privacy="hidden";
  else if(has(low,["প্রয়োজনের সময় দেখতে","proyojone dekhte","নম্বর দেখানো","number dekhano","privacy need","dekhte parbe","দেখতে পারবে"]))d.privacy="need";
  d.area=labeled(t,["স্থায়ী এলাকা","এলাকা","area","গ্রাম","gram"]);
  d.currentCity=labeled(t,["বর্তমানে আছি","বর্তমান শহর","current city","ekhon achi","বর্তমানে"]);
  d.currentArea=labeled(t,["বর্তমান এলাকা","current area"]);
  if(has(low,["স্থায়ী ঠিকানাতেই আছি","sthayi thikanatei achi","same address","একই ঠিকানা"]))d.sameCurrent=true;
 }
 Object.keys(d).forEach(function(k){if(d[k]===""||d[k]==null)delete d[k];});
 return d;
}
var FLOW_FIELDS={
 request:[
  {k:"group",label:"রক্তের গ্রুপ",ask:"কোন গ্রুপের রক্ত লাগবে? যেমন: O+, B-, এবি পজিটিভ।"},
  {k:"bags",label:"কয় ব্যাগ",ask:"কয় ব্যাগ রক্ত লাগবে? ১, ২, ৩, ৪ নাকি ৫+?"},
  {k:"district",label:"জেলা (কোথায়)",ask:"কোন জেলায় রক্ত লাগবে? রংপুর বিভাগের ৮ জেলার একটি লিখুন।"},
  {k:"upazila",label:"উপজেলা/এলাকা",ask:"কোন উপজেলা বা এলাকায়? না জানলে “বাদ দিন” লিখুন।",optional:true},
  {k:"hospital",label:"হাসপাতাল",ask:"হাসপাতালের নাম কী?"},
  {k:"reason",label:"রোগীর সমস্যা/কারণ",ask:"রোগীর সমস্যা কী? সিজার/প্রসব, অপারেশন, দুর্ঘটনা, থ্যালাসেমিয়া, ক্যান্সার/কেমোথেরাপি নাকি অন্যান্য?"},
  {k:"patientWeight",label:"রোগীর ওজন",ask:"রোগীর ওজন জানা থাকলে কেজিতে লিখুন। না জানলে “বাদ দিন” লিখুন।",optional:true},
  {k:"when",label:"কবে লাগবে",ask:"কবে লাগবে? নিচের বাটন থেকে বেছে নিন, অথবা লিখুন — আজকে / আগামীকাল / 1 din / তারিখ যেমন 25-12-26 (সময় থাকলে বিকাল 5টাও লিখতে পারেন)।"},
  {k:"priority",label:"কতটা জরুরি",ask:"কতটা জরুরি? “খুব জরুরি” নাকি “সাধারণ”?"},
  {k:"contactName",label:"কার সাথে কথা বলবেন",ask:"কার সাথে কথা বলবেন? রোগীর স্বজনের নাম লিখুন।"},
  {k:"phone",label:"মোবাইল নম্বর",ask:"যোগাযোগের মোবাইল নম্বর দিন (01 দিয়ে শুরু, ১১ সংখ্যা)।"},
  {k:"note",label:"অতিরিক্ত তথ্য",ask:"অতিরিক্ত তথ্য থাকলে লিখুন (ওয়ার্ড, প্লাটিলেট ইত্যাদি)। না থাকলে “বাদ দিন” লিখুন।",optional:true}
 ],
 register:[
  {k:"role",label:"নিবন্ধনের ধরন",ask:"আপনি কী হিসেবে যুক্ত হতে চান? রক্তদাতা, রক্তগ্রহীতা, নাকি উভয়ই?"},
  {k:"name",label:"নাম",ask:"আপনার পূর্ণ নাম লিখুন।"},
  {k:"phone",label:"মোবাইল নম্বর",ask:"আপনার মোবাইল নম্বর দিন (01 দিয়ে শুরু, ১১ সংখ্যা)। OTP এই নম্বরেই যাবে, OTP কোড আপনি নিজে ফর্মে দেবেন।"},
  {k:"gender",label:"লিঙ্গ",ask:"লিঙ্গ বেছে নিন: Male নাকি Female? লিখলেও হবে — male / female / পুরুষ / মহিলা।"},
  {k:"dob",label:"জন্ম তারিখ",ask:"জন্ম তারিখ লিখুন, যেমন: 25/05/2004। শুধু বয়স দিলে হবে না, সঠিক তারিখ লাগবে।"},
  {k:"group",label:"রক্তের গ্রুপ",ask:"আপনার রক্তের গ্রুপ কী? যেমন: O+, B-।"},
  {k:"district",label:"স্থায়ী জেলা",ask:"স্থায়ী জেলা কোনটি? রংপুর বিভাগের ৮ জেলার একটি লিখুন।"},
  {k:"upazila",label:"স্থায়ী উপজেলা",ask:"স্থায়ী উপজেলা কোনটি?"},
  {k:"area",label:"স্থায়ী এলাকা/গ্রাম",ask:"স্থায়ী এলাকা বা গ্রামের নাম থাকলে লিখুন। না চাইলে “বাদ দিন” লিখুন।",optional:true},
  {k:"prevCount",label:"আগে কতবার রক্তদান",ask:"আগে কতবার রক্ত দিয়েছেন? সংখ্যা লিখুন। না দিয়ে থাকলে “এর আগে দেই নাই” বেছে নিন।"},
  {k:"last",label:"সর্বশেষ রক্তদানের তারিখ",ask:"সর্বশেষ রক্তদানের তারিখ লিখুন (যেমন: 08/07/2026)। সঠিক মনে না থাকলে “সঠিক মনে নেই” বেছে নিন।"},
  {k:"availability",label:"বর্তমান অবস্থা",ask:"বর্তমান অবস্থা বেছে লিখুন: রক্ত দিতে আগ্রহী, এখন দিতে পারব না, নাকি নিশ্চিত নই?"},
  {k:"platelet",label:"প্লাটিলেট",ask:"প্লাটিলেট দিতে প্রস্তুত? “প্লাটিলেট হ্যাঁ” অথবা “প্লাটিলেট না” লিখুন।"},
  {k:"currentCity",label:"বর্তমানে আছি",ask:"বর্তমানে কোথায় আছেন? স্থায়ী ঠিকানাতেই থাকলে “স্থায়ী ঠিকানাতেই আছি” লিখুন, অন্য শহরে থাকলে শহরের নাম লিখুন।"},
  {k:"currentArea",label:"বর্তমান এলাকা",ask:"বর্তমান এলাকার নাম থাকলে লিখুন। না চাইলে “বাদ দিন” লিখুন।",optional:true},
  {k:"privacy",label:"নম্বরের গোপনীয়তা",ask:"মোবাইল নম্বর কারা দেখতে পাবেন? “প্রয়োজনের সময় দেখতে পাবেন” নাকি “নম্বর গোপন থাকুক”? মেয়ে দাতার নম্বর সবসময় টিমের মাধ্যমে থাকে।"}
 ]
};
function missingFields(type,data,skipped){
 skipped=skipped||{};
 return FLOW_FIELDS[type].filter(function(f){
  if(skipped[f.k])return false;
  if(type==="register"&&data.role==="receiver"&&["prevCount","last","availability","platelet"].indexOf(f.k)>-1)return false;
  if(f.k==="prevCount"&&data.neverDonated)return false;
  if(f.k==="last"&&(data.neverDonated||data.lastUnknown))return false;
  if(f.k==="currentCity"&&data.sameCurrent)return false;
  if(f.k==="currentArea"&&data.sameCurrent)return false;
  return data[f.k]===undefined||data[f.k]==="";
 });
}
function flowSummary(type,data){
 var labels={role:{donor:"রক্তদাতা",receiver:"রক্তগ্রহীতা",both:"উভয়ই"},gender:{male:"Male",female:"Female"},
  priority:{urgent:"খুব জরুরি",normal:"সাধারণ"},availability:{available:"রক্ত দিতে আগ্রহী",unavailable:"এখন দিতে পারবেন না",not_confirmed:"নিশ্চিত নই"},
  platelet:{yes:"হ্যাঁ, প্রস্তুত",no:"না / নিশ্চিত নই"},privacy:{need:"প্রয়োজনের সময় দেখতে পাবেন",hidden:"গোপন থাকুক"}};
 var lines=FLOW_FIELDS[type].filter(function(f){return data[f.k]!==undefined&&data[f.k]!=="";}).map(function(f){
  var v=data[f.k];if(labels[f.k]&&labels[f.k][v])v=labels[f.k][v];
  if(f.k==="patientWeight")v=v+" কেজি";
  return "• "+f.label+": "+v;
 });
 if(type==="request"&&data.date)lines.push("• নির্দিষ্ট তারিখ: "+data.date+(data.time?" · সময়: "+data.time:""));
 if(type==="register"&&data.neverDonated)lines.push("• আগে রক্তদান: এর আগে দেই নাই");
 if(type==="register"&&data.lastUnknown&&!data.neverDonated)lines.push("• সর্বশেষ রক্তদান: সঠিক মনে নেই");
 if(type==="register"&&data.sameCurrent)lines.push("• বর্তমানে: স্থায়ী ঠিকানাতেই আছি");
 if(type==="register"&&data.currentArea)lines.push("• বর্তমান এলাকা: "+data.currentArea);
 return lines.join("\n");
}

/* ---- submit helpers (pure; mock-tested in node) ---- */
var DISTRICT_EN_ASST={"রংপুর":"Rangpur","দিনাজপুর":"Dinajpur","কুড়িগ্রাম":"Kurigram","গাইবান্ধা":"Gaibandha","নীলফামারী":"Nilphamari","লালমনিরহাট":"Lalmonirhat","ঠাকুরগাঁও":"Thakurgaon","পঞ্চগড়":"Panchagarh"};
function isConfirmText(text){
 var bare=canonicalize(String(text||"")).trim().replace(/[।.!?]+$/,"").trim();
 return ["নিশ্চিত","নিশ্চিত করুন","nishchit","nishchit korun","confirm","confirm korun","submit","submit korun","সাবমিট","সাবমিট করুন","হ্যাঁ","ha","yes","yess","করুন","korun","পাঠান","pathan","আবার চেষ্টা করুন","retry","ok","okay","ঠিক আছে","thik ache"].indexOf(bare)>-1;
}
function isCancelText(text){
 var bare=canonicalize(String(text||"")).trim().replace(/[।.!?]+$/,"").trim();
 return ["বাতিল","cancel","থাক","thak","bad","বাদ","bad dao","বাদ দাও","na","না"].indexOf(bare)>-1;
}
function isEditText(text){
 var bare=canonicalize(String(text||"")).trim().replace(/[।.!?]+$/,"").trim();
 return ["edit","এডিট","বদলাব","bodlabo","bodlao","change","বদলাও"].indexOf(bare)>-1;
}
function requestNoteText(data){
 var bits=[];
 if(data.time)bits.push("সময়: "+data.time);
 if(data.area&&data.area!==data.upazila)bits.push("এলাকা: "+data.area);
 if(data.note)bits.push(data.note);
 return bits.join(" · ");
}
function encodeReasonAsst(reason,priority,weight,bags,note){
 var parts=[reason];
 if(priority==="urgent")parts.push("খুব জরুরি");
 if(weight)parts.push("ওজন "+weight+" কেজি");
 if(String(bags)==="5+")parts.push("৫+ ব্যাগ");
 var base=parts.join(" · "),truncated=false;
 note=String(note||"").trim();
 if(note){
  var room=120-base.length-3;
  if(room>=10){if(note.length>room){note=note.slice(0,room);truncated=true;}base+=" · "+note;}
  else truncated=true;
 }
 return{text:base.slice(0,120),truncated:truncated};
}
function requestNeededAt(data,now){
 now=now||new Date();
 if(data.date){
  var d=new Date(data.date+"T"+(data.time||"23:59")+":00+06:00"); /* Asia/Dhaka */
  return isNaN(d)?"":d.toISOString();
 }
 if(data.when==="আজই লাগবে")return now.toISOString();
 if(data.when==="আগামীকাল লাগবে"||data.when==="২–৩ দিনের মধ্যে"){
  var ds=addDaysStr(dhakaTodayStr(now),data.when==="আগামীকাল লাগবে"?1:3);
  return new Date(ds+"T23:59:00+06:00").toISOString();
 }
 return "";
}
function validateRequestData(data,now){
 if(!data.group||!data.bags||!data.priority||!data.district||!data.reason||!data.when)return "গ্রুপ, ব্যাগ, জরুরি অবস্থা, জেলা, সমস্যা ও কবে লাগবে — সব তথ্য লাগবে।";
 if(!DISTRICT_EN_ASST[data.district])return "জেলা ঠিকমতো পাইনি।";
 if(!/^01[3-9]\d{8}$/.test(String(data.phone||"").replace(/[\s-]/g,"")))return "সঠিক ১১ সংখ্যার মোবাইল নম্বর লাগবে।";
 if(String(data.hospital||"").trim().length<2||String(data.hospital||"").trim().length>120)return "হাসপাতালের নাম ঠিক করে লিখুন।";
 if(String(data.contactName||"").trim().length<2||String(data.contactName||"").trim().length>80)return "কার সাথে কথা বলবেন, তাঁর নাম ঠিক করে লিখুন।";
 if(data.patientWeight&&(+data.patientWeight<2||+data.patientWeight>300))return "রোগীর ওজন ঠিক করে দিন (কেজি)।";
 var needed=requestNeededAt(data,now);
 if(!needed)return "কবে লাগবে ঠিকমতো পাইনি — আজই, আগামীকাল, ২–৩ দিনের মধ্যে, অথবা নির্দিষ্ট তারিখ (যেমন 25-12-26) লিখুন।";
 if(data.date&&diffDaysStr(data.date,dhakaTodayStr(now||new Date()))<0)
  return "“"+data.date+"” তারিখটা পার হয়ে গেছে। আজ বা পরের তারিখ দিন।";
 if(new Date(needed)<(now||new Date())&&data.time)
  return "দেওয়া সময়টা পার হয়ে গেছে। পরের সময় বা পরের তারিখ দিন।";
 return "";
}
function buildRequestPayload(data,now){
 var enc=encodeReasonAsst(data.reason,data.priority,data.patientWeight||"",data.bags,requestNoteText(data));
 return{payload:{
  blood_group:data.group,bags:parseInt(data.bags,10),
  district:DISTRICT_EN_ASST[data.district],
  upazila:data.upazila||null,hospital:String(data.hospital).trim(),
  needed_at:requestNeededAt(data,now),reason:enc.text,
  contact_name:String(data.contactName).trim(),
  contact_mobile:String(data.phone).replace(/[\s-]/g,""),
  status:"active"},truncated:enc.truncated};
}
function requestFingerprint(data){
 var canon=[data.group||"",String(data.bags||""),data.district||"",data.upazila||"",
  String(data.hospital||"").trim().toLowerCase(),data.reason||"",data.priority||"",
  String(data.patientWeight||""),data.when||"",data.date||"",data.time||"",
  String(data.contactName||"").trim().toLowerCase(),
  String(data.phone||"").replace(/[\s-]/g,""),requestNoteText(data).trim().toLowerCase()].join("|");
 var h1=5381,h2=52711;
 for(var i=0;i<canon.length;i++){var c=canon.charCodeAt(i);h1=((h1<<5)+h1+c)>>>0;h2=((h2<<5)+h2+c)>>>0;}
 return "req-"+h1.toString(36)+"-"+h2.toString(36);
}
/* Emergency submitter: one in-flight POST per fingerprint, a successful
   fingerprint is remembered (session) so double-confirm/retry cannot
   re-post, and before any POST a recent identical active request is
   looked up (covers a first POST that succeeded but whose response was
   lost). Demo Mode never produces a fake success: it either posts the
   user's real request to the backend or reports failure. */
function createEmergencySubmitter(deps){
 deps=deps||{};
 var inFlight={};
 function loadSubmitted(){
  try{return JSON.parse(deps.storageGet("ahSubmittedRequests")||"{}");}catch(e){return {};}
 }
 function saveSubmitted(map){
  try{deps.storageSet("ahSubmittedRequests",JSON.stringify(map));}catch(e){}
 }
 function headers(cfg){return{apikey:cfg.SUPABASE_ANON_KEY,Authorization:"Bearer "+cfg.SUPABASE_ANON_KEY};}
 function submit(data){
  var err=validateRequestData(data,deps.now?deps.now():new Date());
  if(err)return Promise.resolve({ok:false,error:"validation",message:err});
  var cfg=deps.config?deps.config():{};
  if(!cfg.SUPABASE_URL||cfg.SUPABASE_URL.indexOf("YOUR-")>-1||!cfg.SUPABASE_ANON_KEY||cfg.SUPABASE_ANON_KEY.indexOf("YOUR-")>-1)
   return Promise.resolve({ok:false,error:"not-configured",message:"এখন অনুরোধ পাঠানো যাচ্ছে না। কিছুক্ষণ পর আবার চেষ্টা করুন।"});
  var fp=requestFingerprint(data);
  if(inFlight[fp])return inFlight[fp];
  var submitted=loadSubmitted();
  if(submitted[fp])return Promise.resolve({ok:true,duplicate:true,row:submitted[fp].row||null,fingerprint:fp});
  var built=buildRequestPayload(data,deps.now?deps.now():new Date());
  var payload=built.payload;
  var since=new Date((deps.now?deps.now():new Date()).getTime()-15*60000).toISOString();
  var q="/rest/v1/requests?select=id,created_at,status&status=eq.active"+
   "&contact_mobile=eq."+encodeURIComponent(payload.contact_mobile)+
   "&blood_group=eq."+encodeURIComponent(payload.blood_group)+
   "&district=eq."+encodeURIComponent(payload.district)+
   "&bags=eq."+encodeURIComponent(payload.bags)+
   "&hospital=eq."+encodeURIComponent(payload.hospital)+
   "&created_at=gte."+encodeURIComponent(since)+"&order=created_at.desc&limit=1";
  var demoP=deps.isDemo?Promise.resolve().then(deps.isDemo).catch(function(){return !!cfg.DEMO_MODE;}):Promise.resolve(!!cfg.DEMO_MODE);
  var promise=demoP.then(function(demo){
   return deps.fetch(cfg.SUPABASE_URL+q,{headers:headers(cfg)})
    .then(function(r){return r.ok?r.json().catch(function(){return[];}):[];})
    .catch(function(){return[];})
    .then(function(rows){
     if(rows&&rows.length){
      var map=loadSubmitted();map[fp]={at:Date.now(),row:rows[0]};saveSubmitted(map);
      return{ok:true,duplicate:true,row:rows[0],demo:demo,fingerprint:fp};
     }
     var h=headers(cfg);h["Content-Type"]="application/json";h.Prefer="return=representation";
     return deps.fetch(cfg.SUPABASE_URL+"/rest/v1/requests",{method:"POST",headers:h,body:JSON.stringify(payload)})
      .then(function(r){
       if(!r.ok)throw new Error("http-"+r.status);
       return r.text().then(function(t){try{return t?JSON.parse(t):null;}catch(e){return null;}});
      })
      .then(function(res){
       var row=Array.isArray(res)?res[0]:res;
       var map=loadSubmitted();map[fp]={at:Date.now(),row:row||null};saveSubmitted(map);
       return{ok:true,duplicate:false,row:row||null,demo:demo,truncated:built.truncated,fingerprint:fp};
      });
    });
  }).catch(function(e){
   return{ok:false,error:String(e&&e.message||e),message:"অনুরোধটি প্রকাশিত হয়নি। ইন্টারনেট দেখে আবার চেষ্টা করুন।",fingerprint:fp};
  }).then(function(result){
   delete inFlight[fp];
   return result;
  });
  inFlight[fp]=promise;
  return promise;
 }
 return{submit:submit};
}
/* Registration secret gate: only booleans/lengths cross this boundary.
   Password/OTP values are never passed in, stored, or logged. */
function registerSecretState(state){
 state=state||{};
 var missing=[];
 if(!(state.passwordLength>=6))missing.push("password");
 else if(!state.passwordsMatch)missing.push("password2");
 if(!state.consent)missing.push("consent");
 return{ready:missing.length===0,missing:missing};
}
function registerOtpState(state){
 state=state||{};
 return{ready:state.otpLength===6&&state.otpDigits===true};
}

/* Comprehensive website Q&A knowledge base (rule-based; unknown stays honest) */
var KB=[
 {id:"capability",k:["কী করতে পার","ki korte paro","what can you do","form fill","ফর্ম পূরণ","form puron","তুমি কী","tumi ki"],a:"আমি রক্তদাতা খুঁজতে, জরুরি অনুরোধ ও রেজিস্ট্রেশনের তথ্য ধাপে ধাপে নিয়ে ফর্মে বসাতে, ব্যাজ/যোগ্যতা/নিয়মের প্রশ্নের উত্তর দিতে পারি। সব তথ্য নেওয়ার পর আমি জিজ্ঞেস করব “সাবমিট করবো?” — আপনি Confirm করলেই আমি ফর্ম পূরণ করে সাবমিট করবো, Confirm-এর আগে নয়। পাসওয়ার্ড/OTP/সম্মতি কখনো চ্যাটে দেবেন না, ফর্মে নিজে দেবেন; ওগুলো দেওয়ার পর আবার Confirm করলে আমি সাবমিটের ধাপ চালাবো।"},
 {id:"donorsearch",k:["দাতা কীভাবে খুঁজ","data kivabe khuj","donor search","খুঁজব কীভাবে","khujbo kivabe"],a:"হোমে গ্রুপের বাটন, জেলা, উপজেলা, নাম/এলাকা দিয়ে খুঁজতে পারবেন। কোনো ফিল্টার আগে থেকে সিলেক্ট করা থাকে না — নিজে বেছে নিতে হয়। আমাকে “O+ রক্তদাতা রংপুর” লিখলেও আমি আপনার দেওয়া গ্রুপ/জেলা দিয়ে তালিকা সাজিয়ে দেব।"},
 {id:"requesthow",k:["অনুরোধ কীভাবে","onurodh kivabe","request kivabe","রক্ত চাইব কীভাবে"],a:"জরুরি অনুরোধে রেজিস্ট্রেশন লাগে না। গ্রুপ, ব্যাগ, জেলা, হাসপাতাল, সমস্যা, কবে লাগবে, জরুরি অবস্থা, স্বজনের নাম ও মোবাইল লাগে। আমাকে “২ ব্যাগ রক্ত লাগবে” লিখুন — ধাপে ধাপে তথ্য নিয়ে সারাংশ দেখিয়ে জিজ্ঞেস করব সাবমিট করবো কিনা; Confirm করলেই আমি ফর্ম পূরণ করে সাবমিট করবো।"},
 {id:"registerhow",k:["রেজিস্ট্রেশন কীভাবে","registration kivabe","যুক্ত হব কীভাবে","jukto hobo kivabe","account khulbo kivabe"],a:"রেজিস্ট্রেশনে ধরন, নাম, মোবাইল, লিঙ্গ, জন্ম তারিখ, গ্রুপ, স্থায়ী জেলা/উপজেলা, অবস্থা, প্লাটিলেট ও গোপনীয়তা নিজে বেছে দিতে হয়। শেষে পাসওয়ার্ড তৈরি ও OTP আপনি নিজে ফর্মে দেবেন। আমাকে “রেজিস্ট্রেশন ফর্ম পূরণ করুন” লিখলে ধাপে ধাপে তথ্য নিয়ে সারাংশ দেখাবো; Confirm করলে ফর্মে বসাবো, তারপর পাসওয়ার্ড/সম্মতি/OTP আপনি ফর্মে দিয়ে আবার Confirm করলে আমি OTP পাঠানো ও অ্যাকাউন্ট তৈরির সাবমিট চালাবো।"},
 {id:"otp",k:["otp ase na","otp আসে না","কোড আসে না","code ase na","otp পাইনি","otp paini"],a:"OTP না এলে নম্বর ঠিক আছে কিনা দেখুন, কিছুক্ষণ অপেক্ষা করে আবার পাঠান। বারবার চেষ্টা করলে ঘণ্টায় ৩ বারের সীমা লাগতে পারে। OTP কোড কাউকে বলবেন না, চ্যাটেও দেবেন না — শুধু ফর্মে নিজে বসাবেন।"},
 {id:"password",k:["পাসওয়ার্ড ভুল","password vule","password bhule","forgot password","পাসওয়ার্ড মনে নেই"],a:"লগইন পেজে “পাসওয়ার্ড ভুলে গেছেন?” থেকে মোবাইল নম্বরে OTP নিয়ে নতুন পাসওয়ার্ড বসাতে পারবেন। পাসওয়ার্ড/OTP আমাকে বা কাউকে দেবেন না।"},
 {id:"verified",k:["verified কীভাবে","verified kivabe","যাচাই কীভাবে","jachai kivabe","ব্যাজ পাইনি","badge paini","verified badge","যাচাইকৃত ব্যাজ","verified hobo"],a:"রেজিস্ট্রেশনের পর অ্যাডমিন আগে ওয়েবসাইটে যোগ করেন — তখন প্রোফাইল দেখা যায়, কিন্তু Verified হয় না। এরপর প্রোফাইল থেকে Verified হওয়ার জন্য আবেদন করুন; অ্যাডমিন যাচাই করে Verified করলে টিক ও ব্যাজ আসবে। ব্যাজ রক্তদানের সংখ্যা অনুযায়ী জমতে থাকে।"},
 {id:"femalecontact",k:["মেয়ে দাতার নম্বর","meye datar number","নারী দাতা যোগাযোগ","female donor contact"],a:"মেয়ে রক্তদাতার নম্বর সরাসরি দেখানো হয় না। কার্ডে যোগাযোগ বাটনে নিজের নাম/নম্বর দিলে টিম/সমন্বয়ক যোগাযোগ করিয়ে দেবে।"},
 {id:"scam",k:["টাকা চাইছে","taka chaiche","অগ্রিম টাকা","ogrim taka","প্রতারণা","protarona","scam"],a:"⚠ রক্তের জন্য অগ্রিম টাকা চাইলে দেবেন না — এটি প্রতারণা হতে পারে। রক্তদান ফ্রি। এমন হলে কার্ডের “অভিযোগ জানান” দিয়ে জানান এবং টিমকে জানান।"},
 {id:"expiry",k:["অনুরোধ কতক্ষণ","onurodh kotokkhon","৪৮ ঘণ্টা","48 ghonta","expire"],a:"জরুরি অনুরোধ ৪৮ ঘণ্টা সক্রিয় থাকে, তারপর মেয়াদ শেষ হয়। রক্ত পেয়ে গেলে অনুরোধে দেওয়া মোবাইল নম্বর দিয়ে অনুরোধ বন্ধ করে দিন, যাতে দাতারা অযথা যোগাযোগ না করেন।"},
 {id:"close",k:["অনুরোধ বন্ধ","onurodh bondho","close request","রক্ত পেয়ে গেছি","rokto peye gechi"],a:"রক্ত পেয়ে গেলে অনুরোধ কার্ডে বন্ধ করার অপশনে অনুরোধের মোবাইল নম্বর দিয়ে বন্ধ করুন। নম্বর না মিললে বন্ধ হবে না।"},
 {id:"notfound",k:["দাতা পাচ্ছি না","data pacchi na","donor nai","donor pacchi na","রক্ত পাচ্ছি না","rokto pacchi na","donor pawa jacche na"],a:"দাতা না পেলে মিলে যায় এমন গ্রুপও দেখুন, পাশের জেলা খুঁজুন, আর জরুরি অনুরোধ পাঠান যাতে দাতারা সাড়া দিতে পারেন। হাসপাতাল/ব্লাড ব্যাংকেও খোঁজ নিন। গ্রুপ+জেলা লিখলে আমি তালিকা সাজিয়ে দিচ্ছি।"},
 {id:"crossmatch",k:["ক্রসম্যাচ","crossmatch","পরীক্ষা ছাড়া","porikkha chara"],a:"গ্রুপ মিললেও হাসপাতালে ক্রসম্যাচ পরীক্ষা ছাড়া রক্ত দেওয়া হয় না। চূড়ান্ত সিদ্ধান্ত হাসপাতাল/ব্লাড ব্যাংকের।"},
 {id:"interval",k:["কতদিন পর আবার","kotodin por abar","কয় মাস পর","koy mas por","gap koto"],a:"সাধারণত ছেলেরা ৯০ দিন পর, মেয়েরা ১২০ দিন পর আবার রক্ত দিতে পারেন। শরীরের অবস্থা অনুযায়ী ব্লাড ব্যাংক সিদ্ধান্ত নেবে।"},
 {id:"nextdate",k:["পরের রক্তদান কবে","porer roktodan kobe","next donation date","আবার কবে দিতে"],a:"শেষ রক্তদানের তারিখের সঙ্গে ছেলেদের ৯০ দিন, মেয়েদের ১২০ দিন যোগ করলেই পরের সম্ভাব্য তারিখ পাওয়া যায়। নির্দেশনা পেজে যোগ্যতা যাচাইয়েও হিসাব দেখা যায়।"},
 {id:"hemoglobin",k:["হিমোগ্লোবিন","hemoglobin","রক্ত কম","rokto kom","anemia"],a:"হিমোগ্লোবিন কম থাকলে রক্তদান করা যায় না — ব্লাড ব্যাংকে পরীক্ষা করে সিদ্ধান্ত হয়। নিজের রিপোর্ট নিয়ে ডাক্তারের পরামর্শ নিন; আমি রোগ নির্ণয় করতে পারি না।"},
 {id:"bpdiabetes",k:["ডায়াবেটিস","diabetes","রক্তচাপ","blood pressure","bp ache","প্রেসার"],a:"ডায়াবেটিস/রক্তচাপ থাকলেই সবসময় বাদ নয় — ওষুধ ও নিয়ন্ত্রণের উপর নির্ভর করে। রক্ত দেওয়ার আগে ব্লাড ব্যাংক/ডাক্তারকে জানান, তারাই সিদ্ধান্ত নেবেন।"},
 {id:"tattoomed",k:["ট্যাটু","tattoo","অ্যান্টিবায়োটিক","antibiotic","ওষুধ খাই","osudh khai","ওষুধ খাচ্ছি"],a:"ট্যাটু/পিয়ার্সিং বা কিছু ওষুধের পর নির্দিষ্ট সময় অপেক্ষা লাগতে পারে। কোন ওষুধ খাচ্ছেন তা ব্লাড ব্যাংককে জানান — না জানিয়ে রক্ত দেবেন না।"},
 {id:"fasting",k:["রোজা","roja","fasting","খালি পেটে রক্ত","khali pete rokto"],a:"খালি পেটে রক্ত দেওয়া ঠিক নয় — হালকা খাবার ও পানি খেয়ে আসুন। রোজা থাকলে ইফতারের পর দেওয়া নিরাপদ হতে পারে; শরীর বুঝে সিদ্ধান্ত নিন।"},
 {id:"pregnancy",k:["গর্ভবতী","gorvoboti","pregnan","সিজারের পর রক্ত দিতে","বাচ্চা হওয়ার পর"],a:"গর্ভাবস্থায় রক্ত দেওয়া যায় না। সন্তান জন্মের পর নির্দিষ্ট সময় অপেক্ষা লাগে — ডাক্তারের পরামর্শ ছাড়া দেবেন না।"},
 {id:"period",k:["পিরিয়ড","period","মাসিক চল","masik chol"],a:"মাসিক চলাকালীন রক্ত দেওয়া যাবে কিনা শরীরের অবস্থা ও হিমোগ্লোবিনের উপর নির্ভর করে। দুর্বল লাগলে দেবেন না, ব্লাড ব্যাংকের পরামর্শ নিন।"},
 {id:"aftercare",k:["রক্ত দেওয়ার পর","rokto deyar por","after donation","দেওয়ার পর কী"],a:"রক্ত দেওয়ার পর কিছুক্ষণ বিশ্রাম নিন, পানি/হালকা খাবার খান, সেদিন ভারী কাজ ও ভারী ব্যায়াম এড়িয়ে চলুন। মাথা ঘুরলে বসে/শুয়ে পড়ুন ও দায়িত্বে থাকা ব্যক্তিকে জানান।"},
 {id:"duration",k:["কতক্ষণ লাগে রক্ত","kotokkhon lage rokto","কত সময় লাগে","process koto"],a:"রক্ত নিতে সাধারণত ১০–১৫ মিনিট লাগে; পরীক্ষা ও বিশ্রামসহ পুরো প্রক্রিয়ায় আরও কিছু সময় ধরুন।"},
 {id:"infection",k:["সংক্রমণ","songkromon","infection","সুই নিরাপদ","needle safe","এইডস"],a:"ব্লাড ব্যাংকে একবার ব্যবহারের জীবাণুমুক্ত সুই/ব্যাগ ব্যবহার হয়, তাই দাতার সংক্রমণের ঝুঁকি থাকে না বললেই চলে। অপরিচিত জায়গায় রক্ত দেবেন না।"},
 {id:"plasma",k:["প্লাজমা","plasma"],a:"প্লাজমা রক্তের তরল অংশ। প্লাজমা/প্লাটিলেটের প্রয়োজন হলে অনুরোধের অতিরিক্ত তথ্যে স্পষ্ট লিখুন এবং হাসপাতালের নির্দেশনা মানুন।"},
 {id:"rare",k:["rare group","দুর্লভ গ্রুপ","durlov group","o negative pai na","নেগেটিভ পাচ্ছি না"],a:"নেগেটিভ গ্রুপ তুলনামূলক কম পাওয়া যায়। মিলে যায় এমন গ্রুপ দেখুন, পাশের জেলায় খুঁজুন, জরুরি অনুরোধ পাঠান এবং হাসপাতাল/ব্লাড ব্যাংকে আগেই জানান।"},
 {id:"thalassemia",k:["থ্যালাসেমিয়া","thalassemia","নিয়মিত রক্ত লাগে","niyomito rokto lage"],a:"থ্যালাসেমিয়া রোগীর নিয়মিত রক্ত লাগে। সম্মাননা পেজে নিয়মিত দাতা হওয়ার অপশন আছে; রোগীর পরিবার জরুরি অনুরোধও পাঠাতে পারে।"},
 {id:"dengue",k:["ডেঙ্গু","dengue"],a:"ডেঙ্গুতে অনেক সময় প্লাটিলেট লাগে। হাসপাতালের পরামর্শ অনুযায়ী অনুরোধে প্লাটিলেটের কথা স্পষ্ট লিখুন; দাতা খোঁজায় প্লাটিলেট ফিল্টার নিজে চালু করুন।"},
 {id:"campjoin",k:["ক্যাম্পে অংশ","camp e ongsho","camp join","ক্যাম্পে যাব"],a:"সম্মাননা পেজে ক্যাম্পের তালিকা ও অংশ নেওয়ার ফর্ম আছে। ক্যাম্প আগে থেকে সিলেক্ট থাকে না — নিজে বেছে নাম/মোবাইল দিয়ে নিশ্চিত করুন। ডেমো ক্যাম্প হলে তা ডেমো হিসেবেই দেখানো হয়।"},
 {id:"volunteer",k:["স্বেচ্ছাসেবী হব","swechasebi hobo","volunteer hobo","সমন্বয়ক হব","coordinator hobo"],a:"সমন্বয়ক পেজ থেকে জেলা নিজে বেছে স্বেচ্ছাসেবী/সমন্বয়ক আবেদন করা যায়। মেয়ে দাতার যোগাযোগ সমন্বয়কের মাধ্যমে হয়।"},
 {id:"ambulance",k:["অ্যাম্বুলেন্স","ambulance","999","৯৯৯","জরুরি নম্বর"],a:"জরুরি প্রয়োজনে ৯৯৯-এ কল করুন। সাইটে হাসপাতাল/অ্যাম্বুলেন্সের ডেমো নম্বর থাকলে তা নমুনা হিসেবে চিহ্নিত থাকে — যাচাই না করে সেই নম্বরে নির্ভর করবেন না।"},
 {id:"posterhow",k:["পোস্টার কীভাবে","poster kivabe","poster banabo"],a:"পোস্টার পেজে নাম, গ্রুপ, তারিখ, স্থান, ভাষা ও টেমপ্লেট নিজে বেছে পোস্টার বানানো যায়; কোনোটাই আগে থেকে সিলেক্ট থাকে না। রোগীর তথ্য পোস্টারে দেবেন না।"},
 {id:"idcard",k:["id card","আইডি কার্ড","donor card","দাতা কার্ড"],a:"রক্তদাতার প্রোফাইল থেকে ডোনার কার্ড/আইডি দেখা ও শেয়ার করার অপশন থাকলে সেখান থেকে নিতে পারবেন। কার্ড রক্তদানের প্রমাণ নয়, পরিচিতির জন্য।"},
 {id:"profileedit",k:["প্রোফাইল বদল","profile bodl","তথ্য বদল","tottho bodl","edit profile","profile edit","settings theke","প্রোফাইল এডিট"],a:"লগইন করে আমার প্রোফাইলের Settings থেকে জেলা, উপজেলা, এলাকা, বর্তমান ঠিকানা, শেষ রক্তদান ও গোপনীয়তা বদলানো যায়। সংরক্ষণের আগে নিজে বেছে নিতে হয়।"},
 {id:"pause",k:["বন্ধ রাখব","bondho rakhbo","pause","এখন পারব না প্রোফাইলে","unavailable korbo"],a:"প্রোফাইলে বর্তমান অবস্থা “এখন পারব না” বেছে দিলে দাতা তালিকায় প্রস্তুত হিসেবে দেখাবে না। আবার পারলে অবস্থা বদলে দিন।"},
 {id:"delete",k:["অ্যাকাউন্ট মুছ","account delete","তথ্য মুছ","data delete","delete korbo"],a:"নিজের তথ্য মুছে ফেলতে চাইলে প্রোফাইলের অপশন থাকলে সেখান থেকে, না থাকলে অ্যাডমিনের মাধ্যমে অনুরোধ করুন। মুছে ফেলার আগে নিশ্চিত হয়ে নিন — ব্যাজ/ইতিহাসও চলে যেতে পারে।"},
 {id:"demo",k:["demo data","ডেমো তথ্য","demo ki","নমুনা তথ্য"],a:"সাইট চালুর আগের পর্যায়ে ডেমো দাতা/অনুরোধ/পরিসংখ্যান ডেমো হিসেবে চিহ্নিত থাকে। ডেমো তথ্যকে প্রকৃত দাতা ভাববেন না। প্রকৃত যাচাইকৃত দাতা আলাদা করে বোঝা যায়।"},
 {id:"coverage",k:["কোন কোন জেলা","kon kon jela","coverage","কয় জেলা","koy jela"],a:"AH Blood Connect রংপুর বিভাগের ৮ জেলায়: রংপুর, দিনাজপুর, কুড়িগ্রাম, গাইবান্ধা, নীলফামারী, লালমনিরহাট, ঠাকুরগাঁও ও পঞ্চগড়।"},
 {id:"aboutalhera",k:["আলহেরা কী","al hera ki","alhera association","অ্যাসোসিয়েশন সম্পর্কে"],a:"AH Blood Connect হলো আলহেরা অ্যাসোসিয়েশনের একটি অঙ্গ সংগঠন — রংপুর বিভাগে স্বেচ্ছাসেবী রক্তদাতা নেটওয়ার্ক।"},
 {id:"dataprivacy",k:["তথ্য কোথায়","tottho kothay","data privacy","privacy policy","তথ্য ব্যবহার"],a:"নাম, গ্রুপ ও এলাকা দাতা তালিকায় দেখানো হয়; মোবাইল নম্বর আপনার বেছে দেওয়া গোপনীয়তা অনুযায়ী থাকে, মেয়ে দাতার নম্বর টিমের মাধ্যমে। বিস্তারিত Privacy Policy পেজে আছে।"},
 {id:"leaderboard",k:["leaderboard","সেরা দাতা","sera data","সম্মানিত রক্তদাতা"],a:"সম্মাননা পেজে ব্যাজের ধাপ ও সম্মানিত রক্তদাতাদের তালিকা দেখা যায়। ব্যাজ রক্তদানের সংখ্যা অনুযায়ী জমে, আগের ব্যাজ মুছে যায় না।"},
 {id:"specialbadge",k:["special badge","বিশেষ ব্যাজ","emergency responder","community hero"],a:"Emergency Responder, Community Hero, Hope Giver, Blood Donation Champion-এর মতো বিশেষ ব্যাজ অ্যাডমিন যাচাই করে দেন; নিজে থেকে পাওয়া যায় না।"},
 {id:"loginanywhere",k:["অন্য ফোনে লগইন","onno phone e login","login anywhere","যেকোনো ফোনে"],a:"মোবাইল নম্বর ও পাসওয়ার্ড দিয়ে যেকোনো ফোন/ব্রাউজার থেকে লগইন করা যায়। পাসওয়ার্ড কাউকে দেবেন না।"},
 {id:"duplicateaccount",k:["দুইটা অ্যাকাউন্ট","duita account","duplicate account","আবার রেজিস্ট্রেশন"],a:"এক নম্বরে একটি অ্যাকাউন্টই রাখুন। লগইন না হলে আগে পাসওয়ার্ড ভুলে গেছেন অপশন ব্যবহার করুন; তবু সমস্যা হলে অ্যাডমিনকে জানান।"},
 {id:"phonechange",k:["নম্বর বদল","number bodl","phone change","মোবাইল বদল"],a:"মোবাইল নম্বর বদলাতে হলে অ্যাডমিনের মাধ্যমে যাচাই করে বদলাতে হবে, কারণ লগইন ও OTP ওই নম্বরেই যায়।"},
 {id:"bloodbank",k:["ব্লাড ব্যাংক","blood bank","রক্ত কিনব","rokto kinbo"],a:"রক্ত কেনাবেচা করা উচিত নয়। হাসপাতাল/সরকারি ব্লাড ব্যাংকে খোঁজ নিন এবং পাশাপাশি এখানে দাতা খুঁজুন/অনুরোধ পাঠান। কেউ টাকা চাইলে সতর্ক থাকুন।"},
 {id:"replacement",k:["replacement donor","বদলি দাতা","রক্ত দিয়ে রক্ত"],a:"অনেক হাসপাতালে রোগীর জন্য বদলি দাতা চাওয়া হয়। পরিবার/বন্ধুদের মধ্যে গ্রুপ মিলিয়ে দাতা খুঁজুন এবং হাসপাতালের নিয়ম মানুন।"},
 {id:"loginhow",k:["login kivabe","লগইন কীভাবে","login korbo","লগইন করব","login hoy na","লগইন হয় না"],a:"লগইন হয় মোবাইল নম্বর আর রেজিস্ট্রেশনের সময় তৈরি করা পাসওয়ার্ড দিয়ে — OTP দিয়ে লগইন হয় না। লগইন পেজে নম্বর ও পাসওয়ার্ড দিন। পাসওয়ার্ড ভুলে গেলে ওই পেজের “পাসওয়ার্ড ভুলে গেছেন?” থেকে OTP নিয়ে নতুন পাসওয়ার্ড বসান। পাসওয়ার্ড/OTP চ্যাটে দেবেন না।"},
 {id:"registerotp",k:["otp keno","otp কেন","otp kokhon","otp কখন","otp diye login"],a:"OTP শুধু রেজিস্ট্রেশনের শেষ ধাপে মোবাইল নম্বর যাচাইয়ের জন্য। লগইন হয় নম্বর আর পাসওয়ার্ড দিয়ে। OTP কোড ১০ মিনিট পর্যন্ত কাজ করে; কাউকে কোড বলবেন না।"},
 {id:"reqstatus",k:["pending mane","অপেক্ষমাণ মানে","donor found mane","status mane","অবস্থা মানে"],a:"অনুরোধের অবস্থা: অপেক্ষমাণ (Pending) মানে দাতা খোঁজা হচ্ছে, Donor Found মানে দাতা পাওয়া গেছে, Completed মানে প্রয়োজন শেষ/বন্ধ, Expired মানে ৪৮ ঘণ্টা পার হয়ে মেয়াদ শেষ।"},
 {id:"reqshare",k:["share korbo","শেয়ার করব","whatsapp e pathabo","অনুরোধ শেয়ার"],a:"অনুরোধ কার্ডে WhatsApp শেয়ার ও কপি বাটন আছে। শেয়ার করার আগে রোগীর ব্যক্তিগত তথ্য যাচাই করে নিন; অচেনা নম্বর থেকে টাকা চাইলে দেবেন না।"},
 {id:"report",k:["অভিযোগ","ovijog","report korbo","ভুল তথ্য","vul tottho","fake donor"],a:"দাতার কার্ডে “অভিযোগ জানান” বাটন দিয়ে অভিযোগ পাঠাতে পারবেন। টাকা চাওয়া, ভুল নম্বর বা প্রতারণা হলে বিস্তারিত লিখুন; আপনার পরিচয় গোপন রাখা হবে।"},
 {id:"hospitals",k:["hospital kothay","হাসপাতাল কোথায়","hospital list","হাসপাতালের তালিকা","blood bank kothay"],a:"সম্মাননা পেজে জেলা নিজে বেছে হাসপাতালের তালিকা দেখা যায় — কোনো জেলা আগে থেকে সিলেক্ট থাকে না। সেখানে দেখানো ফোন নম্বর ডেমো/নমুনা হিসেবে চিহ্নিত; যাচাই না করে নির্ভর করবেন না। জরুরি প্রয়োজনে ৯৯৯।"},
 {id:"districts",k:["upazila list","উপজেলা তালিকা","kon kon upazila","কোন কোন উপজেলা","jela list"],a:"রংপুর বিভাগের ৮ জেলা: রংপুর, দিনাজপুর, কুড়িগ্রাম, গাইবান্ধা, নীলফামারী, লালমনিরহাট, ঠাকুরগাঁও ও পঞ্চগড়। প্রতিটি জেলার উপজেলা ফর্মে জেলা বেছে নিলে দেখা যায়; কোনোটাই আগে থেকে সিলেক্ট থাকে না।"},
 {id:"contactreal",k:["admin er number","অ্যাডমিনের নম্বর","office number","যোগাযোগের নম্বর","contact number dao"],a:"AH Blood Connect-এর যোগাযোগ: মোবাইল/WhatsApp 01700000000, ঠিকানা মিঠাপুকুর, রংপুর, Facebook: https://www.facebook.com/alheraassociationbd । জরুরি রক্ত লাগলে অনুরোধ ফর্মই সবচেয়ে দ্রুত পথ; জাতীয় জরুরি নম্বর ৯৯৯। Developer-এর তথ্য আলাদা পেজে আছে: /developer/"},
 {id:"donorcontact",k:["donor er number","দাতার নম্বর","number kivabe pabo","যোগাযোগ করব কীভাবে","call korbo kivabe"],a:"ছেলে দাতা গোপনীয়তায় অনুমতি দিলে কার্ডে যোগাযোগ বাটনে নম্বর দেখা যায়। মেয়ে দাতা বা গোপন বেছে দেওয়া দাতার ক্ষেত্রে নম্বর সরাসরি দেখানো হয় না — কার্ডের যোগাযোগ ফর্মে নিজের নাম/নম্বর দিলে টিম যোগাযোগ করিয়ে দেবে।"},
 {id:"launch",k:["launch kobe","চালু হবে কবে","public launch","site live","সাইট চালু"],a:"সাইট এখনো চালুর আগের পর্যায়ে (Demo Mode) আছে। ডেমো দাতা/অনুরোধ নমুনা হিসেবে চিহ্নিত থাকে। প্রকৃত যাচাইকৃত দাতা তৈরি হলে ডেমো বন্ধ করে চালু করা হবে — নির্দিষ্ট তারিখ আমি জানি না।"},
 {id:"ageweight",k:["boyos koto lagbe","বয়স কত লাগবে","ojon koto lagbe","ওজন কত লাগবে","minimum age","minimum weight"],a:"সাধারণভাবে বয়স ১৮–৬০ বছর এবং ওজন কমপক্ষে ৪৫–৫০ কেজি লাগে। ১৮ বছরের কম হলে এখন রক্ত দেওয়া যাবে না। চূড়ান্ত সিদ্ধান্ত ব্লাড ব্যাংক/ডাক্তারের।"},
 {id:"symptom",k:["pet betha","পেট ব্যথা","matha betha","মাথা ব্যথা","ki osudh khabo","কী ওষুধ খাব","rog ki","রোগ কী"],a:"দুঃখিত, আমি রোগ নির্ণয় বা ওষুধের পরামর্শ দিতে পারি না। শরীর খারাপ লাগলে ডাক্তারের পরামর্শ নিন; জরুরি হলে ৯৯৯-এ কল করুন বা কাছের হাসপাতালে যান। আমি শুধু এই সাইট ও রক্তদানের সাধারণ তথ্য দিয়ে সাহায্য করতে পারি।"}

];
function kbMatch(low){
 var q=canonicalize(low),best=null,bestScore=0;
 KB.forEach(function(e){var score=0;e.k.forEach(function(k){var ck=canonicalize(k);if(q.indexOf(ck)>-1)score+=ck.length;});if(score>bestScore){bestScore=score;best=e;}});
 return bestScore>=4?best:null;
}

if(typeof module!=="undefined"&&module.exports){module.exports={parse:parse,parseGroup:parseGroup,parseDistrict:parseDistrict,parseUpazila:parseUpazila,parseAge:parseAge,parseWeight:parseWeight,extractDetails:extractDetails,missingFields:missingFields,flowSummary:flowSummary,parseBags:parseBags,parsePhone:parsePhone,kbMatch:kbMatch,KB:KB,FLOW_FIELDS:FLOW_FIELDS,DISTRICT_UPAZILAS:DISTRICT_UPAZILAS,upazilaInDistrict:upazilaInDistrict,isConfirmText:isConfirmText,isCancelText:isCancelText,isEditText:isEditText,validateRequestData:validateRequestData,buildRequestPayload:buildRequestPayload,requestFingerprint:requestFingerprint,createEmergencySubmitter:createEmergencySubmitter,registerSecretState:registerSecretState,registerOtpState:registerOtpState,parseDateAny:parseDateAny,parseDateDetailed:parseDateDetailed,parseNeededWhen:parseNeededWhen,parseTimeAny:parseTimeAny,canonicalize:canonicalize,dhakaTodayStr:dhakaTodayStr,requestNeededAt:requestNeededAt,editDist:editDist};return;}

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
 '<div class="ah-asst-head"><span class="ava">🩸</span><span><b>AH Helper</b><small>AH Blood Connect-এর AI Assistant</small></span>'+
 '<button type="button" data-close aria-label="বন্ধ করুন">✕</button></div>'+
 '<div class="ah-asst-msgs" data-msgs></div>'+
 '<div class="ah-asst-quick">'+
 ["২ ব্যাগ রক্ত লাগবে","O+ রক্তদাতা রংপুর","রেজিস্ট্রেশন ফর্ম পূরণ করুন","ব্যাজ কীভাবে পাব","রক্ত দিতে পারব কি","OTP আসে না কী করব"].map(function(q){return '<button type="button" data-q="'+q+'">'+q+'</button>';}).join("")+
 '</div>'+
 '<form class="ah-asst-form"><input data-in type="text" placeholder="লিখুন: O+ রক্ত লাগবে রংপুরে" aria-label="প্রশ্ন লিখুন" autocomplete="off"><button type="submit">পাঠান</button></form>';
document.body.appendChild(fab);document.body.appendChild(panel);
var msgs=panel.querySelector("[data-msgs]"), input=panel.querySelector("[data-in]");
var quickBar=panel.querySelector(".ah-asst-quick");
function setQuickVisible(v){if(quickBar)quickBar.style.display=v?"":"none";}

function addMsg(text,who){
 var d=document.createElement("div");d.className="ah-asst-msg "+(who||"bot");d.textContent=text;
 msgs.appendChild(d);msgs.scrollTop=msgs.scrollHeight;return d;
}
function addActions(list){
 if(!list||!list.length)return;
 /* ager prompt-er button stale: soriye dao, nahole purono "বাদ দিন"/confirm click hoye jay */
 msgs.querySelectorAll(".ah-asst-acts").forEach(function(w){w.remove();});
 var wrap=document.createElement("div");wrap.className="ah-asst-acts";
 list.forEach(function(a){
  var b=document.createElement("button");b.type="button";b.textContent=a.label;if(a.primary)b.className="primary";
  b.addEventListener("click",function(){wrap.remove();a.run();});wrap.appendChild(b);
 });
 msgs.appendChild(wrap);msgs.scrollTop=msgs.scrollHeight;
}
function go(path){location.href=prefix+path;}
function scrollToId(id){var el=document.getElementById(id);if(el){el.scrollIntoView({behavior:"smooth",block:"start"});return true;}return false;}

/* count ready donors from site data when available (home/activities pages) */
function donorCount(group,district,upazila){
 try{
  if(typeof state==="undefined"||!state.donors)return null;
  var list=state.donors.filter(function(d){
   if(group&&d.group!==group)return false;
   if(district&&d.district!==district)return false;
   if(upazila&&d.upazila!==upazila)return false;
   return typeof eligibility==="function"?eligibility(d).ready:true;
  });
  return {n:list.length,demo:list.some(function(d){return d.demo;})};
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
 /* ready filter only if user manually selects it */
 scrollToId("donors");
}
/* ---- conversational flow: collect -> summary -> ask confirm -> submit ----
   No submit ever happens before the user's explicit Confirm. */
var flow=null;
var demoModePromise=null;
function demoMode(){
 if(demoModePromise)return demoModePromise;
 var cfg=window.AH_CONFIG||{};
 if(cfg.DEMO_MODE===false){demoModePromise=Promise.resolve(false);return demoModePromise;}
 if(!cfg.SUPABASE_URL||!cfg.SUPABASE_ANON_KEY){demoModePromise=Promise.resolve(true);return demoModePromise;}
 demoModePromise=fetch(cfg.SUPABASE_URL+"/rest/v1/notices?select=title,body&active=eq.true",
  {headers:{apikey:cfg.SUPABASE_ANON_KEY,Authorization:"Bearer "+cfg.SUPABASE_ANON_KEY}})
  .then(function(r){return r.ok?r.json():[];})
  .then(function(notices){
   var dm=(notices||[]).filter(function(n){return n.title==="__AH_DEMO_MODE__";})[0];
   return dm?String(dm.body).toLowerCase()!=="off":true;
  }).catch(function(){return true;});
 return demoModePromise;
}
var emergencySubmitter=createEmergencySubmitter({
 fetch:function(url,opts){return window.fetch(url,opts);},
 config:function(){return window.AH_CONFIG||{};},
 storageGet:function(k){try{return sessionStorage.getItem(k);}catch(e){return null;}},
 storageSet:function(k,v){try{sessionStorage.setItem(k,v);}catch(e){}},
 isDemo:demoMode
});
function setField(form,name,value){
 if(value===undefined||value===""||value===null)return;
 var el=form.querySelector('[name="'+name+'"]');if(!el)return;
 if(el.type==="checkbox"){el.checked=!!value;}
 else if(el.type==="radio"){form.querySelectorAll('[name="'+name+'"]').forEach(function(r){r.checked=r.value===value;});return;}
 else el.value=value;
 el.dispatchEvent(new Event("input",{bubbles:true}));
 el.dispatchEvent(new Event("change",{bubbles:true}));
}
function requestNote(data){return requestNoteText(data);}
function applyRequestData(data){
 if(!onHome)return false;
 var form=document.getElementById("emergency");if(!form)return false;
 ["group","bags","priority","district","hospital","reason","when"].forEach(function(k){setField(form,k,data[k]);});
 setField(form,"upazila",data.upazila);
 setField(form,"patientWeight",data.patientWeight);
 setField(form,"date",data.date);
 setField(form,"contactName",data.contactName);setField(form,"phone",data.phone);
 var note=requestNote(data);if(note)setField(form,"note",note);
 scrollToId("emergency");
 return true;
}
function applyRegisterData(data){
 var form=document.getElementById("registerForm");
 if(!form){
  try{sessionStorage.setItem("ahAsstRegisterData",JSON.stringify(data));
      sessionStorage.setItem("ahAsstRegisterStage","secrets");}catch(e){}
  go("register/");return false;
 }
 if(data.role)form.querySelectorAll('[name="role"]').forEach(function(r){r.checked=r.value===data.role;r.dispatchEvent(new Event("change",{bubbles:true}));});
 ["name","phone","gender","dob","group","district","area","prevCount","availability","platelet","currentCity","currentArea","privacy"].forEach(function(k){setField(form,k,data[k]);});
 if(data.last){var p=data.last.split("-");setField(form,"last",p[2]+"/"+p[1]+"/"+p[0]);}
 if(data.neverDonated)setField(form,"neverDonated",true);
 if(data.lastUnknown&&!data.neverDonated)setField(form,"lastUnknown",true);
 if(data.sameCurrent)setField(form,"sameCurrent",true);
 else if(data.currentCity){var sc=form.querySelector('[name="sameCurrent"]');if(sc){sc.checked=false;sc.dispatchEvent(new Event("change",{bubbles:true}));setField(form,"currentCity",data.currentCity);setField(form,"currentArea",data.currentArea);}}
 setTimeout(function(){setField(form,"upazila",data.upazila);},80);
 /* password, consent, OTP intentionally never filled or read into chat */
 form.scrollIntoView({behavior:"smooth",block:"start"});
 return true;
}
function openRequest(p){startFlow("request",p&&p.text?p.text:"");}
function sanitizeFlow(){
 var d=flow.data;
 if(d.upazila&&d.district&&!upazilaInDistrict(d.upazila,d.district)){
  addMsg("“"+d.upazila+"” উপজেলা "+d.district+" জেলায় নেই। সঠিক উপজেলা আবার লিখুন।");
  delete d.upazila;delete flow.skipped.upazila;
 }
 if(flow.type==="register"&&d.dob){
  var age=Math.floor((Date.now()-new Date(d.dob+"T00:00:00"))/(365.25*86400000));
  if(age<18||(d.role&&d.role!=="receiver"&&age>60)){
   addMsg(age<18?"বয়স ১৮ বছরের কম হলে রেজিস্ট্রেশন করা যাবে না। সঠিক জন্ম তারিখ আবার লিখুন।":"রক্তদাতা হিসেবে বয়স ৬০ বছরের বেশি হলে রেজিস্ট্রেশন করা যাবে না। সঠিক জন্ম তারিখ আবার লিখুন।");
   delete d.dob;
  }
 }
 if(flow.type==="request"&&d.date&&diffDaysStr(d.date,dhakaTodayStr())<0){
  addMsg("“"+d.date+"” তারিখটা পার হয়ে গেছে। আজ ("+dhakaTodayStr()+") বা পরের তারিখ লিখুন, অথবা বাটন থেকে বেছে নিন।");
  delete d.date;delete d.when;delete d.time;
 }
}
function showConfirmActions(){
 if(!flow)return;
 if(flow.type==="request"){
  addActions([
   {label:"✓ Confirm — Submit করুন",primary:true,run:confirmFlow},
   {label:"✎ Edit",run:editFlow},
   {label:"✕ Cancel",run:cancelFlow}]);
 }else{
  addActions([
   {label:"✓ Confirm — Form-এ বসান",primary:true,run:confirmFlow},
   {label:"✎ Edit",run:editFlow},
   {label:"✕ Cancel",run:cancelFlow}]);
 }
}
function editFlow(){
 if(!flow||flow.stage==="submitting")return;
 flow.stage="confirm";
 addMsg("কোন তথ্য বদলাবেন? ঠিক তথ্যটা লিখুন — যেমন: “হাসপাতাল রংপুর মেডিকেল”, “জেলা দিনাজপুর”, “মোবাইল 01712345678”। বদলানোর পর আবার সারাংশ দেখিয়ে Confirm চাইবো; Confirm-এর আগে সাবমিট হবে না।");
 showConfirmActions();
}
function optBtn(label,value,extra){
 return{label:label,run:function(){
  if(!flow)return;
  if(extra)extra();
  else flow.data[flow.current]=value;
  delete flow.skipped[flow.current];
  promptNext();
 }};
}
function skipBtn(k){return{label:"বাদ দিন",run:function(){flow.skipped[k]=true;promptNext();}};}
/* Step-specific option buttons. Nothing is pre-selected: a tap is the
   user's own choice, and typing (incl. typos) always still works. */
function stepOptions(field){
 var k=field.k,opts=[];
 if(k==="group")opts=["O+","O-","A+","A-","B+","B-","AB+","AB-"].map(function(g){return optBtn(g,g);});
 else if(k==="bags")opts=["1","2","3","4","5+"].map(function(b){return optBtn(b+" ব্যাগ",b);});
 else if(k==="district")opts=DISTRICTS_BN.map(function(d){return optBtn(d,d);});
 else if(k==="upazila"){
  var list=flow.data.district?(DISTRICT_UPAZILAS[flow.data.district]||[]):[];
  opts=list.map(function(u){return optBtn(u,u);});
 }
 else if(k==="reason")opts=["সিজার / প্রসব","অপারেশন","দুর্ঘটনা","থ্যালাসেমিয়া","ক্যান্সার / কেমোথেরাপি","অন্যান্য"].map(function(r){return optBtn(r,r);});
 else if(k==="when")opts=[
  optBtn("আজই","আজই লাগবে",function(){var nw=parseNeededWhen("আজই");flow.data.when=nw.when;flow.data.date=nw.date;delete flow.data.time;}),
  optBtn("আগামীকাল","আগামীকাল লাগবে",function(){var nw=parseNeededWhen("আগামীকাল");flow.data.when=nw.when;flow.data.date=nw.date;delete flow.data.time;}),
  optBtn("২–৩ দিনের মধ্যে","২–৩ দিনের মধ্যে",function(){flow.data.when="২–৩ দিনের মধ্যে";delete flow.data.date;delete flow.data.time;}),
  {label:"তারিখ লিখবো",run:function(){
    addMsg("তারিখ লিখুন — যেমন: 25-12-26, 25/12/2026, ২৫-১২-২৬। সময় থাকলে লিখুন বিকাল 5টা। ভুল হলে আমি বুঝিয়ে আবার বাটন দেখাবো।");
    showWhenOptions();input.focus();
  }}];
 else if(k==="priority")opts=[optBtn("খুব জরুরি","urgent"),optBtn("সাধারণ","normal")];
 else if(k==="role")opts=[optBtn("রক্তদাতা","donor"),optBtn("রক্তগ্রহীতা","receiver"),optBtn("উভয়ই","both")];
 else if(k==="gender")opts=[optBtn("Male","male"),optBtn("Female","female")];
 else if(k==="prevCount")opts=[
  optBtn("এর আগে দেই নাই","",function(){flow.data.neverDonated=true;delete flow.data.prevCount;}),
  optBtn("১ বার","1"),optBtn("২ বার","2"),optBtn("৩ বার","3"),optBtn("৪ বার","4"),optBtn("৫ বার","5")];
 else if(k==="last")opts=[{label:"সঠিক মনে নেই",run:function(){flow.data.lastUnknown=true;delete flow.data.last;promptNext();}}];
 else if(k==="availability")opts=[optBtn("রক্ত দিতে আগ্রহী","available"),optBtn("এখন দিতে পারব না","unavailable"),optBtn("নিশ্চিত নই","not_confirmed")];
 else if(k==="platelet")opts=[optBtn("প্লাটিলেট হ্যাঁ","yes"),optBtn("প্লাটিলেট না","no")];
 else if(k==="privacy")opts=[optBtn("প্রয়োজনের সময় দেখতে পাবেন","need"),optBtn("নম্বর গোপন থাকুক","hidden")];
 else if(k==="currentCity")opts=[optBtn("স্থায়ী ঠিকানাতেই আছি","",function(){flow.data.sameCurrent=true;delete flow.data.currentCity;})];
 if(field.optional)opts.push(skipBtn(k));
 return opts;
}
function showWhenOptions(){
 var f=FLOW_FIELDS.request.filter(function(x){return x.k==="when";})[0];
 addActions(stepOptions(f));
}
function promptNext(){
 if(!flow)return;
 setQuickVisible(false);
 sanitizeFlow();
 var miss=missingFields(flow.type,flow.data,flow.skipped);
 if(!miss.length){flow.stage="confirm";
  if(flow.type==="request"){
   addMsg("সব তথ্য নেওয়া হয়েছে। তথ্যগুলো দেখে নিন:\n\n"+flowSummary(flow.type,flow.data)+
    "\n\nএখন কি সাবমিট করবো? Confirm করলেই আমি ফর্ম পূরণ করে জরুরি অনুরোধ সাবমিট করবো। Confirm-এর আগে সাবমিট হবে না।");
  }else{
   addMsg("সব তথ্য নেওয়া হয়েছে। তথ্যগুলো দেখে নিন:\n\n"+flowSummary(flow.type,flow.data)+
    "\n\nএখন কি এই তথ্য রেজিস্ট্রেশন ফর্মে বসাবো? Confirm করলে ফর্মে বসাবো। এরপর পাসওয়ার্ড ও সম্মতি আপনি ফর্মে নিজে দিয়ে আবার Confirm করলে আমি OTP পাঠাবো; OTP ফর্মে বসিয়ে শেষ Confirm করলে অ্যাকাউন্ট তৈরির সাবমিট চালাবো।");
  }
  showConfirmActions();
  return;
 }
 flow.current=miss[0].k;
 addMsg(miss[0].ask+"\n(বাটনে চাপ দিলেও হবে, লিখলেও হবে — একসাথে অনেক তথ্যও লিখতে পারেন। বাতিল করতে “বাতিল” লিখুন।)");
 var opts=stepOptions(miss[0]);
 if(opts.length)addActions(opts);
}
function startFlow(type,text){
 flow={type:type,data:extractDetails(text||"",type),skipped:{},stage:"collect",current:null,attempts:{}};setQuickVisible(false);
 if(type==="request")addMsg("ঠিক আছে, তথ্য ধাপে ধাপে নিচ্ছি। সব তথ্য নেওয়ার পর সারাংশ দেখিয়ে জিজ্ঞেস করবো সাবমিট করবো কিনা — Confirm করলেই ফর্ম পূরণ করে সাবমিট করবো, আগে নয়। রেজিস্ট্রেশন লাগবে না, অনুরোধ ৪৮ ঘণ্টা সক্রিয় থাকে।\n⚠ রক্তের জন্য কেউ টাকা চাইলে দেবেন না।");
 else addMsg("ঠিক আছে, রেজিস্ট্রেশনের তথ্য ধাপে ধাপে নিচ্ছি। সব তথ্য নেওয়ার পর সারাংশ দেখিয়ে Confirm চাইবো। পাসওয়ার্ড, সম্মতি আর OTP আপনি নিজে ফর্মে দেবেন — চ্যাটে কখনো পাসওয়ার্ড/OTP দেবেন না।");
 promptNext();
}
function cancelFlow(){
 if(flow&&(flow.stage==="submitting"||flow.stage==="submittingOtp"||flow.stage==="submittingFinal")){
  addMsg("সাবমিট চলছে — শেষ হওয়া পর্যন্ত অপেক্ষা করুন, যাতে duplicate না হয়।");return;
 }
 flow=null;setQuickVisible(true);
 try{sessionStorage.removeItem("ahAsstRegisterData");sessionStorage.removeItem("ahAsstRegisterStage");
     sessionStorage.removeItem("ahAsstRequestSubmitData");}catch(e){}
 addMsg("বাতিল করা হয়েছে। আমি সাবমিট করিনি। আর কিছু লাগলে লিখুন।");
}
function confirmFlow(){
 if(!flow||flow.stage==="submitting")return;
 if(flow.type==="request"){submitRequestFlow();return;}
 /* registration: first Confirm only fills non-secret fields */
 flow.stage="awaitingSecrets";
 if(!applyRegisterData(flow.data))return; /* navigating to /register/ */
 promptRegisterSecrets();
}
function submitRequestFlow(){
 if(!flow||flow.type!=="request"||flow.stage==="submitting")return;
 if(!onHome){
  /* Fill the real form on home, then submit there with the Confirm
     already given — no second Confirm, no submit before this point. */
  try{sessionStorage.setItem("ahAsstRequestSubmitData",JSON.stringify(flow.data));}catch(e){}
  addMsg("Confirm পেয়েছি। হোমে জরুরি ফর্মে তথ্য বসিয়ে সাবমিট করছি…");
  go("#emergency");return;
 }
 flow.stage="submitting";
 applyRequestData(flow.data);
 addMsg("Confirm পেয়েছি। ফর্ম পূরণ করে জরুরি অনুরোধ সাবমিট করছি…");
 var data=flow.data;
 emergencySubmitter.submit(data).then(function(result){
  if(!flow||flow.data!==data)return;
  if(result.ok){
   flow=null;setQuickVisible(true);
   var form=document.getElementById("emergency");
   if(form){form.reset();}
   try{document.dispatchEvent(new CustomEvent("ah:request-submitted",{detail:{row:result.row||null,data:data}}));}catch(e){}
   if(result.duplicate){
    addMsg("একই জরুরি অনুরোধ আগেই প্রকাশিত আছে — duplicate সাবমিট করিনি। অনুরোধটি ৪৮ ঘণ্টা সক্রিয় থাকবে। রক্ত পেয়ে গেলে মোবাইল নম্বর দিয়ে অনুরোধ বন্ধ করে দিন।");
   }else{
    addMsg("✓ জরুরি অনুরোধ সাবমিট হয়েছে এবং প্রকাশিত হয়েছে। অনুরোধটি ৪৮ ঘণ্টা সক্রিয় থাকবে।"+
     (result.demo?"\nDemo Mode চালু থাকলেও এটি fake submit নয় — আপনার প্রকৃত অনুরোধ backend-এ প্রকাশিত হয়েছে।":"")+
     (result.truncated?"\nঅতিরিক্ত তথ্যের কিছু অংশ জায়গার অভাবে রাখা যায়নি।":"")+
     "\nরক্ত পেয়ে গেলে মোবাইল নম্বর দিয়ে অনুরোধ বন্ধ করে দিন। ⚠ রক্তের জন্য কেউ টাকা চাইলে দেবেন না।");
   }
   scrollToId("urgent");
  }else{
   flow.stage="failed";
   addMsg("সাবমিট হয়নি। "+(result.message||"আবার চেষ্টা করুন।")+
    "\nআবার চেষ্টা করলে আগের সাবমিট পৌঁছে থাকলে duplicate পাঠাবো না।");
   addActions([
    {label:"↻ আবার চেষ্টা করুন",primary:true,run:confirmFlow},
    {label:"✎ Edit",run:editFlow},
    {label:"✕ Cancel",run:cancelFlow}]);
  }
 });
}
/* ---- registration secret stages: user types secrets in the form only ---- */
function regFormEl(name){
 var form=document.getElementById("registerForm");
 return form?form.querySelector('[name="'+name+'"]'):null;
}
function currentRegStep(){
 var panel=document.querySelector('#registerForm .ms-panel.on');
 return panel?parseInt(panel.getAttribute("data-step"),10)||1:1;
}
function goToRegisterField(name){
 panel.classList.remove("open");
 var el=regFormEl(name);
 if(el){el.scrollIntoView({behavior:"smooth",block:"center"});setTimeout(function(){el.focus();},300);}
}
function promptRegisterSecrets(){
 if(!flow)return;
 flow.stage="awaitingSecrets";
 addMsg("ফর্মে আপনার দেওয়া তথ্য বসিয়ে দিলাম। এখন ফর্মে নিজে পাসওয়ার্ড দুইবার দিন এবং সম্মতিতে টিক দিন। পাসওয়ার্ড চ্যাটে দেবেন না।\nহয়ে গেলে AH Helper খুলে Confirm চাপুন — আমি OTP পাঠাবো। Confirm-এর আগে OTP পাঠাবো না।");
 addActions([
  {label:"⌄ ফর্মে পাসওয়ার্ড দিন",run:function(){goToRegisterField("password");}},
  {label:"✓ Confirm — OTP পাঠান",primary:true,run:confirmRegisterOtp},
  {label:"✎ Edit",run:editFlow},
  {label:"✕ Cancel",run:cancelFlow}]);
 var pw=regFormEl("password");if(pw)setTimeout(function(){pw.focus();},250);
}
function promptRegisterOtp(){
 if(!flow)return;
 flow.stage="awaitingOtp";
 addMsg("OTP পাঠানো হয়েছে। SMS-এর কোডটি ফর্মের OTP ঘরে নিজে বসান — চ্যাটে কোড দেবেন না।\nবসানো হয়ে গেলে AH Helper খুলে Confirm চাপুন — আমি অ্যাকাউন্ট তৈরির সাবমিট চালাবো।");
 addActions([
  {label:"⌄ ফর্মে OTP বসান",run:function(){goToRegisterField("otpCode");}},
  {label:"✓ Confirm — অ্যাকাউন্ট তৈরি করুন",primary:true,run:confirmRegisterFinal},
  {label:"✎ Edit",run:editFlow},
  {label:"✕ Cancel",run:cancelFlow}]);
 var otp=regFormEl("otpCode");if(otp)setTimeout(function(){otp.focus();},250);
}
function waitRegisterOutcome(check,timeoutMs){
 return new Promise(function(resolve){
  var started=Date.now();
  (function poll(){
   var out=null;
   try{out=check();}catch(e){}
   if(out){resolve(out);return;}
   if(Date.now()-started>timeoutMs){resolve("timeout");return;}
   setTimeout(poll,250);
  })();
 });
}
function regAlertText(){
 var a=document.getElementById("regAlert");
 return a&&a.classList.contains("on")?a.textContent.trim():"";
}
function confirmRegisterOtp(){
 if(!flow||flow.stage==="submittingOtp"||flow.stage==="submittingFinal")return;
 var pw=regFormEl("password"),pw2=regFormEl("password2"),consent=regFormEl("consent");
 if(!pw||!pw2||!consent){addMsg("রেজিস্ট্রেশন ফর্মটা খুঁজে পাচ্ছি না। পেজটা আবার খুলুন।");return;}
 /* only lengths / match boolean / consent boolean are inspected;
    the password values are never copied, stored, or logged */
 var state=registerSecretState({
  passwordLength:pw.value.length,
  passwordsMatch:pw.value.length>=6&&pw.value===pw2.value,
  consent:!!consent.checked});
 if(!state.ready){
  if(state.missing.indexOf("password")>-1){addMsg("ফর্মে কমপক্ষে ৬ অক্ষরের পাসওয়ার্ড দিন, তারপর Confirm চাপুন।");pw.focus();}
  else if(state.missing.indexOf("password2")>-1){addMsg("দুইবার দেওয়া পাসওয়ার্ড এক নয়। ফর্মে ঠিক করে আবার Confirm চাপুন।");pw2.focus();}
  else{addMsg("ফর্মে সম্মতিতে টিক দিন, তারপর Confirm চাপুন।");consent.focus();}
  addActions([
   {label:"✓ Confirm — OTP পাঠান",primary:true,run:confirmRegisterOtp},
   {label:"✎ Edit",run:editFlow},
   {label:"✕ Cancel",run:cancelFlow}]);
  return;
 }
 if(currentRegStep()===5){promptRegisterOtp();return;}
 flow.stage="submittingOtp";
 addMsg("Confirm পেয়েছি। OTP পাঠাচ্ছি…");
 var guard=0;
 while(currentRegStep()<4&&guard++<4){
  var before=currentRegStep(),next=document.getElementById("regNext");
  if(!next)break;
  next.click();
  if(currentRegStep()===before)break;
 }
 if(currentRegStep()<4){
  flow.stage="awaitingSecrets";
  addMsg("ফর্মের কোনো তথ্যে সমস্যা আছে — লাল লেখাটা দেখে ঠিক করুন, তারপর আবার Confirm চাপুন। OTP পাঠাইনি।");
  addActions([
   {label:"✓ Confirm — OTP পাঠান",primary:true,run:confirmRegisterOtp},
   {label:"✎ Edit",run:editFlow},
   {label:"✕ Cancel",run:cancelFlow}]);
  return;
 }
 var submitBtn=document.getElementById("regSubmit");
 var alertBefore=regAlertText();
 if(submitBtn)submitBtn.click();
 waitRegisterOutcome(function(){
  if(currentRegStep()===5)return "otp";
  var alert=regAlertText();
  if(alert&&alert!==alertBefore&&submitBtn&&!submitBtn.disabled)return "fail";
  return null;
 },30000).then(function(out){
  if(!flow)return;
  if(out==="otp"){promptRegisterOtp();return;}
  flow.stage="awaitingSecrets";
  addMsg(out==="timeout"
   ?"OTP পাঠানো হয়েছে কিনা নিশ্চিত হতে পারলাম না। SMS এসেছে কিনা দেখুন; ফর্মে OTP ধাপ দেখালে কোড বসিয়ে Confirm চাপুন, না হলে আবার চেষ্টা করুন।"
   :"OTP পাঠানো হয়নি। "+(regAlertText()||"তথ্য দেখে আবার চেষ্টা করুন।"));
  addActions([
   {label:"↻ আবার চেষ্টা করুন",primary:true,run:confirmRegisterOtp},
   {label:"✎ Edit",run:editFlow},
   {label:"✕ Cancel",run:cancelFlow}]);
 });
}
function confirmRegisterFinal(){
 if(!flow||flow.stage==="submittingFinal")return;
 var otp=regFormEl("otpCode");
 if(!otp){addMsg("রেজিস্ট্রেশন ফর্মটা খুঁজে পাচ্ছি না। পেজটা আবার খুলুন।");return;}
 var digits=bnNum(otp.value).replace(/\D/g,"");
 var state=registerOtpState({otpLength:digits.length,otpDigits:/^\d+$/.test(digits)});
 if(!state.ready){
  addMsg("ফর্মের OTP ঘরে SMS-এর ৬ সংখ্যার কোডটি বসান, তারপর Confirm চাপুন। কোড চ্যাটে দেবেন না।");
  otp.focus();
  addActions([
   {label:"✓ Confirm — অ্যাকাউন্ট তৈরি করুন",primary:true,run:confirmRegisterFinal},
   {label:"✕ Cancel",run:cancelFlow}]);
  return;
 }
 flow.stage="submittingFinal";
 addMsg("Confirm পেয়েছি। অ্যাকাউন্ট তৈরির সাবমিট চালাচ্ছি…");
 var submitBtn=document.getElementById("regSubmit");
 var sawBusy=false;
 if(submitBtn)submitBtn.click();
 waitRegisterOutcome(function(){
  var success=document.getElementById("regSuccess");
  if(success&&success.classList.contains("on"))return "success";
  var otpErr=document.querySelector('[data-err="otpCode"]');
  if(otpErr&&otpErr.classList.contains("on")&&otpErr.textContent.trim())return "fail";
  if(regAlertText())return "fail";
  if(submitBtn&&submitBtn.disabled)sawBusy=true;
  if(sawBusy&&submitBtn&&!submitBtn.disabled&&currentRegStep()===5)return "fail";
  return null;
 },30000).then(function(out){
  if(out==="success"){
   flow=null;setQuickVisible(true);
   try{sessionStorage.removeItem("ahAsstRegisterData");sessionStorage.removeItem("ahAsstRegisterStage");}catch(e){}
   addMsg("✓ রেজিস্ট্রেশন সাবমিট হয়েছে, অ্যাকাউন্ট তৈরি হয়েছে। আপনার প্রোফাইলে নিয়ে যাওয়া হচ্ছে। অ্যাডমিন যাচাইয়ের পর verified ব্যাজ মিলবে।");
   return;
  }
  if(!flow)return;
  flow.stage="awaitingOtp";
  var otpErr=document.querySelector('[data-err="otpCode"]');
  var detail=(otpErr&&otpErr.textContent.trim())||regAlertText();
  addMsg(out==="timeout"
   ?"সাবমিটের ফল নিশ্চিত হতে পারলাম না। প্রোফাইল পেজে গিয়ে দেখুন অ্যাকাউন্ট তৈরি হয়েছে কিনা; duplicate এড়াতে আবার সাবমিট করার আগে লগইন করে দেখুন।"
   :"অ্যাকাউন্ট তৈরি হয়নি। "+(detail||"OTP কোড দেখে আবার চেষ্টা করুন।"));
  addActions([
   {label:"↻ আবার চেষ্টা করুন",primary:true,run:confirmRegisterFinal},
   {label:"✕ Cancel",run:cancelFlow}]);
 });
}
function sensitiveText(text){
 var s=bnNum(String(text||""));
 if(/(password|পাসওয়ার্ড|otp|ওটিপি)\s*[:=]\s*\S+/i.test(s))return true;
 if(/(password|পাসওয়ার্ড|otp|ওটিপি)\D{0,8}\d{4,}/i.test(s))return true;
 var m=s.match(/(?:password|পাসওয়ার্ড)\s+([A-Za-z0-9!@#$%^&*._-]{6,})/i);
 if(m&&!/^(vule|bhule|ভুলে|mone|মনে|ki|কী|kivabe|কীভাবে)/i.test(m[1]))return true;
 return false;
}
function validFlowValue(type,key,data,text){
 if(key==="phone"&&!data.phone)return "মোবাইল নম্বরটা ঠিকমতো পাইনি। 01 দিয়ে শুরু ১১ সংখ্যার নম্বর লিখুন।";
 if(key==="dob"){
  if(!data.dob)return "জন্ম তারিখটা দিন/মাস/বছর হিসেবে লিখুন, যেমন: 25/05/2004।";
  var age=Math.floor((Date.now()-new Date(data.dob+"T00:00:00"))/(365.25*86400000));
  if(age<18)return "বয়স ১৮ বছরের কম হলে রেজিস্ট্রেশন করা যাবে না। সঠিক জন্ম তারিখ হলে আবার লিখুন।";
  if(data.role!=="receiver"&&age>60)return "রক্তদাতা হিসেবে বয়স ৬০ বছরের বেশি হলে রেজিস্ট্রেশন করা যাবে না। সঠিক জন্ম তারিখ হলে আবার লিখুন।";
 }
 if(key==="group"&&!data.group)return "রক্তের গ্রুপটা বুঝিনি। যেমন লিখুন: O+, B-, এবি পজিটিভ।";
 if(key==="district"&&!data.district)return "জেলাটা বুঝিনি। রংপুর বিভাগের ৮ জেলার একটি লিখুন: রংপুর, দিনাজপুর, কুড়িগ্রাম, গাইবান্ধা, নীলফামারী, লালমনিরহাট, ঠাকুরগাঁও, পঞ্চগড়।";
 if(key==="upazila"&&type==="register"){
  if(!data.upazila)return "উপজেলাটা বুঝিনি। "+(data.district?data.district+" জেলার উপজেলাগুলো: "+(DISTRICT_UPAZILAS[data.district]||[]).join(", "):"আগে জেলা লিখুন।");
  if(data.district&&!upazilaInDistrict(data.upazila,data.district))
   return "“"+data.upazila+"” "+data.district+" জেলায় নেই। ওই জেলার উপজেলা লিখুন: "+(DISTRICT_UPAZILAS[data.district]||[]).join(", ");
 }
 if(key==="bags"&&!data.bags)return "কয় ব্যাগ লাগবে সংখ্যায় লিখুন: ১, ২, ৩, ৪ বা ৫+।";
 if(key==="role"&&!data.role)return "রক্তদাতা, রক্তগ্রহীতা, নাকি উভয়ই — একটি লিখুন।";
 if(key==="gender"&&!data.gender)return "Male নাকি Female — বাটন থেকে বেছে নিন বা লিখুন (male/female/পুরুষ/মহিলা)।";
 if(key==="name"&&!data.name)return "আপনার পূর্ণ নাম লিখুন।";
 if(key==="hospital"&&!data.hospital)return "হাসপাতালের নাম লিখুন।";
 if(key==="contactName"&&!data.contactName)return "কার সাথে কথা বলবেন, তাঁর নাম লিখুন।";
 if(key==="reason"&&!data.reason)return "রোগীর সমস্যা লিখুন: সিজার/প্রসব, অপারেশন, দুর্ঘটনা, থ্যালাসেমিয়া, ক্যান্সার/কেমোথেরাপি, নাকি অন্যান্য?";
 if(key==="when"&&!data.when)return "কবে লাগবে বুঝিনি — বাটন থেকে বেছে নিন, অথবা লিখুন: আজকে / আগামীকাল / 1 din / 25-12-26।";
 if(key==="priority"&&!data.priority)return "কতটা জরুরি লিখুন: “খুব জরুরি” নাকি “সাধারণ”?";
 if(key==="availability"&&!data.availability)return "বর্তমান অবস্থা লিখুন: রক্ত দিতে আগ্রহী, এখন দিতে পারব না, নাকি নিশ্চিত নই?";
 if(key==="platelet"&&!data.platelet)return "“প্লাটিলেট হ্যাঁ” অথবা “প্লাটিলেট না” লিখুন।";
 if(key==="privacy"&&!data.privacy)return "“প্রয়োজনের সময় দেখতে পাবেন” নাকি “নম্বর গোপন থাকুক” — একটি লিখুন।";
 if(key==="currentCity"&&!data.currentCity&&!data.sameCurrent)return "বর্তমানে কোন শহর/জেলায় আছেন লিখুন, অথবা “স্থায়ী ঠিকানাতেই আছি” লিখুন।";
 if(key==="prevCount"&&data.prevCount===undefined&&!data.neverDonated)return "আগে কতবার রক্ত দিয়েছেন সংখ্যায় লিখুন। না দিয়ে থাকলে “এর আগে দেই নাই” বেছে নিন।";
 if(key==="last"&&!data.last&&!data.lastUnknown&&!data.neverDonated)return "শেষ রক্তদানের তারিখ দিন/মাস/বছর হিসেবে লিখুন, সঠিক মনে না থাকলে “সঠিক মনে নেই” বেছে নিন।";
 return "";
}
function repromptFlow(){
 if(!flow)return;
 if(flow.stage==="awaitingSecrets")promptRegisterSecrets();
 else if(flow.stage==="awaitingOtp")promptRegisterOtp();
 else if(flow.stage==="confirm"){flow.stage="collect";promptNext();}
 else promptNext();
}
function handleFlow(text){
 var low=canonicalize(text).trim();
 var bare=low.replace(/[।.!?]+$/,"").trim();
 if(flow.stage==="submitting"||flow.stage==="submittingOtp"||flow.stage==="submittingFinal"){
  addMsg("সাবমিট চলছে — শেষ হওয়া পর্যন্ত অপেক্ষা করুন, যাতে duplicate না হয়।");return true;
 }
 if(isCancelText(text)&&(bare!=="na"&&bare!=="না"||["confirm","failed","awaitingSecrets","awaitingOtp"].indexOf(flow.stage)>-1)){cancelFlow();return true;}
 if(sensitiveText(text)||(flow.type==="register"&&/^\d{6}$/.test(bare))){
  addMsg("⚠ পাসওয়ার্ড/OTP চ্যাটে দেবেন না — আমি তা নিইনি, সংরক্ষণও করিনি। ওগুলো শুধু ফর্মে নিজে বসাবেন।");
  repromptFlow();return true;
 }
 if(isEditText(text)&&
    ["confirm","awaitingSecrets","awaitingOtp","failed"].indexOf(flow.stage)>-1){editFlow();return true;}
 if(flow.stage==="awaitingSecrets"&&isConfirmText(text)){confirmRegisterOtp();return true;}
 if(flow.stage==="awaitingOtp"&&isConfirmText(text)){confirmRegisterFinal();return true;}
 if(flow.stage==="failed"&&isConfirmText(text)){confirmFlow();return true;}
 var details=extractDetails(text,flow.type);
 var cur=flow.current;
 /* date step: invalid/past/unclear -> explain + choice buttons, never
    repeat the identical question */
 if(flow.type==="request"&&cur==="when"&&!details.when){
  var nwErr=parseNeededWhen(text);
  flow.attempts=flow.attempts||{};flow.attempts.when=(flow.attempts.when||0)+1;
  if(nwErr.error)addMsg(nwErr.error);
  else if(flow.attempts.when===1)addMsg("“"+cleanVal(text)+"” — কবে লাগবে ঠিক বুঝিনি। বাটন থেকে বেছে নিন, অথবা লিখুন: আজকে, আগামীকাল, 1 din, কিংবা তারিখ 25-12-26।");
  else addMsg("আবার একই প্রশ্ন করবো না — নিচের যেকোনো বাটনে চাপ দিন, তাহলেই হবে। তারিখ লিখতে চাইলে “তারিখ লিখবো” চাপুন।");
  showWhenOptions();return true;
 }
 if(flow.type==="request"&&flow.stage==="confirm"){
  var nwC=parseNeededWhen(text);
  if(nwC.error&&!details.when){addMsg(nwC.error);showConfirmActions();return true;}
 }
 var skipWord=["বাদ দিন","bad din","skip","জানি না","jani na","na jani","bad dao","বাদ দাও"].indexOf(canonicalize(text).trim())>-1;
 if(cur&&details[cur]===undefined&&!skipWord){
  var v=cleanVal(text);
  if(["hospital","contactName","name","area","currentCity","currentArea","note"].indexOf(cur)>-1&&v.length>=2)details[cur]=v;
  if(cur==="upazila"&&v.length>=2){
   if(flow.type==="request"&&allUpazilas().indexOf(v)<0){details.area=v;flow.skipped.upazila=true;}
   else details.upazila=v;
  }
  if(cur==="patientWeight"){var w=parseWeight(low)||parseInt(bnNum(text),10);if(w>=2&&w<=300)details.patientWeight=w;}
  if(cur==="prevCount"){var n=parseInt(bnNum(text),10);if(!isNaN(n)&&n>=1&&n<=200&&/^\d+$/.test(bnNum(text).trim()))details.prevCount=String(n);}
  if(cur==="bags"){var bm=bnNum(text).trim().match(/^([1-9]\d?)\+?$/);if(bm)details.bags=+bm[1]>=5?"5+":bm[1];}
  if(cur==="priority"){
   if(has(low,["খুব জরুরি","khub joruri","জরুরি","joruri","urgent","emergency"]))details.priority="urgent";
   if(has(low,["সাধারণ","sadharon","normal","জরুরি না","joruri na"]))details.priority="normal";
  }
  if(cur==="dob"&&details.dob){/* handled below */}
  if(cur==="reason"&&v.length>=2){details.reason="অন্যান্য";details.note=(flow.data.note?flow.data.note+" · ":"")+v;}
  if(cur==="platelet"){
   if(["হ্যাঁ","ha","yes","hya","প্রস্তুত","prostut"].indexOf(bare)>-1)details.platelet="yes";
   if(["না","na","no"].indexOf(bare)>-1)details.platelet="no";
  }
  if(cur==="privacy"){
   if(has(low,["গোপন","gopon","hidden"]))details.privacy="hidden";
   if(has(low,["দেখতে","dekhte","need","public"]))details.privacy="need";
  }
  if(cur==="availability"){
   if(has(low,["আগ্রহী","agrohi","available","প্রস্তুত","prostut"]))details.availability="available";
   else if(has(low,["পারব না","parbo na","unavailable"]))details.availability="unavailable";
   else if(has(low,["নিশ্চিত নই","nishchit noi","sure na"]))details.availability="not_confirmed";
  }
  if(cur==="role"){
   if(has(low,["উভয়","ubhoy","both","দুটো","duto"]))details.role="both";
   else if(has(low,["গ্রহীতা","grohita","receiver"]))details.role="receiver";
   else if(has(low,["দাতা","data","donor"]))details.role="donor";
  }
  if(cur==="gender"){
   var clow=canonicalize(text);if(has(clow,["female"]))details.gender="female";else if(has(clow,["male"]))details.gender="male";
  }
  if(cur==="last"&&details.dob&&!details.last){details.last=details.dob;delete details.dob;}
  if(cur==="dob"&&!details.dob){var dd=parseDateAny(text,"dob");if(dd)details.dob=dd;}
 }
 if(cur&&skipWord){
  var field=FLOW_FIELDS[flow.type].filter(function(f){return f.k===cur;})[0];
  if(field&&field.optional&&!Object.keys(details).length){flow.skipped[cur]=true;promptNext();return true;}
  if(field&&!field.optional){addMsg("এই তথ্যটা লাগবেই। "+field.ask);return true;}
 }
 var hadAny=Object.keys(details).length>0;
 Object.keys(details).forEach(function(k){flow.data[k]=details[k];delete flow.skipped[k];});
 if(flow.stage==="awaitingSecrets"||flow.stage==="awaitingOtp"){
  if(hadAny){
   applyRegisterData(flow.data);
   addMsg("বদলে ফর্মে বসিয়ে দিলাম। পাসওয়ার্ড/সম্মতি ঠিক থাকলে Confirm চাপুন — OTP আবার পাঠাবো।");
   promptRegisterSecrets();
  }else repromptFlow();
  return true;
 }
 if(flow.stage==="failed"){
  if(hadAny){addMsg("বদলে দিলাম। আবার দেখে নিন:");flow.stage="collect";promptNext();}
  else{
   addMsg("আবার চেষ্টা করতে Confirm চাপুন, তথ্য বদলাতে Edit, বাতিল করতে Cancel।");
   addActions([
    {label:"↻ আবার চেষ্টা করুন",primary:true,run:confirmFlow},
    {label:"✎ Edit",run:editFlow},
    {label:"✕ Cancel",run:cancelFlow}]);
  }
  return true;
 }
 if(flow.stage==="confirm"){
  if(isConfirmText(text)&&!hadAny){confirmFlow();return true;}
  if(hadAny){addMsg("বদলে দিলাম। আবার দেখে নিন:");flow.stage="collect";promptNext();return true;}
  addMsg("সাবমিট করতে Confirm চাপুন/লিখুন। তথ্য বদলাতে Edit, বাতিল করতে Cancel। Confirm-এর আগে সাবমিট হবে না।");
  showConfirmActions();
  return true;
 }
 var err=cur?validFlowValue(flow.type,cur,flow.data,text):"";
 if(err){
  if(flow.data[cur]!==undefined&&(cur==="upazila"||cur==="dob"))delete flow.data[cur];
  addMsg(err);return true;
 }
 promptNext();return true;
}

function answer(p){
 var g=p.group,d=p.district;
 switch(p.intent){
  case "hello":
   addMsg("আসসালামু আলাইকুম, আমি AH Helper, AH Blood Connect-এর AI Assistant। কীভাবে সাহায্য করতে পারি?");
   break;
  case "thanks":addMsg("আপনাকেও ধন্যবাদ। রক্তের প্রয়োজনে পাশে আছি আমরা। 🩸");break;
  case "donors":{
   if(!g&&!d&&!p.upazila){
    addMsg("কোন গ্রুপের রক্ত লাগবে, আর কোন জেলায়? যেমন লিখুন: “B+ রক্ত লাগবে দিনাজপুরে”।\nচাইলে এখনই সব রক্তদাতা দেখতে পারেন:");
    addActions([{label:"👥 রক্তদাতা দেখুন",run:function(){applyDonorFilter(p);}},
                {label:"🩸 জরুরি ফর্ম পূরণ করুন",run:function(){startFlow("request",p.text);}}]);
    break;
   }
   var c=donorCount(g,d,p.upazila);
   var where=(g?g+" গ্রুপের ":"")+(d?d+" জেলায় ":"")+(p.upazila?p.upazila+" উপজেলায় ":"");
   if(c){
    addMsg(where+"এখন রক্ত দিতে প্রস্তুত আছেন "+bn(c.n)+" জন।"+(c.demo?"\n(এটি ডেমো তথ্য — সাইট এখনো চালু হওয়ার আগের পর্যায়ে আছে।)":"")+"\nনিচে তালিকা সাজিয়ে দিলাম। মেয়ে রক্তদাতার নম্বর সরাসরি দেখা যায় না, সমন্বয়কের মাধ্যমে যোগাযোগ করতে হয়।");
   }else{
    addMsg(where+"রক্তদাতার তালিকা খুলে দিচ্ছি।");
   }
   applyDonorFilter(p);
   addActions([{label:"🩸 পাওয়া না গেলে জরুরি ফর্ম পূরণ করুন",run:function(){startFlow("request",p.text);}}]);
   break;}
  case "clarify":
   addMsg("ঠিক বুঝিনি। আপনি কী চান? নিচের বাটনে চাপ দিন। লিখলেও হবে, ভুল লেখা হলেও বোঝার চেষ্টা করবো।");
   addActions([
    {label:"🩸 রক্ত লাগবে",primary:true,run:function(){startFlow("request","");}},
    {label:"👥 রক্তদাতা খুঁজবো",run:function(){applyDonorFilter(p);}},
    {label:"✎ রেজিস্ট্রেশন করবো",run:function(){startFlow("register","");}},
    {label:"↪ লগইন / OTP সাহায্য",run:function(){go("login/");}}]);
   break;
  case "request":startFlow("request",p.text);break;
  case "register":startFlow("register",p.text);break;
  case "kb":{var kb=kbMatch(bnNum(p.text).toLowerCase());addMsg(kb?kb.a:"দুঃখিত, এটা আমি জানি না।");
   if(kb){
    var kbActs={
     loginhow:[{label:"↪ লগইন করুন",run:function(){go("login/");}}],
     password:[{label:"↪ লগইন পেজ",run:function(){go("login/");}}],
     otp:[{label:"✚ রেজিস্ট্রেশন",run:function(){go("register/");}}],
     registerhow:[{label:"✎ ফর্ম পূরণ করুন",run:function(){startFlow("register","");}}],
     requesthow:[{label:"🩸 জরুরি ফর্ম পূরণ করুন",run:function(){startFlow("request","");}}],
     close:[{label:"🩸 অনুরোধ দেখুন",run:function(){go("#urgent");}}],
     expiry:[{label:"🩸 অনুরোধ দেখুন",run:function(){go("#urgent");}}],
     notfound:[{label:"🩸 জরুরি ফর্ম পূরণ করুন",run:function(){startFlow("request","");}}],
     posterhow:[{label:"🎨 পোস্টার বানান",run:function(){go("poster/");}}],
     campjoin:[{label:"🏆 সম্মাননা পেজ",run:function(){go("activities/");}}],
     hospitals:[{label:"🏆 সম্মাননা পেজ",run:function(){go("activities/");}}],
     volunteer:[{label:"🤝 সমন্বয়ক পেজ",run:function(){go("coordinators/");}}],
     profileedit:[{label:"👤 আমার প্রোফাইল",run:function(){go("profile/");}}],
     pause:[{label:"👤 আমার প্রোফাইল",run:function(){go("profile/");}}],
     delete:[{label:"👤 আমার প্রোফাইল",run:function(){go("profile/");}}],
     donorsearch:[{label:"👥 রক্তদাতা খুঁজুন",run:function(){applyDonorFilter(p);}}],
     capability:[{label:"🩸 জরুরি ফর্ম পূরণ করুন",run:function(){startFlow("request","");}},
                 {label:"✎ রেজিস্ট্রেশন ফর্ম পূরণ করুন",run:function(){startFlow("register","");}}]
    };
    if(kbActs[kb.id])addActions(kbActs[kb.id]);
   }
   break;}
  case "privacy":addMsg("মোবাইল নম্বর আপনার বেছে দেওয়া গোপনীয়তা অনুযায়ী দেখা যায়। মেয়ে দাতার নম্বর সরাসরি দেখানো হয় না — টিম/সমন্বয়কের মাধ্যমে যোগাযোগ হয়। ছেলে দাতা গোপন বেছে দিলেও নম্বর দেখা যায় না।");break;
  case "expiry":addMsg("জরুরি অনুরোধ ৪৮ ঘণ্টা সক্রিয় থাকে। রক্ত পেয়ে গেলে অনুরোধের মোবাইল নম্বর দিয়ে বন্ধ করে দিন।");break;
  case "editdelete":addMsg("প্রোফাইলের Settings থেকে তথ্য বদলানো যায়। তথ্য/অ্যাকাউন্ট মুছতে চাইলে প্রোফাইলের অপশন বা অ্যাডমিনের মাধ্যমে অনুরোধ করুন।");addActions([{label:"👤 আমার প্রোফাইল",run:function(){go("profile/");}}]);break;
  case "process":addMsg("রক্ত নিতে সাধারণত ১০–১৫ মিনিট লাগে; পরীক্ষা ও বিশ্রামসহ আরও কিছু সময় ধরুন। হাসপাতালে ক্রসম্যাচ পরীক্ষা সবসময় লাগে।");break;
  case "healthcheck":addMsg("ডায়াবেটিস, রক্তচাপ, হিমোগ্লোবিন, ট্যাটু, ওষুধ বা রোজার ক্ষেত্রে সিদ্ধান্ত শরীরের অবস্থার উপর নির্ভর করে। রক্ত দেওয়ার আগে ব্লাড ব্যাংক/ডাক্তারকে সব জানান — আমি রোগ নির্ণয় করতে পারি না।");break;
  case "condition":addMsg("ডেঙ্গুতে প্লাটিলেট, থ্যালাসেমিয়ায় নিয়মিত রক্ত লাগতে পারে। হাসপাতালের পরামর্শ অনুযায়ী অনুরোধে প্রয়োজনটা স্পষ্ট লিখুন।");addActions([{label:"🩸 জরুরি অনুরোধের ফর্ম পূরণ করুন",run:function(){startFlow("request","");}}]);break;
  case "camp":addMsg("সম্মাননা পেজে ক্যাম্পের তালিকা ও অংশ নেওয়ার ফর্ম আছে। ক্যাম্প নিজে বেছে নিতে হয়, আগে থেকে সিলেক্ট থাকে না।");addActions([{label:"🏆 সম্মাননা পেজ",run:function(){go("activities/");}}]);break;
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
   addActions([{label:"👥 রক্তদাতা খুঁজুন",run:function(){applyDonorFilter(p);}},
               {label:"🩸 জরুরি ফর্ম পূরণ করুন",run:function(){startFlow("request",p.text);}}]);break;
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
   addMsg("AH Blood Connect-এর যোগাযোগ: মোবাইল/WhatsApp 01700000000, ঠিকানা মিঠাপুকুর, রংপুর। Facebook: Al Hera Association (https://www.facebook.com/alheraassociationbd)। জরুরি রক্ত লাগলে অনুরোধ ফর্ম পূরণ করুন — সেটাই সবচেয়ে দ্রুত পথ। Developer-এর তথ্য ফুটারের Developed by লিংকে আলাদা পেজে আছে।");
   addActions([{label:"🩸 জরুরি ফর্ম পূরণ করুন",run:function(){startFlow("request",p.text);}}]);break;
  default:
   addMsg("ঠিক বুঝিনি। ভুল লেখা হলেও সমস্যা নেই — নিচের বাটনে চাপ দিন, অথবা সহজ করে আবার লিখুন।");
   addActions([
    {label:"🩸 রক্ত লাগবে",primary:true,run:function(){startFlow("request","");}},
    {label:"👥 রক্তদাতা খুঁজবো",run:function(){applyDonorFilter(p);}},
    {label:"✎ রেজিস্ট্রেশন করবো",run:function(){startFlow("register","");}},
    {label:"↪ লগইন / OTP সাহায্য",run:function(){go("login/");}}]);
 }
}

var greeted=false;
function openPanel(){
 panel.classList.add("open");
 if(!greeted){greeted=true;
  addMsg("আসসালামু আলাইকুম, আমি AH Helper, AH Blood Connect-এর AI Assistant। কীভাবে সাহায্য করতে পারি?");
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
 msgs.querySelectorAll(".ah-asst-acts").forEach(function(w){w.remove();});
 addMsg(text,"me");
 setTimeout(function(){
  if(flow){handleFlow(text);return;}
  if(sensitiveText(text)){
   addMsg("⚠ পাসওয়ার্ড/OTP চ্যাটে দেবেন না — আমি তা নিইনি। ওগুলো শুধু ফর্মে নিজে বসাবেন।");return;
  }
  answer(parse(text));
 },250);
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
 var pr=sessionStorage.getItem("ahAsstRequestSubmitData");
 if(pr&&onHome){
  sessionStorage.removeItem("ahAsstRequestSubmitData");
  var reqData=JSON.parse(pr);
  flow={type:"request",data:reqData,skipped:{},stage:"confirm",current:null};
  setTimeout(function(){openPanel();confirmFlow();},350);
 }
 var pg=sessionStorage.getItem("ahAsstRegisterData");
 if(pg&&document.getElementById("registerForm")){
  sessionStorage.removeItem("ahAsstRegisterData");
  sessionStorage.removeItem("ahAsstRegisterStage");
  var regData=JSON.parse(pg);
  flow={type:"register",data:regData,skipped:{},stage:"awaitingSecrets",current:null};
  setTimeout(function(){applyRegisterData(regData);openPanel();promptRegisterSecrets();},350);
 }
}catch(e){}
})();
