// Amazon Shipping — full video captures for carriers/amazon/shots.yaml (script v2; v4 steps: 07a, 13a, 15a, 16a, 17a).
//   QA store:   CAPTURE_ALLOW_QA=1 VIDEO_CARRIER=amazon npx playwright test amazon.flow
//   production: VIDEO_CARRIER=amazon npx playwright test amazon.flow
// Rules (docs/REVIEW_LESSONS.md): demo orders only; nothing is SAVED on the store (Connect, Update Rule and the
// packing method are hovered + boxed, not clicked); every block the voice names gets a box; demo values are
// painted over personal details by shots.yaml patches (boxes demo.*).
// Not captured: the Amazon-hosted sign-in (a statement card; recording it would register a second account on the store).
// 17_checkout_rates.mp4: storefront checkout, opt-in, run by the user (store password).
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


/** Debug aid: the frame's (or page's) accessibility tree next to the review stills. */
async function dumpAria(cap: Capture, name: string, root?: Locator) {
  const fs = await import('fs'); const path = await import('path');
  const dir = path.join(cap.env.outDir, '..', 'review', 'v4'); fs.mkdirSync(dir, { recursive: true });
  const yaml = await (root ?? cap.page.locator('body')).ariaSnapshot({ timeout: 10_000 }).catch((e) => String(e));
  fs.writeFileSync(path.join(dir, `${name}.aria.yaml`), yaml);
}

/** Shopify admin shows the signed-in staff name/email and the organization: box them for demo patches. */
async function shopifyAccountBoxes(page: Page): Promise<Record<string, Locator>> {
  const out: Record<string, Locator> = {};
  const email = page.getByText(/@[\w.-]+\.(com|io|net|org)/).first();
  if (await email.isVisible().catch(() => false)) out['demo.account?'] = email.locator('xpath=ancestor::*[2]');
  const org = page.getByText(/\d[\d,]* stores$/).first();
  if (await org.isVisible().catch(() => false)) out['demo.org?'] = org.locator('xpath=..');
  return out;
}
const admin = (cap: Capture, p: string) => `https://admin.shopify.com/store/${cap.env.store}/${p}`;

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
    // Choose the store's market on screen (UK); nothing is saved because Connect is never clicked.
    const picked = await field.selectOption({ label: 'United Kingdom (UK)' }, { timeout: 3_000 }).then(() => true, () => false);
    if (!picked) {
      const ctl = country.locator('xpath=following::*[contains(@class,"Select-control")][1]');
      if (await ctl.isVisible().catch(() => false)) { await ctl.click(); await cap.page.keyboard.type('United Kingdom', { delay: 60 }); await cap.page.keyboard.press('Enter'); }
      else console.log('⚠️  Country Of Origin: could not pick United Kingdom');
    }
    await wait(cap.page, 1500);
    clip.mark('Country of Origin (UK shown)');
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


// The order header's "<date> from <store name>" line: re-boxed after every scroll so shots.yaml can cover it (A#16).
async function storeLine(clip: any, f: any) {
  await clip.box('demo.order_store', f.getByText(/ from mcsl[-_]/).first());
}

// Update Rule is disabled until something changes: type and delete a space in the rule name (never saved).
async function enableUpdate(cap: any, f: any) {
  const name = f.getByText(/^Rule Name\*?$/).first().locator('xpath=following::input[1]');
  if (await name.isVisible().catch(() => false)) { await name.click({ timeout: 3_000 }).catch(() => {}); await cap.page.keyboard.press('End'); await cap.page.keyboard.type(' '); await wait(cap.page, 400); }
}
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
  await enableUpdate(cap, f);
  if (await update.isVisible().catch(() => false)) { await update.scrollIntoViewIfNeeded(); await clip.box('rule.update', update); clip.mark('Update Rule (hover only)'); await update.hover({ timeout: 3_000 }).catch(() => {}); }
  await wait(cap.page, 2500);
  await clip.stop();
});


// ── v4 (Amazon review 2026-12-02): pickup slot, weight in Shopify, two rule sets, shipping profile, labels-only ──
test('07a pickup slot', async ({ cap }) => {
  await openScreen(cap, 'Amazon Shipping 1');
  const f = app(cap.page);
  const head = f.getByRole('heading', { name: 'Other Details' }).first();
  await head.scrollIntoViewIfNeeded();
  const pickup = head.locator('xpath=following::*[contains(translate(normalize-space(text()),"PICKU","picku"),"pickup")][1]');
  const open = () => pickup.isVisible().catch(() => false);
  const tries: [string, () => Promise<unknown>][] = [
    ['heading', () => head.click()],
    ['chevron', () => head.locator('svg, i, span').last().click()],
    ['parent', () => head.locator('xpath=..').click()],
    ['card', () => head.locator('xpath=ancestor::*[contains(@class,"card") or contains(@class,"Card")][1]').click({ position: { x: 40, y: 30 } })],
    ['enter', async () => { await head.focus(); await cap.page.keyboard.press('Enter'); }],
  ];
  for (const [how, fn] of tries) {
    if (await open()) break;
    await opt(`expand Other Details (${how})`, fn);
    await wait(cap.page, 2500);
    if (await open()) console.log(`Other Details opened by: ${how}`);
  }
  await dumpAria(cap, '07a_other_details', f.locator('body'));
  if (!(await open())) throw new Error('Other Details did not open; no pickup option visible');
  await pickup.scrollIntoViewIfNeeded();
  await wait(cap.page, 800);
  await shotWithQa(cap, '07a_pickup_slot.png', {
    'carrier.other_details': head,
    'carrier.pickup_slot': pickup.locator('xpath=ancestor::*[.//select or .//input or .//*[contains(@class,"Select")]][1]'),
    'carrier.pickup_label?': pickup,
  });
});

test('13a shopify product weight', async ({ cap }) => {
  const page = cap.page;
  await page.goto(admin(cap, 'products?query=BLAZER'), { waitUntil: 'domcontentloaded' });
  const link = page.getByRole('link', { name: /^BLAZER/i }).first();
  await link.waitFor({ timeout: 30_000 });
  await link.click();
  await page.getByRole('heading', { name: /^BLAZER/i }).first().waitFor({ timeout: 30_000 }).catch(() => {});
  await wait(page, 3000);
  const weight = page.getByRole('textbox', { name: /weight/i }).or(page.getByRole('spinbutton', { name: /weight/i })).first();
  await weight.waitFor({ timeout: 15_000 });
  await weight.evaluate((el) => el.scrollIntoView({ block: 'center' }));
  await wait(page, 1500);
  await dumpAria(cap, '13a_shopify_product');
  const card = page.locator('div', { has: page.getByText('Packed product size', { exact: true }) }).filter({ has: page.getByText('Physical product', { exact: true }) }).last();
  await shotWithQa(cap, '13a_shopify_product_weight.png', { ...(await shopifyAccountBoxes(cap.page)),
    'shopify.weight': weight.locator('xpath=ancestor::*[.//*[normalize-space(text())="Weight"]][1]'),
    'shopify.shipping?': card,
  });
});

test('15a two rule sets', async ({ cap }) => {
  await cap.openApp();
  const f = app(cap.page);
  const rate = await menuTo(cap, ['Settings', 'Automation', 'Shipping Rates'], 'Rate Automation');
  const setup = f.getByRole('button', { name: 'Setup', exact: true }).first();
  await setup.scrollIntoViewIfNeeded().catch(() => {});
  await shotWithQa(cap, '15a_menu_rule_sets.png', {
    'menu.setup': setup,
    'menu.automation?': f.getByRole('button', { name: 'Automation', exact: true }).first(),
    'menu.rate_automation': rate,
    'menu.shipping_rates?': f.getByRole('button', { name: 'Shipping Rates', exact: true }).first(),
  });
  await cap.openApp();
  await (await menuTo(cap, ['Settings', 'Automation'], 'Setup')).click({ timeout: 5_000 });
  await wait(cap.page, 4000);
  await dumpAria(cap, '15b_automation_setup', f.locator('body'));
  const rule = f.getByText(/Amazon Shipping/i).first();
  await shotWithQa(cap, '15b_automation_setup.png', {
    'rule.label_rule?': rule.locator('xpath=ancestor::tr[1] | ancestor::*[contains(@class,"card") or contains(@class,"Card")][1]').first(),
    'rule.label_name?': rule,
  });
});

test('15c label rule', async ({ cap }) => {
  // Automation > Setup: the label rule, edited the same way as the rate rule (Update is hovered, never clicked).
  // Starts in the app menu: Settings > Automation > Setup is boxed while the voice names it (Amazon review #1).
  await cap.openApp();
  const f = app(cap.page);
  const clip = await startClip(cap, '15c_label_rule.mp4');
  const setupItem = await menuTo(cap, ['Settings', 'Automation'], 'Setup');
  await clip.box('menu.automation', f.getByRole('button', { name: 'Automation', exact: true }).first());
  await clip.box('menu.setup', setupItem);
  clip.mark('Automation, under Setup');
  await wait(cap.page, 3000);
  clip.mark('click Setup');
  await setupItem.click({ timeout: 5_000 });
  await f.getByRole('heading', { name: /Automation Rules/i }).first().waitFor({ timeout: 20_000 }).catch(() => {});
  await wait(cap.page, 2500);
  const row = f.getByRole('row', { name: /Amazon Shipping/ }).first();
  await clip.box('label.rule', row);
  clip.mark('Amazon Shipping rule');
  await wait(cap.page, 1500);
  const edit = f.getByRole('button', { name: /^Edit$/i }).first();
  await clip.box('label.edit', edit);
  clip.mark('click Edit');
  await edit.click();
  await wait(cap.page, 3500);
  await dumpAria(cap, '15c_label_rule_edit', f.locator('body'));
  const action = f.getByText(/Action Details/i).first();
  if (await action.isVisible().catch(() => false)) { await action.scrollIntoViewIfNeeded(); await wait(cap.page, 600); await clip.box('label.services', action.locator('xpath=ancestor::*[.//*[contains(@class,"Select")]][1]')); clip.mark('Action Details'); await action.hover({ timeout: 3_000 }).catch(() => {}); await wait(cap.page, 2500); }
  const criteria = f.getByText(/Automation Criteria|Condition/i).first();
  if (await criteria.isVisible().catch(() => false)) { await criteria.scrollIntoViewIfNeeded(); await wait(cap.page, 600); await clip.box('label.conditions', criteria.locator('xpath=ancestor::*[.//*[contains(@class,"Select")]][1]')); clip.mark('conditions'); await criteria.hover({ timeout: 3_000 }).catch(() => {}); await wait(cap.page, 2000); }
  const update = f.getByRole('button', { name: /update rule|update|save/i }).first();
  await enableUpdate(cap, f);
  if (await update.isVisible().catch(() => false)) { await update.scrollIntoViewIfNeeded(); await wait(cap.page, 600); await clip.box('label.update', update); clip.mark(`${(await update.textContent())?.trim()} (hover only)`); await update.hover({ timeout: 3_000 }).catch(() => {}); }
  await wait(cap.page, 2500);
  await clip.stop();
});

test('16a rate rule active switch', async ({ cap }) => {
  await openScreen(cap, 'Rate Automation');
  const f = app(cap.page);
  await wait(cap.page, 1500);
  await dumpAria(cap, '16a_rate_automation', f.locator('body'));
  const row = f.getByRole('row', { name: /Amazon Shipping/ }).first();
  // The ACTIVE column is only a ✓; the rule is turned off with its "Activate" checkbox in the edit form (never saved).
  await row.getByRole('button', { name: /^Edit$/i }).first().click({ timeout: 5_000 }).catch(async () => { await f.getByRole('button', { name: /^Edit$/i }).first().click(); });
  const activate = f.getByText(/^Activate\*?$/).first();
  await activate.waitFor({ timeout: 20_000 });
  await wait(cap.page, 1500);
  const box = activate.locator('xpath=ancestor::*[.//input[@type="checkbox"]][1]');
  await shotWithQa(cap, '16a_rate_rule_active.png', {
    'rule.active': box,
    'rule.active_check?': f.getByRole('checkbox', { name: /skip this rule/i }).first(),
    'rule.form?': f.getByText(/^Rule Name\*?$/).first().locator('xpath=ancestor::*[.//*[contains(text(),"Activate")]][1]'),
  });
});

test('17a shopify shipping profile', async ({ cap }) => {
  const page = cap.page;
  await page.goto(admin(cap, 'settings/shipping'), { waitUntil: 'domcontentloaded' });
  await wait(page, 5000);
  await dumpAria(cap, '17a_shopify_shipping');
  const general = page.getByRole('link', { name: /General shipping rates|General profile|Shipping to/i }).or(page.getByText(/General shipping rates/i)).first();
  await shotWithQa(cap, '17a_shopify_shipping.png', { ...(await shopifyAccountBoxes(cap.page)), 'shopify.general_profile?': general.locator('xpath=ancestor::*[self::a or self::div][1]') });
  await general.click({ timeout: 10_000 });
  await wait(page, 5000);
  await dumpAria(cap, '17b_shopify_profile');
  // Each zone has its own Add rate; take the first one, show the options, never save.
  const add = page.getByRole('button', { name: /^(Add rate|Add shipping option)$/i }).first();
  await add.waitFor({ timeout: 15_000 });
  await add.evaluate((el) => el.scrollIntoView({ block: 'center' }));
  await wait(page, 1000);
  const zone = add.locator('xpath=ancestor::*[.//h2][1]');
  await shotWithQa(cap, '17b_shopify_zone.png', { ...(await shopifyAccountBoxes(cap.page)),
    'shopify.add_rate': add,
    'shopify.zone?': zone,
    'shopify.app_rate?': page.getByText(/\(via app\)/).first(),
    'shopify.app_rate_name?': page.getByText(/Multi ?Carrier Shipping Label \(via app\)/).first(),
  });
  await add.click();
  await wait(page, 2500);
  await dumpAria(cap, '17c_after_add');
  const dialog = page.getByRole('dialog').last();
  // Shopify 2026: "Add shipping option" dialog; Rate type -> "Carrier or app calculated" shows the app list.
  const rateType = dialog.getByRole('combobox', { name: 'Rate type' });
  await rateType.selectOption({ label: 'Carrier or app calculated' });
  await wait(page, 2500);
  await dumpAria(cap, '17c_shopify_add_rate', dialog);
  // "Carrier or app" loads after the rate type is chosen: wait for it, pick the app (shown, never saved).
  const appSel = dialog.getByRole('combobox', { name: /Carrier or app/i });
  await appSel.waitFor({ timeout: 30_000 }).catch(() => console.log('⚠️  no "Carrier or app" list'));
  const label = await appSel.evaluate((el) => [...(el as HTMLSelectElement).options].filter((o) => !o.disabled).map((o) => o.label).find((l) => /multi ?carrier/i.test(l))).catch(() => undefined);
  if (label) await appSel.selectOption({ label }); else console.log('ℹ️  app already on this zone (option disabled): paint its name over the field (shots patch on shopify.app)');
  await wait(page, 4000);
  await dumpAria(cap, '17c_shopify_add_rate', dialog);
  await shotWithQa(cap, '17c_shopify_add_rate.png', {
    'shopify.carrier_option': rateType.locator('xpath=..'),
    'shopify.app?': appSel.locator('xpath=..'),
    'shopify.services?': dialog.getByText('Shipping services', { exact: true }).locator('xpath=..'),
    'shopify.dialog?': dialog,
    ...(await shopifyAccountBoxes(page)),
  });
  await page.keyboard.press('Escape');                     // close without saving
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
  // The whole checkout in one view (address, Shipping method with the rate, order summary): at 100% the rate row is
  // cut by the bottom edge (Amazon review 3:37, asked twice). Scale the page, not the camera.
  await cap.page.evaluate(() => { document.documentElement.style.zoom = '0.8'; window.scrollTo(0, 0); });
  await wait(cap.page, 500);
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
    // DEMO_ORDERS=fulfil: only the label+fulfil order (re-capturing step 21 alone).
    // DEMO_ORDERS=single,edit,fulfil: only those orders (re-capturing steps 18 / 20 / 21 alone).
    const only = (process.env.DEMO_ORDERS ?? '').split(',').filter(Boolean);
    if (only.length) {
      if (only.includes('single')) single = await order();
      if (only.includes('edit')) edit = await order();
      if (only.includes('fulfil')) fulfilOne = await order();
      console.log(`demo orders: single ${single || '-'}, edit ${edit || '-'}, label+fulfil ${fulfilOne || '-'}`);
      return;
    }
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
    // Starts on the order list and clicks the order (review 3:54: the voice says "Open an order" but v5 opened on the
    // order page). The demo product has no dimensions: they are typed after the order opens, inside "dims start" ->
    // "dims set", which shots.yaml cuts.
    const grid = new OrderGridPage(cap.page);
    await grid.navigateToAppAndWaitForOrders([single]);
    const f = app(cap.page);
    const summary = new OrderSummaryPage(cap.page);
    const clip = await startClip(cap, '18_single_label.mp4');
    await wait(cap.page, 1500);
    const link = f.getByRole('link', { name: single }).first();
    await clip.box('grid.order', link.locator('xpath=ancestor::tr[1]'));
    await clip.box('grid.order_link', link);
    await link.hover({ timeout: 3_000 }).catch(() => {});
    await wait(cap.page, 1200);
    clip.mark('click order');
    await link.click();
    await f.getByText('Order Summary Details').first().waitFor({ timeout: 30_000 });
    await wait(cap.page, 1500);
    clip.mark('dims start');
    await opt('dimensions', () => summary.setPackageDimensions('30', '20', '10'));
    await cap.page.mouse.move(10, 10);
    await wait(cap.page, 1500);
    clip.mark('dims set');
    await storeLine(clip, f);
    await clip.box('order.recipient', f.getByText('Recipient', { exact: true }).first().locator('xpath=ancestor::*[contains(@class,"card") or contains(@class,"Card")][1]'));
    clip.mark('shipping address');
    await wait(cap.page, 1800);
    // the whole Packing Summary card in view (A#7), then back to the top for the service and Generate Label
    const packHead = f.getByText('Packing Summary', { exact: true }).first();
    await packHead.evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'smooth' }));
    await wait(cap.page, 1200);
    await storeLine(clip, f);
    await clip.box('order.packing', packHead.locator('xpath=ancestor::*[contains(@class,"card") or contains(@class,"Card")][1]'));
    clip.mark('packaging details');
    await wait(cap.page, 1800);
    await f.getByText('Order Summary Details').first().evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'smooth' })).catch(() => {});
    await cap.page.mouse.wheel(0, -3000);
    await wait(cap.page, 1200);
    await storeLine(clip, f);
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
    const items = f.locator('li[role="menuitem"]');
    // the menu sometimes does not open on the first click right after the label is created: retry until it shows
    for (let i = 0; i < 4 && !(await items.first().isVisible().catch(() => false)); i++) {
      await print.click({ timeout: 10_000 }).catch(() => {});
      await items.first().waitFor({ timeout: 4_000 }).catch(() => {});
    }
    await wait(cap.page, 1500);
    const label = items.filter({ hasText: /^Label$/ }).first();
    const invoice = items.filter({ hasText: /Tax Invoice|Invoice/i }).first();
    if (await label.isVisible().catch(() => false)) { await clip2.box('print.label', label); clip2.mark('select Label (hover only)'); await label.hover({ timeout: 3_000 }).catch(() => {}); await wait(cap.page, 2000); }
    if (await invoice.isVisible().catch(() => false)) { await clip2.box('print.tax_invoice', invoice); clip2.mark('tax invoice'); await invoice.hover({ timeout: 3_000 }).catch(() => {}); await wait(cap.page, 2000); }
    await cap.page.keyboard.press('Escape');
    await clip2.stop();
  });

  // 20: the edit forms themselves (review 4:17: "explanation & screenplay not good"): open the Recipient pencil to show
  // the Edit Address form, close it unsaved; then the Packing Summary pencil to show box / weight / dimensions, close it.
  test('20 edit before label', async ({ cap }) => {
    await openOrderReady(cap, edit);
    const f = app(cap.page);
    const pencil = (heading: RegExp | string) => f.getByText(heading, { exact: typeof heading === 'string' }).first()
      .locator('xpath=ancestor::*[.//button or .//*[contains(@class,"edit")]][1]').locator('button, [class*="edit"]').first();
    // The edit forms are side panels, not role=dialog: a heading (e.g. "Shipping Address") with Close / Save buttons.
    const closeBtn = () => f.getByRole('button', { name: 'Close', exact: true }).filter({ visible: true }).last();
    const dialog = () => closeBtn().locator('xpath=ancestor::*[.//*[self::h1 or self::h2 or self::h3]][1]');
    const closeDialog = async () => {
      await closeBtn().click({ timeout: 5_000 }).catch(() => cap.page.keyboard.press('Escape'));   // Close: nothing saved
      await wait(cap.page, 1200);
    };
    const clip = await startClip(cap, '20_edit_order.mp4');
    await storeLine(clip, f);
    const recipient = pencil(/^Recipient( Address)?$/);
    await clip.box('order.recipient_edit', recipient);
    clip.mark('Recipient section');
    await recipient.hover({ timeout: 3_000 }).catch(() => {});
    await wait(cap.page, 1500);
    clip.mark('click Edit Address');
    await recipient.click();
    await closeBtn().waitFor({ timeout: 10_000 }).catch(() => console.log('⚠️  no Edit Address form'));
    await wait(cap.page, 1200);
    await clip.box('order.address_form', dialog());
    clip.mark('address form');
    await wait(cap.page, 3500);
    clip.mark('click Cancel (address)');
    await closeDialog();
    await f.getByText('Packing Summary', { exact: true }).first().evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'smooth' }));
    await wait(cap.page, 1200);
    await storeLine(clip, f);
    const packing = pencil('Packing Summary');
    await clip.box('order.packing_edit', packing);
    clip.mark('packaging details');
    await packing.hover({ timeout: 3_000 }).catch(() => {});
    await wait(cap.page, 1500);
    clip.mark('click Edit Packaging');
    await packing.click();
    await closeBtn().waitFor({ timeout: 10_000 }).catch(() => console.log('⚠️  no packaging form'));
    await wait(cap.page, 1200);
    await dumpAria(cap, '20_edit_packaging', dialog());
    await clip.box('order.packing_form', dialog());
    clip.mark('packaging form');
    await wait(cap.page, 3500);
    clip.mark('click Cancel (packaging)');
    await closeDialog();
    await wait(cap.page, 1000);
    await clip.stop();
  });

  test('21 generate label and fulfil', async ({ cap }) => {
    await openOrderReady(cap, fulfilOne);
    const f = app(cap.page);
    const clip = await startClip(cap, '21_label_and_fulfil.mp4');
    await storeLine(clip, f);
    const both = f.getByRole('button', { name: /Generate Label & Fulfil/i }).first();
    await both.scrollIntoViewIfNeeded();
    await clip.box('order.label_fulfil', both);
    clip.mark('click Generate Label & Fulfil');
    await both.click();
    await f.getByText(/Label Generation Process Completed/i).first().waitFor({ timeout: 90_000 }).catch(() => console.log('⚠️  no "Label Generation Process Completed" toast'));
    clip.mark('label done (toast)');
    await wait(cap.page, 2500);
    // The open order page keeps its old buttons (GENERATE LABEL) until it is reloaded, and a reload lands on the
    // order list: reload, open the order again, and end on its PRINT DOCUMENTS. shots.yaml cuts "reload" -> "label shown".
    clip.mark('reload');
    const print = f.getByRole('button', { name: /Print Documents/i }).first();
    for (let i = 0; i < 4 && !(await print.isVisible().catch(() => false)); i++) {
      await cap.page.reload({ waitUntil: 'domcontentloaded' });
      const link = f.getByText(fulfilOne, { exact: true }).first();
      await link.waitFor({ timeout: 30_000 }).catch(() => {});
      await link.click({ timeout: 5_000 }).catch(() => {});
      await print.waitFor({ timeout: 20_000 }).catch(() => {});
    }
    if (!(await print.isVisible().catch(() => false))) console.log('⚠️  Print Documents not shown after reloads');
    await wait(cap.page, 1500);
    clip.mark('label shown');
    await storeLine(clip, f);
    await clip.box('order.print_documents', print);
    await clip.box('order.status?', f.getByText(/^(FULFILLED|LABEL CREATED)$/).first());
    await print.hover({ timeout: 3_000 }).catch(() => {});
    await wait(cap.page, 3500);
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
    // the batch header reads "1 of 2 Completed / PROCESSING" until every label is done: wait for "N of N Successful" (A#8)
    await f.getByText(/(\d+) of \1 Successful/).first().waitFor({ timeout: 120_000 }).catch(() => console.log('⚠️  batch not "N of N Successful"'));
    await wait(cap.page, 800);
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
    await wait(cap.page, 2500);
    // Fulfilment runs in the background (PROCESSING first): end on FULFILLED; shots.yaml cuts "waiting" -> "fulfilled shown" (A#8).
    clip2.mark('waiting');
    for (const row of ['1', '2']) await grid.waitUntilStatusChangesInLabelBatch(row, 'Fulfillment Status', 'Processing', 'FULFILLED', 240_000).catch(() => console.log(`⚠️  row ${row}: FULFILLED not shown`));
    await wait(cap.page, 1000);
    clip2.mark('fulfilled shown');
    await clip2.box('batch.fulfil_status?', f.locator('.table-sub-row-cp.batch-table .col-fulfil-status').first());
    await clip2.box('batch.fulfil_column?', f.getByText('Fulfillment Status', { exact: true }).first().locator('xpath=ancestor::table[1]'));
    await wait(cap.page, 3500);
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
