// Short #5 "What Did They Do Today?": Sarah opens Manage screen time (today's pie) and "See full report" for Leo (Today:
// totals, activities, websites, "This report covers time in Vantee only."). Run what-did-they-do-today.exs first.
//   cd /home/brad/code/vnt/assets && node /home/brad/code/vnt_video/tools/screen_demo/shots/what-did-they-do-today.mjs TOKENS OUT
import { t, browser, open, shot, settle } from '../lib.mjs';

const p = await open(t.parent_token, '/family/screen');
await p.waitForSelector('.phx-connected');
await shot(p, 'parent-screen');
await p.click('#screen-full-report');
await p.waitForSelector('#report-totals'); await settle(p);
await p.click('#range-today'); await settle(p);
await shot(p, 'report-today');
await p.locator('#report-sites').scrollIntoViewIfNeeded(); await settle(p);
await p.evaluate(() => document.querySelector('#coverage-note')?.scrollIntoView({ block: 'end' })); await settle(p);
await shot(p, 'report-sites');
await browser.close();
