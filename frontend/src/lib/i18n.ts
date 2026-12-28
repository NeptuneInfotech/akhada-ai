export interface UiStrings {
  // Header & Top Summary
  headerSubtitle: string;
  nav3dGym: string;
  loginShort: string;
  memberLogin: string;
  joinGym: string;
  signIn: string;
  memberAccessTitle: string;
  memberAccessSub: string;
  usernameLabel: string;
  displayNameLabel: string;
  roleLabel: string;
  memberRole: string;
  trainerRole: string;
  passwordLabel: string;
  createAccountBtn: string;
  signInBtn: string;
  myLog: string;
  sampleDemo: string;
  setsPlural: string;
  setSingular: string;
  kcalBurned: string;
  proteinLabel: string;
  kcalLabel: string;
  workoutCard: string;
  freshLogTitle: string;
  freshLogDesc: string;
  previewSampleDemo: string;
  quickStart: string;
  qsStep1: string;
  qsStep2: string;
  qsStep3: string;
  proteinGoal: string;
  // Mobile Quick Jump
  navVoiceCoach: string;
  navWakeup: string;
  navMealPlan: string;
  navExcuseJudge: string;
  enter3dStudio: string;
  // Wakeup Call Card
  wakeupTitle: string;
  spokivaLive: string;
  browserAudio: string;
  pstnCallTab: string;
  voiceCloneTab: string;
  yourName: string;
  yourNamePlaceholder: string;
  phoneLabel: string;
  alarmLabel: string;
  todayFocusLabel: string;
  todayFocusPlaceholder: string;
  placeRealCall: string;
  callMeNow: string;
  dialingSpokiva: string;
  wakeupEmptyHint: string;
  recentStatusBtn: string;
  replayBtn: string;
  cloneIntro: string;
  cloneConsent: string;
  uploadVoiceSample: string;
  cloningVoice: string;
  savedVoices: string;
  // Hands-Free Coach
  coachTitle: string;
  readyBadge: string;
  restBadge: string;
  setLoggerTab: string;
  dictateJournalTab: string;
  tapSpeak: string;
  listening: string;
  tapMicHint: string;
  youSaid: string;
  coachVoice: string;
  logBtn: string;
  autoLoggedToday: string;
  burnedLabel: string;
  eatenLabel: string;
  noSetsOrMeals: string;
  dictateTitle: string;
  dictateDesc: string;
  recordReflection: string;
  stopDictate: string;
  audioBtn: string;
  noJournalsYet: string;
  readinessLabel: string;
  // PDF & Meal Vision
  pdfTitle: string;
  mealVisionTitle: string;
  pdfPlanTab: string;
  mealVisionTab: string;
  dropPdf: string;
  parsingPdf: string;
  pdfSizeHint: string;
  pdfEmptyHint: string;
  translateMayura: string;
  translatingMayura: string;
  mealNotePlaceholder: string;
  snapMeal: string;
  analyzingMeal: string;
  mealUploadHint: string;
  mealEmptyHint: string;
  swapLabel: string;
  // Excuse Judge
  judgeTitle: string;
  judgeInputPrefix: string;
  judgeBtn: string;
  judgingBtn: string;
  legitRecovery: string;
  noExcuses: string;
  stayStrict: string;
  allowSkip: string;
  judgeEmptyHint: string;
  // Weekly Gym Card Modal
  weeklyCardHeading: string;
  weeklyTab: string;
  todayPrTab: string;
  memberNameLabel: string;
  fitnessGoalLabel: string;
  quickSplitsLabel: string;
  splitBro: string;
  splitPpl: string;
  splitFatLoss: string;
  aiCustomSplit: string;
  generatingSplit: string;
  todayBadge: string;
  restDayBadge: string;
  customizeDays: string;
  saveMemberCard: string;
  savingCard: string;
  downloadMonSun: string;
  cardSaved: string;
  workoutSetsStat: string;
  activeBurnStat: string;
  topLiftStat: string;
  saveTodayPng: string;
  clearLog: string;
  // 3D Gym Studio
  studioTitle: string;
  dashboardBtn: string;
  backBtn: string;
  resetBtn: string;
  fullScreenBtn: string;
  exitFullscreenBtn: string;
  walkToEquipment: string;
  stationShort: Record<"reception" | "lifting" | "canteen" | "trainer", string>;
  stationTitle: Record<"reception" | "lifting" | "canteen" | "trainer", string>;
  stationSub: Record<"reception" | "lifting" | "canteen" | "trainer", string>;
  receptionistTitle: string;
  trainerTitle: string;
  hearMorningScript: string;
  openFullSpokiva: string;
  uploadMealOrPdfLink: string;
  mySessionSets: string;
  scannedMealsLabel: string;
  dayNames: [string, string, string, string, string, string, string];
}

const EN_UI: UiStrings = {
  headerSubtitle: "Voice-First Indian AI Gym & Accountability Coach",
  nav3dGym: "3D Gym",
  loginShort: "Login",
  memberLogin: "Member Login",
  joinGym: "Join Gym",
  signIn: "Sign In",
  memberAccessTitle: "AkhadaAI Gym Member Access",
  memberAccessSub: "Sync your personal sets, PRs & diet across phone & gym kiosk",
  usernameLabel: "Username",
  displayNameLabel: "Display Name",
  roleLabel: "Role",
  memberRole: "Gym Member",
  trainerRole: "Gym Trainer",
  passwordLabel: "Password",
  createAccountBtn: "Create Member Account",
  signInBtn: "Sign In to My Akhada",
  myLog: "My Log",
  sampleDemo: "Sample Demo",
  setsPlural: "Sets",
  setSingular: "Set",
  kcalBurned: "kcal burned",
  proteinLabel: "Protein",
  kcalLabel: "kcal",
  workoutCard: "Workout Card",
  freshLogTitle: "Your Personal Log is fresh & isolated",
  freshLogDesc: "only your own sets, meals, and calls appear here.",
  previewSampleDemo: "Preview Sample Demo Data →",
  quickStart: "Quick Start:",
  qsStep1: "Pick language (top right)",
  qsStep2: "Tap Voice Coach mic or preset set",
  qsStep3: "Scan meal photo or trigger wake-up call",
  proteinGoal: "Protein Goal",
  navVoiceCoach: "Voice Coach",
  navWakeup: "Wake-Up Call",
  navMealPlan: "Meal & Plan Scan",
  navExcuseJudge: "Excuse Judge",
  enter3dStudio: "Enter Walkable 3D Gym Studio →",
  wakeupTitle: "Morning Wake-Up Call",
  spokivaLive: "Spokiva Live",
  browserAudio: "Browser Audio",
  pstnCallTab: "PSTN Call",
  voiceCloneTab: "Voice Clone",
  yourName: "Your Name",
  yourNamePlaceholder: "e.g. Aarav / Jayesh",
  phoneLabel: "Phone Number (Real +91 triggers Spokiva PSTN Call)",
  alarmLabel: "Alarm",
  todayFocusLabel: "Today's Focus (Optional)",
  todayFocusPlaceholder: "e.g. Push Day & Cardio",
  placeRealCall: "Place real phone call via Spokiva",
  callMeNow: "Call Me Now",
  dialingSpokiva: "Dialing via Spokiva...",
  wakeupEmptyHint: "Enter your +91 number and click Call Me Now — Spokiva dials out with your custom Sarvam 105B wake-up script.",
  recentStatusBtn: "Status",
  replayBtn: "Replay",
  cloneIntro: "Clone your own or your trainer's voice via Sarvam Content Studio for personalized wake-up motivation.",
  cloneConsent: "I confirm speaker consent to clone this voice for wake-up calls.",
  uploadVoiceSample: "Upload 10s WAV / MP3 Sample",
  cloningVoice: "Cloning voice...",
  savedVoices: "Saved Coach Voices",
  coachTitle: "Hands-Free Akhada Coach",
  readyBadge: "READY",
  restBadge: "REST",
  setLoggerTab: "Set Logger",
  dictateJournalTab: "Dictate Journal",
  tapSpeak: "TAP & SPEAK",
  listening: "LISTENING...",
  tapMicHint: "Tap mic to log sets or ask form advice",
  youSaid: "YOU SAID (SAARAS V4 STT)",
  coachVoice: "Coach Voice",
  logBtn: "Log",
  autoLoggedToday: "Auto-Logged Today",
  burnedLabel: "burned",
  eatenLabel: "kcal eaten",
  noSetsOrMeals: "No sets or meals logged yet — tap a quick chip or speak into the mic!",
  dictateTitle: "Post-Workout Recovery Journal (Sarvam Dictate)",
  dictateDesc: "Record or upload a 15–60s reflection on soreness, sleep, or PRs. Sarvam Dictate punctuates cleanly & computes readiness.",
  recordReflection: "Record Reflection",
  stopDictate: "Stop Dictate",
  audioBtn: "Audio",
  noJournalsYet: "No recovery journals dictated yet. Record or upload an audio clip above!",
  readinessLabel: "Readiness",
  pdfTitle: "Workout / Diet PDF Parser",
  mealVisionTitle: "Meal & Label Vision Scanner",
  pdfPlanTab: "PDF Plan",
  mealVisionTab: "Meal Vision",
  dropPdf: "Drop Trainer Workout / Diet PDF or Image",
  parsingPdf: "Parsing with Sarvam Document AI...",
  pdfSizeHint: "PDF, PNG, JPG up to 10 MB (Hindi / Regional / English)",
  pdfEmptyHint: "Extracts daily protein, calories & exercises, then translates summaries across 10 Indian languages.",
  translateMayura: "Translate via Mayura",
  translatingMayura: "Translating via Mayura...",
  mealNotePlaceholder: "Optional note (e.g. Post-workout thali or whey snack)",
  snapMeal: "Snap / Upload Indian Meal Plate or Food Label",
  analyzingMeal: "Analyzing macros via Token Factory...",
  mealUploadHint: "Estimates protein, kcal, hidden sugar & healthier gym swap",
  mealEmptyHint: "Powered by Token Factory (glm5.3-flash) Vision — checks protein, hidden sugars & gym-friendly Indian swaps.",
  swapLabel: "Swap:",
  judgeTitle: "Excuse & Cheat-Meal Judge",
  judgeInputPrefix: "Ask e.g.",
  judgeBtn: "Judge",
  judgingBtn: "Judging...",
  legitRecovery: "LEGIT RECOVERY",
  noExcuses: "NO EXCUSES — HIT THE GYM!",
  stayStrict: "Stay Strict",
  allowSkip: "Allow Skip/Cheat",
  judgeEmptyHint: "Tap an excuse above or type your own to get calibrated Sarvam Prism odds + coach feedback.",
  weeklyCardHeading: "Member Workout Gym Card (Mon–Sun)",
  weeklyTab: "Mon–Sat + Sun Rest Card",
  todayPrTab: "Today's PR Summary",
  memberNameLabel: "Member Name",
  fitnessGoalLabel: "Fitness Goal",
  quickSplitsLabel: "Quick Splits:",
  splitBro: "6-Day Gym Split",
  splitPpl: "Push / Pull / Legs",
  splitFatLoss: "Fat Loss + HIIT",
  aiCustomSplit: "AI Custom Split",
  generatingSplit: "Generating...",
  todayBadge: "TODAY",
  restDayBadge: "REST DAY",
  customizeDays: "Customize Days",
  saveMemberCard: "Save Member Card",
  savingCard: "Saving...",
  downloadMonSun: "Download Mon–Sun PNG",
  cardSaved: "Saved!",
  workoutSetsStat: "WORKOUT SETS",
  activeBurnStat: "ACTIVE BURN",
  topLiftStat: "TOP LIFT PR",
  saveTodayPng: "Save Today PR PNG",
  clearLog: "Clear Log",
  studioTitle: "3D Gym Studio",
  dashboardBtn: "Dashboard",
  backBtn: "Back",
  resetBtn: "Reset",
  fullScreenBtn: "Full Screen",
  exitFullscreenBtn: "Exit Fullscreen",
  walkToEquipment: "Walk to equipment",
  stationShort: {
    reception: "Reception",
    lifting: "Lifting Floor",
    canteen: "Nutrition Bar",
    trainer: "Trainer & Cardio",
  },
  stationTitle: {
    reception: "Reception & Wake-Up Desk",
    lifting: "Lifting Floor · Chest, Squats & Cables",
    canteen: "Akhada Nutrition Bar & Canteen",
    trainer: "Trainer, Cardio & Recovery Zone",
  },
  stationSub: {
    reception: "Meet Receptionist Diya & trigger Spokiva wake-up calls",
    lifting: "Log sets by voice & compute +2.5kg progressive overload PRs",
    canteen: "Audit cheat-meal excuses with calibrated Prism probabilities",
    trainer: "Chat with Coach Vikram, inspect PDF plans & Dictate readiness",
  },
  receptionistTitle: "Diya · Receptionist",
  trainerTitle: "Coach Vikram · Trainer",
  hearMorningScript: "Hear Morning Coach Script",
  openFullSpokiva: "Open Full Spokiva PSTN Dialer & Voice Clone →",
  uploadMealOrPdfLink: "Upload Meal Photo or Workout PDF →",
  mySessionSets: "My Session Sets",
  scannedMealsLabel: "Scanned Meals",
  dayNames: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
};

const HI_UI: UiStrings = {
  ...EN_UI,
  headerSubtitle: "वॉइस-फर्स्ट इंडियन AI जिम और फिटनेस कोच",
  nav3dGym: "3D जिम",
  loginShort: "लॉगिन",
  memberLogin: "मेंबर लॉगिन",
  joinGym: "जिम जॉइन करें",
  signIn: "साइन इन",
  memberAccessTitle: "AkhadaAI जिम मेंबर एक्सेस",
  memberAccessSub: "फोन और जिम कियोस्क पर अपने सेट, PR और डाइट सिंक रखें",
  usernameLabel: "यूजरनेम",
  displayNameLabel: "नाम",
  roleLabel: "भूमिका",
  memberRole: "जिम मेंबर",
  trainerRole: "जिम ट्रेनर",
  passwordLabel: "पासवर्ड",
  createAccountBtn: "नया मेंबर अकाउंट बनाएं",
  signInBtn: "मेरे अखाड़ा में साइन इन करें",
  myLog: "मेरा लॉग",
  sampleDemo: "सैंपल डेमो",
  setsPlural: "सेट",
  setSingular: "सेट",
  kcalBurned: "kcal बर्न",
  proteinLabel: "प्रोटीन",
  kcalLabel: "kcal",
  workoutCard: "वर्कआउट कार्ड",
  freshLogTitle: "आपका पर्सनल लॉग बिल्कुल नया और अलग है",
  freshLogDesc: "यहाँ सिर्फ आपके अपने सेट, भोजन और कॉल दिखेंगे।",
  previewSampleDemo: "सैंपल डेमो डेटा देखें →",
  quickStart: "त्वरित शुरुआत:",
  qsStep1: "ऊपर दाईं ओर भाषा चुनें",
  qsStep2: "वॉइस कोच माइक या प्रीसेट सेट दबाएं",
  qsStep3: "भोजन फोटो स्कैन करें या वेक-अप कॉल टेस्ट करें",
  proteinGoal: "प्रोटीन लक्ष्य",
  navVoiceCoach: "वॉइस कोच",
  navWakeup: "वेक-अप कॉल",
  navMealPlan: "भोजन व प्लान स्कैन",
  navExcuseJudge: "बहाना जज",
  enter3dStudio: "3D जिम स्टूडियो में प्रवेश करें →",
  wakeupTitle: "मॉर्निंग वेक-अप कॉल",
  spokivaLive: "Spokiva लाइव",
  browserAudio: "ब्राउज़र ऑडियो",
  pstnCallTab: "PSTN कॉल",
  voiceCloneTab: "वॉइस क्लोन",
  yourName: "आपका नाम",
  yourNamePlaceholder: "जैसे आरव / जयेश",
  phoneLabel: "फोन नंबर (+91 डालने पर असली Spokiva कॉल जाएगी)",
  alarmLabel: "अलार्म",
  todayFocusLabel: "आज का लक्ष्य (वैकल्पिक)",
  todayFocusPlaceholder: "जैसे चेस्ट डे व कार्डियो",
  placeRealCall: "Spokiva द्वारा असली फोन कॉल करें",
  callMeNow: "अभी कॉल करें",
  dialingSpokiva: "Spokiva से कॉल लग रही है...",
  wakeupEmptyHint: "अपना +91 नंबर डालें और 'अभी कॉल करें' दबाएं — Spokiva आपको सुबह जगाएगा।",
  recentStatusBtn: "स्टेटस",
  replayBtn: "दोबारा सुनें",
  cloneIntro: "सुबह की प्रेरणा के लिए Sarvam Content Studio से अपनी या ट्रेनर की आवाज़ क्लोन करें।",
  cloneConsent: "मैं वेक-अप कॉल के लिए इस आवाज़ की सहमति की पुष्टि करता/करती हूँ।",
  uploadVoiceSample: "10 सेकंड का WAV / MP3 सैंपल अपलोड करें",
  cloningVoice: "आवाज़ क्लोन हो रही है...",
  savedVoices: "सेव की गई आवाज़ें",
  coachTitle: "हैंड्स-फ्री अखाड़ा कोच",
  readyBadge: "तैयार",
  restBadge: "आराम",
  setLoggerTab: "सेट लॉगर",
  dictateJournalTab: "रिकवरी जर्नल",
  tapSpeak: "दबाएं और बोलें",
  listening: "सुन रहे हैं...",
  tapMicHint: "सेट लॉग करने या सलाह लेने के लिए माइक दबाएं",
  youSaid: "आपने कहा (SAARAS V4 STT)",
  coachVoice: "कोच की आवाज़",
  logBtn: "लॉग",
  autoLoggedToday: "आज का ऑटो-लॉग",
  burnedLabel: "बर्न",
  eatenLabel: "kcal खाया",
  noSetsOrMeals: "अभी कोई सेट या भोजन लॉग नहीं हुआ — ऊपर चिप दबाएं या बोलें!",
  dictateTitle: "वर्कआउट के बाद रिकवरी जर्नल (Sarvam Dictate)",
  dictateDesc: "थकान, नींद या PR पर 15–60 सेकंड बोलें — Sarvam Dictate नोट्स व रिकवरी स्कोर बनाएगा।",
  recordReflection: "नोट रिकॉर्ड करें",
  stopDictate: "रिकॉर्डिंग रोकें",
  audioBtn: "ऑडियो",
  noJournalsYet: "अभी कोई रिकवरी जर्नल नहीं है। ऊपर से ऑडियो रिकॉर्ड करें!",
  readinessLabel: "तैयारी",
  pdfTitle: "वर्कआउट / डाइट PDF पार्सर",
  mealVisionTitle: "मील व लेबल विज़न स्कैनर",
  pdfPlanTab: "PDF प्लान",
  mealVisionTab: "मील विज़न",
  dropPdf: "ट्रेनर वर्कआउट / डाइट PDF या फोटो डालें",
  parsingPdf: "Sarvam Document AI से पढ़ा जा रहा है...",
  pdfSizeHint: "PDF, PNG, JPG अधिकतम 10 MB",
  pdfEmptyHint: "दैनिक प्रोटीन, कैलोरी व एक्सरसाइज निकालकर आपकी भाषा में अनुवाद करता है।",
  translateMayura: "Mayura से अनुवाद करें",
  translatingMayura: "अनुवाद हो रहा है...",
  mealNotePlaceholder: "नोट (जैसे पनीर थाली या प्रोटीन शेक)",
  snapMeal: "भारतीय थाली या फूड पैकेट फोटो अपलोड करें",
  analyzingMeal: "Token Factory से कैलोरी जांची जा रही है...",
  mealUploadHint: "प्रोटीन, कैलोरी, छिपी चीनी और हेल्दी जिम विकल्प बताता है",
  mealEmptyHint: "Token Factory Vision से थाली का प्रोटीन, कैलोरी और स्मार्ट स्वैप तुरंत जानें।",
  swapLabel: "स्मार्ट स्वैप:",
  judgeTitle: "बहाना व चीट-मील जज",
  judgeInputPrefix: "पूछें जैसे:",
  judgeBtn: "जांचें",
  judgingBtn: "जांच जारी...",
  legitRecovery: "सही आराम (रिकवरी)",
  noExcuses: "कोई बहाना नहीं — जिम जाओ!",
  stayStrict: "नियम पक्के रखें",
  allowSkip: "छूट दें",
  judgeEmptyHint: "कोई बहाना या चीट-मील लिखें — Sarvam Prism सही सलाह और स्कोर देगा।",
  weeklyCardHeading: "मेंबर वीकली जिम कार्ड (सोम–रवि)",
  weeklyTab: "सोम–शनि + रवि आराम कार्ड",
  todayPrTab: "आज का PR सारांश",
  memberNameLabel: "मेंबर का नाम",
  fitnessGoalLabel: "फिटनेस लक्ष्य",
  quickSplitsLabel: "त्वरित स्प्लिट:",
  splitBro: "6-दिन जिम स्प्लिट",
  splitPpl: "पुश / पुल / लेग्स",
  splitFatLoss: "फैट लॉस + HIIT",
  aiCustomSplit: "AI कस्टम कार्ड",
  generatingSplit: "बन रहा है...",
  todayBadge: "आज",
  restDayBadge: "आराम का दिन",
  customizeDays: "दिन बदलें",
  saveMemberCard: "कार्ड सेव करें",
  savingCard: "सेव हो रहा है...",
  downloadMonSun: "सोम–रवि कार्ड PNG डाउनलोड",
  cardSaved: "सेव हो गया!",
  workoutSetsStat: "वर्कआउट सेट",
  activeBurnStat: "कैलोरी बर्न",
  topLiftStat: "टॉप लिफ्ट PR",
  saveTodayPng: "आज का PR PNG सेव",
  clearLog: "लॉग साफ़ करें",
  studioTitle: "3D जिम स्टूडियो",
  dashboardBtn: "डैशबोर्ड",
  backBtn: "वापस",
  resetBtn: "रीसेट",
  fullScreenBtn: "फुल स्क्रीन",
  exitFullscreenBtn: "बाहर निकलें",
  walkToEquipment: "मशीन तक चलें",
  stationShort: {
    reception: "रिसेप्शन",
    lifting: "लिफ्टिंग फ्लोर",
    canteen: "न्यूट्रिशन बार",
    trainer: "ट्रेनर व कार्डियो",
  },
  stationTitle: {
    reception: "रिसेप्शन व वेक-अप डेस्क",
    lifting: "लिफ्टिंग फ्लोर · चेस्ट, स्क्वाट व केबल",
    canteen: "अखाड़ा न्यूट्रिशन बार व कैंटीन",
    trainer: "ट्रेनर, कार्डियो व रिकवरी ज़ोन",
  },
  stationSub: {
    reception: "रिसेप्शनिस्ट दीया से मिलें व Spokiva वेक-अप कॉल शेड्यूल करें",
    lifting: "आवाज़ से सेट लॉग करें व +2.5kg PR लक्ष्य पाएं",
    canteen: "चीट-मील बहानों की Sarvam Prism से जांच करें",
    trainer: "कोच विक्रम, PDF प्लान व रिकवरी जर्नल देखें",
  },
  receptionistTitle: "दीया · रिसेप्शनिस्ट",
  trainerTitle: "कोच विक्रम · ट्रेनर",
  hearMorningScript: "सुबह की कोच स्क्रिप्ट सुनें",
  openFullSpokiva: "पूरा Spokiva डायलर व वॉइस क्लोन खोलें →",
  uploadMealOrPdfLink: "भोजन फोटो या वर्कआउट PDF अपलोड करें →",
  mySessionSets: "मेरे सेशन सेट",
  scannedMealsLabel: "स्कैन भोजन",
  dayNames: ["रविवार", "सोमवार", "मंगलवार", "बुधवार", "गुरुवार", "शुक्रवार", "शनिवार"],
};

const GU_UI: UiStrings = {
  ...EN_UI,
  headerSubtitle: "વોઇસ-ફર્સ્ટ ઇન્ડિયન AI જિમ અને ફિટનેસ કોચ",
  nav3dGym: "3D જિમ",
  loginShort: "લોગિન",
  memberLogin: "મેમ્બર લોગિન",
  joinGym: "જિમ જોડાઓ",
  signIn: "સાઇન ઇન",
  memberAccessTitle: "AkhadaAI જિમ મેમ્બર એક્સેસ",
  memberAccessSub: "ફોન અને જિમ કિયોસ્ક પર તમારા સેટ, PR અને ડાયેટ સિંક રાખો",
  usernameLabel: "યુઝરનેમ",
  displayNameLabel: "નામ",
  roleLabel: "રોલ",
  memberRole: "જિમ મેમ્બર",
  trainerRole: "જિમ ટ્રેનર",
  passwordLabel: "પાસવર્ડ",
  createAccountBtn: "નવું મેમ્બર એકાઉન્ટ બનાવો",
  signInBtn: "મારા અખાડામાં સાઇન ઇન કરો",
  myLog: "મારો લોગ",
  sampleDemo: "સેમ્પલ ડેमो",
  setsPlural: "સેટ્સ",
  setSingular: "સેટ",
  kcalBurned: "kcal બર્ન",
  proteinLabel: "પ્રોટીન",
  workoutCard: "વર્કઆઉટ કાર્ડ",
  freshLogTitle: "તમારો પર્સનલ લોગ નવો અને અલગ છે",
  freshLogDesc: "અહીં ફક્ત તમારા સેટ, ભોજન અને કોલ્સ દેખાશે.",
  previewSampleDemo: "સેમ્પલ ડેમો ડેટા જુઓ →",
  quickStart: "ઝડપી શરૂઆત:",
  qsStep1: "ઉપર જમણી બાજુ ભાષા પસંદ કરો",
  qsStep2: "વોઇસ કોચ માઇક અથવા પ્રીસેટ દબાવો",
  qsStep3: "ભોજન ફોટો સ્કેન કરો અથવા વેક-અપ કોલ કરો",
  proteinGoal: "પ્રોટીન લક્ષ્ય",
  navVoiceCoach: "વોઇસ કોચ",
  navWakeup: "વેક-અપ કોલ",
  navMealPlan: "ભોજન અને પ્લાન",
  navExcuseJudge: "બહાના જજ",
  enter3dStudio: "3D જિમ સ્ટુડિયોમાં જાઓ →",
  wakeupTitle: "મોર્નિંગ વેક-અપ કોલ",
  spokivaLive: "Spokiva લાઇવ",
  pstnCallTab: "PSTN કોલ",
  voiceCloneTab: "વોઇસ ક્લોન",
  yourName: "તમારું નામ",
  yourNamePlaceholder: "દા.ત. આરવ / જયેશ",
  phoneLabel: "ફોન નંબર (+91 પર અસલી Spokiva કોલ જશે)",
  alarmLabel: "અલાર્મ",
  todayFocusLabel: "આજનું ફોકસ (વૈકલ્પિક)",
  todayFocusPlaceholder: "દા.ત. ચેસ્ટ અને કાર્ડિયો",
  placeRealCall: "Spokiva દ્વારા અસલી ફોન કોલ કરો",
  callMeNow: "હમણાં કોલ કરો",
  dialingSpokiva: "Spokiva થી કોલ થઈ રહ્યો છે...",
  coachTitle: "હેન્ડ્સ-ફ્રી અખાડા કોચ",
  readyBadge: "તૈયાર",
  restBadge: "આરામ",
  setLoggerTab: "સેટ લોગર",
  dictateJournalTab: "રિકવરી જર્નલ",
  tapSpeak: "દબાવીને બોલો",
  listening: "સાંભળી રહ્યું છે...",
  tapMicHint: "સેટ લોગ કરવા અથવા સલાહ માટે માઇક દબાવો",
  youSaid: "તમે કહ્યું (SAARAS V4 STT)",
  coachVoice: "કોચ અવાજ",
  logBtn: "લોગ",
  autoLoggedToday: "આજનો ઓટો-લોગ",
  burnedLabel: "બર્ન",
  eatenLabel: "kcal ખાધું",
  noSetsOrMeals: "હજી કોઈ સેટ કે ભોજન લોગ નથી — ઉપરથી ચિપ દબાવો કે બોલો!",
  pdfTitle: "વર્કઆઉટ / ડાયેટ PDF પાર્સર",
  mealVisionTitle: "મીલ અને લેબલ વિઝન સ્કેનર",
  pdfPlanTab: "PDF પ્લાન",
  mealVisionTab: "મીલ વિઝન",
  dropPdf: "ટ્રેનર વર્કઆઉટ / ડાયેટ PDF કે ફોટો અપલોડ કરો",
  snapMeal: "ભારતીય થાળી કે ફૂડ પેકેટ ફોટો અપલોડ કરો",
  translateMayura: "Mayura થી અનુવાદ કરો",
  swapLabel: "સ્માર્ટ વિકલ્પ:",
  judgeTitle: "બહાના અને ચીટ-મીલ જજ",
  judgeInputPrefix: "પૂછો દા.ત.",
  judgeBtn: "તપાસો",
  judgingBtn: "તપાસ ચાલુ...",
  legitRecovery: "સાચો આરામ (રિકવરી)",
  noExcuses: "કોઈ બહાનું નહીં — જિમ જાઓ!",
  stayStrict: "કડક નિયમ",
  allowSkip: "છૂટ આપો",
  weeklyCardHeading: "મેમ્બર વીકલી જિમ કાર્ડ (સોમ–રવિ)",
  weeklyTab: "સોમ–શનિ + રવિ આરામ કાર્ડ",
  todayPrTab: "આજનો PR સારાંશ",
  memberNameLabel: "મેમ્બરનું નામ",
  fitnessGoalLabel: "ફિટનેસ લક્ષ્ય",
  aiCustomSplit: "AI કસ્ટમ કાર્ડ",
  todayBadge: "આજે",
  restDayBadge: "આરામનો દિવસ",
  customizeDays: "દિવસો બદલો",
  saveMemberCard: "કાર્ડ સેવ કરો",
  downloadMonSun: "સોમ–રવિ PNG ડાઉનલોડ",
  saveTodayPng: "આજનું PR PNG સેવ",
  clearLog: "લોગ સાફ કરો",
  studioTitle: "3D જિમ સ્ટુડિયો",
  dashboardBtn: "ડેશબોર્ડ",
  backBtn: "પાછા",
  resetBtn: "રીસેટ",
  fullScreenBtn: "ફુલ સ્ક્રીન",
  exitFullscreenBtn: "બહાર નીકળો",
  walkToEquipment: "મશીન પર જાઓ",
  stationShort: {
    reception: "રિસેપ્શન",
    lifting: "લિફ્ટિંગ ફ્લોર",
    canteen: "ન્યુટ્રિશન બાર",
    trainer: "ટ્રેનર અને કાર્ડિયો",
  },
  dayNames: ["રવિવાર", "સોમવાર", "મંગળવાર", "બુધવાર", "ગુરુવાર", "શુક્રવાર", "શનિવાર"],
};

const MR_UI: UiStrings = {
  ...EN_UI,
  headerSubtitle: "व्हॉइस-फर्स्ट भारतीय AI जिम आणि फिटनेस कोच",
  nav3dGym: "3D जिम",
  loginShort: "लॉगिन",
  memberLogin: "मेंबर लॉगिन",
  joinGym: "जिम जॉईन करा",
  signIn: "साइन इन",
  myLog: "माझा लॉग",
  sampleDemo: "सॅम्पल डेमो",
  setsPlural: "सेट्स",
  kcalBurned: "kcal बर्न",
  proteinLabel: "प्रोटीन",
  workoutCard: "वर्कआउट कार्ड",
  quickStart: "त्वरित सुरुवात:",
  navVoiceCoach: "व्हॉइस कोच",
  navWakeup: "वेक-अप कॉल",
  navMealPlan: "जेवण व प्लॅन",
  navExcuseJudge: "बहाणा जज",
  enter3dStudio: "3D जिम स्टुडिओमध्ये प्रवेश करा →",
  wakeupTitle: "मॉर्निंग वेक-अप कॉल",
  yourName: "तुमचे नाव",
  callMeNow: "आता कॉल करा",
  coachTitle: "हँड्स-फ्री अखाडा कोच",
  readyBadge: "तयार",
  setLoggerTab: "सेट लॉगर",
  dictateJournalTab: "रिकव्हरी जर्नल",
  tapSpeak: "दाबून बोला",
  logBtn: "लॉग",
  autoLoggedToday: "आजचा ऑटो-लॉग",
  pdfTitle: "वर्कआउट / डाएट PDF पार्सर",
  mealVisionTitle: "जेवण व लेबल व्हिजन स्कॅनर",
  judgeTitle: "बहाणा आणि चीट-मील जज",
  judgeBtn: "तपासा",
  noExcuses: "बहाणे नकोत — जिमला जा!",
  weeklyCardHeading: "मेंबर वीकली जिम कार्ड (सोम–रवि)",
  todayBadge: "आज",
  restDayBadge: "विश्रांतीचा दिवस",
  studioTitle: "3D जिम स्टुडिओ",
  dashboardBtn: "डॅशबोर्ड",
  backBtn: "मागे",
  resetBtn: "रीसेट",
  fullScreenBtn: "फुल स्क्रीन",
  stationShort: {
    reception: "रिसेप्शन",
    lifting: "लिफ्टिंग फ्लोअर",
    canteen: "न्यूट्रिशन बार",
    trainer: "ट्रेनर व कार्डिओ",
  },
  dayNames: ["रविवार", "सोमवार", "मंगळवार", "बुधवार", "गुरुवार", "शुक्रवार", "शनिवार"],
};

const TA_UI: UiStrings = {
  ...EN_UI,
  headerSubtitle: "குரல் வழி இந்திய AI ஜிம் மற்றும் உடற்பயிற்சி பயிற்சியாளர்",
  nav3dGym: "3D ஜிம்",
  loginShort: "உள்நுழை",
  memberLogin: "உறுப்பினர் உள்நுழைவு",
  myLog: "என் பதிவு",
  sampleDemo: "மாதிரி டெமோ",
  setsPlural: "செட்கள்",
  proteinLabel: "புரதம்",
  workoutCard: "உடற்பயிற்சி அட்டை",
  navVoiceCoach: "வாய்ஸ் கோச்",
  navWakeup: "காலை அழைப்பு",
  navMealPlan: "உணவு & திட்டம்",
  navExcuseJudge: "சாக்கு நீதிபதி",
  enter3dStudio: "3D ஜிம் ஸ்டுடியோவிற்குச் செல்லவும் →",
  wakeupTitle: "காலை எழுப்பும் அழைப்பு",
  callMeNow: "இப்போது அழைக்கவும்",
  coachTitle: "ஹேண்ட்ஸ்-ஃப்ரீ அகாடா கோச்",
  readyBadge: "தயார்",
  tapSpeak: "அழுத்திப் பேசுங்கள்",
  logBtn: "பதிவு",
  autoLoggedToday: "இன்றைய பதிவுகள்",
  judgeTitle: "சாக்கு & உணவு நீதிபதி",
  judgeBtn: "சரிபார்",
  studioTitle: "3D ஜிம் ஸ்டுடியோ",
  backBtn: "பின்",
  dashboardBtn: "டாஷ்போர்டு",
  todayBadge: "இன்று",
  restDayBadge: "ஓய்வு நாள்",
};

const TE_UI: UiStrings = {
  ...EN_UI,
  headerSubtitle: "వాయిస్-ఫస్ట్ భారతీయ AI జిమ్ & ఫిట్‌నెస్ కోచ్",
  nav3dGym: "3D జిమ్",
  loginShort: "లాగిన్",
  memberLogin: "మెంబర్ లాగిన్",
  myLog: "నా లాగ్",
  sampleDemo: "శాంపిల్ డెమో",
  setsPlural: "సెట్లు",
  proteinLabel: "ప్రోటీన్",
  workoutCard: "వర్కౌట్ కార్డ్",
  navVoiceCoach: "వాయిస్ కోచ్",
  navWakeup: "వేక్-అప్ కాల్",
  navMealPlan: "భోజనం & ప్లాన్",
  navExcuseJudge: "సాకు జడ్జ్",
  enter3dStudio: "3D జిమ్ స్టూడియోలోకి వెళ్లండి →",
  wakeupTitle: "మార్నింగ్ వేక్-అప్ కాల్",
  callMeNow: "ఇప్పుడే కాల్ చేయండి",
  coachTitle: "హ్యాండ్స్-ఫ్రీ అఖాడా కోచ్",
  readyBadge: "సిద్ధం",
  tapSpeak: "నొక్కి మాట్లాడండి",
  logBtn: "లాగ్",
  autoLoggedToday: "నేటి ఆటో-లాగ్",
  judgeTitle: "సాకు & చీట్-మీల్ జడ్జ్",
  judgeBtn: "తనిఖీ చేయండి",
  studioTitle: "3D జిమ్ స్టూడియో",
  backBtn: "వెనుకకు",
  dashboardBtn: "డ్యాష్‌బోర్డ్",
  todayBadge: "ఈ రోజు",
  restDayBadge: "విశ్రాంతి రోజు",
};

const KN_UI: UiStrings = {
  ...EN_UI,
  headerSubtitle: "ಧ್ವನಿ ಆಧಾರಿತ ಭಾರತೀಯ AI ಜಿಮ್ ಮತ್ತು ಫಿಟ್‌ನೆಸ್ ಕೋಚ್",
  nav3dGym: "3D ಜಿಮ್",
  loginShort: "ಲಾಗಿನ್",
  memberLogin: "ಸದಸ್ಯರ ಲಾಗಿನ್",
  myLog: "ನನ್ನ ಲಾಗ್",
  sampleDemo: "ಮಾದರಿ ಡೆಮೊ",
  setsPlural: "ಸೆಟ್‌ಗಳು",
  proteinLabel: "ಪ್ರೋಟೀನ್",
  workoutCard: "ವರ್ಕೌಟ್ ಕಾರ್ಡ್",
  navVoiceCoach: "ವಾಯ್ಸ್ ಕೋಚ್",
  navWakeup: "ವೇಕ್-ಅಪ್ ಕರೆ",
  navMealPlan: "ಊಟ ಮತ್ತು ಯೋಜನೆ",
  navExcuseJudge: "ನೆಪದ ತೀರ್ಪು",
  enter3dStudio: "3D ಜಿಮ್ ಸ್ಟುಡಿಯೋ ಪ್ರವೇಶಿಸಿ →",
  wakeupTitle: "ಬೆಳಗಿನ ವೇಕ್-ಅಪ್ ಕರೆ",
  callMeNow: "ಈಗಲೇ ಕರೆ ಮಾಡಿ",
  coachTitle: "ಹ್ಯಾಂಡ್ಸ್-ಫ್ರೀ ಅಖಾಡ ಕೋಚ್",
  readyBadge: "ಸಿದ್ಧ",
  tapSpeak: "ಒತ್ತಿ ಮಾತನಾಡಿ",
  logBtn: "ಲಾಗ್",
  autoLoggedToday: "ಇಂದಿನ ಆಟೋ-ಲಾಗ್",
  judgeTitle: "ನೆಪ ಮತ್ತು ಚೀಟ್-ಮೀಲ್ ಜಡ್ಜ್",
  judgeBtn: "ಪರೀಕ್ಷಿಸಿ",
  studioTitle: "3D ಜಿಮ್ ಸ್ಟುಡಿಯೋ",
  backBtn: "ಹಿಂದೆ",
  dashboardBtn: "ಡ್ಯಾಶ್‌ಬೋರ್ಡ್",
  todayBadge: "ಇಂದು",
  restDayBadge: "ವಿಶ್ರಾಂತಿ ದಿನ",
};

const ML_UI: UiStrings = {
  ...EN_UI,
  headerSubtitle: "വോയ്സ്-ഫസ്റ്റ് ഇന്ത്യൻ AI ജിം & ഫിറ്റ്നസ് കോച്ച്",
  nav3dGym: "3D ജിം",
  loginShort: "ലോഗിൻ",
  memberLogin: "അംഗത്വ ലോഗിൻ",
  myLog: "എന്റെ ലോഗ്",
  sampleDemo: "സാമ്പിൾ ഡെമോ",
  setsPlural: "സെറ്റുകൾ",
  proteinLabel: "പ്രോട്ടീൻ",
  workoutCard: "വർക്കൗട്ട് കാർഡ്",
  navVoiceCoach: "വോയ്സ് കോച്ച്",
  navWakeup: "വേക്ക്-അപ്പ് കോൾ",
  navMealPlan: "ഭക്ഷണവും പ്ലാനും",
  navExcuseJudge: "ഒഴികഴിവ് ജഡ്ജ്",
  enter3dStudio: "3D ജിം സ്റ്റുഡിയോയിലേക്ക് പോകുക →",
  wakeupTitle: "മോർണിംഗ് വേക്ക്-അപ്പ് കോൾ",
  callMeNow: "ഇപ്പോൾ വിളിക്കൂ",
  coachTitle: "ഹാൻഡ്സ്-ഫ്രീ അഖാഡ കോച്ച്",
  readyBadge: "തയ്യാർ",
  tapSpeak: "അമർത്തി സംസാരിക്കൂ",
  logBtn: "ലോഗ്",
  autoLoggedToday: "ഇന്നത്തെ ഓട്ടോ-ലോഗ്",
  judgeTitle: "ഒഴികഴിവ് & ചീറ്റ്-മീൽ ജഡ്ജ്",
  judgeBtn: "പരിശോധിക്കൂ",
  studioTitle: "3D ജിം സ്റ്റുഡിയോ",
  backBtn: "തിരികെ",
  dashboardBtn: "ഡാഷ്ബോർഡ്",
  todayBadge: "ഇന്ന്",
  restDayBadge: "വിശ്രമ ദിനം",
};

const BN_UI: UiStrings = {
  ...EN_UI,
  headerSubtitle: "ভয়েস-ফার্স্ট ভারতীয় AI জিম ও ফিটনেস কোচ",
  nav3dGym: "3D জিম",
  loginShort: "লগইন",
  memberLogin: "মেম্বার লগইন",
  myLog: "আমার লগ",
  sampleDemo: "স্যাম্পল ডেমো",
  setsPlural: "সেট",
  proteinLabel: "প্রোটিন",
  workoutCard: "ওয়ার্কআউট কার্ড",
  navVoiceCoach: "ভয়েস কোচ",
  navWakeup: "ওয়েক-আপ কল",
  navMealPlan: "খাবার ও প্ল্যান",
  navExcuseJudge: "অজুহাত জাজ",
  enter3dStudio: "3D জিম স্টুডিওতে যান →",
  wakeupTitle: "সকালের ওয়েক-আপ কল",
  callMeNow: "এখনই কল করুন",
  coachTitle: "হ্যান্ডস-ফ্রি আখড়া কোচ",
  readyBadge: "প্রস্তুত",
  tapSpeak: "চেপে বলুন",
  logBtn: "লগ",
  autoLoggedToday: "আজকের অটো-লগ",
  judgeTitle: "অজুহাত ও চিট-মিল জাজ",
  judgeBtn: "যাচাই করুন",
  studioTitle: "3D জিম স্টুডিও",
  backBtn: "ফিরে যান",
  dashboardBtn: "ড্যাশবোর্ড",
  todayBadge: "আজ",
  restDayBadge: "বিশ্রামের দিন",
};

const PA_UI: UiStrings = {
  ...EN_UI,
  headerSubtitle: "ਵੌਇਸ-ਫਸਟ ਇੰਡੀਅਨ AI ਜਿੰਮ ਅਤੇ ਫਿਟਨੈੱਸ ਕੋਚ",
  nav3dGym: "3D ਜਿੰਮ",
  loginShort: "ਲੌਗਇਨ",
  memberLogin: "ਮੈਂਬਰ ਲੌਗਇਨ",
  myLog: "ਮੇਰਾ ਲੌਗ",
  sampleDemo: "ਸੈਂਪਲ ਡੈਮੋ",
  setsPlural: "ਸੈੱਟ",
  proteinLabel: "ਪ੍ਰੋਟੀਨ",
  workoutCard: "ਵਰਕਆਊਟ ਕਾਰਡ",
  navVoiceCoach: "ਵੌਇਸ ਕੋਚ",
  navWakeup: "ਵੇਕ-ਅੱਪ ਕਾਲ",
  navMealPlan: "ਖਾਣਾ ਅਤੇ ਪਲਾਨ",
  navExcuseJudge: "ਬਹਾਨਾ ਜੱਜ",
  enter3dStudio: "3D ਜਿੰਮ ਸਟੂਡੀਓ ਵਿੱਚ ਜਾਓ →",
  wakeupTitle: "ਸਵੇਰ ਦੀ ਵੇਕ-ਅੱਪ ਕਾਲ",
  callMeNow: "ਹੁਣੇ ਕਾਲ ਕਰੋ",
  coachTitle: "ਹੈਂਡਸ-ਫ੍ਰੀ ਅਖਾੜਾ ਕੋਚ",
  readyBadge: "ਤਿਆਰ",
  tapSpeak: "ਦਬਾ ਕੇ ਬੋਲੋ",
  logBtn: "ਲੌਗ",
  autoLoggedToday: "ਅੱਜ ਦਾ ਆਟੋ-ਲੌਗ",
  judgeTitle: "ਬਹਾਨਾ ਅਤੇ ਚੀਟ-ਮੀਲ ਜੱਜ",
  judgeBtn: "ਜਾਂਚੋ",
  studioTitle: "3D ਜਿੰਮ ਸਟੂਡੀਓ",
  backBtn: "ਪਿੱਛੇ",
  dashboardBtn: "ਡੈਸ਼ਬੋਰਡ",
  todayBadge: "ਅੱਜ",
  restDayBadge: "ਆਰਾਮ ਦਾ ਦਿਨ",
};

const OD_UI: UiStrings = {
  ...EN_UI,
  headerSubtitle: "ଭଏସ୍-ଫାର୍ଷ୍ଟ ଭାରତୀୟ AI ଜିମ୍ ଓ ଫିଟନେସ୍ କୋଚ୍",
  nav3dGym: "3D ଜିମ୍",
  loginShort: "ଲଗଇନ୍",
  memberLogin: "ମେମ୍ବର ଲଗଇନ୍",
  myLog: "ମୋ ଲଗ୍",
  sampleDemo: "ସାମ୍ପଲ୍ ଡେମୋ",
  setsPlural: "ସେଟ୍",
  proteinLabel: "ପ୍ରୋଟିନ୍",
  workoutCard: "ୱାର୍କଆଉଟ୍ କାର୍ଡ",
  navVoiceCoach: "ଭଏସ୍ କୋଚ୍",
  navWakeup: "ୱେକ୍-ଅପ୍ କଲ୍",
  navMealPlan: "ଖାଦ୍ୟ ଓ ପ୍ଲାନ୍",
  navExcuseJudge: "ବାହାନା ଜଜ୍",
  enter3dStudio: "3D ଜିମ୍ ଷ୍ଟୁଡିଓକୁ ଯାଆନ୍ତୁ →",
  wakeupTitle: "ସକାଳ ୱେକ୍-ଅପ୍ କଲ୍",
  callMeNow: "ଏବେ କଲ୍ କରନ୍ତୁ",
  coachTitle: "ହ୍ୟାଣ୍ଡସ୍-ଫ୍ରି ଆଖଡ଼ା କୋଚ୍",
  readyBadge: "ପ୍ରସ୍ତୁତ",
  tapSpeak: "ଦବାଇ କୁହନ୍ତୁ",
  logBtn: "ଲଗ୍",
  autoLoggedToday: "ଆଜିର ଅଟୋ-ଲଗ୍",
  judgeTitle: "ବାହାନା ଓ ଚିଟ୍-ମିଲ୍ ଜଜ୍",
  judgeBtn: "ଯାଞ୍ଚ କରନ୍ତୁ",
  studioTitle: "3D ଜିମ୍ ଷ୍ଟୁଡିଓ",
  backBtn: "ପଛକୁ",
  dashboardBtn: "ଡ୍ୟାଶବୋର୍ଡ",
  todayBadge: "ଆଜି",
  restDayBadge: "ବିଶ୍ରାମ ଦିନ",
};

const UI_STRINGS_MAP: Record<string, UiStrings> = {
  "en-IN": EN_UI,
  "hi-IN": HI_UI,
  "gu-IN": GU_UI,
  "mr-IN": MR_UI,
  "ta-IN": TA_UI,
  "te-IN": TE_UI,
  "kn-IN": KN_UI,
  "ml-IN": ML_UI,
  "bn-IN": BN_UI,
  "pa-IN": PA_UI,
  "od-IN": OD_UI,
};

export function getUiStrings(code: string): UiStrings {
  return UI_STRINGS_MAP[code] || HI_UI;
}
