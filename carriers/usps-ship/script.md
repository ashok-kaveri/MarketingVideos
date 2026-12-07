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
As soon as you sign in, the app connects your USPS Ship account automatically. Back in the app, you'll see Connected To Your USPS Ship Account, with your Customer Registration ID, account number and Mailer IDs already filled in from USPS.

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

## checkout
That's all it takes. When buyers enter their shipping address at checkout, they'll automatically see live USPS rates, calculated from the product's weight and dimensions, the packaging, and the shipping origin and destination.

## single-label
Next, let's print USPS labels. Open an order to review the shipping address and the packaging details. Then check the shipping service, and click Generate Label.

## print-label
To print it, open Print Documents and select Label.

## next-order
<!-- common: next-order -->
Done with this order? Click the right arrow at the top right to open the next order and generate its label right there. Or go back to your orders, select the next one, and generate its label.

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

## fulfil
Once your parcels are ready, click Mark as Fulfilled. The app fulfils the orders in Shopify and adds the tracking details,

## tracking-email
and Shopify emails each customer a shipping confirmation. This is the email your customer receives, with their USPS tracking number, so they can follow the parcel all the way to their door.

## manifest
Once the orders are fulfilled, open the Manifest tab and print the manifest, so USPS can scan all your parcels at once at pickup.

## tracking-dashboard
You can follow every USPS parcel in the app's Tracking tab. Open a shipment and click its tracking number to see every tracking event, all the way to Delivered.

## recap
That's how you can automate your USPS shipping on Shopify with the PH MultiCarrier Shipping Label app.

## app-card
Start your free trial today and simplify your shipping and fulfilment process.

## support-card
If you need help setting up the app or would like a personalised onboarding session, just reach out to our support team at www.pluginhive.com/support. We'll be happy to assist you.
