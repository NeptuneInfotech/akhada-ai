# Sarvam AI Integration Reference

| Feature | Endpoint / SDK Call | Model | Notes |
|---|---|---|---|
| **Gym Voice Input** | `client.speech_to_text.transcribe` (`POST /speech-to-text`) | `saaras:v4` | Uses `mode="codemix"` and 18 gym `keyterms` |
| **Workout Coaching & Extraction** | `client.chat.completions_v2` (`POST /v2/chat/completions`) | `sarvam-105b-conversations` | Enforces `response_format={"type": "json_object"}` |
| **Coach Audio Output** | `client.text_to_speech.convert` (`POST /text-to-speech`) | `bulbul:v4-flash` | Persona voices (`ratan_hi_sports`, `ashwin_en_sports_energetic`, etc.) |
| **Excuse & Cheat Judge** | `client.decisions.create` (`POST /v2/systemone`) | `sarvam-prism` | Combines `noul`, `score`, and `choice` typed questions |
| **Trainer PDF / Image Parser** | `client.doc_ai.parse` (`POST /doc-ai/v1/job/parse`) | `sarvam-vision-v1` | Async job → poll status → ZIP markdown → `sarvam-105b` JSON summary |
| **Multilingual Plan Translation** | `client.text.translate` (`POST /translate`) | `mayura:v1` | `mode="modern-colloquial"` across Indian languages |
