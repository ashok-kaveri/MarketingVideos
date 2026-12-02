# <CARRIER> — narration
Follow docs/SCRIPT_STANDARD.md and docs/REVIEW_LESSONS.md. One "## <scene-id>" per scene in shots.yaml.
No opening hook: the video starts on "In this video" (REVIEW_LESSONS #21).

## intro
In this video, I'll show you how to automate your <CARRIER> shipping on Shopify, from <2–3 MAIN features only: labels, fulfilment, tracking>, all from one app.

<!-- Carrier sections (connect, carrier settings such as a pickup slot, packaging) go here. -->

## product-weight
<!-- common: product-weight -->
Product weights come from Shopify. Open a product in your Shopify admin and enter its weight in the Shipping section, and the app picks it up automatically.

## product-dimensions
<!-- common: product-dimensions -->
Then, in the app's Products section, add each product's dimensions.

## rules-two-sets
<!-- common: rules-two-sets -->
The app uses two sets of rules, and creates both for you when you connect <CARRIER>. Rate Automation, under Shipping Rates, decides which <CARRIER> services your buyers see at checkout.

## rules-labels
<!-- common: rules-labels -->
Automation, under Setup, decides the <CARRIER> service used when you generate labels. Click Edit on the <CARRIER> rule, and choose the service under Action Details. You can add conditions here too, then click Update Rule.

## shipping-profile
<!-- common: shipping-profile -->
To show live <CARRIER> rates at checkout, add the app to your Shopify shipping profile. In Shopify, go to Settings, Shipping and delivery, and open your shipping profile. Under your shipping zone, click Add shipping option.

## shipping-profile-rate
<!-- common: shipping-profile-rate -->
Set the Rate type to Carrier or app calculated, and select the PH MultiCarrier Shipping Label app.

## labels-only
<!-- common: labels-only -->
Only want <CARRIER> for labels? Turn off the <CARRIER> rule in Rate Automation, or leave the app out of your shipping profile, and keep your own shipping rates at checkout.
