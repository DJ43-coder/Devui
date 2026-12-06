const id=new URLSearchParams(location.search).get("id")||"B001";
const batch=BATCHES.find(b=>b.id===id);
const $=s=>document.getElementById(s),PAGE=5;
if(!batch){
  $("content").innerHTML=`<p>Batch "${id}" was not found. <a href="dashboard.html">Back to dashboard</a></p>`;
}else init();

function init(){
  /* ---- generate component data for this batch ---- */
  const SPEC={
 B001:{good:[["1.5 Ton Rotary","5 Years",82],["1.5 Ton Rotary","5 Years",80],["1.0 Ton Rotary","4 Years",76],["2.0 Ton Scroll","5 Years",78],["1.5 Ton Inverter","4 Years",74]],
       bad:[["1.5 Ton Rotary",[0,0,0],"Burnt winding"],["1.0 Ton Rotary",[1,0,0],"Low insulation resistance"],["2.0 Ton Scroll",[1,1,0],"Refrigerant leak"]],
       fn:["Pressure test","Holds 25 bar","Pressure drop"]},
 B002:{good:[["6 kg Induction","5 Years",84],["7 kg Induction","5 Years",81],["8 kg BLDC","4 Years",77],["6.5 kg Induction","4 Years",75],["7 kg BLDC","5 Years",79]],
       bad:[["6 kg Induction",[0,0,0],"Burnt winding"],["7 kg Induction",[1,1,0],"Bearing wear"],["8 kg BLDC",[1,0,0],"Shaft misalignment"]],
       fn:["No-load speed","1400 rpm","Unstable"]}}[batch.id];
  const pad=n=>"C"+String(n).padStart(3,"0");
  const mk=SPEC.good.map((m,i)=>({id:pad(i+1),name:`${batch.part} (${m[0]})`,tests:[1,1,1],shelf:m[1],storage:"15–25°C, <60% RH",life:m[2],result:1}));
  const sc=SPEC.bad.map((s,i)=>({id:pad(batch.good+i+1),name:`${batch.part} (${s[0]})`,tests:s[1],shelf:"–",storage:"–",life:0,result:0,defect:s[2]}));
  const done={mk:false,sc:false};
  const state={mk:1,sc:1,sel:null};

  /* ---- batch info & summary ---- */
  const conf=90+(batch.total%6);
  $("crumbId").textContent=batch.id;
  $("submitted").textContent=`Submitted ${batch.date} by ${batch.by}`;
  $("info").innerHTML=[["Batch ID",batch.id],["Product",batch.product],["Product Category",batch.category],["Total Components",batch.total],
    ["Submitted By",batch.by],["Submitted On",batch.date],["Facility","Pune Facility"]].map(r=>`<dt>${r[0]}</dt><dd>${r[1]}</dd>`).join("");
  $("nMk").textContent=batch.good;$("nSc").textContent=batch.bad;$("nTot").textContent=batch.total;$("nConf").textContent=conf+"%";
  $("cntMk").textContent=batch.good;$("cntSc").textContent=batch.bad;
  $("optMk").textContent=`${batch.good} components will be moved to the marketplace.`;
  $("optSc").textContent=`${batch.bad} components will be marked for scrap disposal.`;

  /* ---- tables ---- */
  const P=r=>`<span class="pill ${r?"pass":"fail"}">${r?"Pass":"Fail"}</span>`;
  function table(list,key,body,pg,total){
    const pages=Math.max(1,Math.ceil(list.length/PAGE)),p=Math.min(state[key],pages);state[key]=p;
    $(body).innerHTML=list.slice((p-1)*PAGE,p*PAGE).map(c=>`<tr class="${state.sel===c.id?"sel":""}"><td>${c.id}</td><td>${c.name}</td>
      <td>${P(c.tests[0])}</td><td>${P(c.tests[1])}</td><td>${P(c.tests[2])}</td><td>${c.shelf}</td><td>${c.storage}</td><td>${c.life}%</td>
      <td>${P(c.result)}</td><td><button class="btn sm" data-c="${c.id}" aria-label="View component ${c.id}">View</button></td></tr>`).join("")
      ||`<tr><td colspan="10" style="text-align:center;color:var(--muted)">No components in this group.</td></tr>`;
    renderPager($(pg),p,pages,list.length,PAGE,n=>{state[key]=n;draw()});
    $(body).querySelectorAll("button[data-c]").forEach(b=>b.onclick=()=>select(b.dataset.c));
  }
  function draw(){table(mk,"mk","mkRows","mkPager");table(sc,"sc","scRows","scPager")}

  /* ---- component details panel ---- */
  function select(cid){
    const c=[...mk,...sc].find(x=>x.id===cid);state.sel=cid;draw();
    document.querySelector(".layout").classList.remove("nopanel");$("panelToggle").textContent=">>";
    const t=c.tests,kv=a=>a.map(r=>`<dt>${r[0]}</dt><dd>${r[1]}</dd>`).join("");
    $("pbody").innerHTML=`<p><b>${c.id} – ${c.name}</b> ${P(c.result)}</p><p style="color:var(--muted);font-size:12.5px">${c.result?"Marketplace candidate":"Scrap candidate"}</p>
      <h3>Component information</h3><dl>${kv([["Part",batch.part],["Batch",batch.id],["Category",batch.category],["Technician","TECH-07"]])}</dl>
      <h3>Visual inspection ${P(t[0])}</h3><dl>${kv([["Physical damage",t[0]?"None":"Visible"],["Corrosion",t[0]?"None":"Present"]])}</dl>
      <h3>Electrical testing ${P(t[1])}</h3><dl>${kv([["Winding resistance",t[1]?"Within range":"Out of range"],["Insulation",t[1]?"Good":"Low"]])}</dl>
      <h3>Functional testing ${P(t[2])}</h3><dl>${kv([[SPEC.fn[0],t[2]?SPEC.fn[1]:SPEC.fn[2]]])}</dl>
      <h3>Lifecycle</h3><dl>${kv([["Shelf life",c.shelf],["Storage",c.storage],["Operational life",c.life+"%"]])}</dl>
      ${c.defect?`<h3>Defect found</h3><p style="font-size:13px">${c.defect}</p>`:""}`;
  }
  $("panelToggle").onclick=e=>{const l=document.querySelector(".layout"),n=l.classList.toggle("nopanel");
    e.currentTarget.textContent=n?"<<":">>";e.currentTarget.setAttribute("aria-expanded",!n)};

  /* ---- approval decisions ---- */
  function approve(k,btn,msg){
    if(!confirm(msg))return;
    done[k]=true;btn.disabled=true;btn.textContent="Approved";
    if(done.mk&&done.sc){
      addApproved(batch.id);$("status").className="pill approved";$("status").textContent="Approved";
      $("notice").classList.add("show");
    }else{$("status").textContent="Partially approved"}
  }
  $("okMk").onclick=e=>approve("mk",e.currentTarget,`Approve ${batch.good} components for the marketplace?`);
  $("okSc").onclick=e=>approve("sc",e.currentTarget,`Approve ${batch.bad} components for scrap disposal?`);
  draw();
}