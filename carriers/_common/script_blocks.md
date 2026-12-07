# Common script blocks — same words in every carrier video

These topics work the same for every carrier, so every video says them **the same way**. A carrier's
`script.md` pulls a block in with a marker line; `python3 tools/script_common.py <code>` writes (or refreshes)
the text under it. Never hand-edit the text under a marker: change it here, then re-run the tool for each
carrier. `{Carrier}` is replaced with `carrier.yaml name`.

```markdown
## product-weight
<!-- common: product-weight -->
```

Each block lists the screen it needs and its evidence (KB). Review rule behind this file: docs/REVIEW_LESSONS.md §8.
Blocks marked *international* go in only if the carrier supports international shipping in `brief.md`; blocks
marked *rates* only if live checkout rates are supported.

## product-weight
<!-- screen: Shopify admin > Products > a product > Shipping section, weight field highlighted -->
<!-- evidence: KB setting-up-shopify-multi-carrier-shipping-label-app "Add Product Weight in Shopify": "You can not make any changes to the weight within the app." -->
Product weights come from Shopify. Open a product in your Shopify admin and enter its weight in the Shipping section, and the app picks it up automatically.

## product-dimensions
<!-- screen: app Menu > Products > All Products, then a product's Length / Width / Height -->
<!-- evidence: KB same article, "Exploring the Product Detail Page": Length, Width, Height -->
Then, in the app's Products section, add each product's dimensions.

## default-dimensions
<!-- screen: the app's Default Package Details (default weight + dimensions) -->
<!-- evidence: KB same article, "Default Package Details: Default Weight (kg) and Default Dimensions" -->
If a product has no weight or dimensions yet, the app uses the default weight and dimensions you set, so your rates and labels keep working.

## customs-info
<!-- international only -->
<!-- screen: Shopify admin > a product > Shipping > Add customs information (HS code, Country/Region of origin) -->
<!-- evidence: KB same article, "Add HS code & Country of Origin to products in native Shopify" -->
Shipping internationally? Add each product's HS code and country of origin in Shopify too. In the product's Shipping section, click Add customs information, enter the HS code and choose the country or region of origin.

## rules-two-sets
<!-- screen: app Menu > Settings with Automation and Shipping Rates > Rate Automation highlighted (the menu is an accordion: one section open) -->
<!-- evidence: KB setting-up-shopify-multi-carrier-shipping-label-app, "two sets of automation rules": label generation (App Settings > Automation > Setup) and checkout rates (Shipping Rates > Rate Automation); both created by default when a carrier is connected -->
The app uses two sets of rules, and creates both for you when you connect {Carrier}. Rate Automation, under Shipping Rates, decides which {Carrier} services your buyers see at checkout.

## rules-labels
<!-- always right after rules-two-sets (Amazon review 2026-12-02: "label automation section is not covered") -->
<!-- screen: clip of Automation > Setup: the {Carrier} rule > Edit > Action Details (Add Carrier/Service) > Automation Criteria > Update Rule (hovered, never clicked) -->
<!-- evidence: same KB section; app Update Rule page (Automation Criteria, Action Details: Add Carrier/Service, Shipper From Address) -->
Automation, under Setup, decides the {Carrier} service used when you generate labels. Click Edit on the {Carrier} rule, and choose the service under Action Details. You can add conditions here too, then click Update Rule.

## shipping-profile
<!-- rates only; always followed by shipping-profile-rate (two blocks = two screens) -->
<!-- screen: Shopify admin > Settings > Shipping and delivery > the shipping profile: the zone, then its "Add shipping option" highlighted (named on this screen, before the dialog opens: A#6) (Shopify renamed "Add rate", 2026) -->
<!-- evidence: KB shopify-carrier-calculated-shipping-rates, step 3 "Enable the app for your Shopify Shipping Profile"; step 1: the store's Shopify plan needs carrier-calculated shipping -->
To show live {Carrier} rates at checkout, add the app to your Shopify shipping profile. In Shopify, go to Settings, Shipping and delivery, and open your shipping profile. Under your shipping zone, click Add shipping option.

## shipping-profile-rate
<!-- rates only -->
<!-- screen: the zone's "Add shipping option" dialog, Rate type = "Carrier or app calculated", the app shown (never saved) -->
<!-- evidence: same KB step 3 -->
Set the Rate type to Carrier or app calculated, and select the PH MultiCarrier Shipping Label app.

## labels-only
<!-- rates only; say it whenever many merchants of this carrier print labels without live rates (e.g. Amazon Shipping in India) -->
<!-- screen: the {Carrier} rate rule's edit form with its Activate checkbox highlighted (the list's ACTIVE column is only a ✓) -->
<!-- evidence: KB same article: rate rules apply only to checkout; labels follow the Automation > Setup rules -->
Only want {Carrier} for labels? Turn off the {Carrier} rule in Rate Automation, or leave the app out of your shipping profile, and keep your own shipping rates at checkout.

## next-order
<!-- screen: the order page (Order Summary) right after the label: box the Next Order arrow (">", top right, next to Generate Label), click it, the next order opens; then the orders list with another order selected -->
<!-- evidence: app order page buttons "Previous Order" / "Next Order" (aria, 20_order_edit); marketing suggestion 2026-12-07 (audio) -->
<!-- place: right after the single label + print sections, before edit / bulk -->
Done with this order? Click the right arrow at the top right to open the next order and generate its label right there. Or go back to your orders, select the next one, and generate its label.
