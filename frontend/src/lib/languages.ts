export interface LanguagePack {
  code: string;
  label: string;
  speaker: string;
  sankalpTitle: string;
  sankalpSubtitle: string;
  coachGreeting: string;
  inputPlaceholder: string;
  quickPrompts: string[];
  excusePresets: string[];
}

export const LANGUAGE_PACKS: Record<string, LanguagePack> = {
  "hi-IN": {
    code: "hi-IN",
    label: "Hinglish / Hindi",
    speaker: "ratan_hi_sports",
    sankalpTitle: "Aaj Ka Sankalp:",
    sankalpSubtitle:
      "Spokiva PSTN wake-up call, gym mein hands-free voice logging, aur har excuse par Sarvam Prism check.",
    coachGreeting:
      "Namaste champion! Aaj ka pehla set bol ke log karo — main rest timer aur agla move guide karunga.",
    inputPlaceholder:
      "Type Hinglish set/meal (e.g., Deadlift 100kg 5 reps done)...",
    quickPrompts: [
      "Bench press 60kg 10 reps done!",
      "Squats 80kg 3 sets of 8 ho gaye",
      "150g paneer bhurji aur 2 roti khayi",
    ],
    excusePresets: [
      "Bahar baarish ho rahi hai, aaj gym skip karu?",
      "2 gulab jamun aur samosa kha lu kya?",
      "102 fever aur body pain hai, rest lena chahiye?",
    ],
  },
  "en-IN": {
    code: "en-IN",
    label: "Indian English",
    speaker: "ashwin_en_sports_energetic",
    sankalpTitle: "Today's Pledge:",
    sankalpSubtitle:
      "Spokiva wake-up accountability call, hands-free set logging, and Sarvam Prism discipline checks.",
    coachGreeting:
      "Let's crush it, champion! Speak your first set and I will log reps, calories, and start your rest timer.",
    inputPlaceholder:
      "Type set or meal (e.g., Deadlift 100kg 5 reps done)...",
    quickPrompts: [
      "Bench press 60kg 10 reps done!",
      "Completed 3 sets of 8 squats at 80kg",
      "Had 150g paneer bhurji with 2 rotis",
    ],
    excusePresets: [
      "It's raining outside, can I skip the gym today?",
      "Can I eat 2 gulab jamuns and a samosa?",
      "I have 102 fever and body ache, should I rest?",
    ],
  },
  "gu-IN": {
    code: "gu-IN",
    label: "Gujarati",
    speaker: "bhavik_gu_conversation",
    sankalpTitle: "આજનો સંકલ્પ:",
    sankalpSubtitle:
      "Spokiva વડે સવારનો wake-up call, જિમમાં voice logging, અને દરેક બહાના પર Sarvam Prism ચેક.",
    coachGreeting:
      "નમસ્તે ચેમ્પિયન! આજનો પહેલો સેટ બોલીને log કરો — હું rest timer અને આગળનો move ગાઈડ કરીશ.",
    inputPlaceholder:
      "સેટ કે ભોજન લખો (દા.ત. Bench press 60kg 10 reps done)...",
    quickPrompts: [
      "Bench press 60kg 10 reps થઈ ગયા!",
      "Squats 80kg ના 3 sets પૂરા થયા",
      "150g પનીર અને 2 રોટલી ખાધી",
    ],
    excusePresets: [
      "બહાર વરસાદ છે, આજે જિમ skip કરું?",
      "2 ગુલાબ જાંબુ અને સમોસા ખાઈ લઉં?",
      "102 તાવ અને શરીરમાં દુખાવો છે, આરામ કરવો જોઈએ?",
    ],
  },
  "mr-IN": {
    code: "mr-IN",
    label: "Marathi",
    speaker: "nilesh_mr_conversation",
    sankalpTitle: "आजचा संकल्प:",
    sankalpSubtitle:
      "Spokiva मॉर्निंग वेक-अप कॉल, जिममध्ये हँड्स-फ्री व्हॉइस लॉगिंग आणि प्रत्येक बहाण्यावर Sarvam Prism चेक.",
    coachGreeting:
      "नमस्कार चॅम्पियन! आजचा पहिला सेट बोलून log करा — मी rest timer आणि पुढचा व्यायाम सांगेन.",
    inputPlaceholder:
      "सेट किंवा जेवण टाइप करा (उदा. Bench press 60kg 10 reps done)...",
    quickPrompts: [
      "Bench press 60kg 10 reps झाले!",
      "Squats 80kg चे 3 sets पूर्ण केले",
      "150g पनीर भुर्जी आणि 2 चपात्या खाल्ल्या",
    ],
    excusePresets: [
      "बाहेर पाऊस पडतोय, आज जिम सुट्टी घेऊ का?",
      "2 गुलाबजाम आणि सामोसा खाऊ का?",
      "102 ताप आणि अंगदुखी आहे, विश्रांती घ्यावी का?",
    ],
  },
  "ta-IN": {
    code: "ta-IN",
    label: "Tamil",
    speaker: "aravind_ta_ads",
    sankalpTitle: "இன்றைய உறுதிமொழி:",
    sankalpSubtitle:
      "Spokiva காலை அழைப்பு, ஜிம்மில் voice logging, மற்றும் ஒவ்வொரு சாக்குபோக்கிற்கும் Sarvam Prism சோதனை.",
    coachGreeting:
      "வணக்கம் சாம்பியன்! இன்றைய முதல் செட்டை சொல்லி log செய்யுங்கள் — rest timer மற்றும் அடுத்த பயிற்சியை நான் வழிநடத்துவேன்.",
    inputPlaceholder:
      "உடற்பயிற்சி அல்லது உணவை உள்ளிடவும் (எ.கா. Bench press 60kg 10 reps)...",
    quickPrompts: [
      "Bench press 60kg 10 reps முடிந்தது!",
      "Squats 80kg 3 sets முடித்தேன்",
      "150g பன்னீர் மற்றும் 2 சப்பாத்தி சாப்பிட்டேன்",
    ],
    excusePresets: [
      "வெளியே மழை பெய்கிறது, இன்று ஜிம் போகலாமா வேண்டாமா?",
      "2 குலாப் ஜாமூன் மற்றும் சமோசா சாப்பிடலாமா?",
      "102 காய்ச்சல் மற்றும் உடல் வலி உள்ளது, ஓய்வு எடுக்கலாமா?",
    ],
  },
  "te-IN": {
    code: "te-IN",
    label: "Telugu",
    speaker: "tarun_te_narration",
    sankalpTitle: "నేటి సంకల్పం:",
    sankalpSubtitle:
      "Spokiva మార్నింగ్ కాల్, జిమ్‌లో వాయిస్ లాగింగ్, మరియు ప్రతి సాకుపై Sarvam Prism చెక్.",
    coachGreeting:
      "నమస్తే ఛాంపియన్! ఈ రోజు మొదటి సెట్ చెప్పి log చేయండి — నేను rest timer ఇంకా తదుపరి వ్యాయామం గైడ్ చేస్తాను.",
    inputPlaceholder:
      "సెట్ లేదా ఆహారం టైప్ చేయండి (ఉదా. Bench press 60kg 10 reps done)...",
    quickPrompts: [
      "Bench press 60kg 10 reps పూర్తయింది!",
      "Squats 80kg 3 sets చేశాను",
      "150g పనీర్ మరియు 2 రోటీలు తిన్నాను",
    ],
    excusePresets: [
      "బయట వర్షం పడుతోంది, ఈ రోజు జిమ్ మానేయవచ్చా?",
      "2 గులాబ్ జామూన్ మరియు సమోసా తినవచ్చా?",
      "102 జ్వరం మరియు ఒళ్ళు నొప్పులు ఉన్నాయి, విశ్రాంతి తీసుకోవాలా?",
    ],
  },
  "kn-IN": {
    code: "kn-IN",
    label: "Kannada",
    speaker: "chetan_kn_conversation",
    sankalpTitle: "ಇಂದಿನ ಸಂಕಲ್ಪ:",
    sankalpSubtitle:
      "Spokiva ಬೆಳಗಿನ ಕರೆ, ಜಿಮ್‌ನಲ್ಲಿ voice logging, ಮತ್ತು ಪ್ರತಿ ನೆಪಕ್ಕೂ Sarvam Prism ಪರೀಕ್ಷೆ.",
    coachGreeting:
      "ನಮಸ್ಕಾರ ಚಾಂಪಿಯನ್! ಇಂದಿನ ಮೊದಲ ಸೆಟ್ ಹೇಳಿ log ಮಾಡಿ — ನಾನು rest timer ಮತ್ತು ಮುಂದಿನ ವ್ಯಾಯಾಮ ತಿಳಿಸುತ್ತೇನೆ.",
    inputPlaceholder:
      "ಸೆಟ್ ಅಥವಾ ಊಟ ಟೈಪ್ ಮಾಡಿ (ಉದಾ. Bench press 60kg 10 reps done)...",
    quickPrompts: [
      "Bench press 60kg 10 reps ಮುಗಿಯಿತು!",
      "Squats 80kg 3 sets ಮಾಡಿದೆ",
      "150g ಪನೀರ್ ಮತ್ತು 2 ರೊಟ್ಟಿ ತಿಂದೆ",
    ],
    excusePresets: [
      "ಹೊರಗೆ ಮಳೆ ಬರುತ್ತಿದೆ, ಇಂದು ಜಿಮ್ ತಪ್ಪಿಸಬಹುದೇ?",
      "2 ಗುಲಾಬ್ ಜಾಮೂನ್ ಮತ್ತು ಸಮೋಸ ತಿನ್ನಬಹುದೇ?",
      "102 ಜ್ವರ ಮತ್ತು ಮೈಕೈ ನೋವು ಇದೆ, ವಿಶ್ರಾಂತಿ ಪಡೆಯಬೇಕೇ?",
    ],
  },
  "ml-IN": {
    code: "ml-IN",
    label: "Malayalam",
    speaker: "midhun_ml_companion",
    sankalpTitle: "ഇന്നത്തെ പ്രതിജ്ഞ:",
    sankalpSubtitle:
      "Spokiva വേക്ക്-അപ്പ് കോൾ, ജിമ്മിൽ voice logging, ഒപ്പം ഓരോ ഒഴികഴിവിനും Sarvam Prism പരിശോധനയും.",
    coachGreeting:
      "നമസ്കാരം ചാമ്പ്യൻ! ഇന്നത്തെ ആദ്യ സെറ്റ് പറഞ്ഞ് log ചെയ്യൂ — ഞാൻ rest timer ഉം അടുത്ത നീക്കവും പറഞ്ഞുതരാം.",
    inputPlaceholder:
      "സെറ്റ് അല്ലെങ്കിൽ ഭക്ഷണം ടൈപ്പ് ചെയ്യുക (ഉദാ. Bench press 60kg 10 reps done)...",
    quickPrompts: [
      "Bench press 60kg 10 reps കഴിഞ്ഞു!",
      "Squats 80kg 3 sets പൂർത്തിയാക്കി",
      "150g പനീറും 2 ചപ്പാത്തിയും കഴിച്ചു",
    ],
    excusePresets: [
      "പുറത്ത് മഴയാണ്, ഇന്ന് ജിം ഒഴിവാക്കാമോ?",
      "2 ഗുലാബ് ജാമുനും സമോസയും കഴിക്കാമോ?",
      "102 പനിയും ശരീരവേദനയുമാണ്, വിശ്രമിക്കണോ?",
    ],
  },
  "bn-IN": {
    code: "bn-IN",
    label: "Bengali",
    speaker: "arnab_bn_conversation",
    sankalpTitle: "আজকের সংকল্প:",
    sankalpSubtitle:
      "Spokiva মর্নিং কল, জিমে ভয়েস লগিং, এবং প্রতিটি অজুহাতে Sarvam Prism যাচাই।",
    coachGreeting:
      "নমস্কার চ্যাম্পিয়ন! আজকের প্রথম সেট বলে log করো — আমি rest timer আর পরের ব্যায়াম গাইড করবো।",
    inputPlaceholder:
      "সেট বা খাবার লিখুন (যেমন Bench press 60kg 10 reps done)...",
    quickPrompts: [
      "Bench press 60kg 10 reps হয়ে গেছে!",
      "Squats 80kg ৩ সেট শেষ করলাম",
      "150g পনির আর ২টো রুটি খেয়েছি",
    ],
    excusePresets: [
      "বাইরে বৃষ্টি হচ্ছে, আজ জিম বাদ দেবো?",
      "২টো গোলাপ জামুন আর সিঙ্গাড়া খেতে পারি?",
      "102 জ্বর আর গায়ে ব্যথা আছে, বিশ্রাম নেবো?",
    ],
  },
  "pa-IN": {
    code: "pa-IN",
    label: "Punjabi",
    speaker: "anand_pa_conversation",
    sankalpTitle: "ਅੱਜ ਦਾ ਸੰਕਲਪ:",
    sankalpSubtitle:
      "Spokiva ਸਵੇਰ ਦੀ ਕਾਲ, ਜਿੰਮ ਵਿੱਚ voice logging, ਅਤੇ ਹਰ ਬਹਾਨੇ 'ਤੇ Sarvam Prism ਜਾਂਚ।",
    coachGreeting:
      "ਸਤ ਸ੍ਰੀ ਅਕਾਲ ਚੈਂਪੀਅਨ! ਅੱਜ ਦਾ ਪਹਿਲਾ ਸੈੱਟ ਬੋਲ ਕੇ log ਕਰੋ — ਮੈਂ rest timer ਤੇ ਅਗਲਾ ਸੈੱਟ ਗਾਈਡ ਕਰਾਂਗਾ।",
    inputPlaceholder:
      "ਸੈੱਟ ਜਾਂ ਖਾਣਾ ਲਿਖੋ (ਜਿਵੇਂ Bench press 60kg 10 reps done)...",
    quickPrompts: [
      "Bench press 60kg 10 reps ਹੋ ਗਏ!",
      "Squats 80kg ਦੇ 3 sets ਪੂਰੇ ਕੀਤੇ",
      "150g ਪਨੀਰ ਤੇ 2 ਰੋਟੀਆਂ ਖਾਧੀਆਂ",
    ],
    excusePresets: [
      "ਬਾਹਰ ਮੀਂਹ ਪੈ ਰਿਹਾ ਹੈ, ਅੱਜ ਜਿੰਮ ਛੱਡ ਦੇਵਾਂ?",
      "2 ਗੁਲਾਬ ਜਾਮੁਨ ਤੇ ਸਮੋਸਾ ਖਾ ਲਵਾਂ?",
      "102 ਬੁਖਾਰ ਤੇ ਸਰੀਰ ਦਰਦ ਹੈ, ਆਰਾਮ ਕਰਨਾ ਚਾਹੀਦਾ?",
    ],
  },
  "od-IN": {
    code: "od-IN",
    label: "Odia",
    speaker: "debasish_or_narration",
    sankalpTitle: "ଆଜିର ସଂକଳ୍ପ:",
    sankalpSubtitle:
      "Spokiva ସକାଳର କଲ୍, ଜିମ୍‌ରେ voice logging, ଏବଂ ପ୍ରତିଟି ବାହାନାରେ Sarvam Prism ଯାଞ୍ଚ।",
    coachGreeting:
      "ନମସ୍କାର ଚାମ୍ପିଅନ୍! ଆଜିର ପ୍ରଥମ ସେଟ୍ କହି log କରନ୍ତୁ — ମୁଁ rest timer ଓ ପରବର୍ତ୍ତୀ ସେଟ୍ ଗାଇଡ୍ କରିବି।",
    inputPlaceholder:
      "ସେଟ୍ କିମ୍ବା ଖାଦ୍ୟ ଲେଖନ୍ତୁ (ଯେପରି Bench press 60kg 10 reps done)...",
    quickPrompts: [
      "Bench press 60kg 10 reps ସରିଲା!",
      "Squats 80kg ର 3 sets ପୂରା ହେଲା",
      "150g ପନିର ଏବଂ 2 ରୁଟି ଖାଇଲି",
    ],
    excusePresets: [
      "ବାହାରେ ବର୍ଷା ହେଉଛି, ଆଜି ଜିମ୍ ଯିବି କି ନାହିଁ?",
      "2ଟା ଗୁଲାବ ଜାମୁନ ଓ ସିଙ୍ଗଡା ଖାଇବି କି?",
      "102 ଜ୍ୱର ଓ ଦେହ ଦରଜ ଅଛି, ବିଶ୍ରାମ ନେବି କି?",
    ],
  },
};

export const LANGUAGE_LIST = Object.values(LANGUAGE_PACKS);

export function getLanguagePack(code: string): LanguagePack {
  return LANGUAGE_PACKS[code] || LANGUAGE_PACKS["hi-IN"];
}
