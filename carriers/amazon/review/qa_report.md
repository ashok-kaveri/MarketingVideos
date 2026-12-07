# QA report — amazon

Render: `carriers/amazon/renders/final_4k_v6.mp4`

| Result | Check | Detail |
|---|---|---|
| PASS | shots.yaml / script.md / captures / boxes consistent | ok  amazon: 41 scenes, 5:49 (10456 frames), 0 warning(s) |
| PASS | patches aligned (tools/patch_check.py) |  |
| PASS | resolution 3840x2160 | 3840x2160 |
| PASS | 30 fps | 30/1 |
| PASS | H.264 | h264 |
| PASS | AAC audio | aac |
| PASS | loudness −16 LUFS ±1 | -16.2 LUFS |
| PASS | no black gaps > 1 s |  |
| PASS | no "QA-MultiCarrier" on screen |  |
| FAIL | no visible e-mail / phone (review hits; demo data may be fine) | 28s: orders@yourstore.com; 28s: 207946 0958; 30s: orders@yourstore.com; 30s: 20 7946 0958; 32s: orders@yourstore.com; 32s: 20 7946 0958; 34s: orders@yourstore.com; 34s: 207946 0958; 36s: orders@yourstore.com; 36s: 207946 0958; 38s: orders@yourstore.com; 38s: 207946 0958; 40s: orders@yourstore.com; 40s: 207946 0958; 42s: orders@yourstore.com |

Manual items: see docs/QA_CHECKLIST.md. Contact sheet: `review/contact_sheet.jpg`.
