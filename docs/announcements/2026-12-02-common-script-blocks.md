**Carrier marketing videos: new standard wording for common topics (from the Amazon Shipping review)**

From now on, every carrier video and script says these topics the same way:

1. **Product weight is set in Shopify, not in the app.** Open the product in Shopify admin and enter the weight in its Shipping section. The app's Products section is only for dimensions.
2. **HS code and country of origin are also set in Shopify** (product > Shipping > Add customs information). We say this for every carrier that ships internationally.
3. **The app has two sets of rules, and we explain both:** Rate Automation (under Shipping Rates) decides which services buyers see at checkout. Automation (under Setup) decides the service used for labels. Both are created when the carrier is connected.
4. **Shopify shipping profile:** to show live rates, add the app to the shipping profile (Settings > Shipping and delivery > profile > zone > Add shipping option > Rate type: Carrier or app calculated).
5. **Labels-only merchants:** turn off the carrier's Rate Automation rule, or leave the app out of the shipping profile, to keep their own checkout rates.
6. **Services depend on the country.** Name the difference (for example, Amazon Shipping in India has one service, Amazon Shipping Standard). Don't add "so there's nothing to choose".
7. **Carrier settings that act after a label are shown on screen and named**, for example Amazon's Pickup Slot (the pickup is booked automatically when a label is created).

How it works in the repo (MarketingVideos):
- The wording for 1–5 lives in one file, `carriers/_common/script_blocks.md`. A script pulls a block in with `<!-- common: product-weight -->`, and `python3 tools/script_common.py <carrier>` fills in the text. Change the wording only in that file.
- The rules are in `docs/REVIEW_LESSONS.md` §8 and `docs/SCRIPT_STANDARD.md` "Common blocks". The `marketing-video` skill checks them before a script goes to review.
- Amazon Shipping script v2 already uses these blocks: `carriers/amazon/review/Amazon_Shipping_script_v2.pdf`.

If you have review notes on other carriers that should apply to every video, send them over and we'll add them as blocks.
