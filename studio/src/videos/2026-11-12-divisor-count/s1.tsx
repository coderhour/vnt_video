import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { C } from '../../lib/theme';
import { AMB, BLU, F, GRN, HookChips, Pl, Row, TEAL, Tile, TokRow, VIO, RED, Mk, tA, tB, tG, tV, tT, P1, type Tok } from './parts';

// ---------------- intro ----------------
const CARD_W = 400;
const CARD_H = 300;
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = F(f, at(scene, 1, 0), 24); // cards shrink to the corner chips
  const guess = at(scene, 0, 0.78);
  const spin = Math.min(1, Math.max(0, (f - guess) / 26));
  const card = (cx: number, cy: number, n: string, tx: number, ty: number) => {
    const sc = 1 - 0.72 * k;
    const x = cx + (tx - cx) * k;
    const y = cy + (ty - cy) * k;
    return (
      <div style={{ position: 'absolute', left: x - CARD_W / 2, top: y - CARD_H / 2, width: CARD_W, height: CARD_H, transform: `scale(${sc})`, opacity: 1 - ease(f, at(scene, 1, 0) + 18, 8), background: C.card, borderRadius: 40, boxShadow: '0 10px 36px rgba(30,40,80,0.10)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 170, fontWeight: 900 }}>
        {n}
      </div>
    );
  };
  const q = (cx: number) => {
    const pl = 1 + 0.06 * Math.sin((f / 30) * Math.PI * 2);
    return (
      <div style={{ position: 'absolute', left: cx - 200, width: 400, top: 620, display: 'flex', justifyContent: 'center', opacity: 1 - k, transform: `scale(${pl})` }}>
        <div style={{ background: GRN, color: '#fff', borderRadius: 999, padding: '8px 40px', fontSize: 58, fontWeight: 900 }}>? divisors</div>
      </div>
    );
  };
  const ringO = ease(f, guess - 4, 6) * (1 - k);
  return (
    <>
      {card(640, 400, '100', 185, 148)}
      {card(1280, 400, '96', 470, 148)}
      <div style={{ position: 'absolute', left: 860, width: 200, top: 345, textAlign: 'center', fontSize: 84, fontWeight: 900, color: VIO, opacity: 1 - k }}>vs</div>
      {q(640)}
      {q(1280)}
      <svg width={200} height={200} viewBox="-100 -100 200 200" style={{ position: 'absolute', left: 860, top: 440, opacity: ringO }}>
        <g transform={`rotate(${spin * 360})`}>
          <circle r={62} fill="none" stroke={C.line} strokeWidth={16} />
          {[0, 120, 240].map((a) => (
            <line key={a} x1={0} y1={-62} x2={0} y2={-92} stroke={VIO} strokeWidth={14} strokeLinecap="round" transform={`rotate(${a})`} />
          ))}
          <path d="M 0 -62 A 62 62 0 0 1 54 -31" fill="none" stroke={GRN} strokeWidth={16} strokeLinecap="round" />
        </g>
      </svg>
      <div style={{ position: 'absolute', left: 560, width: 1300, top: 118, textAlign: 'center', fontSize: 100, fontWeight: 900, opacity: F(f, at(scene, 1, 0), 18), transform: `translateX(${(1 - F(f, at(scene, 1, 0), 18)) * 120}px)` }}>
        Number of <span style={{ color: GRN }}>Divisors</span>
      </div>
      <HookChips a="?" b="?" o={ease(f, at(scene, 1, 0) + 18, 10)} />
    </>
  );
};

// ---------------- says ----------------
export const stripPos = (i: number): [number, number] => [800 + i * 88, 168];
const TILES = [1, 2, 3, 4, 6, 12];
const bigPos = (i: number): [number, number] => [600 + i * 150, 500];
export const Strip: React.FC<{ show: number; ringAts?: number[]; o?: number }> = ({ show, ringAts, o = 1 }) => {
  const f = useCurrentFrame();
  const k = F(f, show, 18);
  return (
    <div style={{ opacity: o }}>
      {TILES.map((n, i) => {
        const [bx, by] = bigPos(i);
        const [sx, sy] = stripPos(i);
        return <Tile key={n} x={bx + (sx - bx) * k} y={by + (sy - by) * k} text={String(n)} start={-100} scale={1 - 0.42 * k} ring={GRN} ringAt={ringAts ? ringAts[i] : 99999} />;
      })}
    </div>
  );
};

export const Says: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sh = at(scene, 2, 0);
  const tileAt = [0.6, 0.68, 0.76, 0.83, 0.9, 0.96].map((t) => at(scene, 1, t));
  const k = F(f, sh, 18);
  const tiles = TILES.map((n, i) => {
    const [bx, by] = bigPos(i);
    const [sx, sy] = stripPos(i);
    return <Tile key={n} x={bx + (sx - bx) * k} y={by + (sy - by) * k} text={String(n)} start={tileAt[i]} scale={1 - 0.42 * k} badge={String(i + 1)} badgeAt={tileAt[i] + 4} />;
  });
  const t = (i: number, p: number) => at(scene, i, p);
  const row1: Tok[] = [
    { tex: 'n =', show: t(2, 0.2) },
    { tex: `${tB('p')}^{${tB('a')}}`, show: t(2, 0.5), pop: true },
    { tex: `${tV('q')}^{${tV('b')}}`, show: t(2, 0.78), pop: true },
    { tex: `${tT('r')}^{${tT('c')}}`, show: t(4, 0.2), pop: true },
    { tex: '\\cdots', show: t(4, 0.3) },
  ];
  const row2: Tok[] = [
    { tex: '\\#\\text{divisors} =', show: t(3, 0.1) },
    { tex: `(${tB('a')}`, show: t(3, 0.45) },
    { tex: P1, show: t(3, 0.58), pop: true },
    { tex: ')', show: t(3, 0.6) },
    { tex: `(${tV('b')}`, show: t(3, 0.78) },
    { tex: P1, show: t(3, 0.9), pop: true },
    { tex: ')', show: t(3, 0.92) },
    { tex: `(${tT('c')}`, show: t(4, 0.4) },
    { tex: P1, show: t(4, 0.5), pop: true },
    { tex: ')', show: t(4, 0.52) },
    { tex: '\\cdots', show: t(4, 0.62) },
  ];
  const twelveO = 1 - F(f, sh, 10);
  return (
    <>
      <HookChips a="?" b="?" />
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 250, display: 'flex', justifyContent: 'center', opacity: F(f, 0, 10) * (1 - F(f, at(scene, 1, 0.55), 10)) }}>
        <div style={{ background: GRN, color: 'fff', borderRadius: 999, padding: '10px 50px', fontSize: 72, fontWeight: 900 }}>Divisors = factors</div>
      </div>
      <div style={{ position: 'absolute', left: 200, width: 330, top: 400, textAlign: 'center', fontSize: 210, fontWeight: 900, opacity: F(f, at(scene, 1, 0.35), 12) * twelveO }}>12</div>
      {tiles}
      <Row x={960} y={640} center tex={`12 \\text{ has } ${tG('6')} \\text{ divisors}`} start={t(1, 0.5)} out={sh} size={96} />
      <TokRow x={170} y={290} toks={row1} size={100} />
      <Pl cx={960} y={455} start={t(2, 0.88)} color={VIO} size={46}>p and q are primes</Pl>
      <TokRow x={170} y={570} toks={row2} size={92} />
    </>
  );
};

// ---------------- check ----------------
export const Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p: number) => at(scene, i, p);
  const out12 = t(2, 0);
  const three = f >= t(0, 0.7) ? tV('3^1') : tV('3');
  const flash = [0, 1, 2, 3, 4, 5].map((i) => t(1, 0.8 + i * 0.03));
  const ex = (n: string, c: string) => (f >= 0 ? `${c}{${n}}` : n);
  void ex;
  return (
    <>
      <HookChips a="?" b="?" />
      <Strip show={-1000} ringAts={flash} />
      <Row x={960} y={290} center tex={`12 = ${tB('2^2')} \\times ${three}`} start={0} out={out12} size={128} />
      <Row x={500} y={500} tex={`(${tB('2')}${P1})(${tV('1')}${P1})`} start={t(1, 0.0)} out={out12} size={104} />
      <Row x={500} y={630} tex={`= 3 \\times 2${f >= t(1, 0.74) ? ` = ${tG('6')}` : ''}`} start={t(1, 0.42)} out={out12} size={104} />
      <Pl cx={960} y={300} start={t(2, 0.02)} out={t(3, 0)} color={VIO} size={60}>p, q: different PRIMES</Pl>
      <Tile x={800} y={560} text="6" start={t(2, 0.52)} out={t(3, 0)} color={RED} outline={RED} size={64} w={130} h={110} />
      <Tile x={1120} y={560} text="4" start={t(2, 0.72)} out={t(3, 0)} color={RED} outline={RED} size={64} w={130} h={110} />
      <Mk x={850} y={500} ok={false} start={t(2, 0.58)} out={t(3, 0)} />
      <Mk x={1170} y={500} ok={false} start={t(2, 0.78)} out={t(3, 0)} />
      <Pl cx={960} y={300} start={t(3, 0.02)} color={GRN} size={60}>counts 1 and the number itself</Pl>
      <Tile x={800} y={560} text="1" start={t(3, 0.3)} ring={GRN} ringAt={t(3, 0.34)} size={64} w={130} h={110} />
      <Tile x={1120} y={560} text="12" start={t(3, 0.6)} ring={GRN} ringAt={t(3, 0.64)} size={64} w={130} h={110} />
      <div style={{ position: 'absolute', left: 840, top: 540, fontSize: 1, opacity: 0 }}>{pop(f, 0)}</div>
    </>
  );
};

void [AMB, BLU, TEAL, tA];
