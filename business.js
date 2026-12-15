// Qalam reference screens: local interactions, clearly separated from external integrations.
(() => {
 const $=id=>document.getElementById(id);
 const toast=message=>{const n=$("toast");if(!n)return;n.textContent=message;window.translateStaticInterface?.(document.documentElement.lang,n);n.classList.add("show");clearTimeout(n._timer);n._timer=setTimeout(()=>n.classList.remove("show"),2600);};
 const openPage=page=>{if(typeof window.setPage==="function")window.setPage(page);};
 const knowledgeFile=$("knowledgeFile");
 knowledgeFile?.addEventListener("change",async event=>{
  const file=event.target.files?.[0];if(!file)return;
  let summary="تم اختيار "+file.name+". لا يدعم هذا الإصدار قراءة PDF وWord وExcel بعد.";
  if(["txt","csv","json","md"].includes(file.name.split(".").pop().toLowerCase())){try{const content=(await file.text()).slice(0,12000);localStorage.setItem("qalam_last_uploaded_text",content);localStorage.setItem("qalam_last_uploaded_name",file.name);summary="محتوى الملف:\n"+content;}catch{summary="تعذرت قراءة الملف النصي.";}}
  const items=(()=>{try{return JSON.parse(localStorage.getItem("qalam_uploaded_files")||"[]");}catch{return [];}})();
  items.unshift({name:file.name,type:file.type||"ملف",size:(file.size/1024).toFixed(1)+" KB",summary});
  localStorage.setItem("qalam_uploaded_files",JSON.stringify(items.slice(0,40)));
  window.renderUploadedFiles?.();
  $("filesEmptyState")?.setAttribute("hidden","hidden");toast("أُضيف "+file.name+" إلى القائمة.");event.target.value="";
 });
 $("emptyUploadButton")?.addEventListener("click",()=>knowledgeFile?.click());
 const modal=$("referenceModal");let currentSummary="";
 function showModal(title,body){currentSummary=body||"";if($("referenceModalTitle"))$("referenceModalTitle").textContent=title||"معاينة";if($("referenceModalBody"))$("referenceModalBody").textContent=body||"";if(modal)modal.hidden=false;}
 document.addEventListener("click",event=>{
  const projectButton=event.target.closest(".project-reference-card");
  if(projectButton){showModal(projectButton.querySelector("b")?.textContent||"تفاصيل المشروع","هذا مشروع محفوظ محليًا على هذا الجهاز. إدارة المهام والملفات داخل المشروع غير متاحة بعد.");}
  const fileButton=event.target.closest(".reference-file-row");
  if(fileButton)showModal(fileButton.dataset.fileName||"معاينة الملف",fileButton.dataset.fileSummary||"لا يوجد ملخص متاح لهذا الملف.");
  if(event.target.closest("#closeReferenceModal")||event.target===modal){if(modal)modal.hidden=true;}
  if(event.target.closest("#sendModalToQalam")){
   if(!currentSummary){toast("لا يوجد محتوى لإرساله.");return;}
   modal.hidden=true;openPage("home");const input=$("messageInput");
   if(input)input.value="حلّل هذا الملف وقدم ملخصًا دقيقًا ونقاطًا مهمة:\n"+currentSummary;
   $("chatForm")?.requestSubmit();
  }
 });
 const scheduleKey="qalam_schedule_extra_v1";
 function renderScheduleExtras(){
  const host=$("scheduleExtraList");if(!host)return;host.innerHTML="";
  let items=[];try{items=JSON.parse(localStorage.getItem(scheduleKey)||"[]");}catch{}
  if(!items.length){const empty=document.createElement("div");empty.className="files-empty-state";empty.innerHTML="<b>لا توجد مواعيد بعد</b><p>أضف موعدك الأول من الحقول أعلاه.</p>";host.appendChild(empty);return;}
  items.forEach(item=>{const row=document.createElement("div");row.className="reference-record";row.innerHTML='<span class="reference-record-icon">▦</span><div class="reference-record-copy"><b></b><small></small></div>';row.querySelector("b").textContent=item.title;row.querySelector("small").textContent=item.time||"دون وقت محدد";host.appendChild(row);});window.translateStaticInterface?.(document);
 }
 $("scheduleForm")?.addEventListener("submit",event=>{
  event.preventDefault();const title=$("scheduleTitle")?.value.trim();if(!title)return;
  const time=$("scheduleTime")?.value.trim()||"دون وقت محدد";
  let items=[];try{items=JSON.parse(localStorage.getItem(scheduleKey)||"[]");}catch{}
  items.unshift({title,time});localStorage.setItem(scheduleKey,JSON.stringify(items.slice(0,30)));
  $("scheduleForm").reset();renderScheduleExtras();toast("تم حفظ الموعد على هذا الجهاز.");
 });
 renderScheduleExtras();
 const taskKey="qalam_tasks_v1";
 function saveTasks(){
  const rows=[...document.querySelectorAll("#taskList .task-reference-row")].map(row=>({
   title:row.querySelector("b")?.textContent||"",
   due:row.querySelector("small")?.textContent||"",
   done:row.querySelector('input[type="checkbox"]')?.checked||false
  }));
  localStorage.setItem(taskKey,JSON.stringify(rows));
 }
 function bindTaskRow(row){
  const cb=row.querySelector('input[type="checkbox"]');if(!cb)return;
  const update=()=>row.classList.toggle("completed",cb.checked);
  cb.addEventListener("change",()=>{update();saveTasks();renderManagerOverview();});
  update();
 }
 function renderTaskRow(item,host){
  host.querySelector(".files-empty-state")?.remove();
  const row=document.createElement("label");row.className="task-reference-row";
  row.innerHTML='<input type="checkbox"><span><b></b><small></small></span><em></em>';
  row.querySelector("b").textContent=item.title||"مهمة";
  row.querySelector("small").textContent=item.due||"";
  row.querySelector("em").textContent=item.done?"مكتملة":"قيد التنفيذ";
  row.querySelector("input").checked=!!item.done;
  host.appendChild(row);bindTaskRow(row);window.translateStaticInterface?.(document);
 }
 const taskHost=$("taskList");
 if(taskHost){
  let stored=[];try{stored=JSON.parse(localStorage.getItem(taskKey)||"[]");}catch{}
  if(Array.isArray(stored)&&stored.length){taskHost.innerHTML="";stored.forEach(item=>renderTaskRow(item,taskHost));}
  else taskHost.querySelectorAll(".task-reference-row").forEach(bindTaskRow);
 }
 $("newTaskForm")?.addEventListener("submit",event=>{
  event.preventDefault();const input=$("newTaskInput"),value=input.value.trim();if(!value)return;
  const row={title:value,due:"أُضيفت الآن",done:false};
  const host=$("taskList");if(host)renderTaskRow(row,host);
  saveTasks();input.value="";renderManagerOverview();toast("أُضيفت المهمة إلى قائمتك على هذا الجهاز.");
 });
 const draftsKey="qalam_local_mail_drafts_v1";
 const mailDraftList=$("mailDraftList"),draftModal=$("draftModal");
 function renderMailDrafts(){
  if(!mailDraftList)return;mailDraftList.innerHTML="";
  let drafts=[];try{drafts=JSON.parse(localStorage.getItem(draftsKey)||"[]");}catch{}
  if(!drafts.length){mailDraftList.innerHTML='<div class="files-empty-state"><b>لا توجد مسودات بعد</b><p>أنشئ مسودة لتجهيز رسالة ومراجعتها قبل إرسالها من بريدك لاحقًا.</p></div>';window.translateStaticInterface?.(document);return;}
  drafts.forEach(draft=>{
   const row=document.createElement("button");row.type="button";row.className="mail-reference-row";
   row.innerHTML='<span class="mail-avatar">✉</span><span><b></b><small></small></span><time>مسودة</time>';
   row.querySelector("b").textContent=draft.subject;
   row.querySelector("small").textContent=(draft.body||"").slice(0,100)||"لا يوجد نص للرسالة بعد";
   row.addEventListener("click",()=>{
    localStorage.setItem("qalam_selected_mail",JSON.stringify({title:draft.subject,from:"مسودة محفوظة محليًا",body:draft.body||""}));
    openPage("emailSummary");
    if($("mailDetailTitle"))$("mailDetailTitle").textContent=draft.subject;
    if($("mailDetailFrom"))$("mailDetailFrom").textContent=document.documentElement.lang==="fr"?"Brouillon enregistré localement":document.documentElement.lang==="en"?"Draft saved locally":"مسودة محفوظة محليًا";
    if($("mailDetailBody"))$("mailDetailBody").textContent=draft.body||"";
   });
   mailDraftList.appendChild(row);
  });
  window.translateStaticInterface?.(document);
 }
 function closeDraftModal(){if(draftModal)draftModal.hidden=true;}
 $("composeMailButton")?.addEventListener("click",()=>{
  $("draftForm")?.reset();if(draftModal)draftModal.hidden=false;$("draftSubject")?.focus();
 });
 $("closeDraftModal")?.addEventListener("click",closeDraftModal);
 $("cancelDraft")?.addEventListener("click",closeDraftModal);
 draftModal?.addEventListener("click",event=>{if(event.target===draftModal)closeDraftModal();});
 $("draftForm")?.addEventListener("submit",event=>{
  event.preventDefault();const subject=$("draftSubject")?.value.trim(),body=$("draftBody")?.value.trim()||"";
  if(!subject)return;
  let drafts=[];try{drafts=JSON.parse(localStorage.getItem(draftsKey)||"[]");}catch{}
  drafts.unshift({id:Date.now().toString(36),subject,body,updated:Date.now()});
  localStorage.setItem(draftsKey,JSON.stringify(drafts.slice(0,50)));
  closeDraftModal();renderMailDrafts();toast("تم حفظ المسودة على هذا الجهاز.");
 });
 renderMailDrafts();
 $("frontdeskToggle").checked=receptionPref==="true";
  const active=$("frontdeskToggle").checked;
  if($("receptionStateTitle"))$("receptionStateTitle").textContent=active?"المعاينة تعمل":"المعاينة متوقفة";
  document.querySelector(".reception-state-card")?.classList.toggle("is-paused",!active);
 }
})();