import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Stage } from '../../lib/grid';
import { Mark, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-01-stop-while-ahead';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GREEN_T = '#119c47';
const GOLD = '#f5b81c';
const GREY = '#b5bac6';

// ---------- the state lattice: box (n flips, h heads) at x = 170 + 230n, y = 780 - 140h ----------
type Kind = 'forced' | 'stop' | 'flip' | 'tie' | 'answer';
type BS = { show?: number; v?: string; vAt?: number; k?: Kind; kAt?: number; dim?: number; tag?: string; tagAt?: number; tagColor?: string; pulse?: [number, number]; ghost?: boolean };
const bx = (n: number) => 170 + 230 * n;
const by = (h: number) => 780 - 140 * h;
const cx = (n: number) => (n === 0 ? 150 : bx(n)); // the Start box is wider, so it sits a little left
const wd = (n: number) => (n === 0 ? 230 : 190);
const key = (n: number, h: number) => `${n},${h}`;

// Every state's best score and decision (verified in verify.py).
const FINAL: Record<string, { v: string; k: Kind }> = {
  '4,0': { v: '0', k: 'forced' }, '4,1': { v: '1/4', k: 'forced' }, '4,2': { v: '1/2', k: 'forced' }, '4,3': { v: '3/4', k: 'forced' }, '4,4': { v: '1', k: 'forced' },
  '3,0': { v: '1/8', k: 'flip' }, '3,1': { v: '3/8', k: 'flip' }, '3,2': { v: '2/3', k: 'stop' }, '3,3': { v: '1', k: 'stop' },
  '2,0': { v: '1/4', k: 'flip' }, '2,1': { v: '25/48', k: 'flip' }, '2,2': { v: '1', k: 'stop' },
  '1,0': { v: '37/96', k: 'flip' }, '1,1': { v: '1', k: 'stop' },
  '0,0': { v: '133/192', k: 'flip' },
};
const colKeys = (...ns: number[]) => ns.flatMap((n) => range(n + 1).map((h) => key(n, h)));

/** Builds the per-box spec: every box exists from frame 0 (or `base`), `done` boxes already show their final value. */
const mk = (cols: number, over: Record<string, BS>, done: string[] = [], base = 0, final: Record<string, { v: string; k: Kind }> = FINAL) => (n: number, h: number): BS | undefined => {
  if (n > cols || h > n) return undefined;
  const kk = key(n, h);
  const d = done.includes(kk) ? { v: final[kk].v, vAt: 0, k: final[kk].k, kAt: 0 } : {};
  return { show: base, ...d, ...over[kk] };
};

type HL = { n: number; h: number; up: boolean; a: number; b?: number; color?: string };

const boxBorder = (k?: Kind) => (k === 'stop' ? C.green : k === 'flip' ? C.violet : k === 'tie' ? C.amber : k === 'answer' ? C.green : k === 'forced' ? GREY : C.line);
const boxInk = (k?: Kind) => (k === 'stop' || k === 'answer' ? GREEN_T : k === 'flip' ? '#5b3fe0' : k === 'tie' ? '#c27a00' : C.ink);

const Lattice: React.FC<{ cols?: number; box: (n: number, h: number) => BS | undefined; edgeAt?: (n: number) => number; hl?: HL[]; rev?: number; headersAt?: number; legend?: boolean }> = ({
  cols = 4, box, edgeAt = () => 0, hl = [], rev, headersAt = 0, legend = true,
}) => {
  const f = useCurrentFrame();
  const flipped = rev !== undefined && f >= rev;
  const pts = (n: number, h: number, up: boolean) => {
    const a = up ? [cx(n) + wd(n) / 2, by(h) - 24] : [cx(n) + wd(n) / 2, by(h)];
    const b = up ? [cx(n + 1) - wd(n + 1) / 2, by(h + 1) + 24] : [cx(n + 1) - wd(n + 1) / 2, by(h)];
    return { a, b };
  };
  const arrow = (a: number[], b: number[], color: string, w: number, o: number, k: string) => {
    const [x1, y1] = flipped ? b : a;
    const [x2, y2] = flipped ? a : b;
    const ang = Math.atan2(y2 - y1, x2 - x1);
    const hs = 7 + w * 1.5;
    const p1 = [x2 - Math.cos(ang - 0.45) * hs * 1.6, y2 - Math.sin(ang - 0.45) * hs * 1.6];
    const p2 = [x2 - Math.cos(ang + 0.45) * hs * 1.6, y2 - Math.sin(ang + 0.45) * hs * 1.6];
    return (
      <g key={k} opacity={o}>
        <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={w} strokeLinecap="round" />
        <polygon points={`${x2},${y2} ${p1[0]},${p1[1]} ${p2[0]},${p2[1]}`} fill={color} />
      </g>
    );
  };
  return (
    <>
      <Stage>
        {range(cols).flatMap((n) =>
          range(n + 1).flatMap((h) => {
            const o = ease(f, edgeAt(n), 12);
            if (o <= 0) return [];
            const gh = !!box(n, h)?.ghost;
            return [false, true].map((up) => {
              const { a, b } = pts(n, h, up);
              return arrow(a, b, '#a9afbd', 3, o * (gh ? 0.4 : 0.55), `e${n}${h}${up}`);
            });
          }),
        )}
        {hl.map((e, i) => {
          const o = ease(f, e.a, 8) * (e.b === undefined ? 1 : 1 - ease(f, e.b, 10));
          if (o <= 0) return null;
          const { a, b } = pts(e.n, e.h, e.up);
          return arrow(a, b, e.color ?? C.amber, 9, o, `hl${i}`);
        })}
      </Stage>
      {range(cols).map((i) => (
        <Text key={i} x={bx(i + 1)} y={by(i + 1) - 136} w={200} size={34} weight={800} color={C.muted} align="center" style={fadeUp(f, headersAt + i * 4)}>
          {i + 1} {i === 0 ? 'flip' : 'flips'}
        </Text>
      ))}
      {legend && (
        <Text x={1250} y={100} w={610} size={34} weight={800} color={C.muted} align="left" style={fadeUp(f, headersAt)}>
          ↗ H heads · → T tails
        </Text>
      )}
      {range(cols + 1).flatMap((n) =>
        range(n + 1).map((h) => {
          const s = box(n, h);
          if (!s) return null;
          const sh = s.show ?? 0;
          if (f < sh) return null;
          const sc = Math.min(1.12, pop(f, sh));
          const hasV = s.v !== undefined && f >= (s.vAt ?? 0);
          const k = s.kAt !== undefined && f >= s.kAt ? s.k : undefined;
          const dim = s.dim !== undefined ? 1 - 0.62 * ease(f, s.dim, 10) : 1;
          const pl = s.pulse ? ease(f, s.pulse[0], 6) * (1 - ease(f, s.pulse[1], 8)) : 0;
          const tagOn = s.tag !== undefined && f >= (s.tagAt ?? 0);
          const w = wd(n);
          const tagText = tagOn ? s.tag : n === 0 ? 'start' : `${h} of ${n}`;
          return (
            <div key={key(n, h)} style={{ position: 'absolute', left: cx(n) - w / 2, top: by(h) - 48, width: w, height: 96, opacity: dim * (s.ghost ? 0.4 : 1), transform: `scale(${sc * (1 + 0.06 * pl)})` }}>
              <div style={{ position: 'absolute', left: -20, right: -20, top: -40, textAlign: 'center', fontSize: 34, fontWeight: 800, color: tagOn ? s.tagColor ?? C.ink : C.muted, whiteSpace: 'nowrap' }}>{tagText}</div>
              <div
                style={{
                  width: w - 12, height: 84, borderRadius: 22, background: C.card, border: `6px solid ${pl > 0.05 ? C.amber : boxBorder(k)}`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: n === 0 ? 48 : 50, fontWeight: 900, color: boxInk(k), whiteSpace: 'nowrap',
                  boxShadow: pl > 0.05 ? `0 0 ${34 * pl}px rgba(245,159,10,0.75)` : k === 'answer' ? '0 0 30px rgba(33,196,93,0.5)' : '0 3px 10px rgba(30,40,80,0.07)',
                }}
              >
                <span style={{ opacity: hasV ? ease(f, s.vAt ?? 0, 8) : 0 }}>{s.v}</span>
              </div>
            </div>
          );
        }),
      )}
    </>
  );
};

// ---------- right-hand comparison panel ----------
const Panel: React.FC<{ from: number; to?: number; children: React.ReactNode; top?: number }> = ({ from, to = 1e6, children, top = 170 }) => {
  const f = useCurrentFrame();
  const o = ease(f, from, 8) * (1 - ease(f, to - 8, 8));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: 1230, top, width: 640, opacity: o, display: 'flex', flexDirection: 'column', gap: 10 }}>{children}</div>;
};
const PL: React.FC<{ at: number; size?: number; color?: string; weight?: number; children: React.ReactNode }> = ({ at: a, size = 50, color = C.ink, weight = 800, children }) => {
  const f = useCurrentFrame();
  return <div style={{ ...fadeUp(f, a, 10), fontSize: size, fontWeight: weight, color, whiteSpace: 'nowrap', lineHeight: 1.25 }}>{children}</div>;
};
const Title: React.FC<{ at: number; children: React.ReactNode }> = ({ at: a, children }) => (
  <PL at={a} size={40} color={C.muted}>{children}</PL>
);
const Badge: React.FC<{ kind: 'STOP' | 'FLIP' | 'EITHER'; at: number }> = ({ kind, at: a }) => {
  const f = useCurrentFrame();
  const s = pop(f, a);
  if (f < a) return <div style={{ height: 84 }} />;
  const col = kind === 'STOP' ? C.red : kind === 'FLIP' ? C.violet : C.amber;
  return (
    <div style={{ height: 84, transform: `scale(${Math.min(1.1, s)})`, transformOrigin: 'left center' }}>
      <div
        style={{
          display: 'inline-block', background: col, color: '#fff', fontSize: 56, fontWeight: 900, padding: '4px 44px', lineHeight: '76px',
          ...(kind === 'STOP' ? { clipPath: 'polygon(22% 0, 78% 0, 100% 22%, 100% 78%, 78% 100%, 22% 100%, 0 78%, 0 22%)', padding: '4px 52px' } : { borderRadius: 999 }),
        }}
      >
        {kind}
      </div>
    </div>
  );
};
const Coin: React.FC<{ x: number; y: number; r: number; letter: string; o?: number; style?: React.CSSProperties }> = ({ x, y, r, letter, o = 1, style }) => (
  <div style={{ position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: '50%', background: `radial-gradient(circle at 35% 30%, #ffe08a, ${GOLD} 60%, #d99a0b)`, border: `${Math.max(3, r / 12)}px solid #c98a07`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: r * 1.1, fontWeight: 900, color: '#8a5a00', opacity: o, ...style }}>
    {letter}
  </div>
);
const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const AnswerDot: React.FC<{ x: number; y: number; start: number; text: string }> = ({ x, y, start, text }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x - 110, top: y - 110, width: 220, height: 220, borderRadius: '50%', background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 130, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>{text}</div>;
};

const CHOICES = ['1/2', '2/3', '133/192', '17/24', '3/4'];
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; hl?: number; hlAt?: number }> = ({ x, y, start, hl, hlAt = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {CHOICES.map((c, i) => {
        const on = hl === i && f >= hlAt;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), background: on ? C.green : C.card, color: on ? '#fff' : C.ink, borderRadius: 18, padding: '10px 24px', fontSize: 52, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
            <span style={{ color: on ? '#fff' : C.muted, fontSize: 34, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

const Slots: React.FC<{ x: number; y: number; n: number; solid: number; start: (i: number) => number }> = ({ x, y, n, solid, start }) => {
  const f = useCurrentFrame();
  return (
    <>
      {range(n).map((i) => (
        <div key={i} style={{ position: 'absolute', left: x + i * 120 - 40, top: y - 40, width: 80, height: 80, borderRadius: '50%', border: `5px ${i < solid ? 'solid' : 'dashed'} ${i < solid ? C.violet : GREY}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 40, fontWeight: 900, color: i < solid ? C.violet : C.muted, ...fadeUp(f, start(i), 10) }}>
          {i + 1}
        </div>
      ))}
    </>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const mistake = at(s, 0, 0.8);
  const flipOn = at(s, 1, 0.2);
  const cx = 960;
  const glow = ease(f, flipOn, 12);
  return (
    <>
      <Coin x={cx - 120} y={235} r={92} letter="H" style={{ transform: `scale(${pop(f, 2)})` }} />
      <Coin x={cx + 120} y={235} r={92} letter="T" style={{ transform: `scale(${pop(f, 10)})` }} />
      <Text x={cx} y={345} w={700} size={42} weight={800} color={C.muted} align="center" style={fadeUp(f, 20)}>two flips, one head</Text>
      <div style={{ position: 'absolute', left: cx - 190, top: 415, width: 380, textAlign: 'center', background: C.violet, color: '#fff', borderRadius: 999, fontSize: 64, fontWeight: 900, padding: '8px 0', ...fadeUp(f, 30) }}>score 1/2</div>
      <Stage>
        {[[-1, 640], [1, 1280]].map(([d, tx], i) => {
          const o = ease(f, 55 + i * 12, 14);
          const col = i === 0 ? '#a9afbd' : glow > 0.1 ? C.green : '#a9afbd';
          return (
            <g key={i} opacity={o}>
              <line x1={cx} y1={520} x2={tx + -d * 40} y2={620} stroke={col} strokeWidth={7 + glow * 4 * i} strokeLinecap="round" />
              <polygon points={`${tx - d * 40},${620} ${tx - d * 40 - 22 + (d > 0 ? 10 : 34)},${590} ${tx - d * 40 + 22 - (d > 0 ? 34 : 10)},${598}`} fill={col} />
            </g>
          );
        })}
      </Stage>
      <div style={{ position: 'absolute', left: 640 - 170, top: 630, width: 340, height: 130, background: C.card, border: `6px solid ${C.red}`, borderRadius: 26, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 22, fontSize: 56, fontWeight: 900, ...fadeUp(f, 70) }}>
        <span style={{ position: 'relative' }}>
          stop
          <span style={{ position: 'absolute', left: 0, bottom: -4, height: 12, width: `${ease(f, mistake, 14) * 100}%`, background: C.red, borderRadius: 6 }} />
        </span>
        <span style={{ color: C.muted }}>1/2</span>
        <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, mistake + 6, 8) }} width={340} height={130} viewBox="0 0 340 130">
          <path d="M20 14 L320 116 M320 14 L20 116" stroke={C.red} strokeWidth={12} strokeLinecap="round" opacity={0.85} />
        </svg>
      </div>
      <div style={{ position: 'absolute', left: 1280 - 170, top: 630, width: 340, height: 130, background: C.card, border: `6px solid ${glow > 0.1 ? C.green : C.violet}`, borderRadius: 26, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 22, fontSize: 56, fontWeight: 900, boxShadow: glow > 0.1 ? `0 0 ${30 * glow}px rgba(33,196,93,0.55)` : 'none', ...fadeUp(f, 82) }}>
        <span>flip</span>
        <span style={{ color: C.violet, fontSize: 72 }}>?</span>
      </div>
    </>
  );
};

const QPARA: React.CSSProperties = { fontSize: 52, fontWeight: 700, lineHeight: 1.3 };
const Question: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 200, top: 130, width: 1520, ...QPARA, ...fadeUp(f, 4) }}>A fair coin is flipped up to 4 times.</div>
      <div style={{ position: 'absolute', left: 200, top: 205, width: 1520, ...QPARA, ...fadeUp(f, 8) }}>
        After any flip, you may stop. Your score is the fraction of flips so far that were heads.
      </div>
      <div style={{ position: 'absolute', left: 200, top: 360, width: 1520, ...QPARA, ...fadeUp(f, 12) }}>
        After the 4th flip, you must stop. If you play as well as possible, what is your <Mark on={at(s, 3, 0.7)}>expected score</Mark>?
      </div>
      <Slots x={260} y={600} n={4} solid={4} start={(i) => 14 + i * 3} />
      <ChoiceRow x={150} y={700} start={(i) => 18 + i * 3} />
    </>
  );
};

const Asked: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const g1 = at(s, 0, 0.05);
  return (
    <>
      {[0, 1, 2].map((i) => (
        <div key={i} style={{ position: 'absolute', left: 190 + i * 60, top: 230 + i * 44, width: 360, height: 150, background: C.card, borderRadius: 24, border: `5px solid ${C.line}`, boxShadow: '0 6px 18px rgba(30,40,80,0.09)', display: 'flex', justifyContent: 'flex-start', alignItems: 'flex-start', paddingLeft: 24, paddingTop: 2, fontSize: 36, fontWeight: 900, color: C.ink, ...fadeUp(f, g1 + i * 14) }}>
          game {i + 1}
        </div>
      ))}
      <Text x={130} y={500} w={800} size={46} weight={900} color={C.violet} style={fadeUp(f, at(s, 0, 0.55))}>average score = expected score</Text>
      <div style={{ position: 'absolute', left: 1020, top: 190, width: 740, ...fadeUp(f, at(s, 1, 0.05)) }}>
        <div style={{ textAlign: 'center', fontSize: 40, fontWeight: 800, color: C.muted, marginBottom: 14 }}>after each flip</div>
        <div style={{ margin: '0 auto', width: 330, height: 130, background: C.card, border: `6px solid ${GREY}`, borderRadius: 26, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900 }}>your score</div>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 50, marginTop: 40 }}>
          <div style={{ ...fadeUp(f, at(s, 1, 0.3)), background: C.green, color: '#fff', fontSize: 60, fontWeight: 900, borderRadius: 24, padding: '18px 42px' }}>KEEP</div>
          <div style={{ ...fadeUp(f, at(s, 1, 0.55)), background: C.violet, color: '#fff', fontSize: 60, fontWeight: 900, borderRadius: 24, padding: '18px 42px' }}>FLIP</div>
        </div>
      </div>
    </>
  );
};

const makePause = (prompt: string[], slots: number, solid: number, choices: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      {prompt.map((p, i) => (
        <Text key={i} x={140} y={140 + i * 80} w={1000} size={54} weight={800} style={fadeUp(f, 6 + i * 8)}>{p}</Text>
      ))}
      <Slots x={200} y={choices ? 520 : 470} n={slots} solid={solid} start={() => 20} />
      {choices && <ChoiceRow x={120} y={700} start={() => 24} />}
      <Countdown scene={scene} seconds={5} x={1480} y={480} tick={TICK} />
    </>
  );
};

const Back4: SceneComponent = ({ scene: s }) => {
  const L = (i: number, t = 0) => at(s, i, t);
  const vt = [0.4, 0.52, 0.64, 0.78, 0.93];
  const over: Record<string, BS> = {};
  range(5).forEach((h) => (over[key(4, h)] = { v: FINAL[key(4, h)].v, vAt: L(2, vt[h]), k: 'forced', kAt: L(2, vt[h]) }));
  const colShow = (n: number) => L(1, 0.05 + n * 0.14);
  const box = (n: number, h: number) => {
    if (h > n) return undefined;
    return { show: colShow(n), ...over[key(n, h)] } as BS;
  };
  return (
    <>
      <Lattice box={box} edgeAt={(n) => L(1, 0.8) + n * 6} headersAt={L(1, 0.05)} legend={false} />
      <Panel from={L(0, 0.2)} to={L(1, 0)}>
        <PL at={L(0, 0.25)} size={56}>The last flip has</PL>
        <PL at={L(0, 0.25)} size={56}>no choices left.</PL>
        <PL at={L(0, 0.6)} size={46} color={C.violet}>So start from flip 4</PL>
      </Panel>
      <Panel from={L(1, 0.15)} to={L(2, 0)}>
        <PL at={L(1, 0.15)} size={50}>Each box is a moment:</PL>
        <PL at={L(1, 0.3)} size={46} color={C.muted}>flips so far, heads so far</PL>
        <PL at={L(1, 0.55)} size={50} color={C.violet}>"2 of 3" = 2 heads in 3 flips</PL>
        <PL at={L(1, 0.8)} size={44} color={C.muted}>↗ H heads · → T tails</PL>
      </Panel>
      <Panel from={L(2, 0.05)}>
        <PL at={L(2, 0.05)} size={52}>After 4 flips</PL>
        <PL at={L(2, 0.05)} size={52}>you must stop.</PL>
        <PL at={L(2, 0.3)} size={46} color={C.muted}>score = heads / 4</PL>
      </Panel>
    </>
  );
};

const Back3: SceneComponent = ({ scene: s }) => {
  const L = (i: number, t = 0) => at(s, i, t);
  const over: Record<string, BS> = {
    '3,2': { v: '2/3', vAt: L(2, 0.8), k: 'stop', kAt: L(2, 0.8), pulse: [L(0), L(2)] },
    '3,1': { v: '3/8', vAt: L(4, 0.82), k: 'flip', kAt: L(4, 0.82), pulse: [L(3), L(5)] },
    '3,0': { v: '1/8', vAt: L(5, 0.4), k: 'flip', kAt: L(5, 0.4), pulse: [L(5), L(5, 0.5)] },
    '3,3': { v: '1', vAt: L(5, 0.8), k: 'stop', kAt: L(5, 0.8), pulse: [L(5, 0.5), L(5, 1)] },
  };
  const hl: HL[] = [
    { n: 3, h: 2, up: true, a: L(1, 0.05), b: L(3) }, { n: 3, h: 2, up: false, a: L(1, 0.05), b: L(3) },
    { n: 3, h: 1, up: true, a: L(4, 0.05), b: L(5) }, { n: 3, h: 1, up: false, a: L(4, 0.05), b: L(5) },
    { n: 3, h: 0, up: true, a: L(5, 0.05), b: L(5, 0.5) }, { n: 3, h: 0, up: false, a: L(5, 0.05), b: L(5, 0.5) },
  ];
  return (
    <>
      <Lattice box={mk(4, over, colKeys(4))} hl={hl} headersAt={-100} />
      <Panel from={L(0)} to={L(3)}>
        <Title at={L(0)}>3 flips, 2 heads</Title>
        <PL at={L(0, 0.5)}>stop: 2/3</PL>
        <PL at={L(1, 0.3)}>flip: 2/4 or 3/4</PL>
        <PL at={L(2, 0.05)}>(2/4 + 3/4) ÷ 2</PL>
        <PL at={L(2, 0.4)}>= 5/8</PL>
        <PL at={L(2, 0.6)} color={GREEN_T}>5/8 &lt; 2/3</PL>
        <Badge kind="STOP" at={L(2, 0.78)} />
      </Panel>
      <Panel from={L(3)} to={L(5)}>
        <Title at={L(3)}>3 flips, 1 head</Title>
        <PL at={L(3, 0.4)}>stop: 1/3</PL>
        <PL at={L(4, 0.1)}>flip: (1/4 + 2/4) ÷ 2</PL>
        <PL at={L(4, 0.5)}>= 3/8</PL>
        <PL at={L(4, 0.62)} color="#5b3fe0">3/8 &gt; 1/3</PL>
        <Badge kind="FLIP" at={L(4, 0.8)} />
      </Panel>
      <Panel from={L(5)} to={L(5, 0.5)}>
        <Title at={L(5)}>3 flips, 0 heads</Title>
        <PL at={L(5, 0.02)}>stop: 0</PL>
        <PL at={L(5, 0.12)}>flip: (0 + 1/4) ÷ 2</PL>
        <PL at={L(5, 0.3)}>= 1/8 &gt; 0</PL>
        <Badge kind="FLIP" at={L(5, 0.35)} />
      </Panel>
      <Panel from={L(5, 0.5)}>
        <Title at={L(5, 0.5)}>3 flips, 3 heads</Title>
        <PL at={L(5, 0.55)}>stop: 1</PL>
        <PL at={L(5, 0.65)} size={44} color={C.muted}>nothing beats a perfect 1</PL>
        <Badge kind="STOP" at={L(5, 0.78)} />
      </Panel>
    </>
  );
};

const HT: React.FC<{ at: number }> = ({ at: a }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ ...fadeUp(f, a), display: 'flex', gap: 10 }}>
      <div style={{ width: 54, height: 54, borderRadius: '50%', background: GOLD, border: '4px solid #c98a07', boxSizing: 'border-box', textAlign: 'center', lineHeight: '46px', fontSize: 30, fontWeight: 900, color: '#8a5a00' }}>H</div>
      <div style={{ width: 54, height: 54, borderRadius: '50%', background: GOLD, border: '4px solid #c98a07', boxSizing: 'border-box', textAlign: 'center', lineHeight: '46px', fontSize: 30, fontWeight: 900, color: '#8a5a00' }}>T</div>
    </div>
  );
};

const Back2: SceneComponent = ({ scene: s }) => {
  const L = (i: number, t = 0) => at(s, i, t);
  const over: Record<string, BS> = {
    '2,1': { v: '25/48', vAt: L(2, 0.5), k: 'flip', kAt: L(2, 0.5), pulse: [L(0), L(1, 0.2)] },
    '2,0': { v: '1/4', vAt: L(3, 0.8), k: 'flip', kAt: L(3, 0.8), pulse: [L(3), L(4)] },
    '2,2': { v: '1', vAt: L(4, 0.6), k: 'stop', kAt: L(4, 0.6), pulse: [L(4), L(4, 0.5)] },
  };
  const hl: HL[] = [
    { n: 2, h: 1, up: true, a: L(1, 0.35), b: L(3) }, { n: 2, h: 1, up: false, a: L(1, 0.35), b: L(3) },
    { n: 2, h: 0, up: true, a: L(3, 0.1), b: L(4) }, { n: 2, h: 0, up: false, a: L(3, 0.1), b: L(4) },
  ];
  return (
    <>
      <Lattice box={mk(4, over, [...colKeys(4, 3)])} hl={hl} headersAt={-100} />
      <Panel from={L(0)} to={L(3)}>
        <Title at={L(0)}>2 flips, 1 head</Title>
        <HT at={L(0, 0.3)} />
        <PL at={L(1, 0.05)}>stop: 1/2</PL>
        <PL at={L(1, 0.45)}>flip: (3/8 + 2/3) ÷ 2</PL>
        <PL at={L(2, 0.1)}>= 25/48</PL>
        <PL at={L(2, 0.4)} color={C.muted}>1/2 = 24/48</PL>
        <PL at={L(2, 0.6)} color="#5b3fe0">25/48 &gt; 24/48</PL>
        <Badge kind="FLIP" at={L(2, 0.86)} />
      </Panel>
      <Panel from={L(3)} to={L(4)}>
        <Title at={L(3)}>2 flips, 0 heads</Title>
        <PL at={L(3, 0.1)}>stop: 0</PL>
        <PL at={L(3, 0.2)}>flip: (1/8 + 3/8) ÷ 2</PL>
        <PL at={L(3, 0.7)}>= 1/4</PL>
        <Badge kind="FLIP" at={L(3, 0.8)} />
      </Panel>
      <Panel from={L(4)}>
        <Title at={L(4)}>2 flips, 2 heads</Title>
        <PL at={L(4, 0.2)}>stop: 1</PL>
        <PL at={L(4, 0.4)} size={44} color={C.muted}>nothing beats a perfect 1</PL>
        <Badge kind="STOP" at={L(4, 0.6)} />
      </Panel>
      <Chime at={L(2, 0.92)} />
    </>
  );
};

const Back1: SceneComponent = ({ scene: s }) => {
  const L = (i: number, t = 0) => at(s, i, t);
  const over: Record<string, BS> = {
    '1,1': { v: '1', vAt: L(0, 0.55), k: 'stop', kAt: L(0, 0.55), pulse: [L(0), L(0, 0.7)] },
    '1,0': { v: '37/96', vAt: L(2, 0.3), k: 'flip', kAt: L(2, 0.3), pulse: [L(1), L(2, 0.3)] },
    '0,0': { v: '133/192', vAt: L(5, 0.5), k: 'answer', kAt: L(5, 0.5), pulse: [L(3), L(4)] },
  };
  const hl: HL[] = [
    { n: 1, h: 0, up: true, a: L(1, 0.4), b: L(3) }, { n: 1, h: 0, up: false, a: L(1, 0.4), b: L(3) },
    { n: 0, h: 0, up: true, a: L(3, 0.1), b: L(4) }, { n: 0, h: 0, up: false, a: L(3, 0.1), b: L(4) },
  ];
  return (
    <>
      <Lattice box={mk(4, over, [...colKeys(4, 3, 2)])} hl={hl} headersAt={-100} />
      <Panel from={L(0)} to={L(1)}>
        <Title at={L(0)}>1 flip, 1 head</Title>
        <PL at={L(0, 0.4)}>stop: 1</PL>
        <Badge kind="STOP" at={L(0, 0.6)} />
      </Panel>
      <Panel from={L(1)} to={L(3)}>
        <Title at={L(1)}>1 flip, 0 heads</Title>
        <PL at={L(1, 0.15)}>stop: 0</PL>
        <PL at={L(1, 0.45)}>flip: (1/4 + 25/48) ÷ 2</PL>
        <PL at={L(2, 0.2)}>= 37/96</PL>
        <PL at={L(2, 0.6)} color={C.red}>1/2 = 48/96</PL>
        <PL at={L(2, 0.7)} color={C.red}>37/96 &lt; 48/96</PL>
        <Badge kind="FLIP" at={L(2, 0.3)} />
      </Panel>
      <Panel from={L(3)} to={L(4)}>
        <Title at={L(3)}>Start: the first flip is forced</Title>
        <PL at={L(3, 0.2)}>after H: 1</PL>
        <PL at={L(3, 0.35)}>after T: 37/96</PL>
        <PL at={L(3, 0.6)} color={C.violet}>average the two boxes</PL>
      </Panel>
      <Panel from={L(4)} top={150}>
        <Title at={L(4)}>Start</Title>
        <PL at={L(4, 0.1)}>1 = 96/96</PL>
        <PL at={L(4, 0.4)}>96/96 + 37/96 = 133/96</PL>
        <PL at={L(4, 0.8)}>halve it: ÷ 2</PL>
        <PL at={L(5, 0.45)} size={66} color={GREEN_T} weight={900}>= 133/192</PL>
      </Panel>
      <AnswerDot x={1380} y={700} start={L(5, 0.3)} text="C" />
      <Text x={1520} y={655} w={380} size={72} weight={900} color={GREEN_T} style={fadeUp(useCurrentFrame(), L(5, 0.5))}>133/192</Text>
      <Chime at={L(5, 0.95)} />
    </>
  );
};

const Rule: SceneComponent = ({ scene: s }) => {
  const L = (i: number, t = 0) => at(s, i, t);
  const stopT: Record<string, number> = { '1,1': 0.3, '2,2': 0.5, '3,2': 0.7, '3,3': 0.7 };
  const flipKeys = ['1,0', '2,0', '2,1', '3,0', '3,1'];
  const over: Record<string, BS> = {};
  Object.entries(stopT).forEach(([k, t]) => {
    over[k] = { tag: 'H > T', tagAt: L(0, t), tagColor: GREEN_T, pulse: [L(0, t), L(0, t + 0.2)] };
  });
  flipKeys.forEach((k) => {
    over[k] = { dim: L(1, 0.05), tag: 'tie / behind', tagAt: L(1, 0.05), tagColor: C.muted };
  });
  return (
    <>
      <Lattice box={mk(4, over, Object.keys(FINAL))} headersAt={-100} legend={false} />
      <Panel from={L(1, 0.4)} top={240}>
        <PL at={L(1, 0.45)} size={62} color={GREEN_T} weight={900}>Stop the moment</PL>
        <PL at={L(1, 0.45)} size={62} color={GREEN_T} weight={900}>heads &gt; tails</PL>
        <PL at={L(1, 0.7)} size={46} color={C.muted}>(that is: you're ahead)</PL>
      </Panel>
    </>
  );
};

// ---------- paths ----------
const SEQS = ['HHHH', 'HHHT', 'HHTH', 'HHTT', 'HTHH', 'HTHT', 'HTTH', 'HTTT', 'THHH', 'THHT', 'THTH', 'THTT', 'TTHH', 'TTHT', 'TTTH', 'TTTT'];
const stopLen = (q: string) => (q[0] === 'H' ? 1 : q.startsWith('THH') ? 3 : 4);
const SCORE: Record<string, string> = { THHH: '2/3', THHT: '2/3', THTH: '1/2', THTT: '1/4', TTHH: '1/2', TTHT: '1/4', TTTH: '1/4', TTTT: '0' };
const Paths: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const orange = ['THTH', 'THTT', 'TTHH', 'TTHT', 'TTTH', 'TTTT'];
  const ot = [0.25, 0.4, 0.52, 0.64, 0.76, 0.9];
  return (
    <>
      {SEQS.map((q, i) => {
        const c = i % 4;
        const r = Math.floor(i / 4);
        const x = 140 + 260 * c;
        const y = 190 + 110 * r;
        const grp = q[0] === 'H' ? 'g' : q.startsWith('THH') ? 'p' : 'o';
        const gAt = grp === 'g' ? L(2, 0.05) : grp === 'p' ? L(3, 0.05) : L(4, 0.05);
        const col = f >= gAt ? (grp === 'g' ? C.green : grp === 'p' ? C.violet : C.amber) : C.line;
        const bg = f >= gAt ? (grp === 'g' ? 'rgba(33,196,93,0.12)' : grp === 'p' ? C.violetSoft : 'rgba(245,159,10,0.13)') : C.card;
        const sAt = grp === 'g' ? L(2, 0.35) : grp === 'p' ? L(3, 0.4) : L(4, ot[orange.indexOf(q)]);
        const score = grp === 'g' ? '1' : SCORE[q];
        const fade = ease(f, L(1, 0.15), 14);
        const sl = stopLen(q);
        return (
          <div key={q} style={{ position: 'absolute', left: x, top: y, width: 230, height: 72, opacity: ease(f, L(0, 0.1) + i * 5, 8) }}>
            <div style={{ width: 230, height: 72, boxSizing: 'border-box', borderRadius: 18, border: `5px solid ${col}`, background: bg, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 12px', fontSize: 40, fontWeight: 900 }}>
              <span>
                {q.slice(0, sl)}
                <span style={{ opacity: 1 - 0.72 * fade }}>{q.slice(sl)}</span>
              </span>
              <span style={{ fontSize: 42, color: grp === 'g' ? GREEN_T : grp === 'p' ? '#5b3fe0' : '#c27a00', opacity: ease(f, sAt, 8) }}>{score}</span>
            </div>
          </div>
        );
      })}
      <Panel from={L(1, 0.5)} top={150}>
        <PL at={L(1, 0.55)} size={50} color={C.muted}>each sequence: 1/16</PL>
        <PL at={L(2, 0.55)} color={GREEN_T}>8 × 1 = 8</PL>
        <PL at={L(3, 0.6)} color="#5b3fe0">2 × 2/3 = 4/3</PL>
        <PL at={L(4, 0.93)} color="#c27a00">six chips: 7/4</PL>
        <PL at={L(5, 0.5)}>8 + 4/3 + 7/4</PL>
        <PL at={L(6, 0.5)}>(96 + 16 + 21) / 192</PL>
        <PL at={L(7, 0.45)} size={66} color={GREEN_T} weight={900}>= 133/192</PL>
      </Panel>
      {[['Rule: fast', C.green, 140], ['Table: proves it is best', C.violet, 560]].map(([t, col, x], i) => (
        <div key={i} style={{ position: 'absolute', left: x as number, top: 660, width: i === 0 ? 380 : 540, textAlign: 'center', fontSize: 48, fontWeight: 900, color: '#fff', background: col as string, borderRadius: 22, padding: '14px 0', ...fadeUp(f, L(8, 0.2 + i * 0.35)) }}>{t}</div>
      ))}
    </>
  );
};

// ---------- traps ----------
const TrapRow: React.FC<{ y: number; at: number; tag: string; children: React.ReactNode; h?: number }> = ({ y, at: a, tag, children, h = 130 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 120, top: y, width: 1680, height: h, background: C.card, border: `5px solid ${C.red}`, borderRadius: 24, display: 'flex', alignItems: 'center', gap: 36, padding: '0 34px', boxSizing: 'border-box', ...fadeUp(f, a) }}>
      <div style={{ background: C.red, color: '#fff', borderRadius: 18, fontSize: 52, fontWeight: 900, padding: '4px 26px', whiteSpace: 'nowrap' }}>{tag}</div>
      <div style={{ fontSize: 48, fontWeight: 800, lineHeight: 1.2, whiteSpace: 'nowrap' }}>{children}</div>
    </div>
  );
};
const Traps: SceneComponent = ({ scene: s }) => {
  const L = (i: number, t = 0) => at(s, i, t);
  const f = useCurrentFrame();
  const x = ease(f, L(4, 0.55), 10);
  return (
    <>
      <TrapRow y={135} at={L(0, 0.1)} tag="A  1/2" h={150}>
        <div>stop after flip 1: (1 + 0) ÷ 2 = 1/2</div>
        <div style={{ opacity: ease(f, L(1, 0.3), 10) }}>flip all 4: 2 heads of 4 = 1/2</div>
      </TrapRow>
      <TrapRow y={295} at={L(2, 0.1)} tag="B  2/3">best score with only 3 flips</TrapRow>
      <TrapRow y={445} at={L(3, 0.1)} tag="D  17/24">best score with 5 flips</TrapRow>
      <TrapRow y={595} at={L(4, 0.1)} tag="E  3/4" h={150}>
        <div>
          (1 + <span style={{ position: 'relative', color: C.muted }}>1/2<span style={{ position: 'absolute', left: -4, right: -4, top: '52%', height: 6, background: C.red, transform: `scaleX(${x})`, transformOrigin: 'left' }} /></span>
          <span style={{ color: GREEN_T, opacity: x }}> 37/96</span>) ÷ 2 = <span style={{ position: 'relative' }}>3/4<span style={{ position: 'absolute', left: -4, right: -4, top: '52%', height: 6, background: C.red, opacity: x }} /></span>
        </div>
        <div style={{ opacity: x, color: GREEN_T }}>= 133/192</div>
      </TrapRow>
      <div style={{ position: 'absolute', left: 120, top: 765, width: 1680, textAlign: 'center', fontSize: 46, fontWeight: 900, color: C.red, ...fadeUp(f, L(5, 0.15)) }}>
        stop on a tie: 11/16 = 132/192 &lt; 133/192 (1/192 less)
      </div>
    </>
  );
};

const Variant: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Text x={200} y={140} w={1500} size={60} weight={900} color={C.violet} style={fadeUp(f, 4)}>Your turn: a variant</Text>
      <Text x={200} y={240} w={1500} size={56} weight={700} style={fadeUp(f, at(s, 0, 0.1))}>
        Same game, but you must flip <Mark on={at(s, 0, 0.5)}>at least 2</Mark> times and <Mark on={at(s, 0, 0.75)}>at most 3</Mark> times.
      </Text>
      <Slots x={300} y={520} n={3} solid={2} start={(i) => at(s, 0, 0.35 + i * 0.2)} />
      <Text x={160} y={580} w={1600} size={42} weight={800} color={C.muted} style={fadeUp(f, at(s, 0, 0.7))}>flips 1 and 2 are forced, flip 3 is your choice</Text>
      <Text x={200} y={650} w={1500} size={60} weight={900} style={fadeUp(f, at(s, 1, 0.1))}>What is the best expected score now?</Text>
    </>
  );
};

const VSOL: Record<string, { v: string; k: Kind }> = {
  '3,0': { v: '0', k: 'forced' }, '3,1': { v: '1/3', k: 'forced' }, '3,2': { v: '2/3', k: 'forced' }, '3,3': { v: '1', k: 'forced' },
  '2,0': { v: '1/6', k: 'flip' }, '2,1': { v: '1/2', k: 'tie' }, '2,2': { v: '1', k: 'stop' },
};
const VariantSol: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const col3t = [0.3, 0.45, 0.62, 0.85];
  const over: Record<string, BS> = {};
  range(4).forEach((h) => (over[key(3, h)] = { v: VSOL[key(3, h)].v, vAt: L(0, col3t[h]), k: 'forced', kAt: L(0, col3t[h]) }));
  over['2,0'] = { v: '1/6', vAt: L(1, 0.85), k: 'flip', kAt: L(1, 0.85), pulse: [L(1), L(2)] };
  over['2,1'] = { v: '1/2', vAt: L(3, 0.2), k: 'tie', kAt: L(3, 0.2), pulse: [L(2), L(3, 0.4)] };
  over['2,2'] = { v: '1', vAt: L(3, 0.8), k: 'stop', kAt: L(3, 0.8), pulse: [L(3, 0.55), L(3, 0.9)] };
  range(2).forEach((n) => range(n + 1).forEach((h) => { over[key(n, h)] = { ...over[key(n, h)], ghost: n < 2 }; }));
  const hl: HL[] = [
    { n: 2, h: 0, up: true, a: L(1, 0.2), b: L(2) }, { n: 2, h: 0, up: false, a: L(1, 0.2), b: L(2) },
    { n: 2, h: 1, up: true, a: L(2, 0.2), b: L(3, 0.5) }, { n: 2, h: 1, up: false, a: L(2, 0.2), b: L(3, 0.5) },
  ];
  const box = (n: number, h: number) => {
    if (h > n || n > 3) return undefined;
    const o = over[key(n, h)];
    return { show: 0, ...o } as BS;
  };
  return (
    <>
      <Lattice cols={3} box={box} hl={hl} headersAt={-100} legend={false} />
      <Text x={bx(0)} y={by(1) - 20} w={300} size={40} weight={800} color={C.muted} align="center" style={fadeUp(f, L(0, 0.05))}>must flip</Text>
      <Panel from={L(0, 0.05)} to={L(1)}>
        <PL at={L(0, 0.1)} size={46}>After 3 flips you must stop:</PL>
        <PL at={L(0, 0.3)}>0, 1/3, 2/3, 1</PL>
      </Panel>
      <Panel from={L(1)} to={L(2)}>
        <Title at={L(1)}>2 flips, 0 heads</Title>
        <PL at={L(1, 0.15)}>flip: (0 + 1/3) ÷ 2</PL>
        <PL at={L(1, 0.6)}>= 1/6</PL>
        <Badge kind="FLIP" at={L(1, 0.8)} />
      </Panel>
      <Panel from={L(2)} to={L(4)}>
        <Title at={L(2)}>2 flips, 1 head</Title>
        <PL at={L(2, 0.15)}>stop: 1/2</PL>
        <PL at={L(2, 0.35)}>flip: (1/3 + 2/3) ÷ 2</PL>
        <PL at={L(3, 0.1)}>= 1/2</PL>
        <Badge kind="EITHER" at={L(3, 0.2)} />
        <PL at={L(3, 0.55)} size={44} color={C.muted}>2 heads of 2: stop, score 1</PL>
      </Panel>
      <Panel from={L(4)}>
        <PL at={L(4, 0.1)} size={44} color={C.muted}>chance of each box</PL>
        <PL at={L(4, 0.2)} color="#c27a00">TT: 1/4</PL>
        <PL at={L(4, 0.45)} color="#c27a00">HT or TH: 1/2</PL>
        <PL at={L(4, 0.7)} color="#c27a00">HH: 1/4</PL>
        <PL at={L(5, 0.1)}>1/4 × 1/6 = 1/24</PL>
        <PL at={L(5, 0.3)}>1/2 × 1/2 = 6/24</PL>
        <PL at={L(5, 0.5)}>1/4 × 1 = 6/24</PL>
        <PL at={L(5, 0.8)}>1/24 + 6/24 + 6/24</PL>
        <PL at={L(6, 0.15)} size={72} color={GREEN_T} weight={900}>= 13/24</PL>
      </Panel>
      <Chime at={L(6, 0.85)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  return (
    <>
      <Lattice box={mk(4, {}, Object.keys(FINAL))} rev={L(0, 0.25)} headersAt={-100} legend={false} />
      <Panel from={L(0, 0.05)} top={230}>
        <PL at={L(0, 0.05)} size={64} color={C.violet} weight={900}>Start at the end</PL>
        <PL at={L(0, 0.4)} size={46} color={C.muted}>arrows now run right to left</PL>
      </Panel>
      <div style={{ position: 'absolute', left: 1230, top: 410, width: 620, ...fadeUp(f, L(1, 0.05)) }}>
        <div style={{ background: C.card, border: `5px solid ${C.green}`, borderRadius: 24, padding: '14px 30px', fontSize: 50, fontWeight: 900, marginBottom: 18, textAlign: 'center' }}>stop now</div>
        <div style={{ textAlign: 'center', fontSize: 44, fontWeight: 800, color: C.muted, marginBottom: 18 }}>vs</div>
        <div style={{ background: C.card, border: `5px solid ${C.violet}`, borderRadius: 24, padding: '14px 10px', fontSize: 46, fontWeight: 900, textAlign: 'center' }}>average of going on</div>
        <div style={{ textAlign: 'center', fontSize: 54, fontWeight: 900, color: GREEN_T, marginTop: 24, opacity: ease(f, L(1, 0.7), 10) }}>keep the bigger one</div>
      </div>
      <SignOff start={at(s, 2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(['Flip up to 4 times.', 'Stop whenever you like.', 'Best expected score?'], 4, 4, true),
  back4: Back4,
  back3: Back3,
  back2: Back2,
  back1: Back1,
  rule: Rule,
  paths: Paths,
  traps: Traps,
  variant: Variant,
  try2: makePause(['At least 2 flips, at most 3.', 'Best expected score?'], 3, 2, false),
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): H and T under a score bubble, forking to a STOP sign and a spinning coin. No answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Quit at', <span style={{ color: C.red }}>1/2?</span>]}>
    <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
      <defs>
        <radialGradient id="cg" cx="35%" cy="30%" r="75%">
          <stop offset="0" stopColor="#ffe08a" />
          <stop offset="0.6" stopColor={GOLD} />
          <stop offset="1" stopColor="#d99a0b" />
        </radialGradient>
      </defs>
      <rect x={215} y={6} width={250} height={110} rx={55} fill={C.violet} />
      <text x={340} y={64} fontSize={86} fontWeight={900} fill="#fff" textAnchor="middle" dominantBaseline="central" fontFamily="Nunito">1/2</text>
      
      {[[190, 'H'], [490, 'T']].map(([x, l]) => (
        <g key={l as string}>
          <circle cx={x as number} cy={235} r={100} fill="url(#cg)" stroke="#c98a07" strokeWidth={10} />
          <text x={x as number} y={241} fontSize={125} fontWeight={900} fill="#8a5a00" textAnchor="middle" dominantBaseline="central" fontFamily="Nunito">{l}</text>
        </g>
      ))}
      <defs>
        <marker id="ah" markerWidth="6" markerHeight="6" refX="4" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6 z" fill="#4b5563" /></marker>
      </defs>
      <path d="M300 345 L190 420" stroke="#4b5563" strokeWidth={12} strokeLinecap="round" markerEnd="url(#ah)" />
      <path d="M380 345 L490 420" stroke="#4b5563" strokeWidth={12} strokeLinecap="round" markerEnd="url(#ah)" />
      <polygon points={[0, 1, 2, 3, 4, 5, 6, 7].map((k) => { const an = (Math.PI / 4) * k + Math.PI / 8; return `${150 + 95 * Math.cos(an)},${535 + 95 * Math.sin(an)}`; }).join(' ')} fill={C.red} stroke="#fff" strokeWidth={8} />
      <text x={150} y={538} fontSize={58} fontWeight={900} fill="#fff" textAnchor="middle" dominantBaseline="central" fontFamily="Nunito">STOP</text>
      <ellipse cx={520} cy={535} rx={55} ry={92} fill="url(#cg)" stroke="#c98a07" strokeWidth={9} />
      <path d="M440 480 L418 460 M436 535 L406 535 M440 590 L418 610 M600 480 L622 460 M604 535 L634 535 M600 590 L622 610" stroke="#c98a07" strokeWidth={9} strokeLinecap="round" />
      <text x={520} y={540} fontSize={110} fontWeight={900} fill="#8a5a00" textAnchor="middle" dominantBaseline="central" fontFamily="Nunito">?</text>
    </svg>
  </ThumbFrame>
);

export type { Scene };
