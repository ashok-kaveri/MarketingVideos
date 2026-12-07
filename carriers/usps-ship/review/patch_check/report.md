# Patch check — usps-ship

| scene | patch | rect | time (src s) | problem |
|---|---|---|---|---|
| tracking-email | PH MultiCarrier Shipping Label | [1156, 1669, 460, 64] | 0.00 | PEEK top: 67% of the 6 px band outside still shows the covered element — grow the top edge (negative inset) |
| tracking-email | PH MultiCarrier Shipping Label | [1156, 1669, 460, 64] | 0.00 | PEEK right: 10% of the 6 px band outside still shows the covered element — grow the right edge (negative inset) |
| tracking-email | PH MultiCarrier Shipping Label | [1156, 1669, 460, 64] | 0.00 | PEEK bottom: 14% of the 6 px band outside still shows the covered element — grow the bottom edge (negative inset) |

195 patches checked, 1 flagged. Crops (original | patched, 3x): review/patch_check/*.png
