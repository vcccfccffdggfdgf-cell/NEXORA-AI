// Qalam dental clinic request UI. Personal details stay in the form and are never written to browser storage.
(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const lang = () => ["ar", "en", "fr"].includes(document.documentElement.lang) ? document.documentElement.lang : "ar";
  const copy = {
    ar: {
      patient_portal:"بوابة المريض", manager_inbox:"طلبات المرضى", clinic_label:"عيادة الأسنان · Qalam", welcome_patient:"نحن هنا لنهتم بابتسامتك", welcome_copy:"أرسل طلبًا وسيراجعه فريق العيادة. اختيار وقت مبدئي لا يعني تأكيد الموعد.", safety:"لا تكتب تفاصيل طبية حساسة هنا. لا يقدم Qalam تشخيصًا أو وصف علاج. عند وجود حالة عاجلة، تواصل فورًا مع طبيب أسنان أو خدمات الطوارئ المحلية.", request_visit:"تواصل مع العيادة", request_intro:"اختر نوع الطلب وطريقة مناسبة ليتواصل معك الفريق.", request_type:"نوع الطلب", appointment:"طلب موعد", callback:"طلب اتصال لاحق", message:"رسالة للعيادة", your_name:"الاسم", contact_method:"طريقة التواصل", phone:"الهاتف", email:"البريد الإلكتروني", contact_value:"رقم الهاتف", preferred_time:"الوقت المفضّل (مبدئي)", optional_note:"رسالة مختصرة (اختياري)", note_placeholder:"اكتب استفسارًا عامًا فقط، دون تفاصيل صحية حساسة.", consent:"أوافق على مشاركة بيانات التواصل أعلاه مع فريق العيادة للرد على طلبي. أفهم أن إرسال هذا النموذج لا يؤكد موعدًا ولا يرسل رسالة خارجية.", submit_request:"إرسال الطلب للمراجعة", sending:"جارٍ إرسال الطلب…", track_request:"متابعة الطلب", track_intro:"تظهر حالة أحدث طلب في هذا المتصفح فقط.", no_request:"لا يوجد طلب محفوظ للمتابعة", status_private:"لا نخزن الاسم أو الهاتف في هذا الجهاز.", refresh_status:"تحديث الحالة", phone_contact_title:"هل تفضّل الاتصال؟", phone_contact_copy:"لم يُربط رقم هاتفي للعيادة بعد. استخدم النموذج لإرسال طلب، وسيظهر للفريق عند تهيئة الخدمة.", clinic_disclaimer:"Qalam لا يستبدل رأي طبيب الأسنان. لا تُدخل معلومات صحية حساسة أو حالة طارئة في النموذج.", manager_workspace:"QALAM · مساحة العيادة", manager_requests_title:"صندوق طلبات المرضى", manager_requests_copy:"راجع الطلبات، حدّث حالتها، وحدد وقتًا قبل تأكيد أي موعد.", refresh_list:"تحديث القائمة", manager_private:"بيانات المرضى سرية", manager_private_copy:"لا تظهر الطلبات إلا بعد التحقق من صلاحية المدير. لا توجد رسائل أو مكالمات خارجية مفعّلة.", filter_all:"الكل", filter_pending:"بانتظار المراجعة", filter_followup:"متابعة", filter_approved:"مقبول", filter_declined:"مرفوض", manager_load_hint:"حمّل القائمة لعرض الطلبات المصرّح بها.", status_pending:"بانتظار مراجعة العيادة", status_approved:"تم تأكيد الموعد من العيادة", status_declined:"أُغلق الطلب دون اعتماد", status_needs_follow_up:"يحتاج إلى متابعة من العيادة", status_closed:"أُغلق الطلب", request_appointment:"طلب موعد", request_callback:"طلب اتصال", request_message:"رسالة", requested_time:"الوقت المبدئي الذي طلبه المريض", confirmed_time:"وقت الموعد المؤكد", internal_note:"ملاحظة داخلية للفريق (اختياري)", duration:"المدة بالدقائق", approve:"تأكيد الطلب", decline:"رفض الطلب", follow_up:"طلب متابعة", save_decision:"حفظ القرار", empty_requests:"لا توجد طلبات في هذا العرض.", loading:"جارٍ تحميل الطلبات…", load_failed:"تعذر تحميل الطلبات.", auth_required:"تعذر التحقق من صلاحية المدير. يجب فتح هذه الصفحة عبر حساب Cloudflare Access مصرح به.", request_success:"تم تسجيل طلبك وإرساله للمراجعة. لم يتأكد موعد ولم تُرسل رسالة خارجية.", request_failed:"لم يُسجل الطلب.", status_failed:"تعذر التحقق من حالة الطلب. أعد المحاولة من هذا المتصفح.", status_unknown:"حالة غير معروفة", saved_decision:"تم تحديث الطلب داخل Qalam. لم يتم إرسال SMS أو بريد أو WhatsApp أو إجراء اتصال.", decision_failed:"تعذر حفظ القرار.", choose_time:"اختر وقتًا محددًا للموعد الذي تريد تأكيده.", appointment_hint:"لن يُعتمد الموعد حتى تختار وقتًا مستقبليًا مناسبًا.", reason_prefix:"التفاصيل: ", requested_prefix:"وقت المريض المفضّل: ", no_note:"لا توجد رسالة من المريض.", note_label:"ملاحظة المريض", patient_contact:"طريقة التواصل", submitted:"تاريخ الاستلام", timezone:"حسب التوقيت المحلي لهذا الجهاز"
    },
    en: {
      patient_portal:"Patient portal", manager_inbox:"Patient requests", clinic_label:"Dental clinic · Qalam", welcome_patient:"Here for your healthier smile", welcome_copy:"Send a request for clinic review. A preferred time is not a confirmed appointment.", safety:"Do not enter sensitive health details here. Qalam does not diagnose or prescribe treatment. For urgent concerns, contact a dentist or local emergency services immediately.", request_visit:"Contact the clinic", request_intro:"Choose a request type and a way for the team to reach you.", request_type:"Request type", appointment:"Appointment request", callback:"Request a call back", message:"Message the clinic", your_name:"Your name", contact_method:"Contact method", phone:"Phone", email:"Email", contact_value:"Phone number", preferred_time:"Preferred time (tentative)", optional_note:"Short message (optional)", note_placeholder:"General enquiry only—please do not include sensitive health details.", consent:"I agree to share the contact details above with the clinic team to respond to my request. I understand this does not confirm an appointment or send an external message.", submit_request:"Send for clinic review", sending:"Sending request…", track_request:"Track your request", track_intro:"Only the latest request in this browser is shown.", no_request:"No request saved for tracking", status_private:"Your name and contact details are not stored on this device.", refresh_status:"Refresh status", phone_contact_title:"Prefer to call?", phone_contact_copy:"The clinic has not provided a verified phone number here. Use this form to submit a request for the team.", clinic_disclaimer:"Qalam does not replace a dentist. Do not submit sensitive health information or emergencies through this form.", manager_workspace:"QALAM · Clinic workspace", manager_requests_title:"Patient request inbox", manager_requests_copy:"Review requests, update their status, and select a concrete time before confirming an appointment.", refresh_list:"Refresh list", manager_private:"Patient information is confidential", manager_private_copy:"Requests are shown only after manager authorization. No external messaging or calls are enabled.", filter_all:"All", filter_pending:"Pending review", filter_followup:"Follow-up", filter_approved:"Approved", filter_declined:"Declined", manager_load_hint:"Load the list to view authorized requests.", status_pending:"Awaiting clinic review", status_approved:"Appointment confirmed by the clinic", status_declined:"Request declined", status_needs_follow_up:"Clinic follow-up needed", status_closed:"Request closed", request_appointment:"Appointment request", request_callback:"Call-back request", request_message:"Message", requested_time:"Patient's preferred time", confirmed_time:"Confirmed appointment time", internal_note:"Internal team note (optional)", duration:"Duration in minutes", approve:"Confirm request", decline:"Decline request", follow_up:"Request follow-up", save_decision:"Save decision", empty_requests:"No requests in this view.", loading:"Loading requests…", load_failed:"Could not load requests.", auth_required:"Manager authorization could not be verified. Open this page using an authorized Cloudflare Access account.", request_success:"Your request was recorded for review. No appointment was confirmed and no external message was sent.", request_failed:"The request was not recorded.", status_failed:"Could not check the request status. Retry in this browser.", status_unknown:"Unknown status", saved_decision:"Request updated in Qalam. No SMS, email, WhatsApp, or phone call was sent.", decision_failed:"Could not save the decision.", choose_time:"Choose the specific time you want to confirm.", appointment_hint:"The appointment is not confirmed until you choose a suitable future time.", reason_prefix:"Details: ", requested_prefix:"Patient preference: ", no_note:"No message from the patient.", note_label:"Patient message", patient_contact:"Contact method", submitted:"Received", timezone:"In this device's local time zone"
    },
    fr: {
      patient_portal:"Espace patient", manager_inbox:"Demandes des patients", clinic_label:"Cabinet dentaire · Qalam", welcome_patient:"Prenons soin de votre sourire", welcome_copy:"Envoyez une demande pour examen par le cabinet. Un horaire souhaité n’est pas un rendez-vous confirmé.", safety:"Ne saisissez pas de données de santé sensibles. Qalam ne pose pas de diagnostic et ne prescrit pas de traitement. En cas d’urgence, contactez immédiatement un dentiste ou les services d’urgence locaux.", request_visit:"Contacter le cabinet", request_intro:"Choisissez le type de demande et un moyen de vous joindre.", request_type:"Type de demande", appointment:"Demande de rendez-vous", callback:"Demande de rappel", message:"Message au cabinet", your_name:"Votre nom", contact_method:"Moyen de contact", phone:"Téléphone", email:"E-mail", contact_value:"Numéro de téléphone", preferred_time:"Horaire souhaité (indicatif)", optional_note:"Message bref (facultatif)", note_placeholder:"Demande générale uniquement, sans données de santé sensibles.", consent:"J’accepte que mes coordonnées soient partagées avec l’équipe du cabinet pour répondre à ma demande. Je comprends que cela ne confirme pas de rendez-vous et n’envoie aucun message externe.", submit_request:"Envoyer pour examen", sending:"Envoi en cours…", track_request:"Suivre ma demande", track_intro:"Seule la dernière demande de ce navigateur est affichée.", no_request:"Aucune demande enregistrée pour le suivi", status_private:"Votre nom et vos coordonnées ne sont pas enregistrés sur cet appareil.", refresh_status:"Actualiser le statut", phone_contact_title:"Vous préférez appeler ?", phone_contact_copy:"Aucun numéro vérifié du cabinet n’est renseigné ici. Utilisez le formulaire pour envoyer une demande à l’équipe.", clinic_disclaimer:"Qalam ne remplace pas un dentiste. Ne transmettez aucune donnée de santé sensible ni urgence via ce formulaire.", manager_workspace:"QALAM · Espace du cabinet", manager_requests_title:"Demandes des patients", manager_requests_copy:"Examinez les demandes et choisissez un horaire précis avant toute confirmation.", refresh_list:"Actualiser la liste", manager_private:"Données patients confidentielles", manager_private_copy:"Les demandes ne sont visibles qu’après autorisation du gestionnaire. Aucun appel ni message externe n’est activé.", filter_all:"Toutes", filter_pending:"À examiner", filter_followup:"À suivre", filter_approved:"Acceptées", filter_declined:"Refusées", manager_load_hint:"Chargez la liste pour afficher les demandes autorisées.", status_pending:"En attente d’examen", status_approved:"Rendez-vous confirmé par le cabinet", status_declined:"Demande refusée", status_needs_follow_up:"Suivi nécessaire", status_closed:"Demande clôturée", request_appointment:"Demande de rendez-vous", request_callback:"Demande de rappel", request_message:"Message", requested_time:"Horaire souhaité par le patient", confirmed_time:"Rendez-vous confirmé", internal_note:"Note interne (facultative)", duration:"Durée en minutes", approve:"Confirmer", decline:"Refuser", follow_up:"Demander un suivi", save_decision:"Enregistrer la décision", empty_requests:"Aucune demande dans cette vue.", loading:"Chargement…", load_failed:"Impossible de charger les demandes.", auth_required:"Autorisation du gestionnaire non vérifiée. Ouvrez cette page avec un compte Cloudflare Access autorisé.", request_success:"Votre demande est enregistrée pour examen. Aucun rendez-vous n’est confirmé et aucun message externe n’a été envoyé.", request_failed:"La demande n’a pas été enregistrée.", status_failed:"Impossible de vérifier le statut. Réessayez dans ce navigateur.", status_unknown:"Statut inconnu", saved_decision:"Demande mise à jour dans Qalam. Aucun SMS, e-mail, WhatsApp ni appel n’a été envoyé.", decision_failed:"Impossible d’enregistrer la décision.", choose_time:"Choisissez l’horaire précis à confirmer.", appointment_hint:"Le rendez-vous ne sera confirmé qu’après le choix d’un horaire futur.", reason_prefix:"Détails : ", requested_prefix:"Préférence : ", no_note:"Aucun message du patient.", note_label:"Message du patient", patient_contact:"Moyen de contact", submitted:"Reçue", timezone:"Selon le fuseau horaire de cet appareil"
    }
  };
  const tr = key => copy[lang()][key] || copy.en[key] || key;
  const escape = value => String(value ?? "").replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
  const patientRequestKey = "qalam_patient_request_id_v1";
  let requests = [];
  let activeFilter = "";
  let localeObserver;

  function localDate(value) {
    if (!value) return "—";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "—";
    try { return new Intl.DateTimeFormat(lang(), { dateStyle:"medium", timeStyle:"short" }).format(date); }
    catch { return date.toLocaleString(); }
  }
  function applyCopy(root = document) {
    root.querySelectorAll("[data-clinic-text]").forEach(node => { node.textContent = tr(node.dataset.clinicText); });
    root.querySelectorAll("[data-clinic-placeholder]").forEach(node => { node.placeholder = tr(node.dataset.clinicPlaceholder); });
    const contact = $("clinicContactMethod"), value = $("clinicContactValue"), label = document.querySelector(".clinic-contact-value > span");
    if (contact && value && label) {
      const email = contact.value === "email";
      label.textContent = email ? tr("email") : tr("contact_value");
      value.type = email ? "email" : "tel";
      value.autocomplete = email ? "email" : "tel";
      value.inputMode = email ? "email" : "tel";
    }
  }
  function statusLabel(status) {
    return ({ pending:"status_pending", approved:"status_approved", declined:"status_declined", needs_follow_up:"status_needs_follow_up", closed:"status_closed" })[status] ? tr(({ pending:"status_pending", approved:"status_approved", declined:"status_declined", needs_follow_up:"status_needs_follow_up", closed:"status_closed" })[status]) : tr("status_unknown");
  }
  function showStatus(message, kind = "") {
    const node = $("clinicRequestStatus");
    if (node) { node.textContent = message; node.dataset.kind = kind; }
  }
  async function refreshPatientStatus() {
    const panel = $("clinicStatusPanel");
    if (!panel) return;
    let id = "";
    try { id = sessionStorage.getItem(patientRequestKey) || ""; } catch {}
    if (!id || !/^[0-9a-f-]{36}$/i.test(id)) {
      panel.innerHTML = `<span class="clinic-status-icon">✓</span><b>${escape(tr("no_request"))}</b><small>${escape(tr("status_private"))}</small>`;
      return;
    }
    try {
      const response = await fetch(`/api/patient/requests/${encodeURIComponent(id)}`, { credentials:"same-origin", cache:"no-store", headers:{ Accept:"application/json" } });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || tr("status_failed"));
      const confirmed = data.appointmentAtUtc ? `<small class="clinic-confirmed-time">${escape(tr("confirmed_time"))}: ${escape(localDate(data.appointmentAtUtc))}</small>` : "";
      const requested = data.status === "pending" && data.preferredAtUtc ? `<small>${escape(tr("requested_time"))}: ${escape(localDate(data.preferredAtUtc))}</small>` : "";
      panel.innerHTML = `<span class="clinic-status-icon">${data.status === "approved" ? "✓" : "•"}</span><b>${escape(statusLabel(data.status))}</b><small>${escape(tr("submitted"))}: ${escape(localDate(data.createdAt))}</small>${requested}${confirmed}`;
    } catch {
      panel.innerHTML = `<span class="clinic-status-icon clinic-status-error">!</span><b>${escape(tr("status_failed"))}</b><small>${escape(tr("status_private"))}</small>`;
    }
  }
  function updateRequestType() {
    const type = $("clinicRequestType")?.value;
    const wrap = $("clinicPreferredWrap"), input = $("clinicPreferredAt");
    if (!wrap || !input) return;
    const appointment = type === "appointment";
    wrap.hidden = !appointment;
    input.required = appointment;
  }
  function initializeDateTime() {
    const input = $("clinicPreferredAt");
    if (!input) return;
    const now = new Date();
    now.setMinutes(now.getMinutes() + 60, 0, 0);
    const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
    input.min = local;
  }
  async function submitPatientRequest(event) {
    event.preventDefault();
    const form = event.currentTarget, button = form.querySelector('[type="submit"]');
    const data = new FormData(form), type = String(data.get("requestType") || "");
    if (!data.get("consent")) { showStatus(tr("request_failed"), "error"); return; }
    const payload = {
      requestType:type,
      patientName:String(data.get("patientName") || "").trim(),
      contactMethod:String(data.get("contactMethod") || ""),
      contactValue:String(data.get("contactValue") || "").trim(),
      message:String(data.get("message") || "").trim()
    };
    if (type === "appointment") {
      const localValue = String(data.get("preferredAt") || "");
      const selected = new Date(localValue);
      if (!localValue || Number.isNaN(selected.getTime()) || selected <= new Date()) { showStatus(tr("choose_time"), "error"); return; }
      payload.preferredAtUtc = selected.toISOString().replace(".000Z", "Z");
    }
    if (button) { button.disabled = true; button.textContent = tr("sending"); }
    showStatus("");
    try {
      const response = await fetch("/api/patient/requests", { method:"POST", credentials:"same-origin", cache:"no-store", headers:{ "Content-Type":"application/json", Accept:"application/json" }, body:JSON.stringify(payload) });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || result.ok !== true || typeof result.requestId !== "string") throw new Error(result.error || tr("request_failed"));
      try { sessionStorage.setItem(patientRequestKey, result.requestId); } catch {}
      form.reset();
      applyCopy(); updateRequestType(); initializeDateTime();
      showStatus(tr("request_success"), "success");
      await refreshPatientStatus();
    } catch (error) {
      showStatus(`${tr("request_failed")} ${error.message || ""}`.trim(), "error");
    } finally {
      if (button) { button.disabled = false; button.textContent = tr("submit_request"); }
    }
  }
  function renderManagerRequests() {
    const host = $("clinicManagerList");
    if (!host) return;
    const filtered = requests.filter(item => !activeFilter || item.status === activeFilter);
    host.replaceChildren();
    if (!filtered.length) { const empty = document.createElement("div"); empty.className = "clinic-empty"; empty.textContent = tr("empty_requests"); host.appendChild(empty); return; }
    filtered.forEach(item => {
      const card = document.createElement("article"); card.className = "clinic-request-card";
      const head = document.createElement("header"); head.className = "clinic-request-head";
      const title = document.createElement("div");
      const name = document.createElement("h2"); name.textContent = item.patientName || "—";
      const type = document.createElement("small"); type.textContent = tr(({appointment:"request_appointment",callback:"request_callback",message:"request_message"})[item.requestType] || "request_message");
      title.append(name, type);
      const badge = document.createElement("span"); badge.className = `clinic-status-badge status-${item.status}`; badge.textContent = statusLabel(item.status);
      head.append(title, badge);
      const details = document.createElement("div"); details.className = "clinic-request-details";
      const contact = document.createElement("p"); contact.textContent = `${tr("patient_contact")}: ${item.contactMethod === "email" ? tr("email") : tr("phone")} · ${item.contactValue || "—"}`;
      const requested = document.createElement("p"); requested.textContent = `${tr("requested_time")}: ${localDate(item.preferredAtUtc)}`;
      const submitted = document.createElement("p"); submitted.textContent = `${tr("submitted")}: ${localDate(item.createdAt)}`;
      const note = document.createElement("p"); note.textContent = `${tr("note_label")}: ${item.message || tr("no_note")}`;
      details.append(contact, requested, submitted, note);
      if (item.managerNote) { const internal = document.createElement("p"); internal.textContent = `${tr("internal_note")}: ${item.managerNote}`; details.appendChild(internal); }
      card.append(head, details);
      if (["pending", "needs_follow_up"].includes(item.status)) card.appendChild(createReviewForm(item));
      host.appendChild(card);
    });
  }
  function createReviewForm(item) {
    const form = document.createElement("form"); form.className = "clinic-review-form"; form.dataset.requestId = item.id;
    const isAppointment = item.requestType === "appointment";
    const label = document.createElement("label");
    const timeText = document.createElement("span"); timeText.textContent = `${tr("confirmed_time")} · ${tr("timezone")}`;
    const time = document.createElement("input"); time.type = "datetime-local"; time.name = "scheduledAt";
    if (isAppointment) {
      time.required = true;
      const desired = item.preferredAtUtc ? new Date(item.preferredAtUtc) : null;
      if (desired && Number.isFinite(desired.getTime())) time.value = new Date(desired.getTime() - desired.getTimezoneOffset() * 60000).toISOString().slice(0,16);
      const min = new Date(Date.now() + 60000);
      time.min = new Date(min.getTime() - min.getTimezoneOffset() * 60000).toISOString().slice(0,16);
      label.append(timeText, time);
    }
    const durationLabel = document.createElement("label"), durationText = document.createElement("span"), duration = document.createElement("input");
    durationText.textContent = tr("duration"); duration.type = "number"; duration.name = "duration"; duration.min = "10"; duration.max = "240"; duration.step = "5"; duration.value = "30";
    durationLabel.append(durationText, duration);
    if (isAppointment) form.append(label, durationLabel);
    const noteLabel = document.createElement("label"), noteText = document.createElement("span"), note = document.createElement("textarea");
    noteText.textContent = tr("internal_note"); note.name = "note"; note.maxLength = 500; note.rows = 2; noteLabel.append(noteText, note);
    form.append(noteLabel);
    const actions = document.createElement("div"); actions.className = "clinic-review-actions";
    const approve = document.createElement("button"); approve.type = "submit"; approve.name = "action"; approve.value = "approve"; approve.className = "clinic-primary"; approve.textContent = isAppointment ? tr("approve") : tr("save_decision");
    const follow = document.createElement("button"); follow.type = "button"; follow.className = "clinic-secondary"; follow.textContent = tr("follow_up"); follow.addEventListener("click", () => saveManagerDecision(item.id, "needs_follow_up", "", 30, note.value, follow));
    const decline = document.createElement("button"); decline.type = "button"; decline.className = "clinic-danger"; decline.textContent = tr("decline"); decline.addEventListener("click", () => saveManagerDecision(item.id, "decline", "", 30, note.value, decline));
    actions.append(approve, follow, decline); form.append(actions);
    form.addEventListener("submit", event => {
      event.preventDefault();
      const when = time.value;
      if (isAppointment && (!when || new Date(when) <= new Date())) { setManagerMessage(tr("choose_time"), "error"); time.focus(); return; }
      saveManagerDecision(item.id, "approve", isAppointment ? new Date(when).toISOString().replace(".000Z", "Z") : "", Number(duration.value) || 30, note.value, approve);
    });
    return form;
  }
  function setManagerMessage(message, kind = "") {
    const node = $("clinicManagerStatus"); if (node) { node.textContent = message; node.dataset.kind = kind; }
  }
  async function loadManagerRequests() {
    setManagerMessage(tr("loading"));
    try {
      const query = activeFilter ? `?status=${encodeURIComponent(activeFilter)}&limit=100` : "?limit=100";
      const response = await fetch(`/api/manager/requests${query}`, { credentials:"same-origin", cache:"no-store", headers:{ Accept:"application/json" } });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        if ([401,403].includes(response.status)) throw new Error(tr("auth_required"));
        throw new Error(result.error || tr("load_failed"));
      }
      requests = Array.isArray(result.requests) ? result.requests : [];
      renderManagerRequests(); setManagerMessage("");
    } catch (error) {
      requests = []; renderManagerRequests();
      setManagerMessage(error.message === tr("auth_required") ? tr("auth_required") : `${tr("load_failed")} ${error.message || ""}`.trim(), "error");
    }
  }
  async function saveManagerDecision(requestId, action, scheduledAtUtc, durationMinutes, note, button) {
    if (button) button.disabled = true;
    setManagerMessage("");
    try {
      const body = { requestId, action, note: String(note || "").trim() };
      if (action === "approve" && scheduledAtUtc) { body.scheduledAtUtc = scheduledAtUtc; body.durationMinutes = durationMinutes; }
      const response = await fetch("/api/manager/requests", { method:"POST", credentials:"same-origin", cache:"no-store", headers:{ "Content-Type":"application/json", Accept:"application/json" }, body:JSON.stringify(body) });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || result.ok !== true) throw new Error(result.error || tr("decision_failed"));
      await loadManagerRequests();
      setManagerMessage(`${tr("saved_decision")} ${result.message || ""}`, "success");
    } catch (error) {
      setManagerMessage(`${tr("decision_failed")} ${error.message || ""}`.trim(), "error");
      if (button) button.disabled = false;
    }
  }
  window.loadQalamClinicManagerRequests = loadManagerRequests;
  function init() {
    const form = $("clinicRequestForm");
    form?.addEventListener("submit", submitPatientRequest);
    $("clinicRequestType")?.addEventListener("change", updateRequestType);
    $("clinicContactMethod")?.addEventListener("change", () => applyCopy());
    $("clinicRefreshStatus")?.addEventListener("click", refreshPatientStatus);
    $("clinicManagerRefresh")?.addEventListener("click", loadManagerRequests);
    document.querySelectorAll("[data-clinic-filter]").forEach(button => button.addEventListener("click", () => {
      activeFilter = button.dataset.clinicFilter || "";
      document.querySelectorAll("[data-clinic-filter]").forEach(filter => filter.classList.toggle("is-active", filter === button));
      loadManagerRequests();
    }));
    applyCopy(); updateRequestType(); initializeDateTime(); refreshPatientStatus();
    localeObserver = new MutationObserver(() => applyCopy());
    localeObserver.observe(document.documentElement, { attributes:true, attributeFilter:["lang"] });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once:true }); else init();
})();
