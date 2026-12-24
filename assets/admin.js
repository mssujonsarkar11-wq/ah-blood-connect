/* AH Blood Connect Rangpur — Admin panel
   Flow: pending -> admin approve/add (listed, unverified) -> user
   verification application -> admin verify (Verified badge).
   Badge: tier auto (verified) + admin manual tier/special grant.
   Admin can edit any user info. Restriction + soft delete policies.
   emergency request instant publish + admin hide/manage, real stats only,
   female number masked (reveal audited), demo data always separate. */
"use strict";

/* ---------- Pure helpers (node test-eo chole) ---------- */
const GROUPS = ["A+","A-","B+","B-","AB+","AB-","O+","O-"];
const DISTRICTS = ["Rangpur","Dinajpur","Kurigram","Gaibandha","Nilphamari",
  "Lalmonirhat","Thakurgaon","Panchagarh"];
const DISTRICT_BN = {Rangpur:"রংপুর",Dinajpur:"দিনাজপুর",Kurigram:"কুড়িগ্রাম",
  Gaibandha:"গাইবান্ধা",Nilphamari:"নীলফামারী",Lalmonirhat:"লালমনিরহাট",
  Thakurgaon:"ঠাকুরগাঁও",Panchagarh:"পঞ্চগড়"};
const BADGE_IMGS = ["emergency-responder","community-hero","hope-giver",
  "blood-donation-champion","first-drop","bronze-donor","silver-donor",
  "gold-donor","platinum-donor","diamond-donor","elite-lifesaver",
  "blood-guardian","legendary-donor","humanity-hero","ultimate-lifesaver","admin"];
const FALLBACK_BADGE_DEFS = [
  {slug:"emergency-responder",label:"Emergency Responder",img:"emergency-responder",active:true},
  {slug:"community-hero",label:"Community Hero",img:"community-hero",active:true},
  {slug:"hope-giver",label:"Hope Giver",img:"hope-giver",active:true},
  {slug:"blood-donation-champion",label:"Blood Donation Champion",img:"blood-donation-champion",active:true}];
const TIERS = [
  {min:50,label:"Ultimate Lifesaver",slug:"ultimate-lifesaver"},
  {min:45,label:"Humanity Hero",slug:"humanity-hero"},
  {min:40,label:"Legendary Donor",slug:"legendary-donor"},
  {min:35,label:"Blood Guardian",slug:"blood-guardian"},
  {min:30,label:"Elite Lifesaver",slug:"elite-lifesaver"},
  {min:25,label:"Diamond Donor",slug:"diamond-donor"},
  {min:20,label:"Platinum Donor",slug:"platinum-donor"},
  {min:15,label:"Gold Donor",slug:"gold-donor"},
  {min:10,label:"Silver Donor",slug:"silver-donor"},
  {min:5,label:"Bronze Donor",slug:"bronze-donor"},
  {min:1,label:"First Drop",slug:"first-drop"}];
const TIER_SLUGS = TIERS.map(x => x.slug);
const hasApplied = r => !!(r && (r.verification_applied_at ||
  /\[VERIFIED_APPLY/.test(String(r.note || ""))));
/* Internal registration segments stay in DB note but never show in the
   editable note field; they are re-appended unchanged on save. */
const NOTE_INTERNAL = /^(\[(REF:[A-Z0-9]+|VERIFIED_APPLY)[^\]]*\]|জন্ম তারিখ:|শেষ রক্তদান:|আগে রক্তদান:|এর আগে দেই নাই$|রক্তদাতা ও রক্তগ্রহীতা$|বর্তমানে:)/;
function splitNote(note){
  const parts = String(note||"").split("·").map(s=>s.trim()).filter(Boolean);
  const internal=[], editable=[];
  for(let i=0;i<parts.length;i++){
    if(/^বর্তমানে:/.test(parts[i])){ internal.push(parts[i]); if(parts[i+1]) internal.push(parts[++i]); continue; }
    (NOTE_INTERNAL.test(parts[i]) ? internal : editable).push(parts[i]);
  }
  return {internal:internal.join(" · "), editable:editable.join(" · ")};
}
const prevCountOf = r => { const m = String((r||{}).note||"")
  .match(/আগে রক্তদান:\s*([0-9০-৯]+)\s*বার/);
  return m ? parseInt(m[1].replace(/[০-৯]/g,
    c => "০১২৩৪৫৬৭৮৯".indexOf(c)),10)||0 : 0; };

const esc = s => String(s ?? "").replace(/[&<>"']/g,
  c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const isDemo = r => !!(r && r.is_demo);
const isDeleted = r => !!(r && r.deleted_at);
function isRestricted(r, now) {
  if (!r || !r.restricted_at) return false;
  if (!r.restricted_until) return true; /* permanent */
  return new Date(r.restricted_until).getTime() > (now || Date.now());
}
function restrictionKind(r, now) {
  if (!isRestricted(r, now)) return null;
  return r.restricted_until ? "temporary" : "permanent";
}
function maskMobile(mobile, gender) {
  const m = String(mobile || "");
  if (!m) return "—";
  if (gender !== "female") return m;
  return m.slice(0, 3) + "*****" + m.slice(-3);
}
const gapDays = gender => gender === "female" ? 120 : 90;
function readyInfo(d, now) {
  const today = new Date(now || Date.now()); today.setHours(0,0,0,0);
  if (!d.available) return {ready:false, label:"বিরতিতে আছেন", next:null};
  if (!d.last_donation_date) return {ready:true, label:(d.total_donations>0||prevCountOf(d)>0)?"প্রস্তুত":"প্রস্তুত (প্রথমবার)", next:null};
  const next = new Date(d.last_donation_date + "T00:00:00");
  next.setDate(next.getDate() + gapDays(d.gender));
  if (next <= today) return {ready:true, label:"প্রস্তুত", next};
  const days = Math.ceil((next - today) / 86400000);
  return {ready:false, label:"আর " + days + " দিন পর পারবেন", next, days};
}
function tierFor(total, verified) {
  if (!verified) return null;
  total = parseInt(total, 10) || 0;
  for (const t of TIERS) if (total >= t.min) return t;
  return null;
}
function earnedTiers(total, verified) {
  if (!verified) return [];
  total = parseInt(total, 10) || 0;
  return TIERS.filter(t => total >= t.min).reverse();
}
const realRows = rows => (rows || []).filter(r => !isDemo(r) && !isDeleted(r));
function computeStats(data, now) {
  now = now || Date.now();
  const donors = realRows(data.donors), receivers = realRows(data.receivers);
  const requests = realRows(data.requests), reports = realRows(data.reports);
  const today = new Date(now); today.setHours(0,0,0,0);
  const verifiedActive = donors.filter(d =>
    d.status === "verified" && !isRestricted(d, now));
  return {
    totalRegistered: donors.length + receivers.length,
    totalDonors: donors.length, totalReceivers: receivers.length,
    verifiedActive: verifiedActive.length,
    ready: verifiedActive.filter(d => readyInfo(d, now).ready).length,
    totalDonations: donors.reduce((s,d) => s + (parseInt(d.total_donations,10)||0), 0),
    activeEmergency: requests.filter(r =>
      (r.status === "active" || r.status === "donor_found") &&
      new Date(r.expires_at).getTime() > now).length,
    pendingVerification:
      donors.filter(d => d.status === "pending").length +
      receivers.filter(r => r.status === "pending").length,
    newRegistrations:
      donors.filter(d => d.status === "pending").length +
      receivers.filter(r => r.status === "pending").length,
    approvedUnverified:
      donors.filter(d => d.status === "approved").length +
      receivers.filter(r => r.status === "approved").length,
    verifyApplications:
      donors.filter(d => d.status === "approved" && hasApplied(d)).length +
      receivers.filter(r => r.status === "approved" && hasApplied(r)).length,
    openReports: reports.filter(r =>
      r.status === "open" || r.status === "under_review").length,
    newToday: donors.concat(receivers).filter(r =>
      r.created_at && new Date(r.created_at) >= today).length,
    restricted: donors.concat(receivers).filter(r => isRestricted(r, now)).length,
    demoDonors: (data.donors||[]).filter(isDemo).length,
    demoRequests: (data.requests||[]).filter(isDemo).length
  };
}
const BN_MONTHS = ["জানুয়ারি","ফেব্রুয়ারি","ফেব্রুয়ারি","মার্চ","এপ্রিল","মে","জুন",
  "জুলাই","আগস্ট","সেপ্টেম্বর","অক্টোবর","নভেম্বর","ডিসেম্বর"];
function monthlySeries(data, now, months) {
  now = now || Date.now(); months = months || 6;
  const out = [], base = new Date(now);
  const realDonorIds = new Set(realRows(data.donors).map(d => d.id));
  for (let i = months - 1; i >= 0; i--) {
    const d = new Date(base.getFullYear(), base.getMonth() - i, 1);
    const key = d.getFullYear() + "-" + String(d.getMonth()+1).padStart(2,"0");
    const inMonth = v => v && String(v).slice(0,7) === key;
    out.push({key, label: BN_MONTHS[d.getMonth()] + " " + d.getFullYear(),
      registrations: realRows(data.donors).concat(realRows(data.receivers))
        .filter(r => inMonth(r.created_at)).length,
      donations: (data.donations || []).filter(x =>
        !x.deleted_at && realDonorIds.has(x.donor_id) && inMonth(x.donated_on)).length});
  }
  return out;
}
function findDuplicates(users) {
  /* users: [{type,row}] — same mobile, or same name+group+district.
     Warning only, kokhono auto merge na. */
  const warnings = [], seen = new Set();
  const norm = s => String(s || "").trim().toLowerCase().replace(/\s+/g," ");
  for (let i = 0; i < users.length; i++) for (let j = i+1; j < users.length; j++) {
    const a = users[i], b = users[j];
    if (isDeleted(a.row) || isDeleted(b.row)) continue;
    let why = null;
    if (a.row.mobile && a.row.mobile === b.row.mobile) why = "একই মোবাইল নম্বর";
    else if (a.row.user_id && a.row.user_id === b.row.user_id) why = "একই অ্যাকাউন্ট";
    else if (norm(a.row.name) === norm(b.row.name) &&
             a.row.blood_group === b.row.blood_group &&
             a.row.district === b.row.district) why = "একই নাম, গ্রুপ ও জেলা";
    if (why) {
      const k = [a.row.id,b.row.id].sort().join("|");
      if (!seen.has(k)) { seen.add(k); warnings.push({a,b,why}); }
    }
  }
  return warnings;
}
function buildCsv(users) {
  /* Female number export-eo masked — policy. */
  const head = ["type","name","group","gender","mobile","district","upazila",
    "last_donation","total_donations","status","restricted","demo"];
  const rows = users.map(u => { const r = u.row; return [
    u.type, r.name, r.blood_group, r.gender, maskMobile(r.mobile, r.gender),
    r.district, r.upazila, r.last_donation_date || "", r.total_donations ?? "",
    r.status, isRestricted(r) ? (r.restricted_until ? "temporary" : "permanent") : "",
    isDemo(r) ? "demo" : ""];});
  return "\ufeff" + [head, ...rows]
    .map(r => r.map(x => '"' + String(x ?? "").replace(/"/g,'""') + '"').join(","))
    .join("\n");
}
const slugify = s => String(s||"").trim().toLowerCase()
  .replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"");

if (typeof module !== "undefined" && module.exports) {
  module.exports = {esc,isRestricted,restrictionKind,maskMobile,gapDays,readyInfo,
    tierFor,earnedTiers,computeStats,monthlySeries,findDuplicates,buildCsv,slugify,
    hasApplied,prevCountOf,TIER_SLUGS};
}

/* ---------- Browser app ---------- */
if (typeof document !== "undefined") {
const CFG = window.AH_CONFIG || {};
const CONFIGURED = CFG.SUPABASE_URL && !CFG.SUPABASE_URL.includes("YOUR-") &&
  CFG.SUPABASE_ANON_KEY && !CFG.SUPABASE_ANON_KEY.includes("YOUR-");
const $ = s => document.querySelector(s);
let token = sessionStorage.getItem("ah_admin_token") || "";
let me = {id:null, email:"", role:null};
let data = {donors:[],receivers:[],requests:[],guests:[],notices:[],
  donations:[],reports:[],badgeDefs:[],badgeAssign:[],audit:[],admins:[]};
let feat = {policies:false, receivers:true, reports:false, donations:false,
  badges:false, audit:false};
let tab = "dashboard";
let selected = null; /* {type:'donors'|'receivers'|'requests', id} */
const revealed = new Map();
const uf = {q:"", group:"", district:"", upazila:"", type:"all", scope:"real"};
const rf = {scope:"real"};
const repF = {scope:"open"};
let auditQ = "";

function toast(m){ const t=$("#toast"); t.textContent=m; t.style.display="block";
  clearTimeout(t._h); t._h=setTimeout(()=>t.style.display="none",4600); }
function fmtDate(v){ return v ? new Date(v).toLocaleDateString("bn-BD",
  {day:"numeric",month:"short",year:"numeric"}) : "—"; }
function fmtDT(v){ return v ? new Date(v).toLocaleString("bn-BD",
  {day:"numeric",month:"short",hour:"numeric",minute:"2-digit"}) : "—"; }
const isSuper = () => me.role === "super_admin";
const demoModeOn = () => { const n = data.notices.find(x=>x.title==="__AH_DEMO_MODE__");
  return !n || String(n.body).toLowerCase() !== "off"; };

async function api(path, opts) {
  opts = opts || {};
  const r = await fetch(CFG.SUPABASE_URL + "/rest/v1/" + path, {...opts, headers:{
    apikey:CFG.SUPABASE_ANON_KEY,
    Authorization:"Bearer " + (token || CFG.SUPABASE_ANON_KEY),
    "Content-Type":"application/json", Prefer:"return=representation",
    ...(opts.headers||{})}});
  const text = await r.text();
  let j = null; try { j = text ? JSON.parse(text) : null; } catch(e) {}
  if (!r.ok) {
    const msg = (j && (j.message || j.hint || j.details)) || text.slice(0,220);
    const err = new Error(msg); err.status = r.status; throw err;
  }
  return j;
}
const rpc = (name, body) => api("rpc/" + name,
  {method:"POST", body:JSON.stringify(body || {})});
async function patch(table, id, body) {
  return api(table + "?id=eq." + encodeURIComponent(id),
    {method:"PATCH", body:JSON.stringify(body)});
}
async function auditLog(action, entityType, entityId, details) {
  if (!feat.policies) return;
  try { await rpc("log_audit", {p_action:action, p_entity_type:entityType,
    p_entity_id:String(entityId||""), p_details:details||{}}); } catch(e) {}
}
function friendlyErr(e) {
  const m = String(e && e.message || e);
  if (/status_check|approved|verification_applied_at|manual_badges/i.test(m))
    return "নতুন Verification Setup বাকি — Supabase SQL Editor-এ supabase/migrations/20261224_verification_flow.sql Run করুন। (" + m.slice(0,120) + ")";
  if (/deleted_at|restricted|is_demo|column|relation|does not exist|schema cache/i.test(m))
    return "Database Setup এখনো হয়নি — উপরের নির্দেশ মতো migration Run করুন। (" + m.slice(0,120) + ")";
  if (/super admin/i.test(m)) return "এই কাজ শুধু Super Admin করতে পারবেন।";
  return m.slice(0, 240);
}

/* ---------- Login / load ---------- */
$("#loginForm").addEventListener("submit", async e => {
  e.preventDefault();
  if (!CONFIGURED) { $("#loginMsg").textContent =
    "ডাটাবেজ সংযোগ এখনো হয়নি (config.js দেখুন)।"; return; }
  const f = new FormData(e.target);
  try {
    const r = await fetch(CFG.SUPABASE_URL + "/auth/v1/token?grant_type=password", {
      method:"POST", headers:{apikey:CFG.SUPABASE_ANON_KEY,"Content-Type":"application/json"},
      body:JSON.stringify({email:f.get("email"), password:f.get("password")})});
    const j = await r.json();
    if (!r.ok || !j.access_token) throw new Error(j.error_description || "লগইন হয়নি");
    token = j.access_token; sessionStorage.setItem("ah_admin_token", token);
    await enter();
  } catch(err) { $("#loginMsg").textContent = "লগইন হয়নি: " + err.message; }
});
$("#logoutBtn").onclick = () => { token="";
  sessionStorage.removeItem("ah_admin_token"); location.reload(); };

async function enter() {
  const u = await fetch(CFG.SUPABASE_URL + "/auth/v1/user", {headers:{
    apikey:CFG.SUPABASE_ANON_KEY, Authorization:"Bearer " + token}});
  if (!u.ok) throw new Error("session শেষ");
  const uj = await u.json(); me.id = uj.id; me.email = uj.email || "";
  $("#loginForm").style.display = "none";
  $("#panel").style.display = "block";
  $("#logoutBtn").style.display = "";
  await refresh();
}

async function refresh() {
  const get = async (path, fallback) => {
    try { return {ok:true, rows: await api(path) || []}; }
    catch(e) { return {ok:false, rows: fallback || [], err:e}; }
  };
  const [donors, receivers, requests, guests, notices, admins,
         probe, donations, reports, defs, assign, audit] = await Promise.all([
    get("donors?select=*&order=created_at.desc"),
    get("receivers?select=*&order=created_at.desc"),
    get("requests?select=*&order=created_at.desc"),
    get("guest_responses?select=*&order=created_at.desc"),
    get("notices?select=*&order=created_at.desc"),
    get("admins?select=*&order=created_at.asc"),
    get("donors?select=id,deleted_at,restricted_at,restricted_until,is_demo&limit=1"),
    get("donations?select=*&order=donated_on.desc"),
    get("reports?select=*&order=created_at.desc"),
    get("special_badge_defs?select=*&order=created_at.asc"),
    get("donor_special_badges?select=*&order=assigned_at.desc"),
    get("audit_logs?select=*&order=created_at.desc&limit=200")
  ]);
  if (!donors.ok && !requests.ok) {
    toast("তথ্য আনা যায়নি — এই অ্যাকাউন্ট অ্যাডমিন তালিকায় আছে কিনা দেখুন");
  }
  data = {donors:donors.rows, receivers:receivers.rows, requests:requests.rows,
    guests:guests.rows, notices:notices.rows, admins:admins.rows,
    donations:donations.rows, reports:reports.rows,
    badgeDefs:defs.ok ? defs.rows : FALLBACK_BADGE_DEFS.slice(),
    badgeAssign:assign.rows, audit:audit.rows};
  feat = {policies:probe.ok, receivers:receivers.ok, reports:reports.ok,
    donations:donations.ok, badges:defs.ok, audit:audit.ok};
  const mine = data.admins.find(a => a.user_id === me.id) ||
               data.admins.find(a => (a.email||"").toLowerCase() === me.email.toLowerCase());
  me.role = mine && mine.role ? mine.role : (mine ? "admin" : null);
  $("#roleBadge").textContent = isSuper() ? "Super Admin" :
    me.role === "admin" ? "Admin" : "ভূমিকা জানা যায়নি";
  $("#whoLine").textContent = me.email +
    " · সব হিসাব প্রকৃত তথ্য থেকে, Demo আলাদা করে দেখানো হয়।";
  $("#setupBanner").innerHTML = feat.policies ? "" :
    `<div class="adm-banner"><b>Database Setup বাকি আছে।</b>
     সীমাবদ্ধ করা, মুছে রাখা/ফেরত আনা, রিপোর্ট, দানের ইতিহাস ও কাজের হিসাব (Audit)
     চালু করতে Supabase SQL Editor-এ
     <span class="adm-mono">supabase/migrations/20261223_admin_policies.sql</span>
     ফাইলটা একবার Run করুন। ততক্ষণ যাচাই, অনুরোধ লুকানো, নোটিশ ও Demo Mode-এর
     মূল কাজ চলবে; যেসব কাজে Setup লাগে সেগুলো বন্ধ দেখাবে। কোনো ভুয়া তথ্য দেখানো হচ্ছে না।</div>`;
  if (selected && !findRow(selected.type, selected.id)) selected = null;
  renderTabs(); render();
}
const findRow = (type, id) => (data[type] || []).find(r => r.id === id);
const allUsers = () => data.donors.map(row => ({type:"donors", row}))
  .concat(data.receivers.map(row => ({type:"receivers", row})));

/* ---------- Tabs & shared bits ---------- */
function renderTabs() {
  const st = computeStats(data);
  const tabs = [
    ["dashboard","📊 সারাংশ", null],
    ["newreg","🆕 নতুন রেজিস্ট্রেশন", st.newRegistrations || null],
    ["verifyapps","🛡️ Verified আবেদন", st.verifyApplications || null],
    ["users","👥 ব্যবহারকারী", null],
    ["requests","🚨 জরুরি অনুরোধ", st.activeEmergency || null],
    ["guests","🩸 দিতে চেয়েছেন", null],
    ["reports","⚠️ রিপোর্ট", feat.reports ? (st.openReports || null) : null],
    ["badges","🏆 ব্যাজ", null],
    ["admins","🔐 অ্যাডমিন", null],
    ["audit","🧾 কাজের হিসাব", null],
    ["notices","📢 নোটিশ ও Demo", null]
  ];
  $("#tabs").innerHTML = tabs.map(([k,label,cnt]) =>
    `<button data-act="tab" data-tab="${k}" class="${tab===k?"on":""}">${label}` +
    (cnt ? `<span class="cnt">${cnt}</span>` : "") + `</button>`).join("");
}
function statusPill(r) {
  const map = {pending:["নতুন — যোগ করা বাকি","amber"],
    approved:["ওয়েবসাইটে আছে · যাচাই হয়নি","blue"],
    verified:["Verified যাচাইকৃত","green"],
    paused:["বিরতি","gray"], rejected:["বাতিল","red"],
    active:["চলমান","red"], donor_found:["দাতা পাওয়া গেছে","green"],
    managed:["দাতা পাওয়া গেছে","green"], completed:["শেষ হয়েছে","green"],
    expired:["মেয়াদ শেষ","gray"], hidden:["লুকানো","gray"],
    open:["খোলা","red"], under_review:["দেখা হচ্ছে","amber"],
    resolved:["সমাধান হয়েছে","green"], dismissed:["খারিজ","gray"],
    rejected_r:["বাতিল","gray"]};
  const m = map[r.status] || [r.status || "—","gray"];
  return `<span class="adm-pill ${m[1]}">${esc(m[0])}</span>`;
}
function flagsPill(r) {
  let h = "";
  if (isDemo(r)) h += ` <span class="adm-pill demo">Demo</span>`;
  if (isDeleted(r)) h += ` <span class="adm-pill gray">মুছে রাখা</span>`;
  if (isRestricted(r)) h += ` <span class="adm-pill red">সীমাবদ্ধ${
    r.restricted_until ? " · " + fmtDate(r.restricted_until) + " পর্যন্ত" : " · স্থায়ী"}</span>`;
  return h;
}
function mobileCell(type, r) {
  if (r.gender !== "female") return `<a class="adm-mono" href="tel:${esc(r.mobile)}">${esc(r.mobile)}</a>`;
  const rev = revealed.get(type + ":" + r.id);
  if (rev) return `<a class="adm-mono" href="tel:${esc(rev)}">${esc(rev)}</a>
    <br><span class="meta">দেখা হয়েছে, হিসাবে লেখা আছে</span>`;
  return `<span class="adm-mono">${esc(maskMobile(r.mobile, r.gender))}</span>
    <br><span class="meta">Female-এর নম্বর লুকানো</span>`;
}
const setupNote = what => `<p class="hint">${what} চালু করতে আগে Database Setup
  (migration) Run করতে হবে।</p>`;
function seg(name, options, current) {
  return `<div class="adm-seg">` + options.map(([v,label]) =>
    `<button type="button" data-act="${name}" data-v="${v}"
      class="${current===v?"on":""}">${label}</button>`).join("") + `</div>`;
}
function render() {
  const el = $("#tabBody");
  ({dashboard:renderDashboard, newreg:renderNewReg, verifyapps:renderVerifyApps,
    users:renderUsers, requests:renderRequests,
    guests:renderGuests, reports:renderReports, badges:renderBadges,
    admins:renderAdmins, audit:renderAudit, notices:renderNotices
  }[tab] || renderDashboard)(el);
}

/* ---------- Dashboard: real stats only ---------- */
function renderDashboard(el) {
  const st = computeStats(data);
  const series = monthlySeries(data);
  const max = Math.max(1, ...series.map(s => Math.max(s.registrations, s.donations)));
  const dups = findDuplicates(allUsers().filter(u => !isDemo(u.row)));
  const pending = allUsers().filter(u => !isDemo(u.row) && !isDeleted(u.row) &&
    u.row.status === "pending").slice(0, 8);
  const card = (n,label,sub) => `<div class="adm-stat"><b>${n}</b><span>${label}</span>${
    sub ? `<small>${sub}</small>` : ""}</div>`;
  el.innerHTML = `
  <div class="adm-stats">
    ${card(st.totalRegistered,"মোট নিবন্ধিত",`দাতা ${st.totalDonors} · গ্রহীতা ${st.totalReceivers}`)}
    ${card(st.verifiedActive,"যাচাইকৃত ও সক্রিয় দাতা","সীমাবদ্ধরা বাদে")}
    ${card(st.ready,"এখন দিতে প্রস্তুত","বিরতির সময় (৯০/১২০ দিন) শেষ")}
    ${card(st.totalDonations,"মোট রক্তদান","প্রকৃত দাতাদের হিসাব")}
    ${card(st.activeEmergency,"চলমান জরুরি অনুরোধ","মেয়াদ শেষ হয়নি এমন")}
    ${card(st.newRegistrations,"নতুন রেজিস্ট্রেশন","ওয়েবসাইটে যোগ করা বাকি")}
    ${card(st.approvedUnverified,"যোগ করা, Verified নয়","আবেদন করলে যাচাই হবে")}
    ${card(st.verifyApplications,"Verified আবেদন","সিদ্ধান্ত বাকি")}
    ${card(feat.reports ? st.openReports : "—","খোলা রিপোর্ট",
      feat.reports ? "সমাধান বাকি" : "Setup-এর পর চালু হবে")}
    ${card(st.newToday,"আজ নতুন নিবন্ধন","")}
    ${card(st.restricted,"সীমাবদ্ধ ব্যবহারকারী","সাময়িক ও স্থায়ী মিলিয়ে")}
  </div>
  <p class="meta">Demo তথ্য এই হিসাবে ধরা হয়নি। Database-এ Demo সারি:
    দাতা ${st.demoDonors}টি, অনুরোধ ${st.demoRequests}টি ·
    Demo Mode এখন ${demoModeOn() ? "চালু" : "বন্ধ"}।</p>
  <div class="adm-card"><h3>মাস অনুযায়ী হিসাব (শেষ ৬ মাস)</h3>
    <div class="adm-graph">${series.map(s => `
      <div class="adm-col"><div class="adm-bars">
        <div class="adm-bar" style="height:${Math.max(3, s.registrations/max*120)}px"
          title="নিবন্ধন ${s.registrations}"></div>
        <div class="adm-bar blue" style="height:${Math.max(3, s.donations/max*120)}px"
          title="দান ${s.donations}"></div></div>
        <b>${s.registrations} / ${s.donations}</b><span>${esc(s.label)}</span></div>`).join("")}
    </div>
    <div class="adm-legend">
      <span><i style="background:#b30d28"></i>নতুন নিবন্ধন</span>
      <span><i style="background:#175c8a"></i>ইতিহাসে লেখা রক্তদান${
        feat.donations ? "" : " (Setup-এর পর আসবে)"}</span>
    </div></div>
  ${dups.length ? `<div class="adm-warn"><b>একই মানুষ দুইবার থাকতে পারে
    (${dups.length}টি সতর্কতা)।</b> নিজে দেখে সিদ্ধান্ত নিন — আপনাআপনি মেলানো হয় না।
    ${dups.slice(0,6).map(w => `<br>· ${esc(w.a.row.name)} ও ${esc(w.b.row.name)}
      — ${esc(w.why)}`).join("")}</div>` : ""}
  <div class="adm-card"><h3>নতুন রেজিস্ট্রেশন — ওয়েবসাইটে যোগ করা বাকি</h3>
    <p class="meta">যোগ করলে প্রোফাইল ওয়েবসাইটে দেখা যাবে, কিন্তু Verified হবে না।
    Verified ব্যাজ আলাদা করে দিতে হবে।</p>
    ${pending.length ? `<table class="adm-table"><tr><th>নাম</th><th>ধরন</th>
      <th>গ্রুপ</th><th>জেলা/উপজেলা</th><th>কাজ</th></tr>
      ${pending.map(u => `<tr><td>${esc(u.row.name)}${flagsPill(u.row)}</td>
        <td>${u.type==="donors"?"রক্তদাতা":"গ্রহীতা"}</td>
        <td><span class="group">${esc(u.row.blood_group)}</span></td>
        <td>${esc(DISTRICT_BN[u.row.district]||u.row.district)} · ${esc(u.row.upazila)}</td>
        <td><div class="adm-actions">
          <button class="btn sm green" data-act="approve" data-type="${u.type}"
            data-id="${u.row.id}">ওয়েবসাইটে যোগ করুন</button>
          <button class="btn sm ghost" data-act="detail" data-type="${u.type}"
            data-id="${u.row.id}">বিস্তারিত</button></div></td></tr>`).join("")}
      </table>` : `<p class="meta">নতুন রেজিস্ট্রেশন নেই।</p>`}
  </div>`;
}

/* ---------- Queues: new registration / verified applications ---------- */
function queueTable(users, actions) {
  if (!users.length) return `<div class="adm-empty">এখানে এখন কেউ নেই।</div>`;
  return `<div class="adm-card" style="padding:6px 14px">
  <table class="adm-table"><tr><th>নাম</th><th>গ্রুপ</th><th>মোবাইল</th>
    <th>জেলা/উপজেলা</th><th>অবস্থা</th><th>কাজ</th></tr>
  ${users.map(u => { const r=u.row; return `<tr>
    <td><b>${esc(r.name)}</b>${flagsPill(r)}<br><span class="meta">
      ${u.type==="donors"?"রক্তদাতা":"গ্রহীতা"} · ${r.gender==="female"?"Female":"Male"} ·
      নিবন্ধন ${fmtDate(r.created_at)}</span></td>
    <td><span class="group">${esc(r.blood_group)}</span></td>
    <td>${mobileCell(u.type,r)}</td>
    <td>${esc(DISTRICT_BN[r.district]||r.district)}<br><span class="meta">${esc(r.upazila)}</span></td>
    <td>${statusPill(r)}${hasApplied(r)
      ? `<br><span class="meta">Verified আবেদন করেছেন${
        r.verification_applied_at ? " · " + fmtDate(r.verification_applied_at) : ""}</span>` : ""}</td>
    <td><div class="adm-actions">${actions(u)}
      <button class="btn sm ghost" data-act="detail" data-type="${u.type}"
        data-id="${r.id}">বিস্তারিত / Edit</button></div></td></tr>`;}).join("")}
  </table></div>`;
}
function renderNewReg(el) {
  const users = allUsers().filter(u => !isDemo(u.row) && !isDeleted(u.row) &&
    u.row.status === "pending");
  el.innerHTML = `<div class="adm-hero"><h3>🆕 নতুন রেজিস্ট্রেশন</h3>
    <p>“ওয়েবসাইটে যোগ করুন” দিলে প্রোফাইল ওয়েবসাইটে দেখা যাবে —
    <b>Verified হবে না</b>। Verified ব্যাজ পরে আলাদা করে দিতে হবে।</p></div>` +
    queueTable(users, u => `
      <button class="btn sm green" data-act="approve" data-type="${u.type}"
        data-id="${u.row.id}">ওয়েবসাইটে যোগ করুন</button>
      <button class="btn sm danger" data-act="reject-reg" data-type="${u.type}"
        data-id="${u.row.id}">বাতিল করুন</button>`) +
    `<div id="detailRoot">${selected && selected.type!=="requests"
      ? userDetail(selected.type, findRow(selected.type, selected.id)) : ""}</div>`;
}
function renderVerifyApps(el) {
  const users = allUsers().filter(u => !isDemo(u.row) && !isDeleted(u.row) &&
    u.row.status === "approved" && hasApplied(u.row));
  const waiting = allUsers().filter(u => !isDemo(u.row) && !isDeleted(u.row) &&
    u.row.status === "approved" && !hasApplied(u.row));
  el.innerHTML = `<div class="adm-hero"><h3>🛡️ Verified আবেদন</h3>
    <p>এঁরা নিজে Verified হওয়ার আবেদন করেছেন। যাচাই ঠিক থাকলে
    “Verified করুন” — তখনই টিক ও ব্যাজ আসবে।</p></div>` +
    queueTable(users, u => `
      <button class="btn sm green" data-act="verify" data-type="${u.type}"
        data-id="${u.row.id}">Verified করুন</button>
      <button class="btn sm danger" data-act="reject-app" data-type="${u.type}"
        data-id="${u.row.id}">আবেদন বাতিল</button>`) +
    (waiting.length ? `<div class="adm-card"><h3>যোগ করা আছে, আবেদন করেননি (${waiting.length} জন)</h3>
      <p class="meta">চাইলে আবেদন ছাড়াও এখান থেকে Verified করতে পারবেন।</p></div>` +
      queueTable(waiting, u => `
        <button class="btn sm green" data-act="verify" data-type="${u.type}"
          data-id="${u.row.id}">Verified করুন</button>`) : "") +
    `<div id="detailRoot">${selected && selected.type!=="requests"
      ? userDetail(selected.type, findRow(selected.type, selected.id)) : ""}</div>`;
}

/* ---------- Users: search / filter / detail ---------- */
function filteredUsers() {
  const q = uf.q.trim().toLowerCase();
  return allUsers().filter(u => {
    const r = u.row;
    if (uf.type !== "all" && u.type !== uf.type) return false;
    if (uf.scope === "real" && (isDemo(r) || isDeleted(r))) return false;
    if (uf.scope === "demo" && !isDemo(r)) return false;
    if (uf.scope === "deleted" && !isDeleted(r)) return false;
    if (uf.scope === "restricted" && !isRestricted(r)) return false;
    if (uf.group && r.blood_group !== uf.group) return false;
    if (uf.district && r.district !== uf.district) return false;
    if (uf.upazila && r.upazila !== uf.upazila) return false;
    if (q && !(String(r.name||"").toLowerCase().includes(q) ||
               String(r.mobile||"").includes(q))) return false;
    return true;
  });
}
function renderUsers(el) {
  const upazilas = [...new Set(allUsers().map(u => u.row.upazila).filter(Boolean))].sort();
  const users = filteredUsers();
  el.innerHTML = `
  ${seg("seg-utype",[["all","সবাই"],["donors","রক্তদাতা"],["receivers","গ্রহীতা"]],uf.type)}
  ${seg("seg-uscope",[["real","প্রকৃত"],["demo","Demo"],["restricted","সীমাবদ্ধ"],
    ["deleted","মুছে রাখা"],["all","সব"]],uf.scope)}
  <div class="adm-filters">
    <div class="wide"><label for="uq">নাম বা মোবাইল দিয়ে খুঁজুন</label>
      <input id="uq" data-filter="q" value="${esc(uf.q)}" placeholder="নাম / 01…"></div>
    <div><label for="ug">রক্তের গ্রুপ</label><select id="ug" data-filter="group">
      <option value="">সব গ্রুপ</option>
      ${GROUPS.map(g=>`<option ${uf.group===g?"selected":""}>${g}</option>`).join("")}</select></div>
    <div><label for="ud">জেলা</label><select id="ud" data-filter="district">
      <option value="">সব জেলা</option>
      ${DISTRICTS.map(d=>`<option value="${d}" ${uf.district===d?"selected":""}>
        ${DISTRICT_BN[d]}</option>`).join("")}</select></div>
    <div><label for="uu">উপজেলা</label><select id="uu" data-filter="upazila">
      <option value="">সব উপজেলা</option>
      ${upazilas.map(u=>`<option ${uf.upazila===u?"selected":""}>${esc(u)}</option>`).join("")}
      </select></div>
  </div>
  <p><button class="btn sm ghost" data-act="csv">CSV ডাউনলোড (Female-এর নম্বর লুকানো থাকবে)</button>
     <span class="meta">দেখানো হচ্ছে ${users.length} জন</span></p>
  <div class="adm-card" style="padding:6px 14px">
  ${users.length ? `<table class="adm-table"><tr><th>নাম</th><th>গ্রুপ</th><th>মোবাইল</th>
    <th>জেলা/উপজেলা</th><th>অবস্থা</th><th>কাজ</th></tr>
    ${users.map(u => { const r=u.row; return `<tr>
      <td><b>${esc(r.name)}</b>${flagsPill(r)}<br><span class="meta">
        ${u.type==="donors"?"রক্তদাতা":"গ্রহীতা"} · ${r.gender==="female"?"Female":"Male"}${
        u.type==="donors" ? " · মোট দান " + (r.total_donations||0) + " বার" : ""}</span></td>
      <td><span class="group">${esc(r.blood_group)}</span></td>
      <td>${mobileCell(u.type,r)}</td>
      <td>${esc(DISTRICT_BN[r.district]||r.district)}<br><span class="meta">
        ${esc(r.upazila)}${r.area?" · "+esc(r.area):""}</span></td>
      <td>${statusPill(r)}${u.type==="donors" && r.status==="verified"
        ? `<br><span class="meta">${esc(readyInfo(r).label)}</span>` : ""}</td>
      <td><div class="adm-actions">
        ${!isDeleted(r) && r.status==="pending"
          ? `<button class="btn sm green" data-act="approve" data-type="${u.type}"
               data-id="${r.id}">ওয়েবসাইটে যোগ করুন</button>`
          : !isDeleted(r) && r.status==="approved"
          ? `<button class="btn sm green" data-act="verify" data-type="${u.type}"
               data-id="${r.id}">Verified করুন</button>` : ""}
        <button class="btn sm ghost" data-act="detail" data-type="${u.type}"
          data-id="${r.id}">বিস্তারিত</button>
      </div></td></tr>`;}).join("")}</table>`
    : `<div class="adm-empty">এই খোঁজে কেউ নেই।</div>`}
  </div>
  <div id="detailRoot">${selected && selected.type!=="requests"
    ? userDetail(selected.type, findRow(selected.type, selected.id)) : ""}</div>`;
}

function userDetail(type, r) {
  if (!r) return "";
  const isDonor = type === "donors";
  const tier = isDonor ? tierFor(r.total_donations, r.status==="verified") : null;
  const earned = isDonor ? earnedTiers(r.total_donations, r.status==="verified") : [];
  const myDups = findDuplicates(allUsers())
    .filter(w => w.a.row.id===r.id || w.b.row.id===r.id);
  const myDonations = data.donations.filter(d => d.donor_id===r.id && !d.deleted_at);
  const assigned = data.badgeAssign.filter(a => a.donor_id===r.id).map(a=>a.slug);
  const assignedSlugs = [...new Set(assigned.concat(r.special_badges||[]))]
    .filter(s => !TIER_SLUGS.includes(s));
  const defOf = slug => data.badgeDefs.find(d=>d.slug===slug);
  const availBadges = data.badgeDefs.filter(d=>d.active && !assignedSlugs.includes(d.slug));
  return `<div class="adm-detail" id="userDetail">
  <h3>${esc(r.name)} <span class="group">${esc(r.blood_group)}</span>${flagsPill(r)}</h3>
  <p class="meta">${isDonor?"রক্তদাতা":"গ্রহীতা"} · ${r.gender==="female"?"Female":"Male"} ·
    নিবন্ধন ${fmtDate(r.created_at)}
    <button class="btn sm ghost" data-act="close-detail" style="float:right">বন্ধ করুন</button></p>
  ${myDups.length ? `<div class="adm-warn"><b>সতর্কতা:</b> এই মানুষটি আরেকবার
    থাকতে পারেন — ${myDups.map(w=>esc(w.why)).join(", ")}।
    নিজে যাচাই করুন, আপনাআপনি মেলানো হবে না।</div>` : ""}
  <dl class="adm-kv">
    <dt>মোবাইল</dt><dd>${mobileCell(type,r)}</dd>
    <dt>ঠিকানা</dt><dd>${esc(DISTRICT_BN[r.district]||r.district)}, ${esc(r.upazila)}${
      r.area?", "+esc(r.area):""}${r.current_city
      ? `<br><span class="meta">বর্তমানে: ${esc(r.current_city)}${
        r.current_area?", "+esc(r.current_area):""}</span>`:""}</dd>
    <dt>অবস্থা</dt><dd>${statusPill(r)}${r.status_reason
      ? ` <span class="meta">কারণ: ${esc(r.status_reason)}</span>`:""}</dd>
    ${isDonor ? `<dt>রক্তদান</dt><dd>মোট ${r.total_donations||0} বার · শেষ ${
      fmtDate(r.last_donation_date)} · ${esc(readyInfo(r).label)}
      (বিরতি ${gapDays(r.gender)} দিন)</dd>
    <dt>সম্মাননা ব্যাজ</dt><dd>${tier ? esc(tier.label) : "এখনো হয়নি"}
      <span class="meta">— Verified হলে মোট দানের হিসাবে নিজে নিজে হয়।
      অ্যাডমিন হাতেও ব্যাজ দিতে/তুলতে পারবেন (নিচে ব্যাজ বিভাগে)।${
      earned.length>1 ? " পেয়েছেন: "+earned.map(t=>esc(t.label)).join(", ") : ""}</span></dd>`:""}
    ${r.warning_count ? `<dt>সতর্কবার্তা</dt><dd>${r.warning_count} বার${
      r.last_warning_reason?" · শেষ কারণ: "+esc(r.last_warning_reason):""}</dd>`:""}
    ${isRestricted(r) ? `<dt>সীমাবদ্ধতা</dt><dd>${
      r.restricted_until ? fmtDT(r.restricted_until)+" পর্যন্ত" : "স্থায়ী"} ·
      কারণ: ${esc(r.restriction_reason||"—")}</dd>`:""}
    ${isDeleted(r) ? `<dt>মুছে রাখা</dt><dd>${fmtDT(r.deleted_at)}${
      r.delete_reason?" · কারণ: "+esc(r.delete_reason):""}</dd>`:""}
  </dl>

  <div class="adm-card adm-editcard"><h3>✏️ তথ্য Edit করুন</h3>
  <form data-form="user-edit" data-type="${type}" data-id="${r.id}">
    <div class="adm-filters">
      <div><label>নাম</label><input name="name" required minlength="2" value="${esc(r.name||"")}"></div>
      <div><label>রক্তের গ্রুপ</label><select name="blood_group" required>
        ${GROUPS.map(g=>`<option ${r.blood_group===g?"selected":""}>${g}</option>`).join("")}</select></div>
      <div><label>Gender</label><select name="gender" required>
        <option value="male" ${r.gender==="male"?"selected":""}>Male</option>
        <option value="female" ${r.gender==="female"?"selected":""}>Female</option></select></div>
      <div><label>মোবাইল নম্বর</label><input name="mobile" required pattern="01[3-9][0-9]{8}"
        value="${esc(r.mobile||"")}"></div>
      ${isDonor?`<div><label>WhatsApp নম্বর</label><input name="whatsapp"
        pattern="01[3-9][0-9]{8}" value="${esc(r.whatsapp||"")}"></div>`:""}
      <div><label>জেলা</label><select name="district" required>
        ${DISTRICTS.map(d=>`<option value="${d}" ${r.district===d?"selected":""}>${DISTRICT_BN[d]}</option>`).join("")}</select></div>
      <div><label>উপজেলা</label><input name="upazila" required value="${esc(r.upazila||"")}"></div>
      <div><label>এলাকা</label><input name="area" value="${esc(r.area||"")}"></div>
      <div><label>বর্তমান শহর/জেলা</label><input name="current_city" value="${esc(r.current_city||"")}"></div>
      <div><label>বর্তমান এলাকা</label><input name="current_area" value="${esc(r.current_area||"")}"></div>
      <div><label>জন্ম তারিখ</label><input name="date_of_birth" type="date" value="${esc(r.date_of_birth||"")}"></div>
      ${isDonor?`
      <div><label>বয়স</label><input name="age" type="number" min="18" max="60" value="${r.age??""}"></div>
      <div><label>ওজন (কেজি)</label><input name="weight_kg" type="number" min="40" max="200" value="${r.weight_kg??""}"></div>
      <div><label>শেষ রক্তদানের তারিখ</label><input name="last_donation_date" type="date" value="${esc(r.last_donation_date||"")}"></div>
      <div><label>মোট রক্তদান (সিস্টেম)</label><input name="total_donations" type="number" min="0" max="500" value="${r.total_donations||0}"></div>
      <div><label>আগে কতবার দিয়েছেন (নিজের দেওয়া)</label><input name="prev_count" type="number" min="0" max="200" value="${prevCountOf(r)}"></div>
      <div><label>প্লাটিলেট দিতে আগ্রহী</label><select name="platelet_willing">
        <option value="true" ${r.platelet_willing?"selected":""}>হ্যাঁ</option>
        <option value="false" ${!r.platelet_willing?"selected":""}>না</option></select></div>
      <div><label>এখন রক্ত দিতে পারবেন</label><select name="available">
        <option value="true" ${r.available?"selected":""}>হ্যাঁ</option>
        <option value="false" ${!r.available?"selected":""}>না (বিরতি)</option></select></div>`:""}
      <div><label>নম্বর লুকানো</label><select name="hide_number">
        <option value="true" ${r.hide_number?"selected":""}>হ্যাঁ, লুকানো</option>
        <option value="false" ${!r.hide_number?"selected":""}>না, জরুরিতে দেখাবে</option></select></div>
      <div><label>অবস্থা</label><select name="status" required>
        <option value="pending" ${r.status==="pending"?"selected":""}>নতুন — যোগ করা বাকি</option>
        <option value="approved" ${r.status==="approved"?"selected":""}>ওয়েবসাইটে আছে · যাচাই হয়নি</option>
        <option value="verified" ${r.status==="verified"?"selected":""}>Verified যাচাইকৃত</option>
        <option value="paused" ${r.status==="paused"?"selected":""}>বিরতি</option>
        <option value="rejected" ${r.status==="rejected"?"selected":""}>বাতিল</option></select></div>
      ${isDonor?`<div class="wide"><label>ছবির লিংক (Photo URL)</label>
        <input name="photo_url" value="${esc(String(r.photo_url||"").startsWith("data:")?"":(r.photo_url||""))}"
          placeholder="https://… (খালি রাখলে আগের ছবি থাকবে)"></div>`:""}
      <div class="wide"><label>নোট</label><textarea name="note" rows="2" maxlength="120" placeholder="নিজের নোট লিখুন">${esc(splitNote(r.note).editable)}</textarea></div>
    </div>
    <button class="btn">সব তথ্য সেভ করুন</button>
    <span class="hint">মোবাইল বদলালে লগইন নম্বর বদলাবে না — সাবধানে বদলান।
      Verified অবস্থা এখান থেকেও দেওয়া/তোলা যায়, হিসাব লেখা থাকবে।</span>
  </form></div>

  <div class="adm-grid">
    <div class="adm-box"><h4>যোগ করা / Verified</h4>
      ${r.status==="pending" ? `<p class="hint">যোগ করলে ওয়েবসাইটে দেখা যাবে,
          Verified হবে না।</p>
        <button class="btn green" data-act="approve"
          data-type="${type}" data-id="${r.id}">ওয়েবসাইটে যোগ করুন</button>
        <p><button class="btn danger" data-act="reject-reg"
          data-type="${type}" data-id="${r.id}">রেজিস্ট্রেশন বাতিল করুন</button></p>`
        : r.status==="approved" ? `<p class="hint">${hasApplied(r)
            ? "Verified হওয়ার আবেদন করেছেন।" : "এখনো Verified আবেদন করেননি।"}</p>
        <button class="btn green" data-act="verify"
          data-type="${type}" data-id="${r.id}">Verified করুন</button>
        ${hasApplied(r) ? `<p><button class="btn danger" data-act="reject-app"
          data-type="${type}" data-id="${r.id}">আবেদন বাতিল করুন</button></p>` : ""}`
        : r.status==="rejected" ? `<button class="btn green" data-act="approve"
          data-type="${type}" data-id="${r.id}">আবার ওয়েবসাইটে যোগ করুন</button>`
        : r.status!=="verified" ? `<button class="btn green" data-act="approve"
          data-type="${type}" data-id="${r.id}">ওয়েবসাইটে যোগ করুন</button>`
        : isSuper() && feat.policies ? `
        <form data-form="unverify" data-type="${type}" data-id="${r.id}">
          <p><label>Verified তুলে নেওয়ার কারণ</label>
          <input name="reason" required minlength="3" placeholder="কারণ লিখুন"></p>
          <button class="btn danger">Verified তুলে নিন</button>
          <p class="hint">শুধু Super Admin পারবেন, কারণসহ হিসাবে লেখা থাকবে।</p>
        </form>`
        : `<p class="hint">Verified তুলে নেওয়া শুধু Super Admin পারবেন${
            feat.policies?"":" (আগে Database Setup লাগবে)"}।</p>`}
      ${isDonor ? `<p><button class="btn ghost" data-act="toggle-avail"
        data-id="${r.id}">${r.available?"বিরতি দিন":"আবার চালু করুন"}</button></p>`:""}
    </div>

    <div class="adm-box"><h4>নম্বর দেখা (Female)</h4>
      ${r.gender!=="female" ? `<p class="hint">Male-এর নম্বর তালিকাতেই দেখা যায়।</p>`
        : revealed.get(type+":"+r.id) ? `<p class="hint">নম্বর দেখানো হয়েছে,
            কাজের হিসাবে লেখা আছে। পেজ বদলালে আবার লুকিয়ে যাবে।</p>`
        : `<form data-form="reveal" data-type="${type}" data-id="${r.id}">
            <p><label>কেন নম্বর দেখবেন?</label>
            <input name="reason" required minlength="3" placeholder="যেমন: জরুরি রক্তের জন্য যোগাযোগ"></p>
            <button class="btn">নম্বর দেখুন</button>
            <p class="hint">${feat.policies
              ? "কে, কখন, কেন দেখলেন — কাজের হিসাবে লেখা থাকবে।"
              : "Setup হয়নি বলে এই দেখা হিসাবে লেখা যাবে না।"}</p>
          </form>`}
    </div>

    <div class="adm-box"><h4>সীমাবদ্ধ করা / তুলে নেওয়া</h4>
      ${!feat.policies ? setupNote("সীমাবদ্ধ করা")
        : isRestricted(r) ? `<p>এখন সীমাবদ্ধ আছেন
            (${r.restricted_until?fmtDT(r.restricted_until)+" পর্যন্ত":"স্থায়ী"})।</p>
          <button class="btn green" data-act="unrestrict" data-type="${type}"
            data-id="${r.id}">সীমাবদ্ধতা তুলে নিন (Unban)</button>`
        : `<form data-form="restrict" data-type="${type}" data-id="${r.id}">
            <p><label>মেয়াদ বেছে নিন</label><select name="kind" required>
              <option value="">বেছে নিন</option>
              <option value="temporary">সাময়িক (তারিখ পর্যন্ত)</option>
              <option value="permanent">স্থায়ী</option></select></p>
            <p><label>সাময়িক হলে শেষ তারিখ</label>
              <input name="until" type="datetime-local"></p>
            <p><label>কারণ</label><input name="reason" required minlength="3"
              placeholder="কারণ লিখুন"></p>
            <button class="btn danger">সীমাবদ্ধ করুন</button>
            <p class="hint">সীমাবদ্ধ থাকলে ওয়েবসাইটে দেখা যাবে না, নতুন
              অনুরোধও দিতে পারবেন না।</p></form>`}
    </div>

    <div class="adm-box"><h4>সতর্কবার্তা</h4>
      ${!feat.policies ? setupNote("সতর্কবার্তা লেখা")
        : `<form data-form="warn" data-type="${type}" data-id="${r.id}">
            <p><label>সতর্ক করার কারণ</label>
            <input name="reason" required minlength="3" placeholder="কারণ লিখুন"></p>
            <button class="btn ghost">সতর্কবার্তা লিখে রাখুন</button>
            <p class="hint">এখন পর্যন্ত ${r.warning_count||0} বার। বার্তা পাঠানোর
              ব্যবস্থা নেই — নিজে ফোন/মেসেজে জানিয়ে দিন।</p></form>`}
    </div>

    <div class="adm-box"><h4>মুছে রাখা / ফেরত আনা</h4>
      ${!feat.policies ? setupNote("মুছে রাখা")
        : isDeleted(r) ? `<button class="btn green" data-act="restore"
            data-type="${type}" data-id="${r.id}">ফেরত আনুন</button>
          <p class="hint">তথ্য মুছে ফেলা হয়নি, শুধু লুকিয়ে রাখা ছিল।</p>`
        : `<form data-form="soft-delete" data-type="${type}" data-id="${r.id}">
            <p><label>কারণ</label><input name="reason" required minlength="3"
              placeholder="কারণ লিখুন"></p>
            <button class="btn danger">মুছে রাখুন</button>
            <p class="hint">একেবারে মুছে ফেলা হয় না — পরে ফেরত আনা যাবে।</p>
          </form>`}
    </div>

    ${isDonor ? `<div class="adm-box"><h4>🏆 ব্যাজ দিন / তুলে নিন</h4>
      <p class="hint"><b>ধাপের ব্যাজ (হাতে দেওয়া):</b> Verified না হলেও
        অ্যাডমিন দিলে কার্ডে দেখাবে।</p>
      <p>${TIERS.map(x => {
          const has = (r.special_badges||[]).includes(x.slug);
          const auto = r.status==="verified" && (r.total_donations||0) >= x.min;
          return `<span class="adm-pill ${has||auto?"green":"gray"}">${esc(x.label)}${
            auto?" · নিজে পেয়েছেন":has?" · হাতে দেওয়া":""}</span>
            ${has ? `<button class="btn sm ghost" data-act="tier-badge-remove"
                data-id="${r.id}" data-slug="${x.slug}">তুলে নিন</button>`
              : auto ? "" : `<button class="btn sm ghost" data-act="tier-badge-give"
                data-id="${r.id}" data-slug="${x.slug}">দিন</button>`}`;
        }).join("<br>")}</p>
      <p class="hint"><b>বিশেষ ব্যাজ:</b></p>
      <p>${assignedSlugs.length ? assignedSlugs.map(slug => {
          const d = defOf(slug);
          return `<span class="adm-pill blue">${esc(d?d.label:slug)}</span>
            <button class="btn sm ghost" data-act="badge-remove" data-id="${r.id}"
              data-slug="${esc(slug)}">তুলে নিন</button>`;}).join(" ")
        : `<span class="meta">কোনো বিশেষ ব্যাজ নেই।</span>`}</p>
      <form data-form="badge-assign" data-id="${r.id}">
        <p><label>ব্যাজ বেছে নিন</label><select name="slug" required>
          <option value="">বেছে নিন</option>
          ${availBadges.map(d=>`<option value="${esc(d.slug)}">${esc(d.label)}</option>`).join("")}
          </select></p>
        <p><label>কারণ / নোট (ইচ্ছা হলে)</label><input name="note"></p>
        <button class="btn" ${availBadges.length?"":"disabled"}>ব্যাজ দিন</button>
      </form>
      <p class="hint">নতুন বিশেষ ব্যাজ বানানো/বদলানো "ব্যাজ" বিভাগে।</p>
    </div>`:""}
  </div>

  ${isDonor ? `<div class="adm-card"><h3>রক্তদানের ইতিহাস</h3>
    ${!feat.donations ? setupNote("দানের ইতিহাস") + `
      <p><button class="btn" data-act="donate-quick" data-id="${r.id}">
        আজকের দান লিখুন (মোটে যোগ হবে)</button></p>`
    : `${myDonations.length ? `<table class="adm-table"><tr><th>তারিখ</th>
        <th>হাসপাতাল / জায়গা</th><th>নোট</th><th>মোটে ধরা</th><th>বদলান</th></tr>
        ${myDonations.map(d => `<tr><td>${fmtDate(d.donated_on)}</td>
          <td>${esc(d.hospital||"—")}</td><td>${esc(d.note||"—")}</td>
          <td>${d.count_in_total?"হ্যাঁ":"না (শুধু ইতিহাস)"}</td>
          <td><form data-form="donation-edit" data-id="${d.id}" class="adm-actions">
            <input name="donated_on" type="date" value="${esc(d.donated_on)}" required
              style="width:150px">
            <input name="hospital" value="${esc(d.hospital||"")}" placeholder="হাসপাতাল"
              style="width:150px">
            <input name="note" value="${esc(d.note||"")}" placeholder="নোট" style="width:130px">
            <select name="count_in_total" style="width:170px">
              <option value="true" ${d.count_in_total?"selected":""}>মোটে ধরা হবে</option>
              <option value="false" ${!d.count_in_total?"selected":""}>শুধু ইতিহাস</option>
            </select>
            <button class="btn sm ghost">সেভ করুন</button></form></td></tr>`).join("")}
        </table>` : `<p class="meta">ইতিহাসে এখনো কোনো দান লেখা নেই।</p>`}
      <form data-form="donation-add" data-id="${r.id}">
        <div class="adm-filters">
          <div><label>দানের তারিখ</label><input name="donated_on" type="date" required></div>
          <div><label>হাসপাতাল / জায়গা</label><input name="hospital"></div>
          <div><label>কীভাবে ধরব?</label><select name="count_in_total" required>
            <option value="">বেছে নিন</option>
            <option value="true">নতুন দান — মোটে যোগ হবে</option>
            <option value="false">আগের দান — শুধু ইতিহাসে লিখুন</option></select></div>
          <div><label>নোট</label><input name="note"></div>
        </div>
        <button class="btn">দান লিখুন</button>
        <span class="hint">বিরতির সময়ের (${gapDays(r.gender)} দিন) ভেতরে তারিখ
          দিলে সতর্ক করা হবে।</span>
      </form>`}
  </div>`:""}
  </div>`;
}

/* ---------- Emergency requests: instant publish, admin manages ---------- */
function renderRequests(el) {
  const rows = data.requests.filter(r =>
    rf.scope==="all" ? true :
    rf.scope==="demo" ? isDemo(r) :
    rf.scope==="deleted" ? isDeleted(r) :
    !isDemo(r) && !isDeleted(r));
  el.innerHTML = `
  <p class="meta">জরুরি অনুরোধ দিলেই ওয়েবসাইটে দেখা যায় (আগে যাচাই লাগে না)।
    ভুল বা ভুয়া হলে এখান থেকে লুকিয়ে রাখুন। ৪৮ ঘণ্টা পর মেয়াদ শেষ হয়ে যায়।</p>
  ${seg("seg-rscope",[["real","প্রকৃত"],["demo","Demo"],["deleted","মুছে রাখা"],
    ["all","সব"]],rf.scope)}
  <div class="adm-card" style="padding:6px 14px">
  ${rows.length ? `<table class="adm-table"><tr><th>গ্রুপ/ব্যাগ</th><th>হাসপাতাল</th>
    <th>যোগাযোগ</th><th>সময়</th><th>অবস্থা</th><th>কাজ</th></tr>
    ${rows.map(r => { const expired = new Date(r.expires_at) <= new Date();
      return `<tr><td><span class="group">${esc(r.blood_group)}</span> ${r.bags} ব্যাগ${
        flagsPill(r)}</td>
      <td>${esc(r.hospital)}<br><span class="meta">${
        esc(DISTRICT_BN[r.district]||r.district)}${r.upazila?" · "+esc(r.upazila):""}${
        r.reason?"<br>"+esc(r.reason):""}</span></td>
      <td>${esc(r.contact_name)}<br><a class="adm-mono"
        href="tel:${esc(r.contact_mobile)}">${esc(r.contact_mobile)}</a></td>
      <td>লাগবে ${fmtDT(r.needed_at)}<br><span class="meta">মেয়াদ ${
        fmtDT(r.expires_at)}${expired?" (শেষ)":""}</span></td>
      <td>${statusPill(r)}${r.hidden_reason
        ? `<br><span class="meta">লুকানোর কারণ: ${esc(r.hidden_reason)}</span>`:""}</td>
      <td>${isDeleted(r)
        ? `<button class="btn sm green" data-act="restore" data-type="requests"
             data-id="${r.id}">ফেরত আনুন</button>`
        : `<form data-form="request-manage" data-id="${r.id}">
            <div class="adm-actions">
            <select name="action" required style="width:190px">
              <option value="">কাজ বেছে নিন</option>
              <option value="donor_found">দাতা পাওয়া গেছে</option>
              <option value="completed">শেষ হয়েছে</option>
              <option value="hidden">লুকিয়ে রাখুন</option>
              <option value="active">আবার চালু করুন (৪৮ ঘণ্টা)</option>
              ${feat.policies?`<option value="soft_delete">মুছে রাখুন</option>`:""}
            </select>
            <input name="reason" placeholder="লুকানো/মুছলে কারণ" style="width:170px">
            <button class="btn sm">করুন</button></div></form>`}
      </td></tr>`;}).join("")}</table>`
    : `<div class="adm-empty">কোনো অনুরোধ নেই।</div>`}
  </div>`;
}

function renderGuests(el) {
  const rows = data.guests;
  el.innerHTML = `<div class="adm-card" style="padding:6px 14px">
  ${rows.length ? `<table class="adm-table"><tr><th>নাম</th><th>গ্রুপ</th>
    <th>মোবাইল</th><th>সময়</th><th>কাজ</th></tr>
    ${rows.map(g => `<tr><td>${esc(g.name)}${flagsPill(g)}</td>
      <td><span class="group">${esc(g.blood_group)}</span></td>
      <td><a class="adm-mono" href="tel:${esc(g.mobile)}">${esc(g.mobile)}</a></td>
      <td>${fmtDT(g.created_at)}</td>
      <td>${!feat.policies ? `<span class="meta">Setup-এর পর</span>`
        : isDeleted(g)
        ? `<button class="btn sm green" data-act="restore" data-type="guests"
             data-id="${g.id}">ফেরত আনুন</button>`
        : `<form data-form="soft-delete" data-type="guest_responses" data-id="${g.id}"
             class="adm-actions"><input name="reason" required minlength="3"
             placeholder="কারণ" style="width:130px">
             <button class="btn sm danger">মুছে রাখুন</button></form>`}</td>
      </tr>`).join("")}</table>`
    : `<div class="adm-empty">কেউ এখনো জানাননি।</div>`}
  </div>`;
}

/* ---------- Reports queue ---------- */
function reportTarget(rep) {
  const table = {donor:"donors", receiver:"receivers", request:"requests"}[rep.target_type];
  const r = findRow(table, rep.target_id);
  if (!r) return {table, row:null, label:"(তথ্য পাওয়া যায়নি)"};
  const label = rep.target_type === "request"
    ? r.blood_group + " · " + r.hospital
    : r.name + " (" + r.blood_group + ")";
  return {table, row:r, label};
}
function renderReports(el) {
  if (!feat.reports) { el.innerHTML = `<div class="adm-card"><h3>রিপোর্ট</h3>
    ${setupNote("রিপোর্টের তালিকা")}
    <p class="meta">Setup হলে ভুল তথ্য / ভুয়া / প্রতারণার রিপোর্ট এখানে আসবে।
    তখন খারিজ, সতর্কবার্তা বা সীমাবদ্ধ — যেটা ঠিক সেটা করতে পারবেন।</p></div>`; return; }
  const rows = data.reports.filter(r => !isDemo(r) &&
    (repF.scope==="all" ? true : r.status==="open" || r.status==="under_review"));
  const catBn = {wrong_info:"ভুল তথ্য",fake:"ভুয়া",fraud:"প্রতারণা",
    harassment:"হয়রানি",unreachable:"যোগাযোগ করা যায় না",other:"অন্য"};
  el.innerHTML = `
  ${seg("seg-repscope",[["open","খোলা রিপোর্ট"],["all","সব রিপোর্ট"]],repF.scope)}
  ${rows.length ? rows.map(rep => { const t = reportTarget(rep);
    const open = rep.status==="open" || rep.status==="under_review";
    return `<div class="adm-card">
    <h3>${esc(catBn[rep.category]||rep.category)} — ${esc(t.label)} ${statusPill(rep)}</h3>
    <p class="meta">${fmtDT(rep.created_at)}${rep.reporter_name
      ? " · জানিয়েছেন " + esc(rep.reporter_name) : ""}${
      rep.details ? "<br>" + esc(rep.details) : ""}${
      rep.action_taken ? "<br>কাজ: " + esc(rep.action_taken) +
        (rep.review_note ? " · " + esc(rep.review_note) : "") : ""}</p>
    ${t.row && rep.target_type!=="request"
      ? `<p><button class="btn sm ghost" data-act="detail" data-type="${t.table}"
           data-id="${t.row.id}">ব্যবহারকারীর বিস্তারিত দেখুন</button></p>` : ""}
    ${open ? `<form data-form="report-act" data-id="${rep.id}">
      <div class="adm-filters">
        <div><label>কী করবেন বেছে নিন</label><select name="action" required>
          <option value="">বেছে নিন</option>
          <option value="dismissed">খারিজ করুন (ভুল রিপোর্ট)</option>
          ${rep.target_type!=="request"
            ? `<option value="warned">সতর্কবার্তা দিন</option>
               <option value="restricted">সীমাবদ্ধ করুন</option>`
            : `<option value="hidden">অনুরোধ লুকিয়ে রাখুন</option>`}
        </select></div>
        <div><label>সীমাবদ্ধ করলে মেয়াদ</label><select name="kind">
          <option value="">বেছে নিন</option>
          <option value="temporary">সাময়িক (তারিখ পর্যন্ত)</option>
          <option value="permanent">স্থায়ী</option></select></div>
        <div><label>সাময়িক হলে শেষ তারিখ</label>
          <input name="until" type="datetime-local"></div>
        <div class="wide"><label>কারণ / নোট</label>
          <input name="reason" required minlength="3" placeholder="কারণ লিখুন"></div>
      </div>
      <button class="btn">সিদ্ধান্ত সেভ করুন</button></form>`
    : `<p class="meta">এই রিপোর্টের সিদ্ধান্ত হয়ে গেছে।</p>`}
    </div>`;}).join("")
  : `<div class="adm-empty">খোলা রিপোর্ট নেই, আলহামদুলিল্লাহ।</div>`}`;
}

/* ---------- Special badges: create / edit (assign in user detail) ---------- */
function renderBadges(el) {
  el.innerHTML = `
  <div class="adm-card"><h3>বিশেষ ব্যাজ</h3>
    <p class="meta">সব ব্যাজ অ্যাডমিন হাতে দিতে/তুলতে পারবেন — ব্যবহারকারীর
    বিস্তারিত খুলে “ব্যাজ দিন / তুলে নিন” থেকে। ধাপের ব্যাজ (First Drop থেকে
    Ultimate Lifesaver) Verified দাতার মোট দানেও নিজে নিজে হয়; হাতে দিলে
    Verified না হলেও কার্ডে দেখাবে।</p>
    ${!feat.badges ? setupNote("নতুন ব্যাজ বানানো/বদলানো") +
      `<p class="meta">ততক্ষণ আগের ৪টি ব্যাজ ব্যবহারকারীর বিস্তারিত থেকে
       দেওয়া/তুলে নেওয়া যাবে।</p>` : `
    <form data-form="badge-create">
      <div class="adm-filters">
        <div><label>ব্যাজের নাম</label><input name="label" required minlength="2"
          placeholder="যেমন: Eid Hero"></div>
        <div><label>ছবি বেছে নিন</label><select name="img" required>
          <option value="">বেছে নিন</option>
          ${BADGE_IMGS.map(i=>`<option>${i}</option>`).join("")}</select></div>
        <div class="wide"><label>বিবরণ (ইচ্ছা হলে)</label><input name="description"></div>
      </div>
      <button class="btn">নতুন ব্যাজ বানান</button>
      <span class="hint">নতুন নামের ব্যাজ ওয়েবসাইটে দেখাতে সাইটের ব্যাজ তালিকাতেও
        যোগ করতে হবে; ততক্ষণ অ্যাডমিনে সেভ থাকবে।</span>
    </form>`}
  </div>
  ${data.badgeDefs.map(d => {
    const count = data.badgeAssign.filter(a=>a.slug===d.slug).length ||
      data.donors.filter(x=>(x.special_badges||[]).includes(d.slug)).length;
    return `<div class="adm-card">
    <h3>${esc(d.label)} ${d.active
      ? `<span class="adm-pill green">চালু</span>`
      : `<span class="adm-pill gray">বন্ধ</span>`}</h3>
    <p class="meta">ছবি: ${esc(d.img)} · পেয়েছেন ${count} জন${
      d.description ? " · " + esc(d.description) : ""}</p>
    ${feat.badges ? `<form data-form="badge-edit" data-slug="${esc(d.slug)}">
      <div class="adm-filters">
        <div><label>নাম</label><input name="label" required value="${esc(d.label)}"></div>
        <div><label>ছবি</label><select name="img" required>
          ${BADGE_IMGS.map(i=>`<option ${d.img===i?"selected":""}>${i}</option>`).join("")}
          </select></div>
        <div><label>অবস্থা</label><select name="active" required>
          <option value="true" ${d.active?"selected":""}>চালু</option>
          <option value="false" ${!d.active?"selected":""}>বন্ধ (কারো কাছে দেখাবে না)</option>
          </select></div>
        <div><label>বিবরণ</label><input name="description"
          value="${esc(d.description||"")}"></div>
      </div>
      <button class="btn sm ghost">বদল সেভ করুন</button></form>` : ""}
    </div>`;}).join("")}`;
}

/* ---------- Admin roles: super admin only ---------- */
function renderAdmins(el) {
  el.innerHTML = `
  <div class="adm-card"><h3>অ্যাডমিন তালিকা</h3>
    ${data.admins.length ? `<table class="adm-table"><tr><th>ইমেইল</th>
      <th>ভূমিকা</th><th>অবস্থা</th></tr>
      ${data.admins.map(a => `<tr><td>${esc(a.email||"—")}</td>
        <td>${a.role==="super_admin"
          ? `<span class="adm-pill red">Super Admin</span>`
          : `<span class="adm-pill blue">Admin</span>`}</td>
        <td>${a.active===false
          ? `<span class="adm-pill gray">বন্ধ</span>`
          : `<span class="adm-pill green">চালু</span>`}</td></tr>`).join("")}
      </table>` : `<p class="meta">তালিকা আনা যায়নি।</p>`}
    <p class="meta">Super Admin সব পারবেন। Admin যোগ করা, Verified, Edit, ব্যাজ, সীমাবদ্ধ, রিপোর্টসহ
      বাকি কাজ পারবেন — কিন্তু Verified তুলে নেওয়া ও ভূমিকা বদলানো পারবেন না।</p>
  </div>
  <div class="adm-card"><h3>ভূমিকা দেওয়া / বদলানো</h3>
    ${!feat.policies ? setupNote("ভূমিকা বদলানো")
      : !isSuper() ? `<p class="meta">ভূমিকা শুধু Super Admin বদলাতে পারবেন।</p>`
      : `<form data-form="admin-role">
        <div class="adm-filters">
          <div class="wide"><label>ইমেইল (আগে ওই ইমেইলে অ্যাকাউন্ট থাকতে হবে)</label>
            <input name="email" type="email" required placeholder="email@example.com"></div>
          <div><label>ভূমিকা বেছে নিন</label><select name="role" required>
            <option value="">বেছে নিন</option>
            <option value="admin">Admin</option>
            <option value="super_admin">Super Admin</option></select></div>
          <div><label>অবস্থা বেছে নিন</label><select name="active" required>
            <option value="">বেছে নিন</option>
            <option value="true">চালু</option>
            <option value="false">বন্ধ (অ্যাডমিন অধিকার থাকবে না)</option></select></div>
        </div>
        <button class="btn">সেভ করুন</button>
        <span class="hint">শেষ Super Admin-কে নামানো যাবে না।</span></form>`}
  </div>`;
}

/* ---------- Audit log ---------- */
function renderAudit(el) {
  if (!feat.audit) { el.innerHTML = `<div class="adm-card"><h3>কাজের হিসাব</h3>
    ${setupNote("কাজের হিসাব (Audit)")}
    <p class="meta">Setup হলে কে কখন যাচাই, সীমাবদ্ধ, নম্বর দেখা, ভূমিকা বদলসহ
    সব কাজ করেছেন তা এখানে থাকবে। হিসাব বদলানো বা মোছা যাবে না।</p></div>`; return; }
  const q = auditQ.trim().toLowerCase();
  const rows = data.audit.filter(a => !q ||
    [a.action,a.entity_type,a.actor_email,JSON.stringify(a.details||{})]
      .join(" ").toLowerCase().includes(q));
  el.innerHTML = `
  <div class="adm-filters"><div class="wide">
    <label for="aq">কাজের হিসাবে খুঁজুন</label>
    <input id="aq" data-filter="auditq" value="${esc(auditQ)}"
      placeholder="যেমন: restricted / mobile_revealed / ইমেইল"></div></div>
  <div class="adm-card" style="padding:6px 14px">
  ${rows.length ? `<table class="adm-table"><tr><th>সময়</th><th>কে</th>
    <th>কাজ</th><th>কার ওপর</th><th>বিস্তারিত</th></tr>
    ${rows.map(a => `<tr><td>${fmtDT(a.created_at)}</td>
      <td>${esc(a.actor_email||"—")}</td><td class="adm-mono">${esc(a.action)}</td>
      <td>${esc(a.entity_type)}</td>
      <td class="meta">${esc(JSON.stringify(a.details||{}))}</td></tr>`).join("")}
    </table>` : `<div class="adm-empty">কোনো হিসাব নেই।</div>`}
  </div>
  <p class="meta">সর্বশেষ ২০০টি কাজ দেখানো হচ্ছে।</p>`;
}

/* ---------- Notices & Demo ---------- */
function renderNotices(el) {
  const on = demoModeOn();
  const st = computeStats(data);
  el.innerHTML = `
  <div class="adm-card"><h3>Demo Mode: ${on ? "চালু" : "বন্ধ"}</h3>
    <p class="meta">চালু থাকলে প্রকৃত তথ্য না থাকা পর্যন্ত নমুনা (Demo) দাতা,
    অনুরোধ ও পরিসংখ্যান স্পষ্ট Demo লেবেলসহ দেখানো হয়। Demo তথ্য প্রকৃত
    তথ্যের সঙ্গে মেশানো হয় না, হিসাবে ধরা হয় না। Public Launch-এর সময় বন্ধ করুন।
    Database-এ Demo সারি: দাতা ${st.demoDonors}টি, অনুরোধ ${st.demoRequests}টি।</p>
    <button class="btn ${on?"ghost":""}" data-act="demo-mode" data-v="${on?"off":"on"}">
      ${on ? "Demo Mode বন্ধ করুন" : "Demo Mode চালু করুন"}</button>
  </div>
  <div class="adm-card"><h3>নতুন নোটিশ</h3>
    <form data-form="notice-create">
      <p><label>নোটিশের শিরোনাম</label><input name="title" required minlength="2"></p>
      <p><label>বিস্তারিত</label><textarea name="body" rows="3" required></textarea></p>
      <p><label>অবস্থা বেছে নিন</label><select name="active" required>
        <option value="">বেছে নিন</option>
        <option value="true">এখনই দেখান</option>
        <option value="false">লুকিয়ে রাখুন</option></select></p>
      <button class="btn">নোটিশ সেভ করুন</button></form>
  </div>
  ${data.notices.filter(n=>n.title!=="__AH_DEMO_MODE__").map(n => `
    <div class="notice"><b>${esc(n.title)}</b>${flagsPill(n)}
      ${n.active && !isDeleted(n) ? "" : ` <span class="adm-pill gray">বন্ধ</span>`}
      <br>${esc(n.body)}
      <div class="adm-actions" style="margin-top:8px">
        ${isDeleted(n)
          ? `<button class="btn sm green" data-act="restore" data-type="notices"
               data-id="${n.id}">ফেরত আনুন</button>`
          : `<button class="btn sm ghost" data-act="notice-toggle" data-id="${n.id}">
               ${n.active ? "বন্ধ করুন" : "চালু করুন"}</button>
             ${feat.policies ? `<form data-form="soft-delete" data-type="notices"
               data-id="${n.id}" class="adm-actions">
               <input name="reason" required minlength="3" placeholder="কারণ"
                 style="width:130px">
               <button class="btn sm danger">মুছে রাখুন</button></form>` : ""}`}
      </div></div>`).join("")}`;
}

/* ---------- Actions ---------- */
async function doApprove(type, id) {
  /* Website-e add, kintu Verified NA. */
  const body = {status:"approved"};
  if (feat.policies) body.status_reason = null;
  await patch(type, id, body);
  await auditLog("user_approved_listed", type, id, {verified:false});
  toast("ওয়েবসাইটে যোগ করা হয়েছে — Verified হয়নি");
}
async function doVerify(type, id) {
  const body = {status:"verified"};
  if (feat.policies) body.status_reason = null;
  try {
    await patch(type, id, {...body, verification_applied_at:null});
  } catch(e) {
    if (!/verification_applied_at|column|schema cache/i.test(String(e.message||e))) throw e;
    const r = findRow(type, id);
    if (r && /\[VERIFIED_APPLY/.test(String(r.note||"")))
      body.note = String(r.note).replace(/\s*\[VERIFIED_APPLY[^\]]*\]/g,"").trim() || null;
    await patch(type, id, body);
  }
  await auditLog("user_verified", type, id, {});
  toast("Verified করা হয়েছে — টিক ও ব্যাজ আসবে");
}
async function doRejectReg(type, id) {
  if (!confirm("রেজিস্ট্রেশন বাতিল করবেন? ওয়েবসাইটে দেখা যাবে না।")) return false;
  const body = {status:"rejected"};
  if (feat.policies) body.status_reason = "অ্যাডমিন বাতিল করেছেন";
  await patch(type, id, body);
  await auditLog("registration_rejected", type, id, {});
  toast("রেজিস্ট্রেশন বাতিল করা হয়েছে");
  return true;
}
async function doRejectApp(type, id) {
  if (!confirm("Verified আবেদন বাতিল করবেন? প্রোফাইল ওয়েবসাইটে থাকবে, Verified হবে না।")) return false;
  const r = findRow(type, id);
  try {
    await patch(type, id, {verification_applied_at:null,
      ...(feat.policies ? {status_reason:"Verified আবেদন বাতিল"} : {})});
  } catch(e) {
    if (!/verification_applied_at|column|schema cache/i.test(String(e.message||e))) throw e;
    const body = {note:String((r&&r.note)||"")
      .replace(/\s*\[VERIFIED_APPLY[^\]]*\]/g,"").trim() || null};
    if (feat.policies) body.status_reason = "Verified আবেদন বাতিল";
    await patch(type, id, body);
  }
  await auditLog("verification_application_rejected", type, id, {});
  toast("আবেদন বাতিল — পরে আবার আবেদন করতে পারবেন");
  return true;
}
async function doRestrict(type, id, kind, until, reason) {
  if (!kind) throw new Error("মেয়াদ বেছে নিন");
  if (!reason || reason.trim().length < 3) throw new Error("কারণ লিখুন");
  let untilIso = null;
  if (kind === "temporary") {
    if (!until) throw new Error("সাময়িক হলে শেষ তারিখ দিন");
    untilIso = new Date(until).toISOString();
    if (new Date(untilIso) <= new Date())
      throw new Error("শেষ তারিখ সামনে হতে হবে");
  } else if (!confirm("স্থায়ীভাবে সীমাবদ্ধ করবেন? পরে তুলে নেওয়া যাবে।")) return false;
  await patch(type, id, {restricted_at:new Date().toISOString(),
    restricted_until:untilIso, restriction_reason:reason.trim()});
  toast(kind === "permanent" ? "স্থায়ীভাবে সীমাবদ্ধ করা হয়েছে"
                             : "সাময়িকভাবে সীমাবদ্ধ করা হয়েছে");
  return true;
}
const TABLE_OF = {donors:"donors", receivers:"receivers", requests:"requests",
  guests:"guest_responses", guest_responses:"guest_responses", notices:"notices"};

document.addEventListener("click", async e => {
  const b = e.target.closest("[data-act]");
  if (!b) return;
  const act = b.dataset.act;
  try {
    if (act === "tab") { tab = b.dataset.tab; renderTabs(); render(); return; }
    if (act === "seg-utype") { uf.type = b.dataset.v; render(); return; }
    if (act === "seg-uscope") { uf.scope = b.dataset.v; render(); return; }
    if (act === "seg-rscope") { rf.scope = b.dataset.v; render(); return; }
    if (act === "seg-repscope") { repF.scope = b.dataset.v; render(); return; }
    if (act === "detail") {
      selected = {type:b.dataset.type, id:b.dataset.id};
      if (tab !== "users") { tab = "users"; renderTabs(); }
      render();
      const d = $("#userDetail");
      if (d) d.scrollIntoView({behavior:"smooth", block:"start"});
      return;
    }
    if (act === "close-detail") { selected = null; render(); return; }
    b.disabled = true;
    if (act === "approve") await doApprove(b.dataset.type, b.dataset.id);
    else if (act === "verify") await doVerify(b.dataset.type, b.dataset.id);
    else if (act === "reject-reg") {
      if (!await doRejectReg(b.dataset.type, b.dataset.id)) { b.disabled=false; return; } }
    else if (act === "reject-app") {
      if (!await doRejectApp(b.dataset.type, b.dataset.id)) { b.disabled=false; return; } }
    else if (act === "tier-badge-give" || act === "tier-badge-remove") {
      const r = findRow("donors", b.dataset.id), slug = b.dataset.slug;
      const cur = r.special_badges || [];
      const next = act === "tier-badge-give"
        ? [...new Set(cur.concat(slug))] : cur.filter(s => s !== slug);
      await patch("donors", r.id, {special_badges:next});
      await auditLog(act === "tier-badge-give" ? "tier_badge_granted"
        : "tier_badge_removed", "donors", r.id, {slug});
      toast(act === "tier-badge-give" ? "ব্যাজ দেওয়া হয়েছে" : "ব্যাজ তুলে নেওয়া হয়েছে");
    }
    else if (act === "toggle-avail") {
      const r = findRow("donors", b.dataset.id);
      await patch("donors", r.id, {available:!r.available});
      toast(r.available ? "বিরতি দেওয়া হয়েছে" : "আবার চালু করা হয়েছে");
    }
    else if (act === "unrestrict") {
      if (!confirm("সীমাবদ্ধতা তুলে নেবেন?")) { b.disabled=false; return; }
      await patch(b.dataset.type, b.dataset.id,
        {restricted_at:null, restricted_until:null, restriction_reason:null,
         restricted_by:null});
      toast("সীমাবদ্ধতা তুলে নেওয়া হয়েছে");
    }
    else if (act === "restore") {
      const table = TABLE_OF[b.dataset.type];
      await patch(table, b.dataset.id,
        {deleted_at:null, deleted_by:null, delete_reason:null});
      toast("ফেরত আনা হয়েছে");
    }
    else if (act === "donate-quick") {
      const r = findRow("donors", b.dataset.id);
      const info = readyInfo(r);
      if (!info.ready && !confirm("বিরতির সময় শেষ হয়নি (" + info.label +
          ")। তবু আজকের দান লিখবেন?")) { b.disabled=false; return; }
      await patch("donors", r.id, {
        last_donation_date:new Date().toISOString().slice(0,10),
        total_donations:(r.total_donations||0)+1});
      toast("দান লেখা হয়েছে");
    }
    else if (act === "badge-remove") {
      const donorId = b.dataset.id, slug = b.dataset.slug;
      if (!confirm("এই বিশেষ ব্যাজ তুলে নেবেন?")) { b.disabled=false; return; }
      if (feat.badges) {
        await api("donor_special_badges?donor_id=eq." + donorId +
          "&slug=eq." + encodeURIComponent(slug), {method:"DELETE"});
      }
      { const r = findRow("donors", donorId);
        if (r && (r.special_badges||[]).includes(slug))
          await patch("donors", donorId,
            {special_badges:(r.special_badges||[]).filter(s => s !== slug)}); }
      toast("ব্যাজ তুলে নেওয়া হয়েছে");
    }
    else if (act === "csv") {
      const users = filteredUsers();
      const blob = new Blob([buildCsv(users)], {type:"text/csv"});
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob); a.download = "users.csv"; a.click();
      URL.revokeObjectURL(a.href);
      await auditLog("users_exported_csv", "users", "",
        {rows:users.length, female_numbers:"masked"});
      toast("CSV নামানো হয়েছে (Female-এর নম্বর লুকানো)");
      b.disabled = false; return;
    }
    else if (act === "demo-mode") {
      const on = b.dataset.v === "on";
      const existing = data.notices.find(n => n.title === "__AH_DEMO_MODE__");
      if (existing) await patch("notices", existing.id, {body:on?"on":"off", active:true});
      else await api("notices", {method:"POST", body:JSON.stringify(
        {title:"__AH_DEMO_MODE__", body:on?"on":"off", active:true})});
      toast(on ? "Demo Mode চালু করা হয়েছে"
               : "Demo Mode বন্ধ — এখন শুধু প্রকৃত তথ্য দেখাবে");
    }
    else if (act === "notice-toggle") {
      const n = findRow("notices", b.dataset.id);
      await patch("notices", n.id, {active:!n.active});
      toast(n.active ? "নোটিশ বন্ধ করা হয়েছে" : "নোটিশ চালু করা হয়েছে");
    }
    else { b.disabled = false; return; }
    await refresh();
  } catch(err) { toast(friendlyErr(err)); b.disabled = false; }
});

document.addEventListener("input", e => {
  const f = e.target.closest("[data-filter]");
  if (!f) return;
  if (f.dataset.filter === "auditq") {
    auditQ = f.value;
    const pos = f.selectionStart; render();
    const n = $("#aq"); if (n) { n.focus(); n.setSelectionRange(pos,pos); }
    return;
  }
  uf[f.dataset.filter] = f.value;
  if (f.tagName === "SELECT") { render(); return; }
  const pos = f.selectionStart, id = f.id; render();
  const n = document.getElementById(id);
  if (n) { n.focus(); n.setSelectionRange(pos,pos); }
});

document.addEventListener("submit", async e => {
  const form = e.target.closest("[data-form]");
  if (!form) return;
  e.preventDefault();
  const kind = form.dataset.form, f = new FormData(form);
  const get = k => String(f.get(k) ?? "").trim();
  const btn = form.querySelector("button[type=submit],button:not([type])");
  if (btn) btn.disabled = true;
  try {
    if (kind === "user-edit") {
      const type = form.dataset.type, id = form.dataset.id;
      const r = findRow(type, id), isDonor = type === "donors";
      if (r.status === "verified" && get("status") !== "verified" &&
          !confirm("Verified তুলে নিচ্ছেন — টিক ও নিজে-পাওয়া ব্যাজ চলে যাবে। ঠিক আছে?")) return;
      let note = get("note") || null;
      const internalNote = splitNote(r.note).internal
        .split(" · ").filter(s=>s && !/^আগে রক্তদান:/.test(s)).join(" · ");
      if (internalNote) note = internalNote + (note ? " · " + note : "");
      if (isDonor) {
        const prev = Math.max(0, Math.min(200, parseInt(get("prev_count"),10)||0));
        let base = String(note||"")
          .replace(/আগে রক্তদান:\s*[0-9০-৯]+\s*বার(\s*\(নিজের দেওয়া, যাচাই হয়নি\))?/g,"")
          .replace(/\s*·\s*·/g," · ").replace(/^\s*·\s*|\s*·\s*$/g,"").trim();
        if (prev > 0) base = (base ? base + " · " : "") +
          "আগে রক্তদান: " + prev + " বার (নিজের দেওয়া, যাচাই হয়নি)";
        note = base.slice(0,200) || null;
      }
      const body = {name:get("name"), blood_group:get("blood_group"),
        gender:get("gender"), mobile:get("mobile"), district:get("district"),
        upazila:get("upazila"), area:get("area")||null,
        current_city:get("current_city")||null,
        current_area:get("current_area")||null,
        date_of_birth:get("date_of_birth")||null,
        hide_number:get("hide_number")==="true", status:get("status"), note};
      if (isDonor) Object.assign(body, {
        whatsapp:get("whatsapp")||null,
        age:get("age") ? parseInt(get("age"),10) : null,
        weight_kg:get("weight_kg") ? parseInt(get("weight_kg"),10) : null,
        last_donation_date:get("last_donation_date")||null,
        total_donations:Math.max(0, parseInt(get("total_donations"),10)||0),
        platelet_willing:get("platelet_willing")==="true",
        available:get("available")==="true"});
      if (isDonor && get("photo_url")) body.photo_url = get("photo_url");
      try { await patch(type, id, body); }
      catch(e) {
        if (!/current_city|current_area|date_of_birth|column|schema cache/i.test(String(e.message||e))) throw e;
        delete body.current_city; delete body.current_area; delete body.date_of_birth;
        await patch(type, id, body);
        toast("সেভ হয়েছে (বর্তমান ঠিকানা/জন্ম তারিখের Setup বাকি)");
        await refresh(); return;
      }
      await auditLog("user_edited_by_admin", type, id,
        {fields:Object.keys(body), status:body.status});
      toast("তথ্য সেভ হয়েছে");
    }
    else if (kind === "unverify") {
      if (!confirm("Verified তুলে নেবেন?")) return;
      await rpc("admin_unverify", {p_table:form.dataset.type,
        p_id:form.dataset.id, p_reason:get("reason")});
      toast("Verified তুলে নেওয়া হয়েছে — প্রোফাইল ওয়েবসাইটে থাকবে, কারণ হিসাবে লেখা আছে");
    }
    else if (kind === "reveal") {
      const type = form.dataset.type, id = form.dataset.id;
      let mobile;
      if (feat.policies) {
        mobile = await rpc("admin_reveal_mobile",
          {p_table:type, p_id:id, p_reason:get("reason")});
      } else {
        if (!confirm("Setup হয়নি বলে এই দেখা হিসাবে লেখা যাবে না। তবু দেখবেন?"))
          return;
        mobile = findRow(type, id).mobile;
      }
      revealed.set(type + ":" + id, mobile);
      toast("নম্বর দেখানো হয়েছে" + (feat.policies ? ", হিসাবে লেখা আছে" : ""));
      render(); return;
    }
    else if (kind === "restrict") {
      const ok = await doRestrict(form.dataset.type, form.dataset.id,
        get("kind"), get("until"), get("reason"));
      if (!ok) return;
    }
    else if (kind === "warn") {
      const r = findRow(form.dataset.type, form.dataset.id);
      await patch(form.dataset.type, r.id, {
        warning_count:(r.warning_count||0)+1,
        last_warning_at:new Date().toISOString(),
        last_warning_reason:get("reason")});
      toast("সতর্কবার্তা লিখে রাখা হয়েছে — নিজে জানিয়ে দিন");
    }
    else if (kind === "soft-delete") {
      if (!confirm("মুছে রাখবেন? পরে ফেরত আনা যাবে।")) return;
      await patch(TABLE_OF[form.dataset.type], form.dataset.id, {
        deleted_at:new Date().toISOString(), delete_reason:get("reason")});
      toast("মুছে রাখা হয়েছে, ফেরত আনা যাবে");
    }
    else if (kind === "badge-assign") {
      const donorId = form.dataset.id, slug = get("slug");
      if (feat.badges) {
        await api("donor_special_badges", {method:"POST", body:JSON.stringify(
          {donor_id:donorId, slug, note:get("note")||null, assigned_by:me.id})});
      } else {
        const r = findRow("donors", donorId);
        await patch("donors", donorId,
          {special_badges:[...new Set((r.special_badges||[]).concat(slug))]});
      }
      toast("বিশেষ ব্যাজ দেওয়া হয়েছে");
    }
    else if (kind === "donation-add") {
      const r = findRow("donors", form.dataset.id);
      const date = get("donated_on");
      if (new Date(date) > new Date()) throw new Error("ভবিষ্যতের তারিখ দেওয়া যাবে না");
      if (r.last_donation_date && get("count_in_total")==="true") {
        const next = new Date(r.last_donation_date + "T00:00:00");
        next.setDate(next.getDate() + gapDays(r.gender));
        if (new Date(date + "T00:00:00") < next &&
            !confirm("বিরতির সময়ের (" + gapDays(r.gender) +
              " দিন) ভেতরে তারিখ দিচ্ছেন। তবু লিখবেন?")) return;
      }
      await api("donations", {method:"POST", body:JSON.stringify({
        donor_id:r.id, donated_on:date, hospital:get("hospital")||null,
        note:get("note")||null, count_in_total:get("count_in_total")==="true",
        source:"admin_manual", created_by:me.id})});
      toast("দান ইতিহাসে লেখা হয়েছে");
    }
    else if (kind === "donation-edit") {
      await patch("donations", form.dataset.id, {
        donated_on:get("donated_on"), hospital:get("hospital")||null,
        note:get("note")||null, count_in_total:get("count_in_total")==="true",
        updated_at:new Date().toISOString()});
      toast("দানের তথ্য বদলানো হয়েছে");
    }
    else if (kind === "request-manage") {
      const action = get("action"), reason = get("reason"), id = form.dataset.id;
      if ((action==="hidden" || action==="soft_delete") && reason.length < 3)
        throw new Error("লুকানো/মুছলে কারণ লিখুন");
      if (action === "soft_delete") {
        if (!confirm("অনুরোধ মুছে রাখবেন? ফেরত আনা যাবে।")) return;
        await patch("requests", id, {deleted_at:new Date().toISOString(),
          delete_reason:reason});
        toast("অনুরোধ মুছে রাখা হয়েছে");
      } else if (action === "hidden") {
        await patch("requests", id, {status:"hidden", hidden_reason:reason,
          hidden_at:new Date().toISOString(), hidden_by:me.id});
        toast("অনুরোধ লুকিয়ে রাখা হয়েছে");
      } else if (action === "active") {
        await patch("requests", id, {status:"active", hidden_reason:null,
          hidden_at:null, hidden_by:null,
          expires_at:new Date(Date.now()+48*3600*1000).toISOString()});
        toast("অনুরোধ আবার চালু করা হয়েছে (৪৮ ঘণ্টা)");
      } else {
        await patch("requests", id, {status:action});
        toast("অনুরোধের অবস্থা বদলানো হয়েছে");
      }
    }
    else if (kind === "report-act") {
      const rep = findRow("reports", form.dataset.id);
      const t = reportTarget(rep), action = get("action"), reason = get("reason");
      if (action === "warned" && t.row) {
        await patch(t.table, t.row.id, {
          warning_count:(t.row.warning_count||0)+1,
          last_warning_at:new Date().toISOString(), last_warning_reason:reason});
      } else if (action === "restricted" && t.row) {
        const ok = await doRestrict(t.table, t.row.id,
          get("kind"), get("until"), reason);
        if (!ok) return;
      } else if (action === "hidden" && t.row) {
        await patch("requests", t.row.id, {status:"hidden",
          hidden_reason:reason, hidden_at:new Date().toISOString(),
          hidden_by:me.id});
      }
      await patch("reports", rep.id, {
        status: action==="dismissed" ? "dismissed" : "resolved",
        action_taken:action, review_note:reason,
        reviewed_by:me.id, reviewed_at:new Date().toISOString()});
      toast("রিপোর্টের সিদ্ধান্ত সেভ হয়েছে");
    }
    else if (kind === "badge-create") {
      const label = get("label"), slug = slugify(label);
      if (!slug) throw new Error("ব্যাজের নাম ইংরেজি অক্ষরে লিখুন, যেমন Eid Hero");
      if (data.badgeDefs.some(d => d.slug === slug))
        throw new Error("এই নামের ব্যাজ আগেই আছে");
      await api("special_badge_defs", {method:"POST", body:JSON.stringify({
        slug, label, img:get("img"), description:get("description")||null,
        active:true, created_by:me.id})});
      toast("নতুন বিশেষ ব্যাজ বানানো হয়েছে");
    }
    else if (kind === "badge-edit") {
      await api("special_badge_defs?slug=eq." +
        encodeURIComponent(form.dataset.slug), {method:"PATCH",
        body:JSON.stringify({label:get("label"), img:get("img"),
          description:get("description")||null,
          active:get("active")==="true", updated_at:new Date().toISOString()})});
      toast("ব্যাজ বদলানো হয়েছে");
    }
    else if (kind === "admin-role") {
      await rpc("admin_set_admin_role", {p_email:get("email"),
        p_role:get("role"), p_active:get("active")==="true"});
      toast("ভূমিকা সেভ হয়েছে");
    }
    else if (kind === "notice-create") {
      await api("notices", {method:"POST", body:JSON.stringify({
        title:get("title"), body:get("body"), active:get("active")==="true"})});
      toast("নোটিশ সেভ হয়েছে");
    }
    await refresh();
  } catch(err) {
    toast(friendlyErr(err));
  } finally {
    if (btn) btn.disabled = false;
  }
});

if (token && CONFIGURED) enter().catch(() => {
  token = ""; sessionStorage.removeItem("ah_admin_token");
});
}
