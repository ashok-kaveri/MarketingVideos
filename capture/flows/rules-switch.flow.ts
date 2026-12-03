// Store setup helper (not a capture): make the rate + label rules of ONE carrier account the active ones.
// Many QA stores keep several accounts of a carrier (e.g. "USPS Ship", "USPS Ship Manual", "USPS Ship -1") whose
// rules all share one name, and the active rule may point at an account that fails. This flow lists every rule in
// Rate Automation and Automation > Setup with its carrier and Activate state, then turns ON the rules of
// RULES_CARRIER and turns OFF the active rules of RULES_OFF (comma list). RULES_APPLY=1 saves; otherwise report only.
//   CAPTURE_ALLOW_QA=1 RULES_CARRIER="USPS Ship" RULES_OFF="USPS Ship -1" RULES_APPLY=1 npx playwright test rules-switch
// A store may hold ONE rule per list whose action points at the wrong account: RULES_SET_CARRIER=1 moves a rule on an
// OFF account to RULES_CARRIER (RULES_LIST_ONLY=1 just prints the accounts the carrier dropdown offers).
// RULES_DUMP=1 prints the list page and each rule's form (aria) to see what the store really has.
import type { Page } from '@playwright/test';
import PackagingSettingsPage from '@pages/orders/shipping/packaging';
import { test, app, type Capture } from './fixtures';

const wait = (page: Page, ms: number) => page.waitForTimeout(ms);
const ON = process.env.RULES_CARRIER ?? '';
const OFF = (process.env.RULES_OFF ?? '').split(',').map(s => s.trim()).filter(Boolean);
const APPLY = process.env.RULES_APPLY === '1';

async function openList(cap: Capture, kind: 'rates' | 'labels') {
  await cap.openApp();
  await new PackagingSettingsPage(cap.page).searchInMenuAndClickOnIt(kind === 'rates' ? 'Rate Automation' : 'Setup');
  await app(cap.page).getByRole('heading', { name: kind === 'rates' ? /Rates Automation/i : /Automation Rules/i }).first().waitFor({ timeout: 20_000 });
  await wait(cap.page, 2500);
}

for (const kind of ['rates', 'labels'] as const) {
  test(`switch ${kind} rules`, async ({ cap }) => {
    test.skip(!ON, 'set RULES_CARRIER');
    test.setTimeout(40 * 60_000);
    const f = app(cap.page);
    await openList(cap, kind);
    const n = await f.getByRole('button', { name: /^Edit$/i }).count();
    console.log(`${kind}: ${n} rules listed`);
    if (process.env.RULES_DUMP) console.log(await f.locator('body').innerText());
    const from = Number(process.env.RULES_FROM ?? 0);   // skip rows already reported
    for (let i = from; i < n; i++) {
      if (i) {
        // back to the list inside the app (fast); reload the app only if that fails
        await f.locator('body').evaluate(() => history.back()).catch(() => {});
        const listed = await f.getByRole('button', { name: /^Edit$/i }).nth(i).waitFor({ timeout: 10_000 }).then(() => true, () => false);
        if (!listed) await openList(cap, kind);
        await wait(cap.page, 1500);
      }
      await f.getByRole('button', { name: /^Edit$/i }).nth(i).click({ timeout: 10_000 });
      const action = f.getByText(/Action Details/i).first();
      await action.waitFor({ timeout: 20_000 });
      await wait(cap.page, 2500);
      if (process.env.RULES_DUMP) console.log(await f.locator('body').ariaSnapshot());
      const card = await action.locator('xpath=ancestor::*[.//*[contains(@class,"Select")]][1]').innerText().catch(() => '');
      const carrier = card.split('\n').map(s => s.trim()).filter(s => s && !/Action Details|Add Action|Add Carrier|Shipper From|^ALL$|^×$/i.test(s)).slice(0, 3).join(' | ');
      // rate rules: checkbox "Enable"; label rules: "Disable to skip this rule on imported orders"
      const box = f.getByRole('checkbox', { name: /Enable|skip this rule/i }).first();
      const active = await box.isChecked({ timeout: 5_000 });
      const exact = (name: string) => new RegExp(`(^|\\n)\\s*${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*(\\n|$)`).test(card);
      // RULES_SET_CARRIER=1: a rule on an OFF account is moved to the RULES_CARRIER account and turned on
      // (a store may have ONE rule per list, pointing at the wrong account of the carrier)
      if (process.env.RULES_SET_CARRIER === '1' && !exact(ON) && OFF.some(exact)) {
        const item = f.getByRole('listitem').filter({ hasText: 'Add Carrier/Service' }).first();
        const sel = item.getByRole('combobox').first();
        await sel.scrollIntoViewIfNeeded({ timeout: 5_000 }).catch(() => {});
        await sel.click({ force: true, timeout: 5_000 });
        await wait(cap.page, 1500);
        console.log(`${kind} #${i}: carrier options: ${(await f.getByRole('listbox').first().innerText().catch(() => '?')).replace(/\n/g, ' | ')}`);
        if (process.env.RULES_LIST_ONLY) continue;
        await f.getByRole('option', { name: ON, exact: true }).first().click({ timeout: 10_000 });
        await wait(cap.page, 1500);
        const now = await item.innerText();
        console.log(`${kind} #${i}: carrier set -> ${now.replace(/\s+/g, ' ')}`);
        if (!new RegExp(`(^|\\n)\\s*${ON}\\s*(\\n|$)`).test(now)) throw new Error(`${kind} #${i}: carrier not set`);
        if (!(await box.isChecked())) {
          await box.scrollIntoViewIfNeeded({ timeout: 5_000 }).catch(() => {});
          await box.click({ force: true, timeout: 5_000 }).catch(() => box.evaluate((el: HTMLElement) => el.click()));
          await wait(cap.page, 800);
        }
        if (!APPLY) { console.log(`${kind} #${i}: not saved (report only)`); continue; }
        await f.getByRole('button', { name: /update rule/i }).first().click({ timeout: 10_000 });
        await wait(cap.page, 4000);
        console.log(`${kind} #${i}: saved (carrier ${ON}, active ${await box.isChecked().catch(() => '?')})`);
        continue;
      }
      const want = exact(ON) ? true : OFF.some(exact) ? false : active;
      console.log(`${kind} #${i}: carrier "${carrier}", active ${active}${want !== active ? ` -> ${want}${APPLY ? '' : ' (report only)'}` : ''}`);
      if (want === active || !APPLY) continue;
      // the checkbox can sit outside the iframe's viewport: scroll it in, else click it in the DOM
      await box.scrollIntoViewIfNeeded({ timeout: 5_000 }).catch(() => {});
      await box.click({ force: true, timeout: 5_000 }).catch(() => box.evaluate((el: HTMLElement) => el.click()));
      await wait(cap.page, 800);
      if (await box.isChecked() !== want) throw new Error(`${kind} #${i}: checkbox did not change`);
      await f.getByRole('button', { name: /update rule/i }).first().click({ timeout: 10_000 });
      await wait(cap.page, 4000);
      console.log(`${kind} #${i}: saved (active ${want})`);
    }
  });
}
