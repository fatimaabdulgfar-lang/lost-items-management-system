/**
 * Bilingual interface text (English / Arabic).
 *
 * How it works:
 * - The chosen language is stored in localStorage under LANG_STORAGE_KEY.
 * - TEXT always points at the dictionary (TEXT_EN or TEXT_AR) for the
 *   current language, so the rest of the app just uses TEXT.someKey
 *   exactly like before.
 * - CATEGORY_LABELS / LOCATION_LABELS / STATUS_LABELS / MATCH_STATUS_LABELS
 *   translate the *display* of values that are stored in the database in
 *   English (item.category, item.location "Other" excluded, item.status,
 *   match_records.status). The English value stored in the database never
 *   changes, so old and new records stay consistent - only the label shown
 *   to the user changes with the language.
 * - applyI18n() walks the DOM for [data-i18n] / [data-i18n-placeholder]
 *   attributes and fills in the current language's text. It runs
 *   automatically on DOMContentLoaded for every page that includes this
 *   file, and can be called again manually after re-rendering.
 */

var LANG_STORAGE_KEY = "app_lang";

function getLang() {
  try {
    return localStorage.getItem(LANG_STORAGE_KEY) === "ar" ? "ar" : "en";
  } catch (e) {
    return "en";
  }
}

function setLang(lang) {
  try {
    localStorage.setItem(LANG_STORAGE_KEY, lang === "ar" ? "ar" : "en");
  } catch (e) {
    // localStorage unavailable - ignore, page will just stay in current language
  }
  window.location.reload();
}

var CURRENT_LANG = getLang();

var TEXT_EN = {
  // App / branding
  appName: "Lost Items Management System",
  university: "Najran University",
  college: "College of Computer Science and Information System",
  department: "Department of Information System",
  tagline: "A campus system for students, staff, and university security to report lost belongings, register found items, search records, and document possible matches.",

  // Nav / common actions
  login: "Log In",
  register: "Create Account",
  logout: "Log Out",
  dashboard: "Dashboard",
  search: "Search Items",
  reportLost: "Report Lost Item",
  reportFound: "Register Found Item",
  myReports: "My Reports",
  foundItems: "Found Items",
  admin: "Admin",
  profile: "Profile",
  home: "Home",
  loading: "Loading...",
  save: "Save",
  submit: "Submit",
  cancel: "Cancel",
  noResults: "No items match your search.",
  required: "Please fill in all required fields.",
  view: "View",
  searchBtn: "Search",
  resetBtn: "Reset",
  languageSwitchLabel: "العربية",

  // Home page
  featureLostTitle: "Report a lost item",
  featureLostText: "Students and staff can record the item name, category, date, location, and optional pictures.",
  featureFoundTitle: "Register found items",
  featureFoundText: "University Security documents found property so the campus has one organized record.",
  featureSearchTitle: "Search and match",
  featureSearchText: "Users can search by name, category, date, and location. The system stores a simple match score for similar lost and found records.",
  useLocalServerWarning: "Open this app from a local web server, not as a file. In the project folder run: python -m http.server 8000 then visit http://localhost:8000",

  // Login page
  loginTitle: "Log in",
  loginLead: "Use your university email and password.",
  universityEmailLabel: "University email",
  passwordLabel: "Password",
  passwordRequired: "Password is required.",
  supabaseNotConfigured: "Set SUPABASE_URL and SUPABASE_ANON_KEY in js/config.js first.",
  signingIn: "Signing in...",
  accountCreatedMsg: "Account created. You can log in now. If login fails, confirm the email in Supabase or disable email confirmation for testing.",
  inactiveAccountMsg: "This account is inactive or has no profile. Ask an administrator for help.",
  loginFailed: "Login failed.",

  universityEmailHintDomainPrefix: "Use your university email ending with",

  // Register page
  registerTitle: "Create account",
  fullNameLabel: "Full name",
  confirmPasswordLabel: "Confirm password",
  accountTypeLabel: "Account type",
  studentOption: "Student",
  staffOption: "Staff",
  creatingAccount: "Creating account...",
  fillAllFields: "Please fill in all fields.",
  publicRoleError: "Public registration allows Student or Staff only.",
  passwordTooShort: "Password must be at least 8 characters.",
  passwordMismatch: "Password and confirm password do not match.",
  registrationFailed: "Registration failed.",

  // Dashboard
  welcomeText: "Welcome,",
  roleLabel: "Role:",
  statLost: "Lost items",
  statFound: "Found items",
  statReturned: "Returned items",
  statMine: "My records",
  matchesHint: "Possible matches visible to you:",
  quickActions: "Quick actions",
  actionReportLostTitle: "Report Lost Item",
  actionReportLostText: "Record an item you lost on campus.",
  actionSearchTitle: "Search Items",
  actionSearchStudentText: "Filter by name, category, date, or location.",
  actionMyReportsTitle: "My Reports",
  actionMyReportsText: "Review the reports you submitted.",
  actionRegisterFoundTitle: "Register Found Item",
  actionRegisterFoundText: "Document an item received by security.",
  actionSearchSecurityText: "Browse lost and found records.",
  actionFoundItemsTitle: "Found Items",
  actionFoundItemsText: "Open records you registered.",
  actionManageUsersTitle: "Manage Users",
  actionManageUsersText: "View accounts and assign roles.",
  actionManageItemsTitle: "Manage Items",
  actionManageItemsText: "Update status or remove records.",
  actionStatsTitle: "Statistics",
  actionStatsText: "Simple counts for university reporting.",
  dashboardLoadError: "Could not load dashboard statistics.",

  // Search page
  searchItemsTitle: "Search items",
  searchLead: "Filter by item name, category, date, location, and status.",
  itemNameLabel: "Item name",
  categoryLabel: "Category",
  dateLabel: "Date",
  locationLabel: "Location",
  locationPlaceholder: "Library",
  statusLabel: "Status",
  statusLostOption: "Lost",
  statusPotentialMatchOption: "Potential Match",
  statusFoundOption: "Found",
  statusReturnedOption: "Returned",
  anyCategory: "Any category",
  anyStatus: "Any status",
  searching: "Searching...",
  searchFailed: "Search failed.",

  // Report lost page
  reportLostTitle: "Report lost item",
  reportLostLeadPrefix: "Students and staff can document an item lost on campus. Status is saved as",
  statLostWord: "lost",
  itemNamePlaceholder: "Student ID card",
  chooseCategory: "Choose a category",
  dateLostLabel: "Date lost",
  chooseLocation: "Choose a campus location",
  otherLocationLabel: "If Other, type the place",
  otherLocationPlaceholder: "Building or room",
  descriptionLabel: "Description",
  descriptionPlaceholder: "Color, brand, identifying marks",
  picturesLabel: "Pictures (optional, multiple allowed)",
  imagesHint: "Images are optional. You may attach more than one picture.",
  submitReportBtn: "Submit report",
  viewItemBtn: "View item",
  searchItemsBtn: "Search items",
  savingReport: "Saving report...",
  reportSavedMsg: "Lost item report saved.",
  possibleMatchesFoundPrefix: "Possible matches found:",
  possibleMatchesFoundSuffix: "Open the item to review them.",
  noMatchesYet: "No possible matches yet.",
  imagesUploadFailedPrefix: "The report was saved, but images failed:",
  matchingFailedPrefix: "Matching could not be stored:",
  couldNotSaveLostReport: "Could not save the lost item report.",

  // Report found page
  activeLostItemsTitle: "Active Lost Items List",
  noActiveLostItems: "No active lost items found.",
  foundItemsListTitle: "Found Items List",
  noFoundItemsYet: "No found items yet.",
  colLostItem: "Lost Item",
  colCategory: "Category",
  colLocation: "Location",
  colDateLost: "Date Lost",
  colAction: "Action",
  colFoundItem: "Found Item",
  colDateFound: "Date Found",
  foundBtn: "Found",
  confirmMarkFound: "Are you sure you want to mark this item as Found?",
  updateBlockedMsg: "No item was updated. Check the UPDATE permissions (RLS Policy) on the items table for the security role in Supabase.",
  markedFoundSuccess: "Item marked as Found successfully!",
  updateFailedPrefix: "Failed to update:",
  errorLoadingPrefix: "Error:",

  // My reports page
  foundItemsRegisteredTitle: "Found items you registered",
  myReportsTitle2: "My reports",
  recordsCreatedLead: "Records created by your account.",
  noRecordsYet: "You have not created any item records yet.",
  couldNotLoadRecords: "Could not load your records.",

  // Admin page
  administrationTitle: "Administration",
  generateReportBtn: "Generate System Report",
  adminLead: "Simple user, item, and count reports for university administration.",
  statTotalUsers: "Total users",
  usersSectionTitle: "Users",
  addUserBtn: "+ Add New User/Security",
  addNewUserTitle: "Add New User",
  universityEmailFieldLabel: "University Email",
  roleFieldLabel: "Role",
  securityOption: "Security (Campus Guard)",
  adminOption: "Admin",
  saveUserChangesBtn: "Save User Changes",
  colName: "Name",
  colEmail: "Email",
  colRole: "Role",
  colCreated: "Created",
  colActions: "Actions",
  saveRoleBtn: "Save role",
  itemsSectionTitle: "Items",
  colTitle: "Title",
  colDate: "Date",
  colStatus: "Status",
  deleteBtn: "Delete",
  userRoleUpdated: "User role updated.",
  couldNotUpdateRole: "Could not update the role.",
  itemUpdated: "Item updated.",
  couldNotUpdateItem: "Could not update the item.",
  confirmDeleteItem: "Delete this item and its images/matches?",
  itemDeleted: "Item deleted.",
  couldNotDeleteItem: "Could not delete the item.",
  couldNotLoadAdminData: "Could not load admin data.",

  // Admin: user management + reports (added)
  editBtn: "Edit",
  editUserTitle: "Edit User",
  passwordEditHint: "Leave blank to keep the current password.",
  userCreated: "User added successfully.",
  userUpdated: "User updated successfully.",
  userDeleted: "User deleted.",
  confirmDeleteUser: "Delete this user account?",
  couldNotSaveUser: "Could not save the user.",
  couldNotDeleteUser: "Could not delete the user.",
  reportGenerated: "System report downloaded.",
  rptTitle: "Lost Items Management System - Report",
  rptGeneratedOn: "Generated on",
  rptSummary: "Summary",
  rptTotalUsers: "Total users",
  rptTotalItems: "Total items",
  rptLost: "Lost items",
  rptFound: "Found items",
  rptReturned: "Returned items",
  rptByCategory: "Items by category",
  rptByLocation: "Items by location",
  rptItemsList: "Items list",
  rptCount: "Count",

  // Security: register found item (added)
  registerFoundFormTitle: "Register a found item",
  registerFoundFormLead: "Document an item received by security. Status is saved as Found.",
  dateFoundLabel: "Date found",
  selectCategory: "Select category",
  selectLocation: "Select location",
  otherLocationRequired: "Please type the place when you choose Other.",
  foundReportSaved: "Found item registered successfully.",
  couldNotSaveFoundReport: "Could not register the found item.",
  possibleMatchesFound: "Possible matching lost reports found:",
  noMatchesYet: "No matching lost reports yet. The item is kept for future matching.",
  returnedBtn: "Returned",

  // Notifications, password, admin item edit (added)
  notificationsTitle: "Notifications",
  noNotifications: "No notifications yet.",
  markAllReadBtn: "Mark all as read",
  notifMatchOwner: "A possible match was found for your lost report:",
  notifMatchSecurity: "A lost report may match the found item:",
  homeStatsTitle: "System statistics",
  homeStatTotal: "Total reports",
  homeStatReturned: "Returned to owners",
  homeStatFound: "Found items held by security",
  homeStatMatching: "Under search and matching",
  refsTitle: "Links and references",
  refNU: "Najran University",
  refVision: "Saudi Vision 2030",
  refGov: "GOV.SA National Platform",
  refDga: "Digital Government Authority",
  refSdaia: "SDAIA",
  notifFoundOwner: "Good news! Your lost item has been found:",
  notifReturnedOwner: "Your item has been handed over:",
  foundItemsPageLead: "All found items currently held by security.",
  markReturnedBtn: "Mark as returned",
  changePasswordTitle: "Change password",
  currentPasswordLabel: "Current password",
  newPasswordLabel: "New password",
  confirmNewPasswordLabel: "Confirm new password",
  passwordChanged: "Password changed successfully.",
  passwordsMismatch: "The new passwords do not match.",
  passwordTooShort: "The new password must be at least 6 characters.",
  couldNotChangePassword: "Could not change the password.",
  editItemTitle: "Edit Item",
  saveItemChangesBtn: "Save Item Changes",
  itemSaved: "Item updated successfully.",
  couldNotSaveItem: "Could not update the item.",
  confirmMarkReturned: "Confirm that this item was handed over to its owner?",
  markedReturnedSuccess: "Item marked as Returned.",

  // Profile page
  accountInfoTitle: "Account information",
  nameLabelColon: "Name:",
  emailLabelColon: "Email:",
  roleLabelColon: "Role:",
  createdLabelColon: "Created:",
  updateNameTitle: "Update name",
  fullNameRequired: "Full name is required.",
  profileUpdated: "Profile updated.",
  couldNotUpdateProfile: "Could not update profile.",

  // Recipient details form
  recipientDetailsTitle: "Recipient details",
  recipientName: "Recipient name",
  recipientId: "University ID / National ID",
  recipientPhone: "Phone number (optional)",
  recipientNotes: "Notes (optional)",
  recipientRequired: "Please enter the recipient name and ID.",

  // Item details page
  itemFallbackLabel: "Item",
  categoryLabelColon: "Category:",
  dateLabelColon: "Date:",
  locationLabelColon: "Location:",
  recordedLabelColon: "Recorded:",
  descriptionTitle: "Description",
  reporterTitle: "Reporter",
  reporterPrivacyNote: "Reporter contact is shown only to Security, Admin, or the owner of this record.",
  updateStatusTitle: "Update status",
  updateStatusHint: "Physical handover is outside project scope. Status is documentation only.",
  saveStatusBtn: "Save status",
  matchingInfoTitle: "Matching information",
  matchingHint: "Score is based on category, location, date closeness, and similar words in the title/description.",
  missingItemId: "Missing item id.",
  couldNotLoadItemDetails: "Could not load item details.",
  itemStatusUpdated: "Item status updated.",
  relatedItemCol: "Related item",
  scoreCol: "Score",
  matchStatusCol: "Match status",
  confirmBtn: "Confirm",
  rejectBtn: "Reject",
  matchingNotAvailable: "Matching details are not available for this account.",
  noStoredMatches: "No stored match records for this item.",
  relatedItemsLoadError: "Related items could not be loaded.",
  noPicturesUploaded: "No pictures were uploaded for this item.",

  // Guard / config messages
  configureSupabaseTitle: "Configure Supabase",
  configureSupabaseText: "Open js/config.js and set SUPABASE_URL and SUPABASE_ANON_KEY. Then reload this page.",
  useLocalServerTitle: "Use a local server"
};

var TEXT_AR = {
  // App / branding
  appName: "نظام إدارة المفقودات",
  university: "جامعة نجران",
  college: "كلية علوم الحاسب ونظم المعلومات",
  department: "قسم نظم المعلومات",
  tagline: "نظام جامعي للطلاب والموظفين وأمن الجامعة للإبلاغ عن المفقودات، وتسجيل الأشياء التي تم العثور عليها، والبحث في السجلات، وتوثيق التطابقات المحتملة.",

  // Nav / common actions
  login: "تسجيل الدخول",
  register: "إنشاء حساب",
  logout: "تسجيل الخروج",
  dashboard: "الرئيسية",
  search: "البحث عن عناصر",
  reportLost: "الإبلاغ عن مفقود",
  reportFound: "تسجيل عنصر موجود",
  myReports: "تقاريري",
  foundItems: "العناصر الموجودة",
  admin: "الإدارة",
  profile: "الملف الشخصي",
  home: "الرئيسية",
  loading: "جارِ التحميل...",
  save: "حفظ",
  submit: "إرسال",
  cancel: "إلغاء",
  noResults: "لا توجد عناصر تطابق بحثك.",
  required: "الرجاء تعبئة جميع الحقول المطلوبة.",
  view: "عرض",
  searchBtn: "بحث",
  resetBtn: "إعادة تعيين",
  languageSwitchLabel: "English",

  // Home page
  featureLostTitle: "الإبلاغ عن عنصر مفقود",
  featureLostText: "يمكن للطلاب والموظفين تسجيل اسم العنصر والفئة والتاريخ والموقع وصور اختيارية.",
  featureFoundTitle: "تسجيل العناصر الموجودة",
  featureFoundText: "يقوم أمن الجامعة بتوثيق الممتلكات التي تم العثور عليها ليكون لدى الحرم الجامعي سجل منظم واحد.",
  featureSearchTitle: "البحث والمطابقة",
  featureSearchText: "يمكن للمستخدمين البحث بالاسم أو الفئة أو التاريخ أو الموقع. يحتفظ النظام بدرجة تطابق بسيطة للسجلات المفقودة والموجودة المتشابهة.",
  useLocalServerWarning: "افتح هذا التطبيق من خادم ويب محلي، وليس كملف. داخل مجلد المشروع نفّذ: python -m http.server 8000 ثم افتح http://localhost:8000",

  // Login page
  loginTitle: "تسجيل الدخول",
  loginLead: "استخدم بريدك الجامعي وكلمة المرور.",
  universityEmailLabel: "البريد الجامعي",
  passwordLabel: "كلمة المرور",
  passwordRequired: "كلمة المرور مطلوبة.",
  supabaseNotConfigured: "اضبط SUPABASE_URL و SUPABASE_ANON_KEY في js/config.js أولاً.",
  signingIn: "جارِ تسجيل الدخول...",
  accountCreatedMsg: "تم إنشاء الحساب. يمكنك تسجيل الدخول الآن. إذا فشل الدخول، تأكد من توثيق البريد في Supabase أو عطّل تأكيد البريد لأغراض الاختبار.",
  inactiveAccountMsg: "هذا الحساب غير مفعّل أو لا يوجد له ملف شخصي. تواصل مع أحد المسؤولين للمساعدة.",
  loginFailed: "فشل تسجيل الدخول.",

  universityEmailHintDomainPrefix: "استخدم بريدك الجامعي المنتهي بـ",

  // Register page
  registerTitle: "إنشاء حساب",
  fullNameLabel: "الاسم الكامل",
  confirmPasswordLabel: "تأكيد كلمة المرور",
  accountTypeLabel: "نوع الحساب",
  studentOption: "طالب",
  staffOption: "موظف",
  creatingAccount: "جارِ إنشاء الحساب...",
  fillAllFields: "الرجاء تعبئة جميع الحقول.",
  publicRoleError: "التسجيل العام متاح للطلاب أو الموظفين فقط.",
  passwordTooShort: "يجب أن تتكون كلمة المرور من 8 أحرف على الأقل.",
  passwordMismatch: "كلمة المرور وتأكيدها غير متطابقتين.",
  registrationFailed: "فشل إنشاء الحساب.",

  // Dashboard
  welcomeText: "مرحبًا،",
  roleLabel: "الدور:",
  statLost: "العناصر المفقودة",
  statFound: "العناصر الموجودة",
  statReturned: "العناصر المُعادة",
  statMine: "سجلاتي",
  matchesHint: "التطابقات المحتملة المتاحة لك:",
  quickActions: "إجراءات سريعة",
  actionReportLostTitle: "الإبلاغ عن مفقود",
  actionReportLostText: "سجّل عنصرًا فقدته داخل الحرم الجامعي.",
  actionSearchTitle: "البحث عن عناصر",
  actionSearchStudentText: "فلترة حسب الاسم أو الفئة أو التاريخ أو الموقع.",
  actionMyReportsTitle: "تقاريري",
  actionMyReportsText: "راجع التقارير التي قدّمتها.",
  actionRegisterFoundTitle: "تسجيل عنصر موجود",
  actionRegisterFoundText: "وثّق عنصرًا استلمه الأمن.",
  actionSearchSecurityText: "تصفّح سجلات المفقودات والموجودات.",
  actionFoundItemsTitle: "العناصر الموجودة",
  actionFoundItemsText: "افتح السجلات التي قمت بتسجيلها.",
  actionManageUsersTitle: "إدارة المستخدمين",
  actionManageUsersText: "عرض الحسابات وتعيين الأدوار.",
  actionManageItemsTitle: "إدارة العناصر",
  actionManageItemsText: "تحديث الحالة أو حذف السجلات.",
  actionStatsTitle: "الإحصائيات",
  actionStatsText: "إحصائيات بسيطة لتقارير الجامعة.",
  dashboardLoadError: "تعذّر تحميل إحصائيات لوحة التحكم.",

  // Search page
  searchItemsTitle: "البحث عن عناصر",
  searchLead: "فلترة حسب اسم العنصر أو الفئة أو التاريخ أو الموقع أو الحالة.",
  itemNameLabel: "اسم العنصر",
  categoryLabel: "الفئة",
  dateLabel: "التاريخ",
  locationLabel: "الموقع",
  locationPlaceholder: "المكتبة",
  statusLabel: "الحالة",
  statusLostOption: "مفقود",
  statusPotentialMatchOption: "تطابق محتمل",
  statusFoundOption: "موجود",
  statusReturnedOption: "تم الإرجاع",
  anyCategory: "أي فئة",
  anyStatus: "أي حالة",
  searching: "جارِ البحث...",
  searchFailed: "فشل البحث.",

  // Report lost page
  reportLostTitle: "الإبلاغ عن عنصر مفقود",
  reportLostLeadPrefix: "يمكن للطلاب والموظفين توثيق عنصر فُقد داخل الحرم الجامعي. تُحفظ الحالة كـ",
  statLostWord: "مفقود",
  itemNamePlaceholder: "بطاقة الطالب الجامعية",
  chooseCategory: "اختر فئة",
  dateLostLabel: "تاريخ الفقدان",
  chooseLocation: "اختر موقعًا داخل الحرم الجامعي",
  otherLocationLabel: "إذا اخترت \"أخرى\"، اكتب المكان",
  otherLocationPlaceholder: "المبنى أو الغرفة",
  descriptionLabel: "الوصف",
  descriptionPlaceholder: "اللون، الماركة، علامات مميزة",
  picturesLabel: "صور (اختياري، يمكن إرفاق أكثر من صورة)",
  imagesHint: "الصور اختيارية. يمكنك إرفاق أكثر من صورة واحدة.",
  submitReportBtn: "إرسال البلاغ",
  viewItemBtn: "عرض العنصر",
  searchItemsBtn: "البحث عن عناصر",
  savingReport: "جارِ حفظ البلاغ...",
  reportSavedMsg: "تم حفظ بلاغ العنصر المفقود.",
  possibleMatchesFoundPrefix: "تم العثور على تطابقات محتملة:",
  possibleMatchesFoundSuffix: "افتح العنصر لمراجعتها.",
  noMatchesYet: "لا توجد تطابقات محتملة حتى الآن.",
  imagesUploadFailedPrefix: "تم حفظ البلاغ، لكن فشل رفع الصور:",
  matchingFailedPrefix: "تعذّر حفظ نتائج المطابقة:",
  couldNotSaveLostReport: "تعذّر حفظ بلاغ العنصر المفقود.",

  // Report found page
  activeLostItemsTitle: "قائمة المفقودات النشطة",
  noActiveLostItems: "لا توجد عناصر مفقودة نشطة حاليًا.",
  foundItemsListTitle: "قائمة العناصر الموجودة",
  noFoundItemsYet: "لا توجد عناصر موجودة بعد.",
  colLostItem: "العنصر المفقود",
  colCategory: "الفئة",
  colLocation: "الموقع",
  colDateLost: "تاريخ الفقدان",
  colAction: "إجراء",
  colFoundItem: "العنصر الموجود",
  colDateFound: "تاريخ العثور",
  foundBtn: "تم العثور عليه",
  confirmMarkFound: "هل أنت متأكد من تحويل حالة هذا العنصر إلى \"تم العثور عليه\"؟",
  updateBlockedMsg: "لم يتم تحديث أي عنصر. تأكد من صلاحيات التحديث (RLS Policy) على جدول items لدور الأمن (security) في Supabase.",
  markedFoundSuccess: "تم تحويل حالة العنصر إلى \"تم العثور عليه\" بنجاح!",
  updateFailedPrefix: "فشل التحديث:",
  errorLoadingPrefix: "خطأ:",

  // My reports page
  foundItemsRegisteredTitle: "العناصر الموجودة التي سجّلتها",
  myReportsTitle2: "تقاريري",
  recordsCreatedLead: "السجلات التي أنشأها حسابك.",
  noRecordsYet: "لم تقم بإنشاء أي سجلات بعد.",
  couldNotLoadRecords: "تعذّر تحميل سجلاتك.",

  // Admin page
  administrationTitle: "الإدارة",
  generateReportBtn: "إنشاء تقرير النظام",
  adminLead: "تقارير بسيطة للمستخدمين والعناصر والإحصائيات لإدارة الجامعة.",
  statTotalUsers: "إجمالي المستخدمين",
  usersSectionTitle: "المستخدمون",
  addUserBtn: "+ إضافة مستخدم/أمن جديد",
  addNewUserTitle: "إضافة مستخدم جديد",
  universityEmailFieldLabel: "البريد الجامعي",
  roleFieldLabel: "الدور",
  securityOption: "أمن (حراسة الحرم الجامعي)",
  adminOption: "إدارة",
  saveUserChangesBtn: "حفظ تغييرات المستخدم",
  colName: "الاسم",
  colEmail: "البريد الإلكتروني",
  colRole: "الدور",
  colCreated: "تاريخ الإنشاء",
  colActions: "إجراءات",
  saveRoleBtn: "حفظ الدور",
  itemsSectionTitle: "العناصر",
  colTitle: "العنوان",
  colDate: "التاريخ",
  colStatus: "الحالة",
  deleteBtn: "حذف",
  userRoleUpdated: "تم تحديث دور المستخدم.",
  couldNotUpdateRole: "تعذّر تحديث الدور.",
  itemUpdated: "تم تحديث العنصر.",
  couldNotUpdateItem: "تعذّر تحديث العنصر.",
  confirmDeleteItem: "هل تريد حذف هذا العنصر وصوره وتطابقاته؟",
  itemDeleted: "تم حذف العنصر.",
  couldNotDeleteItem: "تعذّر حذف العنصر.",
  couldNotLoadAdminData: "تعذّر تحميل بيانات الإدارة.",

  // Admin: user management + reports (added)
  editBtn: "تعديل",
  editUserTitle: "تعديل المستخدم",
  passwordEditHint: "اتركها فارغة للإبقاء على كلمة المرور الحالية.",
  userCreated: "تمت إضافة المستخدم بنجاح.",
  userUpdated: "تم تحديث بيانات المستخدم بنجاح.",
  userDeleted: "تم حذف المستخدم.",
  confirmDeleteUser: "هل تريد حذف حساب هذا المستخدم؟",
  couldNotSaveUser: "تعذّر حفظ المستخدم.",
  couldNotDeleteUser: "تعذّر حذف المستخدم.",
  reportGenerated: "تم تنزيل تقرير النظام.",
  rptTitle: "نظام إدارة المفقودات - التقرير",
  rptGeneratedOn: "تاريخ الإنشاء",
  rptSummary: "الملخص",
  rptTotalUsers: "إجمالي المستخدمين",
  rptTotalItems: "إجمالي العناصر",
  rptLost: "المفقودات",
  rptFound: "الموجودات",
  rptReturned: "المسلَّمة",
  rptByCategory: "العناصر حسب التصنيف",
  rptByLocation: "العناصر حسب الموقع",
  rptItemsList: "قائمة العناصر",
  rptCount: "العدد",

  // Security: register found item (added)
  registerFoundFormTitle: "تسجيل عنصر موجود",
  registerFoundFormLead: "وثّق العنصر الذي استلمه الأمن. تُحفظ الحالة كـ «معثور عليه».",
  dateFoundLabel: "تاريخ العثور",
  selectCategory: "اختر التصنيف",
  selectLocation: "اختر الموقع",
  otherLocationRequired: "يرجى كتابة المكان عند اختيار «أخرى».",
  foundReportSaved: "تم تسجيل العنصر الموجود بنجاح.",
  couldNotSaveFoundReport: "تعذّر تسجيل العنصر الموجود.",
  possibleMatchesFound: "تم العثور على بلاغات مفقودات محتملة التطابق:",
  noMatchesYet: "لا توجد بلاغات مطابقة حالياً. سيبقى العنصر للمطابقة مستقبلاً.",
  returnedBtn: "تم التسليم",

  // Notifications, password, admin item edit (added)
  notificationsTitle: "الإشعارات",
  noNotifications: "لا توجد إشعارات حالياً.",
  markAllReadBtn: "تحديد الكل كمقروء",
  notifMatchOwner: "تم العثور على تطابق محتمل مع بلاغك المفقود:",
  notifMatchSecurity: "قد يتطابق بلاغ مفقود مع العنصر الموجود:",
  homeStatsTitle: "إحصائيات النظام",
  homeStatTotal: "إجمالي البلاغات",
  homeStatReturned: "تم تسليمها لأصحابها",
  homeStatFound: "معثورات لدى الأمن",
  homeStatMatching: "قيد البحث والمطابقة",
  refsTitle: "روابط ومراجع",
  refNU: "جامعة نجران",
  refVision: "رؤية المملكة 2030",
  refGov: "المنصة الوطنية GOV.SA",
  refDga: "هيئة الحكومة الرقمية",
  refSdaia: "سدايا – الهيئة السعودية للبيانات والذكاء الاصطناعي",
  notifFoundOwner: "أخبار سارة! تم العثور على عنصرك المفقود:",
  notifReturnedOwner: "تم تسليم عنصرك:",
  foundItemsPageLead: "جميع العناصر الموجودة حالياً لدى الأمن.",
  markReturnedBtn: "تم التسليم لصاحبه",
  changePasswordTitle: "تغيير كلمة المرور",
  currentPasswordLabel: "كلمة المرور الحالية",
  newPasswordLabel: "كلمة المرور الجديدة",
  confirmNewPasswordLabel: "تأكيد كلمة المرور الجديدة",
  passwordChanged: "تم تغيير كلمة المرور بنجاح.",
  passwordsMismatch: "كلمتا المرور الجديدتان غير متطابقتين.",
  passwordTooShort: "كلمة المرور الجديدة يجب أن تكون 6 أحرف على الأقل.",
  couldNotChangePassword: "تعذّر تغيير كلمة المرور.",
  editItemTitle: "تعديل العنصر",
  saveItemChangesBtn: "حفظ تعديلات العنصر",
  itemSaved: "تم تحديث العنصر بنجاح.",
  couldNotSaveItem: "تعذّر تحديث العنصر.",
  confirmMarkReturned: "هل تؤكد أنه تم تسليم هذا العنصر لصاحبه؟",
  markedReturnedSuccess: "تم تحديث الحالة إلى «تم التسليم».",

  // Profile page
  accountInfoTitle: "معلومات الحساب",
  nameLabelColon: "الاسم:",
  emailLabelColon: "البريد الإلكتروني:",
  roleLabelColon: "الدور:",
  createdLabelColon: "تاريخ الإنشاء:",
  updateNameTitle: "تحديث الاسم",
  fullNameRequired: "الاسم الكامل مطلوب.",
  profileUpdated: "تم تحديث الملف الشخصي.",
  couldNotUpdateProfile: "تعذّر تحديث الملف الشخصي.",

  // نموذج بيانات المستلم
  recipientDetailsTitle: "بيانات المستلم",
  recipientName: "اسم المستلم",
  recipientId: "الرقم الجامعي / الهوية",
  recipientPhone: "رقم الجوال (اختياري)",
  recipientNotes: "ملاحظات (اختياري)",
  recipientRequired: "يرجى إدخال اسم المستلم والرقم الجامعي / الهوية.",

  // Item details page
  itemFallbackLabel: "عنصر",
  categoryLabelColon: "الفئة:",
  dateLabelColon: "التاريخ:",
  locationLabelColon: "الموقع:",
  recordedLabelColon: "تاريخ التسجيل:",
  descriptionTitle: "الوصف",
  reporterTitle: "المُبلِّغ",
  reporterPrivacyNote: "تظهر بيانات التواصل مع المُبلِّغ فقط للأمن أو الإدارة أو صاحب السجل.",
  updateStatusTitle: "تحديث الحالة",
  updateStatusHint: "التسليم الفعلي خارج نطاق المشروع. الحالة هنا للتوثيق فقط.",
  saveStatusBtn: "حفظ الحالة",
  matchingInfoTitle: "معلومات المطابقة",
  matchingHint: "تعتمد الدرجة على الفئة والموقع وقرب التاريخ والكلمات المتشابهة في العنوان/الوصف.",
  missingItemId: "معرّف العنصر مفقود.",
  couldNotLoadItemDetails: "تعذّر تحميل تفاصيل العنصر.",
  itemStatusUpdated: "تم تحديث حالة العنصر.",
  relatedItemCol: "العنصر المرتبط",
  scoreCol: "الدرجة",
  matchStatusCol: "حالة التطابق",
  confirmBtn: "تأكيد",
  rejectBtn: "رفض",
  matchingNotAvailable: "تفاصيل المطابقة غير متاحة لهذا الحساب.",
  noStoredMatches: "لا توجد سجلات تطابق محفوظة لهذا العنصر.",
  relatedItemsLoadError: "تعذّر تحميل العناصر المرتبطة.",
  noPicturesUploaded: "لم يتم رفع أي صور لهذا العنصر.",

  // Guard / config messages
  configureSupabaseTitle: "إعداد Supabase",
  configureSupabaseText: "افتح js/config.js واضبط SUPABASE_URL و SUPABASE_ANON_KEY. ثم أعد تحميل هذه الصفحة.",
  useLocalServerTitle: "استخدم خادمًا محليًا"
};

var TEXT = CURRENT_LANG === "ar" ? TEXT_AR : TEXT_EN;

// Display labels for values that are stored in English in the database.
// The English key (left side / object key) is always what gets saved to
// Supabase; only the label shown on screen changes with the language.
var CATEGORY_LABELS = {
  "ID Card": { en: "ID Card", ar: "بطاقة هوية" },
  "Phone": { en: "Phone", ar: "هاتف" },
  "Wallet": { en: "Wallet", ar: "محفظة" },
  "Keys": { en: "Keys", ar: "مفاتيح" },
  "Book / Notes": { en: "Book / Notes", ar: "كتاب / مذكرات" },
  "Bag": { en: "Bag", ar: "حقيبة" },
  "Laptop / Tablet": { en: "Laptop / Tablet", ar: "لابتوب / آيباد" },
  "Clothing": { en: "Clothing", ar: "ملابس" },
  "Headphones": { en: "Headphones", ar: "سماعات" },
  "Other": { en: "Other", ar: "أخرى" }
};

var LOCATION_LABELS = {
  "College of Computer Science and Information System": { en: "College of Computer Science and Information System", ar: "كلية علوم الحاسب ونظم المعلومات" },
  "Main Library": { en: "Main Library", ar: "المكتبة المركزية" },
  "Student Affairs": { en: "Student Affairs", ar: "شؤون الطلاب" },
  "Administration Building": { en: "Administration Building", ar: "مبنى الإدارة" },
  "Cafeteria": { en: "Cafeteria", ar: "الكافتيريا" },
  "Mosque": { en: "Mosque", ar: "المسجد" },
  "Sports Hall": { en: "Sports Hall", ar: "الصالة الرياضية" },
  "Parking Area": { en: "Parking Area", ar: "موقف السيارات" },
  "Lecture Halls": { en: "Lecture Halls", ar: "القاعات الدراسية" },
  "Other": { en: "Other", ar: "أخرى" }
};

var STATUS_LABELS = {
  lost: { en: "Lost", ar: "مفقود" },
  found: { en: "Found", ar: "موجود" },
  potential_match: { en: "Potential Match", ar: "تطابق محتمل" },
  returned: { en: "Returned", ar: "تم الإرجاع" }
};

var MATCH_STATUS_LABELS = {
  possible: { en: "Possible", ar: "محتمل" },
  confirmed: { en: "Confirmed", ar: "مؤكَّد" },
  rejected: { en: "Rejected", ar: "مرفوض" }
};

var ROLE_LABELS = {
  student: { en: "Student", ar: "طالب" },
  staff: { en: "Staff", ar: "موظف" },
  security: { en: "Security", ar: "أمن" },
  admin: { en: "Admin", ar: "إدارة" }
};

/**
 * Look up the display label for a value stored in English, falling back to
 * the raw value itself if it is not in the map (for example a free-typed
 * "Other" location).
 */
function labelFor(map, value) {
  var entry = map[value];
  if (!entry) return value == null ? "" : String(value);
  return entry[CURRENT_LANG] || entry.en;
}

function categoryLabel(value) {
  return labelFor(CATEGORY_LABELS, value);
}
function locationLabel(value) {
  return labelFor(LOCATION_LABELS, value);
}
function statusLabel(value) {
  return labelFor(STATUS_LABELS, value);
}
function matchStatusLabel(value) {
  return labelFor(MATCH_STATUS_LABELS, value);
}
function roleLabel(value) {
  return labelFor(ROLE_LABELS, value);
}

/**
 * Translate every element in the current document that carries a
 * data-i18n / data-i18n-placeholder / data-i18n-title attribute.
 * Safe to call more than once (e.g. after re-rendering part of a page).
 */
function applyI18n(root) {
  var scope = root || document;

  scope.querySelectorAll("[data-i18n]").forEach(function (el) {
    var key = el.getAttribute("data-i18n");
    if (TEXT[key] != null) el.textContent = TEXT[key];
  });

  scope.querySelectorAll("[data-i18n-placeholder]").forEach(function (el) {
    var key = el.getAttribute("data-i18n-placeholder");
    if (TEXT[key] != null) el.setAttribute("placeholder", TEXT[key]);
  });

  scope.querySelectorAll("[data-i18n-title]").forEach(function (el) {
    var key = el.getAttribute("data-i18n-title");
    if (TEXT[key] != null) el.setAttribute("title", TEXT[key]);
  });

  if (root == null) {
    document.documentElement.lang = CURRENT_LANG;
    document.documentElement.dir = CURRENT_LANG === "ar" ? "rtl" : "ltr";
  }
}

document.documentElement.lang = CURRENT_LANG;
document.documentElement.dir = CURRENT_LANG === "ar" ? "rtl" : "ltr";
document.addEventListener("DOMContentLoaded", function () {
  applyI18n();
});
