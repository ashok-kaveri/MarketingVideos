# Amazon Shipping — changelog

## script v2 — 2026-12-02
- Amazon review (REVIEW_LESSONS §8, A#1–A#5): product weight now set in Shopify (app adds dimensions only);
  Pickup Slot under Other Details, pickup booked automatically when a label is created; services depend on the
  country (India: Amazon Shipping Standard only); the two rule sets explained; Shopify shipping profile and
  labels-only option added. Weight, rules, shipping profile and labels-only use the common blocks
  (carriers/_common/script_blocks.md).
- Script for review: review/Amazon_Shipping_script_v2.{txt,pdf} (about 5:00 of narration).
- Video not re-rendered yet: new screens needed (Shopify product Shipping section, Automation > Setup,
  Shopify shipping zone > Add rate, Rate Automation Active switch, Amazon Other Details > Pickup Slot).

## script v1 — 2026-11-26
- Brief (KB-backed support matrix), script v1 and shot plan for the full video: 5 chapters, no hook, UK market.
- Waiting for marketing review; open questions in brief.md.
- Voice preview: renders/script_preview_v1.mp4 (Kokoro af_heart, grey placeholder screens, 4:13).
- Script PDF for review: review/Amazon_Shipping_script_v1.pdf.

## draft v1 — 2026-11-30
- Script v1 approved ("Generate the Marketing video now"). Captured by capture/flows/amazon.flow.ts on the QA store
  mcsl-automation-amazon (QA app: production name painted over; staff address details replaced by demo values).
  Nothing saved on the store: Connect, Update Rule and the packing method are hovered/shown, not clicked.
- Demo orders #3935–#3939 (UK, Amazon Shipping Two Day); package dimensions filled before the label (the store's
  demo product has none). Labels, Generate Label & Fulfil, bulk batch with Pickup Time, Mark as Fulfilled, Shopify
  order with tracking number + shipping-confirmation email (timeline QA names replaced).
- Stand-ins / gaps: amazon-signin and checkout are text cards (Amazon-hosted sign-in = hand recording; storefront
  checkout not captured yet); the default-dimensions line is left out (screen not found under Settings); the
  tracking scene shows All Orders (no recent Delivered parcels on this store, REVIEW_LESSONS #19); Box Packing shows
  Pounds & Inches; Country Of Origin on the add-account form shows United States (left unchanged).
- Rendered from 1080p proxies of the 4K clips (originals kept as *.4k.mp4).

## draft v2 — 2026-11-30 (parity pass against the accepted PostNord final)
- Close-ups: 22 zooms (was 2) on every scene that names a field, block, menu item or dialog.
- Branding as on the PostNord final: title lockup [app icon + carrier + Shopify bag], "Shopify | carrier" strip on
  recap and support cards, only PluginHive top-right (engine change, all carriers). Amazon logo file still missing:
  a text wordmark stands in.
- Add-account clip re-recorded with Country Of Origin = United Kingdom (UK) (not saved).
- Tracking email scene is now the customer's shipping-confirmation email ("Your order is on the way", Amazon
  Logistics UK tracking number), with "Your Store" over the QA store name and the "Not delivered" badge covered.
- Still open: checkout capture (opt-in step, needs the user to run it: storefront password), Amazon sign-in hand
  recording, Delivered view (date filter not applied on this store), Amazon logo, 4K final.

## draft v3 — 2026-11-30
- Checkout is now real: storefront checkout (UK demo address) showing live "Amazon Shipping Two Day £2.42, 6 to 7
  business days", zoomed and highlighted on "live Amazon Shipping rates"; "Your Store" over the QA store name.
  Captured by the opt-in step `17 checkout rates` (run by the user: it types the storefront password).
  capture falls back to https://<store>.myshopify.com/ when the env file has no STOREURL.
- Still open: Amazon sign-in hand recording (text card), Delivered view, Amazon logo file, 4K final.
