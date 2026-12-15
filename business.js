// Qalam product screens: small, explicit interactions for the prototype UI.
(() => {
 const $ = (id) => document.getElementById(id);
 const filters = $("inboxFilters");
 const list = $("inboxList");
 const search = $("inboxSearch");
 let activeFilter = "all";
 function filterInbox(){
  if(!list) return;
  const q=(search?.value||"").trim().toLocaleLowerCase();
  list.querySelectorAll(".inbox-item").forEach(item=>{
   const matchesFilter=activeFilter==="all"||item.dataset.kind===activeFilter;
   const matchesText=(item.dataset.title||"").toLocaleLowerCase().includes(q)||item.textContent.toLocaleLowerCase().includes(q);
   item.hidden=!(matchesFilter&&matchesText);
  });
 }
 filters?.addEventListener("click",e=>{
  const button=e.target.closest("[data-filter]");
  if(!button)return;
  activeFilter=button.dataset.filter;
  filters.querySelectorAll("button").forEach(b=>b.classList.toggle("selected",b===button));
  filterInbox();
 });
 search?.addEventListener("input",filterInbox);
 list?.addEventListener("click",e=>{
  const item=e.target.closest(".inbox-item");
  if(!item)return;
  list.querySelectorAll(".inbox-item").forEach(b=>b.classList.toggle("selected",b===item));
  const title=$("customerChatTitle");
  const name=$("customerChatName");
  if(title)title.textContent=item.dataset.title||"تفاصيل المحادثة";
  if(name)name.textContent=item.dataset.title||"عميل";
  if(typeof window.setPage==="function") window.setPage("conversation");
 });
 $("takeConversation")?.addEventListener("click",()=>{
  const status=$("takeStatus");
  if(status)status.textContent="تم تفعيل وضع الاستلام في هذه المعاينة فقط.";
  const btn=$("takeConversation");
  btn.textContent="المحادثة تحت مراجعتك";
  btn.disabled=true;
 });
 $("frontdeskToggle")?.addEventListener("click",e=>{
  const b=e.currentTarget;
  const stopped=b.dataset.stopped==="true";
  b.dataset.stopped=String(!stopped);
  b.textContent=stopped?"إيقاف المعاينة":"تشغيل المعاينة";
  const label=document.querySelector(".frontdesk-status b");
  if(label)label.textContent=stopped?"وضع المعاينة":"المعاينة متوقفة";
  const dot=document.querySelector(".status-dot");
  if(dot)dot.style.background=stopped?"#76d5a5":"#e7a46d";
 });
 $("knowledgeUpload")?.addEventListener("click",()=>$("knowledgeFile")?.click());
 $("knowledgeFile")?.addEventListener("change",e=>{
  const f=e.target.files?.[0];
  if(f){
   const note=document.querySelector(".upload-zone small");
   if(note)note.textContent="تم اختيار "+f.name+" — لم يتم رفعه أو تحليله بعد.";
  }
 });
 document.querySelectorAll("[data-open-page]").forEach(button=>button.addEventListener("click",()=>{ if(typeof window.setPage==="function") window.setPage(button.dataset.openPage); }));
 document.querySelectorAll("[data-page]").forEach(button=>{
  button.addEventListener("click",()=>{
   document.querySelectorAll(".mobile-nav-item").forEach(item=>item.classList.toggle("active",item.dataset.page===button.dataset.page));
  });
 });
})();
