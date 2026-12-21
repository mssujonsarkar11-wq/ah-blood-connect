const CFG = window.AH_CONFIG || {};
const CONFIGURED = CFG.SUPABASE_URL && !CFG.SUPABASE_URL.includes("YOUR-") && CFG.SUPABASE_ANON_KEY && !CFG.SUPABASE_ANON_KEY.includes("YOUR-");
const GROUPS = ["A+","A-","B+","B-","AB+","AB-","O+","O-"];
const DISTRICTS = ["Rangpur","Dinajpur","Kurigram","Gaibandha","Nilphamari","Lalmonirhat","Thakurgaon","Panchagarh"];
const DISTRICT_BN = {Rangpur:"রংপুর",Dinajpur:"দিনাজপুর",Kurigram:"কুড়িগ্রাম",Gaibandha:"গাইবান্ধা",Nilphamari:"নীলফামারী",Lalmonirhat:"লালমনিরহাট",Thakurgaon:"ঠাকুরগাঁও",Panchagarh:"পঞ্চগড়"};
const COMPAT = {"O-":["O-"],"O+":["O-","O+"],"A-":["O-","A-"],"A+":["O-","O+","A-","A+"],"B-":["O-","B-"],"B+":["O-","O+","B-","B+"],"AB-":["O-","A-","B-","AB-"],"AB+":GROUPS};
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
let donors = [], requests = [];

function toast(msg){ const t=$("#toast"); t.textContent=msg; t.style.display="block"; setTimeout(()=>t.style.display="none",4200); }
async function api(path, opts={}){
  const r = await fetch(CFG.SUPABASE_URL + "/rest/v1/" + path, {
    ...opts,
    headers:{apikey:CFG.SUPABASE_ANON_KEY, Authorization:"Bearer "+CFG.SUPABASE_ANON_KEY,
      "Content-Type":"application/json", Prefer:"return=minimal", ...(opts.headers||{})}
  });
  if(!r.ok) throw new Error((await r.text()).slice(0,200));
  return r.status === 204 ? null : r.json().catch(()=>null);
}
function fmtDate(d){ return d ? new Date(d).toLocaleDateString("bn-BD",{day:"numeric",month:"long",year:"numeric"}) : "কখনো দেননি"; }
function daysLeft(d){ if(!d.next_eligible_date) return 0; return Math.ceil((new Date(d.next_eligible_date)-Date.now())/864e5); }

function fillSelects(){
  $$("select.groups").forEach(s=>s.innerHTML=GROUPS.map(g=>`<option>${g}</option>`).join(""));
  $$("select.districts").forEach(s=>s.innerHTML=DISTRICTS.map(d=>`<option value="${d}">${DISTRICT_BN[d]}</option>`).join(""));
  $("#fGroup").innerHTML='<option value="">সব গ্রুপ</option>'+GROUPS.map(g=>`<option>${g}</option>`).join("");
  $("#fDistrict").innerHTML='<option value="">সব জেলা</option>'+DISTRICTS.map(d=>`<option value="${d}">${DISTRICT_BN[d]}</option>`).join("");
}

function renderStrip(){
  $("#groupStrip").innerHTML = GROUPS.map(g=>{
    const n = donors.filter(d=>d.blood_group===g && d.ready).length;
    return `<button data-g="${g}">${g}<b>${n}</b></button>`;
  }).join("");
  $$("#groupStrip button").forEach(b=>b.onclick=()=>{ $("#fGroup").value=b.dataset.g; renderDonors(); location.hash="#donors"; });
}

function donorCard(d){
  const left = daysLeft(d);
  const pct = d.ready ? 100 : Math.max(4, Math.min(96, 100 - left/d.gap_days*100));
  const status = d.ready ? '<span class="dot g"></span>এখন দিতে পারবেন'
    : left>0 ? `<span class="dot y"></span>${left} দিন পর পারবেন` : '<span class="dot gr"></span>এখন বিরতিতে আছেন';
  const avatar = d.photo_url ? `<img class="avatar" src="${esc(d.photo_url)}" alt="">`
    : `<div class="avatar">${esc((d.name||"?").trim()[0]||"?")}</div>`;
  const contact = d.mobile
    ? `<button class="btn sm" data-reveal="${esc(d.mobile)}">নম্বর দেখুন</button>
       <a class="btn sm green" target="_blank" rel="noopener" href="https://wa.me/88${esc(d.whatsapp||d.mobile)}">WhatsApp</a>`
    : `<span class="meta">যোগাযোগ অ্যাডমিনের মাধ্যমে</span>`;
  return `<article class="card"><div class="cover"></div><div class="body">
    ${avatar}
    <h3>${esc(d.name)} <span class="badge">✓ যাচাই করা</span></h3>
    <div><span class="group">${esc(d.blood_group)}</span> <span class="meta">${esc(DISTRICT_BN[d.district]||d.district)} · ${esc(d.upazila)}${d.area?" · "+esc(d.area):""}</span></div>
    <div class="stats">
      <span>মোট দান<b>${d.total_donations} বার</b></span>
      <span>শেষ দান<b style="font-size:13px">${fmtDate(d.last_donation_date)}</b></span>
      ${d.platelet_willing?'<span>প্লেটলেট<b>পারবেন</b></span>':""}
    </div>
    <div class="bar"><i style="width:${pct}%"></i></div>
    <div class="meta">${status}${d.next_eligible_date&&!d.ready?` · যোগ্য হবেন ${fmtDate(d.next_eligible_date)}`:""}</div>
    ${d.note?`<p class="meta">${esc(d.note)}</p>`:""}
    <div class="actions">${contact}</div>
  </div></article>`;
}

function renderDonors(){
  let list = [...donors];
  const g=$("#fGroup").value, dist=$("#fDistrict").value, up=$("#fUpazila").value.trim();
  if(g) list=list.filter(d=> $("#fCompat").checked ? COMPAT[g].includes(d.blood_group) : d.blood_group===g);
  if(dist) list=list.filter(d=>d.district===dist);
  if(up) list=list.filter(d=>(d.upazila+" "+(d.area||"")).toLowerCase().includes(up.toLowerCase()));
  if($("#fReady").checked) list=list.filter(d=>d.ready);
  if($("#fPlatelet").checked) list=list.filter(d=>d.platelet_willing);
  const sort=$("#fSort").value;
  list.sort((a,b)=> sort==="donations" ? b.total_donations-a.total_donations
    : sort==="oldest" ? String(a.last_donation_date||"").localeCompare(String(b.last_donation_date||""))
    : (b.ready-a.ready) || b.total_donations-a.total_donations);
  $("#donorGrid").innerHTML = list.length ? list.map(donorCard).join("")
    : `<div class="empty">এই খোঁজে এখন কোনো দাতা পাওয়া যায়নি। জেলা বদলে দেখুন, অথবা নিচে রক্তের অনুরোধ পাঠান — আমরা খুঁজে দেব।</div>`;
  $$("[data-reveal]").forEach(b=>b.onclick=()=>{
    const n=b.dataset.reveal;
    b.outerHTML=`<a class="btn sm" href="tel:${n}">📞 ${n}</a>`;
  });
}

function renderRequests(){
  $("#requestGrid").innerHTML = requests.length ? requests.map(r=>{
    const when = new Date(r.needed_at).toLocaleString("bn-BD",{day:"numeric",month:"long",hour:"numeric",minute:"2-digit"});
    const share = encodeURIComponent(`জরুরি রক্ত দরকার: ${r.blood_group}, ${r.bags} ব্যাগ, ${r.hospital}। যোগাযোগ: ${r.contact_mobile} — AH Blood Connect Rangpur`);
    return `<article class="card req"><div class="body" style="margin-top:0;padding-top:16px">
      <h3><span class="group">${esc(r.blood_group)}</span> ${r.bags} ব্যাগ লাগবে</h3>
      <p class="meta">${esc(r.hospital)} · ${esc(DISTRICT_BN[r.district]||r.district)}${r.upazila?" · "+esc(r.upazila):""}<br>
      কখন: ${when}${r.reason?"<br>কারণ: "+esc(r.reason):""}</p>
      <div class="actions">
        <a class="btn sm" href="tel:${esc(r.contact_mobile)}">📞 ${esc(r.contact_mobile)}</a>
        <a class="btn sm ghost" target="_blank" rel="noopener" href="https://wa.me/?text=${share}">শেয়ার করুন</a>
        <button class="btn sm green" data-guest="${r.id}">আমি দিতে পারব</button>
      </div></div></article>`;
  }).join("") : `<div class="empty">এই মুহূর্তে কোনো জরুরি অনুরোধ নেই। আলহামদুলিল্লাহ।</div>`;
  $$("[data-guest]").forEach(b=>b.onclick=async()=>{
    const name=prompt("আপনার নাম"); if(!name) return;
    const mobile=prompt("মোবাইল নম্বর (01XXXXXXXXX)"); if(!/^01[3-9][0-9]{8}$/.test(mobile||"")) return toast("সঠিক মোবাইল নম্বর দিন");
    const group=prompt("রক্তের গ্রুপ (যেমন O+)"); if(!GROUPS.includes((group||"").toUpperCase())) return toast("সঠিক গ্রুপ লিখুন");
    try{ await api("guest_responses",{method:"POST",body:JSON.stringify({request_id:b.dataset.guest,name,mobile,blood_group:group.toUpperCase()})});
      toast("ধন্যবাদ! আপনার তথ্য পৌঁছেছে, যোগাযোগ করা হবে।");
    }catch(e){ toast("পাঠানো যায়নি, আবার চেষ্টা করুন"); }
  });
}

async function load(){
  fillSelects();
  ["fGroup","fDistrict","fUpazila","fSort","fReady","fCompat","fPlatelet"]
    .forEach(id=>$("#"+id).addEventListener("input",renderDonors));
  if(!CONFIGURED){
    $("#donorGrid").innerHTML=`<div class="empty">ওয়েবসাইট তৈরি হচ্ছে। ডাটাবেজ সংযোগ হলেই দাতার তালিকা এখানে দেখা যাবে।</div>`;
    $("#requestGrid").innerHTML=`<div class="empty">ওয়েবসাইট তৈরি হচ্ছে।</div>`;
    renderStrip(); return;
  }
  try{
    [donors, requests] = await Promise.all([
      api("donor_public?select=*&order=ready.desc,total_donations.desc"),
      api("requests?select=*&order=created_at.desc")
    ]);
    const notices = await api("notices?select=*&order=created_at.desc&limit=3").catch(()=>[]);
    $("#notices").innerHTML = notices.map(n=>`<div class="notice"><b>${esc(n.title)}</b><br>${esc(n.body)}</div>`).join("");
  }catch(e){ toast("তথ্য লোড করা যায়নি, ইন্টারনেট দেখে আবার চেষ্টা করুন"); }
  renderStrip(); renderDonors(); renderRequests();
}

function formData(form){
  const o={}; new FormData(form).forEach((v,k)=>{ if(v!=="") o[k]=v; });
  form.querySelectorAll('input[type=checkbox]').forEach(c=>o[c.name]=c.checked);
  return o;
}
$("#registerForm").addEventListener("submit", async e=>{
  e.preventDefault(); if(!CONFIGURED) return toast("ডাটাবেজ সংযোগ এখনো হয়নি");
  const o=formData(e.target);
  ["age","weight_kg","total_donations"].forEach(k=>{ if(o[k]!=null) o[k]=Number(o[k]); });
  o.status="pending";
  try{ await api("donors",{method:"POST",body:JSON.stringify(o)});
    e.target.reset(); toast("রেজিস্ট্রেশন হয়েছে। যাচাইয়ের পর তালিকায় নাম আসবে, ইনশাআল্লাহ।");
  }catch(err){ toast(String(err.message).includes("duplicate")?"এই নম্বরে আগেই রেজিস্ট্রেশন আছে":"রেজিস্ট্রেশন হয়নি, তথ্য দেখে আবার চেষ্টা করুন"); }
});
$("#requestForm").addEventListener("submit", async e=>{
  e.preventDefault(); if(!CONFIGURED) return toast("ডাটাবেজ সংযোগ এখনো হয়নি");
  const o=formData(e.target); o.bags=Number(o.bags); o.needed_at=new Date(o.needed_at).toISOString();
  try{ await api("requests",{method:"POST",body:JSON.stringify(o)});
    e.target.reset(); toast("অনুরোধ পাঠানো হয়েছে। দাতা পেলেই যোগাযোগ হবে।"); load();
  }catch(err){ toast("অনুরোধ পাঠানো যায়নি, তথ্য দেখে আবার চেষ্টা করুন"); }
});
load();
