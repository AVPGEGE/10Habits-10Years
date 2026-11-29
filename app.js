(() => {
"use strict";
const $ = id => document.getElementById(id);
const STORAGE_KEY = "gde-habit-tracker-v1";
const habits = [
 ["Workout","Minimum 15 menit","Physical"],
 ["Tidur","Minimum 6 jam","Recovery"],
 ["Reading","Minimum 5 halaman","Learning"],
 ["Deep work","Minimum 30 menit","Focus"],
 ["Screen time","Di bawah 6 jam","Digital discipline"],
 ["No porn & goon","Menjaga komitmen","Self-control"],
 ["Meditasi pagi","5–15 menit","Mindfulness"],
 ["Journaling","Menyelesaikan refleksi harian","Reflection"],
 ["EF self-study","Minimum 1 lesson","English"],
 ["Mini research","Minimum 60 menit","Exploration"]
];
const questions = {
 gratitude:["Apa emosi dominan saya hari ini dan apa penyebabnya?","Apa tiga hal yang saya syukuri hari ini?","Apa hal yang saya apresiasi dari diri sendiri hari ini?","Apa yang saya pelajari tentang diri sendiri hari ini?"],
 development:["Kebiasaan apa yang berhasil atau gagal saya jalankan hari ini?","Apa pencapaian atau perkembangan konkret hari ini?","Apa hambatan terbesar saya hari ini?","Apa satu perbaikan yang akan saya lakukan besok?"],
 exploration:["Apa hal baru yang membuat saya penasaran hari ini?","Apa pengetahuan atau gagasan baru yang saya temukan?","Apa pendapat atau pertanyaan kritis yang muncul?","Apa yang ingin saya eksplorasi lebih lanjut?"]
};
let records = {};
let selected = todayISO();
let calendarMonth = selected.slice(0,7);
let analyticsMonth = selected.slice(0,7);
let weekOffset = 0;
let toastTimer;
function todayISO(){const d=new Date();return iso(d)}
function iso(d){return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`}
function dateAt(s){return new Date(s+"T12:00:00")}
function addDays(s,n){const d=dateAt(s);d.setDate(d.getDate()+n);return iso(d)}
function record(date){if(!records[date])records[date]={done:Array(10).fill(false),answers:{},note:""};return records[date]}
function count(date){return record(date).done.filter(Boolean).length}
function hasRecord(date){const r=record(date);return count(date)>0||Object.values(r.answers).some(v=>String(v).trim())||!!String(r.note||"").trim()}
function save(){try{localStorage.setItem(STORAGE_KEY,JSON.stringify(records));$("storageStatus").textContent="LOCAL DATA · SAVED";}catch(e){$("storageStatus").textContent="STORAGE ERROR · EXPORT A BACKUP";}}
function notify(msg){const el=$("toast");el.textContent=msg;el.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove("show"),2200)}
function escapeHTML(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function setView(name){document.querySelectorAll(".view").forEach(v=>v.classList.toggle("active",v.id=== "view-"+name));document.querySelectorAll(".tab").forEach(b=>b.classList.toggle("active",b.dataset.tab===name));if(name=== "analytics")renderAnalytics();if(name=== "calendar")renderCalendar();if(name=== "weekly")renderWeekly();if(name=== "dashboard")renderDashboard()}
document.querySelectorAll(".tab").forEach(b=>b.addEventListener("click",()=>setView(b.dataset.tab)));
function setDate(date){selected=date;$("activeDate").value=date;renderAll();save()}
function renderAll(){renderHabits();renderJournal();renderDashboard();renderCalendar();if($("view-analytics").classList.contains("active"))renderAnalytics();if($("view-weekly").classList.contains("active"))renderWeekly()}
$("activeDate").value=selected;
$("activeDate").addEventListener("change",e=>{if(e.target.value)setDate(e.target.value)});
$("prevDay").onclick=()=>setDate(addDays(selected,-1));$("nextDay").onclick=()=>setDate(addDays(selected,1));$("todayBtn").onclick=()=>setDate(todayISO());

function renderHabits(){
 const r=record(selected),n=count(selected);
 $("habitList").innerHTML=habits.map((h,i)=>`<label class="habit-row ${r.done[i]?"done":""}"><input type="checkbox" data-habit="${i}" ${r.done[i]?"checked":""}><span><span class="habit-name">${i+1}. ${h[0]}</span><br><span class="habit-meta">${h[1]}</span></span><span class="habit-category">${h[2]}</span></label>`).join("");
 $("habitList").querySelectorAll("[data-habit]").forEach(input=>input.addEventListener("change",()=>{record(selected).done[Number(input.dataset.habit)]=input.checked;save();renderHabits();renderDashboard();if($("view-analytics").classList.contains("active"))renderAnalytics();}));
 $("habitCounter").textContent=n+"/10";$("habitPercent").textContent=n*10+"%";$("habitProgress").style.width=n*10+"%";
 $("habitNote").value=r.note||"";
}
$("habitNote").addEventListener("input",e=>{record(selected).note=e.target.value;save()});

function renderJournal(){
 for(const [group,qs] of Object.entries(questions)){
  const target=$(group+"Questions");
  target.innerHTML=qs.map((q,i)=>{const key=group+"_"+i;return `<div class="question"><label>${i+1}. ${escapeHTML(q)}</label><textarea data-answer="${key}" placeholder="Tulis refleksi kamu...">${escapeHTML(record(selected).answers[key]||"")}</textarea></div>`}).join("");
  target.querySelectorAll("[data-answer]").forEach(area=>area.addEventListener("input",()=>{record(selected).answers[area.dataset.answer]=area.value;save();renderOverview();}));
 }
}
function answered(group){return questions[group].filter((q,i)=>String(record(selected).answers[group+"_"+i]||"").trim()).length}
function renderOverview(){
 const g=answered("gratitude"),d=answered("development"),e=answered("exploration"),h=count(selected);
 $("gratitudeProgressText").textContent=g+"/4";$("gratitudeProgress").style.width=g*25+"%";
 $("developmentProgressText").textContent=(d+h)+"/14";$("developmentProgress").style.width=(d+h)/14*100+"%";
 $("explorationProgressText").textContent=e+"/4";$("explorationProgress").style.width=e*25+"%";
}
function streak(){let d=todayISO(),n=0;if(count(d)===0)return 0;while(count(d)>0){n++;d=addDays(d,-1)}return n}
function renderDashboard(){
 const n=count(selected),allDates=Object.keys(records).filter(hasRecord),total=allDates.reduce((s,d)=>s+count(d),0);
 $("dailyScore").textContent=n*10+"%";$("scoreProgress").style.width=n*10+"%";$("completedCount").textContent=n+"/10";$("frequencyCount").textContent=n;$("streakCount").textContent=streak()+" days";
 $("trackedDays").textContent=allDates.length;$("allCompletions").textContent=total;$("allAverage").textContent=allDates.length?Math.round(total/(allDates.length*10)*100)+"%":"0%";
 $("pendingList").innerHTML=habits.map((h,i)=>({h,i})).filter(x=>!record(selected).done[x.i]).slice(0,6).map(x=>`<div class="pending-item"><span>${escapeHTML(x.h[0])}</span><span>Pending</span></div>`).join("")||'<p class="muted">Semua habit selesai. Good work.</p>';
 renderOverview();drawDashboardChart();
}
function drawChart(canvas,values,max=10){
 const ctx=canvas.getContext("2d"),rect=canvas.getBoundingClientRect(),w=Math.max(280,rect.width),h=Math.max(180,rect.height),ratio=window.devicePixelRatio||1;
 canvas.width=w*ratio;canvas.height=h*ratio;ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,w,h);
 const left=30,right=12,top=15,bottom=27,gw=w-left-right,gh=h-top-bottom;
 const css=getComputedStyle(document.documentElement),grid=css.getPropertyValue("--border"),muted=css.getPropertyValue("--muted"),green=css.getPropertyValue("--green");
 ctx.font="10px system-ui";ctx.strokeStyle=grid;ctx.fillStyle=muted;ctx.lineWidth=1;
 for(let i=0;i<=5;i++){const y=top+gh*i/5;ctx.beginPath();ctx.moveTo(left,y);ctx.lineTo(w-right,y);ctx.stroke();ctx.fillText(String(Math.round(max*(1-i/5))),4,y+3)}
 const pts=values.map((v,i)=>({x:left+(values.length===1?gw/2:gw*i/(values.length-1)),y:top+gh*(1-v.value/max),label:v.label,value:v.value}));
 if(!pts.length)return;
 ctx.strokeStyle=green;ctx.lineWidth=2.4;ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.stroke();
 pts.forEach((p,i)=>{ctx.fillStyle=green;ctx.beginPath();ctx.arc(p.x,p.y,3,0,Math.PI*2);ctx.fill();if(values.length<=16||i%5===0||i===values.length-1){ctx.fillStyle=muted;ctx.textAlign="center";ctx.fillText(p.label,p.x,h-7)}});
}
function drawDashboardChart(){const values=Array.from({length:14},(_,i)=>{const d=addDays(todayISO(),i-13);return{value:count(d),label:d.slice(8,10)}});drawChart($("dashboardChart"),values)}
function monthDates(month){const [y,m]=month.split("-").map(Number),days=new Date(y,m,0).getDate();return Array.from({length:days},(_,i)=>`${y}-${String(m).padStart(2,"0")}-${String(i+1).padStart(2,"0")}`)}
function renderCalendar(){
 const [y,m]=calendarMonth.split("-").map(Number),first=new Date(y,m-1,1).getDay(),days=new Date(y,m,0).getDate();
 $("calendarMonth").value=calendarMonth;
 let html=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].map(x=>`<div class="calendar-day-label">${x}</div>`).join("");
 for(let i=0;i<first;i++)html+="<div></div>";
 for(let day=1;day<=days;day++){const d=`${y}-${String(m).padStart(2,"0")}-${String(day).padStart(2,"0")}`,n=count(d);html+=`<button class="calendar-cell ${d===selected?"selected":""} ${d===todayISO()?"today":""}" data-date="${d}"><span>${day}</span>${n?' <i class="dot"></i>':'<i style="height:6px"></i>'}<small>${n?n+"/10":""}</small></button>`}
 $("calendarGrid").innerHTML=html;
 $("calendarGrid").querySelectorAll("[data-date]").forEach(b=>b.addEventListener("click",()=>{setDate(b.dataset.date);renderCalendar()}));
 $("calendarSummary").textContent=`${selected} · ${count(selected)}/10 habits completed · ${answered("gratitude")+answered("development")+answered("exploration")}/12 journal answers on selected date`;
}
$("calendarMonth").value=calendarMonth;$("calendarMonth").addEventListener("change",e=>{calendarMonth=e.target.value;renderCalendar()});
$("openCalendarDate").onclick=()=>setView("habits");
function renderAnalytics(){
 const dates=monthDates(analyticsMonth),active=dates.filter(hasRecord),total=active.reduce((s,d)=>s+count(d),0),best=Math.max(0,...dates.map(count));
 $("analyticsMonth").value=analyticsMonth;$("monthAverage").textContent=active.length?Math.round(total/(active.length*10)*100)+"%":"0%";$("monthFrequency").textContent=total;$("monthActive").textContent=active.length;$("monthBest").textContent=best+"/10";
 drawChart($("monthChart"),dates.map(d=>({value:count(d),label:d.slice(8,10)})));
 $("habitStatistics").innerHTML=habits.map((h,i)=>{const n=dates.filter(d=>record(d).done[i]).length,p=n/dates.length*100;return `<div class="stat-line"><span>${i+1}. ${escapeHTML(h[0])}</span><div class="bar"><i style="width:${p}%"></i></div><b>${n} days</b></div>`}).join("");
 const bins=[0,0,0,0];dates.filter(hasRecord).forEach(d=>{const n=count(d);bins[n===0?0:n<=3?1:n<=6?2:3]++});
 $("distribution").innerHTML = bins.map((n, i) => {
  const labels = ["0", "1–3", "4–6", "7–10"];
  const percentage = active.length
    ? (n / active.length) * 100
    : 0;

  return `
    <div class="stat-line">
      <span>${labels[i]} habits</span>
      <div class="bar">
        <i style="width: ${percentage}%"></i>
      </div>
      <b>${n} days</b>
    </div>
  `;
}).join("");
}
$("analyticsMonth").value=analyticsMonth;$("analyticsMonth").addEventListener("change",e=>{analyticsMonth=e.target.value;renderAnalytics()});
function weekStart(){const d=dateAt(todayISO());d.setDate(d.getDate()-((d.getDay()+6)%7)+weekOffset*7);return iso(d)}
function renderWeekly(){
 const start=weekStart(),dates=Array.from({length:7},(_,i)=>addDays(start,i)),counts=dates.map(count),sum=counts.reduce((a,b)=>a+b,0),active=counts.filter(n=>n>0).length;
 $("weekRange").textContent=dates[0]+" — "+dates[6];$("weekAverage").textContent=Math.round(sum/70*100)+"%";$("weekFrequency").textContent=sum;$("weekActive").textContent=active+"/7";
 $("weekBars").innerHTML=dates.map((d,i)=>`<div class="stat-line"><span>${["Mon","Tue","Wed","Thu","Fri","Sat","Sun"][i]} · ${d.slice(8)}</span><div class="bar"><i style="width:${counts[i]*10}%"></i></div><b>${counts[i]}/10</b></div>`).join("");
 const stats=habits.map((h,i)=>({name:h[0],n:dates.filter(d=>record(d).done[i]).length})).sort((a,b)=>b.n-a.n);
 $("weeklyInsights").innerHTML=`<div class="insight"><b>Most consistent habits</b><p>${stats.slice(0,3).filter(x=>x.n>0).map(x=>`${escapeHTML(x.name)} (${x.n}/7)`).join(" · ")||"Belum ada aktivitas tercatat minggu ini."}</p></div><div class="insight"><b>Habits needing attention</b><p>${stats.slice(-3).reverse().map(x=>`${escapeHTML(x.name)} (${x.n}/7)`).join(" · ")}</p></div><div class="insight"><b>Journal coverage</b><p>${dates.reduce((s,d)=>s+Object.values(record(d).answers).filter(v=>String(v).trim()).length,0)} jawaban refleksi tercatat minggu ini.</p></div><p class="muted">Ringkasan ini bersifat kuantitatif. Baca kembali journal untuk memahami penyebab di balik angka.</p>`;
}
$("prevWeek").onclick=()=>{weekOffset--;renderWeekly()};$("nextWeek").onclick=()=>{weekOffset++;renderWeekly()};

function csvCell(value){return '"'+String(value??"").replace(/"/g,'""')+'"'}
function csvRows(){
 const headers=["date",...habits.map((h,i)=>`habit_${i+1}_${h[0]}`),"total_frequency","completion_percent","habit_note",...Object.entries(questions).flatMap(([g,qs])=>qs.map((q,i)=>`${g}_${i+1}`))];
 const dates=Object.keys(records).sort();
 const rows=dates.map(d=>{const r=record(d);return[d,...habits.map((h,i)=>r.done[i]?1:0),count(d),count(d)*10,r.note||"",...Object.entries(questions).flatMap(([g,qs])=>qs.map((q,i)=>r.answers[g+"_"+i]||""))]});
 return [headers,...rows];
}
function exportCSV(){
 const csv="\uFEFF"+csvRows().map(row=>row.map(csvCell).join(",")).join("\r\n"),blob=new Blob([csv],{type:"text/csv;charset=utf-8"}),url=URL.createObjectURL(blob),a=document.createElement("a");
 a.href=url;a.download="GDE_Habit_Track_Record_"+todayISO()+".csv";document.body.appendChild(a);a.click();a.remove();URL.revokeObjectURL(url);notify("CSV berhasil diekspor.");
}
$("exportCsv").onclick=exportCSV;
function parseCSV(text){
 const rows=[];let row=[],field="",quoted=false;
 for(let i=0;i<text.length;i++){const c=text[i];if(quoted){if(c==='"'&&text[i+1]==='"'){field+='"';i++}else if(c==='"')quoted=false;else field+=c}else if(c==='"')quoted=true;else if(c===", "){row.push(field);field=""}else if(c=== "\n"){row.push(field.replace(/\r$/,""));rows.push(row);row=[];field=""}else field+=c}
 if(field.length||row.length){row.push(field.replace(/\r$/,""));rows.push(row)}
 return rows.filter(r=>r.some(v=>v!==""));
}
function importCSV(file){
 const reader=new FileReader();reader.onload=()=>{
  try{
   const rows=parseCSV(String(reader.result).replace(/^\uFEFF/,""));if(rows.length<2)throw Error("CSV tidak memiliki data.");
   const headers=rows[0].map(x=>x.trim()),idx={};headers.forEach((h,i)=>idx[h]=i);
   if(idx.date===undefined)throw Error("Kolom date tidak ditemukan. Gunakan CSV hasil export G-D-E Tracker.");
   let imported=0;
   for(const row of rows.slice(1)){const date=(row[idx.date]||"").trim();if(!/^\d{4}-\d{2}-\d{2}$/.test(date))continue;
    const r=record(date);habits.forEach((h,i)=>{const key=headers[i+1];if(idx[key]!==undefined)r.done[i]=["1","true","yes"].includes(String(row[idx[key]]||"").toLowerCase().trim())});
    if(idx.habit_note!==undefined)r.note=row[idx.habit_note]||"";
    for(const [g,qs] of Object.entries(questions))qs.forEach((q,i)=>{const key=`${g}_${i+1}`;if(idx[key]!==undefined)r.answers[g+"_"+i]=row[idx[key]]||""});
    imported++;
   }
   if(!imported)throw Error("Tidak ada baris tanggal valid untuk diimpor.");
   save();renderAll();notify(`${imported} catatan tanggal berhasil diimpor.`);
  }catch(err){alert("Gagal import CSV: "+err.message)}
 };
 reader.readAsText(file,"UTF-8");
}
$("importCsv").addEventListener("change",e=>{const file=e.target.files[0];if(file)importCSV(file);e.target.value=""});

try{const raw=localStorage.getItem(STORAGE_KEY);if(raw){const parsed=JSON.parse(raw);if(parsed&&typeof parsed=== "object"&&!Array.isArray(parsed))records=parsed}}catch(e){console.warn("Local data could not be read",e)}
renderAll();
window.addEventListener("resize",()=>{drawDashboardChart();if($("view-analytics").classList.contains("active"))renderAnalytics()});
})();
