// Fun Math short "Who stole the gold bucket?" (1080x1920, short-only), shared by the EN short (./Short.tsx) and the zh cut
// (../../2027-01-01-snail-bucket-thief-zh/short/Short.tsx): text in T, scene timing from at(). Question math_fun_facts:m-011.
// It IS case 1 of Vantee's free detective game (vantee.ai/detective), told as a puzzle with the game's own art (./art.ts);
// the game is named only by the small line of the `end` scene (EN only: no links in the China cut).
// hook/think/end = the same line-up (loop); clue/aha = the well, one trip drawn step by step; reveal = the game's catch.
import React from 'react';
import { AbsoluteFill, Audio, Sequence, interpolateColors, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, pop, range } from '../../../lib/anim';
import { at, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { NUNITO, ZH_FONT } from '../../../lib/fonts';
import { CommentBubble, MUSIC, PushIn, SFX, Sfx, ShortFrame, choicePulse } from '../../../lib/Short';
import { C } from '../../../lib/theme';
import { Confetti, Text } from '../../../lib/ui';
import { ART } from './art';

export type Lang = 'en' | 'zh';
const T = {
  en: {
    badge: 'Fun Math', guess: 'Comment your suspect!', share: 'Case closed!', q: 'Who stole the gold bucket?',
    card: 'Thief’s number = the day the snail gets out', well: '10-foot well', up: 'up 3', down: 'down 2',
    day: (n: number) => `Day ${n}: up 3 feet`, night: (n: number) => `Night ${n}: down 2 feet`, count: (n: number) => `Night ${n}`, start: '10-foot well', out: 'Day 8: it’s out!',
    rule: 'Up 3, down 2', perDay: '1 foot a day?', nights: '7 nights = 7 feet', caught: 'Caught!', no: ['Forgot the nights', 'Already out!'],
    deep: '100-foot well', b1: '97 nights → 97 feet', b2: '+ 3 feet → out!', b3: 'Day 98', b4: 'Day 100',
    more: 'This was case 1 of 26. Play them free:', url: 'vantee.ai/detective',
  },
  zh: {
    badge: '趣味数学', guess: '评论你的嫌疑人！', share: '转发考考朋友！', q: '谁偷了金水桶？',
    card: '蜗牛第几天爬出来，\n小偷就是几号', well: '井深10英尺', up: '爬3', down: '滑2',
    day: (n: number) => `第${n}天：往上爬3英尺`, night: (n: number) => `第${n}晚：滑下2英尺`, count: (n: number) => `第${n}晚`, start: '井深10英尺', out: '第8天：出来了！',
    rule: '爬3，滑2', perDay: '一天1英尺？', nights: '7个晚上 = 7英尺', caught: '抓到了！', no: ['忘了晚上', '早就出来了'],
    deep: '井深100英尺', b1: '97个晚上 → 97英尺', b2: '再爬3英尺 → 出来！', b3: '第98天', b4: '第100天',
    more: '', url: '',
  },
};
const LangCtx = React.createContext<Lang>('en');
const useT = () => T[React.useContext(LangCtx)];

const CHIME_SRC = staticFile('brand/sfx/fs-817466.mp3'); // shared chime (Freesound CC0)
const INK = '#042f1f';
const SKY = '#ffd9b8';
const NIGHT = '#33406b';
const GOLD = '#f9c56c';

type Mood = 'happy' | 'nervous' | 'shock';
const Art: React.FC<{ html: string; x: number; y: number; w: number; h: number; style?: React.CSSProperties }> = ({ html, x, y, w, h, style }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, ...style }} dangerouslySetInnerHTML={{ __html: html.replace('<svg ', `<svg width="${w}" height="${h}" `) }} />
);
const Suspect: React.FC<{ j: 0 | 1 | 2; mood: Mood; x: number; y: number; w: number; style?: React.CSSProperties }> = ({ j, mood, x, y, w, style }) => (
  <Art html={ART[`s${j}_${mood}`]} x={x} y={y} w={w} h={w * 1.34} style={style} />
);

/** Snail facing right; (x, y) = the middle of its foot. */
const Snail: React.FC<{ x: number; y: number; s?: number; tilt?: number }> = ({ x, y, s = 1, tilt = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${s})`}>
    <path d="M-44 0 Q-30 -12 0 -12 L22 -12 Q30 -14 30 -32 Q30 -46 42 -46 Q56 -46 55 -30 Q53 0 34 0 Z" fill="#ffe2a8" stroke={INK} strokeWidth={3} />
    <path d="M38 -44 L34 -62 M48 -44 L53 -61" stroke={INK} strokeWidth={4} strokeLinecap="round" />
    <circle cx={34} cy={-63} r={5} fill={INK} /><circle cx={53} cy={-62} r={5} fill={INK} />
    <path d="M44 -24 Q49 -20 53 -25" fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" />
    <circle cx={-6} cy={-36} r={30} fill={C.violet} stroke={INK} strokeWidth={3} />
    <path d="M-6 -36 q7 -7 11 2 q0 13 -14 12 q-15 -4 -12 -19 q7 -15 25 -9" fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round" />
  </g>
);

const Sun: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 100 100"><g stroke="#f59f0a" strokeWidth={9} strokeLinecap="round">{range(8).map((i) => <path key={i} d="M50 8v10" transform={`rotate(${i * 45} 50 50)`} />)}</g><circle cx={50} cy={50} r={24} fill="#ffcf4a" /></svg>
);
const Moon: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 100 100"><path d="M62 12 A40 40 0 1 0 88 66 A32 32 0 0 1 62 12 Z" fill="#8fa2e8" /></svg>
);

const Bricks: React.FC<{ y: number }> = ({ y }) => (
  <div style={{ position: 'absolute', left: 0, top: y, width: 1080, height: 1920 - y, background: '#56646d' }}>
    <svg width={1080} height={1920 - y}><path d={range(Math.ceil((1920 - y) / 80)).map((r) => `M0 ${r * 80}H1080` + range(8).map((c) => `M${c * 160 + (r % 2) * 80} ${r * 80}v80`).join('')).join('')} stroke="#48545c" strokeWidth={8} /></svg>
  </div>
);

const FunChip: React.FC = () => (
  <div style={{ position: 'absolute', left: 0, width: 1080, top: 280, display: 'flex', justifyContent: 'center' }}>
    <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '8px 40px', fontSize: 48, fontWeight: 900 }}>{useT().badge}</div>
  </div>
);

// ---------- the line-up: hook, think, end and the cover ----------
const SX = [50, 345, 640];
const LineUp: React.FC<{ scale?: (i: number) => number; mood?: Mood; crawl?: number }> = ({ scale = () => 1, mood = 'nervous', crawl = 0 }) => {
  const t = useT();
  const zh = React.useContext(LangCtx) === 'zh';
  return (
    <AbsoluteFill style={{ background: SKY }}>
      <Art html={ART.bg} x={0} y={520} w={1080} h={540} />
      <Bricks y={1030} />
      <div style={{ position: 'absolute', left: 0, top: 1020, width: 1080, height: 26, background: '#a3b1ba' }} />
      <FunChip />
      <Text x={540} y={375} w={1000} size={zh ? 112 : 92} weight={900} align="center" color={INK} style={{ lineHeight: 1.05 }}>{t.q}</Text>
      <svg width={84} height={96} viewBox="0 -4 44 54" style={{ position: 'absolute', left: zh ? 498 : 730, top: zh ? 510 : 468, rotate: '10deg' }} dangerouslySetInnerHTML={{ __html: ART.bucket }} />
      {([0, 1, 2] as const).map((j) => <Suspect key={j} j={j} mood={mood} x={SX[j]} y={651} w={276} style={{ scale: String(scale(j)), transformOrigin: 'bottom center' }} />)}
      <svg width={1080} height={1920} style={{ position: 'absolute', left: 0, top: 0 }}><Snail x={130 + crawl} y={1116} s={1.05} /></svg>
      <div style={{ position: 'absolute', left: 60, top: 1114, width: 860, height: 206, boxSizing: 'border-box', background: '#fff', borderRadius: 32, border: `6px solid ${GOLD}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8, color: INK }}>
        <div style={{ whiteSpace: 'pre-line', fontSize: zh ? 50 : 52, fontWeight: 900, textAlign: 'center', lineHeight: 1.08, width: 800, textWrap: 'balance' }}>{zh ? t.card.replace('\n', '') : t.card}</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 48, fontWeight: 800, whiteSpace: 'nowrap' }}>
          <span>{t.well}</span><Sun size={56} /><span>{t.up}</span><Moon size={48} /><span>{t.down}</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const SETTLE = 4;
const Hook: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <PushIn frames={30} origin="540px 840px"><LineUp scale={(i) => 0.92 + 0.08 * pop(f, SETTLE * i)} crawl={f * (90 / scene.frames)} /></PushIn>
      <Sfx at={0} src={SFX.whoosh} volume={0.2} />
      {[0, 1, 2].map((i) => <Sfx key={i} at={SETTLE * i} src={SFX.click} volume={0.3} />)}
    </>
  );
};
const Think: SceneComponent = () => {
  const f = useCurrentFrame();
  return (
    <>
      <LineUp scale={(i) => choicePulse(f, i)} crawl={90 + f / 2} />
      <CommentBubble text={useT().guess} choices={3} y={585} />
    </>
  );
};

// ---------- the well ----------
const FT = 64;
const Y = (h: number) => 1290 - h * FT;
const X = (k: number) => 205 + k * 44;
/** Height after k half-days: up 3 by day, down 2 by night. */
const H = range(16).map((k) => (k % 2 ? (k - 1) / 2 + 3 : k / 2));

const Well: React.FC<{ k: number; sign?: string; mood: [Mood, Mood, Mood]; focus?: number; focusOn?: number; tag?: string; tagOn?: number; tagY?: number; mark7?: number; fast?: boolean }> = ({ k, sign, mood, focus, focusOn = 0, tag, tagOn = 0, tagY = 760, mark7 = 0, fast = false }) => {
  const t = useT();
  const i = Math.min(15, Math.floor(k));
  const u = k - i;
  const h = i < 15 ? H[i] + (H[i + 1] - H[i]) * u : 10;
  const x = X(Math.min(15, k));
  const moving = u > 0 ? i + 1 : i; // the half-day being walked (or just finished)
  // 1 = night; fades over the first 30% of a half-day
  const isNight = (n: number) => (n > 0 && n % 2 === 0 ? 1 : 0);
  const dark = fast ? 1 : u > 0 ? isNight(i) + (isNight(i + 1) - isNight(i)) * Math.min(1, u / 0.3) : isNight(i);
  const n = Math.ceil(moving / 2);
  const text = sign ?? (k === 0 ? t.start : k >= 15 ? t.out : moving % 2 ? t.day(n) : t.night(n));
  const pts = [...range(i + 1).map((j) => [X(j), Y(H[j])]), [x, Y(h)]];
  return (
    <AbsoluteFill style={{ background: interpolateColors(dark, [0, 1], [SKY, NIGHT]) }}>
      <div style={{ position: 'absolute', left: 0, top: 560, width: 1080, height: 100, background: interpolateColors(dark, [0, 1], ['#4d8f4a', '#2b5442']) }} />
      <div style={{ position: 'absolute', left: 930, top: 300, opacity: 1 - dark }}><Sun size={130} /></div>
      <div style={{ position: 'absolute', left: 940, top: 305, opacity: dark }}><Moon size={110} /></div>
      {([0, 1, 2] as const).map((j) => (
        <Suspect key={j} j={j} mood={mood[j]} x={90 + j * 270} y={268} w={165} style={{ opacity: focus != null && focus !== j ? 1 - 0.6 * focusOn : 1, scale: String(focus === j ? 1 + 0.14 * focusOn : 1), transformOrigin: 'bottom center' }} />
      ))}
      <Bricks y={650} />
      <div style={{ position: 'absolute', left: 160, top: 650, width: 760, height: 676, background: '#26323a' }} />
      <svg width={1080} height={1920} style={{ position: 'absolute', left: 0, top: 0 }}>
        {range(11).map((m) => (
          <g key={m}>
            <path d={`M160 ${Y(m)}H920`} stroke={m === 10 ? GOLD : m === 7 && mark7 > 0 ? '#5dff9b' : '#4c5d67'} strokeWidth={m === 10 ? 8 : m === 7 ? 3 + 5 * mark7 : 3} />
            <rect x={62} y={Y(m) - 27} width={84} height={54} rx={14} fill={m === 7 && mark7 > 0 ? '#5dff9b' : '#fff'} />
            <text x={104} y={Y(m) + 16} textAnchor="middle" fontSize={46} fontWeight={900} fill={INK}>{m}</text>
          </g>
        ))}
        <path d={`M${pts.map((p) => p.join(' ')).join('L')}`} fill="none" stroke={GOLD} strokeWidth={9} strokeLinejoin="round" strokeLinecap="round" />
        {range(Math.floor(i / 2) + 1).slice(1).map((d) => <circle key={d} cx={X(d * 2)} cy={Y(d)} r={11} fill="#8fa2e8" stroke="#fff" strokeWidth={4} />)}
        <Snail x={x} y={Y(h) - 2} s={1.15} tilt={u > 0 ? (moving % 2 ? -18 : 12) * Math.sin(u * Math.PI) : 0} />
      </svg>
      <div style={{ position: 'absolute', left: 60, top: 506, width: 860, display: 'flex', justifyContent: 'center' }}>
        <div style={{ background: '#7a4a22', border: '6px solid #4d2c11', borderRadius: 20, padding: '4px 36px', fontSize: 58, fontWeight: 900, color: GOLD, whiteSpace: 'nowrap' }}>{text}</div>
      </div>
      {tag && tagOn > 0 && (
        <div style={{ position: 'absolute', left: tagY > 1000 ? 400 : 160, right: 160, top: tagY, display: 'flex', justifyContent: 'center', opacity: Math.min(1, tagOn) }}>
          <div style={{ background: '#fff', color: INK, borderRadius: 28, padding: '12px 30px', fontSize: tagY > 1000 ? 54 : 72, fontWeight: 900, scale: String(tagOn), whiteSpace: 'nowrap' }}>{tag}</div>
        </div>
      )}
    </AbsoluteFill>
  );
};

const Clue: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const up = at(scene, 1, 0.05);
  const down = at(scene, 1, 0.52);
  const l2 = at(scene, 2);
  const k = ease(f, up, 28) + ease(f, down, 28);
  return (
    <>
      <Well k={k} mood={f >= l2 ? ['nervous', 'nervous', 'nervous'] : ['happy', 'happy', 'happy']} />
      {f >= l2 && <ThiefNote start={l2} />}
      <Sfx at={0} src={SFX.whoosh} volume={0.25} />
      <Sfx at={up} src={SFX.click} volume={0.3} />
      <Sfx at={down} src={SFX.click} volume={0.3} />
      <Sfx at={l2} src={SFX.whoosh} volume={0.22} />
    </>
  );
};
const ThiefNote: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 180, width: 720, top: 740, display: 'flex', justifyContent: 'center' }}>
      <div style={{ background: '#fff', color: INK, border: `8px solid ${GOLD}`, borderRadius: 32, padding: '22px 30px', fontSize: 64, fontWeight: 900, lineHeight: 1.1, textAlign: 'center', textWrap: 'balance', whiteSpace: 'pre-line', scale: String(pop(f, start)) }}>{useT().card}</div>
    </div>
  );
};

const Aha: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = useT();
  const walk = at(scene, 1);
  const walkEnd = at(scene, 1, 0.92);
  const last = at(scene, 2, 0.12);
  const step = (walkEnd - walk) / 12;
  const k = 2 + 12 * Math.min(1, Math.max(0, (f - walk) / (walkEnd - walk))) + ease(f, last, 26);
  const tagAt = at(scene, 0, 0.5);
  const out = f >= last + 26;
  const seven = ease(f, walkEnd, 8);
  const focus = ease(f, 4, 10) * fadeTo(f, walk - 4, 0, 10);
  const on7 = f >= walkEnd;
  return (
    <>
      <Well k={k} mood={out ? ['nervous', 'shock', 'nervous'] : ['nervous', 'nervous', f < walk ? 'shock' : 'nervous']} focus={2} focusOn={focus}
        tag={f < walk ? t.perDay : t.nights} tagOn={f < walk ? pop(f, tagAt) : on7 ? pop(f, walkEnd) : 0} mark7={seven} tagY={f < walk ? 760 : 1150} fast={f < last} sign={f < walk ? t.rule : f < last ? t.count(Math.max(1, Math.floor(k / 2 + 1e-6))) : undefined} />
      <Sfx at={0} src={SFX.whoosh} volume={0.25} />
      <Sfx at={tagAt} src={SFX.click} volume={0.3} />
      {range(6).map((i) => <Sfx key={i} at={walk + step * 2 * i} src={SFX.click} volume={0.25} />)}
      <Sfx at={last} src={SFX.whoosh} volume={0.25} />
      <Sfx at={last + 26} src={SFX.click} volume={0.3} />
      <Confetti x={865} y={620} start={last + 26} seed={8} />
      <Sfx at={scene.frames - 12} src={SFX.riser} volume={0.25} />
    </>
  );
};

// ---------- the catch ----------
const Stamp: React.FC<{ x: number; y: number; w?: number; start: number; color: string; size?: number; children: React.ReactNode }> = ({ x, y, w = 430, start, color, size = 46, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', justifyContent: 'center' }}>
      <div style={{ background: color, color: '#fff', border: '6px solid #fff', borderRadius: 22, padding: '8px 26px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', rotate: '-5deg', scale: String(2 - pop(f, start)) }}>{children}</div>
    </div>
  );
};
const Reveal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = useT();
  const hit = at(scene, 0, 0.4);
  const l1 = at(scene, 1);
  const rise = 150 * (1 - pop(f, hit - 6));
  const four = at(scene, 1, 0.05);
  const ten = at(scene, 1, 0.45);
  return (
    <AbsoluteFill style={{ background: SKY }}>
      <div style={{ position: 'absolute', left: 0, top: 960, width: 1080, height: 960, background: '#4d8f4a' }} />
      <Art html={ART.end.replace('<g class="wind">', `<g transform="translate(0 ${rise})">`)} x={0} y={255} w={1080} h={810} />
      <div style={{ position: 'absolute', left: 0, top: 1064, width: 1080, height: 300, background: '#3b7440' }} />
      <Stamp x={270} w={540} y={400} start={hit + 8} color={C.green} size={104}>{t.caught}</Stamp>
      {f >= l1 - 4 && (
        <>
          <Suspect j={0} mood={f >= four ? 'shock' : 'happy'} x={165} y={975} w={200} style={{ scale: String(pop(f, l1 - 4)), transformOrigin: 'bottom center' }} />
          <Suspect j={2} mood={f >= ten ? 'shock' : 'happy'} x={615} y={975} w={200} style={{ scale: String(pop(f, l1)), transformOrigin: 'bottom center' }} />
        </>
      )}
      <Stamp x={50} y={1218} start={four} color={C.red}>{t.no[0]}</Stamp>
      <Stamp x={500} y={1218} start={ten} color={C.red}>{t.no[1]}</Stamp>
      <Sequence from={hit} durationInFrames={60} layout="none"><Audio src={CHIME_SRC} volume={0.3} /></Sequence>
      <Confetti x={540} y={700} start={hit} seed={16} />
      <Sfx at={four} src={SFX.buzz} volume={0.18} />
      <Sfx at={ten} src={SFX.buzz} volume={0.18} />
    </AbsoluteFill>
  );
};

/** 100-foot well, to scale: 97 feet after 97 nights, then the last 3. */
const Bonus: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = useT();
  const hit = at(scene, 0, 0.6);
  const h = 97 * ease(f, 4, Math.max(12, hit - 22)) + 3 * ease(f, hit - 14, 12);
  const y = (v: number) => 1290 - v * 7.6;
  const strike = ease(f, at(scene, 0, 0.88), 10);
  return (
    <AbsoluteFill style={{ background: SKY }}>
      <div style={{ position: 'absolute', left: 0, top: 480, width: 1080, height: 60, background: '#4d8f4a' }} />
      <Bricks y={530} />
      <div style={{ position: 'absolute', left: 190, top: 530, width: 200, height: 780, background: '#26323a' }} />
      <svg width={1080} height={1920} style={{ position: 'absolute', left: 0, top: 0 }}>
        {range(11).map((m) => <g key={m}><path d={`M190 ${y(m * 10)}h200`} stroke={m === 10 ? GOLD : '#4c5d67'} strokeWidth={m === 10 ? 8 : 3} /><text x={172} y={y(m * 10) + 14} textAnchor="end" fontSize={40} fontWeight={900} fill="#fff">{m * 10}</text></g>)}
        <path d={`M290 1290V${y(h)}`} stroke={GOLD} strokeWidth={9} />
        <Snail x={290} y={y(h) - 2} s={1.15} />
      </svg>
      <Text x={540} y={310} w={1000} size={100} weight={900} align="center" color={INK}>{t.deep}</Text>
      <div style={{ position: 'absolute', left: 430, top: 640, width: 490, display: 'flex', flexDirection: 'column', gap: 30, alignItems: 'center', fontWeight: 900, whiteSpace: 'nowrap' }}>
        <div style={{ background: '#fff', color: INK, borderRadius: 24, padding: '14px 24px', fontSize: 46 }}>{t.b1}</div>
        <div style={{ background: '#fff', color: INK, borderRadius: 24, padding: '14px 24px', fontSize: 46, scale: String(pop(f, hit - 14)) }}>{t.b2}</div>
        <div style={{ background: C.green, color: '#fff', borderRadius: 32, padding: '10px 44px', fontSize: 112, scale: String(pop(f, hit)) }}>{t.b3}</div>
        <div style={{ position: 'relative', color: '#fff', fontSize: 72, opacity: ease(f, at(scene, 0, 0.72), 8) }}>{t.b4}<div style={{ position: 'absolute', left: -12, top: '50%', height: 12, width: `calc((100% + 24px) * ${strike})`, background: C.red, borderRadius: 6, rotate: '-6deg' }} /></div>
      </div>
      <Sfx at={0} src={SFX.whoosh} volume={0.25} />
      <Sfx at={hit} src={SFX.click} volume={0.35} />
    </AbsoluteFill>
  );
};

// End: the hook's line-up again (loop). EN: one small line says where the other cases are; it leaves before the last frame.
const End: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = useT();
  return (
    <>
      <LineUp crawl={0} />
      <div style={{ opacity: fadeTo(f, scene.frames - 12, 0, 10) }}>
        {t.url ? (
          <div style={{ position: 'absolute', left: 60, top: 1114, width: 860, height: 206, boxSizing: 'border-box', background: INK, color: '#fff', borderRadius: 32, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8, opacity: ease(f, 6, 10) }}>
            <div style={{ fontSize: 44, fontWeight: 800 }}>{t.more}</div>
            <div style={{ fontSize: 72, fontWeight: 900, color: GOLD }}>{t.url}</div>
          </div>
        ) : <CommentBubble text={t.share} choices={0} y={585} />}
      </div>
      <Sfx at={0} src={SFX.whoosh} volume={0.2} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = { hook: Hook, clue: Clue, think: Think, aha: Aha, reveal: Reveal, bonus: Bonus, end: End };
const withLang = (lang: Lang) => Object.fromEntries(Object.entries(SCENES).map(([id, S]) => [id, ((p) => <LangCtx.Provider value={lang}><S {...p} /></LangCtx.Provider>) as SceneComponent]));
const BY_LANG = { en: withLang('en'), zh: withLang('zh') };

export const SnailShort: React.FC<{ timeline: Timeline | null; lang: Lang }> = ({ timeline, lang }) =>
  timeline ? <ShortFrame timeline={timeline} scenes={BY_LANG[lang]} badge={T[lang].badge} font={lang === 'zh' ? ZH_FONT : undefined} captions={lang === 'en' ? 'words' : 'box'} music={MUSIC} /> : null;

/** Cover (1080x1920): the line-up and the clue, no answer. */
export const SnailCover: React.FC<{ lang: Lang }> = ({ lang }) => (
  <LangCtx.Provider value={lang}>
    <AbsoluteFill style={{ fontFamily: lang === 'zh' ? ZH_FONT : NUNITO, color: C.ink }}><LineUp /></AbsoluteFill>
  </LangCtx.Provider>
);
