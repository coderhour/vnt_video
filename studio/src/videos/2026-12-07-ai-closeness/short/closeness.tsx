// "The Math Inside AI" ep 3 short, "Which Is CLOSER?" (1080x1920, ~42 s), shared by the EN short (./Short.tsx) and the zh cut
// (../../2026-12-07-ai-closeness-zh/short/Short.tsx): text in T, every in-scene timing from at().
// Numbers (verify.py of the episode): songs A (2, 3), B (5, 7), C (8, 3); walking A->B 3 + 4 = 7, A->C 6; straight A->B:
// 3*3 = 9, 4*4 = 16, 9 + 16 = 25 = 5*5, so 5. Format: the visible trap (6 < 7 on screen from frame 0), two dot-chips as the guess.
// Layout: dark map panel x 60..920, y 440..1280; grid geo G (0..10) and Z (zoomed out so the slanted square fits).
import React from 'react';
import { AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, pop, range } from '../../../lib/anim';
import { at, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { CommentBubble, CtaPill, MUSIC, PushIn, SFX, Sfx, ShortFrame, choicePulse } from '../../../lib/Short';
import { Confetti } from '../../../lib/ui';
import { C } from '../../../lib/theme';
import { AI, AIPanel } from '../../../lib/AIView';
import { NUNITO, ZH_FONT } from '../../../lib/fonts';
import { COL, HeartSvg, ROW, Route, SONGS, STAIR, SongDot, TTag, Tile, Walker, growSq, gx, gy, type Geo, type Pt } from '../Composition';

export type Lang = 'en' | 'zh';

const PHOTO = { en: '2026-12-07-ai-closeness/headphones.jpg', zh: '2026-12-07-ai-closeness-zh/headphones.jpg' };
const CHIME_SRC = staticFile('brand/sfx/fs-817466.mp3');

const T = {
  en: {
    badge: 'Math Inside AI', chip: 'Math Inside AI', head: ['Which Is ', 'CLOSER?'], now: ['now playing', 'Song A ♥'], honest: 'tiny made-up song map',
    guess: 'Comment your guess!', strait6: 'straight = 6 too', birdQ: 'straight line?', pyth: 'Pythagorean theorem',
    rows: [{ label: 'walking: ', a: 'C 6', b: 'B 7', win: 'a' as const }, { label: 'straight: ', a: 'B 5', b: 'C 6', win: 'a' as const }],
    cta: 'Practice more at vantee.ai',
  },
  zh: {
    badge: 'AI里的数学', chip: 'AI里的数学', head: ['哪首更', '近？'], now: ['正在播放', '歌曲A ♥'], honest: '很小的、编出来的歌曲地图',
    guess: '评论你的猜测！', strait6: '直线也是6', birdQ: '直线？', pyth: '勾股定理',
    rows: [{ label: '走路：', a: 'C 6', b: 'B 7', win: 'a' as const }, { label: '直线：', a: 'B 5', b: 'C 6', win: 'a' as const }],
    cta: '练习更多题，就在 vantee.ai',
  },
};
const LangCtx = React.createContext<Lang>('en');
const useLang = () => React.useContext(LangCtx);
const useT = () => T[useLang()];

// ---------- geometry ----------
const G: Geo = { mx: 110, my: 470, cs: 78 };
const Z: Geo = { mx: 240, my: 480, cs: 70 }; // zoomed out: x -2..9 fits the panel
const S: Geo = { mx: 300, my: 640, cs: 56 }; // small figure of the end
const PX = 60, PY = 440, PW = 860, PH = 840;
const lerpG = (a: Geo, b: Geo, k: number): Geo => ({ mx: a.mx + (b.mx - a.mx) * k, my: a.my + (b.my - a.my) * k, cs: a.cs + (b.cs - a.cs) * k });
const GREEN = '#2fbf71', BLUE = '#4d8dff', AMB = '#f5b301';
const [A, B, Cc] = [SONGS.A, SONGS.B, SONGS.C];
const COR: Pt = [5, 3];
const off = (P: Pt[]): Pt[] => P.map(([x, y]) => [x + 2, y + 3] as Pt);
const SQ_ACROSS = off([[0, 0], [3, 0], [3, -3], [0, -3]]);
const SQ_UP = off([[3, 0], [7, 0], [7, 4], [3, 4]]);
const SQ_SLANT = off([[0, 0], [3, 4], [-1, 7], [-4, 3]]);
const UV: { u: Pt; v: Pt } = { u: [0.6, 0.8], v: [-0.8, 0.6] };
const THETA = (Math.atan2(-0.8, 0.6) * 180) / Math.PI;
const slotC = (i: number, j: number): Pt => [2 + (i + 0.5) * UV.u[0] + (j + 0.5) * UV.v[0], 3 + (i + 0.5) * UV.u[1] + (j + 0.5) * UV.v[1]];
const acrossC = (r: number, c: number): Pt => [2 + c + 0.5, 3 - (r + 0.5)];
const upC = (r: number, c: number): Pt => [5 + c + 0.5, 3 + r + 0.5];
const mid = (P: Pt[]): Pt => [P.reduce((a, p) => a + p[0], 0) / P.length, P.reduce((a, p) => a + p[1], 0) / P.length];

// ---------- small pieces ----------
const Panel: React.FC = () => (
  <div style={{ position: 'absolute', left: PX, top: PY, width: PW, height: PH, borderRadius: 36, background: `radial-gradient(120% 120% at 70% 40%, ${AI.bg1} 0%, ${AI.bg0} 62%)`, boxShadow: '0 14px 44px rgba(20,20,70,0.35)' }} />
);

const Svg: React.FC<{ clip?: boolean; children: React.ReactNode }> = ({ clip = true, children }) => (
  <svg width={1080} height={1920} style={{ position: 'absolute', left: 0, top: 0 }}>
    <defs><clipPath id="pclip"><rect x={PX} y={PY} width={PW} height={PH} rx={36} /></clipPath></defs>
    <g clipPath={clip ? 'url(#pclip)' : undefined}>{children}</g>
  </svg>
);

const GridLines: React.FC<{ g: Geo; op: number }> = ({ g, op }) => (
  <>
    {range(11).map((i) => (
      <React.Fragment key={i}>
        <line x1={gx(g, i)} y1={gy(g, 0)} x2={gx(g, i)} y2={gy(g, 10)} stroke={`rgba(150,170,255,${0.2 * op})`} strokeWidth={2} />
        <line x1={gx(g, 0)} y1={gy(g, i)} x2={gx(g, 10)} y2={gy(g, i)} stroke={`rgba(150,170,255,${0.2 * op})`} strokeWidth={2} />
      </React.Fragment>
    ))}
  </>
);

/** Dark label pill centred on (x, y) with a pop. */
const Tag: React.FC<{ x: number; y: number; color: string; size?: number; s?: number; o?: number; light?: boolean; children: React.ReactNode }> = ({ x, y, color, size = 76, s = 1, o = 1, light = false, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${s})`, opacity: o, whiteSpace: 'nowrap', background: light ? '#fff' : 'rgba(8,10,44,0.94)', border: `5px solid ${color}`, color: light ? color : '#fff', borderRadius: 999, padding: '0 26px', fontSize: size, fontWeight: 900, lineHeight: 1.15, boxShadow: `0 0 22px ${color}77` }}>{children}</div>
);

const Chip: React.FC = () => (
  <div style={{ position: 'absolute', left: 0, width: 1080, top: 262, display: 'flex', justifyContent: 'center' }}>
    <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '3px 32px', fontSize: 40, fontWeight: 900 }}>{useT().chip}</div>
  </div>
);

const Headline: React.FC<{ y?: number; size?: number }> = ({ y = 346, size = 78 }) => {
  const t = useT();
  return (
    <div style={{ position: 'absolute', left: 0, width: 1080, top: y, textAlign: 'center', fontSize: size, fontWeight: 900, lineHeight: 1.05, color: C.ink }}>
      {t.head[0]}<span style={{ color: C.primary }}>{t.head[1]}</span>
    </div>
  );
};

const wiggle = (f: number, s: number) => (f >= s && f < s + 14 ? 1 + 0.22 * Math.sin(((f - s) / 14) * Math.PI) : 1);

// ---------- the photo + "now playing" ----------
const Photo: React.FC<{ o?: number }> = ({ o = 1 }) => {
  const t = useT();
  return (
    <div style={{ position: 'absolute', left: 110, top: 470, width: 300, height: 300, borderRadius: 26, overflow: 'hidden', opacity: o, boxShadow: `0 10px 30px rgba(0,0,0,0.5), 0 0 30px ${AI.glow}33` }}>
      <Img src={staticFile(PHOTO[useLang()])} style={{ width: 300, height: 300, objectFit: 'cover' }} />
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: '28px 14px 10px', background: 'linear-gradient(transparent, rgba(8,10,44,0.92))', fontSize: 38, fontWeight: 900, lineHeight: 1.1, color: '#fff' }}>
        <div style={{ fontSize: 30, fontWeight: 800, color: AI.glow }}>{t.now[0]}</div>
        {t.now[1]}
      </div>
    </div>
  );
};

// ---------- the board of the hook / guess / end ----------
const Q_AT: Pt = [6.9, 5.6];
const P7: Pt = [3.7, 5.2]; // on the walking route's left (aha, reveal)
const P7H: Pt = [5, 5.8]; // hook / guess / end: on the stair, clear of the CTA pill
const P6: Pt = [5.2, 1.6];

const Board: React.FC<{ f: number; walk?: number; rb?: number; sB?: number; sC?: number; s7?: number; s6?: number; sQ?: number; q?: number; extra?: React.ReactNode }> = ({ f, walk = -1, rb = 30, sB = 1, sC = 1, s7, s6, sQ = 1, q = 1, extra }) => {
  const a7 = s7 ?? 1, a6 = s6 ?? 1;
  return (
    <>
      <Panel />
      <Svg>
        <GridLines g={G} op={1} />
        <Route g={G} pts={ROW} color={COL.C} w={12} ruler />
        <Route g={G} pts={STAIR} color={AI.amber} dash w={12} />
        {walk >= 0 && <Walker g={G} pts={STAIR} p={walk} />}
        {walk >= 0 && <Walker g={G} pts={ROW} p={walk} color={COL.C} />}
        <SongDot g={G} start={-30} id="A" r={30} heart />
        <SongDot g={G} start={-30} id="B" r={rb} scale={sB} fs={rb > 40 ? 64 : undefined} />
        <SongDot g={G} start={-30} id="C" r={rb} scale={sC} fs={rb > 40 ? 64 : undefined} />
      </Svg>
      <Tag x={gx(G, P7H[0])} y={gy(G, P7H[1])} color={AI.amber} s={a7}>7</Tag>
      <Tag x={gx(G, P6[0])} y={gy(G, P6[1])} color={COL.C} s={a6}>6</Tag>
      <div style={{ position: 'absolute', left: gx(G, Q_AT[0]), top: gy(G, Q_AT[1]), transform: `translate(-50%,-50%) scale(${sQ})`, fontSize: 170, fontWeight: 900, color: '#fff', opacity: q, textShadow: '0 0 30px rgba(255,255,255,0.7)' }}>?</div>
      <Honest />
      {extra}
    </>
  );
};

const Honest: React.FC = () => (
  <div style={{ position: 'absolute', left: 0, width: 1080, top: 1228, textAlign: 'center', fontSize: 34, fontWeight: 700, color: '#9fb0ff' }}>{useT().honest}</div>
);

// ---------- hook ----------
const Hook: SceneComponent = () => {
  const f = useCurrentFrame();
  const walk = f < 34 ? ease(f, 0, 30) : -1;
  return (
    <>
      <Chip />
      <Headline />
      <PushIn frames={30} origin="490px 440px">
        <Board f={f} walk={walk} s7={0.92 + 0.08 * pop(f, 0)} s6={0.92 + 0.08 * pop(f, 5)} sQ={0.92 + 0.08 * pop(f, 10)} extra={<Photo />} />
      </PushIn>
            <Sfx at={0} src={SFX.whoosh} volume={0.2} />
      <Sfx at={4} src={SFX.click} volume={0.3} />
      <Sfx at={10} src={SFX.click} volume={0.3} />
    </>
  );
};

// ---------- guess ----------
const Bird: React.FC<{ o: number }> = ({ o }) => (
  <svg width={110} height={90} viewBox="0 0 110 90" style={{ position: 'absolute', left: 150, top: 905, opacity: o }}>
    <path d="M8 44 C26 20 50 24 62 40 C70 26 92 22 104 30 C92 32 86 40 82 50 C74 70 48 82 26 66 C34 62 38 58 40 52 C28 56 16 52 8 44 Z" fill="#fff" />
    <circle cx={78} cy={36} r={3.5} fill={AI.bg0} />
  </svg>
);

const Guess: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = useT();
  const rb = 62 - 32 * (1 - ease(f, 0, 10));
  const grow = 30 + 32 * ease(f, 0, 10);
  const bub = at(scene, 0, 0.55);
  const birdO = ease(f, at(scene, 0, 0.3), 10);
  const arc = ease(f, at(scene, 0, 0.32), 22);
  void rb;
  return (
    <>
      <Chip />
      <Board f={f} rb={grow} sB={choicePulse(f, 0)} sC={choicePulse(f, 1)} s7={wiggle(f, at(scene, 0, 0.17))} s6={wiggle(f, 2)} extra={
        <>
          <Photo />
          <Svg>
            <path d="M 292 1000 Q 440 905 600 850" fill="none" stroke="#fff" strokeWidth={7} strokeLinecap="round" strokeDasharray="4 16" pathLength={1} strokeOpacity={0.9} style={{ strokeDashoffset: 0 }} opacity={arc} />
          </Svg>
          <Bird o={birdO} />
          <Tag x={600} y={924} color="#fff" size={40} s={ease(f, at(scene, 0, 0.4), 8)} o={birdO}>{t.birdQ}</Tag>
        </>
      } />
            <div style={{ position: 'absolute', left: 0, top: 0 }}>
        <Sequence from={bub} layout="none"><CommentBubble text={t.guess} choices={2} y={330} /></Sequence>
      </div>
    </>
  );
};

// ---------- the world of aha / reveal / end ----------
type Tiles = { appearG: number; appearB: number; flightStart: number; stagger: number; settled?: boolean } | null;

const tileNodes = (f: number, g: Geo, tl: Tiles, o: number) => {
  if (!tl) return { nodes: null, landed: 0 };
  const nodes: React.ReactNode[] = [];
  let landed = 0;
  range(25).forEach((k) => {
    const i = k % 5, j = Math.floor(k / 5);
    const green = k < 9;
    const idx = green ? k : k - 9;
    const src: Pt = green ? acrossC(Math.floor(idx / 3), idx % 3) : upC(Math.floor(idx / 4), idx % 4);
    const dst = slotC(i, j);
    const appear = tl.settled ? 1 : green ? ease(f, tl.appearG + idx * 2, 8) : ease(f, tl.appearB + idx * 1.5, 8);
    const e = tl.settled ? 1 : ease(f, tl.flightStart + k * tl.stagger, 42);
    if (e >= 0.999) landed++;
    const x = gx(g, src[0] + (dst[0] - src[0]) * e), y = gy(g, src[1] + (dst[1] - src[1]) * e);
    const arc = Math.sin(e * Math.PI) * 40;
    nodes.push(<Tile key={k} x={x} y={y - arc} rot={THETA * e} fill={green ? GREEN : BLUE} o={appear * o} s={0.65 + 0.35 * appear} u={g.cs} />);
  });
  return { nodes, landed };
};

type W = {
  g: Geo; gridOp: number; rowOp?: number; stairOp?: number; rb?: number; cOp?: number; line?: number; tri?: number; sqG?: number; sqB?: number; sqA?: number; sqOp?: number;
  tiles?: Tiles; walk?: number; photo?: boolean;
};

const poly = (g: Geo, P: Pt[]) => P.map(([x, y]) => `${gx(g, x)},${gy(g, y)}`).join(' ');

const World: React.FC<{ f: number; w: W; extraSvg?: React.ReactNode }> = ({ f, w, extraSvg }) => {
  const { g } = w;
  const sqOp = w.sqOp ?? 1;
  const sq = (P: Pt[], i: number, k: number, color: string, fill: number) =>
    k > 0 ? <polygon points={poly(g, growSq(P, i, k))} fill={color} fillOpacity={fill * sqOp} stroke={color} strokeOpacity={sqOp} strokeWidth={6} strokeLinejoin="round" /> : null;
  const { nodes } = tileNodes(f, g, w.tiles ?? null, sqOp);
  const cs = g.cs;
  return (
    <>
      <Panel />
      <Svg>
        <GridLines g={g} op={w.gridOp} />
        {sq(SQ_ACROSS, 0, w.sqG ?? 0, GREEN, 0.14)}
        {sq(SQ_UP, 3, w.sqB ?? 0, BLUE, 0.14)}
        {sq(SQ_SLANT, 0, w.sqA ?? 0, AMB, 0.12)}
        {nodes}
        {(w.tri ?? 0) > 0 && (
          <g opacity={w.tri}>
            <polygon points={poly(g, [A, COR, B])} fill="rgba(125,249,198,0.22)" stroke="#fff" strokeWidth={6} strokeLinejoin="round" />
            <path d={`M${gx(g, 5) - cs * 0.3} ${gy(g, 3)} v${-cs * 0.3} h${cs * 0.3}`} fill="none" stroke="#fff" strokeWidth={5} />
          </g>
        )}
        <g opacity={w.rowOp ?? 1}><Route g={g} pts={ROW} color={COL.C} w={12} ruler /></g>
        <g opacity={w.stairOp ?? 1}><Route g={g} pts={STAIR} color={AI.amber} dash w={12} /></g>
        {(w.line ?? 0) > 0 && <Route g={g} pts={[A, B]} p={w.line} color={AI.glow} w={14} />}
        {w.walk !== undefined && w.walk >= 0 && <Walker g={g} pts={STAIR} p={w.walk} />}
        {extraSvg}
        <SongDot g={g} start={-30} id="A" r={30} heart />
        <SongDot g={g} start={-30} id="B" r={w.rb ?? 30} />
        <g opacity={w.cOp ?? 1}><SongDot g={g} start={-30} id="C" r={w.rb ?? 30} /></g>
      </Svg>
    </>
  );
};

const Counter: React.FC<{ n: number; o: number; win?: boolean }> = ({ n, o, win }) => (
  <div style={{ position: 'absolute', left: 0, width: 1080, top: 322, display: 'flex', justifyContent: 'center', opacity: o }}>
    <div style={{ background: 'rgba(8,10,44,0.94)', border: `5px solid ${win ? AMB : AI.glow}`, borderRadius: 999, padding: '4px 40px', fontSize: 80, fontWeight: 900, color: '#fff', boxShadow: `0 0 26px ${win ? AMB : AI.glow}88` }}>
      <span style={{ color: GREEN }}>9</span> + <span style={{ color: BLUE }}>16</span> = <span style={{ color: AMB }}>{n}</span>
    </div>
  </div>
);

const bigNum = (g: Geo, p: Pt, text: string, color: string, o: number, s = 1, size = 130) => (
  <div style={{ position: 'absolute', left: gx(g, p[0]), top: gy(g, p[1]), transform: `translate(-50%,-50%) scale(${s})`, opacity: o, fontSize: size, fontWeight: 900, color: '#fff', WebkitTextStroke: `14px ${color}`, paintOrder: 'stroke fill', whiteSpace: 'nowrap', textShadow: `0 0 20px ${color}` }}>{text}</div>
);

// timings of the aha (shared with the reveal, which starts from its end state)
const ahaT = (scene: Parameters<SceneComponent>[0]['scene']) => {
  const a1 = at(scene, 1);
  const a2 = at(scene, 2);
  const a3 = at(scene, 3);
  const zoom = at(scene, 1, 0.36);
  const land = at(scene, 3, 0.72);
  const t0 = at(scene, 3, 0.04);
  const stagger = Math.max(0.5, (land - t0 - 42) / 24);
  return { a1, a2, a3, zoom, land, t0, stagger, sqA: at(scene, 1, 0.74), n9: at(scene, 2, 0.34), n16: at(scene, 2, 0.88) };
};

const Aha: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = useT();
  const k = ahaT(scene);
  const walkS = at(scene, 0, 0.5), walkE = at(scene, 0, 0.94);
  const walkP = ease(f, walkS, walkE - walkS);
  const zoomK = ease(f, k.zoom, 34);
  const g = lerpG(G, Z, zoomK);
  const tiles: Tiles = { appearG: k.a2 + 4, appearB: at(scene, 2, 0.55), flightStart: k.t0, stagger: k.stagger };
  const { landed } = tileNodes(f, g, tiles, 1);
  const n = f >= k.a3 ? landed : 0;
  const rb = 62 - 32 * ease(f, 0, 10);
  const lineP = ease(f, k.a1 + 4, 22);
  const walking = f >= walkS && f < k.a1;
  const showStair = f < k.a1 + 6 ? 1 : 1 - 0.0;
  void showStair;
  // step ticks: 3 across (1, 2, 3), 4 up (1, 2, 3, 4), each as the walker passes
  const stepAt = (i: number) => walkS + ((walkE - walkS) * (i + 1)) / 7;
  const ticks = range(7).map((i) => {
    const pos: Pt = i < 3 ? [2.5 + i, 3.0] : [5.0, 3.5 + (i - 3)];
    const n = i < 3 ? i + 1 : i - 2;
    return { i, pos, n };
  });
  const pillFade = 1 - ease(f, k.a1, 8);
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, 0, 8) }}><Photo /></div>
      <World f={f} w={{
        g, gridOp: 1 - 0.75 * zoomK, rowOp: f < at(scene, 0, 0.4) ? 1 : 1 - 0.5 * ease(f, at(scene, 0, 0.4), 10), rb, line: lineP, tri: ease(f, k.a1 + 14, 12),
        sqG: ease(f, k.a2, 24), sqB: ease(f, at(scene, 2, 0.5), 24), sqA: ease(f, k.sqA, 26), tiles: f >= k.a2 ? tiles : null,
        walk: walking ? walkP : -1,
      }} extraSvg={
        <g>
          {ticks.map(({ i, pos, n }) => {
            const s = pop(f, stepAt(i) - 4);
            if (f < stepAt(i) - 4 || f >= k.a1) return null;
            return (
              <g key={i} transform={`translate(${gx(g, pos[0]) + (i < 3 ? 0 : 38)} ${gy(g, pos[1]) + (i < 3 ? -34 : 0)}) scale(${s})`}>
                <circle r={24} fill="rgba(8,10,44,0.9)" stroke={AI.amber} strokeWidth={4} />
                <text textAnchor="middle" y={14} fontSize={38} fontWeight={900} fill="#fff">{n}</text>
              </g>
            );
          })}
        </g>
      } />
      {/* pills of the walking route fade when the straight line comes */}
      <Tag x={gx(G, P7H[0] + (P7[0] - P7H[0]) * ease(f, 0, 14))} y={gy(G, P7H[1] + (P7[1] - P7H[1]) * ease(f, 0, 14))} color={AI.amber} o={pillFade}>7</Tag>
      <Tag x={gx(G, P6[0])} y={gy(G, P6[1])} color={COL.C} o={pillFade * (f < at(scene, 0, 0.4) ? 1 : 0.5)}>6</Tag>
      <Tag x={gx(G, 6.2)} y={gy(G, 0.75)} color={COL.C} size={48} s={pop(f, at(scene, 0, 0.2))} o={(1 - ease(f, at(scene, 0, 0.62), 8)) * ease(f, at(scene, 0, 0.2), 4)}>{t.strait6}</Tag>
      {/* the straight line's "?" */}
      <Tag x={gx(G, 3.2)} y={gy(G, 5.3)} color={AI.glow} size={70} s={pop(f, k.a1 + 18)} o={(f >= k.a1 + 18 ? 1 : 0) * (1 - ease(f, k.zoom, 10))}>?</Tag>
      {bigNum(Z, [3.5, 1.5], '9', GREEN, ease(f, k.n9, 6) * (1 - ease(f, k.t0 + 6, 8)), pop(f, k.n9))}
      {bigNum(Z, [7, 5], '16', BLUE, ease(f, k.n16, 6) * (1 - ease(f, k.t0 + 14, 8)), pop(f, k.n16))}
      <Counter n={n} o={ease(f, k.a3, 8)} />
      {/* sfx */}
      {range(7).map((i) => <Sfx key={i} at={stepAt(i) - 4} src={SFX.click} volume={0.22} />)}
      <Sfx at={k.a1 + 4} src={SFX.whoosh} volume={0.25} />
      <Sfx at={k.zoom} src={SFX.whoosh} volume={0.25} />
      <Sfx at={k.a2 + 8} src={SFX.click} volume={0.25} />
      <Sfx at={at(scene, 2, 0.5)} src={SFX.click} volume={0.25} />
      {range(8).map((i) => <Sfx key={`t${i}`} at={k.t0 + 42 + i * 3 * k.stagger} src={SFX.click} volume={0.22} />)}
      <Sfx at={k.land} src={SFX.click} volume={0.3} />
    </>
  );
};

// ---------- reveal ----------
const Reveal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = useT();
  const hit = at(scene, 0, 0.84);
  const zs = at(scene, 0, 0.42);
  const zk = ease(f, zs, 30);
  const g = lerpG(Z, G, zk);
  const sqOp = 1 - ease(f, zs, 18);
  const five = at(scene, 0, 0.66);
  const chime = at(scene, 0, 0.94);
  const l1 = at(scene, 1);
  const fo = 1 - ease(f, zs, 14);
  const pop5 = pop(f, five);
  return (
    <>
      <World f={f} w={{
        g, gridOp: 0.25 + 0.75 * zk, rowOp: 0.5 + 0.5 * zk, stairOp: 1 - 0.55 * ease(f, zs + 10, 14), rb: 30, cOp: 1 - 0.4 * ease(f, hit, 10), line: 1, tri: 1 - ease(f, zs, 14),
        sqG: 1, sqB: 1, sqA: 1, sqOp, tiles: { appearG: 0, appearB: 0, flightStart: 0, stagger: 1, settled: true },
      }} extraSvg={
        <>
          {f >= hit && (
            <g transform={`translate(${gx(g, B[0])} ${gy(g, B[1])}) scale(${pop(f, hit)})`}>
              <circle r={54} fill="none" stroke={C.green} strokeWidth={9} style={{ filter: `drop-shadow(0 0 14px ${C.green})` }} />
              <g transform="translate(40 -40)"><circle r={28} fill={C.green} /><path d="M-13 1 L-4 11 L14 -10" stroke="#fff" strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" /></g>
            </g>
          )}
        </>
      } />
      <div style={{ opacity: fo }}>{bigNum(Z, mid(SQ_SLANT), '5 × 5 = 25', AMB, ease(f, at(scene, 0, 0.04), 8), pop(f, at(scene, 0, 0.04)), 76)}</div>
      {/* the walking-route tags return small, the winner's tags on the straight line */}
      <Tag x={gx(G, 6.1)} y={gy(G, 4.4)} color={AI.amber} size={60} o={0.5 * ease(f, zs + 14, 10)}>7</Tag>
      <div style={{ position: 'absolute', left: gx(G, P6[0]) - 75, top: gy(G, P6[1]), width: 150, height: 10, background: C.red, borderRadius: 5, transform: `translateY(-50%) rotate(-8deg) scaleX(${ease(f, hit + 2, 8)})`, opacity: ease(f, zs + 14, 4) }} />
      <Tag x={gx(G, P6[0])} y={gy(G, P6[1])} color={COL.C} o={ease(f, zs + 14, 10) * (1 - 0.45 * ease(f, hit, 10))}>6</Tag>
      <Tag x={gx(G, 2.9)} y={gy(G, 5.9)} color={AI.glow} size={90} s={pop5} o={f >= five ? 1 : 0}>5</Tag>
      {/* scoreboard */}
      {t.rows.map((r, i) => {
        const st = l1 + 4 + i * 12;
        const winStyle: React.CSSProperties = { color: AI.glow, textShadow: `0 0 18px ${AI.glow}` };
        return (
          <div key={i} style={{ position: 'absolute', left: 0, width: 1080, top: 292 + i * 74, display: 'flex', justifyContent: 'center', opacity: ease(f, st, 8), transform: `translateY(${(1 - ease(f, st, 10)) * 16}px)` }}>
            <div style={{ background: 'rgba(8,10,44,0.94)', borderRadius: 999, padding: '0 38px', fontSize: 52, fontWeight: 900, color: '#fff', lineHeight: 1.3, whiteSpace: 'nowrap', border: `4px solid rgba(140,160,255,0.4)` }}>
              <span style={{ color: '#c9d2ff' }}>{r.label}</span>
              <span style={r.win === 'a' ? winStyle : { color: '#8c93c8' }}>{r.a}</span>
              <span style={{ color: '#8c93c8' }}> · </span>
              <span style={{ color: '#8c93c8' }}>{r.b}</span>
            </div>
          </div>
        );
      })}
      <Sfx at={0} src={SFX.click} volume={0.25} />
      <Sfx at={zs} src={SFX.whoosh} volume={0.25} />
      <Sfx at={five} src={SFX.click} volume={0.3} />
      <Sfx at={Math.max(0, hit - 31)} src={SFX.riser} volume={0.3} />
      <Sequence from={chime} durationInFrames={60} layout="none"><Audio src={CHIME_SRC} volume={0.3} /></Sequence>
      <Confetti x={gx(G, B[0])} y={gy(G, B[1])} start={chime} seed={25} />
      <Sfx at={l1 + 4} src={SFX.click} volume={0.25} />
      <Sfx at={l1 + 16} src={SFX.click} volume={0.25} />
    </>
  );
};

// ---------- end ----------
const End: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = useT();
  const cut = at(scene, 0, 0.5);
  const first = f < cut;
  const sc = (P: Pt[], i: number, color: string) => <polygon points={poly(S, P)} fill={color} fillOpacity={0.4} stroke={color} strokeWidth={5} strokeLinejoin="round" />;
  return (
    <>
      <Chip />
      {first ? (
        <>
          <Panel />
          <Svg>
            {sc(SQ_ACROSS, 0, GREEN)}{sc(SQ_UP, 0, BLUE)}{sc(SQ_SLANT, 0, AMB)}
            <polygon points={poly(S, [A, COR, B])} fill="#fff" stroke="#fff" strokeWidth={5} strokeLinejoin="round" />
            <path d={`M${gx(S, 5) - 18} ${gy(S, 3)} v-18 h18`} fill="none" stroke={AI.bg0} strokeWidth={4} />
          </Svg>
          {bigNum(S, [3.5, 1.5], '9', GREEN, 1, 1, 86)}
          {bigNum(S, [7, 5], '16', BLUE, 1, 1, 86)}
          {bigNum(S, mid(SQ_SLANT), '25', AMB, 1, 1, 96)}
          <div style={{ position: 'absolute', left: PX, width: PW, top: 470, textAlign: 'center', fontSize: 64, fontWeight: 900, color: '#fff', opacity: ease(f, 0, 8) }}>{t.pyth}</div>
          <div style={{ position: 'absolute', left: PX, width: PW, top: 556, textAlign: 'center', fontSize: 84, fontWeight: 900, color: '#fff', opacity: ease(f, 6, 8) }}>
            <span style={{ color: GREEN }}>9</span> + <span style={{ color: BLUE }}>16</span> = <span style={{ color: AMB }}>25</span>
          </div>
        </>
      ) : (
        <>
          <Headline />
          <Board f={f} extra={<Photo />} />
                  </>
      )}
      <div style={{ opacity: fadeTo(f, scene.frames - 20, 0, 14) }}>
        <CtaPill start={at(scene, 0, 0.55)} y={864} text={t.cta} />
      </div>
      <Sfx at={0} src={SFX.whoosh} volume={0.2} />
      <Sfx at={cut} src={SFX.whoosh} volume={0.2} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = { hook: Hook, guess: Guess, aha: Aha, reveal: Reveal, end: End };
const withLang = (lang: Lang) => Object.fromEntries(Object.entries(SCENES).map(([id, S2]) => [id, ((p) => <LangCtx.Provider value={lang}><S2 {...p} /></LangCtx.Provider>) as SceneComponent]));
const BY_LANG = { en: withLang('en'), zh: withLang('zh') };

export const ClosenessShort: React.FC<{ timeline: Timeline | null; lang: Lang }> = ({ timeline, lang }) =>
  timeline ? <ShortFrame timeline={timeline} scenes={BY_LANG[lang]} badge={T[lang].badge} font={lang === 'zh' ? ZH_FONT : undefined} captions={lang === 'en' ? 'words' : 'box'} music={MUSIC} /> : null;

/** Cover (1080x1920): the hook over the photo and the map (7 vs 6, a "?" between B and C), no "5". */
export const ClosenessCover: React.FC<{ lang: Lang }> = ({ lang }) => {
  const t = T[lang];
  const CG: Geo = { mx: 220, my: 1060, cs: 64 };
  return (
    <LangCtx.Provider value={lang}>
      <AIPanel style={{ fontFamily: lang === 'zh' ? ZH_FONT : NUNITO }}>
        <div style={{ position: 'absolute', left: 0, width: 1080, top: 200, textAlign: 'center', fontSize: 150, fontWeight: 900, lineHeight: 1.02, textShadow: '0 4px 24px rgba(0,0,0,0.5)' }}>
          {lang === 'zh' ? '哪首' : t.head[0]}<br /><span style={{ color: AI.glow }}>{lang === 'zh' ? '更近？' : t.head[1]}</span>
        </div>
        <Img src={staticFile(PHOTO[lang])} style={{ position: 'absolute', left: 340, top: 620, width: 400, height: 400, objectFit: 'cover', borderRadius: 34, boxShadow: `0 20px 60px rgba(0,0,0,0.55), 0 0 40px ${AI.glow}33` }} />
        <svg width={1080} height={1920} style={{ position: 'absolute', left: 0, top: 0 }}>
          <Route g={CG} pts={ROW} color={COL.C} w={14} ruler />
          <Route g={CG} pts={STAIR} color={AI.amber} dash w={14} />
          <SongDot g={CG} start={-30} id="A" r={38} heart />
          <SongDot g={CG} start={-30} id="B" r={38} />
          <SongDot g={CG} start={-30} id="C" r={38} />
        </svg>
        <TTag x={gx(CG, 3.7)} y={gy(CG, 5.2)} color={AI.amber} size={110}>7</TTag>
        <TTag x={gx(CG, 5.2)} y={gy(CG, 1.6)} color={COL.C} size={110}>6</TTag>
        <div style={{ position: 'absolute', left: gx(CG, 6.9), top: gy(CG, 5.6), transform: 'translate(-50%,-50%)', fontSize: 230, fontWeight: 900, color: '#fff', textShadow: '0 0 30px rgba(255,255,255,0.7)' }}>?</div>
      </AIPanel>
    </LangCtx.Provider>
  );
};

export { HeartSvg };
