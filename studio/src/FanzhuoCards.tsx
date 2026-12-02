import { AbsoluteFill } from 'remotion';
import { BrandMark } from './lib/Brand';
import { ZH_FONT } from './lib/fonts';
import { C } from './lib/theme';
import notes from './fanzhuo.json';

// "AMC 8 · 饭桌一问" Xiaohongshu image notes, for parents: one question a parent can SAY at dinner (one sentence, small
// numbers, mental math, a built-in trap), the answer + why kids miss it, a follow-up, the full-lesson video(s), and a
// "评论区回复「练习」" CTA (WeChat: 公众号 keyword auto-reply). The practice sheet (sent by DM) = questions + answers.
// Data: ./fanzhuo.json (one note per *-zh formula video). Registered as `xhs-fanzhuo-<slug>-NN` (Xiaohongshu),
// `…-wechat-NN` (only the cards that differ: 04 video pointer, 05 CTA) and `…-practice-NN`; tools/xhs_cards.py fanzhuo
// renders them into videos/<slug>/fanzhuo/ (NN.png, wechat-NN.png, practice-NN.png); tools/fanzhuo.py writes note.md.
// No domain, no link (China rules); the logo stays.
type Problem = { q: string; a: string; why: string };
type Note = {
  slug: string; num: number; topic: string; title: string; q: string; answer: string; trap: string; why: string; trapName: string; figure?: string;
  follow: { q: string; a: string; more?: string }; followNote: string; hint: string;
  videos: { title: string; sub: string }[]; practice: Problem[];
};
export const FANZHUO_NOTES = notes as Note[];

const hl = (t: string, c = C.primary) => <span style={{ color: c }}>{t}</span>;

const Trees: React.FC = () => (
  <svg viewBox="0 0 960 200" style={{ width: '100%' }}>
    <line x1={60} y1={150} x2={900} y2={150} stroke={C.line} strokeWidth={6} />
    {Array.from({ length: 10 }, (_, i) => 60 + i * (840 / 9)).map((x, i) => (
      <g key={i}>
        {i < 9 && <text x={x + 840 / 18} y={190} textAnchor="middle" fontSize={30} fontWeight={800} fill={C.red}>2</text>}
        <rect x={x - 5} y={95} width={10} height={55} fill="#8b5a2b" />
        <circle cx={x} cy={80} r={32} fill={C.primary} />
        <text x={x} y={90} textAnchor="middle" fontSize={30} fontWeight={900} fill="#fff">{i + 1}</text>
      </g>
    ))}
  </svg>
);

const FIGURES: Record<string, React.ReactNode> = { trees: <Trees /> };

const Frame: React.FC<{ children: React.ReactNode; gap?: number; center?: boolean }> = ({ children, gap = 44, center }) => (
  <AbsoluteFill style={{ background: C.bg, fontFamily: ZH_FONT, color: C.ink, alignItems: 'center', padding: '80px 64px 56px', gap }}>
    {center && <div style={{ flex: 1 }} />}
    {children}
    <div style={{ flex: 1 }} />
    <BrandMark size={60} />
  </AbsoluteFill>
);
const Chip: React.FC<{ children: React.ReactNode; bg?: string }> = ({ children, bg = C.violet }) => (
  <div style={{ background: bg, color: '#fff', borderRadius: 999, padding: '12px 36px', fontSize: 44, fontWeight: 800 }}>{children}</div>
);
const Box: React.FC<{ children: React.ReactNode; color?: string; bg?: string; size?: number }> = ({ children, color = C.ink, bg = C.card, size = 48 }) => (
  <div style={{ width: '100%', boxSizing: 'border-box', background: bg, color, borderRadius: 28, padding: '32px 40px', fontSize: size, fontWeight: 800, lineHeight: 1.45, boxShadow: bg === C.card ? '0 6px 20px rgba(0,0,0,0.06)' : undefined }}>{children}</div>
);
const Big: React.FC<{ children: React.ReactNode; size?: number }> = ({ children, size = 100 }) => (
  <div style={{ textAlign: 'center', fontSize: size, fontWeight: 900, lineHeight: 1.25 }}>{children}</div>
);

export const FanzhuoCard: React.FC<{ note: number; card: number; wechat?: boolean }> = ({ note, card, wechat }) => {
  const n = FANZHUO_NOTES[note];
  const chip = `AMC 8 · 饭桌一问 #${n.num} · ${n.topic}`;
  const figure = n.figure ? FIGURES[n.figure] : null;
  switch (card) {
    case 0:
      return (
        <Frame gap={60}>
          <Chip>{chip}</Chip>
          <div style={{ fontSize: 200, marginTop: 20 }}>🍚</div>
          <Big size={120}>今晚吃饭时<br />{hl('问问孩子')}这道题</Big>
          <div style={{ fontSize: 52, fontWeight: 800, color: C.muted }}>不用纸笔 · 30 秒 · 一听就会</div>
          <div style={{ fontSize: 52, fontWeight: 800, color: C.muted }}>看看孩子会不会掉进{hl('陷阱', C.red)} 👇</div>
        </Frame>
      );
    case 1:
      return (
        <Frame>
          <Chip>{chip}</Chip>
          <div style={{ fontSize: 50, fontWeight: 800, color: C.violet }}>👨‍👩‍👧 家长念出来：</div>
          <Box size={78}>“{n.q}”</Box>
          <div style={{ fontSize: 160 }}>🍽️</div>
          <div style={{ fontSize: 50, fontWeight: 800, color: C.muted, textAlign: 'center' }}>先别往下翻<br />等孩子说出答案 🤫</div>
        </Frame>
      );
    case 2:
      return (
        <Frame center={!figure}>
          <Chip bg={C.primary}>答案</Chip>
          <Big size={n.answer.length > 5 ? 120 : 150}>{hl(n.answer)}</Big>
          {figure}
          <Box color={C.red} bg="rgba(239,67,67,0.08)">⚠️ {n.trap}</Box>
          <Box>💡 {n.why}</Box>
          <div style={{ fontSize: 44, fontWeight: 800, color: C.muted, textAlign: 'center' }}>{n.trapName}</div>
        </Frame>
      );
    case 3:
      return (
        <Frame center>
          <Chip>再追问一句</Chip>
          <Box size={70} color={C.blue} bg="rgba(60,131,246,0.10)">🤔 “{n.follow.q}”</Box>
          <Box>✅ {n.follow.a}</Box>
          {n.follow.more && <Box>🚀 {n.follow.more}</Box>}
          <div style={{ fontSize: 46, fontWeight: 800, color: C.muted, textAlign: 'center' }}>{n.followNote}</div>
        </Frame>
      );
    case 4:
      return (
        <Frame center={n.videos.length < 2}>
          <Chip>孩子想知道为什么？</Chip>
          <Big size={84}>{n.videos.length > 1 ? '完整讲解 · 上下两集' : '完整讲解视频'}</Big>
          {n.videos.map((v, i) => (
            <Box key={i}>
              <div style={{ fontSize: 40, color: C.violet }}>▶ {n.videos.length > 1 ? (i ? '下集' : '上集') : 'AMC 8 核心公式'}</div>
              <div style={{ fontSize: 54, fontWeight: 900 }}>{v.title}</div>
              <div style={{ fontSize: 42, color: C.muted }}>{v.sub}</div>
            </Box>
          ))}
          <div style={{ fontSize: 48, fontWeight: 800, color: C.primary }}>{wechat ? '在视频号主页 👈' : '在主页合集里 👈'}</div>
        </Frame>
      );
    default:
      return (
        <Frame>
          <Chip bg={C.primary}>想要更多练习题？</Chip>
          <Big size={96}>{wechat ? '关注后回复' : '评论区回复'}<br />{hl('「练习」')}</Big>
          <div style={{ fontSize: 52, fontWeight: 800 }}>{wechat ? '自动发你一页打印版 📄' : '私信发你一页打印版 📄'}</div>
          <div style={{ width: 700, transform: 'rotate(-3deg)', boxShadow: '0 16px 40px rgba(0,0,0,0.14)', borderRadius: 20, overflow: 'hidden', background: C.card, padding: '30px 40px', boxSizing: 'border-box' }}>
            <div style={{ fontSize: 40, fontWeight: 900 }}>{n.topic} · {n.practice.length} 道练习</div>
            {n.practice.slice(0, 3).map((p, i) => (
              <div key={i} style={{ fontSize: 30, fontWeight: 700, color: C.muted, marginTop: 14, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{i + 1}. {p.q}</div>
            ))}
            <div style={{ fontSize: 30, fontWeight: 700, color: C.line, marginTop: 14 }}>……</div>
          </div>
          <div style={{ fontSize: 44, fontWeight: 800, color: C.muted }}>{n.practice.length} 道题 · 从易到难 · 附答案和讲解</div>
        </Frame>
      );
  }
};

/** The DM sheet: card 0 = questions with room to write, card 1 = answers. Print-friendly: white page. */
export const FanzhuoPractice: React.FC<{ note: number; card: number }> = ({ note, card }) => {
  const n = FANZHUO_NOTES[note];
  return (
    <AbsoluteFill style={{ background: '#fff', fontFamily: ZH_FONT, color: C.ink, padding: '70px 70px 50px', gap: 26 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 24 }}>
        <div style={{ fontSize: 54, fontWeight: 900, whiteSpace: 'nowrap' }}>{n.topic} · {card ? '答案' : `${n.practice.length} 道练习`}</div>
        <div style={{ fontSize: 34, fontWeight: 800, color: C.violet, whiteSpace: 'nowrap' }}>AMC 8 · 饭桌一问 #{n.num}</div>
      </div>
      {!card && <div style={{ fontSize: 34, fontWeight: 700, color: C.muted }}>姓名 ________　　日期 ________　　用时 ________</div>}
      <div style={{ height: 3, background: C.line }} />
      {n.practice.map((p, i) => (
        <div key={i} style={{ flex: card ? undefined : 1, display: 'flex', gap: 20 }}>
          <div style={{ fontSize: 44, fontWeight: 900, color: C.primary, width: 44 }}>{i + 1}</div>
          <div style={{ flex: 1 }}>
            {card ? (
              <>
                <div style={{ fontSize: 34, fontWeight: 700, color: C.muted, lineHeight: 1.4 }}>{p.q}</div>
                <div style={{ fontSize: 44, fontWeight: 900, marginTop: 6 }}>{hl(p.a)}</div>
                <div style={{ fontSize: 36, fontWeight: 700, lineHeight: 1.4 }}>{p.why}</div>
              </>
            ) : (
              <div style={{ fontSize: 42, fontWeight: 800, lineHeight: 1.45 }}>{p.q}</div>
            )}
          </div>
        </div>
      ))}
      <div style={{ flex: 1 }} />
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ fontSize: 32, fontWeight: 700, color: C.muted }}>{card ? '做错的题，回看讲解视频里的陷阱' : '答案在下一页 →'}</div>
        <BrandMark size={50} />
      </div>
    </AbsoluteFill>
  );
};
