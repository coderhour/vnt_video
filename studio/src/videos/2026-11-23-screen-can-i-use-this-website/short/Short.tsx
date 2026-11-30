// "Screen Time, Planned" short #4 "Can I Use This Website?" (1080x1920, ~31 s): "Mom, can I use this website? It's for my
// science project!" -> what Vantee is (the kid's planner) -> the parent's "Allowed websites" card -> its "Allowlist websites"
// dialog: spaceplace.nasa.gov typed, Learning tag -> Allowed websites (3) + "Only the websites in this list can be accessed in
// Vantee's browser." -> the kid plans "Science project" as Learning in Vantee Browser at 4:00 PM -> his browser home lists the
// allowed sites (NASA Space Place among them) -> end card.
// Every screen is a real 2x iPad-size capture of the fictional demo family "website" (Sarah, Leo) on local dev, with the
// vantee_browser flag on for that family (tools/screen_demo/shots/can-i-use-this-website.{exs,mjs}). Only Vantee's own screens
// are shown, never the third-party site. Shared pieces come from the pilot (short #1).
import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import { BALOO, Backdrop, T, makeFilm, type Seg } from '../../2026-11-18-brand-film-90s/film';
import { NUNITO } from '../../../lib/fonts';
import { MUSIC, SFX, Sfx } from '../../../lib/Short';
import { EASE, mix, ramp, softShadow } from '../../2026-11-06-vantee-intro/polish';
import { EndCard, IPad, SeriesTag } from '../../2026-11-23-screen-five-more-minutes/short/Short';

export const SLUG = '2026-11-23-screen-can-i-use-this-website';
const src = (f: string) => staticFile(`${SLUG}/img/${f}.png`);
const two = (a: string, b: string): Seg[] => [a, '\n', { t: b, accent: true }];

/** The hook: the kid asks for a site for a science project; the site's address pops up as a chip. */
const SAY = [
  { t: 'Mom, can I use this website?', at: 0 },
  { t: "It's for my science project!", at: 40 },
];
const Bubbles: React.FC = () => {
  const fr = useCurrentFrame();
  const chip = ramp(fr, 74, 14, EASE.overshoot);
  return (
    <div style={{ width: 860, display: 'flex', flexDirection: 'column', gap: 30 }}>
      {SAY.map((b, i) => <Sfx key={i} at={b.at} src={SFX.click} volume={0.35} />)}
      <Sfx at={74} src={SFX.click} volume={0.3} />
      <div style={{ alignSelf: 'center', fontFamily: NUNITO, fontWeight: 900, fontSize: 46, color: T.g800, background: '#fff', borderRadius: 999, padding: '8px 32px', boxShadow: softShadow(10, { color: '#05472f' }), marginBottom: 10 }}>
        🕓 {fr < 60 ? '3:41' : '3:42'} PM
      </div>
      {SAY.map((b, i) => {
        const p = ramp(fr, b.at, 14, EASE.overshoot);
        if (p <= 0) return null;
        return (
          <div key={i} style={{ alignSelf: 'flex-start', maxWidth: 840, opacity: Math.min(1, p), transform: `translateY(${(1 - p) * 30}px) scale(${mix(0.85, 1, p)})`, transformOrigin: 'left bottom' }}>
            <div style={{ fontFamily: NUNITO, fontWeight: 900, fontSize: 58, color: T.ink, background: '#fff', padding: '22px 36px', borderRadius: 38, borderBottomLeftRadius: 8, boxShadow: softShadow(14, { color: '#05472f' }) }}>{b.t}</div>
            <div style={{ fontFamily: NUNITO, fontWeight: 800, fontSize: 28, color: T.sub, marginTop: 6 }}>Kid</div>
          </div>
        );
      })}
      {chip > 0 && (
        <div style={{ alignSelf: 'center', marginTop: 20, fontFamily: NUNITO, fontWeight: 900, fontSize: 50, color: '#fff', background: T.g500, borderRadius: 999, padding: '16px 40px', boxShadow: softShadow(14, { color: '#05472f' }), opacity: Math.min(1, chip), transform: `scale(${mix(0.7, 1, chip)})` }}>
          🌐 spaceplace.nasa.gov
        </div>
      )}
    </div>
  );
};

/** Payoff motion: the family's three allowed sites (as listed in the real dialog) drop into a list, each ticked. */
const SITES = ['coolmathgames.com', 'khanacademy.org', 'spaceplace.nasa.gov'];
const AllowList: React.FC<{ out: number }> = ({ out }) => {
  const fr = useCurrentFrame();
  const o = 1 - ramp(fr, out, 8, EASE.smooth);
  return (
    <div style={{ width: 860, padding: '40px 44px', borderRadius: 48, background: '#fff', boxShadow: softShadow(30, { color: '#05472f' }), display: 'flex', flexDirection: 'column', gap: 22, opacity: o }}>
      <div style={{ fontFamily: NUNITO, fontWeight: 900, fontSize: 44, color: T.sub }}>Allowed websites</div>
      {SITES.map((s, i) => {
        const at = 4 + i * 10;
        const p = ramp(fr, at, 14, EASE.overshoot);
        const last = i === SITES.length - 1;
        return (
          <div key={s} style={{ display: 'flex', alignItems: 'center', gap: 22, opacity: Math.min(1, p), transform: `translateY(${(1 - p) * -40}px)` }}>
            <Sfx at={at} src={SFX.click} volume={0.25} />
            <div style={{ width: 64, height: 64, borderRadius: 32, background: T.g500, color: '#fff', fontSize: 40, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: NUNITO }}>✓</div>
            <div style={{ fontFamily: NUNITO, fontWeight: 900, fontSize: 54, color: last ? T.g500 : T.ink }}>{s}</div>
          </div>
        );
      })}
    </div>
  );
};

export const Short = makeFilm({
  hook: { size: 100, head: two('Can I use', 'this website?'), view: Bubbles },
  // What Vantee is: the kid's own "Plan my screen time" dialog
  intro: { size: 88, head: two('Kids plan their', 'own screen time.'), view: () => (
    <IPad img={src('kid-plan-filled')} cam={[{ at: 20, x: 700, y: 400, z: 1.6 }, { at: 80, x: 1180, y: 820, z: 1.05 }]}
      hl={[{ rect: [180, 135, 400, 72], at: 34 }]} />
  ) },
  // Parent: the "Allowed websites (2)" card and its Edit control, then the "Allowlist websites" dialog: host typed, Learning tag
  add: { size: 88, head: two('Add it to', 'Allowed websites.'), view: () => {
    const fr = useCurrentFrame();
    const swap = 44;
    return fr < swap
      ? <IPad img={src('parent-screen')} cam={[{ at: 4, x: 1800, y: 860, z: 1.7 }]}
          hl={[{ rect: [1445, 672, 800, 74], at: 14 }]} />
      : <IPad img={src('dialog-filled')} start={swap - 6} cam={[{ at: swap - 6, x: 1180, y: 640, z: 1.15 }]}
          hl={[{ rect: [206, 583, 1736, 87], at: swap + 8 }, { rect: [298, 703, 180, 70], at: swap + 40, pill: true }]} />;
  } },
  // Added: "Allowed websites (3)", the dialog's own rule line, the new row with "Homework & Learning"
  only: { size: 88, head: two('Only these sites', 'open.'), view: () => (
    <IPad img={src('dialog-added')} cam={[{ at: 0, x: 1180, y: 640, z: 1.15 }, { at: 8, x: 900, y: 800, z: 1.5 }]}
      hl={[{ rect: [200, 818, 1410, 52], at: 22 }, { rect: [205, 1012, 912, 123], at: 62 }]} />
  ) },
  // Kid: "Science project", Learning, Vantee Browser, 4:00 PM; then the item on his timeline (4:00 - 4:30 PM)
  plan: { size: 88, head: two('His science time,', 'planned.'), view: () => {
    const fr = useCurrentFrame();
    const swap = 92;
    return fr < swap
      ? <IPad img={src('kid-plan-filled')} cam={[{ at: 4, x: 1600, y: 560, z: 1.75 }]}
          hl={[{ rect: [1215, 279, 927, 101], at: 10 }, { rect: [1700, 415, 174, 70], at: 34, pill: true }, { rect: [1215, 567, 927, 102], at: 52 }, { rect: [1215, 704, 927, 101], at: 70 }]} />
      : <IPad img={src('kid-plan-after')} start={swap - 4} cam={[{ at: swap - 4, x: 720, y: 560, z: 1.9 }]}
          hl={[{ rect: [321, 526, 803, 83], at: swap + 6 }]} />;
  } },
  // Payoff: the allowed list drops in, then the real proof: his browser home, "Pick a website", the allowed sites only
  pick: { size: 88, head: two('His browser:', 'your list.'), view: () => {
    const fr = useCurrentFrame();
    const swap = 46;
    return fr < swap
      ? <AllowList out={swap - 8} />
      : <div>
          <Sfx at={swap} src={SFX.whoosh} volume={0.5} />
          <IPad img={src('kid-browser-home')} start={swap} cam={[{ at: swap - 10, x: 1165, y: 380, z: 1.95 }]}
            hl={[{ rect: [560, 498, 1213, 152], at: swap + 16 }]} />
        </div>;
  } },
  end: { full: () => <EndCard question={two('New website?', 'Who says yes?')} /> },
}, true, '', <SeriesTag />, { src: MUSIC, volume: 0.07 });

/** Cover (1080x1920): the hook, the answer, the real dialog with the new site and its rule line, App Store badge. */
export const ShortCover: React.FC = () => (
  <AbsoluteFill style={{ fontFamily: NUNITO }}>
    <Backdrop />
    <div style={{ position: 'absolute', left: 50, top: 200 }}><SeriesTag /></div>
    <div style={{ position: 'absolute', left: 40, width: 1000, top: 320, textAlign: 'center', fontFamily: BALOO, fontWeight: 800, fontSize: 118, lineHeight: 1.02, color: T.g800 }}>
      “Can I use<br />this website?”
    </div>
    <div style={{ position: 'absolute', left: 40, width: 1000, top: 600, textAlign: 'center', fontFamily: BALOO, fontWeight: 800, fontSize: 76, lineHeight: 1.05, color: T.g500 }}>
      Add it to the list.
    </div>
    <div style={{ position: 'absolute', left: 40, top: 800, width: 1000, display: 'flex', justifyContent: 'center' }}>
      <IPad img={src('dialog-added')} start={-100} cam={[{ at: -100, x: 900, y: 800, z: 1.5 }]} />
    </div>
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 1560, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 36 }}>
      <Img src={staticFile('brand/app-store-badge.svg')} style={{ height: 100 }} />
    </div>
  </AbsoluteFill>
);
