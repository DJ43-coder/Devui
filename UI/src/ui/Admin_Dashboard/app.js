const datasets = {
  returned: {
    title: "Returned Batches",
    description: "Track received return batches and coordinate their next processing stage.",
    tableTitle: "Returned Batches",
    tableDescription: "List of received return batches and their current status.",
    total: "248",
    kpis: [["Total Batches","248","▣"],["Pending Assignment","36","◷"],["In Progress","120","◌"],["Completed","92","✓"]],
    headers: ["Batch ID","Received Date","Quantity Returned","Region","Assigned Technicians","Status","Actions"],
    statuses: ["Pending Assignment","In Progress","Completed","In Progress","Pending Assignment"],
    rows: [
      ["RB-1001","01-Dec-26","45 Type B · Washing Machines","West","A. Sharma, P. Rao","Pending Assignment"],
      ["RB-1002","01-Dec-26","32 Type A · Washing Machines","North","R. Singh","In Progress"],
      ["RB-1003","02-Dec-26","60 Type B · Air Conditioners","South","K. Patel, T. Shah","Completed"],
      ["RB-1004","02-Dec-26","28 Type C · Washing Machines","East","M. Gupta","In Progress"],
      ["RB-1005","03-Dec-26","41 Type A · Air Conditioners","West","S. Kumar","Pending Assignment"]
    ],
    filterStatuses:["Pending Assignment","Assigned","In Progress","Completed"],
    searchFields:[0,2,4]
  },
  dismantling: {
    title:"Dismantling", description:"Track assigned technicians, dismantling progress and extracted spare parts.",
    tableTitle:"Dismantling Records", tableDescription:"Monitor appliance dismantling and record recovered components.", total:"248",
    kpis:[["Total Assigned","248","⚒"],["In Progress","120","◌"],["Completed","92","✓"],["Pending","36","◷"]],
    headers:["Batch ID","Product Name","Quantity","Assigned Technician","Assignment Date","Dismantling Status","Extracted Parts","Actions"],
    rows:[
      ["DB001","Washing Machine","45","A. Sharma","01-Dec","Pending","—","View"],
      ["DB002","Air Conditioner","30","R. Singh","02-Dec","In Progress","Copper 40kg","View"],
      ["DB003","Washing Machine","20","K. Patel","02-Dec","Completed","Motors 20","View"],
      ["DB004","Air Conditioner","18","T. Shah","03-Dec","Pending","—","View"],
      ["DB005","Washing Machine","50","M. Gupta","03-Dec","In Progress","Panels 12","View"]
    ], filterStatuses:["Pending","In Progress","Completed"], searchFields:[0,1,3,6]
  },
  quality: {
    title:"Quality Testing", description:"Review the condition and usability of spare parts recovered during dismantling.",
    tableTitle:"Quality Testing Records", tableDescription:"Test individual spare parts and record their inspection results.", total:"248",
    kpis:[["Total Parts Tested","248","▤"],["Passed (Usable)","150","✓"],["Failed (Unusable)","58","×"],["Pending Test","40","◷"]],
    headers:["Test ID","Batch ID","Part ID","Part Name","Product Name","Tested By","Tested Date","Test Result","Actions"],
    rows:[
      ["QT001","B101","P501","Compressor","Air Conditioner","A. Sharma","01-Dec","Passed","View"],
      ["QT002","B102","P502","Motor","Washing Machine","R. Singh","01-Dec","Failed","View"],
      ["QT003","B103","P503","Fan","Air Conditioner","K. Patel","02-Dec","Pending","View"],
      ["QT004","B104","P504","Pump","Washing Machine","T. Shah","02-Dec","Passed","View"],
      ["QT005","B105","P505","Control Board","Air Conditioner","M. Gupta","03-Dec","Failed","View"]
    ], filterStatuses:["Passed","Failed","Pending"], searchFields:[0,1,2,3,4]
  },
  classification: {
    title:"Classification", description:"Review tested spare parts and approve them for resale or scrap.",
    tableTitle:"Spare Part Classification", tableDescription:"Track senior engineer decisions and final classification outcomes.", total:"248",
    kpis:[["Total Parts Reviewed","248","▤"],["Pending Approval","52","◷"],["Approved Resale","150","✓"],["Marked as Scrap","46","×"]],
    headers:["Part ID","Batch ID","Part Name","Product Category","Quality","Test Result","Classification","Decision","Approved By","Approved Date","Actions"],
    rows:[
      ["P501","B101","Compressor","AC","A","Passed","Reviewed","Approved Resale","S. Engineer","01-Dec","View"],
      ["P502","B102","Motor","Washing Machine","C","Failed","Reviewed","Scrap","S. Engineer","01-Dec","View"],
      ["P503","B103","Fan","AC","B","Passed","Pending","Pending","—","—","View"],
      ["P504","B104","Pump","Washing Machine","A","Passed","Reviewed","Approved Resale","S. Engineer","02-Dec","View"],
      ["P505","B105","Control Board","AC","D","Failed","Reviewed","Scrap","S. Engineer","03-Dec","View"]
    ], filterStatuses:["Pending","Approved Resale","Scrap"], searchFields:[0,1,2,3]
  }
};
let currentPage = "returned";
const $ = id => document.getElementById(id);
function statusClass(value){
  const s=String(value).toLowerCase();
  if(s.includes("pending")) return "pending";
  if(s.includes("progress")) return "progress";
  if(s.includes("complete")) return "complete";
  if(s.includes("passed") || s.includes("resale")) return "passed";
  if(s.includes("failed") || s.includes("scrap")) return "failed";
  if(s.includes("assigned")) return "assigned";
  return "neutral";
}
function render(page){
  currentPage=page;
  const d=datasets[page];
  $("page-title").textContent=d.title;
  $("breadcrumb-current").textContent=d.title;
  $("page-description").textContent=d.description;
  $("table-title").textContent=d.tableTitle;
  $("table-description").textContent=d.tableDescription;
  $("record-count").textContent=d.total+" total records";
  document.querySelectorAll("[data-page]").forEach(el=>{
    el.classList.toggle("active",el.classList.contains("stage-tab") && el.dataset.page===page);
    el.classList.toggle("selected",el.classList.contains("sub-link") && el.dataset.page===page);
  });
  $("kpi-grid").innerHTML=d.kpis.map(([label,value,icon])=>`<article class="kpi-card"><div class="kpi-icon">${icon}</div><div><div class="kpi-label">${label}</div><div class="kpi-value">${value}</div></div></article>`).join("");
  $("table-head").innerHTML="<tr>"+d.headers.map(h=>`<th>${h}</th>`).join("")+"</tr>";
  $("status-filter").innerHTML='<option value="">All Statuses</option>'+d.filterStatuses.map(s=>`<option>${s}</option>`).join("");
  $("search-input").value=""; $("category-filter").value=""; $("date-filter").value="";
  renderRows();
}
function renderRows(){
  const d=datasets[currentPage], query=$("search-input").value.toLowerCase(), status=$("status-filter").value, category=$("category-filter").value;
  const rows=d.rows.filter(row=>{
    const matchesSearch=!query || d.searchFields.some(i=>String(row[i]??"").toLowerCase().includes(query));
    const matchesStatus=!status || row.some(v=>String(v)===status);
    const matchesCategory=!category || row.some(v=>String(v).toLowerCase().includes(category.toLowerCase()));
    return matchesSearch&&matchesStatus&&matchesCategory;
  });
  $("table-body").innerHTML=rows.map(row=>"<tr>"+d.headers.map((header,i)=>{
    const value=row[i] ?? "";
    const isStatus=/status|result|decision/i.test(header) && value!=="—";
    if(header==="Actions") return `<td><button class="action-link" data-view="${row[0]}">View</button></td>`;
    return `<td>${isStatus && value ? `<span class="status ${statusClass(value)}">${value}</span>`:value}</td>`;
  }).join("")+"</tr>").join("") || `<tr><td colspan="${d.headers.length}" class="empty">No matching records found.</td></tr>`;
  $("showing-text").textContent=`Showing ${rows.length?1:0}–${rows.length} of ${d.total} records`;
}
document.querySelectorAll("[data-page]").forEach(el=>el.addEventListener("click",()=>render(el.dataset.page)));
["search-input","status-filter","category-filter","date-filter"].forEach(id=>$(id).addEventListener(id==="search-input"?"input":"change",renderRows));
$("table-body").addEventListener("click",e=>{const b=e.target.closest("[data-view]");if(b) b.blur();});
render("returned");