const CATS={out:["Food and snacks","Travel","Books","Entertainment","Other"],in:["Pocket money","Gift","Other income"]};
const KEY="moneymanager.v1",GKEY="moneymanager.goal.v1";
let entries=load(KEY,[]),goal=load(GKEY,null),editId=null;
const $=id=>document.getElementById(id);
function load(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}}
function save(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
const today=()=>{const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
const inr=n=>"₹"+(Math.round(n*100)/100).toLocaleString("en-IN");
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function validDate(s){if(!/^\d{4}-\d{2}-\d{2}$/.test(s))return false;const [y,m,d]=s.split("-").map(Number);const t=new Date(y,m-1,d);return t.getFullYear()===y&&t.getMonth()===m-1&&t.getDate()===d&&y>=2000}
function daysBetween(a,b){const f=s=>{const [y,m,d]=s.split("-").map(Number);return Date.UTC(y,m-1,d)};return Math.round((f(b)-f(a))/864e5)}

function fillCats(){
 const t=$("type").value;$("cat").innerHTML=CATS[t].map(c=>`<option>${c}</option>`).join("");
}
function fillFilter(){
 const all=[...new Set([...CATS.out,...CATS.in])];
 $("fCat").innerHTML='<option value="">All categories</option>'+all.map(c=>`<option>${c}</option>`).join("");
}
$("type").onchange=fillCats;

function submitEntry(){
 const date=$("date").value,type=$("type").value,cat=$("cat").value,amtS=$("amt").value.trim(),note=$("note").value.trim();
 let m="";
 if(!date)m="Choose a date.";
 else if(!validDate(date))m="That date is not valid.";
 else if(date>today())m="The date cannot be in the future.";
 else if(!cat)m="Choose a category.";
 else if(amtS==="")m="Enter an amount.";
 else if(!isFinite(+amtS)||+amtS<=0)m="Amount must be a positive number.";
 else if(+amtS>10000000)m="Amount is too large.";
 $("err").textContent=m;if(m)return;
 const rec={id:editId||Date.now()+Math.random().toString(36).slice(2,6),date,type,cat,amount:Math.round(+amtS*100)/100,note};
 if(editId)entries=entries.map(x=>x.id===editId?rec:x);else entries.push(rec);
 save(KEY,entries);resetForm();render();
};
$("submitBtn").onclick=submitEntry;
["date","type","cat","amt","note"].forEach(i=>$(i).addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();submitEntry()}}));
function resetForm(){
 editId=null;$("amt").value="";$("note").value="";$("type").value="out";$("date").value=today();$("date").max=today();fillCats();
 $("formTitle").textContent="Add an entry";$("submitBtn").textContent="Add entry";$("cancel").hidden=true;$("err").textContent="";
}
$("cancel").onclick=resetForm;

function startEdit(id){
 const r=entries.find(x=>x.id===id);if(!r)return;editId=id;
 $("type").value=r.type;fillCats();$("cat").value=r.cat;$("date").value=r.date;$("amt").value=r.amount;$("note").value=r.note||"";
 $("formTitle").textContent="Edit entry";$("submitBtn").textContent="Save changes";$("cancel").hidden=false;
 $("form").scrollIntoView({behavior:"smooth",block:"center"});
}
function del(id){if(confirm("Delete this entry?")){entries=entries.filter(x=>x.id!==id);if(editId===id)resetForm();save(KEY,entries);render()}}

$("gSave").onclick=()=>{
 const name=$("gName").value.trim(),amt=+$("gAmt").value,date=$("gDate").value;let m="";
 if(!name)m="Name your goal.";else if(!isFinite(amt)||amt<=0)m="Target must be a positive amount.";
 else if(!validDate(date))m="Choose a valid target date.";else if(date<=today())m="Target date must be after today.";
 $("gErr").textContent=m;if(m)return;
 goal={name,amount:amt,date,start:today()};save(GKEY,goal);render();
};

["fCat","fFrom","fTo","fQ"].forEach(i=>$(i).oninput=renderList);
$("fClear").onclick=()=>{["fCat","fFrom","fTo","fQ"].forEach(i=>$(i).value="");renderList()};

function totals(){
 let i=0,o=0;const by={};
 entries.forEach(r=>{if(r.type==="in")i+=r.amount;else{o+=r.amount;by[r.cat]=(by[r.cat]||0)+r.amount}});
 return{i,o,bal:i-o,by};
}
const COL=["#7c3aed","#2563eb","#f59e0b","#10b981","#e11d48","#0891b2"];
const ICO={"Food and snacks":"🍔","Travel":"🚌","Books":"📚","Entertainment":"🎮","Other":"🧾","Pocket money":"💰","Gift":"🎁","Other income":"➕"};
const ICON={info:"💡",warn:"⚠️",danger:"🚨",ok:"✅"};
const A=(k,h,m)=>({k,h,m,i:ICON[k]});
function render(){
 const t=totals();
 $("tIn").textContent=inr(t.i);$("tOut").textContent=inr(t.o);$("tBal").textContent=inr(t.bal);
 $("hero").classList.toggle("neg",t.bal<0);
 // chart
 const cats=Object.entries(t.by).sort((a,b)=>b[1]-a[1]);
 $("chart").innerHTML=cats.length?cats.map(([c,v],i)=>{const p=v/t.o*100,k=COL[i%COL.length];return`<div class="cat"><span><i class="dot" style="background:${k}"></i>${esc(c)}</span><div class="bar"><i style="width:${p}%;background:${k}"></i></div><span>${Math.round(p)}% · ${inr(v)}</span></div>`}).join(""):'<p class="mut">Add an expense to see where your money goes.</p>';
 // goal
 const al=[];
 if(goal){
  $("gName").value=goal.name;$("gAmt").value=goal.amount;$("gDate").value=goal.date;
  const saved=Math.max(0,t.bal),pct=Math.min(100,saved/goal.amount*100),need=Math.max(0,goal.amount-saved),left=daysBetween(today(),goal.date);
  $("gFill").style.width=pct+"%";$("gBar").setAttribute("aria-valuenow",Math.round(pct));
  $("gText").textContent=`${need<=0?"✅ ":""}${goal.name}: ${inr(saved)} of ${inr(goal.amount)} (${Math.round(pct)}%). Your balance counts as savings.`;
  if(need<=0)al.push(A("ok","Goal reached",`You have saved ${inr(goal.amount)} for ${esc(goal.name)}. Set a new goal to keep going.`));
  else if(left<0)al.push(A("danger","Goal date passed",`You still need ${inr(need)}. Set a new date to keep your goal on track.`));
  else if(left===0)al.push(A("danger","Goal date is today",`You still need ${inr(need)} to reach your goal.`));
  else al.push(A("warn","Daily saving target",`Save ${inr(Math.ceil(need/left))} a day to reach your goal in ${left} day${left===1?"":"s"}.`));
 }else{$("gFill").style.width="0";$("gText").textContent="Set a goal to track your progress.";al.push(A("info","Set a goal","Set a savings goal and date to get your daily saving target."))}
 if(t.o>0&&cats.length){const [c,v]=cats[0],p=Math.round(v/t.o*100);al.push(A(p>=40?"warn":"info","Top spending category",`${esc(c)} ${c.endsWith("s")?"are":"is"} ${p}% of your spending.${p>=40?" Cut back here to save faster.":""}`))}
 else al.push(A("info","Spending","Add an expense to see which category takes most of your money."));
 const wk=entries.filter(r=>r.type==="out"&&daysBetween(r.date,today())>=0&&daysBetween(r.date,today())<=6).reduce((s,r)=>s+r.amount,0);
 al.push(A("info","Last 7 days",`You have spent ${inr(wk)} in the last 7 days.`));
 if(entries.length){const last=entries.map(r=>r.date).sort().pop(),gap=daysBetween(last,today());
  if(gap>=3)al.push(A("danger","No recent entries",`You have not logged anything for ${gap} days. Add your latest spending.`))}
 if(t.bal<0)al.push(A("danger","Overspent","You have spent more than you received. Check your entries."));
 $("alerts").innerHTML=al.map(x=>`<div class="alert ${x.k}" role="alert"><span class="ic" aria-hidden="true">${x.i}</span><div><b>${x.h}</b><span class="t">${x.m}</span></div></div>`).join("");
 renderList();
}
function renderList(){
 const c=$("fCat").value,f=$("fFrom").value,t=$("fTo").value,q=$("fQ").value.toLowerCase().trim();
 const rows=entries.filter(r=>(!c||r.cat===c)&&(!f||r.date>=f)&&(!t||r.date<=t)&&(!q||(r.note||"").toLowerCase().includes(q)||r.cat.toLowerCase().includes(q)))
  .sort((a,b)=>b.date.localeCompare(a.date)||String(b.id).localeCompare(String(a.id)));
 $("list").innerHTML=rows.length?rows.map(r=>`<div class="item"><div class="ic2" aria-hidden="true">${ICO[r.cat]||"🧾"}</div><div class="mid"><b>${esc(r.cat)}</b><small>${r.date}${r.note?" · "+esc(r.note):""}</small></div>
  <div class="num ${r.type}">${r.type==="in"?"+":"−"}${inr(r.amount)}</div>
  <div class="acts"><button class="sec sm" data-e="${r.id}">Edit</button><button class="sec sm" data-d="${r.id}">Delete</button></div></div>`).join("")
  :`<p class="mut">${entries.length?"No entries match these filters.":"No entries yet. Add your first one above."}</p>`;
}
$("list").onclick=e=>{const b=e.target.closest("button");if(!b)return;if(b.dataset.e)startEdit(b.dataset.e);if(b.dataset.d)del(b.dataset.d)};

fillFilter();resetForm();render();
