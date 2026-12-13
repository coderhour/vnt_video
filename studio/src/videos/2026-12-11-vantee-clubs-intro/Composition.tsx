// Vantee Clubs page video (vnt /vantee-clubs, #clubs-play; 1920x1080, ~45 s). Clubs isn't built ("Coming soon"), so
// there are no app screens: the page's pictures + mock cards, each tagged "Example" (the page: "Examples of activities you
// could organize in Vantee Clubs"). Follows the page: hero -> four interests -> Create / Explore together / Share ->
// "Private, invite-only clubs. No strangers." -> educators -> "Join the waitlist". Mock names are fictional.
import React from 'react';
import { Img } from 'remotion';
import { T, makeFilm } from '../2026-11-18-brand-film-90s/film';
import { softShadow } from '../2026-11-06-vantee-intro/polish';
import { Cards, Chip, Hero, Mock, MockTitle, ProductEnd, Row, appTimeline, pic, two, type VP } from '../2026-12-11-vantee-learn-intro/products';

export const SLUG = '2026-12-11-vantee-clubs-intro';
const P = pic(SLUG);
const HEAD = two('Take on projects and', 'challenges together.');
const LILAC = 'rgba(123,97,255,0.12)';

const Ideas: React.FC<VP> = () => (
  <Cards w={205} gap={20} items={[
    { img: P('card_3d.webp'), title: '3D printing', sub: 'Design a phone stand.' },
    { img: P('card_minecraft.webp'), title: 'Minecraft', sub: 'Build a city together.' },
    { img: P('card_math.webp'), title: 'Math competitions', sub: 'Prepare for AMC 8 or AMC 10.' },
    { img: P('card_coding.webp'), title: 'Coding and robotics', sub: 'Build a robot or a game.' },
  ]} />
);

const Create: React.FC<VP> = () => (
  <Mock>
    <MockTitle>Robot Builders</MockTitle>
    <Chip text="Private · invite-only" color={T.lilac} bg={LILAC} />
    <div style={{ height: 18 }} />
    <Row at={20} dot={T.lilac} title="Maya" sub="Started the club" />
    <Row at={30} dot={T.g500} title="Leo" sub="Classmate" chip={<Chip text="Joined" />} />
    <Row at={40} dot="#f59e0b" title="Sam" sub="Friend" chip={<Chip text="Invited" color={T.lilac} bg={LILAC} />} />
    <Row at={50} dot="#0ea5e9" title="Ms. Chen" sub="Robotics coach" chip={<Chip text="Coach" />} />
  </Mock>
);

const Explore: React.FC<VP> = ({ s }) => (
  <Mock>
    <MockTitle>Project: a line-following robot</MockTitle>
    <Row at={16} dot={T.g500} title="Leo" sub="How do I make it turn when it reaches the black line?" />
    <Row at={Math.round(s.frames * 0.22)} dot={T.lilac} title="Vantee" sub="What does the sensor read on white, and on black? Print both and compare." chip={<Chip text="Guidance" color={T.lilac} bg={LILAC} />} />
    <Row at={Math.round(s.frames * 0.4)} dot="#0ea5e9" title="Ms. Chen" sub="Good question. Try a lower threshold too." />
    <Row at={Math.round(s.frames * 0.58)} dot={T.lilac} title="Maya" sub="It works! Sharing our test run." />
  </Mock>
);

const Share: React.FC<VP> = () => (
  <Mock>
    <MockTitle>This week in Robot Builders</MockTitle>
    <Row at={16} dot={T.lilac} title="Maya" sub="The robot follows the line" chip={<Chip text="🎉 6" />} />
    <Row at={28} dot={T.g500} title="Leo" sub="3D-printed a sensor mount" chip={<Chip text="👏 4" />} />
    <Row at={40} dot="#f59e0b" title="Sam" sub="First robot program" chip={<Chip text="⭐ 5" />} />
  </Mock>
);

const Coaches: React.FC<VP> = () => (
  <Img src={P('educators.webp')} style={{ width: 860, borderRadius: 30, boxShadow: softShadow(36, { color: '#05472f', strength: 0.9 }) }} />
);

const DEFS = {
  hook: { full: () => <Hero img={P('hero.webp')} icon={P('tab_clubs.webp')} name="Vantee Clubs" pill="Coming soon" head={HEAD} /> },
  ideas: { head: two('Find something you love.', 'Explore it together.'), size: 60, sub: 'From building robots to preparing for math competitions.', view: Ideas },
  create: { kicker: '1 · CREATE A CLUB', head: two('Start with a', 'shared interest.'), sub: 'Invite friends, classmates, or students you know.', view: Create },
  explore: { kicker: '2 · LEARN, EXPLORE AND CREATE', head: two('Explore it', 'together.'), sub: 'Take on projects, ask questions, share ideas and get guidance at your own pace.', view: Explore },
  share: { kicker: '3 · SHARE AND CELEBRATE', head: two('Share', 'your progress.'), sub: 'Share what you’ve made, see each other’s progress, and stay inspired.', view: Share },
  safe: { center: true, head: two('Private, invite-only clubs.', 'No strangers.'), sub: 'AI guidance that encourages independent thinking and supports human coaches.' },
  coaches: { kicker: 'FOR TUTORS, EDUCATORS AND COACHES', size: 64, head: two('Keep learning going', 'between sessions.'), sub: 'A private space for your students to continue projects and share progress.', view: Coaches },
  end: { full: () => <ProductEnd icon={P('tab_clubs.webp')} name="Vantee Clubs" head={HEAD} cta="Join the waitlist" ctaBg={T.lilac} line="Coming soon · Get early access updates" /> },
};
export const Video = makeFilm(DEFS);

// 30 s cut (`APP`, wide only; tools/app_preview.sh): music + on-screen text, no educators scene. NOT for the Apple App
// Store: Clubs isn't built, every card is a tagged "Example" mock (Apple rejects previews of features the app lacks).
export const APP = {
  sizes: ['wide'] as const,
  timeline: appTimeline([['hook', 4], ['ideas', 4], ['create', 4], ['explore', 4.5], ['share', 4], ['safe', 3.5], ['end', 4.5]]),
  Video: makeFilm(DEFS),
};
