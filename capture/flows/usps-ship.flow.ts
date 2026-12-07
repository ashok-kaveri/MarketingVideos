// USPS Ship — full video captures for carriers/usps-ship/shots.yaml (script v1, approved 2026-12-02).
//   QA store:   CAPTURE_ALLOW_QA=1 VIDEO_CARRIER=usps-ship npx playwright test usps-ship.flow
// Rules (docs/REVIEW_LESSONS.md): demo orders only; nothing is SAVED on the store (Connect, Update Rule, packing
// method, Other Details are hovered + boxed, not saved); every block the voice names gets a box; demo values are
// painted over personal details by shots.yaml patches (boxes demo.*). Labels, pickup and fulfilment run on demo
// orders (USPS test mode on this store).
// 05b opens the USPS-hosted sign-in page and screenshots it (nothing typed). Not captured by default: 17_checkout_rates.mp4 (storefront,
// opt-in with CAPTURE_STOREFRONT=1, run by the user).
import type { FrameLocator, Locator, Page } from '@playwright/test';
import OrderGridPage from '@pages/orders/orderGridPage';
import OrderSummaryPage from '@pages/orders/orderSummaryPage';
import LabelBatchPage from '@pages/labelBatch/labelBatchPage';
import TrackingPage from '@pages/orders/trackingPage';
import ShopifyCheckoutPage from '@pages/shopifyUI/shopifyCheckoutPage';
import PackagingSettingsPage from '@pages/orders/shipping/packaging';
import { test, app, type Capture } from './fixtures';
import { nextOrderClip, qaBoxes, startClip, tidy } from './common/labels-tour';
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
  const dir = path.join(cap.env.outDir, '..', 'review', 'usps'); fs.mkdirSync(dir, { recursive: true });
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

const CARRIER = 'USPS Ship';
const ORIGIN = 'Us Warehouse';          // the store's US shipping origin (Settings > Address)
const PRODUCT = 'Simple 1';             // demo product with weight + dimensions (6x7x9 in, 3 lbs)

/** Expand the account page's Other Details (the chevron <i> toggles it, not the heading). */
async function openOtherDetails(cap: Capture) {
  const f = app(cap.page);
  const head = f.getByRole('heading', { name: /Other Details/ }).first();
  await head.scrollIntoViewIfNeeded();
  const price = f.getByText(/^Price Type\*?$/).first();
  for (const fn of [() => head.locator('i').first().click(), () => head.click()]) {
    if (await price.isVisible().catch(() => false)) break;
    await opt('expand Other Details', fn);
    await wait(cap.page, 2000);
  }
  if (!(await price.isVisible().catch(() => false))) throw new Error('Other Details did not open');
  return head;
}
const field = (f: FrameLocator, label: RegExp) => f.getByText(label).first().locator('xpath=ancestor::*[.//select or .//input or .//*[contains(@class,"Select")]][1]');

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

// ── Chapter 1-2 ──
test('02 address menu', async ({ cap }) => {
  await cap.openApp();
  const t = await menuTo(cap, ['Settings'], 'Address');
  await shotWithQa(cap, '02_address_menu.png', { 'menu.address': t, 'menu.store_address?': await named(app(cap.page), ORIGIN) });
});

test('03 address form', async ({ cap }) => {
  await cap.openApp();
  await (await menuTo(cap, ['Settings', 'Address'], ORIGIN)).click({ timeout: 5_000 });
  await wait(cap.page, 3500);
  const f = app(cap.page);
  await dumpAria(cap, '03_address_form', f.locator('body'));
  await shotWithQa(cap, '03_address_form.png', {
    'form.address?': f.getByRole('heading', { name: 'From Address' }).locator('xpath=ancestor::*[.//input][1]'),
    'form.country': field(f, /^Country\*?$/),
    'form.company?': f.getByRole('textbox', { name: 'The XYZ' }),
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

test('05 usps add account', async ({ cap }) => {
  await cap.openApp();
  const frame = app(cap.page);
  const carriers = await menuTo(cap, ['Settings'], 'Carriers');
  const clip = await startClip(cap, '05_usps_add_account.mp4');
  await clip.box('menu.carriers', carriers);
  clip.mark('click +');
  await opt('carriers +', () => carriers.getByRole('button').first().click());
  await wait(cap.page, 2500);
  const usps = frame.getByText(CARRIER, { exact: true }).first();
  await usps.waitFor({ timeout: 15_000 });
  await clip.box('carrier.usps_ship', usps.locator('xpath=ancestor::*[contains(.,"Why choose")][1]'));
  clip.mark('select USPS Ship');
  await usps.click();
  await wait(cap.page, 2000);
  const add = (await named(frame, 'Add Account')) ?? (await named(frame, 'ADD ACCOUNT'));
  if (add) { await clip.box('carrier.add_account', add); clip.mark('click Add Account'); await add.click(); await wait(cap.page, 3000); }
  // the first visit shows a one-step tour bubble over the Login button: close it
  await opt('close tour', () => frame.getByRole('button', { name: /^Last|Close/ }).first().click({ timeout: 4_000 }));
  await wait(cap.page, 1200);
  clip.mark('Set Up USPS Ship Account');
  const login = frame.getByRole('button', { name: /^login$/i }).first();
  await clip.box('carrier.setup_heading?', frame.getByText(/Set Up USPS Ship Account/i).first());
  await clip.box('carrier.login', login);
  clip.mark('Login (hover only)');
  await login.hover({ timeout: 3_000 }).catch(() => {});
  await wait(cap.page, 3000);
  await clip.stop();
});

// ── 05b USPS sign-in page (USPS-hosted): click Login and screenshot the page it opens. Nothing is typed there.
test('05b usps signin page', async ({ cap }) => {
  await cap.openApp();
  const frame = app(cap.page);
  const carriers = await menuTo(cap, ['Settings'], 'Carriers');
  await carriers.getByRole('button').first().click();
  await wait(cap.page, 2500);
  await frame.getByText(CARRIER, { exact: true }).first().click();
  await wait(cap.page, 2000);
  const add = (await named(frame, 'Add Account')) ?? (await named(frame, 'ADD ACCOUNT'));
  if (add) { await add.click(); await wait(cap.page, 3000); }
  await opt('close tour', () => frame.getByRole('button', { name: /^Last|Close/ }).first().click({ timeout: 4_000 }));
  const login = frame.getByRole('button', { name: /^login$/i }).first();
  const popup = cap.page.context().waitForEvent('page', { timeout: 15_000 }).catch(() => undefined);
  await login.click();
  const target = (await popup) ?? cap.page;
  await target.waitForLoadState('domcontentloaded').catch(() => {});
  await target.waitForLoadState('networkidle', { timeout: 30_000 }).catch(() => {});
  await target.getByRole('textbox').first().waitFor({ timeout: 45_000 }).catch(() => console.log('⚠️  no sign-in field on the USPS page'));
  await wait(target, 2000);
  console.log('USPS page text:', (await target.locator('body').innerText().catch(() => '')).slice(0, 300).replace(/\s+/g, ' '));
  console.log(`USPS sign-in url host: ${new URL(target.url()).host}`);
  if (target !== cap.page) await target.setViewportSize(cap.page.viewportSize() ?? { width: 1920, height: 1080 }).catch(() => {});
  await wait(target, 1500);
  await target.screenshot({ path: `${cap.env.outDir}/05b_usps_signin.png` });
  console.log('📸 05b_usps_signin.png');
  if (target !== cap.page) await target.close();
});

test('06-07 usps account', async ({ cap }) => {
  await cap.openApp();
  await (await menuTo(cap, ['Settings', 'Carriers'], CARRIER)).click({ timeout: 5_000 });
  const f = app(cap.page);
  await f.getByRole('heading', { name: /Connected To Your USPS Ship Account/ }).waitFor({ timeout: 30_000 });
  await wait(cap.page, 2000);
  await cap.page.mouse.move(10, 10);
  const btn = f.getByRole('button', { name: /^(Connected|Connect|Save)$/i }).first();
  const mids = f.getByText(/^Mailer Identifier \(MID\)/).first().locator('xpath=ancestor::*[.//*[starts-with(normalize-space(text()),"Manifest MID")]][1]');
  await shotWithQa(cap, '06_usps_account_details.png', {
    'carrier.crid': field(f, /^Customer Registration ID/),
    'carrier.account_number': field(f, /^Account Number/),
    'carrier.mids': mids,
    'carrier.connect': btn,
    'qa.test_mode?': f.getByText('Connected in test mode'),
  });
  await shotWithQa(cap, '07_usps_connected.png', {
    'carrier.connected': f.getByRole('heading', { name: /Connected To Your USPS Ship Account/ }),
    'carrier.connected_button?': btn,
    'qa.test_mode?': f.getByText('Connected in test mode'),
  });
  const head = await openOtherDetails(cap);
  const price = field(f, /^Price Type\*?$/);
  await price.evaluate((e) => e.scrollIntoView({ block: 'center' }));
  await wait(cap.page, 1200);
  await dumpAria(cap, '07a_other_details', f.locator('body'));
  await shotWithQa(cap, '07a_usps_other_details.png', {
    'carrier.other_details': head,
    'carrier.price_type': price,
    'carrier.pickup_location': field(f, /^Pickup Location\*?$/),
  });
});

// ── Chapter 3 ──
test('08-11 packaging', async ({ cap }) => {
  await cap.openApp();
  const t = await menuTo(cap, ['Settings', 'Shipping'], 'Packaging');
  await shotWithQa(cap, '08_menu_packaging.png', { 'menu.packaging': t });
  await openScreen(cap, 'Packaging');
  const f = app(cap.page);
  const method = f.locator('.Select-control').first();
  const pkg = new PackagingSettingsPage(cap.page);
  // Shown, not saved: the store keeps its packing method (Box Packing).
  await opt('weight based', () => pkg.selectPacking('Weight Based Packing'));
  await wait(cap.page, 1500);
  await shotWithQa(cap, '09_packaging_weight.png', { 'pack.weight_based': method });
  await opt('box packing', () => pkg.selectPacking('Box Packing'));
  await wait(cap.page, 1500);
  await shotWithQa(cap, '10_packaging_box.png', { 'pack.box_based': method });
  const boxes = f.getByRole('heading', { name: 'Boxes' }).first();
  await boxes.evaluate((e) => e.scrollIntoView({ block: 'start' }));
  await wait(cap.page, 1200);
  // ADD BOX is a native select (Add Custom Box / Add USPS Ship Box): its list never shows in a capture, so the
  // clip boxes it, picks Add USPS Ship Box and shows what opens (nothing is saved).
  const addBox = f.locator('#box-selector-list >> visible=true').first();   // app: <SelectField id="box-selector-list" fieldName="ADD BOX">
  const rows = f.getByRole('row', { name: /Flat Rate/ });
  const clip = await startClip(cap, '11_packaging_usps_box.mp4');
  await clip.box('pack.add_box', addBox);
  await clip.box('pack.flat_rate_rows', rows.first().locator('xpath=ancestor::tbody[1]'));
  clip.mark('ADD BOX');
  await addBox.hover({ timeout: 3_000 }).catch(() => {});
  await wait(cap.page, 2000);
  // the visible ADD BOX sits over a hidden native <select>: choose "Add USPS Ship Box" on it directly
  const sel = addBox;
  clip.mark('pick Add USPS Ship Box');
  await opt('Add USPS Ship Box', () => sel.selectOption({ label: 'Add USPS Ship Box' }, { timeout: 5_000 }));
  await wait(cap.page, 3500);
  await dumpAria(cap, '11_after_usps_box', f.locator('body'));
  const dialog = f.getByRole('dialog').first();
  if (await dialog.isVisible().catch(() => false)) await clip.box('pack.usps_box_form', dialog);
  clip.mark('USPS box form');
  await wait(cap.page, 3500);
  await clip.stop();
  await cap.page.keyboard.press('Escape');
});

test('13 product dimensions', async ({ cap }) => {
  await cap.openApp();
  await (await menuTo(cap, ['Products'], 'All Products')).click({ timeout: 5_000 });
  const f = app(cap.page);
  await f.getByRole('heading', { name: 'All Products' }).waitFor({ timeout: 20_000 });
  await wait(cap.page, 2500);
  const row = f.getByRole('row', { name: new RegExp(`^${PRODUCT} `) }).first();
  // Marketing (USPS v3 review, A#44): the demo product is the first row under the header, not mid-page between
  // blanked test products. Hide the other product rows in the page (nothing saved) and show the store as "Your Store".
  await row.evaluate((keep) => {
    for (const tr of Array.from(keep.parentElement?.children ?? [])) if (tr !== keep) (tr as HTMLElement).style.display = 'none';
    for (const td of Array.from(keep.querySelectorAll('td, [role="cell"]'))) if (/^mcsl-automation/i.test(td.textContent?.trim() ?? '')) td.textContent = 'Your Store';
    window.scrollTo(0, 0);
    let el: HTMLElement | null = keep as HTMLElement;
    while (el) { if (el.scrollTop) el.scrollTop = 0; el = el.parentElement; }
  });
  await wait(cap.page, 1200);
  await shotWithQa(cap, '13_product_dimensions.png', {
    'product.row': row,
    'product.dimensions': row.getByRole('cell', { name: /x.*\((in|cm)\)/ }).first(),
    'product.weight?': row.getByRole('cell', { name: /\((lbs|kgs)\)/ }).first(),
    'product.header?': f.getByRole('row', { name: /^Name SKU Store/ }).first(),
  });
});

async function openShopifyProduct(cap: Capture, product = PRODUCT) {
  const page = cap.page;
  await page.goto(admin(cap, `products?query=${encodeURIComponent(product)}`), { waitUntil: 'domcontentloaded' });
  const link = page.getByRole('link', { name: new RegExp(`^${product}$`, 'i') }).first();
  await link.waitFor({ timeout: 30_000 });
  await link.click();
  await page.getByRole('heading', { name: new RegExp(`^${product}`, 'i') }).first().waitFor({ timeout: 30_000 }).catch(() => {});
  await wait(page, 3000);
}

test('13a shopify product weight', async ({ cap }) => {
  await openShopifyProduct(cap);
  const page = cap.page;
  const weight = page.getByRole('textbox', { name: /weight/i }).or(page.getByRole('spinbutton', { name: /weight/i })).first();
  await weight.waitFor({ timeout: 15_000 });
  await weight.evaluate((el) => el.scrollIntoView({ block: 'center' }));
  await wait(page, 1500);
  await shotWithQa(cap, '13a_shopify_product_weight.png', { ...(await shopifyAccountBoxes(page)),
    'shopify.weight': weight.locator('xpath=ancestor::*[.//*[normalize-space(text())="Weight"]][1]'),
  });
});

test('14 shopify customs', async ({ cap }) => {
  // Shopify product > Shipping > customs information (HS code, country/region of origin). Shown, never saved.
  const page = cap.page;
  const addCustoms = page.getByRole('button', { name: /customs information/i }).first();
  for (const p of (process.env.CUSTOMS_PRODUCTS ?? 'newProdBlue,Simple 2,Digi,Simple 1').split(',')) {
    await opt(`open ${p}`, () => openShopifyProduct(cap, p));
    if (await addCustoms.isVisible().catch(() => false)) { console.log(`customs: "${p}" has Add customs information`); break; }
  }
  await dumpAria(cap, '14_shopify_product');
  const hsInput = page.getByRole('textbox', { name: /HS code|Harmonized/i }).or(page.getByRole('combobox', { name: /HS code|Harmonized/i })).first();
  const hs = hsInput.or(page.getByRole('button', { name: /^HS Code/i })).first();
  const anchor = (await addCustoms.isVisible().catch(() => false)) ? addCustoms : hs;
  await anchor.evaluate((el) => el.scrollIntoView({ block: 'center' }));
  await wait(page, 1500);
  const clip = await startClip(cap, '14_shopify_customs.mp4');
  for (const [k, r] of Object.entries(await shopifyAccountBoxes(page))) await clip.box(k.replace('?', ''), r);
  if (await addCustoms.isVisible().catch(() => false)) {
    await clip.box('shopify.add_customs', addCustoms);
    clip.mark('click Add customs information');
    await wait(page, 1500);
    await addCustoms.click();
    await wait(page, 2500);
  } else console.log('ℹ️  customs fields already shown (no Add customs information button)');
  await dumpAria(cap, '14_shopify_customs');
  if (await hs.isVisible().catch(() => false)) {
    await clip.box('shopify.hs_code', (await hsInput.isVisible().catch(() => false)) ? hs.locator('xpath=ancestor::*[.//label][1]') : hs);
    clip.mark('HS code');
    if (await hsInput.isVisible().catch(() => false)) {
      await hsInput.click({ timeout: 3_000 }).catch(() => {});
      await page.keyboard.type('6109.10', { delay: 90 });   // demo value, never saved
    } else await hs.hover({ timeout: 3_000 }).catch(() => {});
    await wait(page, 2000);
  }
  const origin = page.getByRole('combobox', { name: /origin/i }).or(page.getByRole('button', { name: /^Country of origin/i })).first();
  if (await origin.isVisible().catch(() => false)) {
    await clip.box('shopify.origin', (await page.getByRole('button', { name: /^Country of origin/i }).first().isVisible().catch(() => false)) ? origin : origin.locator('xpath=ancestor::*[.//label][1]'));
    clip.mark('country of origin');
    await origin.hover({ timeout: 3_000 }).catch(() => {});
    await wait(page, 2500);
  }
  await clip.stop();
});

// The order header's "<date> from <store name>" line: re-boxed after every scroll so shots.yaml can cover it (A#16).
async function storeLine(clip: any, f: any) {
  // staff-named ship-from address and QA account nicknames ("USPS Ship Manual"): boxed so shots.yaml can paint demo text
  const opt = async (name: string, loc: any) => { if (await loc.isVisible().catch(() => false)) await clip.box(name, loc); };
  await opt('demo.order_store', f.getByText(/ from mcsl[-_]/).first());
  await opt('demo.fulfilled_from', f.getByText(/^Ashok_US,/).first());
  await opt('demo.account', f.getByText('USPS Ship Manual', { exact: true }).first());
  await opt('demo.current_service', f.getByText(/^USPS Ship Manual - /).first());
  for (let i = 0; i < 2; i++) await opt(`demo.batch_carrier${i + 1}`, f.getByText(/USPS Ship Manual - /).nth(i));
  // Pickup / Manifest tables: "USPS Ship Manual" and "Ashok_US" cells
  for (let i = 0; i < 2; i++) {
    await opt(`demo.carrier_cell${i + 1}`, f.getByRole('cell', { name: 'USPS Ship Manual', exact: true }).nth(i));
    await opt(`demo.address_cell${i + 1}`, f.getByRole('cell', { name: 'Ashok_US', exact: true }).nth(i));
  }
}

// Update Rule is disabled until something changes: type a space in the rule name (never saved).
async function enableUpdate(cap: any, f: any) {
  const name = f.getByText(/^Rule Name\*?$/).first().locator('xpath=following::input[1]');
  if (await name.isVisible().catch(() => false)) { await name.click({ timeout: 3_000 }).catch(() => {}); await cap.page.keyboard.press('End'); await cap.page.keyboard.type(' '); await wait(cap.page, 400); }
}


/** Several accounts share the rule name "Auto Rule For USPS Ship" (USPS Ship, USPS Ship Manual, USPS Ship -1): find the
 *  Edit index whose Action Details carrier is exactly "USPS Ship". `open` brings the rule list up again each time. */
const ruleIdx: Record<string, number> = {};
async function uspsRuleIndex(cap: Capture, kind: string, open: () => Promise<void>): Promise<number> {
  if (kind in ruleIdx) return ruleIdx[kind];
  const f = app(cap.page);
  await open();
  const n = await f.getByRole('button', { name: /^Edit$/i }).count();
  for (let i = 0; i < n; i++) {
    if (i) await open();
    await f.getByRole('button', { name: /^Edit$/i }).nth(i).click({ timeout: 10_000 });
    const action = f.getByText(/Action Details/i).first();
    await action.waitFor({ timeout: 20_000 }).catch(() => {});
    await wait(cap.page, 2500);
    const text = await action.locator('xpath=ancestor::*[.//*[contains(@class,"Select")]][1]').innerText().catch(() => '');
    if (/(^|\n)\s*USPS Ship( Manual)?\s*(\n|$)/.test(text)) { console.log(`${kind}: USPS Ship rule is Edit #${i}`); ruleIdx[kind] = i; return i; }
  }
  throw new Error(`${kind}: no rule for the USPS Ship account`);
}
const openRates = (cap: Capture) => async () => { await openScreen(cap, 'Rate Automation'); await wait(cap.page, 1500); };
const openSetup = (cap: Capture) => async () => {
  await cap.openApp();
  await (await menuTo(cap, ['Settings', 'Automation'], 'Setup')).click({ timeout: 5_000 });
  await app(cap.page).getByRole('heading', { name: /Automation Rules/i }).first().waitFor({ timeout: 20_000 }).catch(() => {});
  await wait(cap.page, 2500);
};

/** Marketing (USPS v2 review, A#38): a rules list shows ONE rule. The QA store has many test rules, so hide the other
 *  rows in the page for the capture (display:none; nothing changes on the store). A rule row without an Edit button
 *  (a sub-row) goes with the rule row above it. */
async function onlyRule(edit: Locator) {
  await edit.evaluate((btn) => {
    const keep = btn.closest('tr');
    const body = keep?.parentElement;
    if (!keep || !body) return;
    let owner: Element | null = null;
    for (const tr of Array.from(body.children)) {
      if (tr.querySelector('button')) owner = tr;
      if (owner !== keep) (tr as HTMLElement).style.display = 'none';
    }
  });
}

/** "Shipper From Address" in a rule shows a staff-named address (Ashok_US): boxed for a demo patch. */
async function shipperBox(clip: any, f: FrameLocator) {
  const v = f.getByText('Shipper From Address', { exact: true }).first().locator('xpath=following::*[contains(@class,"Select-value")][1]');
  if (await v.isVisible().catch(() => false)) await clip.box('demo.shipper', v);
}

test('15a two rule sets', async ({ cap }) => {
  await cap.openApp();
  const f = app(cap.page);
  const rate = await menuTo(cap, ['Settings', 'Automation', 'Shipping Rates'], 'Rate Automation');
  const setup = f.getByRole('button', { name: 'Setup', exact: true }).first();
  await shotWithQa(cap, '15a_menu_rule_sets.png', {
    'menu.setup?': setup,
    'menu.automation': f.getByRole('button', { name: 'Automation', exact: true }).first(),
    'menu.rate_automation': rate,
  });
});

test('15b rate services', async ({ cap }) => {
  // The rate rule's service list: USPS services by destination (shown, never saved).
  const f = app(cap.page);
  const i = await uspsRuleIndex(cap, 'rates', openRates(cap));
  await openRates(cap)();
  await f.getByRole('button', { name: /^Edit$/i }).nth(i).click();
  await wait(cap.page, 3500);
  const action = f.getByText(/Action Details/i).first();
  await action.scrollIntoViewIfNeeded();
  const services = action.locator('xpath=ancestor::*[.//*[contains(@class,"Select")]][1]');
  // the service picker is the multi-select after the carrier ("ALL"): open it to list the USPS services
  const svc = f.getByText('Add Carrier/Service', { exact: true }).first().locator('xpath=following::*[contains(@class,"Select-control")][2]');
  await opt('open service list', () => svc.locator('.Select-arrow-zone').first().click({ timeout: 5_000 }));
  await wait(cap.page, 2000);
  await dumpAria(cap, '15b_rate_services', f.locator('body'));
  await shotWithQa(cap, '15b_rate_services.png', {
    'rule.services': services,
    'demo.shipper?': f.getByText('Shipper From Address', { exact: true }).first().locator('xpath=following::*[contains(@class,"Select-value")][1]'),
    'rule.service_list?': f.locator('.Select-menu-outer, [class*="menu"]').filter({ hasText: /Priority|Ground/ }).first(),
  });
  await cap.page.keyboard.press('Escape');
});

test('15c label rule', async ({ cap }) => {
  const f = app(cap.page);
  const i = await uspsRuleIndex(cap, 'labels', openSetup(cap));
  await openSetup(cap)();
  await onlyRule(f.getByRole('button', { name: /^Edit$/i }).nth(i));
  await wait(cap.page, 800);
  const clip = await startClip(cap, '15c_label_rule.mp4');
  const edit = f.getByRole('button', { name: /^Edit$/i }).nth(i);
  const row = edit.locator('xpath=ancestor::tr[1]');
  await row.scrollIntoViewIfNeeded().catch(() => {});
  await clip.box('label.rule', row);
  clip.mark('USPS Ship rule');
  await wait(cap.page, 1500);
  await clip.box('label.edit', edit);
  clip.mark('click Edit');
  await edit.click();
  await wait(cap.page, 3500);
  const action = f.getByText(/Action Details/i).first();
  if (await action.isVisible().catch(() => false)) { await action.scrollIntoViewIfNeeded(); await wait(cap.page, 600); await clip.box('label.services', action.locator('xpath=ancestor::*[.//*[contains(@class,"Select")]][1]')); await shipperBox(clip, f); clip.mark('Action Details'); await action.hover({ timeout: 3_000 }).catch(() => {}); await wait(cap.page, 2500); }
  const criteria = f.getByText(/Automation Criteria|Condition/i).first();
  if (await criteria.isVisible().catch(() => false)) { await criteria.scrollIntoViewIfNeeded(); await wait(cap.page, 600); await clip.box('label.conditions', criteria.locator('xpath=ancestor::*[.//*[contains(@class,"Select")]][1]')); clip.mark('conditions'); await criteria.hover({ timeout: 3_000 }).catch(() => {}); await wait(cap.page, 2000); }
  const update = f.getByRole('button', { name: /update rule|update|save/i }).first();
  await enableUpdate(cap, f);
  if (await update.isVisible().catch(() => false)) { await update.scrollIntoViewIfNeeded(); await wait(cap.page, 600); await clip.box('label.update', update); clip.mark('Update Rule (hover only)'); await update.hover({ timeout: 3_000 }).catch(() => {}); }
  await wait(cap.page, 2500);
  await clip.stop();
});

test('16 rate rule', async ({ cap }) => {
  const f = app(cap.page);
  const i = await uspsRuleIndex(cap, 'rates', openRates(cap));
  await openRates(cap)();
  await onlyRule(f.getByRole('button', { name: /^Edit$/i }).nth(i));
  await wait(cap.page, 800);
  const clip = await startClip(cap, '16_rate_rule.mp4');
  const edit = f.getByRole('button', { name: /^Edit$/i }).nth(i);
  await edit.scrollIntoViewIfNeeded().catch(() => {});
  await clip.box('rule.edit', edit);
  clip.mark('click Edit');
  await edit.click();
  await wait(cap.page, 3000);
  const action = f.getByText(/Action Details/i).first();
  if (await action.isVisible().catch(() => false)) { await action.scrollIntoViewIfNeeded(); await clip.box('rule.services', action.locator('xpath=ancestor::*[.//*[contains(@class,"Select")]][1]')); await shipperBox(clip, f); clip.mark('Action Details'); await action.hover({ timeout: 3_000 }).catch(() => {}); await wait(cap.page, 2500); }
  const criteria = f.getByText(/Automation Criteria/i).first();
  if (await criteria.isVisible().catch(() => false)) { await criteria.scrollIntoViewIfNeeded(); await clip.box('rule.conditions', criteria.locator('xpath=ancestor::*[.//*[contains(@class,"Select")]][1]')); clip.mark('conditions'); await criteria.hover({ timeout: 3_000 }).catch(() => {}); await wait(cap.page, 2000); }
  const update = f.getByRole('button', { name: /update rule/i }).first();
  await enableUpdate(cap, f);
  if (await update.isVisible().catch(() => false)) { await update.scrollIntoViewIfNeeded(); await clip.box('rule.update', update); clip.mark('Update Rule (hover only)'); await update.hover({ timeout: 3_000 }).catch(() => {}); }
  await wait(cap.page, 2500);
  await clip.stop();
});

test('16a rate rule active switch', async ({ cap }) => {
  const f = app(cap.page);
  const i = await uspsRuleIndex(cap, 'rates', openRates(cap));
  await openRates(cap)();
  await f.getByRole('button', { name: /^Edit$/i }).nth(i).click({ timeout: 5_000 });
  const activate = f.getByText(/^Activate\*?$/).first();
  await activate.waitFor({ timeout: 20_000 });
  await wait(cap.page, 1500);
  await shotWithQa(cap, '16a_rate_rule_active.png', {
    'rule.active': activate.locator('xpath=ancestor::*[.//input[@type="checkbox"]][1]'),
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
//    runs it:  CAPTURE_STOREFRONT=1 CAPTURE_ALLOW_QA=1 VIDEO_CARRIER=usps-ship npx playwright test usps-ship.flow -g "17 checkout"
test('17 checkout rates', async ({ cap }) => {
  test.skip(process.env.CAPTURE_STOREFRONT !== '1', 'storefront checkout is opt-in (CAPTURE_STOREFRONT=1)');
  const checkout = new ShopifyCheckoutPage(cap.page);
  const storeUrl = (process.env.STOREURL || `https://${cap.env.store}.myshopify.com/`).replace(/\/?$/, '/');
  process.env.STOREURL = storeUrl;
  await cap.page.goto(storeUrl, { waitUntil: 'domcontentloaded' });
  const onPasswordPage = () => cap.page.getByRole('textbox', { name: /store password/i }).isVisible().catch(() => false);
  // Staff bypass first: the capture browser is signed in to the store admin, and the password page's
  // "Log in here" (owner login) lets staff into the storefront without the storefront password.
  const ownerLogin = cap.page.getByRole('link', { name: /Log in here/i });
  if (await ownerLogin.isVisible().catch(() => false)) {
    await ownerLogin.click();
    await cap.page.waitForLoadState('domcontentloaded').catch(() => {});
    await wait(cap.page, 6000);
    console.log(`owner login went to ${new URL(cap.page.url()).host}${new URL(cap.page.url()).pathname}`);
    await cap.page.goto(storeUrl, { waitUntil: 'domcontentloaded' });
    await wait(cap.page, 2500);
    console.log(`after owner login the storefront ${/\/password/.test(cap.page.url()) ? 'still asks for the password' : 'is open'}`);
  }
  if (process.env.CAPTURE_NO_STORE_PASSWORD === '1' && /\/password/.test(cap.page.url())) throw new Error('staff bypass did not open the storefront (CAPTURE_NO_STORE_PASSWORD=1: no password typed)');
  if (process.env.CAPTURE_STORE_PASSWORD) process.env.STORE_PASSWORD = process.env.CAPTURE_STORE_PASSWORD;   // from the command line, wins over the .env
  const pw = process.env.STORE_PASSWORD;
  console.log(`STORE_PASSWORD loaded: ${pw ? `yes, ${pw.length} characters` : 'NO (the test repo falls back to its default)'}`);
  if (await cap.page.getByText(/Too many failed attempts/i).isVisible().catch(() => false)) throw new Error('Shopify locked the storefront after failed passwords: wait 10 minutes');
  for (let i = 0; i < 2 && await onPasswordPage(); i++) {     // the form sometimes submits before it is ready: retry
    await cap.page.waitForLoadState('networkidle').catch(() => {});
    await wait(cap.page, 1500);
    await checkout.handleShopifyPasswordIfPresent();
    await wait(cap.page, 2500);
    if (await onPasswordPage()) { console.log(`storefront password attempt ${i + 1} rejected`); await cap.page.goto(`${storeUrl}password`, { waitUntil: 'domcontentloaded' }); }
  }
  if (await cap.page.getByText(/Too many failed attempts/i).isVisible().catch(() => false)) throw new Error('Shopify still has the storefront locked after earlier failed passwords: wait 10 minutes and run again');
  if (/\/password/.test(cap.page.url()) || await cap.page.getByText(/Password incorrect|store is password protected/i).first().isVisible().catch(() => false)) throw new Error('storefront password rejected: set STORE_PASSWORD in the test repo .env to this store\'s storefront password (Online Store > Preferences)');
  // the demo product is not linked from the home page: find its variant in the storefront catalogue (password cookie applies)
  const catalogue = await (await cap.page.request.get(`${storeUrl}products.json?limit=250`)).json().catch(() => ({ products: [] }));
  const all: any[] = catalogue.products ?? [];
  console.log(`storefront catalogue: ${all.length} products: ${all.slice(0, 15).map(p => p.title).join(', ')}`);
  // "Simple 1" if it is on the Online Store, else the first available product with a weight (rates need it)
  const product = all.find(p => p.title.trim().toLowerCase() === PRODUCT.toLowerCase())
    ?? all.find(p => p.variants?.some((v: any) => v.available && v.grams > 0));
  const variant = product?.variants.find((v: any) => v.available && v.grams > 0) ?? product?.variants[0];
  if (!variant) throw new Error('no product with a weight on the Online Store channel');
  console.log(`checkout product: ${product.title} (variant ${variant.id}, ${variant.grams} g)`);
  await checkout.openCheckoutForVariant(variant.id);
  if (await cap.page.getByText(/connection needs to be verified|Verify you are human/i).first().isVisible().catch(() => false))
    throw new Error('Cloudflare "verify you are human" check on the storefront (too many automated visits): wait before running again; the capture never answers it');
  await wait(cap.page, 3000);
  const clip = await cap.clip('17_checkout_rates.mp4');
  clip.mark('enter shipping address');
  await checkout.fillGuestCheckoutAddress({   // a public landmark address, demo buyer
    email: 'buyer@example.com', countryCode: 'US', firstName: 'Emma', lastName: 'Clarke', company: '',
    address1: '350 5th Avenue', city: 'New York', state: 'NY', postalCode: '10118', phone: '+1 212 555 0148',
  });
  const rates = cap.page.getByText(/USPS|Priority Mail|Ground Advantage/i).first();
  await rates.waitFor({ timeout: 30_000 }).catch(() => console.log('⚠️  no USPS rate shown at checkout'));
  await clip.box('checkout.rates', cap.page.getByRole('heading', { name: /Shipping method/i }).locator('xpath=ancestor::section[1]'));
  clip.mark('live USPS rates');
  await rates.hover({ timeout: 3_000 }).catch(() => {});
  await wait(cap.page, 4000);
  await clip.stop();
});

// ── Chapter 4-6: labels on demo orders (serial: later steps need the earlier orders) ──
test.describe('labels', () => {
  test.describe.configure({ mode: 'serial' });
  test.setTimeout(20 * 60_000);
  let single = '', edit = '', fulfilOne = '';
  let bulk: string[] = [];

  test('demo orders', async ({ uploader }) => {
    const order = async () => {
      for (let i = 0; i < 4; i++) {
        const id = (await uploader.uploadOrder()) as string | null;
        if (id) return id;
        console.log('⏳ order API rate limit: waiting 65 s');
        await new Promise(r => setTimeout(r, 65_000));
      }
      throw new Error('could not create a demo order (rate limit)');
    };
    // REUSE_ORDERS="#1700,#1701,#1702,#1703,#1704" = single, edit, label+fulfil, bulk x2 from an earlier run (still unlabelled)
    const reuse = (process.env.REUSE_ORDERS ?? '').split(',').map(s => s.trim()).filter(Boolean);
    if (reuse.length === 5) {
      [single, edit, fulfilOne] = reuse; bulk = reuse.slice(3);
      console.log(`demo orders (reused): single ${single}, edit ${edit}, label+fulfil ${fulfilOne}, bulk ${bulk.join(', ')}`);
      return;
    }
    const only = (process.env.DEMO_ORDERS ?? '').split(',').filter(Boolean);
    if (only.length) {
      if (only.includes('single')) single = await order();
      if (only.includes('edit')) edit = await order();
      if (only.includes('fulfil')) fulfilOne = await order();
      if (only.includes('bulk')) bulk = [await order(), await order()];
      console.log(`demo orders: single ${single || '-'}, edit ${edit || '-'}, label+fulfil ${fulfilOne || '-'}, bulk ${bulk.join(', ') || '-'}`);
      return;
    }
    single = await order(); edit = await order(); fulfilOne = await order();
    bulk = [await order(), await order()];
    console.log(`demo orders: single ${single}, edit ${edit}, label+fulfil ${fulfilOne}, bulk ${bulk.join(', ')}`);
  });

  async function openOrderReady(cap: Capture, id: string) {
    const grid = new OrderGridPage(cap.page);
    await grid.navigateToAppAndFilterOrder(id);
    await grid.clickOrderId(id);
    const summary = new OrderSummaryPage(cap.page);
    await wait(cap.page, 2500);
    // rates fetched before an account fix stay FAILURE until refreshed: refresh before recording, fail fast if still failing
    const f = app(cap.page);
    const ok = f.getByRole('row', { name: /SUCCESS/ }).first();
    if (!(await ok.isVisible().catch(() => false))) {
      await f.getByRole('button', { name: /Refresh Rates/i }).first().click({ timeout: 10_000 }).catch(() => {});
      const got = await ok.waitFor({ timeout: 60_000 }).then(() => true, () => false);
      if (!got) throw new Error(`order ${id}: no SUCCESS rate after Refresh Rates (open the rate row's View Log)`);
      await wait(cap.page, 2000);
      await f.locator('body').evaluate(() => window.scrollTo(0, 0)).catch(() => {});
    }
    return summary;
  }

  test('18-19 single label + print', async ({ cap }) => {
    test.skip(!single, 'no single order (DEMO_ORDERS)');
    const summary = await openOrderReady(cap, single);
    const f = app(cap.page);
    const clip = await startClip(cap, '18_single_label.mp4');
    await storeLine(clip, f);
    await clip.box('order.recipient', f.getByText('Recipient', { exact: true }).first().locator('xpath=ancestor::div[.//*[normalize-space(text())="Address"]][1]'));
    clip.mark('shipping address');
    await wait(cap.page, 1800);
    const packHead = f.getByText('Packing Summary', { exact: true }).first();
    await packHead.evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'smooth' }));
    await wait(cap.page, 1200);
    await storeLine(clip, f);
    await clip.box('order.packing', packHead.locator('xpath=ancestor::div[.//*[contains(text(),"Packaging Type")]][1]'));
    clip.mark('packaging details');
    await wait(cap.page, 1800);
    await cap.page.mouse.wheel(0, -3000);
    await wait(cap.page, 1200);
    await storeLine(clip, f);
    await clip.box('order.service', f.getByText('Carrier', { exact: true }).first().locator('xpath=ancestor::div[.//*[normalize-space(text())="Service"]][1]'));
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
    for (let i = 0; i < 4 && !(await items.first().isVisible().catch(() => false)); i++) {
      await print.click({ timeout: 10_000 }).catch(() => {});
      await items.first().waitFor({ timeout: 4_000 }).catch(() => {});
    }
    await wait(cap.page, 1500);
    const label = items.filter({ hasText: /^Label$/ }).first();
    if (await label.isVisible().catch(() => false)) { await clip2.box('print.label', label); clip2.mark('select Label (hover only)'); await label.hover({ timeout: 3_000 }).catch(() => {}); await wait(cap.page, 2500); }
    await cap.page.keyboard.press('Escape');
    await clip2.stop();
  });

  test('20 edit before label', async ({ cap }) => {
    test.skip(!edit, 'no edit order (DEMO_ORDERS)');
    await openOrderReady(cap, edit);
    const f = app(cap.page);
    const clip = await startClip(cap, '20_edit_order.mp4');
    await storeLine(clip, f);
    const recipient = f.getByText(/^Recipient( Address)?$/).first().locator('xpath=ancestor::*[.//button or .//*[contains(@class,"edit")]][1]').locator('button, [class*="edit"]').first();
    const packing = f.getByText('Packing Summary', { exact: true }).first().locator('xpath=ancestor::*[.//button or .//*[contains(@class,"edit")]][1]').locator('button, [class*="edit"]').first();
    if (await recipient.isVisible().catch(() => false)) { await clip.box('order.recipient_edit', recipient); clip.mark('Recipient section'); await recipient.hover({ timeout: 3_000 }).catch(() => {}); await wait(cap.page, 2500); }
    if (await packing.isVisible().catch(() => false)) {
      await f.getByText('Packing Summary', { exact: true }).first().evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'smooth' })).catch(() => packing.scrollIntoViewIfNeeded());
      await wait(cap.page, 1200); await storeLine(clip, f); await clip.box('order.packing_edit', packing); clip.mark('packaging details'); await packing.hover({ timeout: 3_000 }).catch(() => {}); await wait(cap.page, 2500); }
    await clip.stop();
  });

  test('21 generate label and fulfil', async ({ cap }) => {
    test.skip(!fulfilOne, 'no label+fulfil order (DEMO_ORDERS)');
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
    clip.mark('reload');
    const print = f.getByRole('button', { name: /Print Documents/i }).first();
    for (let i = 0; i < 4 && !(await print.isVisible().catch(() => false)); i++) {
      await cap.page.reload({ waitUntil: 'domcontentloaded' });
      const link = f.getByText(fulfilOne, { exact: true }).first();
      await link.waitFor({ timeout: 30_000 }).catch(() => {});
      await link.click({ timeout: 5_000 }).catch(() => {});
      await print.waitFor({ timeout: 20_000 }).catch(() => {});
    }
    await wait(cap.page, 1500);
    clip.mark('label shown');
    await storeLine(clip, f);
    await clip.box('order.print_documents', print);
    await clip.box('order.status?', f.getByText(/^(FULFILLED|LABEL CREATED)$/).first());
    await print.hover({ timeout: 3_000 }).catch(() => {});
    await wait(cap.page, 3500);
    await clip.stop();
  });

  test('22-25 bulk labels, pickup, fulfil, manifest', async ({ cap }) => {
    test.skip(!bulk.length, 'no bulk orders (DEMO_ORDERS)');
    const grid = new OrderGridPage(cap.page);
    const f = app(cap.page);
    // the batch page hides the top tabs (Orders/Labels/Pickup/Manifest): reopen the app home when a tab is not there
    const tab = async (name: string) => {
      const b = f.getByRole('button', { name, exact: true }).first();
      if (!(await b.isVisible().catch(() => false))) { await cap.openApp(); await b.waitFor({ timeout: 30_000 }); }
      await b.click({ timeout: 10_000 });
    };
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
    await f.getByText(`${bulk.length} of ${bulk.length} Successful`).first().waitFor({ timeout: 120_000 }).catch(() => console.log('⚠️  batch not "N of N Successful"'));
    await wait(cap.page, 800);
    clip.mark('labels created');
    await storeLine(clip, f);
    await clip.box('batch.print', f.getByRole('button', { name: 'Print Documents' }).first());
    await wait(cap.page, 3000);
    await clip.stop();

    // 23 Request Pickup (batch quick action), then the Pickup tab
    const clip2 = await startClip(cap, '23_pickup_request.mp4');
    const request = f.locator('#quick-actions-1');
    await request.waitFor({ state: 'visible', timeout: 30_000 });
    await wait(cap.page, 1200);
    await clip2.box('pickup.request', request);
    clip2.mark(`click ${(await request.innerText().catch(() => '?')).trim()}`);
    await request.click();
    await wait(cap.page, 6000);
    clip2.mark('pickup requested');
    await storeLine(clip2, f);
    await dumpAria(cap, '23_after_pickup', f.locator('body'));
    await tab('Pickup');
    await f.getByRole('heading', { name: 'Pickup' }).first().waitFor({ timeout: 20_000 }).catch(() => {});
    await wait(cap.page, 3500);
    clip2.mark('Pickup tab');
    await storeLine(clip2, f);
    await dumpAria(cap, '23_pickup_tab', f.locator('body'));
    await clip2.box('pickup.tab_row', f.getByRole('row').nth(1));
    await clip2.box('pickup.table?', f.getByRole('table').first());
    await wait(cap.page, 3500);
    await clip2.stop();

    // 25 Mark as Fulfilled in the batch (back through Label Batch)
    await tab('Labels');
    await wait(cap.page, 4000);
    await f.getByRole('row').nth(1).getByRole('link').first().click({ timeout: 10_000 }).catch(() => console.log('⚠️  could not reopen the batch'));
    await wait(cap.page, 4000);
    const clip3 = await startClip(cap, '25_fulfil.mp4');
    const fulfil = f.locator('#quick-actions-2');
    await fulfil.waitFor({ state: 'visible', timeout: 30_000 });
    await wait(cap.page, 1200);
    await clip3.box('batch.fulfil', fulfil);
    clip3.mark('click Mark as Fulfilled');
    await new LabelBatchPage(cap.page).clickMarkAsFulfilledButton();
    await wait(cap.page, 2500);
    clip3.mark('waiting');
    for (const row of ['1', '2']) await grid.waitUntilStatusChangesInLabelBatch(row, 'Fulfillment Status', 'Processing', 'FULFILLED', 240_000).catch(() => console.log(`⚠️  row ${row}: FULFILLED not shown`));
    await wait(cap.page, 1000);
    clip3.mark('fulfilled shown');
    await storeLine(clip3, f);
    await clip3.box('batch.status', f.getByText('Fulfillment Status', { exact: true }).first().locator('xpath=ancestor::table[1]'));
    await wait(cap.page, 3500);
    await clip3.stop();

    // 24 Manifest (created after fulfilment): the Manifest tab and its print icon
    await wait(cap.page, 15_000);
    let found = false;
    for (let i = 0; i < 5 && !found; i++) {
      await tab('Manifest');
      await wait(cap.page, 5000);
      found = !(await f.getByText(/No orders found/).isVisible().catch(() => false));
      if (!found) { await cap.page.reload({ waitUntil: 'domcontentloaded' }); await wait(cap.page, 8000); }
    }
    if (!found) console.log('⚠️  no manifest shown');
    await dumpAria(cap, '24_manifest', f.locator('body'));
    const clip4 = await startClip(cap, '24_manifest.mp4');
    clip4.mark('Manifest tab');
    await clip4.box('manifest.tab', f.getByRole('button', { name: 'Manifest', exact: true }).first());
    await wait(cap.page, 2000);
    const row = f.getByRole('row').nth(1);
    await storeLine(clip4, f);
    const printCol = await f.getByRole('row').first().getByRole('cell').evaluateAll(cs => cs.findIndex(c => c.textContent?.trim() === 'Print'));
    const printIcon = row.getByRole('cell').nth(Math.max(printCol, 0)).locator('img, svg, i, button, span').first();
    await clip4.box('manifest.row?', row);
    await clip4.box('manifest.print', printIcon);
    clip4.mark('print (hover only)');
    await printIcon.hover({ timeout: 3_000 }).catch(() => {});
    await wait(cap.page, 3500);
    await clip4.stop();
  });

  test('26 tracking email (Shopify order)', async ({ cap }) => {
    const name = bulk[0] || process.env.TRACKING_ORDER;
    test.skip(!name, 'no fulfilled order (set TRACKING_ORDER)');
    await cap.page.goto(`https://admin.shopify.com/store/${cap.env.store}/orders?query=${encodeURIComponent(name!)}`, { waitUntil: 'domcontentloaded' });
    await wait(cap.page, 5000);
    await cap.page.getByRole('link', { name, exact: true }).first().click({ timeout: 20_000 })
      .catch(() => cap.page.getByText(name!, { exact: true }).first().click({ timeout: 10_000 }));
    await wait(cap.page, 5000);
    await cap.page.getByRole('button', { name: 'View email' }).first().click({ timeout: 15_000 });
    await wait(cap.page, 4000);
    const dialog = cap.page.getByRole('dialog').first();
    // the email body is an iframe inside the dialog; it also shows the QA store name and a staff contact email
    const mail = dialog.frameLocator('iframe').first();
    await mail.getByText(/tracking number/i).first().waitFor({ timeout: 15_000 });
    await cap.shot('26_tracking_email.png', {
      ...(await qaBoxes(cap.page)),
      'mail.dialog?': dialog,
      'mail.subject?': dialog.getByText(/^Subject: /).first(),
      'mail.heading?': mail.getByRole('heading', { name: /on the way/i }).first(),
      'email.tracking': mail.getByText(/tracking number/i).first(),
      'demo.mail_store?': mail.getByRole('heading', { level: 1 }).first(),
      'demo.mail_contact?': mail.getByText(/contact us at/i).first(),
    });
  });
});

test('27 tracking dashboard (Delivered)', async ({ cap }) => {
  // USPS test mode never reaches Delivered on this store (all parcels "Initial"): show the tracked parcels over a
  // wider range and the status filter, whose list includes Delivered (lesson #19 open item).
  await cap.openApp();
  const f = app(cap.page);
  await new TrackingPage(cap.page).navigateToTrackingPage();
  await wait(cap.page, 3000);
  const start = f.getByRole('textbox', { name: 'Start Date' });
  if (await start.isVisible().catch(() => false)) {
    await start.click();
    await start.press('Meta+A');
    await start.pressSequentially(process.env.TRACKING_FROM ?? '2026-01-01', { delay: 80 });
    await wait(cap.page, 800);
    const end = f.getByRole('textbox', { name: 'End Date' });
    await end.click();
    await end.press('Meta+A');
    await end.pressSequentially(new Date().toISOString().slice(0, 10), { delay: 80 });
    await end.press('Enter').catch(() => {});
    await wait(cap.page, 1000);
    await f.getByRole('heading', { name: 'All Orders' }).click({ timeout: 3_000 }).catch(() => {});
    await wait(cap.page, 4000);
  }
  await dumpAria(cap, '27_tracking', f.locator('body'));
  const status = f.getByRole('combobox').filter({ has: f.getByRole('option', { name: 'Delivered' }) }).first();
  await shotWithQa(cap, '27_tracking_dashboard.png', {
    'tracking.status_filter': status,
    'tracking.header?': f.locator('.sticky-header-tracking-table').first(),
    'tracking.table?': f.getByRole('table').first(),
  });
});

// ── 27b Tracking: a Delivered shipment and its events (USPS v2 review, A#41) ──────────────────────────────────
// USPS test mode on the QA store never gets past "Initial", so the app's real Tracking tab and side panel are
// filled with DEMO data in the page while recording (a MutationObserver rewrites the cells as React renders them,
// so "Initial" never shows). Layout and wording follow the app's own Delivered view (reference screenshot from the
// user, 2026-12-07); the events are a demo USPS route (Newark NJ -> New York NY). Nothing is saved on the store.
const DEMO_EVENTS: [string, string, string, string][] = [
  ['2026-12-06', '12:09:27', 'Delivered, Front Door/Porch', 'NEW YORK, NY'],
  ['2026-12-06', '07:41:10', 'Out for Delivery', 'NEW YORK, NY'],
  ['2026-12-06', '05:58:32', 'Arrived at Post Office', 'NEW YORK, NY'],
  ['2026-12-05', '21:32:05', 'Departed USPS Regional Facility', 'KEARNY, NJ'],
  ['2026-12-05', '14:20:47', 'Arrived at USPS Regional Facility', 'KEARNY, NJ'],
  ['2026-12-04', '18:57:03', 'USPS picked up item', 'NEWARK, NJ'],
  ['2026-12-04', '12:18:53', 'Shipping Label Created, USPS Awaiting Item', 'NEWARK, NJ'],
];

async function demoDelivered(f: FrameLocator) {
  await f.locator('body').evaluate((body, events) => {
    const swap: [RegExp, string][] = [
      [/^mcsl-automation-Usps-Ship$/i, 'Your Store'],
      [/^USPS Ship Manual - Media Mail$/, 'USPS Ship - Priority Mail'],
      [/^2026-12-05$/, '2026-12-06'],
    ];
    const listHtml = events.map(([d, t, what, where]) => `
      <div style="display:flex;gap:18px;padding:10px 6px 14px 14px;font-size:14px;color:#303030">
        <div style="width:110px;flex:none"><div style="font-size:15px">${d}</div><div style="font-size:12px;color:#555;margin-top:8px">${t}</div></div>
        <div style="width:22px;flex:none;position:relative"><span style="position:absolute;left:5px;top:5px;width:10px;height:10px;border-radius:50%;background:#1565c0"></span><span style="position:absolute;left:9px;top:0;bottom:-24px;width:2px;background:#d8d8d8"></span></div>
        <div><div style="font-size:15px">${what}</div><div style="font-size:12px;color:#555;margin-top:8px">${where}</div></div>
      </div>`).join('');
    const fix = () => {
      for (const p of Array.from(body.querySelectorAll('p[title="Initial"], p'))) {
        if (p.textContent?.trim() === 'Initial') { p.textContent = 'Delivered'; p.setAttribute('title', 'Delivered'); p.className = p.className.replace('colourOrange', 'colourGreen'); (p as HTMLElement).style.color = '#008000'; }
      }
      for (const el of Array.from(body.querySelectorAll('.text, .text *, .table-sub-row div'))) {
        if (el.children.length) continue;
        const txt = el.textContent?.trim() ?? '';
        for (const [re, to] of swap) if (re.test(txt)) { el.textContent = to; el.setAttribute('title', to); }
      }
      // sub-row: Last Checkpoint "--" -> the delivery scan
      for (const row of Array.from(body.querySelectorAll('.table-sub-row'))) {
        const cells = Array.from(row.querySelectorAll(':scope > div'));
        const lc = cells[1];
        if (lc && lc.textContent?.trim() === '--') lc.innerHTML = 'NEW YORK, NY<br>2026-12-06 - 12:09:27';
      }
      const cp = body.querySelector('.checkpoints');
      if (cp && !cp.getAttribute('data-demo')) {
        cp.setAttribute('data-demo', '1');
        cp.innerHTML = `<div class="latestCheckpoint"><span>Delivered</span></div><div style="margin-top:14px">${listHtml}</div>`;
      }
      const head = body.querySelector('h3.pagename');
      if (head && head.textContent !== 'Delivered') head.textContent = 'Delivered';
    };
    // run once per batch of React updates, and not on our own edits
    const obs = new MutationObserver(() => { obs.disconnect(); fix(); obs.observe(body, { childList: true, subtree: true }); });
    fix();
    obs.observe(body, { childList: true, subtree: true });
  }, DEMO_EVENTS);
}

test('27b tracking delivered + events (demo data)', async ({ cap }) => {
  await cap.openApp();
  const f = app(cap.page);
  await new TrackingPage(cap.page).navigateToTrackingPage();
  await wait(cap.page, 4000);
  await demoDelivered(f);
  await wait(cap.page, 1000);
  const clip = await startClip(cap, '27_tracking_delivered.mp4');
  await clip.box('tracking.first_status', f.locator('p[title="Delivered"]').first());
  clip.mark('list');
  await wait(cap.page, 2500);
  const plus = f.locator('i.fa.fa-plus').first();
  await plus.hover();
  await wait(cap.page, 800);
  clip.mark('click open row');
  await plus.click();
  await wait(cap.page, 2500);
  const link = f.locator('[class="table-sub-row "] > div > a').first();
  await clip.box('tracking.sub_row', f.locator('.table-sub-row').first());
  await link.hover();
  await wait(cap.page, 1200);
  clip.mark('click tracking number');
  await link.click();
  await f.locator('.checkpoints[data-demo]').waitFor({ timeout: 15_000 });
  await wait(cap.page, 1200);
  await clip.box('tracking.panel', f.locator('.right_content_area').first());
  await clip.box('tracking.delivered', f.locator('.latestCheckpoint').first());
  await clip.box('tracking.events', f.locator('.checkpoints > div').nth(1));
  clip.mark('events');
  await f.locator('.right_header').first().hover().catch(() => {});
  await wait(cap.page, 5000);
  await clip.stop();
});

// ── 19b next order (common block next-order, marketing 2026-12-07) ─────────────────────────────────────────
// The right arrow opens the next OLDER order. So: two fresh demo orders (older a, newer b), a test-mode label on b,
// then the clip starts on b (Print Documents) -> arrow -> a (Generate Label). NEXT_ORDERS="#b,#a" reuses a pair.
test('19b next order', async ({ cap, uploader }) => {
  test.setTimeout(10 * 60_000);
  let [b, a] = (process.env.NEXT_ORDERS ?? '').split(',').filter(Boolean);
  if (!a || !b) {
    const order = async () => {
      for (let i = 0; i < 4; i++) {
        const id = (await uploader.uploadOrder()) as string | null;   // env default address (Tampa): matches the USPS rule; 'domestic' came out as London (A#46)
        if (id) return id;
        await new Promise(r => setTimeout(r, 65_000));
      }
      throw new Error('could not create a demo order (rate limit)');
    };
    a = await order(); b = await order();
    console.log(`next-order demo orders: labelled ${b}, next ${a}`);
  }
  // label b in test mode if it has none yet (US address needed: the env's default/domestic address may be abroad)
  const grid = new OrderGridPage(cap.page);
  await grid.navigateToAppAndWaitForOrders([b]);
  const f = app(cap.page);
  await f.getByRole('link', { name: b }).first().click();
  await f.getByText('Order Summary Details').first().waitFor({ timeout: 30_000 });
  await wait(cap.page, 2500);
  if (await f.getByRole('button', { name: 'Generate Label', exact: true }).first().isVisible().catch(() => false)) {
    const summary = new OrderSummaryPage(cap.page);
    await summary.clickGenerateLabel();
    await summary.validateLabelSummaryDisplayed();
    await wait(cap.page, 2000);
  }
  // grid: "USPS Ship Manual" -> "USPS Ship" (the account name, as patched elsewhere), and hide the unlabelled
  // test-run rows without a rule match (red warning icons). DOM only, nothing changes on the store.
  await nextOrderClip(cap, [b, a], '19b_next_order.mp4', async (g) => {
    await g.locator('body').evaluate(() => {
      for (const tr of Array.from(document.querySelectorAll('tbody tr'))) {
        const cells = Array.from(tr.querySelectorAll('td')).map(td => td.textContent?.trim() ?? '');
        if (cells.includes('Initial')) (tr as HTMLElement).style.display = 'none';
      }
      const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      for (let n = walk.nextNode(); n; n = walk.nextNode()) if (n.nodeValue?.includes('USPS Ship Manual')) n.nodeValue = n.nodeValue.replace(/USPS Ship Manual/g, 'USPS Ship');
    });
  });
});
