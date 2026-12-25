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
};

export const LANGUAGE_LIST = Object.values(LANGUAGE_PACKS);

export function getLanguagePack(code: string): LanguagePack {
  return LANGUAGE_PACKS[code] || LANGUAGE_PACKS["hi-IN"];
}
