/* ReCirc – shared data and behaviour */
const BATCHES=[
 {id:"B001",product:"AC Compressors",part:"AC Compressor",category:"Home Appliances",total:8,good:5,bad:3,by:"QE001",date:"01-Dec-2026 10:24 AM"},
 {id:"B002",product:"Washing Machine Motors",part:"Washing Machine Motor",category:"Home Appliances",total:8,good:5,bad:3,by:"QE003",date:"01-Dec-2026 11:10 AM"}];
const KEY="recirc.approved";
function getApproved(){try{return JSON.parse(localStorage.getItem(KEY))||[]}catch(e){return[]}}
function addApproved(id){try{const a=getApproved();if(!a.includes(id))a.push(id);localStorage.setItem(KEY,JSON.stringify(a))}catch(e){}}

/* Pagination helper: returns buttons markup inside el */
function renderPager(el,page,pages,total,size,onGo){
  const from=total?(page-1)*size+1:0,to=Math.min(page*size,total);
  let h=`<span class="count">Showing ${from}–${to} of ${total}</span><button aria-label="Previous page" ${page<=1?"disabled":""} data-p="${page-1}">&lsaquo;</button>`;
  for(let p=1;p<=pages;p++)h+=`<button class="${p===page?"on":""}" data-p="${p}">${p}</button>`;
  h+=`<button aria-label="Next page" ${page>=pages?"disabled":""} data-p="${page+1}">&rsaquo;</button>`;
  el.innerHTML=h;
  el.querySelectorAll("button[data-p]").forEach(b=>b.onclick=()=>onGo(+b.dataset.p));
}

/* Sidebar collapse */
document.getElementById("collapseBtn")?.addEventListener("click",e=>{
  const c=document.querySelector(".app").classList.toggle("collapsed");
  e.currentTarget.textContent=c?">>":"<<";e.currentTarget.setAttribute("aria-expanded",!c);
});