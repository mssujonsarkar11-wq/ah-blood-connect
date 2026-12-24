
"use strict";
var GROUPS=["O+","O-","A+","A-","B+","B-","AB+","AB-"];
var COMPAT={"O-":["O-"],"O+":["O-","O+"],"A-":["O-","A-"],"A+":["O-","O+","A-","A+"],
 "B-":["O-","B-"],"B+":["O-","O+","B-","B+"],"AB-":["O-","A-","B-","AB-"],
 "AB+":["O-","O+","A-","A+","B-","B+","AB-","AB+"]};
var DISTRICTS={
 "রংপুর":["রংপুর সদর","গঙ্গাচড়া","তারাগঞ্জ","বদরগঞ্জ","মিঠাপুকুর","পীরগঞ্জ","কাউনিয়া","পীরগাছা"],
 "দিনাজপুর":["দিনাজপুর সদর","বিরল","বোচাগঞ্জ","কাহারোল","বীরগঞ্জ","খানসামা","চিরিরবন্দর","পার্বতীপুর","ফুলবাড়ী","হাকিমপুর","নবাবগঞ্জ","বিরামপুর","ঘোড়াঘাট"],
 "কুড়িগ্রাম":["কুড়িগ্রাম সদর","নাগেশ্বরী","ভূরুঙ্গামারী","ফুলবাড়ী","রাজারহাট","উলিপুর","চিলমারী","রৌমারী","চর রাজিবপুর"],
 "গাইবান্ধা":["গাইবান্ধা সদর","সাদুল্লাপুর","পলাশবাড়ী","গোবিন্দগঞ্জ","ফুলছড়ি","সাঘাটা","সুন্দরগঞ্জ"],
 "নীলফামারী":["নীলফামারী সদর","সৈয়দপুর","জলঢাকা","কিশোরগঞ্জ","ডোমার","ডিমলা"],
 "লালমনিরহাট":["লালমনিরহাট সদর","আদিতমারী","কালীগঞ্জ","হাতীবান্ধা","পাটগ্রাম"],
 "ঠাকুরগাঁও":["ঠাকুরগাঁও সদর","পীরগঞ্জ","রানীশংকৈল","হরিপুর","বালিয়াডাঙ্গী"],
 "পঞ্চগড়":["পঞ্চগড় সদর","বোদা","আটোয়ারী","দেবীগঞ্জ","তেঁতুলিয়া"]
};
var HOSPITALS={
 "রংপুর":[["রংপুর মেডিকেল কলেজ হাসপাতাল","সরকারি হাসপাতাল · ব্লাড ব্যাংক আছে"],["রংপুর সদর হাসপাতাল","সরকারি হাসপাতাল"]],
 "দিনাজপুর":[["এম আব্দুর রহিম মেডিকেল কলেজ হাসপাতাল","সরকারি হাসপাতাল · ব্লাড ব্যাংক আছে"],["দিনাজপুর জেনারেল হাসপাতাল","সরকারি হাসপাতাল"]],
 "কুড়িগ্রাম":[["কুড়িগ্রাম জেনারেল হাসপাতাল","সরকারি হাসপাতাল"],["উলিপুর উপজেলা স্বাস্থ্য কমপ্লেক্স","সরকারি হাসপাতাল"]],
 "গাইবান্ধা":[["গাইবান্ধা জেনারেল হাসপাতাল","সরকারি হাসপাতাল"],["গোবিন্দগঞ্জ উপজেলা স্বাস্থ্য কমপ্লেক্স","সরকারি হাসপাতাল"]],
 "নীলফামারী":[["নীলফামারী জেনারেল হাসপাতাল","সরকারি হাসপাতাল"],["সৈয়দপুর ১০০ শয্যা হাসপাতাল","সরকারি হাসপাতাল"]],
 "লালমনিরহাট":[["লালমনিরহাট সদর হাসপাতাল","সরকারি হাসপাতাল"],["পাটগ্রাম উপজেলা স্বাস্থ্য কমপ্লেক্স","সরকারি হাসপাতাল"]],
 "ঠাকুরগাঁও":[["ঠাকুরগাঁও জেনারেল হাসপাতাল","সরকারি হাসপাতাল"],["পীরগঞ্জ উপজেলা স্বাস্থ্য কমপ্লেক্স","সরকারি হাসপাতাল"]],
 "পঞ্চগড়":[["পঞ্চগড় সদর হাসপাতাল","সরকারি হাসপাতাল"],["দেবীগঞ্জ উপজেলা স্বাস্থ্য কমপ্লেক্স","সরকারি হাসপাতাল"]]
};
function daysAgoDate(n){var d=new Date();d.setDate(d.getDate()-n);return d.toISOString().slice(0,10);}
function seed(){
 return {
  notice:"আসন্ন রক্তদান ক্যাম্পের রেজিস্ট্রেশন চলছে। অংশগ্রহণের সময় পরিচয়পত্র সঙ্গে আনুন এবং হালকা খাবার খেয়ে আসুন।",
  donors:[
   {id:1,name:"আরিফুল ইসলাম",group:"O+",gender:"male",district:"রংপুর",upazila:"মিঠাপুকুর",area:"কলেজ রোড",phone:"01700000001",last:daysAgoDate(140),total:12,verified:(d.is_verified==null?true:!!d.is_verified),status:d.status||(d.is_verified==null?"verified":(d.is_verified?"verified":"approved")),platelet:true,paused:false,hideNumber:false,note:"সন্ধ্যার পর যোগাযোগ করলে সুবিধা হয়",currentCity:"ঢাকা",currentArea:"মিরপুর",demo:true,photo:null},
   {id:2,name:"ফারহানা আক্তার",group:"A+",gender:"female",district:"রংপুর",upazila:"রংপুর সদর",area:"ধাপ",phone:"01700000002",last:daysAgoDate(100),total:4,verified:(d.is_verified==null?true:!!d.is_verified),status:d.status||(d.is_verified==null?"verified":(d.is_verified?"verified":"approved")),platelet:false,paused:false,hideNumber:true,note:"",demo:true,photo:null},
   {id:3,name:"রাকিবুল হাসান",group:"B+",gender:"male",district:"রংপুর",upazila:"বদরগঞ্জ",area:"বাজার পাড়া",phone:"01700000003",last:daysAgoDate(45),total:6,verified:(d.is_verified==null?true:!!d.is_verified),status:d.status||(d.is_verified==null?"verified":(d.is_verified?"verified":"approved")),platelet:false,paused:false,hideNumber:false,note:"",demo:true,photo:null},
   {id:4,name:"তানভীর আহমেদ",group:"O-",gender:"male",district:"দিনাজপুর",upazila:"দিনাজপুর সদর",area:"বালুবাড়ী",phone:"01700000004",last:daysAgoDate(200),total:21,verified:(d.is_verified==null?true:!!d.is_verified),status:d.status||(d.is_verified==null?"verified":(d.is_verified?"verified":"approved")),platelet:true,paused:false,hideNumber:false,note:"এই গ্রুপের রক্ত সহজে পাওয়া যায় না। জরুরি প্রয়োজনে যেকোনো সময় যোগাযোগ করতে পারেন।",currentCity:"চট্টগ্রাম",currentArea:"আগ্রাবাদ",demo:true,photo:null},
   {id:5,name:"শারমিন সুলতানা",group:"AB+",gender:"female",district:"দিনাজপুর",upazila:"পার্বতীপুর",area:"স্টেশন রোড",phone:"01700000005",last:daysAgoDate(160),total:3,verified:false,platelet:false,paused:false,hideNumber:true,note:"",demo:true,photo:null},
   {id:6,name:"মেহেদী হাসান",group:"A-",gender:"male",district:"কুড়িগ্রাম",upazila:"কুড়িগ্রাম সদর",area:"পুরাতন বাজার",phone:"01700000006",last:null,total:0,verified:(d.is_verified==null?true:!!d.is_verified),status:d.status||(d.is_verified==null?"verified":(d.is_verified?"verified":"approved")),platelet:false,paused:false,hideNumber:false,note:"এবারই প্রথম রক্ত দিতে আগ্রহী।",demo:true,photo:null},
   {id:7,name:"নুসরাত জাহান",group:"O+",gender:"female",district:"কুড়িগ্রাম",upazila:"উলিপুর",area:"থানা রোড",phone:"01700000007",last:daysAgoDate(130),total:5,verified:(d.is_verified==null?true:!!d.is_verified),status:d.status||(d.is_verified==null?"verified":(d.is_verified?"verified":"approved")),platelet:true,paused:false,hideNumber:true,note:"",demo:true,photo:null},
   {id:8,name:"সাকিব আল হাসান",group:"B-",gender:"male",district:"গাইবান্ধা",upazila:"গাইবান্ধা সদর",area:"ডিবি রোড",phone:"01700000008",last:daysAgoDate(80),total:8,verified:(d.is_verified==null?true:!!d.is_verified),status:d.status||(d.is_verified==null?"verified":(d.is_verified?"verified":"approved")),platelet:false,paused:false,hideNumber:false,note:"",demo:true,photo:null},
   {id:9,name:"রুমানা পারভীন",group:"B+",gender:"female",district:"গাইবান্ধা",upazila:"পলাশবাড়ী",area:"হাসপাতাল রোড",phone:"01700000009",last:daysAgoDate(115),total:2,verified:false,platelet:false,paused:false,hideNumber:true,note:"",demo:true,photo:null},
   {id:10,name:"ইমরান হোসেন",group:"AB-",gender:"male",district:"নীলফামারী",upazila:"সৈয়দপুর",area:"নতুন বাবুপাড়া",phone:"01700000010",last:daysAgoDate(300),total:10,verified:(d.is_verified==null?true:!!d.is_verified),status:d.status||(d.is_verified==null?"verified":(d.is_verified?"verified":"approved")),platelet:true,paused:false,hideNumber:false,note:"",demo:true,photo:null},
   {id:11,name:"আফরিনা খাতুন",group:"O-",gender:"female",district:"নীলফামারী",upazila:"নীলফামারী সদর",area:"চৌরঙ্গী মোড়",phone:"01700000011",last:daysAgoDate(90),total:7,verified:(d.is_verified==null?true:!!d.is_verified),status:d.status||(d.is_verified==null?"verified":(d.is_verified?"verified":"approved")),platelet:false,paused:false,hideNumber:true,note:"",demo:true,photo:null},
   {id:12,name:"হাসানুজ্জামান",group:"A+",gender:"male",district:"লালমনিরহাট",upazila:"লালমনিরহাট সদর",area:"মিশন মোড়",phone:"01700000012",last:daysAgoDate(95),total:15,verified:(d.is_verified==null?true:!!d.is_verified),status:d.status||(d.is_verified==null?"verified":(d.is_verified?"verified":"approved")),platelet:false,paused:false,hideNumber:false,note:"",demo:true,photo:null},
   {id:13,name:"মৌসুমী রানী",group:"A+",gender:"female",district:"লালমনিরহাট",upazila:"পাটগ্রাম",area:"বুড়িমারী রোড",phone:"01700000013",last:daysAgoDate(20),total:1,verified:false,platelet:false,paused:false,hideNumber:true,note:"",demo:true,photo:null},
   {id:14,name:"দীপঙ্কর রায়",group:"O+",gender:"male",district:"ঠাকুরগাঁও",upazila:"ঠাকুরগাঁও সদর",area:"আর্ট গ্যালারি রোড",phone:"01700000014",last:daysAgoDate(120),total:9,verified:(d.is_verified==null?true:!!d.is_verified),status:d.status||(d.is_verified==null?"verified":(d.is_verified?"verified":"approved")),platelet:true,paused:false,hideNumber:false,note:"",demo:true,photo:null},
   {id:15,name:"সুমাইয়া তাসনিম",group:"B+",gender:"female",district:"ঠাকুরগাঁও",upazila:"পীরগঞ্জ",area:"কলেজ পাড়া",phone:"01700000015",last:null,total:0,verified:false,platelet:false,paused:false,hideNumber:true,note:"",demo:true,photo:null},
   {id:16,name:"রিয়াদ হোসেন",group:"AB+",gender:"male",district:"পঞ্চগড়",upazila:"পঞ্চগড় সদর",area:"তেঁতুলিয়া রোড",phone:"01700000016",last:daysAgoDate(65),total:5,verified:(d.is_verified==null?true:!!d.is_verified),status:d.status||(d.is_verified==null?"verified":(d.is_verified?"verified":"approved")),platelet:false,paused:false,hideNumber:false,note:"",demo:true,photo:null},
   {id:17,name:"খাদিজা বেগম",group:"O+",gender:"female",district:"পঞ্চগড়",upazila:"দেবীগঞ্জ",area:"বাজার পাড়া",phone:"01700000017",last:daysAgoDate(210),total:11,verified:(d.is_verified==null?true:!!d.is_verified),status:d.status||(d.is_verified==null?"verified":(d.is_verified?"verified":"approved")),platelet:false,paused:false,hideNumber:true,note:"",demo:true,photo:null},
   {id:18,name:"নাঈম ইসলাম",group:"B+",gender:"male",district:"রংপুর",upazila:"পীরগঞ্জ",area:"লালদীঘি",phone:"01700000018",last:daysAgoDate(10),total:3,verified:false,platelet:false,paused:true,hideNumber:false,note:"পরীক্ষা চলমান থাকায় সাময়িকভাবে অনুপলব্ধ।",demo:true,photo:null}
  ],
  requests:[
   {id:101,group:"O+",bags:"2",district:"রংপুর",hospital:"রংপুর মেডিকেল কলেজ হাসপাতাল",reason:"সিজার / প্রসব",when:"আজই প্রয়োজন",contactName:"রোগীর স্বজন",phone:"01700000101",note:"",createdH:2,status:"pending",priority:"urgent",demo:true},
   {id:102,group:"B-",bags:"1",district:"দিনাজপুর",hospital:"এম আব্দুর রহিম মেডিকেল কলেজ হাসপাতাল",reason:"দুর্ঘটনা",when:"আজই প্রয়োজন",contactName:"রোগীর স্বজন",phone:"01700000102",note:"এই গ্রুপের রক্ত সহজে পাওয়া যায় না। প্লাটিলেটও প্রয়োজন হতে পারে।",createdH:9,status:"active",demo:true},
   {id:103,group:"A+",bags:"3",district:"কুড়িগ্রাম",hospital:"কুড়িগ্রাম জেনারেল হাসপাতাল",reason:"থ্যালাসেমিয়া",when:"আগামীকাল প্রয়োজন",contactName:"রোগীর মা",phone:"01700000103",note:"",createdH:26,status:"donor_found",priority:"normal",demo:true},
   {id:104,group:"AB+",bags:"1",district:"পঞ্চগড়",hospital:"পঞ্চগড় সদর হাসপাতাল",reason:"অপারেশন",when:"২–৩ দিনের মধ্যে",contactName:"রোগীর ছেলে",phone:"01700000104",note:"",createdH:40,status:"completed",priority:"normal",demo:true}
  ],
  thal:[
   {id:201,name:"আরিয়ান",group:"O+",district:"রংপুর",upazila:"রংপুর সদর",need:"মাসে ১ ব্যাগ",next:"সামনের সপ্তাহে"},
   {id:202,name:"মিম",group:"B+",district:"দিনাজপুর",upazila:"দিনাজপুর সদর",need:"মাসে ২ ব্যাগ",next:"এই সপ্তাহে"},
   {id:203,name:"সিয়াম",group:"A+",district:"গাইবান্ধা",upazila:"গাইবান্ধা সদর",need:"মাসে ১ ব্যাগ",next:"সামনের সপ্তাহে"}
  ],
  camps:[
   {id:301,title:"রংপুর মেডিকেল কলেজ রক্তদান ক্যাম্প",place:"রংপুর মেডিকেল কলেজ মাঠ",date:"শুক্রবার, সকাল ৯টা থেকে বিকেল ৪টা",district:"রংপুর"},
   {id:302,title:"দিনাজপুর সরকারি কলেজ রক্তদান ক্যাম্প",place:"দিনাজপুর সরকারি কলেজ মাঠ",date:"শনিবার, সকাল ১০টা থেকে বিকেল ৩টা",district:"দিনাজপুর"}
  ],
  inbox:[{id:401,type:"স্বেচ্ছাসেবী আবেদন",text:"করিম উদ্দিন — কুড়িগ্রাম — 01700000401",when:"নমুনা"}],
  nextId:1000
 };
}
var DEMO_SEED=seed();
var state=JSON.parse(JSON.stringify(DEMO_SEED));state.donors=[];state.requests=[];
var DEMO_MODE=false, REAL_DONORS=null, REAL_REQUESTS=null;
var filters={group:"",district:"",upazila:"",text:"",compat:false,platelet:false,ready:false,verified:false,sort:""};
var revealed={}, adminOn=false, adminTab="donors", hospDistrict="", selfDonorId=null, regPhotoData=null;

function $(s){return document.querySelector(s);}
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
function bn(n){return String(n).replace(/\d/g,function(d){return "০১২৩৪৫৬৭৮৯"[d];});}
function fmtDate(iso){if(!iso)return "এখনো দেননি";var d=new Date(iso+"T00:00:00");
 var m=["জানুয়ারি","ফেব্রুয়ারি","মার্চ","এপ্রিল","মে","জুন","জুলাই","আগস্ট","সেপ্টেম্বর","অক্টোবর","নভেম্বর","ডিসেম্বর"];
 return bn(d.getDate())+" "+m[d.getMonth()]+" "+bn(d.getFullYear());}
function fmtShort(iso){if(!iso)return "—";var d=new Date(iso+"T00:00:00");
 var m=["জানু","ফেব্রু","মার্চ","এপ্রিল","মে","জুন","জুলাই","আগস্ট","সেপ্টে","অক্টো","নভে","ডিসে"];
 return bn(d.getDate())+" "+m[d.getMonth()];}
function gapDays(gender){return gender==="female"?120:90;}
function availabilityOf(d){
 var e=eligibilityCore(d);
 if(d.paused||d.availState==="unavailable"||!e.ready)return{key:"unavailable",label:"এখন দিতে পারবেন না",cls:"amber"};
 if(d.availState==="available"&&d.verified&&e.ready)return{key:"available",label:"রক্ত দিতে আগ্রহী",cls:"green"};
 return{key:"not_confirmed",label:"নিশ্চিত নয়",cls:""};
}
function eligibility(d){return eligibilityCore(d);}
function eligibilityCore(d){
 if(d.paused||d.availState==="unavailable")return{state:"grey",ready:false,label:"এখন দিতে পারবেন না",next:null,progress:0};
 if(!d.last&&(d.total>0||d.lastUnknown))return{state:"amber",ready:false,label:"শেষ রক্তদানের তারিখ জানা নেই",next:null,progress:0};
 if(!d.last)return{state:"green",ready:true,label:"রক্ত দিতে প্রস্তুত · প্রথমবারের রক্তদাতা",next:null,progress:100};
 var gap=gapDays(d.gender);
 var next=new Date(d.last+"T00:00:00");next.setDate(next.getDate()+gap);
 var today=new Date();today.setHours(0,0,0,0);
 var remain=Math.ceil((next-today)/86400000);
 var progress=Math.max(0,Math.min(100,Math.round((gap-remain)/gap*100)));
 if(remain<=0)return{state:"green",ready:true,label:"রক্ত দিতে প্রস্তুত",next:next,progress:100};
 if(remain<=30)return{state:"amber",ready:false,label:"আর "+bn(remain)+" দিন পর দিতে পারবেন",next:next,remain:remain,progress:progress};
 return{state:"grey",ready:false,label:"আর "+bn(remain)+" দিন পর রক্ত দিতে পারবেন",next:next,remain:remain,progress:progress};
}
var BADGE_TIERS=[
 {min:50,label:"Ultimate Lifesaver",img:"ultimate-lifesaver",range:"50+ donations",cls:""},
 {min:45,label:"Humanity Hero",img:"humanity-hero",range:"45–49 donations",cls:""},
 {min:40,label:"Legendary Donor",img:"legendary-donor",range:"40–44 donations",cls:""},
 {min:35,label:"Blood Guardian",img:"blood-guardian",range:"35–39 donations",cls:""},
 {min:30,label:"Elite Lifesaver",img:"elite-lifesaver",range:"30–34 donations",cls:""},
 {min:25,label:"Diamond Donor",img:"diamond-donor",range:"25–29 donations",cls:""},
 {min:20,label:"Platinum Donor",img:"platinum-donor",range:"20–24 donations",cls:""},
 {min:15,label:"Gold Donor",img:"gold-donor",range:"15–19 donations",cls:""},
 {min:10,label:"Silver Donor",img:"silver-donor",range:"10–14 donations",cls:""},
 {min:5,label:"Bronze Donor",img:"bronze-donor",range:"5–9 donations",cls:""},
 {min:1,label:"First Drop",img:"first-drop",range:"1–4 donations",cls:""}
];
function badge(total,verified){
 if(!verified)return null;
 total=parseInt(total,10)||0;
 for(var i=0;i<BADGE_TIERS.length;i++)if(total>=BADGE_TIERS[i].min)return BADGE_TIERS[i];
 return null;
}
function badges(total,verified){
 /* badges accumulate: achieving a higher tier keeps every lower badge */
 if(!verified)return [];
 total=parseInt(total,10)||0;
 return BADGE_TIERS.filter(function(t){return total>=t.min;}).reverse();
}
function badgePrefix(){return (document.body&&document.body.getAttribute("data-prefix"))||"";}
/* Badge image files that actually exist in assets/badges/ */
var KNOWN_BADGE_IMGS={"admin":1,"blood-donation-champion":1,"blood-guardian":1,"bronze-donor":1,
 "community-hero":1,"diamond-donor":1,"elite-lifesaver":1,"emergency-responder":1,"first-drop":1,
 "gold-donor":1,"hope-giver":1,"humanity-hero":1,"legendary-donor":1,"platinum-donor":1,
 "silver-donor":1,"ultimate-lifesaver":1};
function badgeTextChip(label){
 return '<span class="pill em" title="Special Badge">'+esc(label)+'</span>';
}
window.__ahBadgeFallback=function(el){
 var label=el.getAttribute("data-badge-label")||"Badge";
 var chip=document.createElement("span");chip.className="pill em";chip.textContent=label;
 if(el.parentNode)el.parentNode.replaceChild(chip,el);
};
function badgeImg(img,label,range){
 if(!KNOWN_BADGE_IMGS[img])return badgeTextChip(label);
 return '<span class="badge-chip" title="'+esc(label)+(range?" · "+esc(range):"")+'"><img class="badge-img" src="'+badgePrefix()+'assets/badges/'+img+'.png" alt="'+esc(label)+' badge" loading="lazy" data-badge-label="'+esc(label)+'" onerror="window.__ahBadgeFallback&&window.__ahBadgeFallback(this)"></span>';
}
function badgePills(total,verified,manual){
 var list=badges(total,verified),seen={};
 list.forEach(function(t){seen[t.img]=1;});
 (manual||[]).forEach(function(slug){
  var t=BADGE_TIERS.filter(function(x){return x.img===slug;})[0];
  if(t&&!seen[t.img]){list.push(t);seen[t.img]=1;}
 });
 return list.map(function(t){return badgeImg(t.img,t.label,t.range);}).join("");
}
function manualTierSlugs(d){
 var list=(d&&(d.specialBadges||d.special_badges))||[];
 if(typeof list==="string")list=list.split(",");
 return list.map(function(k){return String(k).trim();})
  .filter(function(k){return BADGE_TIERS.some(function(t){return t.img===k;});});
}
/* Special badges: awarded by admin only (donors.special_badges slugs), never auto */
var SPECIAL_BADGES={
 "emergency-responder":{label:"Emergency Responder",img:"emergency-responder"},
 "community-hero":{label:"Community Hero",img:"community-hero"},
 "hope-giver":{label:"Hope Giver",img:"hope-giver"},
 "blood-donation-champion":{label:"Blood Donation Champion",img:"blood-donation-champion"}
};
/* Admin-created defs (special_badge_defs, active) merge over the built-in 4.
   A custom img with no matching file in assets/badges/ renders as a text
   chip instead of a broken image (see badgeImg). */
function mergeSpecialBadgeDefs(defs){
 (defs||[]).forEach(function(b){
  if(b&&/^[a-z0-9]+(-[a-z0-9]+)*$/.test(b.slug||"")&&b.label)
   SPECIAL_BADGES[b.slug]={label:String(b.label),img:String(b.img||"")};
 });
}
function prettySlug(slug){
 return slug.split("-").map(function(w){return w?w[0].toUpperCase()+w.slice(1):w;}).join(" ");
}
function specialBadgePills(d){
 if(!d||d.demo)return "";
 var list=d.specialBadges||d.special_badges||[];
 if(typeof list==="string")list=list.split(",");
 list=list.map(function(k){return String(k).trim();}).filter(Boolean)
  .filter(function(k){return !BADGE_TIERS.some(function(t){return t.img===k;});})
  .filter(function(k,i,a){return a.indexOf(k)===i;});
 return list.map(function(k){
  var b=SPECIAL_BADGES[k];
  if(b)return badgeImg(b.img,b.label,"Special Badge");
  /* slug assigned but def not loaded/inactive: safe text chip, never dropped */
  return /^[a-z0-9]+(-[a-z0-9]+)*$/.test(k)?badgeTextChip(prettySlug(k)):"";
 }).join("");
}
/* Admin badge: DB flag (donor_public.is_admin) or owner mobile fallback.
   Shown alongside earned badges — badges accumulate, none is removed. */
var ADMIN_MOBILES=["01324001227"];
function isAdminDonor(d){
 if(!d||d.demo)return false;
 if(d.isAdmin||d.is_admin)return true;
 var ph=String(d.phone||d.mobile||"").replace(/[\s-]/g,"");
 return ADMIN_MOBILES.indexOf(ph)>-1;
}
function adminPill(d){
 return isAdminDonor(d)?badgeImg("admin","Admin","AH Blood Connect Admin"):"";
}
function nextBadge(total){
 total=parseInt(total,10)||0;
 for(var i=BADGE_TIERS.length-1;i>=0;i--)
  if(total<BADGE_TIERS[i].min)return{name:BADGE_TIERS[i].label,need:BADGE_TIERS[i].min-total};
 return null;
}
function toast(msg){var t=$("#toast");t.textContent=msg;t.classList.add("show");
 clearTimeout(t._h);t._h=setTimeout(function(){t.classList.remove("show");},3400);}
function validPhone(p){return /^01[3-9]\d{8}$/.test(String(p).replace(/[\s-]/g,""));}
function cleanPhone(p){return String(p).replace(/[\s-]/g,"");}
function prettyPhone(p){return p.slice(0,5)+"-"+p.slice(5);}
function findDonor(id){return state.donors.filter(function(d){return d.id===id;})[0];}

/* ---- Supabase backend writes (anon, RLS-guarded) ----
   No fake success: callers toast "published/sent" only after these resolve. */
var DISTRICT_EN={"রংপুর":"Rangpur","দিনাজপুর":"Dinajpur","কুড়িগ্রাম":"Kurigram","গাইবান্ধা":"Gaibandha",
 "নীলফামারী":"Nilphamari","লালমনিরহাট":"Lalmonirhat","ঠাকুরগাঁও":"Thakurgaon","পঞ্চগড়":"Panchagarh"};
function sbCfg(){return window.AH_CONFIG||{};}
function sbConfigured(){var c=sbCfg();
 return !!(c.SUPABASE_URL&&c.SUPABASE_URL.indexOf("YOUR-")===-1&&
  c.SUPABASE_ANON_KEY&&c.SUPABASE_ANON_KEY.indexOf("YOUR-")===-1);}
function isUuid(v){return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(v||""));}
/* rep=true asks for the inserted row (only where anon may read it back,
   e.g. requests); reports/guest_responses have no anon SELECT, so minimal. */
function sbPost(table,body,rep){
 var c=sbCfg();
 if(!sbConfigured())return Promise.reject(new Error("not-configured"));
 return fetch(c.SUPABASE_URL+"/rest/v1/"+table,{method:"POST",
  headers:{apikey:c.SUPABASE_ANON_KEY,Authorization:"Bearer "+c.SUPABASE_ANON_KEY,
   "Content-Type":"application/json",Prefer:rep?"return=representation":"return=minimal"},
  body:JSON.stringify(body)}).then(function(r){
   if(!r.ok)throw new Error("http-"+r.status);
   return r.text().then(function(t){try{return t?JSON.parse(t):null;}catch(e){return null;}});
  });
}
function postReport(payload){payload.status="open";return sbPost("reports",payload,false);}
/* Shared emergency duplicate guard (manual form + AH Helper use the same
   session fingerprint; assistant.js computes the identical fingerprint). */
var emergencyInFlight=false;
function emergencyFingerprint(d){
 var canon=[d.group||"",String(d.bags||""),d.district||"",d.upazila||"",
  String(d.hospital||"").trim().toLowerCase(),d.reason||"",d.priority||"",
  String(d.patientWeight||""),d.when||"",d.date||"",
  String(d.contactName||"").trim().toLowerCase(),
  String(d.phone||"").replace(/[\s-]/g,""),String(d.note||"").trim().toLowerCase()].join("|");
 var h1=5381,h2=52711;
 for(var i=0;i<canon.length;i++){var c=canon.charCodeAt(i);h1=((h1<<5)+h1+c)>>>0;h2=((h2<<5)+h2+c)>>>0;}
 return "req-"+h1.toString(36)+"-"+h2.toString(36);
}
function submittedRequestMap(){
 try{return JSON.parse(sessionStorage.getItem("ahSubmittedRequests")||"{}");}catch(e){return {};}
}
function markRequestSubmitted(fp,row){
 try{var map=submittedRequestMap();map[fp]={at:Date.now(),row:row||null};
  sessionStorage.setItem("ahSubmittedRequests",JSON.stringify(map));}catch(e){}
}
function findRecentRequest(payload){
 var c=sbCfg(),since=new Date(Date.now()-15*60000).toISOString();
 var q="/rest/v1/requests?select=id,created_at,status&status=eq.active"+
  "&contact_mobile=eq."+encodeURIComponent(payload.contact_mobile)+
  "&blood_group=eq."+encodeURIComponent(payload.blood_group)+
  "&district=eq."+encodeURIComponent(payload.district)+
  "&bags=eq."+encodeURIComponent(payload.bags)+
  "&hospital=eq."+encodeURIComponent(payload.hospital)+
  "&created_at=gte."+encodeURIComponent(since)+"&order=created_at.desc&limit=1";
 return fetch(c.SUPABASE_URL+q,{headers:{apikey:c.SUPABASE_ANON_KEY,Authorization:"Bearer "+c.SUPABASE_ANON_KEY}})
  .then(function(r){return r.ok?r.json().catch(function(){return[];}):[];})
  .catch(function(){return[];});
}
document.addEventListener("ah:request-submitted",function(ev){
 var detail=ev.detail||{},row=detail.row,data=detail.data||{};
 if(row&&row.id&&state.requests.some(function(r){return r.dbId===row.id;}))return;
 var parsed=parseReason(row&&row.reason?row.reason:data.reason||"");
 state.requests.unshift({id:state.nextId++,dbId:row&&row.id?row.id:null,
  group:data.group,bags:String(row&&row.bags?row.bags:parseInt(data.bags,10)),
  district:data.district,upazila:data.upazila||"",hospital:data.hospital,
  reason:parsed.reason,when:data.when||"",contactName:data.contactName,
  phone:String(data.phone||"").replace(/[\s-]/g,""),note:parsed.note,
  createdH:0,status:row&&row.status?row.status:"active",
  priority:data.priority||"normal",demo:false});
 renderAll();
});
function setBusy(btn,on,label){
 if(!btn)return;
 if(on){btn.dataset.label=btn.innerHTML;btn.disabled=true;btn.innerHTML=label||"পাঠানো হচ্ছে…";}
 else{btn.disabled=false;if(btn.dataset.label)btn.innerHTML=btn.dataset.label;}
}
/* requests has no priority/weight/note columns: they ride in reason
   (<=120 chars) as " · "-separated segments and are parsed back on read. */
function encodeReason(reason,priority,weight,bags,note){
 var parts=[reason];
 if(priority==="urgent")parts.push("খুব জরুরি");
 if(weight)parts.push("ওজন "+weight+" কেজি");
 if(bags==="5+")parts.push("৫+ ব্যাগ");
 var base=parts.join(" · "),truncated=false;
 note=String(note||"").trim();
 if(note){
  var room=120-base.length-3;
  if(room>=10){if(note.length>room){note=note.slice(0,room);truncated=true;}base+=" · "+note;}
  else truncated=true;
 }
 return{text:base.slice(0,120),truncated:truncated};
}
function parseReason(reason){
 var parts=String(reason||"").split(" · "),out={reason:parts[0]||"",priority:"normal",note:""};
 var notes=[];
 parts.slice(1).forEach(function(seg){
  if(seg==="খুব জরুরি")out.priority="urgent";else if(seg)notes.push(seg);});
 out.note=notes.join(" · ");
 return out;
}
function neededLabel(iso){
 var d=new Date(iso);if(isNaN(d))return "";
 var today=new Date();today.setHours(0,0,0,0);
 var day=new Date(d);day.setHours(0,0,0,0);
 var diff=Math.round((day-today)/86400000);
 if(diff<=0)return "আজই লাগবে";
 if(diff===1)return "আগামীকাল লাগবে";
 return fmtDate(day.toISOString().slice(0,10))+" লাগবে";
}

/* ---- profile picture: uploaded photo, otherwise a clean default portrait ---- */
var AVATAR_BG=[["#dcefe4","#065f46"],["#fde8e8","#9f1239"],["#fef3c7","#92400e"],["#e0e7ff","#3730a3"],
 ["#ccfbf1","#115e59"],["#fce7f3","#9d174d"],["#e0f2fe","#075985"],["#ecfccb","#3f6212"]];
function defaultAvatar(d){
 var pair=AVATAR_BG[Math.abs(d.id||0)%AVATAR_BG.length];
 var bg=pair[0], fg=pair[1];
 var inner;
 if(d.gender==="female"){
   inner='<circle cx="50" cy="42" r="17" fill="'+fg+'" opacity=".9"/>'+
     '<path d="M28 92c2-16 11-24 22-24s20 8 22 24z" fill="'+fg+'" opacity=".9"/>'+
     '<path d="M33 40c0-13 8-21 17-21s17 8 17 21c0 9-3 15-6 19 1-8 1-15-2-20-3 4-14 4-18 0-3 5-3 12-2 20-3-4-6-10-6-19z" fill="'+fg+'"/>';
 }else{
   inner='<circle cx="50" cy="41" r="16" fill="'+fg+'" opacity=".9"/>'+
     '<path d="M26 92c3-17 12-25 24-25s21 8 24 25z" fill="'+fg+'" opacity=".9"/>'+
     '<path d="M34 38c1-11 8-17 16-17s15 6 16 17c-4-6-9-8-16-8s-12 2-16 8z" fill="'+fg+'"/>';
 }
 var svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">'+
   '<rect width="100" height="100" fill="'+bg+'"/>'+
   '<circle cx="82" cy="16" r="14" fill="#ffffff" opacity=".35"/>'+inner+'</svg>';
 return "data:image/svg+xml;charset=utf-8,"+encodeURIComponent(svg);
}
function photoSrc(d){return d.photo?d.photo:defaultAvatar(d);}
function photoImg(d,cls){return '<img loading="lazy" class="'+cls+'" src="'+photoSrc(d)+'" alt="'+esc(d.name)+'-এর ছবি" width="76" height="76" onerror="this.onerror=null;this.src=\''+defaultAvatar(d)+'\'">';}
var VERIFIED='<svg class="verified-ic" width="18" height="18" viewBox="0 0 24 24" aria-label="যাচাইকৃত"><path fill="#047857" d="M12 1.8 14.5 4l3.3-.3 1 3.2 3 1.4-1.2 3.1 1.2 3.1-3 1.4-1 3.2-3.3-.3L12 21.2 9.5 18.8l-3.3.3-1-3.2-3-1.4L3.4 11.4 2.2 8.3l3-1.4 1-3.2 3.3.3z"/><path fill="#fff" d="m10.6 15.6-3-3 1.4-1.4 1.6 1.6 4.4-4.4 1.4 1.4z"/></svg>';
var PIN='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 21s7-5.5 7-11a7 7 0 1 0-14 0c0 5.5 7 11 7 11z"/><circle cx="12" cy="10" r="2.6"/></svg>';
var WA='<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.2 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.4-.7-2.9-1.2-4.7-4.1-4.9-4.3-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .6l-.4.6-.4.5c-.1.1-.3.3-.1.6.2.3.8 1.4 1.8 2.2 1.2 1.1 2.3 1.5 2.6 1.6.3.1.5.1.7-.1l1-1.2c.2-.3.4-.2.7-.1l2.1 1c.3.2.5.3.6.4 0 .1 0 .7-.2 1.3z"/></svg>';
var CALL='<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 4h4l2 5-2.5 1.5a12 12 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 6a2 2 0 0 1 2-2z"/></svg>';


function renderStats(){
 if(!$("#stats"))return;
 var verified=state.donors.filter(function(d){return d.verified;}).length;
 var active=state.requests.filter(function(r){return (r.status==="pending"||(r.status==="pending"||r.status==="active"))&&r.createdH<48;}).length;
 var totalDonations=state.donors.reduce(function(sum,d){return sum+d.total;},0);
 var districts={};state.donors.forEach(function(d){districts[d.district]=1;});
 var demo=DEMO_MODE||state.donors.some(function(d){return d.demo;})||state.requests.some(function(r){return r.demo;});
 var dl=demo?' <span class="pill demo-pill">Demo</span>':"";
 $("#statsNote").textContent=demo?"Demo Mode-এ নমুনা (Demo) পরিসংখ্যান দেখানো হচ্ছে। Public Launch-এর আগে প্রকৃত Database Data বসানো হবে।":"প্রকৃত Database থেকে পরিসংখ্যান দেখানো হচ্ছে।";
 $("#stats").innerHTML=
  '<div class="stat-card"><b>'+bn(state.donors.length)+'</b><span>নিবন্ধিত রক্তদাতা</span>'+dl+'</div>'+
  '<div class="stat-card"><b>'+bn(verified)+'</b><span>যাচাইকৃত রক্তদাতা</span>'+dl+'</div>'+
  '<div class="stat-card"><b>'+bn(active)+'</b><span>সক্রিয় অনুরোধ</span>'+dl+'</div>'+
  '<div class="stat-card"><b>'+bn(totalDonations)+'</b><span>সফল রক্তদান</span>'+dl+'</div>'+
  '<div class="stat-card"><b>'+bn(Object.keys(districts).length)+' / '+bn(8)+'</b><span>জেলা কভারেজ</span>'+dl+'</div>';
}
function renderAvail(){
 if(!$("#availStrip"))return;
 $("#availStrip").innerHTML=GROUPS.map(function(g){
   var ready=state.donors.filter(function(d){return d.group===g&&eligibility(d).ready;}).length;
   var need=state.requests.filter(function(r){return r.group===g&&(r.status==="pending"||r.status==="active");}).length;
   return '<button data-avail="'+g+'" title="'+g+' রক্তদাতা দেখুন"><span class="g">'+g+'</span>'+
     '<span class="n"><b>'+bn(ready)+' জন</b> প্রস্তুত'+
     (need?'<br><span class="low">'+bn(need)+'টি জরুরি অনুরোধ</span>':'<br>জরুরি অনুরোধ নেই')+'</span></button>';
 }).join("");
}
function expiryText(r){
 var left=48-r.createdH;
 if(left<=0)return "মেয়াদ শেষ";
 if(left<24)return "আর "+bn(left)+" ঘণ্টা প্রকাশিত থাকবে";
 return "আর "+bn(Math.round(left/24))+" দিন প্রকাশিত থাকবে";
}
function requestShareText(r){
 return "আসসালামু আলাইকুম। জরুরি ভিত্তিতে রক্ত প্রয়োজন।\nরক্তের গ্রুপ: "+r.group+" ("+bn(r.bags)+" ব্যাগ)\nহাসপাতাল: "+r.hospital+", "+(r.upazila?r.upazila+", ":"")+r.district+
  "\nকারণ: "+r.reason+"\nকবে লাগবে: "+r.when+"\nযোগাযোগ: "+r.contactName+" "+r.phone+
  "\nরক্ত দিতে পারলে অনুগ্রহ করে যোগাযোগ করুন।\n— AH Blood Connect\nআলহেরা অ্যাসোসিয়েশনের একটি অঙ্গ সংগঠন";
}
function matchCount(r){
 return state.donors.filter(function(d){
   return COMPAT[r.group].indexOf(d.group)>=0&&eligibility(d).ready;}).length;
}
var REQ_STATUS={pending:["অপেক্ষমাণ","amber"],active:["অপেক্ষমাণ","amber"],
 donor_found:["রক্তদাতা পাওয়া গেছে","green"],managed:["রক্তদাতা পাওয়া গেছে","green"],
 completed:["শেষ হয়েছে","green"],expired:["মেয়াদ শেষ",""],hidden:["মেয়াদ শেষ",""]};
function reqExpired(r){return r.createdH>=48;}
function renderRequests(){
 var box=$("#requestGrid");if(!box)return;
 var list=state.requests.filter(function(r){return !reqExpired(r)&&r.status!=="expired"&&r.status!=="hidden";});
 if(!list.length){box.innerHTML='<div class="card empty" style="grid-column:1/-1">বর্তমানে কোনো জরুরি রক্তের অনুরোধ নেই, আলহামদুলিল্লাহ।</div>';return;}
 box.innerHTML=list.map(function(r){
  var rare=r.group.indexOf("-")>0, mc=matchCount(r);
  var st=REQ_STATUS[r.status]||REQ_STATUS.pending;
  var isPending=(r.status==="pending"||r.status==="active");
  var urgent=r.priority==="urgent"&&isPending;
  return '<article class="card req-card emergency-card'+(urgent?" urgent-priority":" normal-priority")+(r.demo?" is-demo":"")+'">'+
   '<div class="req-band"><div class="group-badge'+(rare?" rare":"")+'" aria-label="রক্তের গ্রুপ '+r.group+'">'+r.group+'</div>'+
   '<div class="req-title"><div class="req-kicker">'+(urgent?"🔴 খুব জরুরি রক্তের অনুরোধ":"রক্তের অনুরোধ")+(r.demo?' <span class="pill demo-pill">Demo</span>':"")+'</div>'+
   '<h3>'+esc(r.hospital)+'</h3><div class="meta req-place">📍 '+esc(r.district)+' জেলা'+(r.upazila?' · '+esc(r.upazila):"")+'</div></div>'+
   (urgent?'<span class="pulse" title="খুব জরুরি"></span>':"")+'</div>'+
   '<div class="req-body">'+
   '<div class="req-info-grid">'+
    '<div class="req-info"><span>প্রয়োজন</span><b>🩸 '+bn(r.bags)+' ব্যাগ</b></div>'+
    '<div class="req-info"><span>কবে লাগবে</span><b>📅 '+esc(r.when)+'</b></div>'+
    '<div class="req-info"><span>রোগীর সমস্যা</span><b>'+esc(r.reason)+'</b></div>'+
    '<div class="req-info"><span>অবস্থা</span><b>'+st[0]+'</b><small>'+expiryText(r)+'</small></div>'+
   '</div>'+
   (r.note?'<p class="req-note">'+esc(r.note)+'</p>':"")+
   '<div class="req-contact"><span>কথা বলুন</span><b>'+esc(r.contactName)+' · '+prettyPhone(r.phone)+'</b>'+
   (isPending?'<small>উপযুক্ত ও প্রস্তুত রক্তদাতা: <b>'+bn(mc)+' জন</b></small>':"")+'</div>'+
   '<div class="card-actions req-actions">'+
   (isPending
     ?'<button class="btn btn-em btn-sm req-primary" data-match="'+r.id+'">উপযুক্ত রক্তদাতা দেখুন</button>'+
      '<button class="btn btn-red btn-sm req-primary" data-guest="'+r.id+'">🩸 রক্ত দিতে চাই</button>':"")+
   '<a class="btn btn-soft btn-sm" href="tel:'+r.phone+'">'+CALL+' কল করুন</a>'+
   '<a class="btn btn-soft btn-sm req-wa" target="_blank" rel="noopener" aria-label="হোয়াটসঅ্যাপে পাঠান" href="https://wa.me/?text='+encodeURIComponent(requestShareText(r))+'">'+WA+' হোয়াটসঅ্যাপ</a>'+
   '<button class="text-link req-secondary" data-copy-req="'+r.id+'">কপি করুন</button>'+
   (isPending||r.status==="donor_found"?'<button class="text-link req-secondary req-close" data-close-req="'+r.id+'">অনুরোধ বন্ধ করুন</button>':"")+
   '</div></div></article>';
 }).join("");
}

function currentLoc(d){
 if(d.currentCity)return d.currentCity+(d.currentArea?" · "+d.currentArea:"");
 var m=String(d.note||"").match(/বর্তমানে:\s*([^·]+)/);
 if(m)return m[1].trim();
 return d.district||"";
}
function publicNote(d){
 /* registration-er bhetorer note (DOB, age koto bar, bortomane,
    donor+receiver) public card-e dekhano hobe na; shudhu nijer
    lekha public barta thakbe */
 var parts=String(d.note||"").split("·").map(function(s){return s.trim();}),out=[];
 for(var i=0;i<parts.length;i++){
   if(/^বর্তমানে:/.test(parts[i])){i++;continue;} /* porer segment current area */
   parts[i]=parts[i].replace(/\[(VERIFIED_APPLY|REF:[A-Z0-9]+)[^\]]*\]/g,"").trim();
   if(parts[i]&&!/^(রক্তদাতা ও রক্তগ্রহীতা|জন্ম তারিখ:|আগে রক্তদান:|শেষ রক্তদান:|এর আগে দেই নাই$)/.test(parts[i]))out.push(parts[i]);
 }
 return out.join(" · ");
}
function donorCard(d){
 var e=eligibility(d), av=availabilityOf(d);
 var contact="";
 if(d.gender==="female"||d.hideNumber){
   contact='<button class="btn btn-soft btn-sm donor-contact" data-admin-contact="'+d.id+'">💬 যোগাযোগ</button>';
 } else if(revealed[d.id]){
   contact='<a class="btn btn-soft btn-sm donor-contact" href="tel:'+d.phone+'">'+CALL+' '+prettyPhone(d.phone)+'</a>';
 } else {
   contact='<button class="btn btn-soft btn-sm donor-contact" data-reveal="'+d.id+'">💬 যোগাযোগ</button>';
 }
 var badges=adminPill(d)+specialBadgePills(d)+badgePills(d.total,d.verified,manualTierSlugs(d));
 return '<article class="card donor-card glass-card hybrid-card'+(d.paused?" paused":"")+'">'+
  '<div class="donor-main">'+
  '<div class="donor-head">'+
   '<span class="donor-drop" aria-label="রক্তের গ্রুপ '+d.group+'"><span class="drop-inner"><b>'+d.group+'</b><small>Blood Group</small></span></span>'+
   '<div class="photo-wrap">'+photoImg(d,"donor-photo")+
   '<span class="status-dot '+e.state+'" title="'+esc(e.label)+'"></span></div>'+
   '<div class="donor-name"><h3>'+esc(d.name)+(d.verified?VERIFIED:"")+'</h3>'+
   (d.verified?'<div class="verified-line">🛡️ Verified Donor</div>':'<div class="verified-line unverified">যাচাই হয়নি</div>')+
   '<div class="donor-loc">'+PIN+'<span>'+esc(currentLoc(d))+', '+esc(d.district)+'</span></div>'+
   '</div>'+
   '</div>'+
  '<div class="donor-stats donor-stats-v2">'+
   '<div><b>🩸 '+(d.total?bn(d.total):"০")+'</b><span>মোট রক্তদান</span></div>'+
   '<div><b>📅 '+(d.last?fmtShort(d.last):(d.total>0?"মনে নেই":"—"))+'</b><span>সর্বশেষ রক্তদান</span></div>'+
   '<div><b>'+(e.ready?"✓ প্রস্তুত":"⏳ "+(e.remain?bn(e.remain)+" দিন":"—"))+'</b><span>'+(e.ready?"রক্ত দিতে পারবেন":"পরবর্তী সুযোগ")+'</span></div></div>'+
  '<div class="pill-row">'+
   (av.key==="available"?"":'<span class="pill '+av.cls+'">'+av.label+'</span>')+
   (d.demo?'<span class="pill demo-pill">Demo</span>':'<span class="pill em">প্রকৃত রক্তদাতা</span>')+
   (d.platelet?'<span class="pill em">প্লাটিলেট দিতে প্রস্তুত</span>':"")+'</div>'+
  (badges?'<div class="badge-shelf" aria-label="সম্মাননা ব্যাজ">'+badges+'<span class="badge-quote">“রক্ত দিন, জীবন বাঁচান” ❤️</span></div>':"")+
  (publicNote(d)?'<p class="meta donor-note">“'+esc(publicNote(d))+'”</p>':"")+
  '<div class="card-actions donor-actions">'+
   '<button class="btn btn-red btn-sm" data-profile="'+d.id+'">👤 প্রোফাইল দেখুন</button>'+contact+
  '</div><button class="text-link donor-report" data-report="'+d.id+'">অভিযোগ জানান</button></div></article>';
}
function filteredDonors(){
 var ownPhone="";try{var s=JSON.parse(localStorage.getItem("ah_session_v2")||"null");if(s)ownPhone=s.phone||"";}catch(e){}
 var list=state.donors.filter(function(d){
  if(document.body&&document.body.getAttribute("data-page")==="home"&&ownPhone&&d.phone===ownPhone)return false;
  if(filters.group){
    if(filters.compat){ if(COMPAT[filters.group].indexOf(d.group)<0)return false; }
    else if(d.group!==filters.group)return false;
  }
  if(filters.district&&d.district!==filters.district&&currentLoc(d).indexOf(filters.district)<0)return false;
  if(filters.upazila&&d.upazila!==filters.upazila)return false;
  if(filters.platelet&&!d.platelet)return false;
  if(filters.verified&&!d.verified)return false;
  if(filters.ready&&!eligibility(d).ready)return false;
  if(filters.text){
    var hay=(d.name+" "+d.district+" "+d.upazila+" "+(d.area||"")+" "+currentLoc(d)).toLowerCase();
    if(hay.indexOf(filters.text.toLowerCase())<0)return false;
  }
  return true;
 });
 if(filters.sort)list.sort(function(a,b){
   if(filters.sort==="total")return b.total-a.total;
   if(filters.sort==="name")return a.name.localeCompare(b.name,"bn");
   if(filters.sort==="verified"&&a.verified!==b.verified)return a.verified?-1:1;
   if(filters.sort==="ready"){
     var ea=eligibility(a).ready?0:1, eb=eligibility(b).ready?0:1;
     if(ea!==eb)return ea-eb;
   }
   return 0;
 });
 return list;
}
function renderDonors(){
 if(!$("#donorGrid"))return;
 var list=filteredDonors();
 $("#resultCount").textContent=bn(list.length)+" জন রক্তদাতা পাওয়া গেছে"+
   (filters.group?(filters.compat?" — "+filters.group+" রোগীর জন্য মিলে যায় এমন সব গ্রুপসহ":" — "+filters.group+" গ্রুপ"):"")+
   (filters.ready?" · শুধু প্রস্তুত রক্তদাতা":" · সকল রক্তদাতা প্রদর্শিত হচ্ছে");
 $("#donorGrid").innerHTML=list.length?list.map(donorCard).join(""):
  '<div class="card empty" style="grid-column:1/-1" role="status">দুঃখিত, আপনার নির্বাচিত তথ্য অনুযায়ী কোনো রক্তদাতা পাওয়া যায়নি। অন্য রক্তের গ্রুপ বা এলাকা নির্বাচন করে আবার চেষ্টা করুন।</div>';
}
function renderLeader(){
 if(!$("#leaderGrid"))return;
 var top=state.donors.slice().sort(function(a,b){return b.total-a.total;}).slice(0,4);
 $("#leaderGrid").innerHTML=top.map(function(d,i){
  return '<article class="card leader-card"><span class="donor-group-corner" aria-label="রক্তের গ্রুপ '+d.group+'">🩸 '+d.group+'</span><span class="rank-medal r'+(i+1)+'">'+bn(i+1)+'</span>'+
   '<div class="photo-wrap" style="align-self:flex-start">'+photoImg(d,"donor-photo")+'</div>'+
   '<div><h3 style="margin:0;font-size:1.1rem;display:flex;gap:6px;align-items:center;flex-wrap:wrap">'+esc(d.name)+(d.verified?VERIFIED:"")+'</h3>'+
   '<div class="donor-loc">'+PIN+'<span>'+esc(d.upazila)+', '+esc(d.district)+'</span></div></div>'+
   '<div class="pill-row">'+
   adminPill(d)+specialBadgePills(d)+badgePills(d.total,d.verified,manualTierSlugs(d))+'</div>'+
   '<p class="meta" style="margin:0">'+(d.total?'মোট <b>'+bn(d.total)+' বার</b> রক্তদান করেছেন':'<b>এর আগে দেই নাই</b>')+'</p>'+
   '<div class="card-actions"><button class="btn btn-soft btn-sm" data-profile="'+d.id+'">প্রোফাইল দেখুন</button></div></article>';
 }).join("");
}
function renderThal(){
 if(!$("#thalGrid"))return;
 $("#thalGrid").innerHTML=state.thal.map(function(t){
  return '<article class="card req-card"><div class="req-band"><div class="group-badge">'+t.group+'</div>'+
   '<div><h3>'+esc(t.name)+'</h3><div class="meta">'+esc(t.upazila)+', '+esc(t.district)+'</div></div></div>'+
   '<div class="req-body"><div class="pill-row"><span class="pill red">'+esc(t.need)+'</span>'+
   '<span class="pill demo-pill">Demo</span><span class="pill amber">পরবর্তী প্রয়োজন: '+esc(t.next)+'</span></div>'+
   '<p class="meta" style="margin:0">নিয়মিত রক্ত দিতে আগ্রহী হলে আমাদের জানান। রোগীর পরিচয় গোপন রাখা হয়; আমাদের টিম সব ব্যবস্থা করবে।</p>'+
   '<div class="card-actions"><button class="btn btn-em btn-sm" data-thal="'+t.id+'">নিয়মিত রক্ত দিতে চাই</button></div></div></article>';
 }).join("");
}
function renderCamps(){
 if(!$("#campGrid"))return;
 $("#noticeText").textContent=state.notice;
 $("#campGrid").innerHTML=state.camps.map(function(c){
  return '<article class="card req-card"><div class="req-body" style="padding-top:18px"><h3 style="margin:0;font-size:1.12rem">'+esc(c.title)+'</h3>'+
   '<p class="meta" style="margin:0">স্থান: <b>'+esc(c.place)+'</b><br>সময়: <b>'+esc(c.date)+'</b></p>'+
   '<span class="pill em" style="align-self:flex-start">'+esc(c.district)+' জেলা</span></div></article>';
 }).join("");
 var sel=document.querySelector('#campForm select[name="camp"]');
 sel.innerHTML='<option value="">ক্যাম্প নির্বাচন করুন</option>'+state.camps.map(function(c){return '<option>'+esc(c.title)+'</option>';}).join("")+
   '<option>যেকোনো ক্যাম্পে অংশ নিতে আগ্রহী</option>';
}
function renderCompat(){
 if(!$("#compatGrid"))return;
 $("#compatGrid").innerHTML=GROUPS.map(function(g){
  return '<div class="card cell"><b class="big">'+g+'</b> <span class="meta">গ্রুপের রোগী যাঁদের রক্ত গ্রহণ করতে পারবেন</span>'+
   '<div style="margin-top:9px;display:flex;flex-wrap:wrap;gap:6px">'+
   COMPAT[g].map(function(x){return '<span class="pill '+(x===g?"red":"em")+'">'+x+'</span>';}).join("")+
   '</div></div>';
 }).join("");
}
function renderHospitals(){
 if(!$("#hospGrid"))return;
 $("#hospTabs").innerHTML=Object.keys(DISTRICTS).map(function(d){
  return '<button class="chip'+(d===hospDistrict?" em-on":"")+'" data-hosp="'+esc(d)+'" aria-pressed="'+(d===hospDistrict)+'">'+esc(d)+'</button>';
 }).join("");
 if(!hospDistrict||!HOSPITALS[hospDistrict]){
  $("#hospGrid").innerHTML='<div class="card empty" style="grid-column:1/-1">হাসপাতাল দেখতে উপরে নিজে জেলা নির্বাচন করুন।</div>';return;}
 var rows=HOSPITALS[hospDistrict].map(function(h){
  return '<article class="card req-card"><div class="req-body" style="padding-top:18px"><h3 style="margin:0;font-size:1.1rem">'+esc(h[0])+'</h3>'+
   '<p class="meta" style="margin:0">'+esc(h[1])+' · '+esc(hospDistrict)+' জেলা</p>'+
   '<p class="meta" style="margin:0">যোগাযোগ: <b>017xx-xxxxxx</b> <span class="pill">নমুনা নম্বর</span></p></div></article>';
 }).join("");
 rows+='<article class="card req-card"><div class="req-body" style="padding-top:18px"><h3 style="margin:0;font-size:1.1rem">অ্যাম্বুলেন্স সেবা — '+esc(hospDistrict)+'</h3>'+
  '<p class="meta" style="margin:0">সরকারি অ্যাম্বুলেন্সের জন্য হাসপাতালের জরুরি বিভাগে যোগাযোগ করুন। জরুরি প্রয়োজনে <b>৯৯৯</b> নম্বরে কল করুন।</p>'+
  '<p class="meta" style="margin:0">স্থানীয় অ্যাম্বুলেন্স: <b>017xx-xxxxxx</b> <span class="pill">নমুনা নম্বর</span></p></div></article>';
 $("#hospGrid").innerHTML=rows;
}
function renderCoords(){
 if(!$("#coordGrid"))return;
 $("#coordGrid").innerHTML=Object.keys(DISTRICTS).map(function(d){
  var n=state.donors.filter(function(x){return x.district===d;}).length;
  var ready=state.donors.filter(function(x){return x.district===d&&eligibility(x).ready;}).length;
  return '<div class="card cell"><b>'+esc(d)+' জেলা</b>'+
   '<div class="meta">রক্তদাতা <b>'+bn(n)+' জন</b> · এখন প্রস্তুত <b>'+bn(ready)+' জন</b></div>'+
   '<span class="pill demo-pill">Demo</span></div>';
 }).join("");
}
function renderFaq(){
 if(!$("#faqBox"))return;
 var faqs=[
  ["কীভাবে রক্তদাতা হিসেবে রেজিস্ট্রেশন করব?","রক্তদাতা হিসেবে যুক্ত হোন-এ গিয়ে তথ্য দিয়ে রেজিস্ট্রেশন করুন। যাচাইয়ের পর প্রোফাইলে যাচাইকৃত ব্যাজ আসবে।"],
  ["রক্তের অনুরোধ কীভাবে জানাব?","জরুরি রক্তের অনুরোধে গিয়ে রোগীর তথ্য দিয়ে জানান।"],
  ["রেজিস্ট্রেশন ছাড়াই কি রক্তের অনুরোধ করা যাবে?","হ্যাঁ, রক্তের অনুরোধ জানাতে আগে রেজিস্ট্রেশন লাগবে না।"],
  ["রক্তদাতার তথ্য কীভাবে যাচাই করা হয়?","আমাদের টিম ফোনে কথা বলে যাচাই করে। যাচাই হলে প্রোফাইলে যাচাইকৃত ব্যাজ দেওয়া হয়।"],
  ["রক্তদানের পর কতদিন অপেক্ষা করতে হবে?","এটা শরীরের ওপর নির্ভর করে। আবার রক্ত দেওয়ার আগে ব্লাড ব্যাংক থেকে জেনে নিন।"],
  ["আমার মোবাইল নম্বর কি সবাই দেখতে পাবে?","না। রেজিস্ট্রেশনের সময় আপনি যেভাবে বেছে দেবেন, সেভাবেই দেখানো হবে।"],
  ["কীভাবে নিজের প্রোফাইল বদলাব?","লগইন করে প্রোফাইলে গিয়ে তথ্য বদলাতে পারবেন।"],
  ["ভুল তথ্য বা প্রতারণার অভিযোগ কোথায় জানাব?","আমাদের অফিসিয়াল যোগাযোগ মাধ্যমের মাধ্যমে অভিযোগ জানাতে পারবেন।"]
 ];
 $("#faqBox").innerHTML=faqs.map(function(f){
  return '<details class="faq"><summary>'+f[0]+'</summary><div class="body">'+f[1]+'</div></details>';
 }).join("");
}
function renderAll(){renderStats();renderAvail();renderRequests();renderDonors();renderLeader();renderThal();renderCamps();renderHospitals();renderCoords();}


function openModal(html){$("#modalBox").innerHTML='<button class="x" data-close aria-label="বন্ধ করুন">✕</button>'+html;
 $("#modalBack").classList.add("open");}
function closeModal(){$("#modalBack").classList.remove("open");}
if($("#modalBack"))$("#modalBack").addEventListener("click",function(ev){
 if(ev.target===this||ev.target.hasAttribute("data-close"))closeModal();});
document.addEventListener("keydown",function(ev){if(ev.key==="Escape")closeModal();});

function copyText(text,msg){
 function done(){toast(msg||"কপি করা হয়েছে");}
 if(navigator.clipboard&&navigator.clipboard.writeText){
   navigator.clipboard.writeText(text).then(done,function(){fallback();});
 }else fallback();
 function fallback(){
   var ta=document.createElement("textarea");ta.value=text;ta.style.position="fixed";ta.style.opacity="0";
   document.body.appendChild(ta);ta.select();
   try{document.execCommand("copy");done();}catch(e){toast("কপি করা যায়নি, আবার চেষ্টা করুন");}
   ta.remove();
 }
}

function profileModal(id){
 var d=findDonor(id);if(!d)return;
 var e=eligibility(d), nb=d.verified?nextBadge(d.total):null;
 openModal('<span class="donor-group-corner modal-group-corner" aria-label="রক্তের গ্রুপ '+d.group+'">🩸 '+d.group+'</span><div class="profile-hero modal-profile-hero">'+photoImg(d,"")+
  '<div><h3 style="margin:0;display:flex;gap:6px;align-items:center;flex-wrap:wrap">'+esc(d.name)+(d.verified?VERIFIED:"")+'</h3>'+
  '<div class="donor-loc">'+PIN+'<span>স্থায়ী: '+esc(d.upazila)+', '+esc(d.district)+(d.area?" · "+esc(d.area):"")+'</span></div>'+
  '<div class="donor-loc"><span style="font-weight:700;color:var(--red-dark)">বর্তমানে: '+esc(currentLoc(d))+'</span></div>'+
  '<div class="pill-row" style="margin-top:7px">'+
  adminPill(d)+specialBadgePills(d)+badgePills(d.total,d.verified,manualTierSlugs(d))+
  (d.platelet?'<span class="pill em">প্লাটিলেট দিতে প্রস্তুত</span>':"")+
  '</div></div></div>'+
  '<div class="elig '+e.state+'">'+e.label+
   (!e.ready&&e.next?'<div class="progress"><i style="width:'+e.progress+'%"></i></div>':"")+'</div>'+
  '<dl class="kv">'+
  '<dt>মোট রক্তদান</dt><dd>'+(d.total?bn(d.total)+' বার':'এর আগে দেই নাই')+(nb&&d.total?' · আর '+bn(nb.need)+' বার রক্তদানে '+nb.name+' ব্যাজ':"")+'</dd>'+
  '<dt>সর্বশেষ রক্তদান</dt><dd>'+(d.last?fmtDate(d.last):(d.total>0?"সঠিক মনে নেই":"এর আগে দেই নাই"))+'</dd>'+
  '<dt>পরবর্তী রক্তদানের তারিখ</dt><dd>'+(e.ready?"বর্তমানে প্রস্তুত":(e.next?fmtDate(e.next.toISOString().slice(0,10)):"জানা নেই"))+'</dd>'+
  '<dt>যাচাইয়ের অবস্থা</dt><dd>'+(d.verified?"যাচাইকৃত":"যাচাই হয়নি")+'</dd>'+
  (publicNote(d)?'<dt>রক্তদাতার বার্তা</dt><dd>'+esc(publicNote(d))+'</dd>':"")+
  '</dl>'+
  '<div style="display:flex;flex-wrap:wrap;gap:8px">'+
  (d.gender==="female"||d.hideNumber
    ?'<button class="btn btn-red btn-sm" data-admin-contact="'+d.id+'">সমন্বয়কের মাধ্যমে যোগাযোগ</button>'
    :(revealed[d.id]?'<a class="btn btn-red btn-sm" href="tel:'+d.phone+'">'+CALL+' '+prettyPhone(d.phone)+'</a>'+
        '<a class="icon-btn" target="_blank" rel="noopener" aria-label="হোয়াটসঅ্যাপে যোগাযোগ করুন" href="https://wa.me/88'+d.phone+'">'+WA+'</a>'
      :'<button class="btn btn-red btn-sm" data-reveal="'+d.id+'">নম্বর দেখুন</button>'))+
  '<button class="btn btn-em btn-sm" data-idcard="'+d.id+'">রক্তদাতা কার্ড ডাউনলোড করুন</button>'+
  '<button class="btn btn-soft btn-sm" data-idshare="'+d.id+'">কার্ড শেয়ার করুন</button>'+
  '<button class="btn btn-red btn-sm" type="button" data-poster-open>পোস্টার বানান</button>'+
  '</div>'+
  '<p class="note" style="margin-top:12px">অনুগ্রহ করে শুধু প্রকৃত প্রয়োজনে যোগাযোগ করুন। কেউ অগ্রিম অর্থ দাবি করলে আমাদের জানান।</p>');
}

function matchModal(reqId){
 var r=state.requests.filter(function(x){return x.id===reqId;})[0];if(!r)return;
 var list=state.donors.filter(function(d){
   return COMPAT[r.group].indexOf(d.group)>=0&&eligibility(d).ready;});
 list.sort(function(a,b){
   var da=a.district===r.district?0:1, db=b.district===r.district?0:1;
   if(da!==db)return da-db;
   var ga=a.group===r.group?0:1, gb=b.group===r.group?0:1;
   if(ga!==gb)return ga-gb;
   if(a.verified!==b.verified)return a.verified?-1:1;
   return b.total-a.total;
 });
 var html='<h3>'+r.group+' রোগীর জন্য উপযুক্ত রক্তদাতা</h3>'+
  '<p class="note" style="margin-top:0">'+esc(r.hospital)+', '+esc(r.district)+' — একই জেলার রক্তদাতাদের অগ্রাধিকার দেওয়া হয়েছে। মোট '+bn(list.length)+' জন উপযুক্ত ও প্রস্তুত রক্তদাতা পাওয়া গেছে।</p>';
 if(!list.length){
   html+='<div class="elig amber">বর্তমানে এই গ্রুপের কোনো প্রস্তুত রক্তদাতা পাওয়া যাচ্ছে না। অনুরোধটি হোয়াটসঅ্যাপে শেয়ার করুন এবং আমাদের জানান — আমরাও অনুসন্ধান করছি।</div>';
 }else{
   html+=list.slice(0,8).map(function(d){
     var action=(d.gender==="female"||d.hideNumber)
       ?'<button class="btn btn-em btn-sm" data-admin-contact="'+d.id+'">সমন্বয়কের মাধ্যমে যোগাযোগ</button>'
       :(revealed[d.id]
         ?'<a class="btn btn-red btn-sm" href="tel:'+d.phone+'">'+prettyPhone(d.phone)+'</a>'
         :'<button class="btn btn-red btn-sm" data-reveal-match="'+d.id+'" data-req="'+r.id+'">নম্বর দেখুন</button>');
     return '<div class="match-row">'+photoImg(d,"")+
       '<div class="grow"><b>'+esc(d.name)+'</b> <span class="pill red">'+d.group+'</span>'+
       (d.district===r.district?' <span class="pill green">একই জেলা</span>':"")+
       '<div class="meta">'+esc(d.upazila)+', '+esc(d.district)+' · '+bn(d.total)+' বার রক্তদান'+(d.verified?" · যাচাইকৃত":"")+'</div></div>'+
       action+'</div>';
   }).join("");
 }
 html+='<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:6px">'+
   '<a class="btn btn-soft btn-sm" target="_blank" rel="noopener" href="https://wa.me/?text='+encodeURIComponent(requestShareText(r))+'">হোয়াটসঅ্যাপে শেয়ার করুন</a>'+
   '<button class="btn btn-soft btn-sm" data-copy-req="'+r.id+'">কপি করুন</button></div>';
 openModal(html);
}

function drawIdCard(d,done){
 var c=$("#idCanvas"),x=c.getContext("2d");
 var g=x.createLinearGradient(0,0,1000,620);g.addColorStop(0,"#033327");g.addColorStop(1,"#0a7a5c");
 x.fillStyle=g;x.fillRect(0,0,1000,620);
 x.fillStyle="#c9a227";x.fillRect(0,0,1000,14);x.fillRect(0,606,1000,14);
 x.fillStyle="#ffffff";x.font="700 42px 'Hind Siliguri',sans-serif";
 x.fillText("AH Blood Connect Rangpur",56,88);
 x.font="500 29px 'Hind Siliguri',sans-serif";x.fillStyle="#d9efe4";
 x.fillText("রক্তদাতার পরিচয় কার্ড",56,134);
 x.font="500 24px 'Hind Siliguri',sans-serif";x.fillStyle="#bfe0cf";
 x.fillText("আলহেরা অ্যাসোসিয়েশনের একটি অঙ্গ সংগঠন",56,168);
 function finish(img){
   /* photo circle */
   x.save();x.beginPath();x.arc(150,300,92,0,Math.PI*2);x.closePath();x.clip();
   if(img){x.drawImage(img,58,208,184,184);}
   else{x.fillStyle="#dcefe4";x.fillRect(58,208,184,184);}
   x.restore();
   x.lineWidth=6;x.strokeStyle="#f3d267";x.beginPath();x.arc(150,300,92,0,Math.PI*2);x.stroke();
   /* group badge */
   x.fillStyle="#c81e2b";roundRect(x,778,196,166,166,28);x.fill();
   x.fillStyle="#fff";x.font="700 70px 'Hind Siliguri',sans-serif";x.textAlign="center";
   x.fillText(d.group,861,300);x.textAlign="left";
   x.font="700 54px 'Hind Siliguri',sans-serif";x.fillStyle="#fff";
   x.fillText(d.name,282,262);
   x.font="500 33px 'Hind Siliguri',sans-serif";x.fillStyle="#e7f4ec";
   var lines=[d.upazila+", "+d.district+(d.area?" · "+d.area:""),
     "মোট রক্তদান: "+bn(d.total)+" বার",
     "সর্বশেষ রক্তদান: "+fmtDate(d.last),
     d.verified?"যাচাইকৃত রক্তদাতা":"যাচাই হয়নি"];
   lines.forEach(function(t,i){x.fillText(t,282,322+i*54);});
   x.font="600 28px 'Hind Siliguri',sans-serif";x.fillStyle="#f3d267";
   x.fillText("রক্ত দিন কিংবা রক্ত নিন, সংযোগ হোক মানবতার বন্ধনে",56,566);
   done(c);
 }
 var img=new Image();
 img.onload=function(){finish(img);};
 img.onerror=function(){finish(null);};
 img.src=photoSrc(d);
}
function roundRect(x,a,b,w,h,r){x.beginPath();x.moveTo(a+r,b);x.arcTo(a+w,b,a+w,b+h,r);
 x.arcTo(a+w,b+h,a,b+h,r);x.arcTo(a,b+h,a,b,r);x.arcTo(a,b,a+w,b,r);x.closePath();}
function downloadId(id){
 var d=findDonor(id);if(!d)return;
 drawIdCard(d,function(c){c.toBlob(function(blob){
  var a=document.createElement("a");a.href=URL.createObjectURL(blob);
  a.download="AH-Donor-ID-"+d.group.replace("+","pos").replace("-","neg")+".png";
  document.body.appendChild(a);a.click();a.remove();
  setTimeout(function(){URL.revokeObjectURL(a.href);},4000);
  toast("কার্ড ডাউনলোড হচ্ছে");
 },"image/png");});
}
function shareId(id){
 var d=findDonor(id);if(!d)return;
 var text="আমি "+d.name+", আমার রক্তের গ্রুপ "+d.group+"। এলাকা: "+d.upazila+", "+d.district+"। এখন পর্যন্ত "+bn(d.total)+" বার রক্তদান করেছি। প্রয়োজনে AH Blood Connect-এ আমার প্রোফাইল পাবেন।";
 drawIdCard(d,function(c){c.toBlob(function(blob){
  var file=new File([blob],"AH-Donor-ID.png",{type:"image/png"});
  if(navigator.canShare&&navigator.canShare({files:[file]})){
    navigator.share({files:[file],title:"AH Blood Connect রক্তদাতা কার্ড",text:text}).catch(function(){});
  }else if(navigator.share){
    navigator.share({title:"AH Blood Connect রক্তদাতা কার্ড",text:text}).catch(function(){});
  }else{
    window.open("https://wa.me/?text="+encodeURIComponent(text),"_blank");
  }
 },"image/png");});
}
function demoNoteHtml(demo){
 return demo?'<p class="note"><span class="pill demo-pill">Demo</span> এটি নমুনা তথ্য — এখানে কিছু পাঠানো হবে না।</p>':"";
}
function namePhoneMsgFields(msgLabel,msgPlaceholder){
 return '<label class="f"><span>আপনার নাম *</span><input name="name" required maxlength="80"></label>'+
  '<label class="f"><span>আপনার মোবাইল নম্বর *</span><input name="phone" required inputmode="tel" placeholder="01XXXXXXXXX"></label>'+
  '<label class="f full"><span>'+msgLabel+'</span><textarea name="msg" maxlength="900" placeholder="'+msgPlaceholder+'"></textarea></label>';
}
function validNamePhone(f){
 if(String(f.get("name")||"").trim().length<2){toast("আপনার পূর্ণ নাম লিখুন।");return false;}
 if(!validPhone(f.get("phone"))){toast("সঠিক ১১ সংখ্যার মোবাইল নম্বর দিন (01 দিয়ে শুরু)।");return false;}
 return true;
}
/* Female / hidden-number donor contact: real request to admin via reports
   (category other, target donor). Demo donor: nothing is sent. */
function adminContactModal(d){
 if(!d)return;
 openModal('<h3>সমন্বয়কের মাধ্যমে যোগাযোগ</h3><p class="note">'+
  esc(d.name)+'-এর নম্বর সরাসরি প্রকাশ করা হয় না। আপনার নাম ও মোবাইল নম্বর দিন; আমাদের টিম যোগাযোগ করিয়ে দেবে।</p>'+
  demoNoteHtml(d.demo||!isUuid(d.dbId))+
  '<form id="modalForm"><div class="form-grid">'+
  namePhoneMsgFields("অতিরিক্ত তথ্য (ঐচ্ছিক)","হাসপাতালের নাম ও কখন প্রয়োজন, উল্লেখ করুন")+
  '</div><button class="btn btn-em" type="submit" style="width:100%;margin-top:12px">পাঠান</button></form>');
 $("#modalForm").addEventListener("submit",function(ev){
  ev.preventDefault();var f=new FormData(this);
  if(!validNamePhone(f))return;
  if(d.demo||!isUuid(d.dbId)){toast("Demo রক্তদাতা — অনুরোধ পাঠানো হয়নি।");return;}
  var btn=this.querySelector('[type="submit"]');setBusy(btn,true);
  var msg=String(f.get("msg")||"").trim();
  postReport({target_type:"donor",target_id:d.dbId,category:"other",
   reporter_name:String(f.get("name")).trim(),reporter_mobile:cleanPhone(f.get("phone")),
   details:("সমন্বয়কের মাধ্যমে যোগাযোগের অনুরোধ — "+d.name+" ("+d.group+")"+(msg?" · "+msg:"")).slice(0,1000)})
  .then(function(){closeModal();toast("আপনার অনুরোধ আমাদের টিমের কাছে পৌঁছেছে। টিম যোগাযোগ করিয়ে দেবে, ইনশাআল্লাহ।");})
  .catch(function(){setBusy(btn,false);toast("অনুরোধ পাঠানো যায়নি। ইন্টারনেট দেখে আবার চেষ্টা করুন।");});
 });
}
var REPORT_CATEGORIES=[["wrong_info","ভুল তথ্য"],["fake","ভুয়া প্রোফাইল"],
 ["fraud","প্রতারণা / অগ্রিম টাকা দাবি"],["harassment","হয়রানি"],
 ["unreachable","যোগাযোগ করা যায় না"],["other","অন্যান্য"]];
function reportModal(d){
 if(!d)return;
 openModal('<h3>অভিযোগ জানান</h3><p class="note">'+
  esc(d.name)+' সম্পর্কে অভিযোগের ধরন বেছে বিবরণ লিখুন। আপনার পরিচয় গোপন রাখা হবে।</p>'+
  demoNoteHtml(d.demo||!isUuid(d.dbId))+
  '<form id="modalForm"><div class="form-grid">'+
  '<label class="f"><span>আপনার নাম *</span><input name="name" required maxlength="80"></label>'+
  '<label class="f"><span>আপনার মোবাইল নম্বর *</span><input name="phone" required inputmode="tel" placeholder="01XXXXXXXXX"></label>'+
  '<label class="f full"><span>অভিযোগের ধরন *</span><select name="category" required>'+
  '<option value="">অভিযোগের ধরন নির্বাচন করুন</option>'+
  REPORT_CATEGORIES.map(function(c){return '<option value="'+c[0]+'">'+c[1]+'</option>';}).join("")+
  '</select></label>'+
  '<label class="f full"><span>বিবরণ *</span><textarea name="details" required maxlength="1000" placeholder="যেমন: তিনি অগ্রিম অর্থ দাবি করেছেন কি না, কবে ঘটেছে"></textarea></label>'+
  '</div><button class="btn btn-em" type="submit" style="width:100%;margin-top:12px">অভিযোগ পাঠান</button></form>');
 $("#modalForm").addEventListener("submit",function(ev){
  ev.preventDefault();var f=new FormData(this);
  if(!validNamePhone(f))return;
  if(!f.get("category")){toast("অভিযোগের ধরন নিজে নির্বাচন করুন।");return;}
  var details=String(f.get("details")||"").trim();
  if(!details){toast("অভিযোগের বিবরণ লিখুন।");return;}
  if(d.demo||!isUuid(d.dbId)){toast("Demo রক্তদাতা — অভিযোগ পাঠানো হয়নি।");return;}
  var btn=this.querySelector('[type="submit"]');setBusy(btn,true);
  postReport({target_type:"donor",target_id:d.dbId,category:f.get("category"),
   reporter_name:String(f.get("name")).trim(),reporter_mobile:cleanPhone(f.get("phone")),
   details:details.slice(0,1000)})
  .then(function(){closeModal();toast("অভিযোগটি আমাদের টিমের কাছে পৌঁছেছে। আপনার পরিচয় গোপন রাখা হবে।");})
  .catch(function(){setBusy(btn,false);toast("অভিযোগ পাঠানো যায়নি। ইন্টারনেট দেখে আবার চেষ্টা করুন।");});
 });
}
/* No backend table yet (thalassemia regular donor): honest copy-to-send,
   never claims the info reached the team. */
function honestCopyModal(title,sub,buildText){
 openModal('<h3>'+title+'</h3><p class="note">'+sub+'</p>'+
  '<p class="note">অনলাইনে এই আবেদন এখনো চালু হয়নি — এখানে তথ্য পাঠানো হবে না। তথ্য লিখে লেখাটি কপি করে সমন্বয়ক বা আমাদের Facebook পেজে পাঠান।</p>'+
  '<form id="modalForm"><div class="form-grid">'+
  namePhoneMsgFields("অতিরিক্ত তথ্য (ঐচ্ছিক)","আপনার রক্তের গ্রুপ ও এলাকা লিখুন")+
  '</div><button class="btn btn-em" type="submit" style="width:100%;margin-top:12px">লেখাটি কপি করুন</button></form>');
 $("#modalForm").addEventListener("submit",function(ev){
  ev.preventDefault();var f=new FormData(this);
  if(!validNamePhone(f))return;
  copyText(buildText(f),"লেখাটি কপি করা হয়েছে — সমন্বয়ক বা Facebook পেজে পাঠিয়ে দিন। এখান থেকে কিছু পাঠানো হয়নি।");
 });
}
document.addEventListener("click",function(ev){
 var t=ev.target.closest("[data-reveal],[data-reveal-match],[data-profile],[data-report],[data-admin-contact],[data-guest],[data-thal],[data-idcard],[data-idshare],[data-hosp],[data-match],[data-copy-req],[data-avail],[data-close-req]");
 if(!t)return;
 if(t.hasAttribute("data-avail")){
   var g=t.getAttribute("data-avail");
   filters.group=g;filters.ready=true;
   document.querySelectorAll("#groupChips .chip").forEach(function(c){
     c.classList.toggle("on",c.getAttribute("data-g")===g);});
   var tr=$("#tReady");tr.classList.add("em-on");tr.setAttribute("aria-pressed","true");
   renderDonors();
   document.getElementById("donors").scrollIntoView({behavior:"smooth"});
 }
 if(t.hasAttribute("data-match"))matchModal(+t.getAttribute("data-match"));
 if(t.hasAttribute("data-copy-req")){
   var cr=state.requests.filter(function(x){return x.id===+t.getAttribute("data-copy-req");})[0];
   if(cr)copyText(requestShareText(cr),"লেখাটি কপি করা হয়েছে।");
 }
 if(t.hasAttribute("data-reveal")){revealed[+t.getAttribute("data-reveal")]=true;renderDonors();
   var d=findDonor(+t.getAttribute("data-reveal"));
   if(d&&$("#modalBack").classList.contains("open"))profileModal(d.id);
   toast("নম্বরটি প্রদর্শিত হচ্ছে। অনুগ্রহ করে শুধু প্রকৃত প্রয়োজনে যোগাযোগ করুন।");}
 if(t.hasAttribute("data-reveal-match")){
   revealed[+t.getAttribute("data-reveal-match")]=true;renderDonors();
   matchModal(+t.getAttribute("data-req"));
   toast("নম্বরটি প্রদর্শিত হচ্ছে। অনুগ্রহ করে শুধু প্রকৃত প্রয়োজনে যোগাযোগ করুন।");}
 if(t.hasAttribute("data-profile"))profileModal(+t.getAttribute("data-profile"));
 if(t.hasAttribute("data-idcard"))downloadId(+t.getAttribute("data-idcard"));
 if(t.hasAttribute("data-idshare"))shareId(+t.getAttribute("data-idshare"));
 if(t.hasAttribute("data-admin-contact"))adminContactModal(findDonor(+t.getAttribute("data-admin-contact")));
 if(t.hasAttribute("data-report"))reportModal(findDonor(+t.getAttribute("data-report")));
 if(t.hasAttribute("data-guest")){
   var r=state.requests.filter(function(x){return x.id===+t.getAttribute("data-guest");})[0];
   if(!r)return;
   openModal('<h3>রক্ত দিতে চাই</h3><p class="note">'+r.group+' · '+esc(r.hospital)+
    ' — রেজিস্ট্রেশন ছাড়াই সাড়া দিতে পারবেন। আপনার নম্বর শুধু রোগীর স্বজন ও আমাদের টিমের কাছে থাকবে; প্রকাশ্যে প্রদর্শিত হবে না।</p>'+
    demoNoteHtml(r.demo)+
    '<form id="modalForm"><div class="form-grid">'+
    '<label class="f"><span>আপনার নাম *</span><input name="name" required maxlength="80"></label>'+
    '<label class="f"><span>মোবাইল নম্বর *</span><input name="phone" required inputmode="tel" placeholder="01XXXXXXXXX"></label>'+
    '<label class="f"><span>আপনার রক্তের গ্রুপ *</span><select name="group" required><option value="">রক্তের গ্রুপ নির্বাচন করুন</option>'+GROUPS.map(function(g){return '<option>'+g+'</option>';}).join("")+'</select></label>'+
    '</div><button class="btn btn-em" type="submit" style="width:100%;margin-top:12px">নিশ্চিত করুন</button></form>');
   $("#modalForm").addEventListener("submit",function(e2){
     e2.preventDefault();var f=new FormData(this);
     if(!validNamePhone(f))return;
     if(!f.get("group")){toast("আপনার রক্তের গ্রুপ নিজে নির্বাচন করুন");return;}
     if(r.demo){toast("Demo অনুরোধ — সাড়া পাঠানো হয়নি।");return;}
     if(!isUuid(r.dbId)){toast("এই অনুরোধের তথ্য হালনাগাদ হয়নি; পেজটি রিফ্রেশ করে আবার চেষ্টা করুন।");return;}
     var btn=this.querySelector('[type="submit"]');setBusy(btn,true);
     sbPost("guest_responses",{request_id:r.dbId,
       name:String(f.get("name")).trim(),blood_group:f.get("group"),
       mobile:cleanPhone(f.get("phone"))},false)
     .then(function(){closeModal();toast("আল্লাহ আপনাকে উত্তম প্রতিদান দিন। আপনার সাড়া পৌঁছেছে।");})
     .catch(function(){setBusy(btn,false);toast("সাড়া পাঠানো যায়নি। ইন্টারনেট দেখে আবার চেষ্টা করুন।");});
   });
 }
 if(t.hasAttribute("data-thal")){
   var th=state.thal.filter(function(x){return x.id===+t.getAttribute("data-thal");})[0];
   if(th)honestCopyModal("নিয়মিত রক্তদাতা হতে চাই",
     esc(th.name)+"-এর জন্য প্রতি মাসে রক্ত দিতে আগ্রহী হলে নাম ও মোবাইল নম্বর লিখুন।",
     function(f){return "আসসালামু আলাইকুম। আমি "+String(f.get("name")).trim()+
       " ("+cleanPhone(f.get("phone"))+")। "+th.name+" ("+th.group+
       ")-এর জন্য নিয়মিত রক্ত দিতে আগ্রহী।"+(f.get("msg")?" "+f.get("msg"):"")+
       "\n— AH Blood Connect";});
 }
 if(t.hasAttribute("data-hosp")){hospDistrict=t.getAttribute("data-hosp");renderHospitals();}
 if(t.hasAttribute("data-close-req")){
   var cr2=state.requests.filter(function(x){return x.id===+t.getAttribute("data-close-req");})[0];
   if(!cr2)return;
   if(cr2.demo){
     openModal('<h3>অনুরোধ বন্ধ করুন</h3>'+demoNoteHtml(true)+
      '<form id="modalForm"><label class="f"><span>মোবাইল নম্বর <span class="req">*</span></span><input name="phone" required inputmode="tel" placeholder="01XXXXXXXXX"></label>'+
      '<button class="btn btn-red" type="submit" style="width:100%;margin-top:12px">অনুরোধ বন্ধ করুন (Demo)</button></form>');
     $("#modalForm").addEventListener("submit",function(e2){
       e2.preventDefault();
       if(cleanPhone(new FormData(this).get("phone"))!==cr2.phone){toast("মোবাইল নম্বর মিলছে না; অনুরোধ বন্ধ করা যায়নি।");return;}
       cr2.status="completed";closeModal();renderAll();
       toast("Demo অনুরোধটি বন্ধ দেখানো হচ্ছে।");
     });
     return;
   }
   /* Anon cannot UPDATE requests (RLS): send a close request to admin via
      reports; admin verifies the number and closes it. Never fake completed. */
   openModal('<h3>অনুরোধ বন্ধ করুন</h3><p class="note">রক্ত পেয়ে গেলে বন্ধের অনুরোধ পাঠান। আমাদের টিম নম্বর যাচাই করে অনুরোধটি বন্ধ করে দেবে।</p>'+
    '<form id="modalForm"><div class="form-grid">'+
    '<label class="f"><span>আপনার নাম *</span><input name="name" required maxlength="80"></label>'+
    '<label class="f"><span>অনুরোধে দেওয়া মোবাইল নম্বর *</span><input name="phone" required inputmode="tel" placeholder="01XXXXXXXXX"></label>'+
    '</div><button class="btn btn-red" type="submit" style="width:100%;margin-top:12px">বন্ধের অনুরোধ পাঠান</button></form>');
   $("#modalForm").addEventListener("submit",function(e2){
     e2.preventDefault();var f=new FormData(this);
     if(!validNamePhone(f))return;
     if(cleanPhone(f.get("phone"))!==cr2.phone){toast("মোবাইল নম্বর মিলছে না; বন্ধের অনুরোধ পাঠানো যায়নি।");return;}
     if(!isUuid(cr2.dbId)){toast("এই অনুরোধের তথ্য হালনাগাদ হয়নি; পেজটি রিফ্রেশ করে আবার চেষ্টা করুন।");return;}
     var btn=this.querySelector('[type="submit"]');setBusy(btn,true);
     postReport({target_type:"request",target_id:cr2.dbId,category:"other",
       reporter_name:String(f.get("name")).trim(),reporter_mobile:cleanPhone(f.get("phone")),
       details:("অনুরোধ বন্ধের অনুরোধ: রক্ত পাওয়া গেছে / প্রয়োজন শেষ। "+cr2.group+" · "+cr2.hospital+", "+cr2.district).slice(0,1000)})
     .then(function(){closeModal();toast("বন্ধের অনুরোধ আমাদের টিমের কাছে পৌঁছেছে। যাচাইয়ের পর অনুরোধটি বন্ধ করা হবে।");})
     .catch(function(){setBusy(btn,false);toast("বন্ধের অনুরোধ পাঠানো যায়নি। ইন্টারনেট দেখে আবার চেষ্টা করুন।");});
   });
 }

});


function fillGroups(sel){if(!sel)return;sel.innerHTML='<option value="">রক্তের গ্রুপ নির্বাচন করুন</option>'+GROUPS.map(function(g){return '<option>'+g+'</option>';}).join("");}
function fillDistricts(sel,all){
 if(!sel)return;sel.innerHTML=(all?'<option value="">সব জেলা</option>':'<option value="">জেলা নির্বাচন করুন</option>')+
  Object.keys(DISTRICTS).map(function(d){return '<option>'+d+'</option>';}).join("");}
function fillUpazilas(sel,district,all){
 if(!sel)return;
 var list=district?(DISTRICTS[district]||[]):(all?Object.keys(DISTRICTS).reduce(function(a,d){return a.concat(DISTRICTS[d]);},[]):[]);
 sel.innerHTML=(all?'<option value="">সব উপজেলা</option>':'<option value="">উপজেলা নির্বাচন করুন</option>')+
  list.map(function(u){return '<option>'+u+'</option>';}).join("");
 if(!district&&!all)sel.innerHTML='<option value="">আগে জেলা নির্বাচন করুন</option>';
}
function readPhotoFile(file,cb){
 if(!file){cb(null);return;}
 if(file.size>4*1024*1024){toast("ছবিটি অনেক বড়; অনুগ্রহ করে ছোট আকারের ছবি দিন।");cb(null);return;}
 var reader=new FileReader();
 reader.onload=function(){
   var img=new Image();
   img.onload=function(){
     var size=Math.min(img.width,img.height);
     var c=document.createElement("canvas");c.width=400;c.height=400;
     c.getContext("2d").drawImage(img,(img.width-size)/2,(img.height-size)/2,size,size,0,0,400,400);
     cb(c.toDataURL("image/jpeg",0.85));
   };
   img.onerror=function(){toast("ছবিটি গ্রহণ করা যায়নি; অন্য ছবি দিয়ে চেষ্টা করুন।");cb(null);};
   img.src=reader.result;
 };
 reader.readAsDataURL(file);
}
function init(){
 if($("#groupChips")){
 $("#groupChips").innerHTML='<button class="chip" data-g="">সব গ্রুপ</button>'+
  GROUPS.map(function(g){return '<button class="chip" data-g="'+g+'">'+g+'</button>';}).join("");
 $("#groupChips").addEventListener("click",function(ev){
   var b=ev.target.closest("[data-g]");if(!b)return;
   filters.group=b.getAttribute("data-g");
   this.querySelectorAll(".chip").forEach(function(c){c.classList.toggle("on",c===b);});
   renderDonors();
 });
 fillDistricts($("#fDistrict"),true);fillUpazilas($("#fUpazila"),"",true);
 $("#fDistrict").addEventListener("change",function(){
   filters.district=this.value;filters.upazila="";
   fillUpazilas($("#fUpazila"),this.value,true);renderDonors();});
 $("#fUpazila").addEventListener("change",function(){filters.upazila=this.value;renderDonors();});
 $("#fText").addEventListener("input",function(){filters.text=this.value.trim();var t=$("#topSearch");if(t)t.value=this.value;renderDonors();});
 var topSearch=$("#topSearch");if(topSearch)topSearch.addEventListener("input",function(){filters.text=this.value.trim();$("#fText").value=this.value;renderDonors();});
 $("#fSort").addEventListener("change",function(){filters.sort=this.value;renderDonors();});
 try{var q=new URLSearchParams(location.search).get("q");
   if(q){filters.text=q;$("#fText").value=q;var ts=$("#topSearch");if(ts)ts.value=q;}}catch(e){}
 function toggle(id,key,cls){
   $(id).addEventListener("click",function(){
     filters[key]=!filters[key];
     this.classList.toggle(cls||"on",filters[key]);
     this.setAttribute("aria-pressed",filters[key]);renderDonors();});
 }
 toggle("#tCompat","compat");toggle("#tPlatelet","platelet");
 toggle("#tVerified","verified");toggle("#tReady","ready","em-on");
 }

 var reg=$("#registerForm"),emg=$("#emergency");
 if(emg){fillGroups(emg.querySelector('[name="group"]'));
 fillDistricts(emg.querySelector('[name="district"]'));
 fillUpazilas(emg.querySelector('[name="upazila"]'),"");
 emg.querySelector('[name="district"]').addEventListener("change",function(){
   fillUpazilas(emg.querySelector('[name="upazila"]'),this.value);});}
 fillDistricts(document.querySelector('#volForm [name="district"]'));
 function syncUpazila(form){
   var d=form.querySelector('[name="district"]'),u=form.querySelector('[name="upazila"]');
   if(!u)return;
   fillUpazilas(u,d.value);
   d.addEventListener("change",function(){fillUpazilas(u,d.value);});
 }
 if(reg)syncUpazila(reg);
 function syncHospitals(){
   var d=emg.querySelector('[name="district"]').value;
   $("#hospitalList").innerHTML=(HOSPITALS[d]||[]).map(function(h){return '<option value="'+esc(h[0])+'">';}).join("");
 }
 if(emg){emg.querySelector('[name="district"]').addEventListener("change",syncHospitals);syncHospitals();}

 if(reg){ /* registration moved to /register/; kept guarded */
 /* registration photo preview */
 var regGender=reg.querySelector('[name="gender"]');
 function refreshRegPreview(){
   $("#regPhotoPreview").src=regPhotoData||defaultAvatar({id:999,gender:regGender.value});
 }
 regGender.addEventListener("change",refreshRegPreview);refreshRegPreview();
 $("#regPhoto").addEventListener("change",function(){
   readPhotoFile(this.files[0],function(data){
     if(data){regPhotoData=data;refreshRegPreview();toast("ছবি যুক্ত হয়েছে; প্রোফাইলে এটিই প্রদর্শিত হবে।");}
   });
 });

 /* ---- multi-step registration wizard ---- */
 var regStep=1, regBusy=false;
 var BN2EN={"রংপুর":"Rangpur","দিনাজপুর":"Dinajpur","কুড়িগ্রাম":"Kurigram","গাইবান্ধা":"Gaibandha","নীলফামারী":"Nilphamari","লালমনিরহাট":"Lalmonirhat","ঠাকুরগাঁও":"Thakurgaon","পঞ্চগড়":"Panchagarh"};
 function regField(n){return reg.querySelector('[name="'+n+'"]');}
 function regRole(){var r=reg.querySelector('[name="role"]:checked');return r?r.value:"";}
 var ROLE_BN={donor:"রক্তদাতা",receiver:"রক্তগ্রহীতা",both:"রক্তদাতা ও রক্তগ্রহীতা"};
 function adaptRole(){
   var receiver=regRole()==="receiver";
   reg.querySelectorAll(".donor-only").forEach(function(el){el.style.display=receiver?"none":"";});
 }
 reg.querySelectorAll('[name="role"]').forEach(function(r){
   r.addEventListener("change",adaptRole);});
 adaptRole();
 function setErr(n,msg){
   var el=reg.querySelector('[data-err="'+n+'"]'),f=regField(n);
   if(el){el.textContent=msg||"";el.classList.toggle("on",!!msg);}
   if(f){var lab=f.closest("label.f");if(lab)lab.classList.toggle("invalid",!!msg);
     if(msg)f.setAttribute("aria-invalid","true");else f.removeAttribute("aria-invalid");}
   return !msg;
 }
 function regAlert(msg){var a=$("#regAlert");a.textContent=msg||"";a.classList.toggle("on",!!msg);}
 function validateStep(n){
   var ok=true,first=null;
   function chk(name,valid,msg){if(!setErr(name,valid?"":msg)){ok=false;if(!first)first=regField(name);}}
   if(n===1){
     chk("name",regField("name").value.trim().length>=2,"অনুগ্রহ করে আপনার পূর্ণ নাম লিখুন।");
     chk("phone",validPhone(regField("phone").value),"সঠিক ১১ সংখ্যার মোবাইল নম্বর দিন (01 দিয়ে শুরু)।");
     chk("gender",!!regField("gender").value,"লিঙ্গ নির্বাচন করুন।");
   }else if(n===2){
     chk("group",GROUPS.indexOf(regField("group").value)>-1,"রক্তের গ্রুপ নির্বাচন করুন।");
     var last=regField("last").value;
     chk("last",!last||last<=new Date().toISOString().slice(0,10),"সর্বশেষ রক্তদানের তারিখ ভবিষ্যতের হতে পারে না।");
   }else if(n===3){
     chk("district",!!regField("district").value,"জেলা নির্বাচন করুন।");
     chk("upazila",!!regField("upazila").value,"উপজেলা নির্বাচন করুন।");
   }else if(n===4){
     chk("consent",regField("consent").checked,"নিবন্ধনের জন্য সম্মতি দেওয়া আবশ্যক।");
   }
   if(first)first.focus();
   return ok;
 }
 function reviewRow(k,v){return '<div class="row"><dt>'+k+'</dt><dd>'+esc(v||"—")+'</dd></div>';}
 function renderReview(){
   var avail={available:"রক্ত দিতে আগ্রহী",unavailable:"এখন দিতে পারবেন না",not_confirmed:"নিশ্চিত নই"};
   var receiver=regRole()==="receiver";
   $("#regReview").innerHTML="<dl>"+
    reviewRow("নিবন্ধনের ধরন",ROLE_BN[regRole()])+
    reviewRow("নাম",regField("name").value.trim())+
    reviewRow("মোবাইল নম্বর",cleanPhone(regField("phone").value))+
    reviewRow("লিঙ্গ",regField("gender").value==="female"?"Female":"Male")+
    reviewRow("রক্তের গ্রুপ",regField("group").value)+
    (receiver?"":reviewRow("সর্বশেষ রক্তদান",regField("last").value?fmtDate(regField("last").value):"আগে দেননি / জানা নেই")+
    reviewRow("বর্তমান অবস্থা",avail[regField("availability").value])+
    reviewRow("প্লাটিলেট",regField("platelet").value==="yes"?"দিতে প্রস্তুত":"না / নিশ্চিত নই"))+
    reviewRow("জেলা",regField("district").value)+
    reviewRow("উপজেলা",regField("upazila").value)+
    reviewRow("এলাকা বা গ্রাম",regField("area").value.trim())+
    reviewRow("ছবি",regPhotoData?"যুক্ত করা হয়েছে":"দেওয়া হয়নি")+
    "</dl>";
 }
 function goStep(n){
   regStep=n;regAlert("");
   reg.querySelectorAll(".ms-panel").forEach(function(p){
     p.classList.toggle("on",+p.getAttribute("data-step")===n);});
   var dots=$("#regStepDots").children;
   for(var i=0;i<dots.length;i++){
     dots[i].classList.toggle("on",i===n-1);
     dots[i].classList.toggle("done",i<n-1);
     dots[i].querySelector(".n").textContent=i<n-1?"✓":bn(i+1);
   }
   $("#regProgressBar").style.width=(n*25)+"%";
   $("#regBack").style.display=n>1?"":"none";
   $("#regNext").style.display=n<4?"":"none";
   $("#regSubmit").style.display=n===4?"":"none";
   if(n===4)renderReview();
 }
 $("#regNext").addEventListener("click",function(){
   if(validateStep(regStep)){goStep(regStep+1);
     reg.scrollIntoView({behavior:"smooth",block:"start"});}});
 $("#regBack").addEventListener("click",function(){goStep(regStep-1);});
 reg.addEventListener("input",function(ev){
   if(ev.target.name)setErr(ev.target.name,"");regAlert("");});
 reg.addEventListener("change",function(ev){
   if(ev.target.name)setErr(ev.target.name,"");});
 $("#regAgain").addEventListener("click",function(){
   $("#regSuccess").classList.remove("on");
   $("#regWizard").style.display="";goStep(1);});
 goStep(1);

 reg.addEventListener("submit",function(ev){
   ev.preventDefault();
   if(regBusy)return;
   for(var n=1;n<=4;n++){if(!validateStep(n)){goStep(n);validateStep(n);return;}}
   var f=new FormData(this),phone=cleanPhone(f.get("phone")),role=regRole();
   if(role!=="receiver"&&state.donors.some(function(d){return d.phone===phone;})){
     goStep(1);
     setErr("phone","এই নম্বরে ইতিমধ্যে রেজিস্ট্রেশন রয়েছে। ‘আমার ড্যাশবোর্ড’ অংশ থেকে তথ্য বদলে নিন।");
     regField("phone").focus();return;}
   var d={id:state.nextId++,role:role,name:String(f.get("name")).trim(),group:f.get("group"),gender:f.get("gender"),
     district:f.get("district"),upazila:f.get("upazila"),area:f.get("area")||"",phone:phone,
     last:f.get("last")||null,total:f.get("last")?1:0,verified:false,
     platelet:f.get("platelet")==="yes",paused:f.get("availability")==="unavailable",availState:f.get("availability")||"",hideNumber:f.get("gender")==="female"||f.get("privacy")==="hidden",
     note:"",demo:false,photo:regPhotoData};
   var submitBtn=$("#regSubmit"),backBtn=$("#regBack");
   function setBusy(on){
     regBusy=on;submitBtn.disabled=on;backBtn.disabled=on;
     submitBtn.innerHTML=on?'<span class="spinner" aria-hidden="true"></span>জমা হচ্ছে…':"রেজিস্ট্রেশন শেষ করুন";
   }
   function succeed(){
     setBusy(false);
     if(role==="receiver"){
       state.inbox.unshift({id:state.nextId++,type:"রক্তগ্রহীতা নিবন্ধন (Receiver)",
         text:d.name+" — "+d.group+" — "+d.district+", "+d.upazila+" — "+d.phone,when:"এইমাত্র"});
     }else state.donors.unshift(d);
     filters={group:"",district:"",upazila:"",text:"",compat:false,platelet:false,ready:false,verified:false,sort:""};
     document.querySelectorAll("#groupChips .chip").forEach(function(c){
       c.classList.toggle("on",c.getAttribute("data-g")==="");});
     ["#tCompat","#tPlatelet","#tVerified"].forEach(function(id){$(id).classList.remove("on");$(id).setAttribute("aria-pressed","false");});
     $("#tReady").classList.remove("em-on");$("#tReady").setAttribute("aria-pressed","false");
     $("#fDistrict").value="";fillUpazilas($("#fUpazila"),"",true);$("#fText").value="";
     renderAll();
     reg.reset();regPhotoData=null;refreshRegPreview();adaptRole();
     reg.querySelector('[name="group"]').value="";reg.querySelector('[name="district"]').value="";
     fillUpazilas(reg.querySelector('[name="upazila"]'),"");
     goStep(1);
     $("#regWizard").style.display="none";
     $("#regSuccessText").textContent=role==="receiver"?
       "ধন্যবাদ "+d.name+"। রক্তগ্রহীতা হিসেবে আপনার নিবন্ধন জমা হয়েছে। রক্তের প্রয়োজন হলে জরুরি রক্তের অনুরোধ পাঠান; আমাদের টিম যোগাযোগ করবে।":
       "ধন্যবাদ "+d.name+"। আপনার নিবন্ধন জমা হয়েছে; আমাদের টিম ফোনে তথ্য যাচাই করবে। যাচাইয়ের পর যাচাইকৃত ব্যাজ যুক্ত হবে।";
     $("#regSuccess").classList.add("on");
     toast(role==="receiver"?"রক্তগ্রহীতা নিবন্ধন সফল হয়েছে।":"নিবন্ধন সফল হয়েছে। যাচাইয়ের পর যাচাইকৃত ব্যাজ যুক্ত হবে।");
     reg.scrollIntoView({behavior:"smooth",block:"start"});
   }
   function fail(msg){
     setBusy(false);regAlert(msg);
     reg.scrollIntoView({behavior:"smooth",block:"start"});
   }
   setBusy(true);regAlert("");
   var CFG=window.AH_CONFIG||{};
   var configured=CFG.SUPABASE_URL&&CFG.SUPABASE_URL.indexOf("YOUR-")===-1&&
     CFG.SUPABASE_ANON_KEY&&CFG.SUPABASE_ANON_KEY.indexOf("YOUR-")===-1;
   /* Demo Mode-e real database-e lekha hoy na (demo/real alada);
      Public Launch-e Demo Mode OFF holei Supabase-e pending hishebe joma hobe. */
   if(DEMO_MODE||!configured){setTimeout(succeed,500);return;}
   if(role==="receiver"){
     fetch(CFG.SUPABASE_URL+"/rest/v1/receivers",{method:"POST",
       headers:{apikey:CFG.SUPABASE_ANON_KEY,Authorization:"Bearer "+CFG.SUPABASE_ANON_KEY,
         "Content-Type":"application/json",Prefer:"return=minimal"},
       body:JSON.stringify({name:d.name,blood_group:d.group,gender:d.gender,mobile:d.phone,
         district:BN2EN[d.district]||d.district,upazila:d.upazila,area:d.area||null,
         hide_number:d.hideNumber,status:"pending"})})
     .then(function(r){
       if(r.ok){succeed();return;}
       return r.text().then(function(t){
         if(t.indexOf("duplicate")>-1||t.indexOf("23505")>-1){
           setBusy(false);goStep(1);
           setErr("phone","এই নম্বরে ইতিমধ্যে রক্তগ্রহীতা নিবন্ধন রয়েছে।");
           regField("phone").focus();
         }else fail("নিবন্ধন জমা হয়নি। তথ্য যাচাই করে আবার চেষ্টা করুন।");
       });
     })
     .catch(function(){fail("ইন্টারনেট সংযোগে সমস্যা হয়েছে। আবার চেষ্টা করুন।");});
     return;
   }
   fetch(CFG.SUPABASE_URL+"/rest/v1/donors",{method:"POST",
     headers:{apikey:CFG.SUPABASE_ANON_KEY,Authorization:"Bearer "+CFG.SUPABASE_ANON_KEY,
       "Content-Type":"application/json",Prefer:"return=minimal"},
     body:JSON.stringify({name:d.name,blood_group:d.group,gender:d.gender,mobile:d.phone,
       district:BN2EN[d.district]||d.district,upazila:d.upazila,area:d.area||null,
       last_donation_date:d.last,total_donations:0,platelet_willing:d.platelet,
       available:d.availState==="available",hide_number:d.hideNumber,status:"pending",
       note:role==="both"?"রক্তদাতা ও রক্তগ্রহীতা":null})})
   .then(function(r){
     if(r.ok){succeed();return;}
     return r.text().then(function(t){
       if(t.indexOf("duplicate")>-1||t.indexOf("23505")>-1||t.indexOf("donors_mobile")>-1){
         setBusy(false);goStep(1);
         setErr("phone","এই নম্বরে ইতিমধ্যে রেজিস্ট্রেশন রয়েছে। ‘আমার ড্যাশবোর্ড’ অংশ থেকে তথ্য বদলে নিন।");
         regField("phone").focus();
       }else fail("নিবন্ধন জমা হয়নি। তথ্য যাচাই করে আবার চেষ্টা করুন।");
     });
   })
   .catch(function(){fail("ইন্টারনেট সংযোগে সমস্যা হয়েছে। আবার চেষ্টা করুন।");});
 });
 } /* end if(reg) */
 if(emg)emg.addEventListener("submit",function(ev){
   ev.preventDefault();var f=new FormData(this),form=this;
   if(emergencyInFlight){toast("সাবমিট চলছে — duplicate এড়াতে অপেক্ষা করুন।");return;}
   if(!f.get("group")||!f.get("bags")||!f.get("priority")||!f.get("district")||!f.get("reason")||!f.get("when")){
     toast("গ্রুপ, ব্যাগ, জরুরি অবস্থা, জেলা, সমস্যা ও কবে লাগবে — সব নিজে নির্বাচন করুন");return;}
   if(!validPhone(f.get("phone"))){toast("সঠিক ১১ সংখ্যার মোবাইল নম্বর দিন");return;}
   var hospital=String(f.get("hospital")||"").trim(),
       contactName=String(f.get("contactName")||"").trim(),
       weight=String(f.get("patientWeight")||"").trim(),
       dateVal=String(f.get("date")||"").trim();
   if(hospital.length<2||hospital.length>120){toast("হাসপাতালের নাম ঠিক করে লিখুন");return;}
   if(contactName.length<2||contactName.length>80){toast("কার সাথে কথা বলবেন, তাঁর নাম লিখুন");return;}
   if(weight&&(!/^\d+$/.test(weight)||+weight<2||+weight>300)){toast("রোগীর ওজন ঠিক করে দিন (কেজি)");return;}
   var neededAt=null;
   if(dateVal){
     var dDate=new Date(dateVal+"T23:59:00+06:00"); /* Asia/Dhaka end of day */
     var dhakaToday=new Date(Date.now()+6*3600000).toISOString().slice(0,10);
     if(isNaN(dDate)||dateVal<dhakaToday){toast("নির্দিষ্ট তারিখ আজ বা আগামীর হতে হবে");return;}
     neededAt=dDate.toISOString();
   }else if(f.get("when")==="আজই লাগবে"){neededAt=new Date().toISOString();}
   else if(f.get("when")==="আগামীকাল লাগবে"||f.get("when")==="২–৩ দিনের মধ্যে"){
     var baseD=new Date(Date.now()+6*3600000);baseD.setUTCDate(baseD.getUTCDate()+(f.get("when")==="আগামীকাল লাগবে"?1:3));
     neededAt=new Date(baseD.toISOString().slice(0,10)+"T23:59:00+06:00").toISOString();
   }else if(f.get("when")==="নির্দিষ্ট তারিখে লাগবে"){toast("নির্দিষ্ট তারিখটা দিন");return;}
   else{toast("কবে লাগবে নিজে নির্বাচন করুন");return;}
   if(!DISTRICT_EN[f.get("district")]){toast("জেলা নিজে নির্বাচন করুন");return;}
   if(!sbConfigured()){toast("এখন অনুরোধ পাঠানো যাচ্ছে না। কিছুক্ষণ পর আবার চেষ্টা করুন।");return;}
   var enc=encodeReason(f.get("reason"),f.get("priority"),weight,f.get("bags"),f.get("note"));
   var fp=emergencyFingerprint({group:f.get("group"),bags:f.get("bags"),district:f.get("district"),
     upazila:f.get("upazila")||"",hospital:hospital,reason:f.get("reason"),priority:f.get("priority"),
     patientWeight:weight,when:f.get("when"),date:dateVal,contactName:contactName,
     phone:cleanPhone(f.get("phone")),note:String(f.get("note")||"").trim()});
   if(submittedRequestMap()[fp]){toast("একই অনুরোধ আগেই প্রকাশিত আছে — duplicate পাঠানো হয়নি।");return;}
   var payload={
     blood_group:f.get("group"),bags:parseInt(f.get("bags"),10),
     district:DISTRICT_EN[f.get("district")],
     upazila:f.get("upazila")||null,hospital:hospital,
     needed_at:neededAt,reason:enc.text,
     contact_name:contactName,contact_mobile:cleanPhone(f.get("phone")),
     status:"active"};
   var btn=form.querySelector('[type="submit"]');
   emergencyInFlight=true;setBusy(btn,true,"প্রকাশিত হচ্ছে…");
   findRecentRequest(payload).then(function(rows){
     if(rows&&rows.length){markRequestSubmitted(fp,rows[0]);throw{duplicate:true};}
     return sbPost("requests",payload,true);
   })
   .then(function(res){
     var row=Array.isArray(res)?res[0]:res;
     var parsed=parseReason(row&&row.reason?row.reason:enc.text);
     var req={id:state.nextId++,dbId:row&&row.id?row.id:null,
       group:f.get("group"),bags:String(row&&row.bags?row.bags:parseInt(f.get("bags"),10)),
       district:f.get("district"),upazila:f.get("upazila")||"",
       hospital:hospital,reason:parsed.reason,when:neededLabel(neededAt),
       contactName:contactName,phone:cleanPhone(f.get("phone")),note:parsed.note,
       createdH:row&&row.created_at?Math.max(0,(Date.now()-new Date(row.created_at).getTime())/3600000):0,
       status:row&&row.status?row.status:"active",priority:f.get("priority"),demo:false};
     markRequestSubmitted(fp,row||null);
     state.requests.unshift(req);
     form.reset();fillUpazilas(form.querySelector('[name="upazila"]'),"");syncHospitals();renderAll();
     emergencyInFlight=false;setBusy(btn,false);
     toast("আপনার অনুরোধ প্রকাশিত হয়েছে। এই গ্রুপের "+bn(matchCount(req))+" জন রক্তদাতা বর্তমানে প্রস্তুত আছেন। অনুরোধটি হোয়াটসঅ্যাপেও শেয়ার করুন।"+
       (enc.truncated?" অতিরিক্ত তথ্যের কিছু অংশ জায়গার অভাবে রাখা যায়নি।":""));
     document.getElementById("urgent").scrollIntoView({behavior:"smooth"});
   })
   .catch(function(err){
     emergencyInFlight=false;setBusy(btn,false);
     if(err&&err.duplicate){
       form.reset();fillUpazilas(form.querySelector('[name="upazila"]'),"");syncHospitals();
       toast("একই অনুরোধ আগেই প্রকাশিত আছে — duplicate পাঠানো হয়নি।");
       document.getElementById("urgent").scrollIntoView({behavior:"smooth"});
       return;
     }
     toast("অনুরোধটি প্রকাশিত হয়নি। ইন্টারনেট দেখে আবার চেষ্টা করুন।");
   });
 });
 /* No backend table for volunteer/camp signup yet: honest copy-to-send. */
 function honestSignupForm(form,subText){
   if(!form)return;
   var sub=form.querySelector(".sub");if(sub)sub.textContent=subText;
   var btn=form.querySelector('[type="submit"]');if(btn)btn.textContent="লেখাটি কপি করুন";
 }
 honestSignupForm($("#volForm"),"অনলাইনে আবেদন এখনো চালু হয়নি — এখানে তথ্য পাঠানো হবে না। তথ্য লিখে লেখাটি কপি করে সমন্বয়ক বা আমাদের Facebook পেজে পাঠান।");
 honestSignupForm($("#campForm"),"অনলাইনে ক্যাম্প নিবন্ধন এখনো চালু হয়নি — এখানে তথ্য পাঠানো হবে না। তথ্য লিখে লেখাটি কপি করে সমন্বয়ক বা আমাদের Facebook পেজে পাঠান।");
 if($("#volForm"))$("#volForm").addEventListener("submit",function(ev){
   ev.preventDefault();var f=new FormData(this);
   if(String(f.get("name")||"").trim().length<2){toast("আপনার পূর্ণ নাম লিখুন।");return;}
   if(!validPhone(f.get("phone"))){toast("সঠিক মোবাইল নম্বর দিন");return;}
   if(!f.get("district")){toast("জেলা নিজে নির্বাচন করুন");return;}
   copyText("আসসালামু আলাইকুম। আমি "+String(f.get("name")).trim()+" ("+cleanPhone(f.get("phone"))+
     ")। "+f.get("district")+" জেলায় AH Blood Connect-এর স্বেচ্ছাসেবী হিসেবে যুক্ত হতে আগ্রহী।",
     "লেখাটি কপি করা হয়েছে — সমন্বয়ক বা Facebook পেজে পাঠিয়ে দিন। এখান থেকে আবেদন পাঠানো হয়নি।");
 });
 if($("#campForm"))$("#campForm").addEventListener("submit",function(ev){
   ev.preventDefault();var f=new FormData(this);
   if(String(f.get("name")||"").trim().length<2){toast("আপনার পূর্ণ নাম লিখুন।");return;}
   if(!validPhone(f.get("phone"))){toast("সঠিক মোবাইল নম্বর দিন");return;}
   if(!f.get("camp")){toast("ক্যাম্প নিজে নির্বাচন করুন");return;}
   copyText("আসসালামু আলাইকুম। আমি "+String(f.get("name")).trim()+" ("+cleanPhone(f.get("phone"))+
     ")। "+f.get("camp")+"-এ অংশ নিতে আগ্রহী।",
     "লেখাটি কপি করা হয়েছে — সমন্বয়ক বা Facebook পেজে পাঠিয়ে দিন। এখান থেকে নিবন্ধন হয়নি।");
 });

 if($("#eligForm"))$("#eligForm").addEventListener("submit",function(ev){
   ev.preventDefault();var f=new FormData(this);
   var age=+f.get("age"),weight=+f.get("weight"),gender=f.get("gender"),last=f.get("last");
   if(!gender||!age||!weight){toast("লিঙ্গ নিজে নির্বাচন করুন এবং বয়স ও ওজন দিন");return;}
   var box=$("#eligResult"),problems=[];
   if(age<18)problems.push("বয়স কম হলে সাধারণত রক্তদান করা যায় না; ব্লাড ব্যাংকের চিকিৎসকের পরামর্শ নিন।");
   if(age>60)problems.push("বয়স ৬০ বছর অতিক্রম করেছে; চিকিৎসকের পরামর্শ ছাড়া রক্ত দেবেন না।");
   if(weight<45)problems.push("ওজন কম হলে রক্তদান উপযুক্ত নাও হতে পারে; চিকিৎসকের পরামর্শ নিন।");
   var nextTxt="";
   if(last){
     var next=new Date(last+"T00:00:00");next.setDate(next.getDate()+gapDays(gender));
     var today=new Date();today.setHours(0,0,0,0);
     var remain=Math.ceil((next-today)/86400000);
     if(remain>0)problems.push("শেষ রক্তদানের পর যথেষ্ট দিন যায়নি; আর "+bn(remain)+" দিন বাকি।");
     nextTxt="পরবর্তী রক্তদানের তারিখ: <b>"+fmtDate(next.toISOString().slice(0,10))+"</b>";
   }
   if(problems.length){
     box.innerHTML='<div class="elig amber">'+problems.join("<br>")+(nextTxt?"<br>"+nextTxt:"")+'</div>';
   }else{
     box.innerHTML='<div class="elig green">প্রাথমিকভাবে আপনি রক্তদানের জন্য উপযুক্ত হতে পারেন। চূড়ান্ত সিদ্ধান্ত ব্লাড ব্যাংকের চিকিৎসকের। '+(nextTxt||"")+
      '<br><a href="register/">রেজিস্ট্রেশন করুন</a> অথবা উপরের জরুরি অনুরোধগুলোর কোনো একটিতে সাড়া দিন।</div>';
   }
 });

 var lookupForm=$("#lookupForm");if(lookupForm)lookupForm.addEventListener("submit",function(ev){
   ev.preventDefault();
   var phone=cleanPhone(new FormData(this).get("phone"));
   var d=state.donors.filter(function(x){return x.phone===phone;})[0];
   if(!d){$("#selfEditBox").innerHTML='<div class="elig amber">এই নম্বরে কোনো রক্তদাতা পাওয়া যায়নি। হয় রেজিস্ট্রেশন করা হয়নি, অথবা নম্বরটি সঠিক নয়। অনুগ্রহ করে আবার যাচাই করুন।</div>';return;}
   selfDonorId=d.id;renderSelfEdit();
 });
 renderCompat();renderFaq();renderAll();
}
function historyHtml(d){
 var rows=(d.history&&d.history.length)?d.history:
   (d.last?[{date:d.last,group:d.group,hospital:"—",status:d.verified?"যাচাইকৃত":"অপেক্ষমাণ"}]:[]);
 if(!rows.length)return '<p class="meta">এখনো কোনো রক্তদানের ইতিহাস নেই।</p>';
 return rows.map(function(h){
   return '<div class="admin-row"><div class="grow"><b>'+fmtDate(h.date)+'</b> · '+esc(h.group||d.group)+
    '<br><span class="meta">'+esc(h.hospital||"—")+'</span></div>'+
    '<span class="pill '+(h.status==="যাচাইকৃত"?"green":"amber")+'">'+esc(h.status)+'</span></div>';
 }).join("");
}
function myRequestsHtml(d){
 var mine=state.requests.filter(function(r){return r.phone===d.phone;});
 if(!mine.length)return '<p class="meta">এই নম্বরে কোনো রক্তের অনুরোধ নেই।</p>';
 return mine.map(function(r){
   var st=REQ_STATUS[r.status]||REQ_STATUS.pending;
   return '<div class="admin-row"><div class="grow"><b>'+r.group+'</b> · '+esc(r.hospital)+
    '<br><span class="meta">'+esc(r.district)+' · '+expiryText(r)+'</span></div>'+
    '<span class="pill '+st[1]+'">'+st[0]+'</span></div>';
 }).join("");
}
function renderSelfEdit(){
 if(!$("#selfEditBox"))return;
 var d=findDonor(selfDonorId);if(!d)return;
 var area=[d.currentArea||d.area,d.currentCity||d.district].filter(Boolean).join(", ");
 var availLabel={available:"Available · রক্ত দিতে আগ্রহী",unavailable:"Unavailable · সাময়িকভাবে পারব না",not_confirmed:"Not Confirmed · নিশ্চিত নই"}[availabilityOf(d).key];
 $("#selfEditBox").innerHTML=
  '<div class="profile-hero" style="margin-bottom:12px">'+photoImg(d,"")+
  '<div><h4 style="margin:0;font-size:1.2rem;display:flex;gap:6px;align-items:center;flex-wrap:wrap">'+esc(d.name)+(d.verified?VERIFIED:"")+
  ' <span class="pill red">'+d.group+'</span></h4>'+
  '<p class="meta" style="margin:4px 0 0">'+esc(area)+'<br>'+availLabel+'</p></div></div>'+
  '<div style="display:flex;flex-wrap:wrap;gap:8px">'+
  '<button class="btn btn-em btn-sm" type="button" id="editProfileBtn">Edit</button>'+
  '<button class="btn btn-soft btn-sm" type="button" id="profileLogout">লগআউট</button></div>'+
  '<form id="selfForm" style="display:none;margin-top:16px"><div class="form-grid">'+
  '<label class="f"><span>ছবি</span><input id="selfPhoto" type="file" accept="image/*"></label>'+
  '<label class="f"><span>বর্তমান অবস্থা</span><select name="availability" required><option value="">বর্তমান অবস্থা নির্বাচন করুন</option>'+
    '<option value="available"'+(d.availState==="available"?" selected":"")+'>রক্ত দিতে আগ্রহী</option>'+
    '<option value="unavailable"'+((d.availState==="unavailable"||d.paused)?" selected":"")+'>Unavailable — সাময়িকভাবে পারব না</option>'+
    '<option value="not_confirmed"'+(d.availState==="not_confirmed"?" selected":"")+'>নিশ্চিত নই</option></select></label>'+
  '<label class="f"><span>জেলা</span><select name="district" required><option value="">জেলা নির্বাচন করুন</option>'+
    Object.keys(DISTRICTS).map(function(x){return '<option'+(x===d.district?" selected":"")+'>'+x+'</option>';}).join("")+'</select></label>'+
  '<label class="f"><span>উপজেলা</span><select name="upazila" required><option value="">উপজেলা নির্বাচন করুন</option>'+
    DISTRICTS[d.district].map(function(x){return '<option'+(x===d.upazila?" selected":"")+'>'+x+'</option>';}).join("")+'</select></label>'+
  '<label class="f"><span>এলাকা</span><input name="area" value="'+esc(d.area||"")+'"></label>'+
  '<label class="f"><span>বর্তমানে আছি (শহর/জেলা)</span><input name="currentCity" value="'+esc(d.currentCity||"")+'" placeholder="যেমন: ঢাকা"></label>'+
  '<label class="f"><span>বর্তমান এলাকা</span><input name="currentArea" value="'+esc(d.currentArea||"")+'" placeholder="যেমন: মিরপুর"></label>'+
  '<label class="f"><span>সর্বশেষ রক্তদান</span><input name="last" type="date" value="'+(d.last||"")+'"></label>'+
  '</div><button class="btn btn-em btn-sm" type="submit" style="margin-top:12px">সংরক্ষণ করুন</button></form>';
 var note=document.getElementById("dashAuthNote");if(note)note.style.display="none";
 document.getElementById("editProfileBtn").addEventListener("click",function(){
   var f=document.getElementById("selfForm");
   f.style.display=f.style.display==="none"?"":"none";});
 document.getElementById("profileLogout").addEventListener("click",function(){
   if(window.AH_AUTH)AH_AUTH.logout();location.reload();});
 document.getElementById("selfPhoto").addEventListener("change",function(){
   readPhotoFile(this.files[0],function(data){
     if(data){d.photo=data;renderAll();renderSelfEdit();toast("ছবি পরিবর্তন করা হয়েছে");}});});
 var form=$("#selfForm");
 form.querySelector('[name="district"]').addEventListener("change",function(){
   fillUpazilas(form.querySelector('[name="upazila"]'),this.value);});
 form.addEventListener("submit",function(ev){
   ev.preventDefault();var f=new FormData(this);
   d.availState=f.get("availability");d.paused=d.availState==="unavailable";
   d.last=f.get("last")||null;
   d.district=f.get("district");d.upazila=f.get("upazila");
   d.area=f.get("area")||"";
   d.currentCity=String(f.get("currentCity")||"").trim();
   d.currentArea=String(f.get("currentArea")||"").trim();
   d.sameCurrent=!!d.currentCity&&d.currentCity===d.district;
   renderAll();renderSelfEdit();toast("পরিবর্তন সংরক্ষণ করা হয়েছে");
 });
}
document.addEventListener("DOMContentLoaded",init);


(function(){
 var CFG=window.AH_CONFIG||{};
 if(CFG.DEMO_MODE===false)DEMO_MODE=false;
 function applyData(){
   var banner=document.getElementById("demoBanner");
   if(REAL_DONORS)state.donors=REAL_DONORS;
   else if(DEMO_MODE)state.donors=JSON.parse(JSON.stringify(DEMO_SEED.donors));
   else state.donors=[];
   if(REAL_REQUESTS)state.requests=REAL_REQUESTS;
   else if(DEMO_MODE)state.requests=JSON.parse(JSON.stringify(DEMO_SEED.requests));
   else state.requests=[];
   if(banner){
     if(!DEMO_MODE){banner.hidden=true;banner.style.display="none";}
     else{banner.hidden=false;banner.style.display="";banner.textContent="Demo Mode চালু আছে · প্রদর্শিত তথ্য নমুনা (Demo) — Public Launch-এর আগে প্রকৃত তথ্য বসানো হবে";}
   }
   renderAll();
 }
 window.AH_APPLY_DATA=applyData;
 if(!CFG.SUPABASE_URL||CFG.SUPABASE_URL.indexOf("YOUR-")>-1||!CFG.SUPABASE_ANON_KEY||CFG.SUPABASE_ANON_KEY.indexOf("YOUR-")>-1){applyData();return;}
 var BN={Rangpur:"রংপুর",Dinajpur:"দিনাজপুর",Kurigram:"কুড়িগ্রাম",Gaibandha:"গাইবান্ধা",Nilphamari:"নীলফামারী",Lalmonirhat:"লালমনিরহাট",Thakurgaon:"ঠাকুরগাঁও",Panchagarh:"পঞ্চগড়"};
 function api(p){var c=("AbortController" in window)?new AbortController():null;var to=c?setTimeout(function(){c.abort();},8000):null;return fetch(CFG.SUPABASE_URL+"/rest/v1/"+p,{headers:{apikey:CFG.SUPABASE_ANON_KEY,Authorization:"Bearer "+CFG.SUPABASE_ANON_KEY},signal:c?c.signal:undefined}).then(function(r){if(to)clearTimeout(to);if(!r.ok)throw 0;return r.json();}).catch(function(e){if(to)clearTimeout(to);throw e;});}
 try{var _c=JSON.parse(localStorage.getItem("ah_data_cache_v1")||"null");if(_c&&_c.donors&&_c.donors.length){REAL_DONORS=_c.donors;REAL_REQUESTS=_c.requests||[];applyData();}}catch(e){}
 setTimeout(function(){if(!REAL_DONORS&&!DEMO_MODE)applyData();},9000);
 Promise.all([
   api("donor_public?select=*").catch(function(){return null;}),
   api("requests?select=*&status=in.(active,donor_found)&order=created_at.desc").catch(function(){return [];}),
   api("notices?select=*&active=eq.true").catch(function(){return [];}),
   api("special_badge_defs?select=slug,label,img&active=eq.true").catch(function(){return [];})
 ]).then(function(res){
  mergeSpecialBadgeDefs(res[3]);
  var notices=res[2]||[];
  var dm=notices.filter(function(n){return n.title==="__AH_DEMO_MODE__";})[0];
  DEMO_MODE=!!(dm&&/^(on|true|1)$/i.test(String(dm.body).trim()));
  if(res[0]&&res[0].length)REAL_DONORS=res[0].map(function(d,i){
    /* Registration-e "age koto bar" prevCount note-e thake, system
       total_donations 0 thake. Card-e boro-ta dekhao (double count na);
       badge verified donor-er ei total-ei hobe. */
    var prevM=String(d.note||"").match(/আগে রক্তদান:\s*([0-9০-৯]+)\s*বার/);
    var prev=prevM?parseInt(prevM[1].replace(/[০-৯]/g,function(c){return "০১২৩৪৫৬৭৮৯".indexOf(c);}),10)||0:0;
    return{id:i+1,dbId:d.id,name:d.name,group:d.blood_group,gender:d.gender,district:BN[d.district]||d.district,upazila:d.upazila,area:d.area||"",phone:d.mobile||"",last:d.last_donation_date,total:Math.max(d.total_donations||0,prev),prevCount:prev,verified:(d.is_verified==null?true:!!d.is_verified),status:d.status||(d.is_verified==null?"verified":(d.is_verified?"verified":"approved")),platelet:!!d.platelet_willing,paused:!d.available,availState:d.available?"available":"unavailable",hideNumber:!!d.contact_via_admin,isAdmin:!!d.is_admin,specialBadges:d.special_badges||[],note:d.note||"",lastUnknown:!d.last_donation_date&&Math.max(d.total_donations||0,prev)>0,currentCity:d.current_city||"",currentArea:d.current_area||"",demo:false,photo:d.photo_url||null};});
  if(res[1]&&res[1].length)REAL_REQUESTS=res[1].map(function(r,i){
    var createdH=Math.max(0,(Date.now()-new Date(r.created_at).getTime())/3600000);
    var parsed=parseReason(r.reason);
    return{id:1000+i,dbId:r.id,group:r.blood_group,bags:String(r.bags),district:BN[r.district]||r.district,upazila:r.upazila||"",hospital:r.hospital,reason:parsed.reason,when:neededLabel(r.needed_at),contactName:r.contact_name,phone:r.contact_mobile,note:parsed.note,createdH:createdH,status:createdH>=48?"expired":(r.status||"active"),priority:parsed.priority,demo:false};});
  try{if(REAL_DONORS)localStorage.setItem("ah_data_cache_v1",JSON.stringify({donors:REAL_DONORS,requests:REAL_REQUESTS||[],at:Date.now()}));}catch(e){}
  applyData();
  if(res[0]===null&&!REAL_DONORS){
    var dg=document.getElementById("donorGrid"),st=document.getElementById("stats");
    var err='<div class="card" style="text-align:center;padding:24px"><p>ইন্টারনেট ধীর, তথ্য আসেনি।</p><button class="btn btn-red btn-sm" onclick="location.reload()">আবার চেষ্টা করুন</button></div>';
    if(dg)dg.innerHTML=err; if(st)st.innerHTML=err;
  }
 }).catch(function(){applyData();});
 /* 48-hour expiry re-check every minute */
 setInterval(function(){renderRequests();renderStats();},60000);
})();


/* ---- Blood Donation Poster Generator (1080x1350) ---- */
var QR_MATRIX=["11111110000101010011101111111", "10000010010101111110101000001", "10111010100101001000101011101", "10111010100100100100001011101", "10111010100010000001101011101", "10000010111110010000001000001", "11111110101010101010101111111", "00000000100100110011100000000", "10111110010000011111001111100", "00100100111011101111111110001", "00000011111111110100001000000", "01111101101001010011110011010", "00110111100000111101000001100", "11100100111100001001111110001", "11100110010110011100101111100", "00010101011000110011101100010", "00100110110110010101000001100", "10101000100011101011111010101", "10001110101001110000101010100", "10111001010111001001001000010", "10001110100010100100111110111", "00000000101110000000100011111", "11111110000010010111101011100", "10000010101010111011100010010", "10111010101010000100111110100", "10111010100010101011000001111", "10111010111001111111111111110", "10000010000010011000100111010", "11111110100001110100010010100"];
(function(){
 var SITE="https://ah-blood-connect.vercel.app/";
 var TEMPLATES=[
  {name:"Alhamdulillah, I Donated Blood",bnTitle:"আলহামদুলিল্লাহ",enTitle:"Alhamdulillah",
   bnHead:"আজ রক্তদান করলাম",enHead:"I Donated Blood",
   bnMsg:"আপনার এক ব্যাগ রক্ত, কারো নতুন জীবন।",enMsg:"Your one bag of blood can save a life.",
   bg:"#7f1d1d",fg:"#ffffff",sub:"#fecaca",accent:"#ffffff",chip:"#ffffff",chipFg:"#7f1d1d",card:"rgba(255,255,255,.10)",cardFg:"#ffffff",cardSub:"#fecaca"},
  {name:"Proud Blood Donor",bnTitle:"গর্বিত রক্তদাতা",enTitle:"Proud Blood Donor",
   bnHead:"রক্তদান আমার গর্ব",enHead:"Giving blood is my pride",
   bnMsg:"একজন রক্তদাতা মানেই একজন জীবন বাঁচানোর সঙ্গী।",enMsg:"A blood donor is a partner in saving lives.",
   bg:"#ffffff",fg:"#1f2937",sub:"#4b5563",accent:"#991b1b",chip:"#991b1b",chipFg:"#ffffff",card:"#ffffff",cardFg:"#1f2937",cardSub:"#991b1b"},
  {name:"One Donation, Many Smiles",bnTitle:"এক ব্যাগ রক্ত, অনেক হাসি",enTitle:"One Donation, Many Smiles",
   bnHead:"আজ হাসি ফুটল কারো মুখে",enHead:"Today, someone smiles again",
   bnMsg:"আপনার রক্তে ফিরতে পারে একটি পরিবারের হাসি।",enMsg:"Your donation can bring back a family's smile.",
   bg:"#f3f4f6",fg:"#1f2937",sub:"#4b5563",accent:"#991b1b",chip:"#991b1b",chipFg:"#ffffff",card:"#ffffff",cardFg:"#1f2937",cardSub:"#991b1b"},
  {name:"Blood Donation Achievement",bnTitle:"রক্তদানের অর্জন",enTitle:"Blood Donation Achievement",
   bnHead:"মানবতার সেবায় একটি পদক্ষেপ",enHead:"A step in serving humanity",
   bnMsg:"প্রতিটি রক্তদান একটি নতুন অর্জন, একটি নতুন আশা।",enMsg:"Every donation is a new achievement, a new hope.",
   bg:"#1f2937",fg:"#ffffff",sub:"#d1d5db",accent:"#fca5a5",chip:"#991b1b",chipFg:"#ffffff",card:"rgba(255,255,255,.08)",cardFg:"#ffffff",cardSub:"#fca5a5"}
 ];
 function openPoster(prefill){
  prefill=prefill||{};
  var today=new Date().toISOString().slice(0,10);
  var photoImgObj=null, photoData=prefill.photo||null;
  openModal('<h3>পোস্টার বানান</h3>'+
   '<p class="note">নিজের তথ্য দিয়ে পোস্টার তৈরি করুন। রোগীর নাম, ফোন নম্বর বা চিকিৎসা তথ্য দেবেন না। অন্যের ছবি বা তথ্য অনুমতি ছাড়া ব্যবহার করবেন না। এই পোস্টার নিজে থেকে রক্তদানের প্রমাণ নয়'+(prefill.verified?' — আপনার যাচাইকৃত প্রোফাইল থেকে যাচাইকৃত ব্যাজ যুক্ত হবে।':'।')+'</p>'+
   '<form id="posterForm"><div class="form-grid">'+
   '<label class="f"><span>আপনার নাম *</span><input name="pname" required maxlength="40" placeholder="আপনার নাম" value="'+esc(prefill.name||"")+'"></label>'+
   '<label class="f"><span>রক্তের গ্রুপ *</span><select name="pgroup" required><option value="">রক্তের গ্রুপ নির্বাচন করুন</option>'+GROUPS.map(function(g){return '<option'+(g===prefill.group?' selected':'')+'>'+g+'</option>';}).join("")+'</select></label>'+
   '<label class="f"><span>রক্তদানের তারিখ *</span><input name="pdate" type="date" required></label>'+
   '<label class="f"><span>রক্তদানের স্থান (ঐচ্ছিক)</span><input name="pplace" maxlength="50" placeholder="যেমন: রংপুর মেডিকেল কলেজ হাসপাতাল"></label>'+
   '<label class="f"><span>নিজের ছবি (ঐচ্ছিক)</span><input name="pphoto" type="file" accept="image/*"></label>'+
   '<label class="f"><span>ভাষা (Language)</span><select name="plang" required><option value="">ভাষা নির্বাচন করুন</option><option value="bn">বাংলা</option><option value="en">English</option></select></label>'+
   '<label class="f full"><span>টেমপ্লেট (Template)</span><select name="ptpl" required><option value="">টেমপ্লেট নির্বাচন করুন</option>'+
     TEMPLATES.map(function(t,i){return '<option value="'+i+'">'+(i+1)+'. '+t.name+'</option>';}).join("")+'</select></label>'+
   '</div>'+
   '<div id="posterPhotoPrev" style="margin-top:10px"></div>'+
   '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:14px">'+
   '<button class="btn btn-red btn-sm" type="submit">পোস্টার বানান</button>'+
   '<button class="btn btn-soft btn-sm" type="button" id="posterDownload">পোস্টার নামান</button>'+
   '<button class="btn btn-soft btn-sm" type="button" id="posterFb">Facebook-এ শেয়ার</button>'+
   '<button class="btn btn-soft btn-sm" type="button" id="posterShare">শেয়ার করুন</button>'+
   '<button class="btn btn-soft btn-sm" type="button" id="posterCopy">Copy Link</button></div>'+
   '<div style="margin-top:16px;text-align:center"><canvas id="posterCanvas" width="1080" height="1350" style="width:min(100%,420px);height:auto;border:1px solid var(--line);border-radius:14px" role="img" aria-label="রক্তদানের পোস্টারের প্রিভিউ"></canvas></div>'+
   '</form>');
  var form=document.getElementById("posterForm");
  function setPhoto(data){
    photoData=data;
    var box=document.getElementById("posterPhotoPrev");
    if(!data){photoImgObj=null;box.innerHTML="";draw();return;}
    var img=new Image();
    img.onload=function(){photoImgObj=img;draw();};
    img.onerror=function(){photoImgObj=null;draw();};
    img.src=data;
    box.innerHTML='<img src="'+data+'" alt="আপনার ছবি" style="width:72px;height:72px;border-radius:50%;object-fit:cover;border:2px solid var(--line)"> '+
      '<button class="btn btn-soft btn-sm" type="button" id="posterPhotoRemove">ছবি সরিয়ে ফেলুন</button>';
    document.getElementById("posterPhotoRemove").addEventListener("click",function(){form.pphoto.value="";setPhoto(null);});
  }
  function posterReady(){
    var f=new FormData(form);
    return !!(String(f.get("pname")||"").trim()&&f.get("pgroup")&&f.get("pdate")&&f.get("plang")&&f.get("ptpl")!=="");
  }
  function draw(){
    var canvas=document.getElementById("posterCanvas");
    if(!posterReady()){
      var x=canvas.getContext("2d");x.fillStyle="#f3f4f6";x.fillRect(0,0,canvas.width,canvas.height);
      x.fillStyle="#991b1b";x.textAlign="center";x.font="700 44px 'Hind Siliguri','Inter',sans-serif";
      x.fillText("নাম, গ্রুপ, তারিখ, ভাষা ও টেমপ্লেট",canvas.width/2,canvas.height/2-30);
      x.fillText("নিজে নির্বাচন করুন",canvas.width/2,canvas.height/2+40);
      return false;
    }
    var f=new FormData(form);
    drawPoster(canvas,{
      name:String(f.get("pname")).trim(),group:f.get("pgroup"),date:f.get("pdate"),
      place:f.get("pplace")||"",lang:f.get("plang"),tpl:+f.get("ptpl"),
      photo:photoImgObj,verified:!!prefill.verified});
    return true;
  }
  function needPoster(){if(draw())return true;
    toast("আগে নাম, গ্রুপ, তারিখ, ভাষা ও টেমপ্লেট নিজে নির্বাচন করুন");return false;}
  form.pphoto.addEventListener("change",function(){
    var file=this.files&&this.files[0];if(!file)return;
    if(file.size>8*1024*1024){toast("ছবিটি অনেক বড়। ছোট আকারের ছবি দিন।");this.value="";return;}
    var r=new FileReader();
    r.onload=function(){setPhoto(r.result);};
    r.readAsDataURL(file);
  });
  form.addEventListener("submit",function(e){e.preventDefault();if(needPoster())toast("পোস্টার তৈরি হয়েছে। নামিয়ে নিন বা শেয়ার করুন।");});
  form.addEventListener("change",function(e){if(e.target!==form.pphoto)draw();});
  form.addEventListener("input",function(){draw();});
  function shareText(){
    var bn=form.plang.value==="bn";
    return (bn?"আলহামদুলিল্লাহ, আজ রক্তদান করলাম। আপনিও রক্তদাতা হিসেবে যুক্ত হোন: "
              :"Alhamdulillah, I donated blood today. Join us as a blood donor: ")+SITE;
  }
  function fbFallback(){
    window.open("https://www.facebook.com/sharer/sharer.php?u="+encodeURIComponent(SITE)+
      "&quote="+encodeURIComponent(shareText()),"_blank","noopener");
    toast("পোস্টারটি নামিয়ে Facebook পোস্টে ছবি হিসেবে দিন।");
  }
  function shareFile(fallback){
    var c=document.getElementById("posterCanvas");
    if(navigator.share&&c.toBlob){
      c.toBlob(function(blob){
        if(!blob){fallback();return;}
        var file=new File([blob],"blood-donation-poster.png",{type:"image/png"});
        var data={files:[file],text:shareText(),title:"Blood Donation Poster"};
        if(!navigator.canShare||navigator.canShare(data)){
          navigator.share(data).catch(function(){});
          return;
        }
        fallback();
      },"image/png");
    }else fallback();
  }
  document.getElementById("posterDownload").addEventListener("click",function(){
    if(!needPoster())return;
    var a=document.createElement("a");
    a.download="blood-donation-poster.png";
    a.href=document.getElementById("posterCanvas").toDataURL("image/png");
    a.click();
  });
  document.getElementById("posterFb").addEventListener("click",function(){if(needPoster())shareFile(fbFallback);});
  document.getElementById("posterShare").addEventListener("click",function(){
    if(!needPoster())return;
    shareFile(function(){
      if(navigator.share){navigator.share({title:"Blood Donation Poster",text:shareText(),url:SITE}).catch(function(){});}
      else{copyText(shareText(),"শেয়ার লিংক কপি করা হয়েছে। পোস্টার নামিয়ে ছবিটি শেয়ার করুন।");}
    });
  });
  document.getElementById("posterCopy").addEventListener("click",function(){
    copyText(shareText(),"শেয়ার লিংক কপি করা হয়েছে।");
  });
  if(photoData)setPhoto(photoData);else draw();
 }
 window.openPosterGenerator=openPoster;
 var btn=document.getElementById("openPoster");
 if(btn)btn.addEventListener("click",function(){openPoster({});});
 document.addEventListener("click",function(ev){
   var own=ev.target.closest("[data-poster-own]");
   if(own){
     var d=(typeof findDonor==="function")?findDonor(+own.getAttribute("data-poster-own")):null;
     if(d)openPoster({name:d.name,group:d.group,photo:d.photo||null,verified:!!d.verified});
     else openPoster({});
     return;
   }
   if(ev.target.closest("[data-poster-open]"))openPoster({});
 });
 function roundRect2(x,a,b,w,h,r){x.beginPath();x.moveTo(a+r,b);x.arcTo(a+w,b,a+w,b+h,r);x.arcTo(a+w,b+h,a,b+h,r);x.arcTo(a,b+h,a,b,r);x.arcTo(a,b,a+w,b,r);x.closePath();}
 function drawQr(x,px,py,size,fg,bg){
   var n=QR_MATRIX.length,cell=size/n;
   x.fillStyle=bg;x.fillRect(px-14,py-14,size+28,size+28);
   x.fillStyle=fg;
   for(var r=0;r<n;r++)for(var c=0;c<n;c++)
     if(QR_MATRIX[r][c]==="1")x.fillRect(px+c*cell,py+r*cell,Math.ceil(cell),Math.ceil(cell));
 }
 function drop(x,cx,cy,size,color){
   x.save();x.translate(cx,cy);x.scale(size/24,size/24);x.translate(-12,-12);
   x.beginPath();
   x.moveTo(12,2.7);x.bezierCurveTo(12,2.7,18.5,9.7,18.5,14);
   x.bezierCurveTo(18.5,17.6,15.6,20.5,12,20.5);
   x.bezierCurveTo(8.4,20.5,5.5,17.6,5.5,14);
   x.bezierCurveTo(5.5,9.7,12,2.7,12,2.7);
   x.fillStyle=color;x.fill();x.restore();
 }
 function logoMark(x,cx,cy,r){
   x.fillStyle="#991b1b";x.beginPath();x.arc(cx,cy,r,0,7);x.fill();
   drop(x,cx,cy+2,r*1.15,"#ffffff");
 }
 function wrap(x,text,cx,y,maxW,lh){
   var words=String(text).split(" "),line="",yy=y;
   words.forEach(function(w){
     if(x.measureText(line+" "+w).width>maxW&&line){x.fillText(line.trim(),cx,yy);line=w;yy+=lh;}
     else line+=" "+w;
   });
   if(line.trim())x.fillText(line.trim(),cx,yy);
   return yy;
 }
 function drawPoster(canvas,o){
   var x=canvas.getContext("2d"),W=1080,H=1350,T=TEMPLATES[o.tpl];if(!T||(o.lang!=="bn"&&o.lang!=="en"))return;
   var bn=o.lang==="bn";
   x.fillStyle=T.bg;x.fillRect(0,0,W,H);
   x.fillStyle=(o.tpl===1||o.tpl===2)?"rgba(153,27,27,.06)":"rgba(255,255,255,.07)";
   x.beginPath();x.arc(990,70,270,0,7);x.fill();
   x.beginPath();x.arc(50,1290,230,0,7);x.fill();
   x.fillStyle="#991b1b";x.fillRect(0,0,W,16);
   x.textAlign="center";
   logoMark(x,W/2,118,52);
   x.fillStyle=T.fg;
   x.font="700 62px 'Hind Siliguri','Inter',sans-serif";
   wrap(x,bn?T.bnTitle:T.enTitle,W/2,248,940,76);
   x.fillStyle=T.accent;
   x.font="700 72px 'Hind Siliguri','Inter',sans-serif";
   wrap(x,bn?T.bnHead:T.enHead,W/2,340,940,88);
   /* photo or drop medallion */
   var cy=500;
   if(o.photo){
     x.save();x.beginPath();x.arc(W/2,cy,104,0,7);x.closePath();x.clip();
     var iw=o.photo.naturalWidth||o.photo.width,ih=o.photo.naturalHeight||o.photo.height;
     var sc=Math.max(208/iw,208/ih),dw=iw*sc,dh=ih*sc;
     x.drawImage(o.photo,W/2-dw/2,cy-dh/2,dw,dh);
     x.restore();
     x.strokeStyle="#991b1b";x.lineWidth=7;x.beginPath();x.arc(W/2,cy,104,0,7);x.stroke();
   }else{
     x.fillStyle=(o.tpl===1||o.tpl===2)?"#fef2f2":"rgba(255,255,255,.12)";
     x.beginPath();x.arc(W/2,cy,104,0,7);x.fill();
     drop(x,W/2,cy+6,150,"#991b1b");
   }
   /* group chip */
   x.fillStyle=T.chip;roundRect2(x,W/2-120,638,240,96,26);x.fill();
   x.fillStyle=T.chipFg;x.font="800 58px 'Inter',sans-serif";
   x.fillText(o.group,W/2,703);
   x.fillStyle=T.fg;x.font="700 66px 'Hind Siliguri','Inter',sans-serif";
   var ny=wrap(x,o.name,W/2,822,920,80);
   var yy=ny+58;
   if(o.verified){
     var label=bn?"✓ যাচাইকৃত রক্তদান":"✓ Verified Donation";
     x.font="700 34px 'Hind Siliguri','Inter',sans-serif";
     var w=x.measureText(label).width+56;
     x.fillStyle="#047857";roundRect2(x,W/2-w/2,yy-42,w,58,29);x.fill();
     x.fillStyle="#ffffff";x.fillText(label,W/2,yy);
     yy+=52;
   }
   x.fillStyle=T.sub;x.font="500 40px 'Hind Siliguri','Inter',sans-serif";
   var dateTxt=o.date?fmtDate(o.date):"";
   if(!bn&&o.date)dateTxt=new Date(o.date+"T00:00:00").toLocaleDateString("en-GB",{day:"numeric",month:"long",year:"numeric"});
   yy=wrap(x,(bn?"রক্তদানের তারিখ: ":"Donation date: ")+dateTxt+(o.place?"  ·  "+o.place:""),W/2,yy+6,920,54);
   x.fillStyle=T.fg;x.font="600 44px 'Hind Siliguri','Inter',sans-serif";
   wrap(x,bn?T.bnMsg:T.enMsg,W/2,yy+72,880,60);
   /* footer branding + QR */
   x.fillStyle=T.card;roundRect2(x,64,1064,W-128,232,28);x.fill();
   if(o.tpl===1||o.tpl===2){x.strokeStyle="#e5e7eb";x.lineWidth=2;roundRect2(x,64,1064,W-128,232,28);x.stroke();}
   drawQr(x,116,1104,152,"#1f2937","#ffffff");
   logoMark(x,352,1132,34);
   x.textAlign="left";
   x.fillStyle=T.cardFg;x.font="800 44px 'Inter','Hind Siliguri',sans-serif";
   x.fillText("AH Blood Connect Rangpur",402,1148);
   x.fillStyle=T.cardSub;x.font="700 38px 'Hind Siliguri','Inter',sans-serif";
   x.fillText(bn?"আপনিও রক্তদাতা হিসেবে যুক্ত হোন":"Join us as a blood donor · আপনিও যুক্ত হোন",330,1212);
   x.font="600 29px 'Inter',sans-serif";
   x.fillText("ah-blood-connect.vercel.app",330,1262);
   x.textAlign="center";
 }
})();




(function(){
"use strict";
function esc(t){return String(t||"").replace(/</g,"&lt;");}
function applyAuthUI(){
  var s=window.AH_AUTH&&AH_AUTH.session();
  document.querySelectorAll("[data-auth-register]").forEach(function(a){
    if(s)a.remove(); /* profile already in sidebar — no duplicate */
  });
  document.querySelectorAll("[data-auth-login]").forEach(function(a){
    if(s&&!a.dataset.authBound){a.dataset.authBound="1";a.innerHTML='<span class="ic">↩</span>লগআউট করুন';a.setAttribute("href","#");
      a.addEventListener("click",function(ev){ev.preventDefault();AH_AUTH.logout();location.reload();});}
  });
  if(!s)return;
  /* dashboard edit/delete account-e sync */
  var box2=document.getElementById("selfEditBox");
  if(box2&&!window.__ahSync){window.__ahSync=true;
    box2.addEventListener("submit",function(){
      setTimeout(function(){
        var d=(typeof state!=="undefined")&&state.donors.filter(function(x){return x.phone===s.phone;})[0];
        if(d)AH_AUTH.syncProfile(d);
      },50);
    },true);
    box2.addEventListener("click",function(ev){
      if(ev.target&&ev.target.id==="deleteBtn"){
        setTimeout(function(){
          var still=(typeof state!=="undefined")&&state.donors.some(function(x){return x.phone===s.phone;});
          if(!still){AH_AUTH.deleteAccount();setTimeout(function(){location.reload();},800);}
        },100);
      }
    },true);
  }
}
function boot(){[300,1200,2500,4500].forEach(function(t){setTimeout(applyAuthUI,t);});}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot);
else boot();
})();
