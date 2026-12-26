# Sarvam AI Integration Reference

| Sarvam Product | SDK Call & Endpoint | Exact Model Used | What It Powers in AkhadaAI |
|---|---|---|---|
| **Saaras v4** | `client.speech_to_text.transcribe` (`POST /speech-to-text`) | `saaras:v4` | Code-mixed gym voice logging across 11 languages (`mode="codemix"` + 18 gym `keyterms`) |
| **Sarvam 105B** | `client.chat.completions_v2` (`POST /v2/chat/completions`) | `sarvam-105b-conversations` | Structured workout JSON extraction, rest cues, wake-up call scripts, & Document AI JSON normalization |
| **Token Factory (Vision)** | `client.chat.completions_v2` (`POST /v2/chat/completions`) | `glm5.3-flash` | Multimodal Indian meal plate & packaged food nutrition scanner (`image_url` base64 -> protein/kcal/sugar + swap) |
| **Bulbul v4 Flash** | `client.text_to_speech.convert` (`POST /text-to-speech`) | `bulbul:v4-flash` | Real-time regional sports coach audio across all 10 Indian languages + Indian English |
| **Sarvam Dictate** | `client.dictate.transcribe` (`POST /dictate`) | `dictate` | Punctuated long-form post-workout soreness, sleep & PR recovery reflection journals |
| **Sarvam Prism** | `client.decisions.create` (`POST /v2/systemone`) | `sarvam-prism` | Calibrated `noul` + `score` + `choice` probability evaluation for gym/cheat-meal excuses |
| **Document AI** | `client.doc_ai.parse` (`POST /doc-ai/v1/job/parse`) | `sarvam-vision-v1` | Async PDF/image trainer routine & diet extraction with automatic markdown download |
| **Mayura & Translate** | `client.text.translate` (`POST /translate`) | `mayura:v1` / `sarvam-translate:v1` | Conversational translation across regional Indian scripts (auto-routing `od-IN` / `as-IN` to `sarvam-translate:v1`) |
| **Content Studio** | `client.voice_cloning.*` (`create_voice`, `convert`) | `voice_cloning` | Consent-gated custom trainer/self wake-up voice cloning with Bulbul fallback |
