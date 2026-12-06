(() => {
  "use strict";
  const KEY="inventory", $=id=>document.getElementById(id);
  const fields=["partNumber","partName","category","description","imageUrl","recoverySource","recoveryDate","sourceMachine","certificationStatus","certificationDate","inspector","quantity","reservedQty","warehouse","rack","shelf","bin","price","status"];
  const read=()=>{try{return JSON.parse(localStorage.getItem(KEY)||"[]")}catch{return []}};
  const write=data=>localStorage.setItem(KEY,JSON.stringify(data));
  const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  function toast(message){const el=$("toast");el.textContent=message;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),2600)}
  function setError(id,message){$(id+"Error").textContent=message}
  function clearErrors(){["partNumber","partName","category","recoverySource","certificationStatus","quantity","reservedQty","warehouse","price"].forEach(id=>setError(id,""))}
  function getForm(){const obj={};fields.forEach(id=>obj[id]=$(id).value.trim());obj.quantity=Number(obj.quantity);obj.reservedQty=Number(obj.reservedQty||0);obj.price=Number(obj.price);obj.availableQty=obj.quantity-obj.reservedQty;return obj}
  function validate(data,id){
    clearErrors();let valid=true;const all=read();
    if(!data.partNumber){setError("partNumber","Part number is required.");valid=false}
    else if(all.some(p=>p.partNumber.toLowerCase()===data.partNumber.toLowerCase()&&p.id!==id)){setError("partNumber","This part number already exists.");valid=false}
    if(!data.partName){setError("partName","Part name is required.");valid=false}
    if(!data.category){setError("category","Select a category.");valid=false}
    if(!data.recoverySource){setError("recoverySource","Select a recovery source.");valid=false}
    if(!data.certificationStatus){setError("certificationStatus","Certification status is required.");valid=false}
    if(!Number.isInteger(data.quantity)||data.quantity<=0){setError("quantity","Quantity must be a whole number greater than zero.");valid=false}
    if(!Number.isInteger(data.reservedQty)||data.reservedQty<0||data.reservedQty>data.quantity){setError("reservedQty","Reserved quantity must be between zero and total quantity.");valid=false}
    if(!data.warehouse){setError("warehouse","Warehouse is required.");valid=false}
    if(!Number.isFinite(data.price)||data.price<=0){setError("price","Price must be greater than zero.");valid=false}
    if(data.imageUrl&&!/^https?:\/\/.+/i.test(data.imageUrl)){toast("Image URL must start with http:// or https://");valid=false}
    return valid;
  }
  function fill(record){
    fields.forEach(id=>$(id).value=record[id]??(id==="reservedQty"?0:id==="status"?"Available":""));
    $("recordId").value=record.id;$("pageTitle").textContent="Edit spare part";$("saveButton").textContent="Update inventory record";
  }
  function init(){
    const id=new URLSearchParams(location.search).get("id");
    const record=id?read().find(p=>p.id===id):null;
    if(id&&!record){toast("Inventory record not found.");}
    if(record)fill(record);
    $("inventoryForm").addEventListener("submit",e=>{
      e.preventDefault();const data=getForm(),recordId=$("recordId").value;
      if(!validate(data,recordId))return;
      const records=read(),existing=records.find(p=>p.id===recordId);
      if(data.certificationStatus!=="Certified")data.status="Inactive";
      else if(data.status!=="Inactive")data.status=data.availableQty<=0?"Out of Stock":data.availableQty<=3?"Low Stock":"Available";
      const now=new Date().toISOString();
      if(existing){Object.assign(existing,data,{updatedAt:now});write(records);toast("Inventory record updated successfully.");}
      else{const nextId="INV"+String(Math.max(0,...records.map(p=>Number(String(p.id).replace(/\D/g,""))||0))+1).padStart(3,"0");records.push({id:nextId,...data,updatedAt:now});write(records);toast("Spare part added to inventory.");}
      setTimeout(()=>location.href="inventory-view.html",700);
    });
    $("certificationStatus").addEventListener("change",()=>{
      if($("certificationStatus").value!=="Certified"){$("certNotice").innerHTML="This part will be saved as <strong>Inactive</strong> and will not be available for resale."}
      else{$("certNotice").innerHTML="A part must be marked <strong>Certified</strong> before it can be set to Available for resale."}
    });
  }
  init();
})();