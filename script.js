"use strict";
const KEY="careertrack-v1";
const STATUSES=[
 {id:"wishlist",label:"Wishlist",color:"#8a9a94",bg:"#e8ede9"},
 {id:"applied",label:"Applied",color:"#17615f",bg:"#dcefe9"},
 {id:"shortlisted",label:"Shortlisted",color:"#8a5d00",bg:"#fdeecb"},
 {id:"interview",label:"Interview",color:"#b3541e",bg:"#fbe3da"},
 {id:"offer",label:"Offer",color:"#1d7a3a",bg:"#dcf2df"},
 {id:"rejected",label:"Rejected",color:"#8c3b2e",bg:"#f3e0da"}
];
const NEXT={wishlist:"applied",applied:"shortlisted",shortlisted:"interview",interview:"offer"};
const AVATAR_COLORS=["#0f3d3e","#17615f","#b3541e","#7a5c00","#5b4a8a","#8c3b2e","#2e6b8c"];
const $=id=>document.getElementById(id);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function dOffset(days){const d=new Date();d.setDate(d.getDate()+days);return d.toISOString().slice(0,10)}
function sampleData(){return [
 {id:"s1",company:"TechNova",role:"Front-End Developer",status:"interview",source:"LinkedIn",location:"Mumbai",salary:7,applied:dOffset(-9),follow:dOffset(0),link:"",notes:"Round 2 kal hai — portfolio ke 3 best projects ready rakhna. (Sample)"},
 {id:"s2",company:"PixelWorks Studio",role:"Web Developer",status:"shortlisted",source:"Internshala",location:"Remote",salary:5.5,applied:dOffset(-6),follow:dOffset(2),link:"",notes:"HR ne resume manga hai, v3 bhejna hai. (Sample)"},
 {id:"s3",company:"CloudKart",role:"Junior Software Developer",status:"applied",source:"Naukri",location:"Pune",salary:6,applied:dOffset(-3),follow:dOffset(-1),link:"",notes:"Follow-up due hai — polite mail bhejo. (Sample)"},
 {id:"s4",company:"FinEdge",role:"React Developer Intern",status:"offer",source:"Referral",location:"Remote",salary:4.8,applied:dOffset(-21),follow:dOffset(4),link:"",notes:"Offer mila! Joining date confirm karni hai. (Sample)"},
 {id:"s5",company:"HealthBridge",role:"UI Developer",status:"applied",source:"Wellfound",location:"Bengaluru",salary:8,applied:dOffset(-2),follow:dOffset(5),link:"",notes:"Portfolio link bheja hai. (Sample)"},
 {id:"s6",company:"EduSpark",role:"Web Developer",status:"rejected",source:"Company website",location:"Remote",salary:5,applied:dOffset(-18),follow:"",link:"",notes:"Role filled — feedback manga, reply nahi aaya. (Sample)"},
 {id:"s7",company:"ShopSphere",role:"Front-End Developer",status:"wishlist",source:"LinkedIn",location:"Hybrid · Mumbai",salary:9,applied:"",follow:dOffset(1),link:"",notes:"Kal apply karna hai, JD achhi hai. (Sample)"},
 {id:"s8",company:"DataNest",role:"Software Developer",status:"interview",source:"Referral",location:"Remote",salary:10,applied:dOffset(-12),follow:dOffset(3),link:"",notes:"SQL + JS basics revise karna hai. (Sample)"}
]}
let apps, isSample=false;
try{const raw=localStorage.getItem(KEY); if(raw){apps=JSON.parse(raw); isSample=!!apps.sample; apps=apps.items||[]} else {apps=sampleData(); isSample=true; save()}}catch(e){apps=sampleData(); isSample=true}
function save(){try{localStorage.setItem(KEY,JSON.stringify({sample:isSample,items:apps}))}catch(e){}}
let activeFilter="all";
const statusOf=id=>STATUSES.find(s=>s.id===id)||STATUSES[1];
function toast(msg){const t=$("toast");t.textContent=msg;t.classList.add("show");clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove("show"),2600)}
function countUp(el,target){const start=performance.now(),dur=700;function step(now){const p=Math.min(1,(now-start)/dur);el.textContent=Math.round(target*(1-Math.pow(1-p,3)));if(p<1)requestAnimationFrame(step)}requestAnimationFrame(step)}
function fmtDate(iso){if(!iso)return"—";const d=new Date(iso+"T00:00:00");return d.toLocaleDateString("en-IN",{day:"numeric",month:"short"})}
function dueInfo(iso){if(!iso)return null;const today=new Date();today.setHours(0,0,0,0);const d=new Date(iso+"T00:00:00");const diff=Math.round((d-today)/86400000);
 if(diff<0)return{cls:"over",text:Math.abs(diff)+" din overdue"}; if(diff===0)return{cls:"today",text:"Aaj follow-up"}; if(diff===1)return{cls:"soon",text:"Kal follow-up"}; return{cls:"soon",text:diff+" din mein"}}
function render(){
 $("dataNote").textContent=isSample?"Sample applications dikh rahi hain — apni add karte hi ye tumhara personal tracker ban jayega. Data sirf is browser mein rehta hai, koi login nahi.":"Tumhara personal tracker — data sirf is browser mein rehta hai, kahin upload nahi hota.";
 const total=apps.length;
 const interviews=apps.filter(a=>a.status==="interview").length;
 const offers=apps.filter(a=>a.status==="offer").length;
 const responded=apps.filter(a=>["shortlisted","interview","offer"].includes(a.status)).length;
 const appliedCount=apps.filter(a=>a.status!=="wishlist").length;
 countUp($("statTotal"),total);countUp($("statInterview"),interviews);countUp($("statOffer"),offers);
 countUp($("statRate"),appliedCount?Math.round(responded/appliedCount*100):0);
 // funnel
 const max=Math.max(1,...STATUSES.map(s=>apps.filter(a=>a.status===s.id).length));
 $("funnel").innerHTML=STATUSES.map(s=>{const n=apps.filter(a=>a.status===s.id).length;
  return `<div class="funnel-row"><span>${s.label}</span><div class="track"><div class="fill" data-w="${Math.round(n/max*100)}" style="background:${s.color}"></div></div><span>${n}</span></div>`}).join("");
 requestAnimationFrame(()=>document.querySelectorAll(".fill").forEach(f=>f.style.width=f.dataset.w+"%"));
 // follow-ups
 const queue=apps.filter(a=>a.follow&&!["offer","rejected"].includes(a.status))
   .sort((a,b)=>a.follow.localeCompare(b.follow)).slice(0,5);
 $("followList").innerHTML=queue.length?queue.map(a=>{const d=dueInfo(a.follow);
   return `<div class="follow"><div><b>${esc(a.company)} — ${esc(a.role)}</b><small>${statusOf(a.status).label} · follow-up ${fmtDate(a.follow)}</small></div><span class="due ${d.cls}">${d.text}</span></div>`}).join("")
  :`<p class="muted">Koi pending follow-up nahi. 🎉 Nayi application mein follow-up date dalo, yahan queue ban jayegi.</p>`;
 // filters
 $("filters").innerHTML=[{id:"all",label:"Sab"},...STATUSES].map(s=>{
   const n=s.id==="all"?total:apps.filter(a=>a.status===s.id).length;
   return `<button class="chip" type="button" data-filter="${s.id}" aria-pressed="${activeFilter===s.id}">${s.label} (${n})</button>`}).join("");
 document.querySelectorAll("[data-filter]").forEach(b=>b.addEventListener("click",()=>{activeFilter=b.dataset.filter;render()}));
 // cards
 const q=$("search").value.trim().toLowerCase();
 let list=apps.filter(a=>(activeFilter==="all"||a.status===activeFilter)&&(!q||(a.company+" "+a.role+" "+a.location).toLowerCase().includes(q)));
 const sort=$("sort").value;
 list=[...list].sort((a,b)=>{
   if(sort==="company")return a.company.localeCompare(b.company);
   if(sort==="salary")return (b.salary||0)-(a.salary||0);
   if(sort==="recent")return (b.applied||"").localeCompare(a.applied||"");
   return (a.follow||"9999").localeCompare(b.follow||"9999")});
 $("showing").textContent=list.length===total?`Showing all ${total} applications`:`Showing ${list.length} of ${total} applications`;
 $("empty").hidden=list.length>0;
 $("cards").innerHTML=list.map((a,i)=>{const s=statusOf(a.status);const d=dueInfo(a.follow);
   const color=AVATAR_COLORS[[...a.company].reduce((x,c)=>x+c.charCodeAt(0),0)%AVATAR_COLORS.length];
   const next=NEXT[a.status];
   return `<article class="card" style="animation-delay:${i*60}ms">
    <div class="card-top"><div style="display:flex;gap:12px;align-items:center"><span class="avatar" style="background:${color}" aria-hidden="true">${esc(a.company.trim().charAt(0).toUpperCase()||"?")}</span>
    <div><h3>${esc(a.company)}</h3><div class="role">${esc(a.role)}</div></div></div>
    <span class="badge" style="background:${s.bg};color:${s.color}">${s.label}</span></div>
    <div class="meta">${a.location?`<span>📍 ${esc(a.location)}</span>`:""}${a.salary?`<span>💰 ₹${a.salary} LPA</span>`:""}<span>🧭 ${esc(a.source||"Other")}</span>${a.applied?`<span>📅 Applied ${fmtDate(a.applied)}</span>`:""}${d&&!["offer","rejected"].includes(a.status)?`<span>⏰ ${d.text}</span>`:""}</div>
    ${a.notes?`<p class="notes">${esc(a.notes)}</p>`:""}
    <div class="card-actions">
      ${next?`<button class="small-btn advance" type="button" data-advance="${a.id}">→ ${statusOf(next).label}</button>`:""}
      <button class="small-btn" type="button" data-edit="${a.id}">Edit</button>
      ${a.link?`<a class="small-btn" href="${esc(a.link)}" target="_blank" rel="noopener">Job link ↗</a>`:""}
      <button class="small-btn danger" type="button" data-delete="${a.id}">Hatao</button>
    </div></article>`}).join("");
 document.querySelectorAll("[data-advance]").forEach(b=>b.addEventListener("click",()=>{
   const a=apps.find(x=>x.id===b.dataset.advance); if(!a)return;
   a.status=NEXT[a.status]; isSample=false; save(); render();
   toast(a.status==="offer"?`🎉 ${a.company} — Offer! Badhai ho bhai!`:`${a.company} ab ${statusOf(a.status).label} stage mein hai`)}));
 document.querySelectorAll("[data-edit]").forEach(b=>b.addEventListener("click",()=>openEditor(apps.find(x=>x.id===b.dataset.edit))));
 document.querySelectorAll("[data-delete]").forEach(b=>b.addEventListener("click",()=>{
   const a=apps.find(x=>x.id===b.dataset.delete);
   if(a&&confirm(`${a.company} ki application hata dein?`)){apps=apps.filter(x=>x.id!==a.id);isSample=false;save();render();toast("Application hata di")}}));
 // insights
 const bySource={}; apps.forEach(a=>{const k=a.source||"Other";bySource[k]=bySource[k]||{n:0,r:0};bySource[k].n++;if(["shortlisted","interview","offer"].includes(a.status))bySource[k].r++});
 const bestSource=Object.entries(bySource).sort((x,y)=>(y[1].r/Math.max(1,y[1].n))-(x[1].r/Math.max(1,x[1].n)))[0];
 const salaries=apps.filter(a=>a.salary).map(a=>+a.salary);
 const avgSal=salaries.length?(salaries.reduce((x,y)=>x+y,0)/salaries.length).toFixed(1):"—";
 const overdue=apps.filter(a=>a.follow&&dueInfo(a.follow)?.cls==="over"&&!["offer","rejected"].includes(a.status)).length;
 $("insights").innerHTML=`
  <div class="insight"><b>${bestSource?esc(bestSource[0]):"—"}</b><span>Sabse achha source — ${bestSource?bestSource[1].r+"/"+bestSource[1].n+" applications ko response mila":"data add karo"}</span></div>
  <div class="insight"><b>₹${avgSal} LPA</b><span>Average salary range jo tum target kar rahe ho</span></div>
  <div class="insight"><b>${overdue} overdue</b><span>Follow-up pending hai — aaj ek polite mail bhej do, reply ke chance badh jayenge</span></div>`;
}
function openEditor(a){
 $("editorTitle").textContent=a?"Application edit karo":"Nayi application";
 $("fId").value=a?.id||""; $("fCompany").value=a?.company||""; $("fRole").value=a?.role||"";
 $("fStatus").value=a?.status||"applied"; $("fSource").value=a?.source||"LinkedIn";
 $("fLocation").value=a?.location||""; $("fSalary").value=a?.salary||"";
 $("fApplied").value=a?.applied||dOffset(0); $("fFollow").value=a?.follow||dOffset(7);
 $("fLink").value=a?.link||""; $("fNotes").value=a?.notes||""; $("formError").textContent="";
 $("editor").showModal(); setTimeout(()=>$("fCompany").focus(),60);
}
$("fStatus").innerHTML=STATUSES.map(s=>`<option value="${s.id}">${s.label}</option>`).join("");
$("addBtn").addEventListener("click",()=>openEditor(null));
document.querySelector("[data-add]").addEventListener("click",()=>openEditor(null));
$("closeBtn").addEventListener("click",()=>$("editor").close());
$("cancelBtn").addEventListener("click",()=>$("editor").close());
$("form").addEventListener("submit",e=>{
 e.preventDefault();
 const company=$("fCompany").value.trim(), role=$("fRole").value.trim();
 if(!company||!role){$("formError").textContent="Company aur role dono zaroori hain.";return}
 const link=$("fLink").value.trim();
 if(link&&!/^https?:\/\//i.test(link)){$("formError").textContent="Job link https:// se shuru hona chahiye.";return}
 const data={company,role,status:$("fStatus").value,source:$("fSource").value,location:$("fLocation").value.trim(),
   salary:$("fSalary").value?+ $("fSalary").value:"",applied:$("fApplied").value,follow:$("fFollow").value,link,notes:$("fNotes").value.trim()};
 const id=$("fId").value;
 if(isSample&&!id){apps=[]} // first real entry replaces sample
 if(id){const a=apps.find(x=>x.id===id); if(a)Object.assign(a,data)}
 else apps.unshift({id:"a"+Date.now(),...data});
 isSample=false; save(); $("editor").close(); render();
 toast(id?"Application update ho gayi ✓":`${company} add ho gaya — all the best! 🚀`);
});
$("sampleBtn").addEventListener("click",()=>{if(confirm("Sample data load karein? Tumhara current data replace ho jayega.")){apps=sampleData();isSample=true;save();render();toast("Sample data load ho gaya")}});
$("clearBtn").addEventListener("click",()=>{if(confirm("Saari applications saaf kar dein? Ye wapas nahi aayega.")){apps=[];isSample=false;save();render();toast("Sab saaf — nayi shuruaat!")}});
$("search").addEventListener("input",render);
$("sort").addEventListener("change",render);
$("csvBtn").addEventListener("click",()=>{
 const rows=[["Company","Role","Status","Source","Location","Salary LPA","Applied","Follow-up","Link","Notes"],
  ...apps.map(a=>[a.company,a.role,statusOf(a.status).label,a.source,a.location,a.salary,a.applied,a.follow,a.link,a.notes])];
 const csv=rows.map(r=>r.map(v=>`"${String(v??"").replace(/"/g,'""')}"`).join(",")).join("\n");
 const url=URL.createObjectURL(new Blob([csv],{type:"text/csv"}));
 const a=document.createElement("a");a.href=url;a.download="careertrack-applications.csv";a.click();URL.revokeObjectURL(url);
 toast("CSV download ho gaya ✓")});
$("copyBtn").addEventListener("click",async()=>{
 const lines=[`CareerTrack summary — ${apps.length} applications`,
  ...STATUSES.map(s=>`${s.label}: ${apps.filter(a=>a.status===s.id).length}`),
  ...apps.filter(a=>a.follow&&!["offer","rejected"].includes(a.status)).sort((a,b)=>a.follow.localeCompare(b.follow)).slice(0,3)
    .map(a=>`Follow-up: ${a.company} (${a.role}) — ${fmtDate(a.follow)}`)];
 try{await navigator.clipboard.writeText(lines.join("\n"));toast("Summary copy ho gaya ✓")}catch(e){toast("Copy nahi hua — browser permission check karo")}});
render();
