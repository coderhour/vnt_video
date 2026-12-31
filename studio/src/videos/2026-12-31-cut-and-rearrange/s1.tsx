import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { BrandMark } from '../../lib/Brand';
import { at, type SceneComponent } from '../../lib/Explainer';
import { C } from '../../lib/theme';
import { AMB, AMB_T, BLU, BLU_T, Draw, figR, GRN, GRN_T, HOLE, lump, map, mix, MIDSQ, type P, Ov, Piece, Pill, poly, PUR, pulse, span, SQ10, T, ARM } from './kit';
import { Chime, EqRow, Hi, Mk, Say, Snap, wf } from './parts';

/** "10" above and "6" at the left of figure R, as on screen in the intro and the demo. */
const Dim6: React.FC<{ o: number }> = ({ o }) => (
  <g opacity={o}>
    <path d="M 160 310 V 730" stroke={C.muted} strokeWidth={5} strokeDasharray="14 11" />
    <path d="M 142 310 H 178 M 142 730 H 178" stroke={C.muted} strokeWidth={5} strokeLinecap="round" />
    <T x={105} y={520} s={60}>6</T>
  </g>
);
const R = figR(200, 730, 70);

// ---------------------------------------------------------------- intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const hook = 1 - ease(f, L(2) - 6, 10);
  const tBite = wf(scene, 0, 'bite');
  const tBump = wf(scene, 0, 'bump');
  const tCut = wf(scene, 1, 'one');
  const tw = wf(scene, 1, 'slide');
  const cut = ease(f, tCut, 14);
  const nudge = -16 * pulse(f, tw, 22);
  const tVan = wf(scene, 2, 'vantee', 0, -4);
  const tTitle = wf(scene, 3, 'cut', 0, -6);
  const tO = ease(f, tTitle, 12);
  const X = lump(690, 720, 90);
  const [t1, t2] = [wf(scene, 3, 'it turns'), wf(scene, 3, 'strange shape')];
  const p1 = ease(f, t1 + 12, 32);
  const p2 = ease(f, t2 + 10, 32);
  const done = ease(f, wf(scene, 3, 'you already'), 12);
  return (
    <>
      {hook > 0 && (
        <div style={{ opacity: hook }}>
          <Ov>
            <Piece d={cut > 0 ? R.body : R.full} c={BLU} t={BLU_T} w={7} />
            {cut > 0 && <Piece d={R.bump} c={mix(cut, BLU, AMB)} t={mix(cut, BLU_T, AMB_T)} w={7} dx={nudge} />}
            <Draw pts={[[900, 310], [900, 730]]} p={cut} dash c={C.ink} w={7} />
            <path d={R.edgeL} fill="none" stroke={AMB} strokeWidth={18} strokeLinecap="round" opacity={span(f, tBite, tBite + 36)} />
            <path d={R.edgeR} fill="none" stroke={AMB} strokeWidth={18} strokeLinecap="round" opacity={span(f, tBump, tBump + 34)} />
            <Dim6 o={1} />
            <T x={550} y={270} s={60}>10</T>
            <T x={650} y={520} s={150} c={BLU}>?</T>
          </Ov>
          <Say x={1180} y={370} w={680} start={wf(scene, 0, "what's")} size={96} weight={900} color={BLU}>What&apos;s the area?</Say>
        </div>
      )}
      <Say x={960} y={190} w={1200} align="center" start={L(2)} out={tTitle - 10} size={110} weight={900}>Hi!</Say>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 380, display: 'flex', justifyContent: 'center', opacity: ease(f, tVan, 12) * (1 - ease(f, tTitle - 10, 10)), transform: `scale(${pop(f, tVan)})` }}>
        <BrandMark size={150} />
      </div>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 140, textAlign: 'center', fontSize: 140, fontWeight: 900, color: AMB, opacity: tO }}>Cut and rearrange</div>
      {/* the half disc (6 right) and the triangle (3 down) slide home; both moves are exact */}
      <div style={{ opacity: tO }}>
        <Ov>
          <Piece d={X.body} c={mix(done, BLU, GRN)} t={mix(done, BLU_T, GRN_T)} w={6} />
          <Piece d={X.disc} dx={540 * (1 - p1)} p={p1} at={X.m([0.4, 1.5])} w={6} />
          <Piece d={X.tri} dy={270 * (1 - p2)} p={p2} at={X.m([3.5, 2.6])} w={6} c={PUR} t="#ddd6ff" />
          <path d={X.rect} fill={GRN_T} stroke={GRN} strokeWidth={9} strokeLinejoin="round" opacity={done} />
        </Ov>
      </div>
      <Snap at={t1 + 42} />
      <Snap at={t2 + 40} />
    </>
  );
};

// ---------------------------------------------------------------- signals
export const Signals: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cards = [
    { body: <>…an odd shape with <Hi on={wf(scene, 0, 'matching')}>matching edges</Hi>…</>, tag: 'slide a piece across', at: wf(scene, 0, 'slide') },
    { body: <>…<Hi on={wf(scene, 1, 'leftover')}>the part that&apos;s left</Hi>… <Hi on={wf(scene, 1, 'missing')}>lengths missing</Hi>…</>, tag: 'build bigger, then subtract', at: wf(scene, 1, 'build') },
    { body: <>…<Hi on={wf(scene, 2, 'what')}>what fraction</Hi> is shaded?…</>, tag: 'look for equal pieces', at: wf(scene, 2, 'look') },
  ];
  const r = figR(1440, 316, 22);
  const p = ease(f, wf(scene, 0, 'slide') + 4, 28);
  const m2 = map(1480, 572, 17);
  const tB = wf(scene, 1, 'build');
  const tS = wf(scene, 1, 'subtract');
  const tE = wf(scene, 2, 'equal');
  return (
    <>
      {cards.map((c, i) => (
        <div key={i} style={{ position: 'absolute', left: 100, top: 135 + i * 240, width: 1720, height: 216, background: C.card, borderRadius: 28, boxShadow: '0 6px 22px rgba(30,40,80,0.1)', ...fadeUp(f, at(scene, i), 14) }}>
          <div style={{ position: 'absolute', left: 30, top: 58, width: 100, height: 100, borderRadius: '50%', background: AMB, color: '#fff', fontSize: 64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i + 1}</div>
          <div style={{ position: 'absolute', left: 170, top: 20, fontSize: 56, fontWeight: 700, whiteSpace: 'nowrap' }}>{c.body}</div>
          <Pill x={170} y={118} t={c.tag} color={AMB} solid={false} o={ease(f, c.at, 10)} />
        </div>
      ))}
      <Ov>
        <g opacity={ease(f, wf(scene, 0, 'an odd'), 10)}>
          <Piece d={r.body} c={BLU} t={BLU_T} />
          <Piece d={r.bump} dx={r.slide * p} p={p} at={r.bumpAt} c={mix(p, BLU, AMB)} t={mix(p, BLU_T, AMB_T)} />
          <path d={r.edgeL} fill="none" stroke={AMB} strokeWidth={11} opacity={span(f, wf(scene, 0, 'bite'), wf(scene, 0, 'slide'))} />
          <path d={r.edgeR} fill="none" stroke={AMB} strokeWidth={11} opacity={span(f, wf(scene, 0, 'and bump'), wf(scene, 0, 'slide'))} />
        </g>
        <g opacity={ease(f, wf(scene, 1, 'leftover'), 10)}>
          <path d={`${poly(SQ10.map(m2))} ${poly(HOLE.map(m2))}`} fillRule="evenodd" fill={BLU_T} stroke={BLU} strokeWidth={5} strokeLinejoin="round" />
          <path d={poly(SQ10.map(m2))} fill="none" stroke={GRN} strokeWidth={11} opacity={ease(f, tB, 10)} />
          <path d={poly(HOLE.map(m2))} fill="url(#hatch)" opacity={ease(f, tS, 8)} />
        </g>
        <g opacity={ease(f, wf(scene, 2, 'fraction'), 10)}>
          <rect x={1460} y={640} width={234} height={156} fill="#fff" stroke={C.ink} strokeWidth={6} />
          <g opacity={ease(f, wf(scene, 2, 'shaded'), 8)}><rect x={1460} y={640} width={78} height={156} fill={BLU} fillOpacity={0.55} /></g>
          {range(3).map((i) => <Draw key={i} pts={i < 2 ? [[1538 + 78 * i, 640], [1538 + 78 * i, 796]] : [[1460, 718], [1694, 718]]} p={ease(f, tE + 5 * i, 12)} w={6} />)}
          <rect x={1460} y={640} width={234} height={156} fill="none" stroke={C.ink} strokeWidth={6} />
        </g>
      </Ov>
      <Snap at={wf(scene, 0, 'slide') + 30} />
    </>
  );
};

// ---------------------------------------------------------------- steps
export const Steps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const starts = [wf(scene, 0, 'ask'), wf(scene, 1, 'pick'), wf(scene, 2, 'check'), wf(scene, 2, 'find')];
  const txt = ['Which easy shape is hiding?', 'Pick your move', 'Check the fit', 'Find the area'];
  const y = (i: number) => 140 + i * 172;
  const mv = [wf(scene, 1, 'slide'), wf(scene, 1, 'build'), wf(scene, 1, 'equal')];
  const r = figR(650, 418, 11);
  const p = ease(f, mv[0] + 6, 24);
  const m = map(940, 434, 9.6);
  const ms = map(1427, 433, 8.6);
  const fit = [wf(scene, 2, 'no gaps'), wf(scene, 2, 'no overlaps'), wf(scene, 2, 'no stretching')];
  return (
    <>
      {txt.map((t, i) => (
        <div key={i} style={{ position: 'absolute', left: 60, top: y(i), width: 1800, height: 156, background: C.card, borderRadius: 28, boxShadow: '0 6px 22px rgba(30,40,80,0.09)', ...fadeUp(f, i === 0 ? 0 : starts[i], 12) }}>
          <div style={{ position: 'absolute', left: 28, top: 33, width: 90, height: 90, borderRadius: '50%', background: AMB, color: '#fff', fontSize: 58, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i + 1}</div>
          <div style={{ position: 'absolute', left: 150, top: 40, fontSize: 56, fontWeight: 900, whiteSpace: 'nowrap', opacity: ease(f, starts[i], 10) }}>{t}</div>
        </div>
      ))}
      <Ov>
        <rect x={1120} y={168} width={200} height={100} fill={GRN_T} stroke={GRN} strokeWidth={6} opacity={ease(f, wf(scene, 0, 'rectangle'), 8)} />
        <rect x={1440} y={163} width={110} height={110} fill={GRN_T} stroke={GRN} strokeWidth={6} opacity={ease(f, wf(scene, 0, 'a square', 1), 8)} />
        <g opacity={ease(f, mv[0], 8)}>
          <Piece d={r.body} c={BLU} t={BLU_T} w={4} />
          <Piece d={r.bump} dx={r.slide * p} p={p} at={r.bumpAt} w={4} />
        </g>
        <g opacity={ease(f, mv[1], 8)}>
          <path d={poly(SQ10.map(m))} fill={BLU_T} stroke={GRN} strokeWidth={6} />
          <path d={poly(HOLE.map(m))} fill={C.card} stroke={BLU} strokeWidth={4} />
          <path d={poly(HOLE.map(m))} fill="url(#hatch)" opacity={ease(f, wf(scene, 1, 'subtract'), 8)} />
        </g>
        <g opacity={ease(f, mv[2], 8)}>
          {[MIDSQ, ...ARM].map((a, i) => <path key={i} d={poly(a.map(ms))} fill={i ? BLU_T : '#9dc0fb'} stroke={BLU} strokeWidth={4} opacity={ease(f, mv[2] + 4 * i, 8)} />)}
        </g>
      </Ov>
      {['slide', 'build, subtract', 'equal pieces'].map((t, i) => <Say key={i} x={[806, 1052, 1545][i]} y={360} w={380} start={i === 1 ? wf(scene, 1, 'subtract') : mv[i]} size={48}>{t}</Say>)}
      {['no gaps', 'no overlaps', 'no stretching'].map((t, i) => {
        const x = [640, 990, 1420][i];
        return <div key={i}><Mk x={x} y={535} ok start={fit[i]} /><Say x={x + 68} y={531} w={360} start={fit[i]} size={48}>{t}</Say></div>;
      })}
      <Ov><g opacity={ease(f, wf(scene, 2, 'area'), 8)}><rect x={690} y={684} width={200} height={100} fill={GRN} stroke={GRN} strokeWidth={6} /></g></Ov>
      <Snap at={mv[0] + 28} />
    </>
  );
};

// ---------------------------------------------------------------- demo
const CHIP4 = ['Which easy shape?', 'Pick your move: slide', 'Check the fit', 'Find the area'];
export const Demo: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const act = [L(2), wf(scene, 3, 'cut'), wf(scene, 3, 'it fills'), L(4), 99999];
  const tBite = wf(scene, 1, 'bite');
  const tBump = wf(scene, 1, 'bump');
  const tHalf = wf(scene, 1, 'half');
  const tRect = wf(scene, 2, 'a rectangle', 1);
  const tCut = wf(scene, 3, 'cut');
  const tSl = wf(scene, 3, 'slide');
  const p = ease(f, tSl, 62);
  const land = tSl + 62;
  const cut = ease(f, tCut, 15);
  const g = ease(f, wf(scene, 3, 'exactly'), 14);
  const merged = ease(f, L(4), 10);
  const [e1, e2, e3, e4] = [wf(scene, 4, 'ten'), wf(scene, 4, 'times'), wf(scene, 4, 'sixty'), wf(scene, 4, 'pi')];
  return (
    <>
      <Ov>
        <Piece d={R.body} c={mix(g, BLU, GRN)} t={mix(g, BLU_T, GRN_T)} w={6} />
        {/* where the bump was */}
        <path d={R.edgeR} fill="none" stroke={C.muted} strokeWidth={5} strokeDasharray="12 11" opacity={cut * (1 - merged)} />
        <Piece d={R.bump} dx={R.slide * p} p={p} at={R.bumpAt} c={mix(cut, BLU, mix(g, AMB, GRN))} t={mix(cut, BLU_T, mix(g, AMB_T, GRN_T))} w={6} />
        {cut === 0 && <path d={R.full} fill={BLU_T} stroke={BLU} strokeWidth={6} strokeLinejoin="round" />}
        <path d={R.rect} fill="none" stroke={GRN} strokeWidth={8} strokeDasharray="22 16" opacity={span(f, tRect, tSl + 50)} />
        <path d={R.edgeL} fill="none" stroke={AMB} strokeWidth={14} strokeLinecap="round" opacity={span(f, tBite, L(2)) * (0.75 + 0.25 * Math.cos(Math.max(0, f - tHalf) / 5))} />
        <path d={R.edgeR} fill="none" stroke={AMB} strokeWidth={14} strokeLinecap="round" opacity={span(f, tBump, L(2)) * (0.75 + 0.25 * Math.cos(Math.max(0, f - tHalf) / 5))} />
        <Draw pts={[[900, 310], [900, 730]]} p={cut} dash w={7} o={1 - ease(f, tSl + 20, 10)} />
        <path d={R.rect} fill={GRN_T} stroke={GRN} strokeWidth={9} strokeLinejoin="round" opacity={merged} />
        {(['top', 'bottom'] as const).map((k) => <Draw key={k} pts={k === 'top' ? [[200, 310], [900, 310]] : [[200, 730], [900, 730]]} p={ease(f, wf(scene, 0, k), 14)} o={1 - ease(f, L(1), 8)} w={12} c={C.ink} />)}
        <T x={550} y={268} s={60} o={ease(f, wf(scene, 0, 'ten'), 8)}>10</T>
        <T x={550} y={778} s={60} o={span(f, wf(scene, 0, 'ten') + 4, L(2))}>10</T>
        <Dim6 o={ease(f, wf(scene, 0, 'six'), 8)} />
      </Ov>
      {CHIP4.map((t, i) => {
        const on = f >= act[i] && f < act[i + 1];
        const was = f >= act[i + 1];
        return (
          <div key={i} style={{ position: 'absolute', left: 1160, top: 140 + i * 96, width: 700, boxSizing: 'border-box', background: on ? AMB : C.card, color: on ? '#fff' : was ? C.ink : C.muted, borderRadius: 22, padding: '8px 26px', fontSize: 50, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', ...fadeUp(f, 4 * i, 12) }}>{i + 1}. {t}</div>
        );
      })}
      <EqRow x={1180} y={560} size={88} ps={['10', '\\times 6', '=60']} ts={[e1, e2, e3]} />
      <Pill x={1190} y={715} w={150} size={80} t="π" color={C.muted} solid={false} o={ease(f, wf(scene, 4, 'never'), 8)} />
      <Ov><Draw pts={[[1196, 822], [1334, 720]]} p={ease(f, e4, 8)} c={C.red} w={9} /></Ov>
      <Snap at={land} />
      <Chime at={e3 + 4} />
    </>
  );
};

// ---------------------------------------------------------------- safe
const CELLS: P[] = [[0, 0], [1, 0], [0, 1], [0, 2]];
const Ell: React.FC<{ g?: boolean }> = ({ g }) => {
  // the L-shaped piece: four 84 px cells, drawn round the centre of its 2 × 3 box
  const d = 'M -84 -126 H 0 V 42 H 84 V 126 H -84 Z';
  return g ? <path d={d} fill="none" stroke={C.muted} strokeWidth={5} strokeDasharray="12 10" /> : (
    <>
      <path d={d} fill={AMB_T} />
      {CELLS.map((c, i) => <rect key={i} x={-84 + 84 * c[0]} y={42 - 84 * c[1]} width={84} height={84} fill="none" stroke={AMB} strokeWidth={3} opacity={0.6} />)}
      <path d={d} fill="none" stroke={AMB} strokeWidth={7} strokeLinejoin="round" />
    </>
  );
};
export const Safe: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const [tS, tT, tF] = [wf(scene, 0, 'slide'), wf(scene, 0, 'turn'), wf(scene, 0, 'flip')];
  const [ps, pt, pf] = [ease(f, tS, 28), ease(f, tT, 22), ease(f, tF, 28)];
  const o0 = 1 - ease(f, L(1) - 8, 8);
  // line 1: a 1200 × 360 rectangle cut by two wavy lines; the outer pieces close in
  const o1 = span(f, L(1), L(2) - 6);
  const wv = (x0: number) => range(61).map((i): P => [x0 + 34 * Math.sin((i / 60) * 2 * Math.PI), 290 + i * 6]);
  const [w1, w2] = [wv(740), wv(1160)];
  const rev = (a: P[]) => [...a].reverse();
  const gap = 90 * (1 - ease(f, L(1) + 4, 26));
  const once = ease(f, wf(scene, 1, 'exactly once'), 12);
  // line 2: whole = part + rest
  const [tW, tP, tR] = [wf(scene, 2, 'whole'), wf(scene, 2, 'part'), wf(scene, 2, 'rest')];
  const o2 = ease(f, L(2), 8);
  return (
    <>
      <Ov>
        <g opacity={o0}>
          {ps > 0 && <g transform="translate(330 420)"><Ell g /></g>}
          {pf > 0 && <g transform="translate(860 420) rotate(90)"><Ell g /></g>}
          {/* the flip swings over the dashed line x = 1070 */}
          <line x1={1070} y1={270} x2={1070} y2={570} stroke={C.muted} strokeWidth={6} strokeDasharray="14 11" opacity={ease(f, tF - 10, 8)} />
          <g transform={`translate(1070 0) scale(${Math.cos(Math.PI * pf)} 1) translate(-1070 0) translate(${330 + 530 * ps} 420) rotate(${90 * pt})`} opacity={ease(f, 0, 12)}><Ell /></g>
        </g>
        <g opacity={o1}>
          <Piece d={poly([[360, 290], ...w1, [360, 650]])} dx={-gap} c={mix(once, BLU, GRN)} t={mix(once, BLU_T, GRN_T)} w={6} />
          <Piece d={poly([...w1, ...rev(w2)])} c={mix(once, AMB, GRN)} t={mix(once, AMB_T, GRN_T)} w={6} />
          <Piece d={poly([...w2, [1560, 650], [1560, 290]])} dx={gap} c={mix(once, PUR, GRN)} t={mix(once, '#ddd6ff', GRN_T)} w={6} />
        </g>
        <g opacity={o2}>
          <rect x={360} y={280} width={1200} height={150} rx={6} fill={GRN_T} stroke={GRN} strokeWidth={7} opacity={Math.max(0.35, ease(f, tW, 8))} />
          <g opacity={ease(f, tP, 10)}><rect x={360} y={480} width={800} height={150} rx={6} fill={BLU_T} stroke={BLU} strokeWidth={7} /></g>
          <g opacity={ease(f, tR, 8)}><rect x={1160} y={480} width={400} height={150} rx={6} fill="url(#hatch)" stroke={C.muted} strokeWidth={7} /></g>
          <T x={960} y={355} s={64} o={ease(f, tW, 8)}>whole</T>
          <T x={760} y={555} s={64} o={ease(f, tP, 10)} c={BLU}>part you want</T>
          <T x={1360} y={555} s={64} o={ease(f, tR, 8)}>rest</T>
        </g>
      </Ov>
      {[['slide', 595, tS], ['turn', 860, tT], ['flip', 1280, tF]].map(([t, x, s], i) => <Say key={i} x={x as number} y={195} w={300} align="center" start={s as number} out={L(1) - 8} size={60} color={AMB} weight={900}>{t}</Say>)}
      <Pill x={760} y={650} w={400} t="same area" size={60} color={GRN} o={ease(f, wf(scene, 0, 'area'), 8) * o0} />
      {['no gaps', 'no overlaps'].map((t, i) => {
        const s = wf(scene, 1, t);
        const x = [560, 990][i];
        return <div key={i} style={{ opacity: o1 }}><Mk x={x} y={705} ok start={s} size={62} /><Say x={x + 80} y={697} w={400} start={s} size={56}>{t}</Say></div>;
      })}
      <Say x={960} y={180} w={1200} align="center" start={wf(scene, 1, 'counted')} out={L(2) - 6} size={60} weight={900} color="#0a9f6a">every bit counted once</Say>
      <Say x={960} y={140} w={1500} align="center" start={tW} size={72} weight={900}>whole = <span style={{ opacity: ease(f, tP, 8) }}>part</span> <span style={{ opacity: ease(f, tR, 8) }}>+ rest</span></Say>
      <Say x={960} y={690} w={1500} align="center" start={tR + 6} size={72} weight={900} color={BLU}>part = whole − rest</Say>
    </>
  );
};
