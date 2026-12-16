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
  if(!Array.isArray(items))items=[];
  items.unshift({name:file.name,type:file.type||"ملف",size:(file.size/1024).toFixed(1)+" KB",summary});
  localStorage.setItem("qalam_uploaded_files",JSON.stringify(items.slice(0,40)));
  window.renderUploadedFiles?.();
  $("filesEmptyState")?.setAttribute("hidden","hidden");toast("أُضيف "+file.name+" إلى القائمة.");event.target.value="";
 });
 $("emptyUploadButton")?.addEventListener("click",()=>knowledgeFile?.click());
 const modal=$("referenceModal");let currentSummary="";
 function showModal(title,body,localizeBody=false){currentSummary=body||"";if($("referenceModalTitle"))$("referenceModalTitle").textContent=window.translateQalamText?.(title||"معاينة")||title||"معاينة";if($("referenceModalBody"))$("referenceModalBody").textContent=localizeBody?(window.translateQalamText?.(body)||body):(body||"");if(modal)modal.hidden=false;window.translateStaticInterface?.(document);}
 document.addEventListener("click",event=>{
  const projectDelete=event.target.closest(".project-delete");
  if(projectDelete){
   event.preventDefault();event.stopPropagation();
   const projects=(()=>{try{const value=JSON.parse(localStorage.getItem("qalam_extra_projects_v1")||"[]");return Array.isArray(value)?value:[];}catch{return [];}})();
   const index=Number(projectDelete.dataset.projectIndex);
   if(Number.isInteger(index)&&index>=0&&index<projects.length){projects.splice(index,1);localStorage.setItem("qalam_extra_projects_v1",JSON.stringify(projects));renderProjects();renderManagerOverview();toast("تم حذف المشروع من هذا الجهاز.");}
   return;
  }
  const fileDelete=event.target.closest(".reference-file-delete");
  if(fileDelete){
   event.preventDefault();event.stopPropagation();
   const files=(()=>{try{const value=JSON.parse(localStorage.getItem("qalam_uploaded_files")||"[]");return Array.isArray(value)?value:[];}catch{return [];}})();
   const index=Number(fileDelete.dataset.fileIndex);
   if(Number.isInteger(index)&&index>=0&&index<files.length){files.splice(index,1);localStorage.setItem("qalam_uploaded_files",JSON.stringify(files));window.renderUploadedFiles?.();window.renderQalamDashboard?.();toast("تمت إزالة الملف من القائمة المحلية.");}
   return;
  }
  const projectButton=event.target.closest(".project-open");
  if(projectButton){const projectName=projectButton.querySelector("b")?.textContent||"مشروع جديد";showModal("مشروع: "+projectName,"ساعدني في تنظيم مشروع باسم: "+projectName+". أنشئ هدفًا واضحًا، ومراحل العمل، والمهام، والأولويات، والجدول الزمني، والمخرجات المطلوبة. اسألني عن التفاصيل الناقصة قبل افتراضها.");}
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
  if(!Array.isArray(items))items=[];
  if(!items.length){const empty=document.createElement("div");empty.className="files-empty-state";empty.innerHTML="<b>لا توجد مواعيد بعد</b><p>أضف موعدك الأول من الحقول أعلاه.</p>";host.appendChild(empty);window.translateStaticInterface?.(document);return;}
  items.forEach((item,index)=>{
   const row=document.createElement("div");row.className="reference-record";
   const icon=document.createElement("span");icon.className="reference-record-icon";icon.textContent="▦";
   const copy=document.createElement("div");copy.className="reference-record-copy";
   const title=document.createElement("b");title.textContent=item.title||"موعد";
   const time=document.createElement("small");time.textContent=item.time||"دون وقت محدد";
   const remove=document.createElement("button");remove.type="button";remove.className="schedule-delete";remove.textContent="حذف";remove.setAttribute("aria-label","حذف الموعد");
   remove.addEventListener("click",()=>{
    const current=(()=>{try{const value=JSON.parse(localStorage.getItem(scheduleKey)||"[]");return Array.isArray(value)?value:[];}catch{return [];}})();
    current.splice(index,1);localStorage.setItem(scheduleKey,JSON.stringify(current));renderScheduleExtras();toast("تم حذف الموعد.");
   });
   copy.append(title,time);row.append(icon,copy,remove);host.appendChild(row);
  });window.translateStaticInterface?.(document);
 }
 $("scheduleForm")?.addEventListener("submit",event=>{
  event.preventDefault();const title=$("scheduleTitle")?.value.trim();if(!title)return;
  const time=$("scheduleTime")?.value.trim()||"دون وقت محدد";
  let items=[];try{items=JSON.parse(localStorage.getItem(scheduleKey)||"[]");}catch{}
  if(!Array.isArray(items))items=[];
  items.unshift({id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),title,time});localStorage.setItem(scheduleKey,JSON.stringify(items.slice(0,30)));
  $("scheduleForm").reset();renderScheduleExtras();toast("تم حفظ الموعد على هذا الجهاز.");
 });
 renderScheduleExtras();
 const taskKey="qalam_tasks_v1";
 function saveTasks(){
  const rows=[...document.querySelectorAll("#taskList .task-reference-row")].map(row=>({
   id:row.dataset.taskId||Date.now().toString(36)+Math.random().toString(36).slice(2,6),
   title:row.querySelector("b")?.textContent||"",
   due:row.querySelector("small")?.textContent||"",
   done:row.querySelector('input[type="checkbox"]')?.checked||false
  }));
  localStorage.setItem(taskKey,JSON.stringify(rows));
 }
 function bindTaskRow(row){
  const cb=row.querySelector('input[type="checkbox"]');if(!cb)return;
  const update=()=>{row.classList.toggle("completed",cb.checked);const status=row.querySelector("em");if(status)status.textContent=cb.checked?(document.documentElement.lang==="en"?"Completed":document.documentElement.lang==="fr"?"Terminée":"مكتملة"):(document.documentElement.lang==="en"?"In progress":document.documentElement.lang==="fr"?"En cours":"قيد التنفيذ");};
  cb.addEventListener("change",()=>{update();saveTasks();renderManagerOverview();});
  row.querySelector(".task-delete")?.addEventListener("click",()=>{
   row.remove();saveTasks();
   if(!document.querySelector("#taskList .task-reference-row")){
    const empty=document.createElement("div");empty.className="files-empty-state";empty.innerHTML="<b>لا توجد مهام بعد</b><p>أضف أول مهمة من الحقل أعلاه.</p>";$("taskList")?.appendChild(empty);
   }
   renderManagerOverview();toast("تم حذف المهمة.");
  });
  update();
 }
 function renderTaskRow(item,host){
  host.querySelector(".files-empty-state")?.remove();
  const row=document.createElement("div");row.className="task-reference-row";row.dataset.taskId=item.id||Date.now().toString(36)+Math.random().toString(36).slice(2,6);
  row.innerHTML='<input type="checkbox"><span><b></b><small></small></span><em></em><button type="button" class="task-delete" aria-label="حذف المهمة">×</button>';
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
  const row={id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),title:value,due:"أُضيفت الآن",done:false};
  const host=$("taskList");if(host)renderTaskRow(row,host);
  saveTasks();input.value="";renderManagerOverview();toast("أُضيفت المهمة إلى قائمتك على هذا الجهاز.");
 });
  const draftsKey="qalam_local_mail_drafts_v1";
  const mailDraftList=$("mailDraftList"),draftModal=$("draftModal");
  function renderMailDrafts(){
   if(!mailDraftList)return;mailDraftList.innerHTML="";
   let drafts=[];try{drafts=JSON.parse(localStorage.getItem(draftsKey)||"[]");}catch{}
   if(!Array.isArray(drafts))drafts=[];
   if(!drafts.length){mailDraftList.innerHTML='<div class="files-empty-state"><b>لا توجد مسودات بعد</b><p>أنشئ مسودة لتجهيز رسالة ومراجعتها قبل إرسالها من بريدك لاحقًا.</p></div>';window.translateStaticInterface?.(document);return;}
   drafts.forEach(draft=>{
    const row=document.createElement("div");row.className="mail-reference-row";
    const open=document.createElement("button");open.type="button";open.className="mail-open-draft";
    open.innerHTML='<span class="mail-avatar">✉</span><span><b></b><small></small></span><time>مسودة</time>';
    open.querySelector("b").textContent=draft.subject;
    open.querySelector("small").textContent=(draft.body||"").slice(0,100)||(document.documentElement.lang==="en"?"No message text yet":document.documentElement.lang==="fr"?"Aucun texte dans le message":"لا يوجد نص للرسالة بعد");
    open.querySelector("time").textContent=document.documentElement.lang==="fr"?"Brouillon":document.documentElement.lang==="en"?"Draft":"مسودة";
    open.addEventListener("click",()=>{
     localStorage.setItem("qalam_selected_mail",JSON.stringify({title:draft.subject,from:"مسودة محفوظة محليًا",body:draft.body||""}));
     openPage("emailSummary");
     if($("mailDetailTitle"))$("mailDetailTitle").textContent=draft.subject;
     if($("mailDetailFrom"))$("mailDetailFrom").textContent=document.documentElement.lang==="fr"?"Brouillon enregistré localement":document.documentElement.lang==="en"?"Draft saved locally":"مسودة محفوظة محليًا";
     if($("mailDetailBody"))$("mailDetailBody").textContent=draft.body||"";
    });
    const remove=document.createElement("button");remove.type="button";remove.className="mail-delete-draft";remove.textContent="×";remove.setAttribute("aria-label","حذف المسودة");
    remove.addEventListener("click",()=>{
     let current=[];try{current=JSON.parse(localStorage.getItem(draftsKey)||"[]");}catch{}
     if(!Array.isArray(current))current=[];
     current=current.filter(item=>item.id!==draft.id);localStorage.setItem(draftsKey,JSON.stringify(current));renderMailDrafts();toast("تم حذف المسودة.");
    });
    row.append(open,remove);mailDraftList.appendChild(row);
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
   if(!Array.isArray(drafts))drafts=[];
   drafts.unshift({id:Date.now().toString(36),subject,body,updated:Date.now()});
   localStorage.setItem(draftsKey,JSON.stringify(drafts.slice(0,50)));
   closeDraftModal();renderMailDrafts();toast("تم حفظ المسودة على هذا الجهاز.");
  });
  renderMailDrafts();
  $("frontdeskToggle")?.addEventListener("change",event=>{
  const active=event.target.checked;const title=$("receptionStateTitle");const card=document.querySelector(".reception-state-card");
  if(title)title.textContent=active?"المعاينة تعمل":"المعاينة متوقفة";card?.classList.toggle("is-paused",!active);localStorage.setItem("qalam_frontdesk_preview",String(active));toast(active?"تم تشغيل وضع المعاينة.":"تم إيقاف وضع المعاينة.");
 });
 document.querySelectorAll(".connected-channel-pills span").forEach(pill=>pill.addEventListener("click",()=>toast("هذه القناة تحتاج ربط مزوّد خارجي ولم يتم تفعيلها بعد.")));
 // Customer conversation is a local demo; messages persist on this device only.
 const customerChatKey="qalam_customer_demo_chat_v1";
 const customerHost=$("customerConversationMessages");
 let customerMessages=[];
 try{const saved=JSON.parse(localStorage.getItem(customerChatKey)||"[]");if(Array.isArray(saved))customerMessages=saved;}catch{}
 function renderCustomerMessages(){
  if(!customerHost)return;customerHost.innerHTML="";
  if(!customerMessages.length){const note=document.createElement("p");note.className="prototype-note";note.textContent="لا توجد رسائل بعد. اكتب رسالة اختبار لتجربة رد Qalam.";customerHost.appendChild(note);window.translateStaticInterface?.(document);return;}
  customerMessages.forEach(m=>{const el=document.createElement("div");el.className=m.role==="user"?"client-bubble":"qalam-bubble";el.textContent=m.text;customerHost.appendChild(el);});
  customerHost.scrollTop=customerHost.scrollHeight;
 }
 renderCustomerMessages();
 $("customerMessageForm")?.addEventListener("submit",async event=>{
  event.preventDefault();const input=$("customerMessageInput"),value=input?.value.trim();if(!value)return;
  customerMessages.push({role:"user",text:value,at:Date.now()});
  input.value="";localStorage.setItem(customerChatKey,JSON.stringify(customerMessages));renderCustomerMessages();
  const waiting={role:"assistant",text:document.documentElement.lang==="en"?"Qalam is typing…":document.documentElement.lang==="fr"?"Qalam écrit…":"يكتب Qalam…",at:Date.now()};customerMessages.push(waiting);renderCustomerMessages();
  try{
   const history=customerMessages.slice(0,-1).slice(-14).map(m=>({role:m.role==="user"?"user":"model",text:m.text}));
   const response=await fetch("/api/chat",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({message:value,messages:history,mode:"balanced",customInstructions:"أنت مساعد استقبال تجريبي. لا تشخّص ولا تصف علاجًا ولا تطلب بيانات صحية حساسة. أحل أي سؤال طبي أو حالة عاجلة إلى موظف العيادة."})});
   const data=await response.json();if(!response.ok)throw new Error(data.error||"تعذّر الحصول على الرد.");
   waiting.text=data.answer||"لم يصل رد من Qalam.";
  }catch(error){waiting.text="تعذّر الاتصال بالمساعد: "+error.message;}
  localStorage.setItem(customerChatKey,JSON.stringify(customerMessages));renderCustomerMessages();
 });
 document.querySelectorAll("[data-call-control]").forEach(button=>button.addEventListener("click",()=>{
  button.classList.toggle("is-active");const state=button.classList.contains("is-active");const label={speaker:"مكبر الصوت",keypad:"لوحة الأرقام",mute:"كتم الصوت"}[button.dataset.callControl]||"التحكم";
  toast(label+(state?" — مفعّل في المعاينة":" — غير مفعّل"));
 }));
 // Local projects: create and restore actual user-entered project names.
 const projectHost=$("projectsList");
 function renderProject(name,index){
  if(!projectHost)return;
  const card=document.createElement("div");card.className="project-reference-card";
  const open=document.createElement("button");open.type="button";open.className="project-open";open.dataset.projectIndex=String(index);
  open.innerHTML='<span class="project-icon">◇</span><span><b></b><small>مشروع محفوظ على هذا الجهاز</small></span><em>›</em>';
  open.querySelector("b").textContent=name;
  const remove=document.createElement("button");remove.type="button";remove.className="project-delete";remove.dataset.projectIndex=String(index);remove.textContent="×";remove.setAttribute("aria-label","حذف المشروع");remove.title="حذف المشروع";
  card.append(open,remove);projectHost.appendChild(card);window.translateStaticInterface?.(document);
 }
 function renderProjects(){
  if(!projectHost)return;
  projectHost.innerHTML="";
  let projects=[];try{projects=JSON.parse(localStorage.getItem("qalam_extra_projects_v1")||"[]");}catch{}
  if(!Array.isArray(projects))projects=[];
  if(!projects.length){const empty=document.createElement("div");empty.className="files-empty-state";empty.innerHTML="<b>لا توجد مشاريع بعد</b><p>أضف مشروعك الأول لمتابعة العمل عليه.</p>";projectHost.appendChild(empty);window.translateStaticInterface?.(document);return;}
  projects.forEach((name,index)=>renderProject(String(name),index));
 }
 renderProjects();
 $("projectForm")?.addEventListener("submit",event=>{
  event.preventDefault();const input=$("newProjectInput"),name=input?.value.trim();if(!name)return;
  let projects=[];try{projects=JSON.parse(localStorage.getItem("qalam_extra_projects_v1")||"[]");}catch{}
  if(!Array.isArray(projects))projects=[];
  projects.unshift(name);localStorage.setItem("qalam_extra_projects_v1",JSON.stringify(projects.slice(0,30)));
  renderProjects();event.target.reset();toast("تم حفظ المشروع على هذا الجهاز.");
 });
 function renderManagerOverview(){
  const host=$("managerPriorityContent");if(!host)return;host.innerHTML="";
  let tasks=[];try{tasks=JSON.parse(localStorage.getItem("qalam_tasks_v1")||"[]");}catch{}
  const pending=Array.isArray(tasks)?tasks.filter(task=>!task.done):[];
  if(!pending.length){host.innerHTML='<div class="manager-empty-priority"><span class="manager-empty-icon">✓</span><div><b>لا توجد مهام مفتوحة</b><p>أضف مهمة جديدة لتظهر هنا.</p></div></div>';window.translateStaticInterface?.(document);return;}
  pending.slice(0,3).forEach(task=>{
   const row=document.createElement("div");row.className="manager-priority-row";
   const mark=document.createElement("span");mark.className="manager-priority-mark";mark.textContent="•";
   const copy=document.createElement("span");copy.className="manager-priority-copy";
   const title=document.createElement("b");title.textContent=task.title||"مهمة";
   const status=document.createElement("small");status.textContent="قيد التنفيذ";
   copy.append(title,status);row.append(mark,copy);host.appendChild(row);
  });
  window.translateStaticInterface?.(document);
 }
 renderManagerOverview();
 const readLocalList=key=>{try{const value=JSON.parse(localStorage.getItem(key)||"[]");return Array.isArray(value)?value:[];}catch{return [];}};
 window.renderQalamDashboard=()=>{
  const tasks=readLocalList("qalam_tasks_v1");
  const projects=readLocalList("qalam_extra_projects_v1");
  const schedule=readLocalList("qalam_schedule_extra_v1");
  const files=readLocalList("qalam_uploaded_files");
  const values={
   managerTaskCount:tasks.filter(item=>item&&!item.done).length,
   managerProjectCount:projects.length,
   managerScheduleCount:schedule.length,
   managerFileCount:files.length
  };
  Object.entries(values).forEach(([id,value])=>{const node=$(id);if(node)node.textContent=String(value);});
  renderManagerOverview();
 };
 document.querySelectorAll("[data-dashboard-action]").forEach(button=>button.addEventListener("click",()=>{
  const action=button.dataset.dashboardAction;
  if(action==="task"){openPage("tasks");$("newTaskInput")?.focus();}
  else if(action==="schedule"){openPage("schedule");$("scheduleTitle")?.focus();}
  else if(action==="file"){openPage("files");knowledgeFile?.click();}
  else if(action==="chat"){$("newChat")?.click();}
 }));
 window.renderQalamDashboard();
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
  if($("receptionStateTitle"))$("receptionStateTitle").textContent=active?"المعاينة تعمل":"المعاينة متوقفة";
  document.querySelector(".reception-state-card")?.classList.toggle("is-paused",!active);
 }
})();