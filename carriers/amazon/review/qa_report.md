# QA report — amazon

Render: `carriers/amazon/renders/final_4k_v1.mp4`

| Result | Check | Detail |
|---|---|---|
| PASS | shots.yaml / script.md / captures / boxes consistent | warn  carrier logo missing (carrier.yaml "logo": brand/logos/amazon-shipping.png): a text wordmark is used on intro, amazon-connect, recap, app-card, support-card; add brand/logos/<carrier>.png |
| PASS | resolution 3840x2160 | 3840x2160 |
| PASS | 30 fps | 30/1 |
| PASS | H.264 | h264 |
| PASS | AAC audio | aac |
| PASS | loudness −16 LUFS ±1 | -16.2 LUFS |
| PASS | no black gaps > 1 s |  |
| SKIP | OCR checks (QA app name, PII) | tesseract not installed: brew install tesseract |

Manual items: see docs/QA_CHECKLIST.md. Contact sheet: `review/contact_sheet.jpg`.
