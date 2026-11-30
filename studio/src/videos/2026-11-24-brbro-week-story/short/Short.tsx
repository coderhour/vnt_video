// DEMO, private family data (BrBro, week Nov 16-22 2026). Do not publish.
// v2 (hook, titles, kicker, dares, poster). Weekly family story #2 "The BrBro Crew" (1080x1920): a pirate voyage, one island per week. Every scene is drawn
// from story.json (the weekly writer's output: fixed scene kinds, every number pointing at a fact), so the same
// composition plays any family's week. Voice + timing: narration.json -> tts.py -> timeline.json.
import React from 'react';
import { AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame } from 'remotion';
import type { Scene, Timeline } from '../../../lib/Explainer';
import { NUNITO } from '../../../lib/fonts';
import { BrandMark } from '../../../lib/Brand';
import { MUSIC, SFX, Sfx, WordCaptions } from '../../../lib/Short';
import { BALOO, atL } from '../../2026-11-18-brand-film-90s/film';
import { EASE, mix, ramp, softShadow } from '../../2026-11-06-vantee-intro/polish';
import story from './story.json';

export const SLUG = '2026-11-24-brbro-week-story';
const MASCOT = staticFile('2026-11-06-vantee-intro/img/Vantee_avatar_point2x.png');
const SPARKLE = staticFile('brand/sfx/fs-817466.mp3');
const INK = '#14284b', SEA = '#1f8fd6', SAND = '#fff6df', GOLD = '#ffc531';
const EMOJI = '"Noto Color Emoji"';

type S = (typeof story.scenes)[number];
const sceneData = (id: string): any => story.scenes.find((s) => s.id === id); // ponytail: story.json is the typed contract upstream

// ------------------------------------------------------------------ world: sky, sun, waves, a ship that sails the whole video
const Waves: React.FC<{ y: number; color: string; amp: number; speed: number; phase: number }> = ({ y, color, amp, speed, phase }) => {
  const f = useCurrentFrame();
  const pts: string[] = [];
  for (let x = 0; x <= 1080; x += 20) pts.push(`${x},${(y + Math.sin(x / 90 + f / speed + phase) * amp).toFixed(1)}`);
  return <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}><polygon points={`0,1920 ${pts.join(' ')} 1080,1920`} fill={color} /></svg>;
};

const Ship: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => {
  const f = useCurrentFrame();
  const bob = Math.sin(f / 14) * 8, tilt = Math.sin(f / 19) * 4;
  return (
    <svg width={220 * s} height={200 * s} viewBox="0 0 220 200" style={{ position: 'absolute', left: x - 110 * s, top: y - 170 * s + bob, transform: `rotate(${tilt}deg)` }}>
      <line x1="110" y1="20" x2="110" y2="140" stroke="#5b3a1e" strokeWidth="8" />
      <path d="M116 28 L190 120 L116 120 Z" fill="#fff" stroke="#e3e6ee" strokeWidth="3" />
      <path d="M104 40 L44 120 L104 120 Z" fill="#fff" stroke="#e3e6ee" strokeWidth="3" />
      <path d="M110 14 L150 22 L110 32 Z" fill="#0cc281" />
      <path d="M20 135 L200 135 L175 180 L45 180 Z" fill="#8a5a2b" stroke="#5b3a1e" strokeWidth="5" strokeLinejoin="round" />
      <circle cx="80" cy="155" r="7" fill="#5b3a1e" /><circle cx="110" cy="155" r="7" fill="#5b3a1e" /><circle cx="140" cy="155" r="7" fill="#5b3a1e" />
    </svg>
  );
};

const World: React.FC<{ total: number }> = ({ total }) => {
  const f = useCurrentFrame();
  const voyage = f / total; // the ship crosses the screen over the whole episode
  return (
    <AbsoluteFill style={{ background: 'linear-gradient(180deg, #8fd8ff 0%, #d6f1ff 46%, #fff3d6 74%)' }}>
      <div style={{ position: 'absolute', left: 820, top: 330 + Math.sin(f / 50) * 6, width: 170, height: 170, borderRadius: 999, background: 'radial-gradient(circle, #fff6b0 0%, #ffd84a 60%, rgba(255,216,74,0) 72%)' }} />
      {[0, 1, 2].map((i) => (
        <div key={i} style={{ position: 'absolute', top: 260 + i * 140, left: ((i * 420 + f * (0.6 + i * 0.2)) % 1400) - 260, width: 240, height: 70, borderRadius: 999, background: 'rgba(255,255,255,0.85)', filter: 'blur(2px)' }} />
      ))}
      <Waves y={1620} color="#5cc2f2" amp={14} speed={22} phase={0} />
      <Ship x={mix(120, 960, voyage)} y={1640} s={0.9} />
      <Waves y={1670} color={SEA} amp={18} speed={17} phase={2} />
      <Waves y={1760} color="#146fb0" amp={12} speed={13} phase={4} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ primitives
const enter = (f: number, at: number, dur = 16) => ramp(f, at, dur, EASE.overshoot);
const Pop: React.FC<{ at: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ at, children, style }) => {
  const f = useCurrentFrame();
  const p = enter(f, at);
  if (p <= 0) return null;
  return <div style={{ opacity: Math.min(1, p * 1.6), transform: `scale(${mix(0.4, 1, p)})`, ...style }}>{children}</div>;
};

/** Scene in/out: slide up + fade in, fade out over the last 10 frames. */
const Stage: React.FC<{ s: Scene; children: React.ReactNode; hold?: boolean }> = ({ s, children, hold }) => {
  const f = useCurrentFrame();
  const i = ramp(f, 0, 16, EASE.snappy), o = hold ? 1 : 1 - ramp(f, s.frames - 10, 10, EASE.exit);
  return <AbsoluteFill style={{ opacity: Math.min(i, o), transform: `translateY(${(1 - i) * 70}px)` }}>{children}</AbsoluteFill>;
};

/** Parchment card the whole log is written on. */
const Parchment: React.FC<{ top: number; height: number; children: React.ReactNode }> = ({ top, height, children }) => (
  <div style={{ position: 'absolute', left: 60, width: 960, top, height, borderRadius: 48, background: SAND, border: '6px solid #f0d9a6', boxShadow: softShadow(30, { color: '#3b2a10', strength: 0.7 }), padding: 48, boxSizing: 'border-box', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
    {children}
  </div>
);

const Crew: React.FC<{ name: string; role: string; color: string; title?: string; badge?: string; at?: number }> = ({ name, role, color, title, badge, at = 0 }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 28 }}>
    <div style={{ width: 130, height: 130, borderRadius: 999, background: color, color: '#fff', fontFamily: BALOO, fontWeight: 800, fontSize: 78, display: 'flex', alignItems: 'center', justifyContent: 'center', border: '8px solid #fff', boxShadow: softShadow(12, { color, strength: 0.6 }) }}>{name[0]}</div>
    <div>
      <div style={{ fontFamily: NUNITO, fontWeight: 800, fontSize: 38, color, letterSpacing: '0.05em' }}>{role.toUpperCase()}</div>
      <div style={{ fontFamily: BALOO, fontWeight: 800, fontSize: 96, color: INK, lineHeight: 0.95 }}>{name}</div>
      {title && <Pop at={at}><div style={{ display: 'inline-block', marginTop: 8, background: color, color: '#fff', borderRadius: 999, padding: '6px 26px', fontFamily: BALOO, fontWeight: 800, fontSize: 46, transform: 'rotate(-3deg)' }}>{title} <span style={{ fontFamily: EMOJI }}>{badge}</span></div></Pop>}
    </div>
  </div>
);

const Label: React.FC<{ children: React.ReactNode; size?: number; color?: string }> = ({ children, size = 44, color = '#6b5a3a' }) => (
  <div style={{ fontFamily: NUNITO, fontWeight: 800, fontSize: size, color, textAlign: 'center' }}>{children}</div>
);

// ------------------------------------------------------------------ scenes (one component per scene kind)
const Open: React.FC<{ s: Scene }> = ({ s }) => {
  const f = useCurrentFrame();
  const d = sceneData('open');
  const path = ramp(f, 40, 50, EASE.smooth);
  return (
    <Stage s={s}>
      <Parchment top={300} height={1000}>
        <Label size={40} color="#b0894a">⚓ {d.sub}</Label>
        <div style={{ fontFamily: BALOO, fontWeight: 800, fontSize: 132, color: INK, lineHeight: 1, marginTop: 26, textAlign: 'center' }}>{d.title}</div>
        {/* the series map: last week's island ticked, this week's ahead */}
        <svg width={820} height={430} viewBox="0 0 820 430" style={{ marginTop: 40 }}>
          <path d="M140 300 C 300 120, 520 420, 680 170" fill="none" stroke="#c9a46a" strokeWidth="10" strokeDasharray="4 26" strokeLinecap="round" pathLength={1} style={{ strokeDashoffset: 0 }} />
          <path d="M140 300 C 300 120, 520 420, 680 170" fill="none" stroke={SAND} strokeWidth="16" pathLength={1} strokeDasharray="1 1" strokeDashoffset={-path} />
          <ellipse cx="140" cy="320" rx="110" ry="46" fill="#ffe2a0" /><ellipse cx="680" cy="190" rx="120" ry="50" fill="#ffe2a0" />
          <text x="140" y="300" fontSize="70" textAnchor="middle" fontFamily={EMOJI}>🏝️</text>
          <text x="680" y="170" fontSize="80" textAnchor="middle" fontFamily={EMOJI}>🏝️</text>
          <text x="140" y="405" fontSize="30" fontWeight="800" textAnchor="middle" fill="#8a7550" fontFamily={NUNITO}>Week 1 ✓</text>
          <text x="680" y="282" fontSize="34" fontWeight="900" textAnchor="middle" fill={INK} fontFamily={NUNITO}>{story.island}</text>
          <text x="680" y="70" fontSize="70" textAnchor="middle" fontFamily={EMOJI} opacity={ramp(f, 85, 12)}>❌</text>
        </svg>
      </Parchment>
      <Pop at={atL(s, 0, 0.3)} style={{ position: 'absolute', left: 90, top: 1150 }}>
        <div style={{ background: '#fff', border: `6px solid ${INK}`, borderRadius: 60, padding: '22px 44px', display: 'flex', alignItems: 'center', gap: 24, transform: 'rotate(-4deg)' }}>
          <span style={{ fontFamily: NUNITO, fontWeight: 900, fontSize: 50, color: INK }}>Guess!</span>
          <span style={{ fontFamily: BALOO, fontWeight: 800, fontSize: 110, color: GOLD, width: 140, textAlign: 'center', textShadow: `0 5px 0 ${INK}` }}>{f % 4 < 2 ? (f * 37) % 90 + 5 : (f * 53) % 90 + 5}</span>
        </div>
      </Pop>
      <Img src={MASCOT} style={{ position: 'absolute', left: 640, top: 1050 + Math.sin(f / 16) * 10, width: 340, opacity: ramp(f, 6, 14), transform: `scale(${mix(0.6, 1, enter(f, 6, 22))})`, filter: 'drop-shadow(0 20px 30px rgba(20,40,75,.25))' }} />
      <Sfx at={84} src={SFX.click} volume={0.3} />
    </Stage>
  );
};

const Brady: React.FC<{ s: Scene }> = ({ s }) => {
  const f = useCurrentFrame();
  const d = sceneData('brady');
  const [perfect, algebra] = d.beats;
  const l1 = atL(s, 1), stamps = [atL(s, 0, 0.5), atL(s, 0, 0.78), atL(s, 0, 0.88)];
  const swap = ramp(f, l1 - 8, 14, EASE.smooth);
  const grow = ramp(f, atL(s, 1, 0.55), 26, EASE.out);
  return (
    <Stage s={s}>
      <Parchment top={300} height={1000}>
        <Crew name={d.kid} role={d.role} color={d.color} title={d.title} badge={d.badge} at={atL(s, 0, 0.2)} />
        <div style={{ position: 'relative', width: '100%', flex: 1 }}>
          <div style={{ position: 'absolute', inset: 0, opacity: 1 - swap, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 40 }}>
            <Label>{perfect.label}</Label>
            <div style={{ display: 'flex', gap: 26 }}>
              {stamps.map((at, i) => (
                <Pop key={i} at={at}>
                  <div style={{ width: 250, height: 250, borderRadius: 999, border: `10px solid ${d.color}`, color: d.color, fontFamily: BALOO, fontWeight: 800, fontSize: 84, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `rotate(${[-8, 5, -3][i]}deg)`, background: '#fff' }}>{perfect.big}</div>
                </Pop>
              ))}
            </div>
            <Pop at={stamps[2] + 6}><div style={{ fontFamily: BALOO, fontWeight: 800, fontSize: 90, color: INK }}>×{perfect.times} <span style={{ fontFamily: EMOJI }}>🏆</span></div></Pop>
          </div>
          <div style={{ position: 'absolute', inset: 0, opacity: swap, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 34 }}>
            <Label>{algebra.label}</Label>
            {[['Last week', algebra.from, 6 / 8, '#c8bfae'], ['This week', algebra.to, mix(6 / 8, 7 / 8, grow), d.color]].map(([who, v, w, c], i) => (
              <div key={i} style={{ width: 820 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: NUNITO, fontWeight: 800, fontSize: 40, color: '#6b5a3a' }}><span>{who as string}</span><span style={{ color: c as string, fontSize: 56 }}>{v as string}</span></div>
                <div style={{ height: 56, borderRadius: 999, background: '#efe4cb', marginTop: 10, overflow: 'hidden' }}>
                  <div style={{ width: `${(w as number) * 100}%`, height: '100%', borderRadius: 999, background: c as string }} />
                </div>
              </div>
            ))}
            <Pop at={atL(s, 1, 0.85)}><div style={{ fontFamily: BALOO, fontWeight: 800, fontSize: 80, color: '#0cc281' }}>+1 ⬆</div></Pop>
          </div>
        </div>
      </Parchment>
      {stamps.map((at, i) => <Sfx key={i} at={at} src={SFX.click} volume={0.35} />)}
      <Sfx at={atL(s, 0, 0.2)} src={SPARKLE} volume={0.3} />
      <Sfx at={l1 - 8} src={SFX.whoosh} volume={0.2} />
    </Stage>
  );
};

const Bryce: React.FC<{ s: Scene }> = ({ s }) => {
  const f = useCurrentFrame();
  const d = sceneData('bryce');
  const [streak, friday] = d.beats;
  const l1 = atL(s, 1);
  const swap = ramp(f, l1 - 8, 14, EASE.smooth);
  const lit = Math.floor(mix(0, streak.to + 0.99, ramp(f, atL(s, 0, 0.45), atL(s, 0, 0.35), EASE.linear)));
  const items: string[] = friday.items;
  const kick: number = friday.kicker ?? -1;
  const itemAt = (i: number) => (i === kick ? atL(s, 1, 0.84) : atL(s, 1, 0.22 + i * 0.13));
  return (
    <Stage s={s}>
      <Parchment top={300} height={1000}>
        <Crew name={d.kid} role={d.role} color={d.color} title={d.title} badge={d.badge} at={atL(s, 0, 0.3)} />
        <div style={{ position: 'relative', width: '100%', flex: 1 }}>
          <div style={{ position: 'absolute', inset: 0, opacity: 1 - swap, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 30 }}>
            <div style={{ fontFamily: BALOO, fontWeight: 800, fontSize: 230, color: d.color, lineHeight: 0.9 }}>{Math.max(1, lit)}</div>
            <Label>{streak.label}</Label>
            <div style={{ display: 'flex', gap: 14, marginTop: 10 }}>
              {Array.from({ length: streak.to }, (_, i) => (
                <div key={i} style={{ width: 104, height: 104, borderRadius: 999, background: i < lit ? '#fff1d6' : '#efe4cb', border: `5px solid ${i < lit ? d.color : '#e2d4b4'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontFamily: EMOJI, transform: `scale(${i === lit - 1 ? 1.15 : 1})` }}>{i < lit ? '🔥' : ''}</div>
              ))}
            </div>
            <div style={{ opacity: ramp(f, atL(s, 0, 0.62), 12), fontFamily: NUNITO, fontWeight: 800, fontSize: 38, color: '#a08b66' }}>last week: {streak.from} days</div>
          </div>
          <div style={{ position: 'absolute', inset: 0, opacity: swap, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 34 }}>
            <Label size={56} color={INK}>{friday.label}</Label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 28 }}>
              {items.map((it, i) => {
                const [emoji, ...word] = it.split(' ');
                return (
                  <Pop key={it} at={itemAt(i)}>
                    <div style={{ position: 'relative', width: 360, height: 230, borderRadius: 36, background: i === kick ? '#fff1d6' : '#fff', border: `5px solid ${d.color}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6, transform: i === kick ? `rotate(${Math.sin(f / 3) * 6 * (1 - ramp(f, itemAt(i) + 20, 20))}deg)` : undefined }}>
                      {i === kick && <div style={{ position: 'absolute', top: -34, right: -24, background: '#ff4d6d', color: '#fff', borderRadius: 999, padding: '6px 20px', fontFamily: BALOO, fontWeight: 800, fontSize: 40, transform: 'rotate(10deg)' }}>even!</div>}
                      <span style={{ fontFamily: EMOJI, fontSize: 100 }}>{emoji}</span>
                      <span style={{ fontFamily: NUNITO, fontWeight: 900, fontSize: 46, color: INK }}>{word.join(' ')}</span>
                    </div>
                  </Pop>
                );
              })}
            </div>
          </div>
        </div>
      </Parchment>
      {items.map((_, i) => <Sfx key={i} at={itemAt(i)} src={i === kick ? SPARKLE : SFX.click} volume={i === kick ? 0.45 : 0.3} />)}
      <Sfx at={atL(s, 0, 0.3)} src={SPARKLE} volume={0.3} />
      <Sfx at={l1 - 8} src={SFX.whoosh} volume={0.2} />
    </Stage>
  );
};

const Dad: React.FC<{ s: Scene }> = ({ s }) => {
  const f = useCurrentFrame();
  const d = sceneData('dad');
  const at = [atL(s, 0, 0.55), atL(s, 0, 0.8)];
  return (
    <Stage s={s}>
      <Parchment top={300} height={1000}>
        <Label size={44} color="#b0894a">From the deck</Label>
        <div style={{ width: 220, height: 220, borderRadius: 999, background: '#7b61ff', color: '#fff', fontFamily: BALOO, fontWeight: 800, fontSize: 84, display: 'flex', alignItems: 'center', justifyContent: 'center', border: '10px solid #fff', marginTop: 30, boxShadow: softShadow(14, { color: '#7b61ff', strength: 0.5 }), transform: `rotate(${Math.sin(f / 10) * 3}deg)` }}>{d.from}</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 40, marginTop: 60, alignItems: 'center' }}>
          {d.items.map((t: string, i: number) => (
            <Pop key={t} at={at[i]}>
              <div style={{ background: '#fff', border: '6px solid #7b61ff', borderRadius: 60, padding: '30px 60px', fontFamily: BALOO, fontWeight: 800, fontSize: 92, color: INK, transform: `rotate(${i ? 3 : -3}deg)` }}>
                {t.replace(/ \S+$/, '')} <span style={{ fontFamily: EMOJI }}>{t.split(' ').pop()}</span>
              </div>
            </Pop>
          ))}
        </div>
      </Parchment>
      {at.map((a, i) => <Sfx key={i} at={a} src={SFX.click} volume={0.35} />)}
    </Stage>
  );
};

const Treasure: React.FC<{ s: Scene }> = ({ s }) => {
  const f = useCurrentFrame();
  const d = sceneData('treasure');
  const open = ramp(f, 14, 20, EASE.overshoot);
  const n = Math.round(mix(0, d.value, ramp(f, 18, 50, EASE.out)));
  return (
    <Stage s={s}>
      <AbsoluteFill style={{ alignItems: 'center', top: 300 }}>
        <Label size={60} color={INK}>Your guess?</Label>
        <div style={{ fontFamily: BALOO, fontWeight: 800, fontSize: 300, color: INK, lineHeight: 1, textShadow: `0 10px 0 ${GOLD}` }}>{n}</div>
        <div style={{ fontFamily: NUNITO, fontWeight: 900, fontSize: 56, color: INK }}>{d.label}</div>
        <svg width={600} height={460} viewBox="0 0 600 460" style={{ marginTop: 30, overflow: 'visible' }}>
          {Array.from({ length: 14 }, (_, i) => {
            const p = ramp(f, 20 + i * 2, 34, EASE.out), a = (-150 + i * 22) * (Math.PI / 180);
            return <circle key={i} cx={300 + Math.cos(a) * 280 * p} cy={200 + Math.sin(a) * 300 * p + 300 * p * p * 0.6} r={22} fill={GOLD} stroke="#e0a100" strokeWidth={5} opacity={p > 0 ? 1 - ramp(f, 60 + i, 20) : 0} />;
          })}
          <g transform={`translate(300 230) rotate(${-38 * open}) translate(-300 -230)`}>
            <path d="M90 230 Q300 90 510 230 Z" fill="#a8692f" stroke="#5b3a1e" strokeWidth="8" />
          </g>
          <ellipse cx="300" cy="232" rx="200" ry="26" fill={GOLD} opacity={open} />
          <rect x="90" y="230" width="420" height="200" rx="24" fill="#8a5a2b" stroke="#5b3a1e" strokeWidth="8" />
          <rect x="270" y="250" width="60" height="70" rx="10" fill={GOLD} stroke="#5b3a1e" strokeWidth="6" />
        </svg>
      </AbsoluteFill>
      <Sfx at={0} src={SFX.riser} volume={0.25} />
      <Sfx at={16} src={SPARKLE} volume={0.45} />
    </Stage>
  );
};

const End: React.FC<{ s: Scene }> = ({ s }) => {
  const f = useCurrentFrame();
  const d = sceneData('end');
  const crew = ['brady', 'bryce'].map(sceneData);
  const dareAt = [atL(s, 0, 0.3), atL(s, 0, 0.72)];
  const done = atL(s, 0, 1);
  return (
    <Stage s={s} hold>
      <Parchment top={290} height={1180}>
        <Label size={40} color="#b0894a">⚓ Ship's log #{story.episode} · {story.week.label}</Label>
        <div style={{ fontFamily: BALOO, fontWeight: 800, fontSize: 104, color: INK, lineHeight: 1, marginTop: 14 }}>{story.series}</div>
        <div style={{ display: 'flex', gap: 40, marginTop: 50 }}>
          {crew.map((c, i) => (
            <div key={c.kid} style={{ width: 400, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
              <div style={{ width: 170, height: 170, borderRadius: 999, background: c.color, color: '#fff', fontFamily: BALOO, fontWeight: 800, fontSize: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', border: '8px solid #fff', boxShadow: softShadow(12, { color: c.color, strength: 0.6 }), transform: `translateY(${Math.sin(f / 12 + i * 2) * 6}px)` }}>{c.kid[0]}</div>
              <div style={{ fontFamily: NUNITO, fontWeight: 800, fontSize: 32, color: c.color, letterSpacing: '0.05em' }}>{c.role.toUpperCase()}</div>
              <div style={{ fontFamily: BALOO, fontWeight: 800, fontSize: 76, color: INK, lineHeight: 0.9 }}>{c.kid}</div>
              <div style={{ background: c.color, color: '#fff', borderRadius: 999, padding: '4px 22px', fontFamily: BALOO, fontWeight: 800, fontSize: 38, transform: `rotate(${i ? 3 : -3}deg)` }}>{c.title} <span style={{ fontFamily: EMOJI }}>{c.badge}</span></div>
              <Pop at={dareAt[i]} style={{ marginTop: 26 }}>
                <div style={{ background: '#fffbe8', border: `5px dashed ${c.color}`, borderRadius: 28, padding: '16px 30px', textAlign: 'center', transform: `rotate(${i ? -2 : 2}deg)` }}>
                  <div style={{ fontFamily: NUNITO, fontWeight: 800, fontSize: 30, color: '#a08b66' }}>Next week</div>
                  <div style={{ fontFamily: BALOO, fontWeight: 800, fontSize: 64, color: c.color }}>{d.dares[i].text}</div>
                </div>
              </Pop>
            </div>
          ))}
        </div>
        <Pop at={done - 10} style={{ marginTop: 'auto' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 30 }}>
            <span style={{ fontFamily: NUNITO, fontWeight: 900, fontSize: 40, color: INK }}><span style={{ fontFamily: EMOJI }}>🏝️</span> {story.island} ✓ · {sceneData('treasure').value} challenges</span>
          </div>
        </Pop>
      </Parchment>
      <Pop at={done} style={{ position: 'absolute', left: 0, right: 0, top: 1500, display: 'flex', justifyContent: 'center' }}>
        <div style={{ background: '#fff', borderRadius: 999, padding: '20px 40px', boxShadow: softShadow(12) }}><BrandMark size={58} /></div>
      </Pop>
      {dareAt.map((a, i) => <Sfx key={i} at={a} src={SFX.click} volume={0.35} />)}
      <Sfx at={done} src={SPARKLE} volume={0.35} />
    </Stage>
  );
};

const SCENES: Record<string, React.FC<{ s: Scene }>> = { open: Open, brady: Brady, bryce: Bryce, dad: Dad, treasure: Treasure, end: End };

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => {
  if (!timeline) return null;
  const total = timeline.durationInFrames;
  return (
    <AbsoluteFill style={{ fontFamily: NUNITO }}>
      <World total={total} />
      <div style={{ position: 'absolute', left: 60, top: 150, right: 60, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ background: 'rgba(255,255,255,0.9)', borderRadius: 999, padding: '12px 28px' }}><BrandMark size={40} /></div>
        <div style={{ background: INK, color: '#fff', borderRadius: 999, padding: '14px 30px', fontWeight: 900, fontSize: 32 }}>{story.series} · #{story.episode}</div>
      </div>
      {timeline.scenes.map((sc) => {
        const C = SCENES[sc.id];
        return (
          <Sequence key={sc.id} from={sc.from} durationInFrames={sc.frames} name={sc.id}>
            <C s={sc} />
            {sc.from > 0 && <Sfx at={0} src={SFX.whoosh} volume={0.22} />}
            {sc.lines.map((l, i) => (
              <Sequence key={i} from={l.from} durationInFrames={l.frames} layout="none">
                <Audio src={staticFile(l.file)} />
              </Sequence>
            ))}
          </Sequence>
        );
      })}
      <WordCaptions timeline={timeline} />
      <Audio src={MUSIC} loop volume={(f) => 0.07 * Math.min(1, f / 15, (total - f) / 25)} />
    </AbsoluteFill>
  );
};
