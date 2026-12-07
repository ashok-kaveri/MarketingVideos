# QA report — usps-ship

Render: `carriers/usps-ship/renders/final_4k_v4.mp4`

| Result | Check | Detail |
|---|---|---|
| PASS | shots.yaml / script.md / captures / boxes consistent | warn  carrier logo missing (carrier.yaml "logo": brand/logos/usps.png): a text wordmark is used on intro, usps-connect, usps-signin, recap, app-card, support-card; add brand/logos/<carrier>.png |
| FAIL | patches aligned (tools/patch_check.py) | 3 problem(s), see review/patch_check/report.md |
| PASS | resolution 3840x2160 | 3840x2160 |
| PASS | 30 fps | 30/1 |
| PASS | H.264 | h264 |
| PASS | AAC audio | aac |
| PASS | loudness −16 LUFS ±1 | -16.2 LUFS |
| PASS | no black gaps > 1 s |  |
| PASS | no "QA-MultiCarrier" on screen |  |
| FAIL | no visible e-mail / phone (review hits; demo data may be fine) | 28s: orders@yourstore.com; 28s: 2125560148; 30s: orders@yourstore.com; 30s: 2125560148; 32s: orders@yourstore.com; 32s: 2125560148; 34s: orders@yourstore.com; 34s: 2125560148

5; 80s: 903959043

903959947; 82s: 903959043

903959947; 84s: 903959043

903959947; 86s: 903959943

903959947; 88s: 903959943

903959947; 104s: 6

53

18

70; 104s: 86

53

16 |

Manual items: see docs/QA_CHECKLIST.md. Contact sheet: `review/contact_sheet.jpg`.
