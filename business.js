// Qalam reference screens: local interactions, clearly separated from external integrations.
(() => {
 const $=id=>document.getElementById(id);
 const toast=message=>{const n=$("toast");if(!n)return;n.textContent=message;n.classList.add("show");clearTimeout(n._timer);n._timer=setTimeout(()=>n.classList.remove("show"),2600);};
 const openPage=page=>{if(typeof window.setPage==="function")window.setPage(page);};
 document.addEventListener("click",event=>{
  const button=event.target.closest("[data-open-page]");
  if(button){event.preventDefault();openPage(button.dataset.openPage);}
 });
 const knowledgeFile=$("knowledgeFile");
 knowledgeFile?.addEventListener("change",async event=>{
  const file=event.target.files?.[0];if(!file)return;
  let summary="تم اختيار "+file.name+". لا يدعم هذا الإصدار قراءة PDF وWord وExcel بعد.";
  if(["txt","csv","json","md"].includes(file.name.split(".").pop().toLowerCase())){try{const content=(await file.text()).slice(0,12000);localStorage.setItem("qalam_last_uploaded_text",content);localStorage.setItem("qalam_last_uploaded_name",file.name);summary="محتوى الملف:\n"+content;}catch{summary="تعذرت قراءة الملف النصي.";}}
  const items=(()=>{try{return JSON.parse(localStorage.getItem("qalam_uploaded_files")||"[]");}catch{return [];}})();
  items.unshift({name:file.name,type:file.type||"ملف",size:(file.size/1024).toFixed(1)+" KB",summary});
  localStorage.setItem("qalam_uploaded_files",JSON.stringify(items.slice(0,40)));
  const host=$("uploadedFileList");if(host){const row=document.createElement("button");row.type="button";row.className="reference-file-row";row.innerHTML="<span class='file-preview-pill'>معاينة</span><span class='file-row-copy'><b></b><small></small></span><span class='reference-file-icon'>▤</span>";row.querySelector("b").textContent=file.name;row.querySelector("small").textContent=(file.size/1024).toFixed(1)+" KB";row.dataset.fileName=file.name;row.dataset.fileSummary=summary;host.prepend(row);}
  $("filesEmptyState")?.setAttribute("hidden","hidden");toast("أُضيف "+file.name+" إلى القائمة.");event.target.value="";
 });
 $("emptyUploadButton")?.addEventListener("click",()=>knowledgeFile?.click());
 const modal=$("referenceModal");let currentSummary="";
 function showModal(title,body){currentSummary=body||"";if($("referenceModalTitle"))$("referenceModalTitle").textContent=title||"معاينة";if($("referenceModalBody"))$("referenceModalBody").textContent=body||"";if(modal)modal.hidden=false;}
 document.addEventListener("click",event=>{
  const projectButton=event.target.closest(".project-reference-card");
  if(projectButton){showModal(projectButton.querySelector("b")?.textContent||"تفاصيل المشروع","هذه بطاقة مشروع داخل المعاينة. يمكن ربط المهام والمستندات الخاصة به لاحقًا.");}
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
  items.forEach(item=>{const row=document.createElement("div");row.className="reference-record";row.innerHTML='<span class="record-status-check">✓</span><div class="reference-record-icon">▦</div><div class="reference-record-copy"><b></b><small></small></div>';row.querySelector("b").textContent=item.title;row.querySelector("small").textContent=item.time||"موعد أُضيف محليًا";host.appendChild(row);});
 }
 $("addScheduleItem")?.addEventListener("click",()=>{
  const title=prompt("اكتب عنوان الموعد");if(!title||!title.trim())return;
  const time=prompt("متى الموعد؟ (مثال: الخميس · 10:00 ص)")||"موعد جديد";
  let items=[];try{items=JSON.parse(localStorage.getItem(scheduleKey)||"[]");}catch{}
  items.unshift({title:title.trim(),time:time.trim()});localStorage.setItem(scheduleKey,JSON.stringify(items.slice(0,30)));renderScheduleExtras();toast("أُضيف الموعد على هذا الجهاز.");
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
  cb.addEventListener("change",()=>{update();saveTasks();});
  update();
 }
 function renderTaskRow(item,host){
  const row=document.createElement("label");row.className="task-reference-row";
  row.innerHTML='<input type="checkbox"><span><b></b><small></small></span><em></em>';
  row.querySelector("b").textContent=item.title||"مهمة";
  row.querySelector("small").textContent=item.due||"";
  row.querySelector("em").textContent=item.done?"مكتملة":"قيد التنفيذ";
  row.querySelector("input").checked=!!item.done;
  host.appendChild(row);bindTaskRow(row);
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
  saveTasks();input.value="";toast("أُضيفت المهمة إلى قائمتك على هذا الجهاز.");
 });
  const mailSearch=$("inboxSearch"),mailList=$("mailList");
 function filterMail(){const q=(mailSearch?.value||"").trim().toLocaleLowerCase();mailList?.querySelectorAll(".mail-reference-row").forEach(row=>row.hidden=!row.textContent.toLocaleLowerCase().includes(q));}
 mailSearch?.addEventListener("input",filterMail);
 document.querySelectorAll("[data-mail-filter]").forEach(button=>button.addEventListener("click",()=>{
  document.querySelectorAll("[data-mail-filter]").forEach(item=>item.classList.toggle("selected",item===button));
  const filter=button.dataset.mailFilter;mailList?.querySelectorAll(".mail-reference-row").forEach((row,index)=>row.hidden=(filter==="important"&&index!==0)||(filter==="unread"&&index===2));
 }));
 mailList?.addEventListener("click",event=>{
  const row=event.target.closest(".mail-reference-row");if(!row)return;
  localStorage.setItem("qalam_selected_mail",JSON.stringify({title:row.dataset.mailTitle||"رسالة",from:row.dataset.mailFrom||"مرسل",body:row.dataset.mailBody||""}));
  openPage("emailSummary");const title=$("mailDetailTitle"),from=$("mailDetailFrom"),body=$("mailDetailBody");
  const mail=JSON.parse(localStorage.getItem("qalam_selected_mail")||"{}");
  if(title)title.textContent=mail.title;if(from)from.textContent=mail.from;if(body)body.textContent=mail.body;
 });
 $("composeMailButton")?.addEventListener("click",()=>{
  const subject=prompt("موضوع الرسالة");if(!subject||!subject.trim())return;
  const body=prompt("محتوى الرسالة")||"";showModal("مسودة رسالة","الموضوع: "+subject.trim()+"\n\n"+body+"\n\nهذه مسودة محلية ولم يتم إرسالها.");
 });
 $("frontdeskToggle")?.addEventListener("change",event=>{
  const active=event.target.checked;const title=$("receptionStateTitle");const card=document.querySelector(".reception-state-card");
  if(title)title.textContent=active?"يعمل الآن":"متوقف";card?.classList.toggle("is-paused",!active);localStorage.setItem("qalam_frontdesk_preview",String(active));toast(active?"تم تشغيل وضع المعاينة.":"تم إيقاف وضع المعاينة.");
 });
 document.querySelectorAll(".connected-channel-pills span").forEach(pill=>pill.addEventListener("click",()=>toast("هذه القناة تحتاج ربط مزوّد خارجي ولم يتم تفعيلها بعد.")));
 $("customerMessageForm")?.addEventListener("submit",async event=>{
  event.preventDefault();const input=$("customerMessageInput"),value=input?.value.trim();if(!value)return;
  const host=$("customerConversationMessages");const user=document.createElement("div");user.className="client-bubble";user.textContent=value;host?.appendChild(user);input.value="";
  const waiting=document.createElement("div");waiting.className="qalam-bubble";waiting.textContent="يكتب Qalam…";host?.appendChild(waiting);host.scrollTop=host.scrollHeight;
  try{
   const history=[...host.querySelectorAll(".client-bubble,.qalam-bubble")].filter(node=>node!==waiting).map(node=>({role:node.classList.contains("client-bubble")?"user":"model",text:node.textContent||""})).slice(-14);
   const response=await fetch("/api/chat",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({message:value,messages:history,mode:"balanced"})});
   const data=await response.json();if(!response.ok)throw new Error(data.error||"تعذّر الحصول على الرد.");waiting.textContent=data.answer||"لم يصل رد من Qalam.";
  }catch(error){waiting.textContent="تعذّر الاتصال بالمساعد: "+error.message;}
  host.scrollTop=host.scrollHeight;
 });
 document.querySelectorAll("[data-call-control]").forEach(button=>button.addEventListener("click",()=>{
  button.classList.toggle("is-active");const state=button.classList.contains("is-active");const label={speaker:"مكبر الصوت",keypad:"لوحة الأرقام",mute:"كتم الصوت"}[button.dataset.callControl]||"التحكم";
  toast(label+(state?" — مفعّل في المعاينة":" — غير مفعّل"));
 }));
 // Restore user-created project cards and a previously opened email.
 const projectHost=$("projectsPage .extra-page-content");
 if(projectHost){
  let projects=[];try{projects=JSON.parse(localStorage.getItem("qalam_extra_projects_v1")||"[]");}catch{}
  projects.forEach(name=>{
   const card=document.createElement("button");card.className="project-reference-card";
   card.innerHTML='<span class="project-icon">◇</span><span><b></b><small>مشروع جديد</small><i><span style="width:0%"></span></i></span><em>0%</em>';
   card.querySelector("b").textContent=name;projectHost.appendChild(card);
  });
 }
 try{
  const savedMail=JSON.parse(localStorage.getItem("qalam_selected_mail")||"null");
  if(savedMail){
   if($("mailDetailTitle"))$("mailDetailTitle").textContent=savedMail.title||"";
   if($("mailDetailFrom"))$("mailDetailFrom").textContent=savedMail.from||"";
   if($("mailDetailBody"))$("mailDetailBody").textContent=savedMail.body||"";
  }
 }catch{}
 const receptionPref=localStorage.getItem("qalam_frontdesk_preview");
 if(receptionPref!==null&&$("frontdeskToggle")){
  $("frontdeskToggle").checked=receptionPref==="true";
  const active=$("frontdeskToggle").checked;
  if($("receptionStateTitle"))$("receptionStateTitle").textContent=active?"يعمل الآن":"متوقف";
  document.querySelector(".reception-state-card")?.classList.toggle("is-paused",!active);
 }
})();