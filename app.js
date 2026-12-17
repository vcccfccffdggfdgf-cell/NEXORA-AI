
const $=id=>document.getElementById(id);
const KEY="nexora_official_chats_v1";
let chats=readChats(),activeId=null,toastTimer=null,attachedFile=null,currentLang=localStorage.getItem("nexora_language")||"ar";
let activeRequestController=null,activeRequestId=0,attachedImage=null;
let voiceModeActive=false,voiceRecognition=null,voiceSpeaking=false;

const frenchWorkTranslations={
 workEyebrow:"ESPACE DE TRAVAIL",workTitle:"Que souhaitez-vous accomplir aujourd’hui ?",workCopy:"Choisissez une tâche ou décrivez votre besoin. Qalam vous accompagne étape par étape.",
 shortcuts:"ACTIONS RAPIDES",emailTask:"Gestion des e-mails",emailTaskDesc:"Comprendre les messages et préparer des réponses",
 supportTask:"Service client",supportTaskDesc:"Comprendre les demandes et préparer des réponses",
 scheduleTask:"Agenda et réunions",scheduleTaskDesc:"Organiser le temps et préparer les invitations",
 docsTask:"Documents et rapports",docsTaskDesc:"Rapports, résumés et documents",
 projectTask:"Gestion de projets",projectTaskDesc:"Plans, tâches et priorités",
 analysisTask:"Recherche et analyse",analysisTaskDesc:"Analyser les informations et éclairer les décisions",
 workNoteTitle:"Un assistant de travail, pas seulement un chat",
 workNote:"Qalam peut actuellement comprendre les informations que vous fournissez et préparer des brouillons et des plans. La messagerie, le calendrier et les envois automatiques nécessitent des services connectés et des autorisations."
};
const interfaceTranslations={
 "عرض جميع أدوات العمل":["View all work tools","Voir tous les outils de travail"],
 "QALAM · مساحة الإدارة":["QALAM · Management","QALAM · Gestion"],
 "صباحك منظّم.":["A more organized day.","Une journée mieux organisée."],
 "صورة واضحة للعمل، ثم خطوة عملية تنجزها.":["A clear view of your work, followed by a useful next step.","Une vue claire de votre travail, puis une action concrète."],
 "مساحة العمل":["Workspace","Espace de travail"],
 "ماذا تريد أن تتابع؟":["What would you like to review?","Que souhaitez-vous suivre ?"],
 "بيانات هذا الجهاز":["Data on this device","Données de cet appareil"],
 "المهام":["Tasks","Tâches"],"المشاريع":["Projects","Projets"],"المواعيد":["Schedule","Agenda"],"الملفات":["Files","Fichiers"],"البريد":["Email","E-mails"],
 "راجع الأعمال وأضف مهمة جديدة":["Review work and add a task","Consultez le travail et ajoutez une tâche"],
 "تابع المشاريع والخطوات القادمة":["Track projects and next steps","Suivez les projets et les prochaines étapes"],
 "نظّم جدولك والتزاماتك":["Organize your schedule and commitments","Organisez votre agenda et vos engagements"],
 "ارجع إلى مستنداتك المضافة":["Access your saved documents","Accédez à vos documents enregistrés"],
 "ابدأ من هنا":["Start here","Commencez ici"],"أولوياتك":["Your priorities","Vos priorités"],
 "عرض المهام":["View tasks","Voir les tâches"],"لا توجد مهام مسجّلة بعد":["No tasks have been added yet","Aucune tâche n’a encore été ajoutée."],
 "أضف مهامك لتظهر أولوياتك هنا.":["Add tasks to see your priorities here.","Ajoutez des tâches pour afficher vos priorités ici."],
 "لا توجد مهام مفتوحة":["No open tasks","Aucune tâche en cours"],
 "أضف مهمة جديدة لتظهر هنا.":["Add a task to see it here.","Ajoutez une tâche pour l’afficher ici."],
 "＋ إضافة مهمة":["＋ Add task","＋ Ajouter une tâche"],"مساعدك التنفيذي":["Your work assistant","Votre assistant de travail"],
 "اطلب من قلم":["Ask Qalam","Demander à Qalam"],
 "حوّل المطلوب إلى خطة أو تقرير أو رسالة واضحة، وراجع النتيجة قبل استخدامها.":["Turn your request into a clear plan, report or message. Review it before use.","Transformez votre demande en plan, rapport ou message clair. Vérifiez le résultat avant utilisation."],
 "إعداد ملخص إداري":["Prepare an executive summary","Préparer une synthèse de gestion"],
 "ترتيب أولويات الأسبوع":["Organize this week’s priorities","Organiser les priorités de la semaine"],
 "كتابة تقرير عمل":["Write a work report","Rédiger un rapport professionnel"],
 "حالة الاتصالات":["Connection status","État des connexions"],
 "البريد والتقويم والإرسال الخارجي غير متصلة حاليًا. قلم لا يعرض رسائل أو اجتماعات على أنها حقيقية قبل ربط خدماتها.":["Email, calendar and external sending are not connected. Qalam will not show sample messages or meetings as real data.","Les e-mails, le calendrier et les envois externes ne sont pas connectés. Qalam n’affiche pas de fausses données comme si elles étaient réelles."],
 "عرض الحالة":["View status","Voir l’état"],
 "مركز إنجاز الأعمال":["Work center","Espace de travail"],
 "ماذا تريد إنجاز اليوم؟":["What would you like to get done today?","Que souhaitez-vous accomplir aujourd’hui ?"],
 "اختر مهمة، واكتب المطلوب. قلم يساعدك في تجهيز العمل خطوة بخطوة.":["Choose a task and describe what you need. Qalam helps prepare the work step by step.","Choisissez une tâche et décrivez votre besoin. Qalam vous aide étape par étape."],
 "اختصارات سريعة":["Quick actions","Actions rapides"],
 "إدارة البريد":["Email management","Gestion des e-mails"],"فهم الرسائل وتجهيز الردود":["Understand messages and draft replies","Comprendre les messages et préparer des réponses"],
 "خدمة العملاء":["Customer service","Service client"],"فهم الطلبات وصياغة الردود":["Understand requests and draft replies","Comprendre les demandes et préparer des réponses"],
 "المواعيد والاجتماعات":["Meetings and schedule","Agenda et réunions"],"تنظيم الوقت وتجهيز الدعوات":["Organize time and prepare invitations","Organiser le temps et préparer les invitations"],
 "المستندات والتقارير":["Documents and reports","Documents et rapports"],"تقارير وملخصات ومستندات":["Reports, summaries and documents","Rapports, synthèses et documents"],
 "إدارة المشاريع":["Project management","Gestion de projets"],"خطط ومهام وأولويات":["Plans, tasks and priorities","Plans, tâches et priorités"],
 "البحث والتحليل":["Research and analysis","Recherche et analyse"],"تحليل المعلومات ودعم القرار":["Analyze information and support decisions","Analyser les informations et éclairer les décisions"],
 "مساعد عمل، وليس مجرد دردشة":["A work assistant, not just a chat","Un assistant de travail, pas seulement un chat"],
 "قلم يستطيع حاليًا فهم ما تكتبه وتجهيز المسودات والخطط. ربط البريد والتقويم وإرسال الرسائل تلقائيًا يحتاج توصيل الخدمات ومنح الصلاحيات، وسيطلب موافقتك قبل أي إرسال.":["Qalam can understand what you provide and prepare drafts and plans. Email, calendar and automatic sending require connected services and your permission.","Qalam peut comprendre vos informations et préparer des brouillons et des plans. Les e-mails, le calendrier et les envois automatiques nécessitent des services connectés et votre autorisation."],
 "حذف الكل":["Delete all","Tout supprimer"],"ملف محلي على هذا الجهاز":["Local workspace on this device","Espace local sur cet appareil"],
 "عام":["General","Général"],"اللغة":["Language","Langue"],"المظهر":["Appearance","Apparence"],"داكن":["Dark","Sombre"],
 "حالة التطبيق":["App status","État de l’application"],"نسخة محلية":["Local version","Version locale"],
 "الذكاء الاصطناعي":["AI","Intelligence artificielle"],"أسلوب الردود":["Response style","Style des réponses"],
 "متوازن":["Balanced","Équilibré"],"احترافي":["Professional","Professionnel"],"مفصل":["Detailed","Détaillé"],
 "التعليمات المخصصة":["Custom instructions","Instructions personnalisées"],"استخدام سياق المحادثة":["Use conversation context","Utiliser le contexte de la conversation"],
 "الأمان":["Security","Sécurité"],"الحسابات المرتبطة":["Connected accounts","Comptes connectés"],
 "الخصوصية والبيانات":["Privacy and data","Confidentialité et données"],
 "هذه إعدادات نسخة المعاينة وتحفظ على هذا الجهاز.":["These preview settings are saved on this device.","Ces paramètres de prévisualisation sont enregistrés sur cet appareil."],
 "المهام الحالية":["Current tasks","Tâches actuelles"],"لا توجد مهام بعد":["No tasks yet","Aucune tâche pour le moment."],
 "أضف أول مهمة من الحقل أعلاه.":["Add your first task above.","Ajoutez votre première tâche ci-dessus."],
 "لا توجد مشاريع بعد":["No projects yet","Aucun projet pour le moment."],
 "أضف مشروعك الأول لمتابعة العمل عليه.":["Add your first project to track its progress.","Ajoutez votre premier projet pour suivre son avancement."],
 "ملف محلي محفوظ على هذا الجهاز":["Local workspace saved on this device","Espace local enregistré sur cet appareil"],
 "اسم مساحة العمل":["Workspace name","Nom de l’espace de travail"],"الاسم":["Name","Nom"],"حفظ":["Save","Enregistrer"],"إلغاء":["Cancel","Annuler"],
 "حالة الخدمات":["Service status","État des services"],"البريد الإلكتروني":["Email","E-mail"],"غير متصل":["Not connected","Non connecté"],
 "التقويم":["Calendar","Calendrier"],
 "لا يوجد تسجيل دخول أو حساب سحابي في هذه النسخة. بيانات مساحة العمل محفوظة محليًا على هذا الجهاز.":["This version has no sign-in or cloud account. Workspace data is stored locally on this device.","Cette version ne propose ni connexion ni compte cloud. Les données sont enregistrées localement sur cet appareil."],
 "لا يوجد بريد متصل":["No email account connected","Aucun compte e-mail connecté"],
 "اربط خدمة بريد مدعومة لعرض رسائلك الحقيقية. يمكنك إنشاء مسودة محلية من زر الإضافة.":["Connect a supported email service to view real messages. You can create a local draft using the add button.","Connectez un service e-mail compatible pour afficher vos vrais messages. Vous pouvez créer un brouillon local avec le bouton d’ajout."],
 "الكل":["All","Tout"],"غير مقروء":["Unread","Non lus"],"مهم":["Important","Important"],
 "المواعيد المحفوظة على هذا الجهاز":["Schedule saved on this device","Agenda enregistré sur cet appareil"],
 "تُحفظ المواعيد على هذا الجهاز فقط، دون مزامنة خارجية أو تنبيهات تلقائية.":["Appointments are saved only on this device. External sync and automatic reminders are not available.","Les rendez-vous sont enregistrés uniquement sur cet appareil, sans synchronisation ni rappels automatiques."],
 "أضف ملفًا إلى مكتبتك":["Add a file to your library","Ajouter un fichier à votre bibliothèque"],
 "قراءة النصوص TXT وCSV وJSON وMD متاحة؛ PDF وWord وExcel والصور تُحفظ دون تحليل في هذه النسخة.":["TXT, CSV, JSON and MD files can be read. PDF, Word, Excel and image files are stored without analysis in this version.","Les fichiers TXT, CSV, JSON et MD peuvent être lus. Les PDF, Word, Excel et images sont enregistrés sans analyse dans cette version."],
 "رفع ملف":["Upload file","Importer un fichier"],"الأحدث":["Recent files","Fichiers récents"],
 "لا توجد ملفات بعد":["No files yet","Aucun fichier pour le moment."],
 "ارفع مستندًا أو صورة لتظهر هنا. لن نعرض ملفات افتراضية.":["Upload a document or image to see it here. No sample files are shown.","Importez un document ou une image pour l’afficher ici. Aucun fichier fictif ne sera présenté."],
 "رفع أول ملف":["Upload your first file","Importer votre premier fichier"],
 "اسأل Qalam عن هذا":["Ask Qalam about this","Demander à Qalam à ce sujet"],
 "معاينة":["Preview","Aperçu"],"إرسال":["Send","Envoyer"],"رجوع":["Back","Retour"],
 "إضافة مشروع":["Add project","Ajouter un projet"],"اسم المشروع الجديد...":["New project name...","Nom du nouveau projet..."],
 "عنوان الموعد...":["Appointment title...","Titre du rendez-vous..."],"التاريخ أو الوقت (اختياري)":["Date or time (optional)","Date ou heure (facultatif)"],
 "لا توجد مواعيد بعد":["No appointments yet","Aucun rendez-vous pour le moment."],
 "أضف موعدك الأول من الحقول أعلاه.":["Add your first appointment above.","Ajoutez votre premier rendez-vous ci-dessus."],
 "الملف الشخصي":["Workspace profile","Profil de l’espace de travail"],"محادثة جديدة":["New chat","Nouvelle discussion"],
 "سجل المحادثات":["Conversation history","Historique des discussions"],
 "ابحث في المحادثات...":["Search conversations...","Rechercher des discussions..."],"ابحث...":["Search...","Rechercher..."],
 "ابحث في البريد...":["Search email...","Rechercher dans les e-mails..."],"اكتب مهمة جديدة...":["Add a task...","Ajouter une tâche..."],
 "اكتب ما تريد صياغته...":["Write what you need...","Décrivez votre besoin..."],"اسأل Qalam...":["Ask Qalam...","Demander à Qalam..."],
 "تعلّم شيئًا":["Learn something","Apprendre"],"أنشئ صورة":["Create an image","Créer une image"],"اكتب أو حرّر":["Write or edit","Rédiger ou modifier"],
 "المكتبة":["Library","Bibliothèque"],"استكشف":["Explore","Explorer"],
 "قيد التنفيذ":["In progress","En cours"],"مكتملة":["Completed","Terminée"],"أُضيفت الآن":["Added just now","Ajoutée à l’instant"],
 "مشروع محفوظ على هذا الجهاز":["Project saved on this device","Projet enregistré sur cet appareil"],"دون وقت محدد":["No time set","Aucune heure définie"],
 "البريد غير متصل":["Email is not connected","E-mail non connecté"],
 "لا توجد خدمة بريد مرتبطة. يمكنك إنشاء مسودات محفوظة محليًا، ولن يتم إرسالها.":["No email service is connected. You can create drafts saved locally; nothing will be sent.","Aucun service e-mail n’est connecté. Vous pouvez créer des brouillons enregistrés localement ; aucun message ne sera envoyé."],
 "مساحة الكتابة":["Compose","Rédaction"],"المسودات المحلية":["Local drafts","Brouillons locaux"],"＋ إنشاء مسودة":["＋ New draft","＋ Nouveau brouillon"],
 "لا توجد مسودات بعد":["No drafts yet","Aucun brouillon pour le moment."],
 "أنشئ مسودة لتجهيز رسالة ومراجعتها قبل إرسالها من بريدك لاحقًا.":["Create a draft to prepare and review a message before sending it from your email later.","Créez un brouillon pour préparer et relire un message avant de l’envoyer depuis votre messagerie."],
 "مسودة محلية":["Local draft","Brouillon local"],"رسالة جديدة":["New message","Nouveau message"],"الموضوع":["Subject","Objet"],
 "موضوع الرسالة...":["Message subject...","Objet du message..."],"نص الرسالة":["Message body","Corps du message"],"اكتب نص الرسالة...":["Write your message...","Rédigez votre message..."],
 "حفظ المسودة":["Save draft","Enregistrer le brouillon"],"تُحفظ هذه المسودة على هذا الجهاز فقط. لا يتم إرسال أي بريد.":["This draft is saved only on this device. No email is sent.","Ce brouillon est enregistré uniquement sur cet appareil. Aucun e-mail n’est envoyé."],
 "مسودة":["Draft","Brouillon"],"لا يوجد نص للرسالة بعد":["No message body yet","Aucun texte pour le moment"],"مسودة محفوظة محليًا":["Draft saved locally","Brouillon enregistré localement"],
 "العودة إلى المسودات":["Back to drafts","Retour aux brouillons"],
 "هذا مشروع محفوظ محليًا على هذا الجهاز. إدارة المهام والملفات داخل المشروع غير متاحة بعد.":["This project is saved locally on this device. Project-level task and file management is not available yet.","Ce projet est enregistré localement sur cet appareil. La gestion des tâches et fichiers du projet n’est pas encore disponible."],
 "Qalam — مساعدك الذكي":["Qalam — AI Assistant","Qalam — Assistant IA"],
 "تعلّم شيئًا، أنشئ صورة، أو اكتب وحرّر.":["Learn something, create an image, or write and edit.","Apprenez, créez une image, ou rédigez et modifiez un texte."],
 "تم حفظ المسودة على هذا الجهاز.":["Draft saved on this device.","Brouillon enregistré sur cet appareil."],
 "تم حفظ الموعد على هذا الجهاز.":["Appointment saved on this device.","Rendez-vous enregistré sur cet appareil."],
 "أُضيفت المهمة إلى قائمتك على هذا الجهاز.":["Task added to your list on this device.","Tâche ajoutée à votre liste sur cet appareil."],
 "تم حفظ المشروع على هذا الجهاز.":["Project saved on this device.","Projet enregistré sur cet appareil."],
 "حُفظت التعليمات محليًا.":["Instructions saved locally.","Instructions enregistrées localement."],
 "ما الذي تريد من قلم مراعاته دائمًا؟":["What should Qalam always keep in mind?","Que doit toujours prendre en compte Qalam ?"],
 "اكتب تفضيلاتك أو سياق عملك...":["Add your preferences or work context...","Ajoutez vos préférences ou le contexte de votre travail..."],
 "حفظ التعليمات":["Save instructions","Enregistrer les instructions"],
 "تُحفظ التعليمات محليًا على هذا الجهاز وتُرسل مع طلبات المحادثة.":["Instructions are saved locally on this device and sent with chat requests.","Les instructions sont enregistrées localement sur cet appareil et envoyées avec les demandes de discussion."],
 "إعدادات قلم":["Qalam settings","Paramètres de Qalam"],
 "أُضيف الملف إلى القائمة.":["File added to the list.","Fichier ajouté à la liste."],
 "تعذرت قراءة الملف النصي.":["Could not read the text file.","Impossible de lire le fichier texte."],
 "لا يوجد محتوى لإرساله.":["There is no content to send.","Aucun contenu à envoyer."],
 "تم تشغيل وضع المعاينة.":["Preview mode enabled.","Mode aperçu activé."],
 "تم إيقاف وضع المعاينة.":["Preview mode paused.","Mode aperçu suspendu."],
 "هذه القناة تحتاج ربط مزوّد خارجي ولم يتم تفعيلها بعد.":["This channel requires an external provider and is not enabled yet.","Ce canal nécessite un fournisseur externe et n’est pas encore activé."],
 "لا توجد رسائل بعد. اكتب رسالة اختبار لتجربة رد Qalam.":["No messages yet. Send a test message to try Qalam.","Aucun message pour le moment. Envoyez un message test pour essayer Qalam."],
 "تم إنهاء المحادثة الصوتية":["Voice conversation ended","Conversation vocale terminée"],
 "لا يوجد رقم مرتبط":["No number connected","Aucun numéro connecté"],
 "المعاينة متوقفة":["Preview paused","Aperçu en pause"],"وضع معاينة لصندوق الرسائل التجريبي":["Demo message inbox preview","Aperçu de la boîte de réception de démonstration"],
 "الإحصاءات":["Statistics","Statistiques"],"سجلات المرضى التجريبية":["Demo patient records","Dossiers patients de démonstration"],
 "تُحسب من السجلات المحلية على هذا الجهاز":["Counted from local records on this device","Calculé à partir des dossiers locaux de cet appareil"],
 "صندوق تواصل المرضى · وضع تجريبي":["Patient communication · Demo","Communication patient · Démonstration"],
 "إضافة إلى سجل المرضى":["Add to demo records","Ajouter au dossier de démonstration"],
 "لا يوجد مرضى تجريبيون":["No demo records","Aucun dossier de démonstration"],
 "أضف سجلًا وهميًا لتجربة صندوق التواصل.":["Add a sample record to test the inbox.","Ajoutez un dossier fictif pour tester la boîte de réception."],
 "اختر سجلًا تجريبيًا":["Choose a demo record","Choisissez un dossier de démonstration"],
 "لا يوجد اتصال خارجي":["No external connection","Aucune connexion externe"],
 "اكتب رسالة اختبار كأنها واردة من المريض، وسيجيب Qalam داخل هذه المعاينة فقط.":["Write a test message as if it came from a patient. Qalam will reply only in this preview.","Rédigez un message test comme s’il venait d’un patient. Qalam répondra uniquement dans cet aperçu."],
 "تنبيه: هذا سجل محلي تجريبي. لا يرسل SMS أو واتساب ولا يجري مكالمات حقيقية. لا تدخل بيانات مرضى حقيقيين.":["Notice: This is a local demo record. It does not send SMS or WhatsApp messages or place real calls. Do not enter real patient data.","Attention : il s’agit d’un dossier de démonstration local. Aucun SMS, message WhatsApp ou appel réel n’est envoyé. N’entrez pas de données réelles de patients."],
 "سجل النشاط":["Activity log","Journal d’activité"],
 "ستظهر هنا أنشطة التواصل الفعلية بعد ربط قاعدة بيانات وخدمات الاتصال. لا توجد أنشطة مسجلة بعد.":["Real communication activity will appear here after a database and communication services are connected. No activity is recorded yet.","Les activités de communication réelles apparaîtront ici après la connexion d’une base de données et de services de communication. Aucune activité n’est enregistrée."],
 "هذه شاشة معاينة. لا توجد مكالمات أو رسائل خارجية فعلية قبل ربط مزوّد الخدمة.":["This is a preview screen. No real calls or external messages are available until a provider is connected.","Cet écran est un aperçu. Aucun appel réel ni message externe n’est disponible avant la connexion d’un fournisseur."],
 "المكالمات الصوتية":["Voice calls","Appels vocaux"],"ربط الاتصال غير مفعّل":["Calling is not connected","Les appels ne sont pas connectés"],
 "يمكن تجهيز سجل المكالمات وملخصاتها هنا، لكن الاتصال برقم هاتف حقيقي يحتاج مزوّد اتصالات وربطًا آمنًا وموافقة المريض.":["Call logs and summaries can be prepared here, but calling a real phone number requires a telecom provider, secure integration and the patient's consent.","Les journaux et résumés d’appels pourront être préparés ici, mais appeler un vrai numéro nécessite un opérateur, une intégration sécurisée et le consentement du patient."],
 "ما سيظهر بعد الربط":["What appears after connection","Ce qui apparaîtra après connexion"],
 "المريض:":["Patient:","Patient :"],"نص كلام المريض بعد تحويل الصوت إلى نص.":["Patient speech after speech-to-text conversion.","Paroles du patient après transcription."],
 "رد المساعد الذكي، مع وقت كل رسالة.":["AI assistant replies, with a timestamp for each message.","Réponses de l’assistant IA, avec l’heure de chaque message."],
 "لا توجد مكالمة جارية الآن. عناصر التحكم القديمة كانت تغيّر شكل الأزرار فقط؛ أزلنا عرضها كأنها مكالمة حقيقية.":["No call is in progress. The old controls only changed button appearance; they are no longer presented as a real call.","Aucun appel n’est en cours. Les anciens contrôles ne faisaient que modifier l’apparence des boutons ; ils ne sont plus présentés comme un véritable appel."],
 "سجل المكالمات":["Call history","Historique des appels"],
 "لا توجد مكالمات مسجلة. ستظهر سجلات الاتصال بعد ربط مزوّد الهاتف.":["No calls are recorded. Call logs will appear after a phone provider is connected.","Aucun appel n’est enregistré. Les journaux apparaîtront après la connexion d’un opérateur téléphonique."],
 "محادثة تجريبية":["Demo conversation","Conversation de démonstration"],"لا يوجد رقم متصل":["No number connected","Aucun numéro connecté"],
 "هذه محادثة اختبار محلية مع Qalam. لا يتم إرسال رسائل إلى أي رقم هاتف.":["This is a local test conversation with Qalam. No messages are sent to a phone number.","Il s’agit d’une conversation de test locale avec Qalam. Aucun message n’est envoyé à un numéro de téléphone."],
 "وضع معاينة · لا يوجد اتصال خارجي":["Preview mode · No external connection","Mode aperçu · Aucune connexion externe"],
 "عيادة الأسنان":["Dental clinic","Clinique dentaire"],"حالة الاتصال":["Connection status","État de la connexion"],
 "لا توجد مكالمة حقيقية. يلزم ربط مزوّد اتصالات قبل تفعيل الاتصال بالصوت.":["There is no real call. A telecom provider must be connected before voice calling can be enabled.","Aucun appel réel n’est en cours. Un opérateur doit être connecté avant d’activer les appels vocaux."],
 "ملخص البريد":["Email summary","Résumé des e-mails"],"ملخص بريد اليوم":["Today's email summary","Résumé des e-mails du jour"],
 "أهم الرسائل والمتابعات":["Important messages and follow-ups","Messages importants et suivis"],
 "هذه معاينة لملخص البريد. افتح رسالة من البريد الوارد لعرض تفاصيلها.":["This is a preview of an email summary. Open a message from your inbox to view its details.","Ceci est un aperçu du résumé des e-mails. Ouvrez un message de votre boîte de réception pour afficher ses détails."],
 "إغلاق":["Close","Fermer"],"بحث":["Search","Rechercher"],"الإعدادات":["Settings","Paramètres"],"القائمة":["Menu","Menu"],
 "اسم تجريبي للمريض":["Demo patient name","Nom du patient fictif"],"رقم تجريبي (لا يتم الاتصال به)":["Demo number (no call will be placed)","Numéro fictif (aucun appel ne sera passé)"],
 "رسالة اختبار واردة...":["Incoming test message...","Message test entrant..."],"إضافة موعد":["Add appointment","Ajouter un rendez-vous"],
 "مكالمة":["Call","Appeler"],"اكتب رسالة اختبار...":["Write a test message...","Écrivez un message test..."],
 "اكتب إلى قلم":["Write to Qalam","Écrire à Qalam"],"إرفاق ملف":["Attach a file","Joindre un fichier"],"اسأل قلم...":["Ask Qalam...","Demander à Qalam..."],
 "اكتب طلبك":["Enter your request","Saisissez votre demande"],"إدخال صوتي":["Voice input","Saisie vocale"],"إملاء صوتي":["Voice dictation","Dictée vocale"],
 "محادثة صوتية":["Voice conversation","Conversation vocale"],"إيقاف الرد":["Stop response","Arrêter la réponse"],"الوضع":["Mode","Mode"],
 "لا توجد نتائج مطابقة":["No matching results","Aucun résultat correspondant"],"لا توجد محادثات بعد":["No conversations yet","Aucune discussion pour le moment"],
 "محادثة سابقة":["Previous conversation","Discussion précédente"],"محادثة":["Conversation","Discussion"],"نسخ النص":["Copy text","Copier le texte"],"تم نسخ النص":["Text copied","Texte copié"],
 "الإملاء الصوتي غير مدعوم في هذا المتصفح":["Voice dictation is not supported in this browser.","La dictée vocale n’est pas prise en charge par ce navigateur."],
 "اسمح بالوصول إلى الميكروفون لتفعيل الصوت.":["Allow microphone access to use voice input.","Autorisez l’accès au microphone pour utiliser la saisie vocale."],
 "لم أتمكن من سماعك. حاول مرة أخرى.":["I couldn’t hear you. Please try again.","Je ne vous ai pas entendu. Veuillez réessayer."],
 "تعذّر تشغيل الميكروفون":["Could not start the microphone","Impossible de démarrer le microphone"],
 "المحادثة الصوتية غير مدعومة في هذا المتصفح":["Voice conversation is not supported in this browser.","La conversation vocale n’est pas prise en charge par ce navigateur."],
 "قلم يستمع إليك الآن. اضغط زر الصوت لإنهاء المحادثة.":["Qalam is listening. Press the voice button to end the conversation.","Qalam vous écoute. Appuyez sur le bouton vocal pour terminer la conversation."],
 "الصورة أكبر من 5 MB.":["The image is larger than 5 MB.","L’image dépasse 5 Mo."],"تعذرت قراءة الصورة.":["Could not read the image.","Impossible de lire l’image."],
 "تعذرت قراءة الملف.":["Could not read the file.","Impossible de lire le fichier."],"تم إيقاف الرد":["Response stopped","Réponse arrêtée"],
 "اكتب اسم مساحة العمل.":["Enter a workspace name.","Saisissez un nom pour l’espace de travail."],"تم حفظ الاسم على هذا الجهاز.":["Name saved on this device.","Nom enregistré sur cet appareil."],
 "تعذر الحصول على الرد.":["Could not get a response.","Impossible d’obtenir une réponse."],"لم يصل رد.":["No response was received.","Aucune réponse n’a été reçue."],
 "لم يصل رد من Qalam.":["Qalam did not return a response.","Qalam n’a pas renvoyé de réponse."],
 "تعذر الرد: ":["Could not reply: ","Impossible de répondre : "],"تعذّر الاتصال بالمساعد: ":["Could not connect to the assistant: ","Impossible de joindre l’assistant : "],
 "ربط البريد والتقويم يحتاج حسابات خدمات خارجية وموافقة المستخدم.":["Connecting email and calendar requires external service accounts and user permission.","La connexion des e-mails et du calendrier nécessite des comptes de services externes et l’autorisation de l’utilisateur."],
 "المحادثات محفوظة في هذا المتصفح. راجع خيار حذف المحادثات في الإعدادات.":["Conversations are saved in this browser. See Settings to delete them.","Les discussions sont enregistrées dans ce navigateur. Consultez les paramètres pour les supprimer."],
 "تم اختيار ":["Selected: ","Sélectionné : "],". لا يدعم هذا الإصدار قراءة PDF وWord وExcel بعد.":[". This version cannot read PDF, Word or Excel files yet.",". Cette version ne peut pas encore lire les fichiers PDF, Word ou Excel."],
 "أُضيف ":["Added ","Ajouté "],"معاينة الملف":["File preview","Aperçu du fichier"],"لا يوجد ملخص متاح لهذا الملف.":["No summary is available for this file.","Aucun résumé n’est disponible pour ce fichier."],
 "حلّل هذا الملف وقدم ملخصًا دقيقًا ونقاطًا مهمة:\\n":["Analyze this file and provide an accurate summary and key points:\\n","Analysez ce fichier et fournissez un résumé précis et les points essentiels :\\n"],
 "المعاينة تعمل":["Preview is active","L’aperçu est actif"],"يكتب Qalam…":["Qalam is typing…","Qalam écrit…"],
 "مكبر الصوت":["Speaker","Haut-parleur"],"لوحة الأرقام":["Keypad","Clavier numérique"],"كتم الصوت":["Mute","Muet"],"التحكم":["Control","Commande"],
 " — مفعّل في المعاينة":[" — enabled in preview"," — activé dans l’aperçu"]," — غير مفعّل":[" — disabled"," — désactivé"],
 "Export all":["Export all","Tout exporter"],"Search conversations":["Search conversations","Rechercher des discussions..."],"Mode":["Mode","Mode"],
 "Fast":["Fast","Rapide"],"Deep":["Deep","Approfondi"],"Balanced":["Balanced","Équilibré"]
,
 "الرئيسية":["Home","Accueil"],"السجل":["History","Historique"],"المحادثات الأخيرة":["Recent conversations","Discussions récentes"],
 "مساحة العمل الشخصية":["Personal workspace","Espace de travail personnel"],"ذكاء، بأسلوب متقن.":["Intelligence, refined.","L’intelligence, avec précision."],
 "مساحة الذكاء الاصطناعي":["AI workspace","Espace IA"],"طريقة أوضح للتفكير":["A clearer way to think","Une façon plus claire de penser"],
 "تعديل أو إضافة":["Edit or add","Modifier ou ajouter"],"كتابة رسالة":["Compose a message","Rédiger un message"],"اتصال":["Call","Appeler"],"إضافة":["Add","Ajouter"],
 " · نص جاهز":[" · Text ready"," · Texte prêt"]," · سجل محلي فقط":[" · Local record only"," · Dossier local uniquement"],
 "المريض":["Patient","Patient"],"Qalam يكتب الرد…":["Qalam is writing a reply…","Qalam rédige une réponse…"],
 "مهمة":["Task","Tâche"],"قيد التنفيذ":["In progress","En cours"],
 "ملف":["File","Fichier"],"إلى القائمة.":["to the list.","à la liste."]
,
 "Recents":["Recent","Récents","الأخيرة"],"Mode":["Mode","Mode","الوضع"],"Balanced":["Balanced","Équilibré","متوازن"],"Fast":["Fast","Rapide","سريع"],"Deep":["Deep","Approfondi","متعمق"],
 "Copy unavailable":["Copy unavailable","Copie indisponible","تعذّر النسخ"],"Copied":["Copied","Copié","تم النسخ"],
 "اختر سجلًا لعرض المحادثة.":["Choose a record to view the conversation.","Choisissez un dossier pour afficher la conversation."],
 "لا توجد رسائل بعد. أرسل رسالة اختبار لتجربة رد Qalam.":["No messages yet. Send a test message to try Qalam.","Aucun message pour le moment. Envoyez un message test pour essayer Qalam."],
 "لا يوجد نص للرسالة بعد":["No message text yet","Aucun texte dans le message"],

 "Qalam يكتب الرد…":["Qalam is typing a reply…","Qalam rédige une réponse…"],


 "هذا النوع لا يمكن تحليله داخل المحادثة بعد. أرفق صورة أو ملف TXT أو CSV أو JSON أو MD.":["This file type cannot be analyzed in chat yet. Attach an image or a TXT, CSV, JSON, or MD file.","Ce type de fichier ne peut pas encore être analysé dans la conversation. Joignez une image ou un fichier TXT, CSV, JSON ou MD."],
 "QALAM · مساحة الإدارة":["QALAM · MANAGEMENT","QALAM · GESTION"],
 "نظرة عامة":["Overview","Vue d’ensemble"],
 "تابع المهام والمشاريع والمواعيد والملفات من مكان واحد.":["Track tasks, projects, appointments and files in one place.","Suivez les tâches, projets, rendez-vous et fichiers au même endroit."],
 "بيانات هذا الجهاز":["This device’s data","Données de cet appareil"],
 "مهام مفتوحة":["Open tasks","Tâches ouvertes"],
 "تحتاج إلى متابعة":["Needs follow-up","À suivre"],
 "مشاريع محفوظة":["Saved projects","Projets enregistrés"],
 "مواعيد محفوظة":["Saved appointments","Rendez-vous enregistrés"],
 "ملفات في المكتبة":["Files in library","Fichiers dans la bibliothèque"],
 "أولوياتك":["Your priorities","Vos priorités"],
 "المهام التي ما زالت قيد التنفيذ":["Tasks that are still in progress","Tâches toujours en cours"],
 "عرض المهام":["View tasks","Voir les tâches"],
 "ابدأ بسرعة":["Quick actions","Actions rapides"],
 "اختصارات إلى أكثر الإجراءات استخداماً":["Shortcuts to common actions","Raccourcis vers les actions courantes"],
 "إضافة مهمة":["Add a task","Ajouter une tâche"],
 "سجّل خطوة جديدة":["Add a new step","Ajouter une nouvelle étape"],
 "إضافة موعد":["Add an appointment","Ajouter un rendez-vous"],
 "نظّم التزاماً قادماً":["Schedule an upcoming commitment","Planifier un engagement à venir"],
 "رفع ملف":["Upload a file","Importer un fichier"],
 "أضف مستنداً للمكتبة":["Add a document to the library","Ajouter un document à la bibliothèque"],
 "اطلب مساعدة قلم":["Ask Qalam for help","Demander de l’aide à Qalam"],
 "خطط ومراحل العمل":["Plans and work stages","Plans et étapes de travail"],
 "الالتزامات المحفوظة":["Saved commitments","Engagements enregistrés"],
 "المستندات المضافة":["Added documents","Documents ajoutés"],
 "مسودات محلية فقط":["Local drafts only","Brouillons locaux uniquement"],
 "البيانات المعروضة محفوظة محلياً على هذا الجهاز. البريد والتقويم والمزامنة الخارجية غير متصلة حالياً.":["The data shown is saved locally on this device. Email, calendar and external sync are not connected.","Les données affichées sont enregistrées localement sur cet appareil. Les e-mails, le calendrier et la synchronisation externe ne sont pas connectés."]
};

// Complete translations for the visible settings and email workspace.
Object.assign(interfaceTranslations,{
 "عام":["General","Général"],
 "اللغة":["Language","Langue"],
 "المظهر":["Appearance","Apparence"],
 "داكن":["Dark","Sombre"],
 "حالة التطبيق":["Application status","État de l’application"],
 "الذكاء الاصطناعي":["Artificial intelligence","Intelligence artificielle"],
 "أسلوب الردود":["Response style","Style des réponses"],
 "مفصّل":["Detailed","Détaillé"],
 "البريد غير متصل":["Email is not connected","E-mail non connecté"],
 "لا توجد خدمة بريد مرتبطة. يمكنك إنشاء مسودات محفوظة محليًا، ولن يتم إرسالها.":["No email service is connected. You can create drafts saved locally; nothing will be sent.","Aucun service e-mail n’est connecté. Vous pouvez créer des brouillons enregistrés localement ; aucun message ne sera envoyé."],
 "مساحة الكتابة":["Compose","Rédaction"],
 "المسودات المحلية":["Local drafts","Brouillons locaux"],
 "＋ إنشاء مسودة":["＋ New draft","＋ Nouveau brouillon"],
 "لا توجد مسودات بعد":["No drafts yet","Aucun brouillon pour le moment."],
 "أنشئ مسودة لتجهيز رسالة ومراجعتها قبل إرسالها من بريدك لاحقًا.":["Create a draft to prepare and review a message before sending it from your email later.","Créez un brouillon pour préparer et relire un message avant de l’envoyer depuis votre messagerie."],
 "نظرة عامة":["Overview","Vue d’ensemble"],
 "الإعدادات":["Settings","Paramètres"],
 "الملفات":["Files","Fichiers"],
 "المواعيد":["Schedule","Agenda"],
 "المشاريع":["Projects","Projets"],
 "المهام":["Tasks","Tâches"],
 "البريد":["Email","E-mails"],
 "المحادثات":["Conversations","Discussions"],
 "الحديثة":["Recent","Récents"]
});

function translateStaticInterface(lang=currentLang,root=document){
 // Accept both translateStaticInterface("en") and the legacy translateStaticInterface(document) call.
 if(lang&&typeof lang==="object"&&lang.nodeType){root=lang;lang=currentLang;}
 if(!["ar","en","fr"].includes(lang))lang=currentLang;
 const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
 let node;
 while((node=walker.nextNode())){
  if(node.parentElement?.closest("script,style,textarea,code,.message,.bubble,.manager-priority-copy b,.task-reference-row b,.project-reference-card b,.mail-reference-row,.reference-file-row b,.reference-file-row small,.reference-modal p,.client-bubble,.qalam-bubble,.patient-demo-message,.history-entry b,.recent-chat,#profileDisplayName,#settingsProfileName,#mailDetailTitle,#mailDetailBody,#mailDetailFrom"))continue;
  if(node.__qalamOriginalText===undefined)node.__qalamOriginalText=node.nodeValue;
  const original=node.__qalamOriginalText,key=original.trim(),entry=interfaceTranslations[key];
  if(!entry)continue;
  const translated=lang==="ar"?(entry[2]||key):entry[lang==="fr"?1:0]||key;
  const lead=original.match(/^\s*/)?.[0]||"",tail=original.match(/\s*$/)?.[0]||"";
  node.nodeValue=lead+translated+tail;
 }
 const attrMap=["placeholder","aria-label","title"];
 (root.querySelectorAll?root:document).querySelectorAll("[placeholder],[aria-label],[title]").forEach(el=>{
  attrMap.forEach(attr=>{
	 const value=el.getAttribute(attr);if(!value)return;
	   const storageKey="data-qalam-original-"+attr;
	   if(el.getAttribute(storageKey)===null)el.setAttribute(storageKey,value);
	   const original=el.getAttribute(storageKey),entry=interfaceTranslations[original.trim()];
   if(entry)el.setAttribute(attr,lang==="ar"?(entry[2]||original):entry[lang==="fr"?1:0]||original);
  });
 });
}
window.translateStaticInterface=translateStaticInterface;
window.translateQalamText=(value,lang=document.documentElement.lang||"ar")=>{
 const key=String(value??"").trim(),entry=interfaceTranslations[key];
 if(!entry)return value;
 return lang==="ar"?(entry[2]||key):entry[lang==="fr"?1:0]||key;
};

const translations={
en:{newChat:"New chat",workspace:"WORKSPACE",home:"Home",history:"History",discover:"Discover",settings:"Settings",recent:"RECENT CONVERSATIONS",personalWorkspace:"Personal workspace",tagline:"Intelligence, refined.",workspaceTitle:"AI WORKSPACE",eyebrow:"A CLEARER WAY TO THINK",greeting:"",welcomeCopy:"",learn:"Learn",learnDesc:"Understand something new",create:"Create",createDesc:"Turn ideas into a plan",code:"Code",codeDesc:"Build and solve problems",plan:"Plan",planDesc:"Bring structure to your day",historyTitle:"Conversation history",historyCopy:"Your previous conversations, saved on this device.",searchConversations:"Search conversations...",exportAll:"Export all",discoverTitle:"Explore possibilities",discoverCopy:"Choose a starting point for your next task.",research:"Research & learn",researchDesc:"Break down topics and explore ideas",brainstorm:"Brainstorm",brainstormDesc:"Generate and shape new concepts",programming:"Programming",programmingDesc:"Understand, write and debug code",writing:"Writing",writingDesc:"Draft, rewrite and improve text",inspiredBy:"Inspired by modern AI workspaces",inspiredCopy:"Qalam brings together a clean chat experience, saved conversations, writing and coding shortcuts, and a focused workspace. Work integrations such as email and calendar require a separate connection and explicit permissions.",preferences:"PREFERENCES",settingsTitle:"Settings",settingsCopy:"Configure your Qalam workspace.",language:"Language",languageDesc:"Change the interface language.",appearance:"Appearance",appearanceDesc:"A minimal black interface.",blackTheme:"Black / White",privacy:"Conversation storage",privacyDesc:"Conversations stay in this browser on this device.",localStorage:"Local",aiProvider:"AI connection",aiProviderDesc:"Gemini AI is connected through Cloudflare Pages.",notConnected:"Gemini connection",clearChats:"Delete all conversations",generalMode:"General",creativeMode:"Creative",reasoningMode:"Reasoning",codingMode:"Coding",messagePlaceholder:"Write what you need...",disclaimer:"Qalam may make mistakes. Verify important information.",noChats:"No conversations yet.",noResults:"No matching conversations.",saved:"Saved on this device.",attachUnsupported:"File selected. File reading is not enabled yet.",voiceUnsupported:"Voice input is not supported by this browser.",voiceListening:"Listening… speak now.",confirmClear:"Delete all saved conversations from this browser?",deleted:"All conversations deleted.",exported:"Conversation export prepared.",searchHint:"Search your conversations.",aiNotice:"Connecting to Gemini...",file:"File",uploadedFileContext:"Uploaded file content",thinking:"Qalam is preparing your text…",work:"Work",chat:"Chat",workEyebrow:"WORK HUB",workTitle:"What would you like to get done?",workCopy:"Choose a task or describe what you need. Qalam helps prepare the work step by step.",shortcuts:"QUICK ACTIONS",emailTask:"Email management",emailTaskDesc:"Understand messages and draft replies",supportTask:"Customer support",supportTaskDesc:"Understand requests and prepare responses",scheduleTask:"Meetings & scheduling",scheduleTaskDesc:"Organize time and prepare invitations",docsTask:"Documents & reports",docsTaskDesc:"Reports, summaries and documents",projectTask:"Project management",projectTaskDesc:"Plans, tasks and priorities",analysisTask:"Research & analysis",analysisTaskDesc:"Analyze information and support decisions",workNoteTitle:"A work assistant, not just a chat",workNote:"Qalam can currently understand what you provide and prepare drafts and plans. Email, calendar and automatic sending require connected services and permissions; your approval should be requested before anything is sent.",generalGroup:"GENERAL",workGroup:"WORKSPACE",privacyGroup:"PRIVACY & DATA",darkTheme:"Dark",open:"Open",aiConnection:"AI connection",aiConnectionDesc:"Gemini through Cloudflare Pages",connected:"Configured",storageTitle:"Conversation storage",storageDesc:"Saved locally in this browser",localOnly:"This device",shortcutsDesc:"Ready-made work and planning tasks"},
ar:{newChat:"محادثة جديدة",workspace:"مساحة العمل",home:"الرئيسية",history:"السجل",discover:"استكشف",settings:"الإعدادات",recent:"المحادثات الأخيرة",personalWorkspace:"مساحة العمل الشخصية",tagline:"ذكاء، بأسلوب متقن.",workspaceTitle:"مساحة الذكاء الاصطناعي",eyebrow:"طريقة أوضح للتفكير",greeting:"",welcomeCopy:"",learn:"تعلّم",learnDesc:"افهم شيئًا جديدًا",create:"إبداع",createDesc:"حوّل الأفكار إلى خطة",code:"برمجة",codeDesc:"أنشئ حلولًا واكتب الأكواد",plan:"تنظيم",planDesc:"رتّب مهام يومك",historyTitle:"سجل المحادثات",historyCopy:"محادثاتك السابقة محفوظة على هذا الجهاز.",searchConversations:"ابحث في المحادثات...",exportAll:"تصدير الكل",discoverTitle:"اكتشف الإمكانيات",discoverCopy:"اختر نقطة بداية لمهمتك التالية.",research:"البحث والتعلّم",researchDesc:"افهم المواضيع واستكشف الأفكار",brainstorm:"العصف الذهني",brainstormDesc:"ابتكر أفكارًا وطوّرها",programming:"البرمجة",programmingDesc:"افهم الأكواد واكتبها وأصلحها",writing:"الكتابة",writingDesc:"اكتب النصوص وأعد صياغتها وحسّنها",inspiredBy:"مستوحى من مساحات الذكاء الاصطناعي الحديثة",inspiredCopy:"يجمع Qalam بين تجربة محادثة واضحة وسجل محفوظ واختصارات للكتابة والبرمجة ومساحة عمل مركّزة. تكاملات العمل مثل البريد والتقويم تحتاج إلى ربط منفصل وصلاحيات واضحة.",preferences:"التفضيلات",settingsTitle:"الإعدادات",settingsCopy:"خصّص مساحة عمل Qalam.",language:"اللغة",languageDesc:"غيّر لغة واجهة التطبيق.",appearance:"المظهر",appearanceDesc:"واجهة سوداء بسيطة.",blackTheme:"أسود / أبيض",privacy:"حفظ المحادثات",privacyDesc:"تُحفظ المحادثات في هذا المتصفح على هذا الجهاز.",localStorage:"محلي",aiProvider:"اتصال الذكاء الاصطناعي",aiProviderDesc:"يتم الاتصال بـ Gemini عبر Cloudflare Pages.",notConnected:"اتصال Gemini",clearChats:"حذف جميع المحادثات",generalMode:"عام",creativeMode:"إبداعي",reasoningMode:"استدلال",codingMode:"برمجة",messagePlaceholder:"اكتب ما تريد صياغته...",disclaimer:"قد يخطئ Qalam. تحقّق من المعلومات المهمة.",noChats:"لا توجد محادثات بعد.",noResults:"لا توجد محادثات مطابقة.",saved:"تم الحفظ على هذا الجهاز.",attachUnsupported:"تم اختيار الملف. قراءة محتوى الملفات غير مفعّلة بعد.",voiceUnsupported:"الإدخال الصوتي غير مدعوم في هذا المتصفح.",voiceListening:"جارٍ الاستماع… تكلّم الآن.",confirmClear:"هل تريد حذف جميع المحادثات المحفوظة في هذا المتصفح؟",deleted:"تم حذف جميع المحادثات.",exported:"تم تجهيز تصدير المحادثات.",searchHint:"ابحث في محادثاتك.",aiNotice:"جارٍ الاتصال بـ Gemini...",file:"ملف",uploadedFileContext:"محتوى الملف المرفوع",thinking:"قلم يجهّز النص…",work:"العمل",chat:"المحادثة",workEyebrow:"مركز العمل",workTitle:"ماذا تريد إنجاز اليوم؟",workCopy:"اختر مهمة أو اشرح ما تحتاجه. قلم يساعدك في تجهيز العمل خطوة بخطوة.",shortcuts:"اختصارات سريعة",emailTask:"إدارة البريد",emailTaskDesc:"فهم الرسائل وتجهيز الردود",supportTask:"خدمة العملاء",supportTaskDesc:"فهم الطلبات وصياغة الردود",scheduleTask:"المواعيد والاجتماعات",scheduleTaskDesc:"تنظيم الوقت وتجهيز الدعوات",docsTask:"المستندات والتقارير",docsTaskDesc:"تقارير وملخصات ومستندات",projectTask:"إدارة المشاريع",projectTaskDesc:"خطط ومهام وأولويات",analysisTask:"البحث والتحليل",analysisTaskDesc:"تحليل المعلومات ودعم القرار",workNoteTitle:"مساعد عمل، وليس مجرد دردشة",workNote:"قلم يستطيع حاليًا فهم ما تكتبه وتجهيز المسودات والخطط. ربط البريد والتقويم وإرسال الرسائل تلقائيًا يحتاج توصيل الخدمات ومنح الصلاحيات، وسيطلب موافقتك قبل أي إرسال.",generalGroup:"عام",workGroup:"مساحة العمل",privacyGroup:"الخصوصية والبيانات",darkTheme:"داكن",open:"فتح",aiConnection:"اتصال الذكاء الاصطناعي",aiConnectionDesc:"Gemini عبر Cloudflare Pages",connected:"مهيأ بالكود",storageTitle:"حفظ المحادثات",storageDesc:"محفوظة محليًا في هذا المتصفح",localOnly:"على هذا الجهاز",shortcutsDesc:"مهام جاهزة للبريد والعمل والتخطيط"},
fr:{newChat:"Nouvelle discussion",workspace:"ESPACE DE TRAVAIL",home:"Accueil",history:"Historique",discover:"Découvrir",settings:"Paramètres",recent:"DISCUSSIONS RÉCENTES",personalWorkspace:"Espace personnel",tagline:"L’intelligence, avec précision.",workspaceTitle:"ESPACE IA",eyebrow:"UNE FAÇON PLUS CLAIRE DE PENSER",greeting:"",welcomeCopy:"",learn:"Apprendre",learnDesc:"Comprendre quelque chose",create:"Créer",createDesc:"Transformer une idée en plan",code:"Coder",codeDesc:"Créer et résoudre",plan:"Organiser",planDesc:"Structurer votre journée",historyTitle:"Historique des discussions",historyCopy:"Vos discussions précédentes, enregistrées sur cet appareil.",searchConversations:"Rechercher des discussions...",exportAll:"Tout exporter",discoverTitle:"Explorer les possibilités",discoverCopy:"Choisissez un point de départ.",research:"Recherche et apprentissage",researchDesc:"Comprendre des sujets et explorer des idées",brainstorm:"Brainstorming",brainstormDesc:"Générer et développer des idées",programming:"Programmation",programmingDesc:"Comprendre, écrire et corriger du code",writing:"Rédaction",writingDesc:"Rédiger, reformuler et améliorer",inspiredBy:"Inspiré des espaces IA modernes",inspiredCopy:"Qalam réunit une interface de discussion claire, un historique enregistré et des raccourcis pour l’écriture et le code. Les intégrations professionnelles, comme les e-mails et le calendrier, nécessitent une connexion distincte et des autorisations explicites.",preferences:"PRÉFÉRENCES",settingsTitle:"Paramètres",settingsCopy:"Configurez votre espace Qalam.",language:"Langue",languageDesc:"Changer la langue de l’interface.",appearance:"Apparence",appearanceDesc:"Une interface noire minimaliste.",blackTheme:"Noir / Blanc",privacy:"Stockage des discussions",privacyDesc:"Les discussions restent dans ce navigateur sur cet appareil.",localStorage:"Local",aiProvider:"Connexion IA",aiProviderDesc:"Gemini est connecté via Cloudflare Pages.",notConnected:"Connexion Gemini",clearChats:"Supprimer toutes les discussions",generalMode:"Général",creativeMode:"Créatif",reasoningMode:"Raisonnement",codingMode:"Code",messagePlaceholder:"Décrivez ce que vous souhaitez rédiger...",disclaimer:"Qalam peut se tromper. Vérifiez les informations importantes.",noChats:"Aucune discussion pour le moment.",noResults:"Aucune discussion correspondante.",saved:"Enregistré sur cet appareil.",attachUnsupported:"Fichier sélectionné. La lecture du contenu des fichiers n’est pas encore activée.",voiceUnsupported:"La saisie vocale n’est pas prise en charge par ce navigateur.",voiceListening:"Écoute en cours… parlez maintenant.",confirmClear:"Supprimer toutes les discussions enregistrées dans ce navigateur ?",deleted:"Toutes les discussions ont été supprimées.",exported:"Export des discussions préparé.",aiNotice:"Connexion à Gemini...",file:"Fichier",uploadedFileContext:"Contenu du fichier importé",thinking:"Qalam prépare votre texte…",searchHint:"Rechercher dans vos discussions.",work:"Travail",chat:"Discussion",generalGroup:"GÉNÉRAL",workGroup:"ESPACE DE TRAVAIL",privacyGroup:"CONFIDENTIALITÉ ET DONNÉES",darkTheme:"Sombre",open:"Ouvrir",aiConnection:"Connexion IA",aiConnectionDesc:"Gemini via Cloudflare Pages",connected:"Configuré",storageTitle:"Stockage des discussions",storageDesc:"Enregistré localement dans ce navigateur",localOnly:"Cet appareil",shortcutsDesc:"Tâches prêtes pour le travail et l’organisation"}
};


function escapeHTML(value){
 return String(value).replace(/[&<>"]/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[ch]));
}
function formatAssistantText(value){
 const escaped=escapeHTML(value);
 const lines=escaped.split("\n");
 let out="",listType=null;
 const closeList=()=>{if(listType){out+=listType==="ul"?"</ul>":"</ol>";listType=null;}};
 for(const raw of lines){
  const line=raw.trim();
  if(!line){closeList();continue;}
  const heading=line.match(/^(#{1,3})\s+(.+)$/);
  const bullet=line.match(/^[-*]\s+(.+)$/);
  const numbered=line.match(/^\d+[.)]\s+(.+)$/);
  if(heading){closeList();const level=heading[1].length;out+=`<h${level}>${heading[2]}</h${level}>`;continue;}
  if(bullet||numbered){
   const type=bullet?"ul":"ol";
   if(listType!==type){closeList();listType=type;out+=type==="ul"?"<ul>":"<ol>";}
   out+=`<li>${bullet?bullet[1]:numbered[1]}</li>`;continue;
  }
  closeList();
  let text=line.replace(/`([^`]+)`/g,"<code>$1</code>").replace(/\*\*(.+?)\*\*/g,"<strong>$1</strong>");
  out+=`<p>${text}</p>`;
 }
 closeList();return out;
}

function t(k){return translations[currentLang]?.[k]|| (currentLang==="fr"?frenchWorkTranslations[k]:null) || translations.en[k]||k}
function readChats(){
	let raw="";
	try{
	  const stored=localStorage.getItem(KEY);
	  if(!stored)return [];
	  raw=stored;
	  const parsed=JSON.parse(stored);
	  if(!Array.isArray(parsed))throw new Error("Conversation storage is not a list.");
	  return parsed.filter(c=>c&&typeof c==="object").map((c,i)=>({
	   id:String(c.id||("restored-"+i)),
	   title:String(c.title||c.name||"محادثة سابقة"),
	   created:Number(c.created)||Number(c.updated)||Date.now(),
	   updated:Number(c.updated)||Number(c.created)||Date.now(),
	   messages:Array.isArray(c.messages)?c.messages.filter(m=>m&&typeof m==="object"&&typeof m.text==="string"&&(m.role==="user"||m.role==="assistant")).map(m=>({role:m.role,text:m.text,mode:m.mode||"balanced",status:["complete","failed","stopped","disconnected"].includes(m.status)?m.status:undefined})):[],
	  })).filter(c=>c.messages.length);
	}catch(error){
	  try{if(raw&&!localStorage.getItem("qalam_chat_recovery_backup_v1"))localStorage.setItem("qalam_chat_recovery_backup_v1",raw.slice(0,2*1024*1024));}catch{}
	  console.warn("Qalam could not parse saved conversations; a recovery copy was retained when storage allowed.",error);
	  return [];
	}
}
function save(){try{localStorage.setItem(KEY,JSON.stringify(chats));}catch{toast(currentLang==="ar"?"مساحة التخزين ممتلئة؛ صدّر محادثاتك قبل متابعة الاستخدام.":currentLang==="fr"?"Le stockage est plein ; exportez vos conversations avant de continuer.":"Storage is full; export your conversations before continuing.");}}
function activeChat(){return chats.find(c=>c.id===activeId)}
function cancelActiveRequest(){
 activeRequestId++;
 activeRequestController?.abort();
 activeRequestController=null;
 $("thinkingRow")?.remove();
 const stop=$("stopButton");if(stop){stop.hidden=true;stop.style.display="none";}
 const form=$("chatForm");if(form){form.classList.remove("is-generating");form.setAttribute("aria-busy","false");}
}
function sortChatsRecent(){chats.sort((a,b)=>(Number(b.updated)||Number(b.created)||0)-(Number(a.updated)||Number(a.created)||0));}
function id(){return Date.now().toString(36)+Math.random().toString(36).slice(2,7)}
function toast(msg){const el=$("toast");el.textContent=msg;translateStaticInterface(currentLang,el);el.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove("show"),2600)}

function applyLanguage(lang){
 currentLang=lang;
 localStorage.setItem("nexora_language",lang);
 document.documentElement.lang=lang;
 document.documentElement.dir=lang==="ar"?"rtl":"ltr";
 document.querySelectorAll("[data-i18n]").forEach(el=>{
  const key=el.dataset.i18n;
  if(t(key)!==key)el.textContent=t(key);
 });
 document.querySelectorAll("[data-i18n-placeholder]").forEach(el=>{
  const key=el.dataset.i18nPlaceholder;
  el.placeholder=t(key);
 });
 translateStaticInterface(lang);
 $("languageSelect").value=lang;
 updateTopbar(currentPage);
 document.querySelectorAll("[data-prompt-en], [data-prompt-ar]").forEach(el=>{
  el.dataset.prompt=el.dataset["prompt"+lang[0].toUpperCase()+lang.slice(1)]||el.dataset.promptEn||el.dataset.promptAr;
 });
 renderRecent();
 renderHistory();
}

let currentPage="home";
const pageTitles={home:"",dashboard:"نظرة عامة",clinic:"بوابة المريض",clinicRequests:"طلبات المرضى",schedule:"المواعيد",files:"الملفات",profile:"مساحة العمل",settings:"الإعدادات",reception:"خدمة العملاء · معاينة",calls:"المكالمات · معاينة",messages:"البريد",conversation:"محادثة تجريبية",liveCall:"",tasks:"المهام",projects:"المشاريع",emailSummary:"تفاصيل الرسالة",history:"سجل المحادثات",discover:"استكشف",work:"مركز العمل"};
const pageTitlesByLanguage={
 en:{dashboard:"Overview",clinic:"Patient portal",clinicRequests:"Patient requests",schedule:"Schedule",files:"Files",profile:"Workspace",settings:"Settings",reception:"Customer service · Preview",calls:"Calls · Preview",messages:"Email",conversation:"Demo conversation",tasks:"Tasks",projects:"Projects",emailSummary:"Message details",history:"Conversation history",discover:"Explore",work:"Work center"},
 fr:{dashboard:"Vue d’ensemble",clinic:"Espace patient",clinicRequests:"Demandes des patients",schedule:"Agenda",files:"Fichiers",profile:"Espace de travail",settings:"Paramètres",reception:"Service client · Aperçu",calls:"Appels · Aperçu",messages:"E-mails",conversation:"Conversation de démonstration",tasks:"Tâches",projects:"Projets",emailSummary:"Détails du message",history:"Historique",discover:"Découvrir",work:"Espace de travail"}
};
const pageBack={dashboard:"home",clinic:"home",clinicRequests:"dashboard",schedule:"home",files:"home",profile:"settings",settings:"home",reception:"home",calls:"home",messages:"home",conversation:"messages",liveCall:"calls",tasks:"home",projects:"home",emailSummary:"home",history:"home",discover:"home",work:"home"};
const leftActions={home:"search",schedule:"edit",files:"upload",profile:"edit",reception:"settings",messages:"compose",conversation:"phone",tasks:"add",projects:"add"};
const composerPages=["home"];
function updateTopbar(page){
 const header=$("appTopbar"),left=$("topSearch"),right=$("menuBtn"),title=$("topbarTitle");
 const action=leftActions[page]||"";
 const icons={
  search:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.6"/><path d="m16 16 4.2 4.2"/></svg>',
  edit:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m4 16.8-.9 4.1 4.1-.9L19 8.2 15.8 5 4 16.8Z"/><path d="m14.8 6 3.2 3.2"/></svg>',
  upload:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V4"/><path d="m6.5 9.5 5.5-5.5 5.5 5.5"/><path d="M5 20h14"/></svg>',
  settings:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h7m4 0h5M4 17h3m4 0h9"/><circle cx="13" cy="7" r="2"/><circle cx="9" cy="17" r="2"/></svg>',
  compose:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4l11.5-11.5a2.1 2.1 0 0 0-4-2L4 18v2Z"/><path d="m14.5 7.5 3 3"/></svg>',
  phone:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 3.8 9 3l2 4.8-2 1.7a15 15 0 0 0 5.5 5.5l1.7-2 4.8 2-.8 2.5a2 2 0 0 1-2 1.5A16 16 0 0 1 5 5.8a2 2 0 0 1 1.5-2Z"/></svg>',
  add:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
  menu:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg>',
  back:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg>'
 };
 if(header)header.hidden=page==="liveCall"||page==="conversation";
 if(left){left.hidden=!action;left.innerHTML=icons[action]||icons.search;left.setAttribute("aria-label",({search:"بحث",edit:"تعديل أو إضافة",upload:"رفع ملف",settings:"الإعدادات",compose:"كتابة رسالة",phone:"اتصال",add:"إضافة"})[action]||"");}
 if(right){right.hidden=false;right.innerHTML=page==="home"?icons.menu:icons.back;right.setAttribute("aria-label",page==="home"?"القائمة":"رجوع");}
 if(title)title.textContent=pageTitlesByLanguage[currentLang]?.[page]??pageTitles[page]??"";
 document.body.dataset.qalamPage=page;
}
function setPage(page){
 const target=$(page+"Page");if(!target)return;
 currentPage=page;
 document.querySelectorAll(".page").forEach(p=>p.classList.remove("active"));
 target.classList.add("active");
 document.querySelectorAll("[data-page]").forEach(b=>b.classList.toggle("active",b.dataset.page===page));
 updateTopbar(page);
 $("composerWrap").style.display=composerPages.includes(page)?"flex":"none";
 if(page==="history")renderHistory();
 if(page==="dashboard")window.renderQalamDashboard?.();
 $("sidebar").classList.remove("open");
 $("overlay").classList.remove("show");
}
window.setPage=setPage;

function renderRecent(){
 const host=$("recentList");
 if(!host)return;
 host.innerHTML="";
 const query=($("sidebarSearch")?.value||"").trim().toLocaleLowerCase();
 const ordered=chats.slice().sort((a,b)=>(Number(b.updated)||Number(b.created)||0)-(Number(a.updated)||Number(a.created)||0));
 const filtered=ordered.filter(c=>String(c.title||"").toLocaleLowerCase().includes(query)).slice(0,12);
 if(!filtered.length){
  const empty=document.createElement("div");empty.className="recent-empty";
  empty.textContent=query?(currentLang==="ar"?"لا توجد نتائج مطابقة":"No matching chats"):(currentLang==="ar"?"لا توجد محادثات بعد":"No chats yet");
  host.appendChild(empty);return;
 }
 filtered.forEach(c=>{
  const b=document.createElement("button");
  b.className="recent-chat"+(c.id===activeId?" active":"");
  b.textContent=c.title||"محادثة";
  b.title=b.textContent;
  b.onclick=()=>openChat(c.id);
  host.appendChild(b);
 });
}


// Safe, lightweight Markdown renderer for readable assistant replies.
function escapeHTML(value){
 return String(value).replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
}
function renderRichText(value){
 const lines=escapeHTML(value).split(/\r?\n/);
 let out=[],inList=false;
 const closeList=()=>{if(inList){out.push("</ul>");inList=false;}};
 for(const line of lines){
  const trimmed=line.trim();
  if(!trimmed){closeList();out.push('<div class="md-gap"></div>');continue;}
  const heading=trimmed.match(/^(#{1,3})\s+(.+)$/);
  const bullet=trimmed.match(/^[-*•]\s+(.+)$/);
  const numbered=trimmed.match(/^\d+[.)]\s+(.+)$/);
  let content=trimmed
   .replace(/\*\*(.+?)\*\*/g,"<strong>$1</strong>")
   .replace(/\*(.+?)\*/g,"<em>$1</em>")
   .replace(/`([^`]+)`/g,'<code>$1</code>');
  if(heading){closeList();out.push('<h'+heading[1].length+'>'+heading[2]+'</h'+heading[1].length+'>');}
  else if(bullet||numbered){if(!inList){out.push('<ul>');inList=true;}out.push('<li>'+((bullet||numbered)[1].replace(/\*\*(.+?)\*\*/g,"<strong>$1</strong>"))+'</li>');}
  else{closeList();out.push('<p>'+content+'</p>');}
 }
 closeList();
 return out.join("");
}

function renderMessages(){
 const host=$("messages");
 host.innerHTML="";
 const chat=activeChat(),items=chat?.messages||[];
 $("welcome").style.display=items.length?"none":"flex";

 items.forEach(m=>{
	  const row=document.createElement("div");
	  row.className="message "+m.role;
	  if(m.status)row.dataset.status=m.status;

  const bubble=document.createElement("div");
  bubble.className="bubble";
	  bubble.innerHTML=m.role==="assistant"?renderRichText(m.text):escapeHTML(m.text).replace(/\n/g,"<br>");
	  row.appendChild(bubble);
	  if(m.role==="assistant"&&m.status){
	   const labels={complete:{ar:"اكتمل",en:"Completed",fr:"Terminé"},failed:{ar:"تعذّر الرد",en:"Failed",fr:"Échec"},stopped:{ar:"أُوقف",en:"Stopped",fr:"Arrêté"},disconnected:{ar:"غير متصل",en:"Disconnected",fr:"Déconnecté"}};
	   const state=document.createElement("span");state.className="message-state";state.textContent=labels[m.status]?.[currentLang]||labels[m.status]?.en||"";state.setAttribute("role",m.status==="failed"||m.status==="disconnected"?"alert":"status");row.appendChild(state);
	  }
	  host.appendChild(row);
  if(m.role==="assistant"){
   const actions=document.createElement("div");actions.className="message-actions";
   const copy=document.createElement("button");copy.type="button";copy.textContent=currentLang==="ar"?"نسخ النص":currentLang==="fr"?"Copier":"Copy";
   copy.onclick=()=>{if(navigator.clipboard?.writeText){navigator.clipboard.writeText(m.text).then(()=>toast(currentLang==="ar"?"تم نسخ النص":currentLang==="fr"?"Copié":"Copied")).catch(()=>toast("Copy unavailable"));}else toast("Copy unavailable");};
   actions.appendChild(copy);row.appendChild(actions);
  }
 });

 $("homePage").scrollTop=$("homePage").scrollHeight;
 renderRecent();
}

function renderHistory(){
 const host=$("historyList");
 if(!host)return;
 host.innerHTML="";
 const q=($("historySearch")?.value||"").toLowerCase();
 const filtered=chats.slice().sort((a,b)=>(Number(b.updated)||Number(b.created)||0)-(Number(a.updated)||Number(a.created)||0)).filter(c=>String(c.title||"").toLowerCase().includes(q));

 if(!filtered.length){
  host.innerHTML=`<div class="recent-empty">${q?t("noResults"):t("noChats")}</div>`;
  return;
 }

 filtered.forEach(c=>{
  const b=document.createElement("button");
  b.className="history-entry";
  const title=document.createElement("b");
  title.textContent=c.title;
  const meta=document.createElement("small");
  meta.textContent=`${Array.isArray(c.messages)?c.messages.length:0} · ${t("saved")}`;
  b.append(title,meta);
  b.onclick=()=>{
   openChat(c.id);
   setPage("home");
  };
  host.appendChild(b);
 });
}

function openChat(chatId){
 cancelActiveRequest();
 activeId=chatId;
 const chat=activeChat();if(chat)chat.updated=Date.now();
 sortChatsRecent();save();renderRecent();
 renderMessages();
 setPage("home");
}

function newChat(){
 cancelActiveRequest();
 setPage("home");
 activeId=null;
 attachedFile=null;
 attachedImage=null;
 localStorage.removeItem("qalam_last_uploaded_text");
 localStorage.removeItem("qalam_last_uploaded_name");
 if($("attachmentLabel"))$("attachmentLabel").textContent="";
 if($("fileInput"))$("fileInput").value="";
 $("messageInput").value="";
 $("messageInput").style.height="auto";
 renderMessages();
 setPage("home");
 $("messageInput").focus();
}

async function sendMessage(text){
 const value=(text??$("messageInput").value).trim();
 if(!value)return;
 if(activeRequestController){activeRequestController.abort();$("thinkingRow")?.remove();}
 const requestId=++activeRequestId;
 const controller=new AbortController();
 activeRequestController=controller;
 let chat=activeChat();
 if(!chat){
  chat={id:id(),title:value.length>42?value.slice(0,42)+"…":value,messages:[],created:Date.now()};
  chats.push(chat); activeId=chat.id;
 }
 let full=value;
 if(attachedFile)full+="\n["+t("file")+": "+attachedFile+"]";
 const fileText=localStorage.getItem("qalam_last_uploaded_text");
 const fileName=localStorage.getItem("qalam_last_uploaded_name");
 let includedUploadedText=false;
 if(fileText&&attachedFile&&attachedFile===fileName){
  full+="\n\n"+t("uploadedFileContext")+" ("+(fileName||"")+"): \n"+fileText.slice(0,12000);
  includedUploadedText=true;
 }
 const imageForRequest=attachedImage;
 chat.messages.push({role:"user",text:full,mode:$("modeSelect").value});
 chat.updated=Date.now();sortChatsRecent();
 save(); attachedFile=null; attachedImage=null; $("attachmentLabel").textContent="";
 if(includedUploadedText){localStorage.removeItem("qalam_last_uploaded_text");localStorage.removeItem("qalam_last_uploaded_name");}
 $("messageInput").value=""; $("messageInput").style.height="auto";
 renderMessages(); renderRecent();
	  const thinking=document.createElement("div");
	  thinking.id="thinkingRow"; thinking.className="message assistant thinking";
	  thinking.setAttribute("role","status");thinking.setAttribute("aria-live","polite");thinking.setAttribute("aria-label",t("thinking"));
 const bubble=document.createElement("div"); bubble.className="bubble thinking-bubble";
 const dots=document.createElement("span"); dots.className="thinking-dots";
 for(let i=0;i<3;i++){const dot=document.createElement("i");dots.appendChild(dot);}
 bubble.appendChild(dots); thinking.appendChild(bubble); $("messages").appendChild(thinking);
 $("stopButton").hidden=false;$("stopButton").style.display="inline-flex";
 $("chatForm").classList.add("is-generating");$("chatForm").setAttribute("aria-busy","true");
 try{
  const prefs=(()=>{try{return JSON.parse(localStorage.getItem("qalam_preferences")||"{}");}catch{return {};}})();
  const history=window.QalamChatHistory.build(chat.messages,prefs.memory!==false);
  const response=await fetch("/api/chat",{
   method:"POST",headers:{"Content-Type":"application/json"},signal:controller.signal,
   body:JSON.stringify({message:full,messages:history,mode:chat.messages[chat.messages.length-1].mode,responseStyle:prefs.responseStyle||"balanced",customInstructions:localStorage.getItem("qalam_custom_instructions")||"",image:imageForRequest})
  });
  let data; try{data=await response.json();}catch{throw new Error("The server returned an invalid response.");}
  if(requestId!==activeRequestId)return;
  if(!response.ok)throw new Error(data.error||"Server error ("+response.status+").");
  if(!data.answer)throw new Error("The AI returned an empty response. Please try again.");
	  chat.messages.push({role:"assistant",text:data.answer,status:"complete"}); save(); renderMessages();
  if(voiceModeActive) speakVoiceAnswer(data.answer);
 }catch(error){
  if(requestId!==activeRequestId)return;
  if(error.name!=="AbortError"){
   const detail=String(error.message||"");
   const prefix=currentLang==="ar"?"تعذّر الحصول على رد من قلم: ":currentLang==="fr"?"Impossible d’obtenir une réponse de Qalam : ":"Qalam could not respond: ";
	   chat.messages.push({role:"assistant",text:prefix+detail,status:navigator.onLine===false?"disconnected":"failed"});save();renderMessages();
  }
 }finally{
  if(requestId===activeRequestId){
   activeRequestController=null;$("stopButton").hidden=true;$("stopButton").style.display="none";
   $("thinkingRow")?.remove();$("chatForm").classList.remove("is-generating");$("chatForm").setAttribute("aria-busy","false");
  }
 }
 renderRecent();
}


function stopVoiceMode(showNotice=true){
 voiceModeActive=false;voiceSpeaking=false;
 try{voiceRecognition?.stop();}catch{}
 voiceRecognition=null;
 if("speechSynthesis" in window)window.speechSynthesis.cancel();
 $("voiceModeButton")?.classList.remove("active");
 $("voiceModeButton")?.setAttribute("aria-pressed","false");
 if(showNotice)toast(currentLang==="ar"?"تم إنهاء المحادثة الصوتية":"Voice conversation ended");
}
function beginVoiceListening(){
 if(!voiceModeActive||voiceSpeaking||activeRequestController)return;
 const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!SR){toast(currentLang==="ar"?"الإملاء الصوتي غير مدعوم في هذا المتصفح":"Speech recognition is unavailable");stopVoiceMode(false);return;}
 try{
  const rec=new SR();voiceRecognition=rec;
  rec.lang=currentLang==="ar"?"ar-TN":currentLang==="fr"?"fr-FR":"en-US";
  rec.continuous=false;rec.interimResults=false;
  rec.onresult=e=>{
   const spoken=e.results?.[0]?.[0]?.transcript?.trim();
   if(spoken&&voiceModeActive){$("messageInput").value=spoken;sendMessage(spoken);}
  };
  rec.onerror=e=>{
   if(e.error==="not-allowed"||e.error==="service-not-allowed"){stopVoiceMode(false);toast(currentLang==="ar"?"اسمح بالوصول إلى الميكروفون لتفعيل الصوت.":"Allow microphone access to use voice mode.");}
   else if(voiceModeActive&&!activeRequestController)toast(currentLang==="ar"?"لم أتمكن من سماعك. حاول مرة أخرى.":"Could not hear you. Try again.");
  };
  rec.onend=()=>{if(voiceModeActive&&!voiceSpeaking&&!activeRequestController)setTimeout(beginVoiceListening,450);};
  rec.start();
 }catch{toast(currentLang==="ar"?"تعذّر تشغيل الميكروفون":"Could not start microphone");}
}
function speakVoiceAnswer(text){
 if(!voiceModeActive)return;
 if(!("speechSynthesis" in window)||!("SpeechSynthesisUtterance" in window)){beginVoiceListening();return;}
 try{
  voiceSpeaking=true;try{voiceRecognition?.stop();}catch{}
  const clean=String(text).replace(/[*#`_>]/g," ").replace(/\[([^\]]+)\]\([^)]+\)/g,"$1");
  const utterance=new SpeechSynthesisUtterance(clean);
  utterance.lang=currentLang==="ar"?"ar-TN":currentLang==="fr"?"fr-FR":"en-US";
  utterance.rate=1;utterance.pitch=1;
  utterance.onend=()=>{voiceSpeaking=false;if(voiceModeActive)beginVoiceListening();};
  utterance.onerror=()=>{voiceSpeaking=false;if(voiceModeActive)beginVoiceListening();};
  window.speechSynthesis.cancel();window.speechSynthesis.speak(utterance);
 }catch{voiceSpeaking=false;beginVoiceListening();}
}
function toggleVoiceMode(){
 if(voiceModeActive){stopVoiceMode();return;}
 const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!SR){toast(currentLang==="ar"?"المحادثة الصوتية غير مدعومة في هذا المتصفح":"Voice mode is unavailable");return;}
 voiceModeActive=true;$("voiceModeButton")?.classList.add("active");$("voiceModeButton")?.setAttribute("aria-pressed","true");
 toast(currentLang==="ar"?"قلم يستمع إليك الآن. اضغط زر الصوت لإنهاء المحادثة.":"Qalam is listening. Tap voice again to end.");
 beginVoiceListening();
}

function renderUploadedFiles(){
 const host=$("uploadedFileList"),empty=$("filesEmptyState");if(!host)return;
 let items=[];try{items=JSON.parse(localStorage.getItem("qalam_uploaded_files")||"[]");}catch{}
 if(!Array.isArray(items))items=[];
 host.innerHTML="";
 items.forEach((item,index)=>{
  const entry=document.createElement("div");entry.className="reference-file-entry";
  const row=document.createElement("button");row.type="button";row.className="reference-file-row";
  row.innerHTML="<span class='file-preview-pill'>معاينة</span><span class='file-row-copy'><b></b><small></small></span><span class='reference-file-icon'>▤</span>";
  row.querySelector("b").textContent=item.name||"ملف";row.querySelector("small").textContent=(item.type||"ملف")+" · "+(item.size||"");
  row.dataset.fileName=item.name||"ملف";row.dataset.fileSummary=item.summary||"لا يوجد ملخص محفوظ لهذا الملف.";row.dataset.fileIndex=String(index);
  const remove=document.createElement("button");remove.type="button";remove.className="reference-file-delete";remove.textContent="×";remove.setAttribute("aria-label","إزالة الملف من القائمة");remove.title="إزالة من القائمة";
  remove.dataset.fileIndex=String(index);entry.append(row,remove);host.appendChild(entry);
 });
 if(empty)empty.hidden=items.length>0;
}
window.renderUploadedFiles=renderUploadedFiles;
function enterProfileEdit(){
 const form=$("profileForm");if(!form)return;
 form.querySelectorAll("input").forEach(input=>input.disabled=false);
 $("profileEditActions")?.removeAttribute("hidden");
 $("profileNameInput").focus();
}
function addProject(){
 setPage("projects");
 $("newProjectInput")?.focus();
}
function exportChats(){
 const data=JSON.stringify(chats,null,2);
 const blob=new Blob([data],{type:"application/json"});
 const url=URL.createObjectURL(blob);
 const a=document.createElement("a");
 a.href=url;
 a.download="qalam-conversations.json";
 a.click();
 URL.revokeObjectURL(url);
 toast(t("exported"));
}

document.querySelectorAll("[data-page]").forEach(b=>{
 b.addEventListener("click",()=>setPage(b.dataset.page));
});

document.addEventListener("click",e=>{const target=e.target.closest("[data-open-page]");if(target){e.preventDefault();setPage(target.dataset.openPage);}});


document.querySelectorAll("[data-work-prompt]").forEach(b=>b.addEventListener("click",()=>{const key="workPrompt"+currentLang[0].toUpperCase()+currentLang.slice(1);setPage("home");sendMessage(b.dataset[key]||b.dataset.workPrompt);}));
document.querySelectorAll("[data-go-work]").forEach(b=>b.addEventListener("click",()=>setPage("work")));

document.querySelectorAll("[data-prompt-en], [data-prompt-ar]").forEach(b=>{
 b.addEventListener("click",()=>{
  setPage("home");
  sendMessage(b.dataset["prompt"+currentLang[0].toUpperCase()+currentLang.slice(1)]||b.dataset.promptEn||b.dataset.promptAr);
 });
});

$("newChat")?.addEventListener("click",newChat);
 $("sidebarSearchToggle")?.addEventListener("click",()=>{$("sidebarSearchField").classList.toggle("show");if($("sidebarSearchField").classList.contains("show"))$("sidebarSearch").focus();});

$("chatForm").addEventListener("submit",e=>{
 e.preventDefault();
 sendMessage();
});

$("messageInput").addEventListener("input",e=>{
 $("chatForm").classList.toggle("has-text",!!e.target.value.trim());
 e.target.style.height="auto";
 e.target.style.height=Math.min(e.target.scrollHeight,210)+"px";
});

$("topSettingsButton")?.addEventListener("click",()=>setPage("settings"));
$("menuBtn").addEventListener("click",()=>{
 if(currentPage!=="home"){setPage(pageBack[currentPage]||"home");return;}
 $("sidebar").classList.add("open");
 $("overlay").classList.add("show");
});

$("closeSidebar").addEventListener("click",()=>{
 $("sidebar").classList.remove("open");
 $("overlay").classList.remove("show");
});

$("overlay").addEventListener("click",()=>{
 $("sidebar").classList.remove("open");
 $("overlay").classList.remove("show");
});

$("topSearch").addEventListener("click",()=>{
 switch(currentPage){
  case "home": setPage("history"); $("historySearch")?.focus(); break;
  case "schedule": $("scheduleTitle")?.focus(); break;
  case "files": $("knowledgeFile")?.click(); break;
  case "profile": enterProfileEdit(); break;
  case "reception": setPage("settings"); break;
  case "messages": $("composeMailButton")?.click(); break;
  case "conversation": setPage("liveCall"); break;
  case "tasks": $("newTaskInput")?.focus(); break;
  case "projects": addProject(); break;
 }
});

$("historySearch").addEventListener("input",renderHistory);
$("exportAll").addEventListener("click",exportChats);

$("clearChats")?.addEventListener("click",()=>{
 if(confirm(t("confirmClear"))){
	  chats=[];
	  activeId=null;
	  save();
	  try{localStorage.removeItem("qalam_chat_recovery_backup_v1");}catch{}
	  renderRecent();
  renderHistory();
  renderMessages();
  toast(t("deleted"));
 }
});

$("languageSelect").addEventListener("change",e=>applyLanguage(e.target.value));

$("attachButton").addEventListener("click",()=>$("fileInput").click());

$("fileInput").addEventListener("change",async e=>{
 const f=e.target.files?.[0];if(!f)return;
 localStorage.removeItem("qalam_last_uploaded_text");localStorage.removeItem("qalam_last_uploaded_name");
 attachedFile=f.name;attachedImage=null;
 if(f.type.startsWith("image/")){
  if(f.size>5*1024*1024){attachedFile=null;attachedImage=null;$("attachmentLabel").textContent="";toast("الصورة أكبر من 5 MB.");e.target.value="";return;}
  try{const dataUrl=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(f);});attachedImage={mimeType:f.type,data:String(dataUrl).split(",")[1]};$("attachmentLabel").textContent="▧ "+f.name+" · صورة جاهزة";}
  catch{attachedFile=null;attachedImage=null;$("attachmentLabel").textContent="";toast("تعذرت قراءة الصورة.");}
 }else if(["txt","csv","json","md"].includes(f.name.split(".").pop().toLowerCase())){
  try{const content=(await f.text()).slice(0,12000);localStorage.setItem("qalam_last_uploaded_text",content);localStorage.setItem("qalam_last_uploaded_name",f.name);$("attachmentLabel").textContent="＋ "+f.name+" · نص جاهز";}
  catch{attachedFile=null;localStorage.removeItem("qalam_last_uploaded_text");localStorage.removeItem("qalam_last_uploaded_name");$("attachmentLabel").textContent="";toast("تعذرت قراءة الملف.");}
 }else{attachedFile=null;$("attachmentLabel").textContent="";toast("هذا النوع لا يمكن تحليله داخل المحادثة بعد. أرفق صورة أو ملف TXT أو CSV أو JSON أو MD.");}
 e.target.value="";
});

$("voiceButton")?.addEventListener("click",()=>{
 const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!SR){toast(t("voiceUnsupported"));return;}
 const recognition=new SR();
 recognition.lang=currentLang==="ar"?"ar-TN":currentLang==="fr"?"fr-FR":"en-US";
 recognition.continuous=false;recognition.interimResults=false;
 recognition.onstart=()=>toast(t("voiceListening"));
 recognition.onresult=e=>{$("messageInput").value+=($("messageInput").value?" ":"")+e.results[0][0].transcript;};
 try{recognition.start();}catch{toast(t("voiceUnsupported"));}
});
$("voiceModeButton")?.addEventListener("click",toggleVoiceMode);

$("topVoiceButton")?.addEventListener("click",toggleVoiceMode);
 $("sidebarSearch")?.addEventListener("input",renderRecent);

	$("stopButton").addEventListener("click",()=>{
	 if(voiceModeActive)stopVoiceMode(false);
	 if("speechSynthesis" in window)window.speechSynthesis.cancel();
	 const chat=activeChat();
	 if(activeRequestController&&chat&&chat.messages.at(-1)?.role==="user"){
	  const stoppedText=currentLang==="ar"?"تم إيقاف الرد.":currentLang==="fr"?"La réponse a été arrêtée.":"Response stopped.";
	  chat.messages.push({role:"assistant",text:stoppedText,status:"stopped"});save();renderMessages();
	 }
	 cancelActiveRequest();
	 toast(currentLang==="ar"?"تم إيقاف الرد":currentLang==="fr"?"Réponse arrêtée":"Response stopped");
	});

function loadLocalPreferences(){
 try{
  const saved=JSON.parse(localStorage.getItem("qalam_preferences")||"{}");
  if($("memoryToggle"))$("memoryToggle").checked=saved.memory!==false;
  if($("responseStyleSelect"))$("responseStyleSelect").value=saved.responseStyle||"balanced";
  const name=localStorage.getItem("qalam_profile_name")||"مساحة العمل";
  if($("profileNameInput"))$("profileNameInput").value=name;
  if($("profileDisplayName"))$("profileDisplayName").textContent=name;
  if($("settingsProfileName"))$("settingsProfileName").textContent=name;
 }catch{}
}
function saveLocalPreferences(){
 const data={memory:$("memoryToggle")?.checked!==false,responseStyle:$("responseStyleSelect")?.value||"balanced"};
 localStorage.setItem("qalam_preferences",JSON.stringify(data));
}
$("profileForm")?.addEventListener("submit",event=>{
 event.preventDefault();
 const name=$("profileNameInput").value.trim();
 if(!name){toast("اكتب اسم مساحة العمل.");return;}
 localStorage.setItem("qalam_profile_name",name);
 if($("profileDisplayName"))$("profileDisplayName").textContent=name;
 if($("settingsProfileName"))$("settingsProfileName").textContent=name;
 $("profileForm").querySelectorAll("input").forEach(input=>input.disabled=true);
 $("profileEditActions")?.setAttribute("hidden","hidden");toast("تم حفظ الاسم على هذا الجهاز.");
});
$("cancelProfileEdit")?.addEventListener("click",()=>{
 loadLocalPreferences();
 $("profileForm")?.querySelectorAll("input").forEach(input=>input.disabled=true);
 $("profileEditActions")?.setAttribute("hidden","hidden");
});

// Patient contact demo: local-only records; never sends an external SMS or places a call.
(()=>{
	 const key="qalam_patient_demo_v1";
	 const read=()=>{try{const x=JSON.parse(localStorage.getItem(key)||"[]");return Array.isArray(x)?x:[];}catch{return [];}};
	 let patients=read(),active=null;
	 const count=$("patientDemoCount");if(count)count.textContent=String(patients.length);
	 const save=()=>localStorage.setItem(key,JSON.stringify(patients));
 const render=()=>{
  const host=$("patientDemoList"),transcript=$("patientDemoTranscript");
  if(!host||!transcript)return;
  host.innerHTML="";
  if(!patients.length){host.innerHTML='<div class="files-empty-state"><b>لا يوجد مرضى تجريبيون</b><p>أضف سجلًا وهميًا لتجربة صندوق التواصل.</p></div>';}
  patients.forEach(p=>{
   const b=document.createElement("button");b.type="button";b.className="patient-demo-row"+(p.id===active?" selected":"");
   const title=document.createElement("b"),phone=document.createElement("small");
   title.textContent=p.name;phone.textContent=p.phone;b.append(title,phone);
   b.addEventListener("click",()=>{active=p.id;render();});
   host.appendChild(b);
  });
  const count=$("patientDemoCount");if(count)count.textContent=String(patients.length);
  const p=patients.find(x=>x.id===active);
  $("patientDemoActiveName").textContent=p?.name||"اختر سجلًا تجريبيًا";
  $("patientDemoActivePhone").textContent=p?p.phone+" · سجل محلي فقط":"لا يوجد اتصال خارجي";
  $("patientDemoMessage").disabled=!p;$("patientDemoSend").disabled=!p;
  transcript.innerHTML="";
  if(!p){transcript.innerHTML='<p class="prototype-note">اختر سجلًا لعرض المحادثة.</p>';return;}
  if(!p.messages.length){transcript.innerHTML='<p class="prototype-note">لا توجد رسائل بعد. أرسل رسالة اختبار لتجربة رد Qalam.</p>';return;}
  p.messages.forEach(m=>{const el=document.createElement("div");el.className="patient-demo-message "+m.role;const who=document.createElement("b");who.textContent=m.role==="patient"?(document.documentElement.lang==="en"?"Patient":document.documentElement.lang==="fr"?"Patient":"المريض"):"Qalam";const body=document.createElement("p");body.textContent=m.text;el.append(who,body);transcript.appendChild(el);});
  transcript.scrollTop=transcript.scrollHeight;
 };
 $("patientDemoForm")?.addEventListener("submit",e=>{
  e.preventDefault();const name=$("patientDemoName").value.trim(),phone=$("patientDemoPhone").value.trim();
  if(!name||!phone)return;
  const p={id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),name,phone,messages:[]};
  patients.unshift(p);active=p.id;save();e.target.reset();render();
 });
 $("patientDemoMessageForm")?.addEventListener("submit",async e=>{
  e.preventDefault();const p=patients.find(x=>x.id===active),input=$("patientDemoMessage"),value=input.value.trim();if(!p||!value)return;
  p.messages.push({role:"patient",text:value,at:Date.now()});input.value="";save();render();
  const waiting={role:"assistant",text:currentLang==="en"?"Qalam is typing a reply…":currentLang==="fr"?"Qalam rédige une réponse…":"Qalam يكتب الرد…",at:Date.now()};p.messages.push(waiting);render();
  try{
   const history=p.messages.slice(0,-1).slice(-12).map(m=>({role:m.role==="patient"?"user":"model",text:m.text}));
   const r=await fetch("/api/chat",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({message:value,messages:history,mode:"balanced",customInstructions:"أنت موظف استقبال تجريبي لعيادة. لا تشخّص ولا تصف علاجًا ولا تطلب بيانات صحية حساسة. اجمع سبب التواصل بشكل عام، وأحل أي سؤال طبي أو حالة عاجلة إلى موظف العيادة."})});
   const data=await r.json();if(!r.ok)throw new Error(data.error||"تعذر الحصول على الرد.");
   waiting.text=data.answer||(document.documentElement.lang==="en"?"No response was received.":document.documentElement.lang==="fr"?"Aucune réponse n’a été reçue.":"لم يصل رد.");
  }catch(err){waiting.text=(document.documentElement.lang==="en"?"Could not reply: ":document.documentElement.lang==="fr"?"Impossible de répondre : ":"تعذر الرد: ")+err.message;}
  save();render();
 });
 render();
})();

loadLocalPreferences();
$("profileForm")?.querySelectorAll("input").forEach(input=>input.disabled=true);
$("profileEditActions").hidden=true;
["memoryToggle","responseStyleSelect"].forEach(id=>$(id)?.addEventListener("change",saveLocalPreferences));
document.querySelectorAll("[data-settings-action]").forEach(button=>button.addEventListener("click",()=>{
 const action=button.dataset.settingsAction;
 if(action==="instructions"){
  $("customInstructionsInput").value=localStorage.getItem("qalam_custom_instructions")||"";
  $("instructionsModal").hidden=false;$("customInstructionsInput").focus();
 }else if(action==="connections")toast("ربط البريد والتقويم يحتاج حسابات خدمات خارجية وموافقة المستخدم.");
 else if(action==="privacy")toast("المحادثات محفوظة في هذا المتصفح. راجع خيار حذف المحادثات في الإعدادات.");
}));
const instructionsModal=$("instructionsModal");
function closeInstructionsModal(){if(instructionsModal)instructionsModal.hidden=true;}
$("closeInstructionsModal")?.addEventListener("click",closeInstructionsModal);
$("cancelInstructions")?.addEventListener("click",closeInstructionsModal);
instructionsModal?.addEventListener("click",event=>{if(event.target===instructionsModal)closeInstructionsModal();});
$("instructionsForm")?.addEventListener("submit",event=>{
 event.preventDefault();localStorage.setItem("qalam_custom_instructions",$("customInstructionsInput").value.trim());
 closeInstructionsModal();toast("حُفظت التعليمات محليًا.");
});
loadLocalPreferences();
renderUploadedFiles();
$("stopButton").style.display="none";

setPage("home");
applyLanguage(currentLang);
sortChatsRecent();
renderRecent();
renderMessages();
$("chatForm").classList.toggle("has-text",!!$("messageInput").value.trim());
    


// Register the Qalam service worker so the installed PWA can cache and update its app shell.
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./service-worker.js").catch((error) => {
      console.warn("Qalam offline support could not be enabled:", error);
    });
  });
}
