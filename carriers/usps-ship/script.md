# USPS Ship — narration
Status: v1 2026-12-02 — awaiting approval. Sections with a `<!-- common: -->` marker are filled by
`python3 tools/script_common.py usps-ship`; edit carriers/_common/script_blocks.md, not here. Scope and evidence: brief.md.
Rules: docs/SCRIPT_STANDARD.md, docs/REVIEW_LESSONS.md. UI names from the explore runs (2026-12-02) and the app code.

## intro
In this video, I'll show you how to automate your USPS shipping on Shopify, from showing live USPS rates at checkout to printing labels, scheduling pickups and tracking every order, all from one app.

## install
First, install the PH MultiCarrier Shipping Label app from the Shopify App Store.

## address-menu
Once it's installed, the app automatically sets your Shopify store address as your shipping origin.

## address-form
Make sure it's the US address you ship from, because USPS Ship sends your parcels from the United States.

## carriers-tab
Next, let's connect your USPS account. Open the app's menu, and under Settings, go to Carriers,

## usps-connect
then select USPS Ship and click Add Account. On Set Up USPS Ship Account, click Login.

## usps-signin
You'll be taken to the USPS sign-in page. Sign in with your USPS business account and allow access.

## usps-details
Back in the app, choose your Customer Registration ID, account number and Mailer IDs from the lists, then click Connect.

## usps-connected
The app shows Connected To Your USPS Ship Account.

## usps-other-details
Now open Other Details. Choose your Price Type, such as Commercial or Contract rates, and set your Pickup Location, so the USPS carrier knows where to collect your parcels.

## packaging-menu
Before your rates go live at checkout, let's set up a few essentials, starting with packaging.

## packaging-weight
Shipping light items? Go weight-based, and rates are calculated from each product's weight.

## packaging-box
Shipping bulkier boxes? Go box-based, and rates take both weight and dimensions into account.

## packaging-usps-box
Using USPS packaging? Under Add Box, choose Add USPS Ship Box to add USPS boxes, such as the Flat Rate boxes.

## product-weight
<!-- common: product-weight -->
Product weights come from Shopify. Open a product in your Shopify admin and enter its weight in the Shipping section, and the app picks it up automatically.

## product-dimensions
<!-- common: product-dimensions -->
Then, in the app's Products section, add each product's dimensions.

## customs-info
<!-- common: customs-info -->
Shipping internationally? Add each product's HS code and country of origin in Shopify too. In the product's Shipping section, click Add customs information, enter the HS code and choose the country or region of origin.

## rules-two-sets
<!-- common: rules-two-sets -->
The app uses two sets of rules, and creates both for you when you connect USPS Ship. Rate Automation, under Shipping Rates, decides which USPS Ship services your buyers see at checkout.

## rules-labels
<!-- common: rules-labels -->
Automation, under Setup, decides the USPS Ship service used when you generate labels. Click Edit on the USPS Ship rule, and choose the service under Action Details. You can add conditions here too, then click Update Rule.

## rates-menu
The services depend on where you ship. Within the US, buyers can choose services such as USPS Ground Advantage, Priority Mail and Priority Mail Express. For international orders, there's Priority Mail International and Priority Mail Express International. By default, the app shows all of them at checkout. To show only the ones you prefer, go to Rate Automation under Shipping Rates,

## rates-rule
click Edit on the USPS Ship rule, and choose your services under Action Details. You can also add conditions, such as shipping zone, cart total or order weight. Then click Update Rule.

## shipping-profile
<!-- common: shipping-profile -->
To show live USPS Ship rates at checkout, add the app to your Shopify shipping profile. In Shopify, go to Settings, Shipping and delivery, and open your shipping profile. Under your shipping zone, click Add shipping option.

## shipping-profile-rate
<!-- common: shipping-profile-rate -->
Set the Rate type to Carrier or app calculated, and select the PH MultiCarrier Shipping Label app.

## labels-only
<!-- common: labels-only -->
Only want USPS Ship for labels? Turn off the USPS Ship rule in Rate Automation, or leave the app out of your shipping profile, and keep your own shipping rates at checkout.

## checkout
Now, when buyers enter their shipping address at checkout, they'll see live USPS rates, calculated from the product's weight and dimensions, the packaging, and the shipping origin and destination.

## single-label
Next, let's print USPS labels. Open an order to review the shipping address and the packaging details. Then check the shipping service, and click Generate Label.

## print-label
To print it, open Print Documents and select Label.

## edit-card
Need to make changes before generating the label?

## edit-before-label
Edit the shipping address from the order's Recipient section, and update the box, weight or dimensions in the packaging details. Then generate the label the same way.

## label-fulfil
Want to save a step? Generate Label and Fulfil creates the label and fulfils the order in one click.

## bulk-card
Shipping in bulk?

## bulk-labels
Just select multiple orders and click Generate Labels. They're created together in one label batch, where you can print them all at once.

## pickup-request
Ready for collection? Select the orders and click Request Pickup. USPS collects your parcels from the pickup location you chose, and you can follow each request in the Pickup tab.

## manifest
Need a manifest for the pickup? Open the Manifest tab and print it, so the carrier can scan all your parcels at once.

## fulfil
Once your parcels are ready, click Mark as Fulfilled. The app fulfils the orders in Shopify and adds the tracking details,

## tracking-email
and Shopify emails each customer their tracking number.

## tracking-dashboard
You can follow every USPS parcel, all the way to Delivered, in the app's Tracking tab.

## recap
That's how you can automate your USPS shipping on Shopify with the PH MultiCarrier Shipping Label app.

## app-card
Start your free trial today and simplify your shipping and fulfilment process.

## support-card
If you need help setting up the app or would like a personalised onboarding session, just reach out to our support team at www.pluginhive.com/support. We'll be happy to assist you.
