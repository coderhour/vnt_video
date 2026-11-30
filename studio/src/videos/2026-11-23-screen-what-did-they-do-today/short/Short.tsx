// "Screen Time, Planned" short #5 "What Did They Do Today?" (1080x1920, ~31 s): the parent asks, the kid says "Stuff." ->
// what Vantee is -> today's pie on Manage screen time (the pie builds from the real minutes, then the real panel) -> the
// full report (activities + websites in minutes) -> sites, not pages + "This report covers time in Vantee only." -> end card.
// Every screen is a real 2x capture of the fictional demo family (Sarah, Leo; seed key `report`) on local dev. Leo's day
// (YouTube 15, Browser learning 28 = Khan Academy 20 + Nat Geo Kids 8, Browser fun 10 = Cool Math Games) is recorded as
// sittings + site visits: tools/screen_demo/shots/what-did-they-do-today.{exs,mjs}. Shared pieces come from the pilot.
import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import { BALOO, Backdrop, T, makeFilm, type Seg } from '../../2026-11-18-brand-film-90s/film';
import { NUNITO } from '../../../lib/fonts';
import { MUSIC, SFX, Sfx } from '../../../lib/Short';
import { EASE, mix, ramp, softShadow } from '../../2026-11-06-vantee-intro/polish';
import { EndCard, IPad, SeriesTag } from '../../2026-11-23-screen-five-more-minutes/short/Short';

export const SLUG = '2026-11-23-screen-what-did-they-do-today';
const src = (f: string) => staticFile(`${SLUG}/img/${f}.png`);
const two = (a: string, b: string): Seg[] => [a, '\n', { t: b, accent: true }];

// Capture px (2360x1640).
const PIE_HEAD: [number, number, number, number] = [95, 370, 1215, 60]; // "Screen time used today" ... "See full report"
const LEGEND: [number, number, number, number] = [740, 478, 565, 345];
const ACTIVITIES: [number, number, number, number] = [519, 540, 1450, 252];
const SITES: [number, number, number, number] = [519, 1074, 1450, 350];
const HOSTS: [number, number, number, number][] = [[519, 1125, 330, 34], [519, 1255, 245, 34], [519, 1385, 320, 34]];
const NOTE: [number, number, number, number] = [470, 1546, 620, 84]; // the note's icon + text

/** Evening question, one-word answer. Pops + a tick per bubble; the clock runs on. */
const LOOP = [
  { t: 'What did you do on screens today?', kid: false, at: 0, clock: '7:30' },
  { t: 'Stuff.', kid: true, at: 46, clock: '7:31' },
];
const Hook: React.FC = () => {
  const fr = useCurrentFrame();
  const n = LOOP.filter((b) => fr >= b.at).length;
  return (
    <div style={{ width: 860, display: 'flex', flexDirection: 'column', gap: 26 }}>
      {LOOP.map((b, i) => <Sfx key={i} at={b.at} src={SFX.click} volume={0.35} />)}
      <div style={{ alignSelf: 'center', fontFamily: NUNITO, fontWeight: 900, fontSize: 46, color: T.ink, background: '#fff', borderRadius: 999, padding: '8px 32px', boxShadow: softShadow(10, { color: '#05472f' }), marginBottom: 10, transform: `scale(${1 + 0.08 * Math.max(0, 1 - (fr - LOOP[n - 1].at) / 8)})` }}>
        🕢 {LOOP[n - 1].clock} PM
      </div>
      {LOOP.slice(0, n).map((b, i) => {
        const p = ramp(fr, b.at, 14, EASE.overshoot);
        return (
          <div key={i} style={{ alignSelf: b.kid ? 'flex-start' : 'flex-end', maxWidth: 760, opacity: Math.min(1, p), transform: `translateY(${(1 - p) * 30}px) scale(${mix(0.85, 1, p)})`, transformOrigin: b.kid ? 'left bottom' : 'right bottom' }}>
            <div style={{ fontFamily: NUNITO, fontWeight: 900, fontSize: 58, color: b.kid ? T.ink : '#fff', background: b.kid ? '#fff' : T.lilac, padding: '22px 36px', borderRadius: 38, borderBottomLeftRadius: b.kid ? 8 : 38, borderBottomRightRadius: b.kid ? 38 : 8, boxShadow: softShadow(14, { color: b.kid ? '#05472f' : '#3b2a99' }) }}>{b.t}</div>
            <div style={{ fontFamily: NUNITO, fontWeight: 800, fontSize: 28, color: T.sub, marginTop: 6, textAlign: b.kid ? 'left' : 'right' }}>{b.kid ? 'Kid' : 'Parent'}</div>
          </div>
        );
      })}
    </div>
  );
};

/** Leo's real minutes today (the panel's legend), drawn slice by slice with a tick each. Colors = the app's legend. */
const SLICES = [
  { label: 'YouTube', min: 15, color: '#10c07c' },
  { label: 'Browser · fun', min: 10, color: '#38cdfb' },
  { label: 'Browser · learning', min: 28, color: '#557ee0' },
  { label: 'Fun time left', min: 20, color: '#d3dcd5' },
];
const PieBuild: React.FC<{ from: number }> = ({ from }) => {
  const fr = useCurrentFrame();
  const total = SLICES.reduce((s, x) => s + x.min, 0);
  const r = 200, c = 2 * Math.PI * r;
  let acc = 0;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 30 }}>
      {SLICES.map((_, i) => <Sfx key={i} at={from + i * 9} src={SFX.click} volume={0.25} />)}
      <svg width={520} height={520} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={260} cy={260} r={r} stroke="#eef2ef" strokeWidth={110} fill="none" />
        {SLICES.map((s, i) => {
          const p = ramp(fr, from + i * 9, 12, EASE.smooth);
          const len = (c * s.min) / total;
          const el = <circle key={i} cx={260} cy={260} r={r} stroke={s.color} strokeWidth={110} fill="none" strokeDasharray={`${len * p} ${c}`} strokeDashoffset={-acc} />;
          acc += len;
          return el;
        })}
      </svg>
      <div style={{ display: 'grid', gridTemplateColumns: 'auto auto', columnGap: 40, rowGap: 10 }}>
        {SLICES.map((s, i) => {
          const p = ramp(fr, from + i * 9, 10, EASE.out);
          return (
            <React.Fragment key={i}>
              <div style={{ opacity: p, fontFamily: NUNITO, fontWeight: 800, fontSize: 42, color: T.ink, display: 'flex', alignItems: 'center', gap: 16 }}>
                <span style={{ width: 30, height: 30, borderRadius: 8, background: s.color, display: 'inline-block' }} />{s.label}
              </div>
              <div style={{ opacity: p, fontFamily: BALOO, fontWeight: 800, fontSize: 46, color: T.ink, textAlign: 'right' }}>{s.min} min</div>
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};

export const Short = makeFilm({
  hook: { size: 100, head: two('What did they', 'do today?'), view: Hook },
  // What Vantee is, on the parent's Manage screen time: zoom onto "Screen time used today"
  intro: { size: 88, head: two('Kids plan their', 'own screen time.'), view: () => (
    <IPad img={src('parent-screen')} cam={[{ at: 50, x: 700, y: 560, z: 1.7 }]} hl={[{ rect: PIE_HEAD, at: 72 }]} />
  ) },
  // Payoff motion: the pie builds from Leo's real minutes, then the real panel's pie + legend
  glance: { size: 88, head: two('Today,', 'at a glance.'), view: () => {
    const fr = useCurrentFrame();
    const swap = 64;
    return fr < swap
      ? <div style={{ transform: `scale(${1 - 0.15 * ramp(fr, swap - 10, 10, EASE.smooth)})`, opacity: 1 - ramp(fr, swap - 8, 8, EASE.smooth) }}><PieBuild from={4} /></div>
      : <IPad img={src('parent-screen')} start={swap} cam={[{ at: swap, x: 700, y: 620, z: 1.9 }]} hl={[{ rect: LEGEND, at: swap + 16 }]} />;
  } },
  // "See full report" (Today): activities, then websites, with minutes
  report: { size: 88, head: two('Every activity.', 'Every website.'), view: () => (
    <IPad img={src('report-sites')} cam={[{ at: 8, x: 1240, y: 666, z: 1.55 }, { at: 76, x: 1240, y: 1230, z: 1.55 }]}
      hl={[{ rect: ACTIVITIES, at: 26 }, { rect: SITES, at: 94 }]} />
  ) },
  // Hosts only (no pages), then the report's own label
  note: { size: 88, head: two('Sites, not pages.', 'Time in Vantee only.'), view: () => (
    <IPad img={src('report-sites')} cam={[{ at: 0, x: 900, y: 1300, z: 2.0 }]}
      hl={[...HOSTS.map((h, i) => ({ rect: h, at: 12 + i * 8 })), { rect: NOTE, at: 84 }]} />
  ) },
  end: { full: () => <EndCard question={two('What would you', 'want to see?')} /> },
}, true, '', <SeriesTag />, { src: MUSIC, volume: 0.07 });

/** Cover (1080x1920): series header, the hook, a one-line answer, the real Websites list + coverage note, App Store badge. */
export const ShortCover: React.FC = () => (
  <AbsoluteFill style={{ fontFamily: NUNITO }}>
    <Backdrop />
    <div style={{ position: 'absolute', left: 50, top: 200 }}><SeriesTag /></div>
    <div style={{ position: 'absolute', left: 40, width: 1000, top: 320, textAlign: 'center', fontFamily: BALOO, fontWeight: 800, fontSize: 132, lineHeight: 1.02, color: T.g800 }}>
      “What did they<br />do today?”
    </div>
    <div style={{ position: 'absolute', left: 40, width: 1000, top: 620, textAlign: 'center', fontFamily: BALOO, fontWeight: 800, fontSize: 84, lineHeight: 1.05, color: T.g500 }}>
      Every site, in minutes.
    </div>
    <div style={{ position: 'absolute', left: 40, top: 800, width: 1000, display: 'flex', justifyContent: 'center' }}>
      <IPad img={src('report-sites')} start={-100} cam={[{ at: -100, x: 1240, y: 1300, z: 1.5 }]} hl={[{ rect: SITES, at: -100 }]} />
    </div>
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 1560, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 36 }}>
      <Img src={staticFile('brand/app-store-badge.svg')} style={{ height: 100 }} />
    </div>
  </AbsoluteFill>
);
