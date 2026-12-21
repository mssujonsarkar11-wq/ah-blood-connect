const CFG = window.AH_CONFIG || {};
const CONFIGURED = CFG.SUPABASE_URL && !CFG.SUPABASE_URL.includes("YOUR-") && CFG.SUPABASE_ANON_KEY && !CFG.SUPABASE_ANON_KEY.includes("YOUR-");
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
let token = sessionStorage.getItem("ah_admin_token") || "";
let data = {donors:[], requests:[], guests:[], notices:[]}, tab = "donors";

function toast(m){ const t=$("#toast"); t.textContent=m; t.style.display="block"; setTimeout(()=>t.style.display="none",4200); }
async function api(path, opts={}){
  const r = await fetch(CFG.SUPABASE_URL + "/rest/v1/" + path, {...opts, headers:{
    apikey:CFG.SUPABASE_ANON_KEY, Authorization:"Bearer "+(token||CFG.SUPABASE_ANON_KEY),
    "Content-Type":"application/json", Prefer:"return=minimal", ...(opts.headers||{})}});
  if(!r.ok) throw new Error((await r.text()).slice(0,220));
  return r.status===204 ? null : r.json().catch(()=>null);
}

$("#loginForm").addEventListener("submit", async e=>{
  e.preventDefault();
  if(!CONFIGURED){ $("#loginMsg").textContent="ডাটাবেজ সংযোগ এখনো হয়নি (config.js দেখুন)।"; return; }
  const f = new FormData(e.target);
  try{
    const r = await fetch(CFG.SUPABASE_URL + "/auth/v1/token?grant_type=password", {
      method:"POST", headers:{apikey:CFG.SUPABASE_ANON_KEY,"Content-Type":"application/json"},
      body:JSON.stringify({email:f.get("email"), password:f.get("password")})});
    const j = await r.json();
    if(!r.ok || !j.access_token) throw new Error(j.error_description || "লগইন হয়নি");
    token = j.access_token; sessionStorage.setItem("ah_admin_token", token);
    await enter();
  }catch(err){ $("#loginMsg").textContent = "লগইন হয়নি: " + err.message; }
});
$("#logoutBtn").onclick = ()=>{ token=""; sessionStorage.removeItem("ah_admin_token"); location.reload(); };

async function enter(){
  $("#loginForm").style.display="none"; $("#panel").style.display="block"; $("#logoutBtn").style.display="";
  await refresh();
}
async function refresh(){
  try{
    [data.donors, data.requests, data.guests, data.notices] = await Promise.all([
      api("donors?select=*&order=created_at.desc"),
      api("requests?select=*&order=created_at.desc"),
      api("guest_responses?select=*&order=created_at.desc"),
      api("notices?select=*&order=created_at.desc")
    ]);
  }catch(e){
    toast("তথ্য আনা যায়নি — এই অ্যাকাউন্ট অ্যাডমিন তালিকায় আছে কিনা দেখুন");
    data = {donors:[],requests:[],guests:[],notices:[]};
  }
  const pending = data.donors.filter(d=>d.status==="pending").length;
  const verified = data.donors.filter(d=>d.status==="verified").length;
  const activeReq = data.requests.filter(r=>r.status==="active").length;
  const doneReq = data.requests.filter(r=>r.status==="managed").length;
  $("#stats").textContent = `মোট দাতা ${data.donors.length} জন · যাচাই বাকি (Pending) ${pending} জন · যাচাইকৃত (Verified) ${verified} জন · সক্রিয় অনুরোধ ${activeReq}টি · সম্পন্ন অনুরোধ ${doneReq}টি · সাড়া দিয়েছেন ${data.guests.length} জন`;
  render();
}
$$(".tabs button").forEach(b=>b.onclick=()=>{ tab=b.dataset.tab;
  $$(".tabs button").forEach(x=>x.classList.toggle("on",x===b)); render(); });

async function patch(table,id,body){ await api(`${table}?id=eq.${id}`,{method:"PATCH",body:JSON.stringify(body)}); await refresh(); }
async function del(table,id){ if(confirm("মুছে ফেলবেন?")){ await api(`${table}?id=eq.${id}`,{method:"DELETE"}); await refresh(); } }
window._patch = patch; window._del = del;
window._donate = async id=>{
  const d = data.donors.find(x=>x.id===id);
  await patch("donors", id, {last_donation_date:new Date().toISOString().slice(0,10),
    total_donations:(d.total_donations||0)+1});
  toast("দান লেখা হয়েছে, ধন্যবাদ জানিয়ে দিন");
};
window._csv = ()=>{
  const rows=[["name","group","gender","mobile","district","upazila","last_donation","total","status"],
    ...data.donors.map(d=>[d.name,d.blood_group,d.gender,d.mobile,d.district,d.upazila,d.last_donation_date||"",d.total_donations,d.status])];
  const blob=new Blob(["\ufeff"+rows.map(r=>r.map(x=>`"${String(x).replace(/"/g,'""')}"`).join(",")).join("\n")],{type:"text/csv"});
  const a=document.createElement("a"); a.href=URL.createObjectURL(blob); a.download="donors.csv"; a.click();
};
window._demoMode = async on=>{
  const existing = data.notices.find(n=>n.title==="__AH_DEMO_MODE__");
  if(existing) await api(`notices?id=eq.${existing.id}`,{method:"PATCH",body:JSON.stringify({body:on?"on":"off",active:true})});
  else await api("notices",{method:"POST",body:JSON.stringify({title:"__AH_DEMO_MODE__",body:on?"on":"off",active:true})});
  toast(on?"Demo Mode চালু করা হয়েছে":"Demo Mode বন্ধ করা হয়েছে — এখন শুধু প্রকৃত তথ্য দেখাবে");
  await refresh();
};
window._notice = async e=>{
  e.preventDefault(); const f=new FormData(e.target);
  await api("notices",{method:"POST",body:JSON.stringify({title:f.get("title"),body:f.get("body")})});
  toast("নোটিশ দেওয়া হয়েছে"); await refresh();
};

function render(){
  const el = $("#tabBody");
  if(tab==="donors"){
    el.innerHTML = `<p><button class="btn sm ghost" onclick="_csv()">CSV ডাউনলোড (ব্যাকআপ)</button></p>
    <div class="panel" style="overflow:auto"><table><tr><th>নাম</th><th>গ্রুপ</th><th>মোবাইল</th><th>জেলা/উপজেলা</th><th>শেষ দান / মোট</th><th>অবস্থা</th><th>কাজ</th></tr>
    ${data.donors.map(d=>`<tr><td>${esc(d.name)}<br><span class="meta">${d.gender==="female"?"আপা":"ভাই"}</span></td>
      <td><span class="group">${esc(d.blood_group)}</span></td>
      <td><a href="tel:${esc(d.mobile)}">${esc(d.mobile)}</a></td>
      <td>${esc(d.district)}<br><span class="meta">${esc(d.upazila)}${d.area?" · "+esc(d.area):""}</span></td>
      <td>${esc(d.last_donation_date||"—")} / ${d.total_donations} বার</td>
      <td>${esc(d.status)}${d.available?"":" (বিরতি)"}</td>
      <td style="white-space:nowrap">
        ${d.status!=="verified"?`<button class="btn sm green" onclick="_patch('donors','${d.id}',{status:'verified'})">যাচাই করুন</button>`:""}
        <button class="btn sm ghost" onclick="_patch('donors','${d.id}',{available:${!d.available}})">${d.available?"বিরতি দিন":"চালু করুন"}</button>
        <button class="btn sm ghost" onclick="_donate('${d.id}')">দান লিখুন</button>
        <button class="btn sm ghost" onclick="_del('donors','${d.id}')">মুছুন</button>
      </td></tr>`).join("") || '<tr><td colspan="7">এখনো কোনো দাতা নেই</td></tr>'}
    </table></div>`;
  } else if(tab==="requests"){
    el.innerHTML = `<div class="panel" style="overflow:auto"><table><tr><th>গ্রুপ/ব্যাগ</th><th>হাসপাতাল</th><th>যোগাযোগ</th><th>কখন</th><th>অবস্থা</th><th>কাজ</th></tr>
    ${data.requests.map(r=>`<tr><td><span class="group">${esc(r.blood_group)}</span> ${r.bags} ব্যাগ</td>
      <td>${esc(r.hospital)}<br><span class="meta">${esc(r.district)}</span></td>
      <td>${esc(r.contact_name)}<br><a href="tel:${esc(r.contact_mobile)}">${esc(r.contact_mobile)}</a></td>
      <td>${new Date(r.needed_at).toLocaleString("bn-BD")}</td><td>${esc(r.status)}</td>
      <td style="white-space:nowrap">
        <button class="btn sm green" onclick="_patch('requests','${r.id}',{status:'managed'})">ব্যবস্থা হয়েছে</button>
        <button class="btn sm ghost" onclick="_patch('requests','${r.id}',{status:'hidden'})">লুকান</button>
        <button class="btn sm ghost" onclick="_del('requests','${r.id}')">মুছুন</button>
      </td></tr>`).join("") || '<tr><td colspan="6">কোনো অনুরোধ নেই</td></tr>'}
    </table></div>`;
  } else if(tab==="guests"){
    el.innerHTML = `<div class="panel" style="overflow:auto"><table><tr><th>নাম</th><th>গ্রুপ</th><th>মোবাইল</th><th>সময়</th></tr>
    ${data.guests.map(g=>`<tr><td>${esc(g.name)}</td><td>${esc(g.blood_group)}</td>
      <td><a href="tel:${esc(g.mobile)}">${esc(g.mobile)}</a></td>
      <td>${new Date(g.created_at).toLocaleString("bn-BD")}</td></tr>`).join("")
      || '<tr><td colspan="4">কেউ এখনো জানাননি</td></tr>'}
    </table></div>`;
  } else if(tab==="demo"){
    const dm = data.notices.find(n=>n.title==="__AH_DEMO_MODE__");
    const on = !dm || String(dm.body).toLowerCase()!=="off";
    el.innerHTML = `<div class="panel">
      <h3>Demo Mode: ${on?"চালু (ON)":"বন্ধ (OFF)"}</h3>
      <p class="sub">Demo Mode চালু থাকলে প্রকৃত তথ্য না থাকা পর্যন্ত নমুনা (Demo) দাতা, অনুরোধ ও পরিসংখ্যান স্পষ্ট Demo লেবেলসহ দেখানো হয়। Demo তথ্য প্রকৃত Database তথ্যের সঙ্গে মেশানো হয় না। Public Launch-এর সময় Demo Mode বন্ধ করুন — তখন শুধু প্রকৃত তথ্য দেখাবে।</p>
      <button class="btn ${on?"ghost":""}" onclick="_demoMode(${!on})">${on?"Demo Mode বন্ধ করুন (OFF)":"Demo Mode চালু করুন (ON)"}</button>
      <p class="meta" style="margin-top:14px">Report ব্যবস্থাপনা (ভুল তথ্য/ভুয়া/প্রতারণা — Pending/Under Review/Resolved/Rejected) এবং Notification ভবিষ্যৎ আপডেটে Database টেবিলসহ চালু করা হবে; এখনো সক্রিয় নয়।</p>
    </div>`;
  } else {
    el.innerHTML = `<form class="panel" onsubmit="_notice(event)">
      <p><label>নোটিশের শিরোনাম</label><input name="title" required></p>
      <p><label>বিস্তারিত</label><textarea name="body" rows="3" required></textarea></p>
      <button class="btn">নোটিশ দিন</button></form>
      ${data.notices.map(n=>`<div class="notice" style="margin-top:12px"><b>${esc(n.title)}</b> ${n.active?"":"(বন্ধ)"}<br>${esc(n.body)}
      <div style="margin-top:8px"><button class="btn sm ghost" onclick="_patch('notices','${n.id}',{active:${!n.active}})">${n.active?"বন্ধ করুন":"চালু করুন"}</button>
      <button class="btn sm ghost" onclick="_del('notices','${n.id}')">মুছুন</button></div></div>`).join("")}`;
  }
}
if(token && CONFIGURED) enter().catch(()=>{});
