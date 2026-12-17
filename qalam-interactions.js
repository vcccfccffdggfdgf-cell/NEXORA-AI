(()=>{"use strict";
const $=id=>document.getElementById(id);
const sheet=$("qalamActionSheet"),backdrop=$("qalamSheetBackdrop"),plus=$("attachButton"),file=$("fileInput");
function close(){sheet?.classList.remove("is-open");sheet?.setAttribute("aria-hidden","true");backdrop?.classList.remove("is-visible");plus?.setAttribute("aria-expanded","false");document.body.classList.remove("qalam-sheet-open");setTimeout(()=>{if(sheet&&!sheet.classList.contains("is-open"))backdrop.hidden=true;},240);}
function open(){if(!sheet||!backdrop)return;backdrop.hidden=false;requestAnimationFrame(()=>{sheet.classList.add("is-open");backdrop.classList.add("is-visible");});sheet.setAttribute("aria-hidden","false");plus?.setAttribute("aria-expanded","true");document.body.classList.add("qalam-sheet-open");}
plus?.setAttribute("aria-haspopup","dialog");plus?.setAttribute("aria-expanded","false");
/* Capture the plus click before the legacy file-picker listener so it opens this menu only. */
document.addEventListener("click",event=>{if(event.target.closest("#attachButton")){event.preventDefault();event.stopImmediatePropagation();open();}},true);
$("qalamSheetClose")?.addEventListener("click",close);backdrop?.addEventListener("click",close);
document.addEventListener("keydown",e=>{if(e.key==="Escape")close();});
sheet?.querySelectorAll("[data-attach-action]").forEach(button=>button.addEventListener("click",()=>{
 const action=button.dataset.attachAction;close();
 if(action==="file"||action==="image"||action==="camera"){
  if(!file)return;file.value="";
  file.accept=action==="image"||action==="camera"?"image/*":"image/*,.txt,.csv,.json,.md,.pdf,.doc,.docx,.xls,.xlsx";
  if(action==="camera")file.setAttribute("capture","environment");else file.removeAttribute("capture");file.click();
 }else{
  const page={task:"tasks",schedule:"schedule",email:"messages"}[action];
  const nav=page&&document.querySelector('.reference-link[data-page="'+page+'"]');if(nav)nav.click();
  const field={task:"newTaskInput",schedule:"scheduleTitle"}[action];if(field)setTimeout(()=>$(field)?.focus(),180);
  if(action==="email")setTimeout(()=>$("composeMailButton")?.click(),180);
 }
}));
file?.addEventListener("change",()=>{file.removeAttribute("capture");file.accept="image/*,.txt,.csv,.json,.md,.pdf,.doc,.docx,.xls,.xlsx";});

/* Keep dashboard shortcuts responsive even if another page script fails to bind. */
document.addEventListener("click",event=>{
 const button=event.target.closest("[data-dashboard-action]");
 if(!button)return;
 event.preventDefault();
 event.stopImmediatePropagation();
 const action=button.dataset.dashboardAction;
 const go=page=>window.setPage?.(page);
 if(action==="task"){go("tasks");setTimeout(()=>$("newTaskInput")?.focus(),120);}
 else if(action==="schedule"){go("schedule");setTimeout(()=>$("scheduleTitle")?.focus(),120);}
 else if(action==="file"){go("files");setTimeout(()=>$("knowledgeFile")?.click(),120);}
 else if(action==="chat")$("newChat")?.click();
},true);
})();

/* Reliable delegated navigation for the sidebar, including the Overview entry. */
document.addEventListener("click",event=>{
 const link=event.target.closest(".reference-link[data-page]");
 if(!link)return;
 event.preventDefault();
 event.stopImmediatePropagation();
 const page=link.dataset.page;
	if(typeof window.setPage==="function")window.setPage(page);
	else document.getElementById(page+"Page")?.classList.add("active");
	if(page==="clinicRequests")window.loadQalamClinicManagerRequests?.();
	document.getElementById("sidebar")?.classList.remove("open");
 document.getElementById("overlay")?.classList.remove("show");
},true);
