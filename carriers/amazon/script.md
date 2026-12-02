# Amazon Shipping — narration
Status: v2 2026-12-02 (Amazon review: weight in Shopify, pickup slot, services by country, two rule sets,
shipping profile, labels-only) — awaiting approval. v1 approved 2026-11-30. Sections with a `<!-- common: -->`
marker are filled by `python3 tools/script_common.py amazon`; edit carriers/_common/script_blocks.md, not here. Scope and evidence: brief.md. Rules: docs/SCRIPT_STANDARD.md,
docs/REVIEW_LESSONS.md (no hook; main features only in the intro; UI named as on screen, in screen order;
domestic only; no pickup booking claim). UI names from the app's menu (explore run 2026-11-26) and the KB.

## intro
In this video, I'll show you how to automate your Amazon Shipping on Shopify, from showing live Amazon Shipping rates at checkout to printing labels and tracking every order, all from one app.

## install
First, install the PH MultiCarrier Shipping Label app from the Shopify App Store.

## address-menu
Once it's installed, the app automatically sets your Shopify store address as your shipping origin.

## address-form
Make sure it matches the warehouse address in your Amazon Shipping account, and add your company name, because Amazon shows it to your customers when they track their parcels. Amazon Shipping delivers within the same country, so your origin should be in the country you ship to.

## carriers-tab
Next, let's connect your Amazon Shipping account. Open the app's menu, and under Settings, go to Carriers,

## amazon-connect
then select Amazon Shipping and click Add Account. Choose your Country of Origin and click Connect.

## amazon-signin
You'll be taken to Amazon's sign-in page. Sign in with your Amazon Shipping email or phone number and password, then allow access and click Authorize.

## amazon-connected
The app shows Connected To Your Amazon Shipping Account, and your Amazon Shipping account number is added for you.

## amazon-pickup-slot
Now, choose your preferred Pickup Slot. Every time you create a label, the app automatically schedules an Amazon pickup in the slot you've selected, so there's nothing extra to book.

## packaging-menu
Before your rates go live at checkout, let's set up a few essentials, starting with packaging.

## packaging-weight
Shipping light items? Go weight-based, and rates are calculated from each product's weight.

## packaging-box
Shipping bulkier boxes? Go box-based, and rates take both weight and dimensions into account.

## packaging-other
The app offers several more packaging options, so you can choose the one that suits your store best.

## product-weight
<!-- common: product-weight -->
Product weights come from Shopify. Open a product in your Shopify admin and enter its weight in the Shipping section, and the app picks it up automatically.

## product-dimensions
<!-- common: product-dimensions -->
Then, in the app's Products section, add each product's dimensions.

## rules-two-sets
<!-- common: rules-two-sets -->
The app uses two sets of rules, and creates both for you when you connect Amazon Shipping. Rate Automation, under Shipping Rates, decides which Amazon Shipping services your buyers see at checkout.

## rules-labels
<!-- common: rules-labels -->
Automation, under Setup, decides the Amazon Shipping service used when you generate labels. Click Edit on the Amazon Shipping rule, and choose the service under Action Details. You can add conditions here too, then click Update Rule.

## rates-menu
The services available depend on your country. In India, for example, Amazon Shipping offers a single service, Amazon Shipping Standard. Where more than one service is available, the app shows all of them at checkout by default. To show only the ones you prefer, go to Rate Automation under Shipping Rates,

## rates-rule
click Edit on the Amazon Shipping rule, and choose your services under Action Details. You can also add conditions, such as shipping zone, cart total or order weight. Then click Update Rule.

## shipping-profile
<!-- common: shipping-profile -->
To show live Amazon Shipping rates at checkout, add the app to your Shopify shipping profile. In Shopify, go to Settings, Shipping and delivery, and open your shipping profile. Under your shipping zone, click Add shipping option.

## shipping-profile-rate
<!-- common: shipping-profile-rate -->
Set the Rate type to Carrier or app calculated, and select the PH MultiCarrier Shipping Label app.

## labels-only
<!-- common: labels-only -->
Only want Amazon Shipping for labels? Turn off the Amazon Shipping rule in Rate Automation, or leave the app out of your shipping profile, and keep your own shipping rates at checkout.

## checkout
Now, when buyers enter their shipping address at checkout, they'll see live Amazon Shipping rates, calculated from the product's weight and dimensions, the packaging, and the shipping origin and destination.

## single-label
Next, let's print Amazon Shipping labels. Open an order to review the shipping address and the packaging details. Then check the shipping service, and click Generate Label.

## print-label
To print it, open Print Documents and select Label. You can print the tax invoice from the same menu.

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

## pickup-time
Amazon picks up your parcels in the slot you chose, and the batch shows the pickup time for each label.

## fulfil
Once your parcels are ready, click Mark as Fulfilled. The app fulfils the orders in Shopify and adds the tracking details,

## tracking-email
and Shopify emails each customer their tracking number.

## tracking-dashboard
You can follow every Amazon Shipping parcel, all the way to Delivered, in the app's Tracking tab.

## recap
That's how you can automate your Amazon Shipping on Shopify with the PH MultiCarrier Shipping Label app.

## app-card
Start your free trial today and simplify your shipping and fulfilment process.

## support-card
If you need help setting up the app or would like a personalised onboarding session, just reach out to our support team at www.pluginhive.com/support. We'll be happy to assist you.
