const PAGE=10,st={q:"",sort:"id",cat:"",page:1};
const rows=document.getElementById("rows"),pager=document.getElementById("pager");
function render(){
  const done=getApproved();
  const all=BATCHES.filter(b=>!done.includes(b.id));
  document.getElementById("statPending").textContent=all.length;
  document.getElementById("statApproved").textContent=done.length;
  const q=st.q.toLowerCase();
  const list=all.filter(b=>(!st.cat||b.category===st.cat)&&(!q||[b.id,b.product,b.by].some(v=>v.toLowerCase().includes(q))));
  list.sort((a,b)=>st.sort==="total"?b.total-a.total:st.sort==="bad"?b.bad-a.bad:st.sort==="product"?a.product.localeCompare(b.product):a.id.localeCompare(b.id));
  const pages=Math.max(1,Math.ceil(list.length/PAGE));st.page=Math.min(st.page,pages);
  const slice=list.slice((st.page-1)*PAGE,st.page*PAGE);
  rows.innerHTML=slice.length?slice.map(b=>`<tr><td><b>${b.id}</b></td><td>${b.product}</td><td>${b.total}</td><td>${b.good}</td><td>${b.bad}</td>
    <td>${b.by}</td><td><span class="pill">Pending</span></td>
    <td><a class="btn sm" href="batch-review.html?id=${b.id}" aria-label="View batch ${b.id}">View</a></td></tr>`).join("")
    :`<tr><td class="empty" colspan="8">No batches match. Clear the search or change the filter.</td></tr>`;
  renderPager(pager,st.page,pages,list.length,PAGE,p=>{st.page=p;render()});
}
document.getElementById("q").oninput=e=>{st.q=e.target.value;st.page=1;render()};
document.getElementById("sort").onchange=e=>{st.sort=e.target.value;render()};
document.getElementById("cat").onchange=e=>{st.cat=e.target.value;st.page=1;render()};
render();