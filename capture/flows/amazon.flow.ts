// Amazon Shipping — full video captures for carriers/amazon/shots.yaml (script v1).
//   QA store:   CAPTURE_ALLOW_QA=1 VIDEO_CARRIER=amazon npx playwright test amazon.flow
//   production: VIDEO_CARRIER=amazon npx playwright test amazon.flow
// Rules (docs/REVIEW_LESSONS.md): demo orders only; nothing is SAVED on the store (Connect, Update Rule and the
// packing method are hovered + boxed, not clicked); every block the voice names gets a box; demo values are
// painted over personal details by shots.yaml patches (boxes demo.*).
// Not captured here: 06_amazon_signin.mov (Amazon-hosted sign-in, record by hand) and 17_checkout_rates.mp4
// (storefront checkout, store password + rates: TODO).
import type { FrameLocator, Locator, Page } from '@playwright/test';
import OrderGridPage from '@pages/orders/orderGridPage';
import OrderSummaryPage from '@pages/orders/orderSummaryPage';
import LabelBatchPage from '@pages/labelBatch/labelBatchPage';
import TrackingPage from '@pages/orders/trackingPage';
import ShopifyCheckoutPage from '@pages/shopifyUI/shopifyCheckoutPage';
import PackagingSettingsPage from '@pages/orders/shipping/packaging';
import { test, app, type Capture } from './fixtures';
import { qaBoxes, startClip, tidy } from './common/labels-tour';
import type { Rect } from './lib';

const APP_STORE_URL = 'https://apps.shopify.com/multi-carrier-shipping-label'; // production listing (KB link)

const wait = (page: Page, ms: number) => page.waitForTimeout(ms);
const opt = async <T>(label: string, fn: () => Promise<T>): Promise<T | undefined> => {
  try { return await fn(); } catch (e) { console.log(`⚠️  ${label}: ${(e as Error).message.split('\n')[0]}`); return undefined; }
};

/** First visible element with this exact accessible name (button/link/text), or undefined. */
async function named(frame: FrameLocator, name: string): Promise<Locator | undefined> {
  for (const loc of [frame.getByRole('button', { name, exact: true }), frame.getByRole('link', { name, exact: true }), frame.getByText(name, { exact: true })]) {
    const n = await loc.count();
    for (let i = 0; i < n; i++) if (await loc.nth(i).isVisible().catch(() => false)) return loc.nth(i);
  }
  return undefined;
}

/** Open the app menu and expand the given sections until `target` is visible; returns the target. */
async function menuTo(cap: Capture, sections: string[], target: string): Promise<Locator> {
  const frame = app(cap.page);
  // The hamburger gets its "Menu" name only after the app hydrates; fall back to the banner's first button.
  const menu = frame.getByRole('button', { name: 'Menu' }).or(frame.getByRole('banner').getByRole('button').first()).first();
  await menu.waitFor({ timeout: 20_000 });
  await wait(cap.page, 1500);
  await menu.click();
  await frame.getByRole('textbox', { name: 'Search...' }).waitFor({ timeout: 10_000 }).catch(() => {});
  await wait(cap.page, 1200);
  // The menu opens with every section collapsed, but Playwright still reports collapsed items as visible:
  // always expand the sections in order (Settings, then e.g. Shipping), then take the target.
  for (const s of sections) {
    const sec = frame.getByRole('button', { name: s, exact: true }).first();
    await sec.click({ timeout: 5_000 });
    await wait(cap.page, 900);
  }
  // Prefix match: some items carry a count badge in their name ("All Products 15").
  const esc = target.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const t = frame.getByRole('button', { name: new RegExp(`^${esc}(\\s+\\d+)?$`) }).first();
  await t.scrollIntoViewIfNeeded({ timeout: 5_000 }).catch(() => {});
  const box = await t.boundingBox();
  if (!box || box.height < 8) throw new Error(`menu item "${target}" not shown after ${sections.join(' > ')}`);
  await t.hover({ timeout: 3_000 }).catch(() => console.log(`ℹ️  could not hover "${target}"; box only`));
  await wait(cap.page, 600);
  return t;
}

/** Navigate to a settings screen through the menu (the test repo's search-in-menu helper). */
async function openScreen(cap: Capture, name: string) {
  await cap.openApp();
  await new PackagingSettingsPage(cap.page).searchInMenuAndClickOnIt(name);
  await wait(cap.page, 2000);
}

async function shotWithQa(cap: Capture, file: string, targets: Record<string, Locator | Rect | undefined>) {
  await tidy(cap.page);
  await cap.shot(file, { ...(await qaBoxes(cap.page)), ...targets });
}

// ── 01 Install (public App Store listing of the production app; Install is hovered, never clicked) ──
test('01 app installation', async ({ cap }) => {
  await cap.page.goto(APP_STORE_URL, { waitUntil: 'domcontentloaded' });
  await wait(cap.page, 2500);
  const clip = await cap.clip('01_app_installation.mp4');
  await cap.page.mouse.move(900, 600);
  await wait(cap.page, 1500);
  const install = cap.page.getByRole('link', { name: /install/i }).or(cap.page.getByRole('button', { name: /install/i })).first();
  await clip.box('store.install', install);
  clip.mark('Install');
  await install.hover({ timeout: 3_000 }).catch(() => {});
  await wait(cap.page, 2500);
  await clip.stop();
});

// ── Chapter 1-3 setup screens (independent tests: one failing does not stop the rest) ──
test('02 address menu', async ({ cap }) => {
  await cap.openApp();
  const t = await menuTo(cap, ['Settings'], 'Address');
  await shotWithQa(cap, '02_address_menu.png', { 'menu.address': t, 'menu.store_address?': await named(app(cap.page), 'uk warehouse') });
});

test('03 address form', async ({ cap }) => {
  await openScreen(cap, 'uk warehouse');
  const f = app(cap.page);
  await shotWithQa(cap, '03_address_form.png', {
    'form.address': f.getByRole('heading', { name: 'From Address' }).locator('xpath=ancestor::*[.//input][1]'),
    'form.company': f.getByRole('textbox', { name: 'The XYZ' }),
    // demo values are painted over these (shots.yaml patches): real staff details on the QA store
    'demo.person?': f.getByRole('textbox', { name: 'Mr.Shipper' }),
    'demo.company?': f.getByRole('textbox', { name: 'The XYZ' }),
    'demo.phone?': f.getByRole('textbox', { name: '123456789' }),
    'demo.email?': f.getByRole('textbox', { name: 'test@xyz.com' }),
  });
});

test('04 carriers menu', async ({ cap }) => {
  await cap.openApp();
  const t = await menuTo(cap, ['Settings'], 'Carriers');
  await shotWithQa(cap, '04_menu_carriers.png', { 'menu.carriers': t });
});

test('05 amazon add account', async ({ cap }) => {
  await cap.openApp();
  const frame = app(cap.page);
  const carriers = await menuTo(cap, ['Settings'], 'Carriers');
  const clip = await startClip(cap, '05_amazon_add_account.mp4');
  await clip.box('menu.carriers', carriers);
  // The (+) next to Carriers opens the carrier list (KB: "Carrier (+) icon").
  clip.mark('click +');
  await opt('carriers +', () => carriers.getByRole('button').first().click());
  await wait(cap.page, 2500);
  const amazon = await named(frame, 'Amazon Shipping');
  if (amazon) { await clip.box('carrier.amazon', amazon); clip.mark('select Amazon Shipping'); await amazon.click(); await wait(cap.page, 2500); }
  const add = await named(frame, 'Add Account') ?? await named(frame, 'ADD ACCOUNT');
  if (add) { await clip.box('carrier.add_account', add); clip.mark('Add Account'); await add.click(); await wait(cap.page, 2500); }
  const country = frame.getByText(/Country Of Origin/i).first();
  if (await country.isVisible().catch(() => false)) {
    const field = country.locator('xpath=following::select[1]');
    await clip.box('carrier.country', country.locator('xpath=ancestor::*[.//select or .//*[contains(@class,"Select")]][1]'));
    clip.mark('Country of Origin');
    // Choose the store's market on screen (UK); nothing is saved because Connect is never clicked.
    const picked = await field.selectOption({ label: 'United Kingdom (UK)' }, { timeout: 3_000 }).then(() => true, () => false);
    if (!picked) {
      const ctl = country.locator('xpath=following::*[contains(@class,"Select-control")][1]');
      if (await ctl.isVisible().catch(() => false)) { await ctl.click(); await cap.page.keyboard.type('United Kingdom', { delay: 60 }); await cap.page.keyboard.press('Enter'); }
      else console.log('⚠️  Country Of Origin: could not pick United Kingdom');
    }
    await wait(cap.page, 1500);
  }
  const connect = (await named(frame, 'Connect')) ?? (await named(frame, 'CONNECT'));
  if (connect) { await clip.box('carrier.connect', connect); clip.mark('Connect (hover only)'); await connect.hover({ timeout: 3_000 }).catch(() => {}); }
  await wait(cap.page, 2500);
  await clip.stop();
});

test('07 amazon connected', async ({ cap }) => {
  await openScreen(cap, 'Amazon Shipping 1');
  const f = app(cap.page);
  await shotWithQa(cap, '07_amazon_connected.png', {
    'carrier.connected': f.getByRole('heading', { name: 'Connected To Your Amazon Shipping Account' }),
    'carrier.account_number': f.getByText('Account number', { exact: true }).locator('xpath=..'),
    'carrier.account_number_value?': f.getByText('Account number', { exact: true }).locator('xpath=following::input[1]'),
    'qa.test_mode?': f.getByText('Connected in test mode'),
  });
});

test('08-11 packaging', async ({ cap }) => {
  await cap.openApp();
  const t = await menuTo(cap, ['Settings', 'Shipping'], 'Packaging');
  await shotWithQa(cap, '08_menu_packaging.png', { 'menu.packaging': t });
  await openScreen(cap, 'Packaging');
  const f = app(cap.page);
  const method = f.locator('.Select-control').first();
  await shotWithQa(cap, '09_packaging_weight.png', { 'pack.weight_based': method });
  const pkg = new PackagingSettingsPage(cap.page);
  // Shown, not saved: the store keeps its packing method.
  await opt('box packing', () => pkg.selectPacking('Box Packing'));
  await wait(cap.page, 1500);
  await shotWithQa(cap, '10_packaging_box.png', { 'pack.box_based': method });
  await opt('open packing options', () => pkg.packingDropdown.click());
  await wait(cap.page, 1000);
  await shotWithQa(cap, '11_packaging_other.png', { 'pack.options': pkg.dropdownMenu, 'pack.method?': method });
  await cap.page.keyboard.press('Escape');
});

test('12-13 products', async ({ cap }) => {
  await cap.openApp();
  const t = await menuTo(cap, ['Products'], 'All Products');
  await shotWithQa(cap, '12_menu_products.png', { 'menu.products': t });
  await t.click({ timeout: 5_000 });                       // All Products, from the menu just shown
  const f = app(cap.page);
  await f.getByRole('heading', { name: 'All Products' }).waitFor({ timeout: 20_000 });
  await wait(cap.page, 2500);
  // The list shows every product's Dimensions and Weight columns: highlight the BLAZER row's values.
  const row = f.getByRole('row', { name: /^BLAZER/ }).first();
  await shotWithQa(cap, '13_product_dimensions.png', {
    'product.row': row,
    'product.dimensions?': row.getByRole('cell', { name: /x.*\((in|cm)\)/ }).first(),
    'product.weight?': row.getByRole('cell', { name: /\((lbs|kgs)\)/ }).first(),
    'product.header_dimensions?': f.getByRole('columnheader', { name: 'Dimensions' }).or(f.getByText('Dimensions', { exact: true })).first(),
    'product.header_weight?': f.getByRole('columnheader', { name: 'Weight' }).or(f.getByText('Weight', { exact: true })).first(),
  });
});

test('14 default dimensions', async ({ cap }) => {
  // KB "Default Package Details". In the menu, General Settings is a group (Advanced, Tax IDs, ...):
  // expand it and try its items until the default weight/dimension fields show.
  const f = app(cap.page);
  for (const item of ['Advanced', 'General Settings']) {
    await cap.openApp();
    const t = await opt(`menu ${item}`, () => menuTo(cap, ['Settings', 'General Settings'], item));
    if (!t) continue;
    await t.click({ timeout: 5_000 }).catch(() => {});
    await wait(cap.page, 3000);
    const label = f.getByText(/Default (Weight|Dimension)/i).first();
    if (!(await label.isVisible().catch(() => false))) { console.log(`no default dimensions on "${item}"`); continue; }
    console.log(`default dimensions found on "${item}"`);
    await label.scrollIntoViewIfNeeded();
    await wait(cap.page, 800);
    await shotWithQa(cap, '14_default_dimensions.png', {
      'settings.default_weight?': f.getByText(/Default Weight/i).first().locator('xpath=ancestor::*[.//input][1]'),
      'settings.default_dimensions?': f.getByText(/Default Dimension/i).first().locator('xpath=ancestor::*[.//input][1]'),
      'settings.default_package?': label.locator('xpath=ancestor::*[.//input][2]'),
    });
    return;
  }
  throw new Error('default weight/dimensions not found under Settings > General Settings');
});

test('15-16 rate automation', async ({ cap }) => {
  await cap.openApp();
  const t = await menuTo(cap, ['Settings', 'Shipping Rates'], 'Rate Automation');
  await shotWithQa(cap, '15_menu_rate_automation.png', { 'menu.rate_automation': t });
  await openScreen(cap, 'Rate Automation');
  const f = app(cap.page);
  const clip = await startClip(cap, '16_rate_rule.mp4');
  const edit = f.getByRole('button', { name: 'Edit' }).first();
  await clip.box('rule.edit', edit);
  clip.mark('click Edit');
  await edit.click();
  await wait(cap.page, 3000);
  const action = f.getByText(/Action Details/i).first();
  if (await action.isVisible().catch(() => false)) { await action.scrollIntoViewIfNeeded(); await clip.box('rule.services', action.locator('xpath=ancestor::*[.//*[contains(@class,"Select")]][1]')); clip.mark('Action Details'); await action.hover({ timeout: 3_000 }).catch(() => {}); await wait(cap.page, 2500); }
  const criteria = f.getByText(/Automation Criteria/i).first();
  if (await criteria.isVisible().catch(() => false)) { await criteria.scrollIntoViewIfNeeded(); await clip.box('rule.conditions', criteria.locator('xpath=ancestor::*[.//*[contains(@class,"Select")]][1]')); clip.mark('conditions'); await criteria.hover({ timeout: 3_000 }).catch(() => {}); await wait(cap.page, 2000); }
  const update = f.getByRole('button', { name: /update rule/i }).first();
  if (await update.isVisible().catch(() => false)) { await update.scrollIntoViewIfNeeded(); await clip.box('rule.update', update); clip.mark('Update Rule (hover only)'); await update.hover({ timeout: 3_000 }).catch(() => {}); }
  await wait(cap.page, 2500);
  await clip.stop();
});

// ── 17 Checkout rates (storefront). Opt-in: types the storefront password from the env file, so the user
//    runs it:  CAPTURE_STOREFRONT=1 CAPTURE_ALLOW_QA=1 VIDEO_CARRIER=amazon npx playwright test amazon.flow -g "17 checkout"
test('17 checkout rates', async ({ cap }) => {
  test.skip(process.env.CAPTURE_STOREFRONT !== '1', 'storefront checkout is opt-in (CAPTURE_STOREFRONT=1)');
  const checkout = new ShopifyCheckoutPage(cap.page);
  // Storefront URL: STOREURL from the env file, else the store's own myshopify domain (the checkout page object
  // reads STOREURL too, so set it for both).
  const storeUrl = (process.env.STOREURL || `https://${cap.env.store}.myshopify.com/`).replace(/\/?$/, '/');
  process.env.STOREURL = storeUrl;
  await cap.page.goto(storeUrl, { waitUntil: 'domcontentloaded' });
  await checkout.handleShopifyPasswordIfPresent();
  await checkout.openCheckoutFromFeaturedProduct('BLAZER');
  await wait(cap.page, 3000);
  const clip = await cap.clip('17_checkout_rates.mp4');
  clip.mark('enter shipping address');
  await checkout.fillGuestCheckoutAddress({
    email: 'buyer@example.com', countryCode: 'GB', firstName: 'Emma', lastName: 'Clarke', company: '',
    address1: '10 Downing Street', city: 'London', state: '', postalCode: 'SW1A 2AA', phone: '+44 20 7946 0958',
  });
  const rates = cap.page.getByText(/Amazon Shipping/i).first();
  await rates.waitFor({ timeout: 30_000 }).catch(() => console.log('⚠️  no Amazon Shipping rate shown at checkout'));
  await clip.box('checkout.rates', cap.page.getByRole('heading', { name: /Shipping method/i }).locator('xpath=ancestor::section[1]'));
  clip.mark('live Amazon Shipping rates');
  await rates.hover({ timeout: 3_000 }).catch(() => {});
  await wait(cap.page, 4000);
  await clip.stop();
});

// ── Chapter 4-5: labels on demo orders (serial: later steps need the earlier orders) ──
test.describe('labels', () => {
  test.describe.configure({ mode: 'serial' });
  test.setTimeout(8 * 60_000);
  let single = '', edit = '', fulfilOne = '';
  let bulk: string[] = [];

  test('demo orders', async ({ uploader }) => {
    // Dev stores allow only a few API orders a minute: retry after the limit resets.
    const order = async () => {
      for (let i = 0; i < 4; i++) {
        const id = (await uploader.uploadOrder()) as string | null;
        if (id) return id;
        console.log('⏳ order API rate limit: waiting 65 s');
        await new Promise(r => setTimeout(r, 65_000));
      }
      throw new Error('could not create a demo order (rate limit)');
    };
    single = await order(); edit = await order(); fulfilOne = await order();
    bulk = [await order(), await order()];
    console.log(`demo orders: single ${single}, edit ${edit}, label+fulfil ${fulfilOne}, bulk ${bulk.join(', ')}`);
  });

  /** Open the order and give the package real dimensions first (this QA store's demo product has none). */
  async function openOrderReady(cap: Capture, id: string) {
    const grid = new OrderGridPage(cap.page);
    await grid.navigateToAppAndFilterOrder(id);
    await grid.clickOrderId(id);
    const summary = new OrderSummaryPage(cap.page);
    await opt('dimensions', () => summary.setPackageDimensions('30', '20', '10'));
    await wait(cap.page, 2500);
    return summary;
  }

  test('18-19 single label + print', async ({ cap }) => {
    const summary = await openOrderReady(cap, single);
    const f = app(cap.page);
    const clip = await startClip(cap, '18_single_label.mp4');
    await clip.box('order.recipient', f.getByText('Recipient', { exact: true }).first().locator('xpath=ancestor::*[contains(@class,"card") or contains(@class,"Card")][1]'));
    clip.mark('shipping address');
    await wait(cap.page, 1800);
    await clip.box('order.packing', f.getByText('Packing Summary', { exact: true }).first().locator('xpath=ancestor::*[contains(@class,"card") or contains(@class,"Card")][1]'));
    clip.mark('packaging details');
    await wait(cap.page, 1800);
    await clip.box('order.service', f.getByText('Service', { exact: true }).first().locator('xpath=following::*[contains(@class,"Select") or self::select][1]'));
    clip.mark('shipping service');
    await wait(cap.page, 1800);
    const generate = f.getByRole('button', { name: /^(Generate Label|Prepare Shipment)$/ }).first();
    await clip.box('order.generate', generate);
    clip.mark('click Generate Label');
    await summary.clickGenerateLabel();
    await summary.validateLabelSummaryDisplayed();
    clip.mark('label created');
    await wait(cap.page, 2500);
    await clip.stop();

    const clip2 = await startClip(cap, '19_print_documents.mp4');
    const print = f.getByRole('button', { name: 'Print Documents' }).first();
    await clip2.box('print.button', print);
    clip2.mark('open Print Documents');
    await print.click();
    await wait(cap.page, 1500);
    const items = f.locator('li[role="menuitem"]');
    const label = items.filter({ hasText: /^Label$/ }).first();
    const invoice = items.filter({ hasText: /Tax Invoice|Invoice/i }).first();
    if (await label.isVisible().catch(() => false)) { await clip2.box('print.label', label); clip2.mark('select Label (hover only)'); await label.hover({ timeout: 3_000 }).catch(() => {}); await wait(cap.page, 2000); }
    if (await invoice.isVisible().catch(() => false)) { await clip2.box('print.tax_invoice', invoice); clip2.mark('tax invoice'); await invoice.hover({ timeout: 3_000 }).catch(() => {}); await wait(cap.page, 2000); }
    await cap.page.keyboard.press('Escape');
    await clip2.stop();
  });

  test('20 edit before label', async ({ cap }) => {
    await openOrderReady(cap, edit);
    const f = app(cap.page);
    const clip = await startClip(cap, '20_edit_order.mp4');
    const pencils = f.locator('[class*="edit"], button:has(svg)').filter({ hasNot: f.getByText(/./) });
    const recipient = f.getByText('Recipient', { exact: true }).first().locator('xpath=following::*[self::button or contains(@class,"edit")][1]');
    const packing = f.getByText('Packing Summary', { exact: true }).first().locator('xpath=following::*[self::button or contains(@class,"edit")][1]');
    void pencils;
    if (await recipient.isVisible().catch(() => false)) { await clip.box('order.recipient_edit', recipient); clip.mark('Recipient section'); await recipient.hover({ timeout: 3_000 }).catch(() => {}); await wait(cap.page, 2500); }
    if (await packing.isVisible().catch(() => false)) { await packing.scrollIntoViewIfNeeded(); await clip.box('order.packing_edit', packing); clip.mark('packaging details'); await packing.hover({ timeout: 3_000 }).catch(() => {}); await wait(cap.page, 2500); }
    await clip.stop();
  });

  test('21 generate label and fulfil', async ({ cap }) => {
    await openOrderReady(cap, fulfilOne);
    const f = app(cap.page);
    const clip = await startClip(cap, '21_label_and_fulfil.mp4');
    const both = f.getByRole('button', { name: /Generate Label & Fulfil/i }).first();
    await both.scrollIntoViewIfNeeded();
    await clip.box('order.label_fulfil', both);
    clip.mark('click Generate Label & Fulfil');
    await both.click();
    await f.getByText(/FULFILLED/).first().waitFor({ timeout: 120_000 }).catch(() => console.log('⚠️  fulfilled status not seen'));
    clip.mark('label + fulfilled');
    await wait(cap.page, 3000);
    await clip.stop();
  });

  test('22-23 bulk labels, pickup time, fulfil', async ({ cap }) => {
    const grid = new OrderGridPage(cap.page);
    const f = app(cap.page);
    await grid.navigateToAppAndWaitForOrders(bulk);
    const clip = await startClip(cap, '22_bulk_labels.mp4');
    clip.mark('select orders');
    await grid.selectOrdersByIds(bulk);
    const generate = f.getByRole('button', { name: 'Generate labels' });
    await generate.waitFor({ state: 'visible', timeout: 30_000 });
    await clip.box('bulk.generate', generate);
    clip.mark('click Generate labels');
    await generate.click();
    await grid.waitUntilStatusChangesInLabelBatch('1', 'Label Status', 'Processing', 'SUCCESS', 120_000, 'FAILURE');
    await grid.waitUntilStatusChangesInLabelBatch('2', 'Label Status', 'Processing', 'SUCCESS', 120_000, 'FAILURE').catch(() => {});
    clip.mark('labels created');
    await clip.box('batch.print', f.getByRole('button', { name: 'Print Documents' }).first());
    await wait(cap.page, 2000);
    const pickup = f.getByText('Pickup Time', { exact: true }).first();
    await clip.box('batch.pickup_time', pickup.locator('xpath=ancestor::table[1]'));
    clip.mark('pickup time');
    await pickup.hover({ timeout: 3_000 }).catch(() => {});
    await wait(cap.page, 3000);
    await clip.stop();

    const clip2 = await startClip(cap, '23_fulfil.mp4');
    const fulfil = f.getByRole('button', { name: /Mark as Fulfilled/i }).first();
    await fulfil.waitFor({ state: 'visible', timeout: 30_000 });
    await wait(cap.page, 1200);
    await clip2.box('batch.fulfil', fulfil);
    clip2.mark('click Mark as Fulfilled');
    await new LabelBatchPage(cap.page).clickMarkAsFulfilledButton();
    await wait(cap.page, 8000);
    clip2.mark('fulfilled');
    await clip2.stop();
  });

  test('24 tracking email (Shopify order)', async ({ cap }) => {
    // The Shopify order shows the fulfilment with its tracking number and the shipping-confirmation email
    // in the timeline (what "Shopify emails each customer their tracking number" refers to).
    // Open the Shopify order through the admin's order search (the test repo helper clicks an old nav link).
    const name = bulk[0] || process.env.TRACKING_ORDER || '#3938'; // a fulfilled demo order when run on its own
    await cap.page.goto(`https://admin.shopify.com/store/${cap.env.store}/orders?query=${encodeURIComponent(name)}`, { waitUntil: 'domcontentloaded' });
    await wait(cap.page, 5000);
    await cap.page.getByRole('link', { name, exact: true }).first().click({ timeout: 20_000 })
      .catch(() => cap.page.getByText(name, { exact: true }).first().click({ timeout: 10_000 }));
    await wait(cap.page, 5000);
    await tidy(cap.page);
    await cap.shot('24b_order_timeline.png', {
      ...(await qaBoxes(cap.page)),
      'mail.sent?': cap.page.getByText(/shipping confirmation email/i).first(),
    });
    // The email itself, as the customer gets it (what PostNord's accepted video shows).
    await cap.page.getByRole('button', { name: 'View email' }).first().click({ timeout: 15_000 });
    await wait(cap.page, 4000);
    const dialog = cap.page.getByRole('dialog').first();
    const inMail = (loc: string | RegExp) => dialog.getByText(loc).or(dialog.frameLocator('iframe').first().getByText(loc)).first();
    await cap.shot('24_tracking_email.png', {
      'mail.dialog?': dialog,
      'mail.heading?': inMail(/on the way|shipped/i),
      'mail.tracking_number?': inMail(/tracking number|UK\d{6,}/i),
      'mail.track_button?': inMail(/Track your order|View your order/i),
    });
  });
});

test('25 tracking dashboard (Delivered)', async ({ cap }) => {
  // Real Delivered shipments (REVIEW_LESSONS #19) through the app menu's Tracking > Delivered view.
  await cap.openApp();
  const f = app(cap.page);
  const delivered = await opt('menu Delivered', () => menuTo(cap, ['Tracking'], 'Delivered'));
  if (delivered) await delivered.click({ timeout: 5_000 }).catch(() => {});
  else await new TrackingPage(cap.page).navigateToTrackingPage();
  await wait(cap.page, 3000);
  // The view covers the last month by default; this store's delivered parcels are older: widen the range
  // (a page filter, nothing saved).
  const start = f.getByRole('textbox', { name: 'Start Date' });
  if (await start.isVisible().catch(() => false)) {
    await start.click();
    await start.press('Meta+A');
    await start.pressSequentially('2026-01-01', { delay: 80 });   // key by key: the range picker parses typed input
    await wait(cap.page, 800);
    const end = f.getByRole('textbox', { name: 'End Date' });
    await end.click();
    await end.press('Meta+A');
    await end.pressSequentially(new Date().toISOString().slice(0, 10), { delay: 80 });
    await end.press('Enter').catch(() => {});
    await wait(cap.page, 1000);
    await f.getByRole('heading', { name: 'Delivered' }).click({ timeout: 3_000 }).catch(() => {}); // close picker
    await wait(cap.page, 4000);
  }
  if (await f.getByText(/No orders found/).isVisible().catch(() => false)) {
    // No recent Delivered parcels on this store: show all tracked parcels instead, and say so (lesson #19 open).
    console.log('⚠️  no Delivered orders in range: tracking shows All Orders');
    await new TrackingPage(cap.page).navigateToTrackingPage();
    await wait(cap.page, 3000);
  }
  await shotWithQa(cap, '25_tracking_dashboard.png', {
    'tracking.header?': f.locator('.sticky-header-tracking-table').first(),
    'tracking.delivered?': f.getByText('Delivered', { exact: true }).last(),
  });
});
