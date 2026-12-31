import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Gift, Heart, MailOpen, Music, Sparkles, Star, VolumeX, RotateCcw, ChevronRight, PartyPopper, Flower2, Cat } from 'lucide-react';
import AsciiPortrait from './components/AsciiPortrait.jsx';
import { CONFIG } from './config.js';

const GIFTS = [
  { title: 'RESPECT', icon: '🙏', photo: CONFIG.giftPhotos[0], pos: '50% 16%', caption: 'A teacher like you deserves all the respect in the world, Ma\'am. 🙏' },
  { title: 'HAPPINESS', icon: '😊', photo: CONFIG.giftPhotos[1], pos: '50% 30%', caption: 'Your smile in this moment is my favourite memory, Ma\'am. 😊' },
  { title: 'SUCCESS', icon: '🏆', photo: CONFIG.giftPhotos[2], pos: '50% 30%', caption: 'May 2027 bring you success as bright as your smile, Ma\'am. 🏆' },
  { title: 'FROM MY HEART', icon: '💖', photo: null, caption: null,
    text: `Ma'am, some gifts cannot be wrapped in a box.\n\nYour guidance when I was confused, your encouragement when I doubted myself, and your belief in me — these are the real gifts I received from you.\n\nI may not say it every day, but I will always be grateful that I got to learn from you. Whatever I become in life, a part of it will always be because of you.\n\nThank you for everything, Ma'am. 💖` },
];

const LETTER = `Dear Pramila Ma'am,

As this New Year begins, I just wanted to take a moment to thank you.

In our class gift exchange, destiny gave me your name, Ma'am. So this small surprise is specially for you.

Teachers play a special role in shaping our lives. Your guidance, encouragement and the knowledge you share make a difference that students carry with them beyond the classroom.

This is just a small surprise from one of your students to express respect, gratitude and appreciation.

May 2027 bring you beautiful moments, endless happiness, good health and great success.

You truly deserve all the wonderful things life has to offer.

With lots of respect and warm wishes,

Your Favourite Student,
Vignesh ❤️`;

function Particles() {
  const dots = useMemo(() => Array.from({ length: 90 }, (_, i) => ({
    left: (i * 37.7) % 100, top: (i * 53.3) % 100,
    size: 2 + ((i * 7) % 4), delay: (i % 12) * 0.7, dur: 6 + (i % 7),
  })), []);
  return <div className="particles" aria-hidden="true">{dots.map((d, i) => (
    <span key={i} style={{ left: d.left + '%', top: d.top + '%', width: d.size, height: d.size, animationDelay: d.delay + 's', animationDuration: d.dur + 's' }} />
  ))}</div>;
}

function Doodles() {
  return (<div className="doodles" aria-hidden="true">
    <Flower2 className="doodle d1" size={34} strokeWidth={1.4} />
    <Heart className="doodle d2" size={26} strokeWidth={1.6} />
    <Cat className="doodle d3" size={36} strokeWidth={1.4} />
    <Sparkles className="doodle d4" size={26} strokeWidth={1.6} />
    <Flower2 className="doodle d5" size={26} strokeWidth={1.4} />
    <Heart className="doodle d6" size={20} strokeWidth={1.6} />
  </div>);
}

function Fireworks({ burstKey }) {
  const pieces = useMemo(() => {
    if (!burstKey) return [];
    return Array.from({ length: 70 }, (_, i) => {
      const ang = (i / 70) * Math.PI * 2, dist = 90 + ((i * 53) % 190);
      return { x: Math.cos(ang) * dist, y: Math.sin(ang) * dist, hue: [345, 330, 42, 355][i % 4], delay: (i % 10) * 0.04 };
    });
  }, [burstKey]);
  if (!burstKey) return null;
  return <div className="fireworks" key={burstKey} aria-hidden="true">{pieces.map((p, i) => (
    <motion.span key={i} initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
      animate={{ x: p.x, y: p.y, opacity: 0, scale: 0.4 }}
      transition={{ duration: 1.6, delay: p.delay, ease: 'easeOut' }}
      style={{ background: `hsl(${p.hue} 80% 52%)` }} />
  ))}</div>;
}

export default function App() {
  const [stage, setStage] = useState(1);
  const [count, setCount] = useState(null);
  const [opened, setOpened] = useState([]);
  const [activeGift, setActiveGift] = useState(null);
  const [typed, setTyped] = useState(0);
  const [finalCount, setFinalCount] = useState(null);
  const [unwrapped, setUnwrapped] = useState(false);
  const [burst, setBurst] = useState(0);
  const [musicOn, setMusicOn] = useState(false);
  const [secret, setSecret] = useState(false);
  const [noClicked, setNoClicked] = useState(false);
  const [yesPos, setYesPos] = useState({ x: 0, y: 0 });
  const [yesTries, setYesTries] = useState(0);
  const [videoOk, setVideoOk] = useState(false);
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const yesArenaRef = useRef(null);
  const audioRef = useRef(null);

  // gentle generated music (WebAudio arpeggio), starts only after user tap
  const toggleMusic = (force) => {
    const want = force !== undefined ? force : !musicOn;
    if (want && !audioRef.current) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      const ac = new Ctx(); const gain = ac.createGain(); gain.gain.value = 0.05; gain.connect(ac.destination);
      const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 659.25];
      let step = 0;
      const tick = () => {
        const o = ac.createOscillator(), g = ac.createGain();
        o.type = 'sine'; o.frequency.value = notes[step++ % notes.length];
        g.gain.setValueAtTime(0.9, ac.currentTime);
        g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 1.4);
        o.connect(g); g.connect(gain); o.start(); o.stop(ac.currentTime + 1.45);
      };
      tick(); const id = setInterval(tick, 620);
      audioRef.current = { ac, id };
    }
    if (audioRef.current) {
      if (want) audioRef.current.ac.resume(); else audioRef.current.ac.suspend();
    }
    setMusicOn(want);
  };

  useEffect(() => {
    if (stage !== 3) return;
    setCount(3);
    const ids = [setTimeout(() => setCount(2), 800), setTimeout(() => setCount(1), 1600),
      setTimeout(() => { setCount(0); setBurst(Date.now()); }, 2400)];
    return () => ids.forEach(clearTimeout);
  }, [stage]);

  useEffect(() => {
    if (stage !== 5) return;
    setTyped(0);
    const id = setInterval(() => setTyped((t) => {
      if (t >= LETTER.length) { clearInterval(id); return t; }
      return t + 3;
    }), 24);
    return () => clearInterval(id);
  }, [stage]);

  const unwrap = () => {
    setFinalCount(3);
    [2, 1].forEach((n, i) => setTimeout(() => setFinalCount(n), 800 * (i + 1)));
    setTimeout(() => { setFinalCount(0); setUnwrapped(true); setBurst(Date.now()); }, 2400);
  };

  const replay = () => { setStage(1); setOpened([]); setActiveGift(null); setUnwrapped(false); setFinalCount(null); setSecret(false); setNoClicked(false); setYesPos({ x: 0, y: 0 }); setYesTries(0); setRating(0); setHoverRating(0); };

  // The YES button playfully runs away from cursor / touch.
  const fleeYes = () => {
    const arena = yesArenaRef.current;
    const w = arena ? arena.clientWidth : 320;
    const h = arena ? arena.clientHeight : 190;
    setYesPos({
      x: Math.round((Math.random() * 2 - 1) * Math.max(60, w / 2 - 90)),
      y: Math.round((Math.random() * 2 - 1) * Math.max(34, h / 2 - 42)),
    });
    setYesTries((t) => t + 1);
  };

  return (
    <div className="app" onClick={(e) => { if (e.target === e.currentTarget) setBurst(Date.now()); }}>
      <Particles />
      <Doodles />
      <Fireworks burstKey={burst} />
      <button className="icon-btn music" onClick={() => toggleMusic()} aria-label={musicOn ? 'Mute music' : 'Play music'}>
        {musicOn ? <Music size={20} /> : <VolumeX size={20} />}
      </button>
      <button className="icon-btn secret" onClick={() => setSecret(true)} aria-label="Secret heart"><Heart size={20} /></button>
      <div className="progress" aria-label={`Stage ${stage} of 7`}>
        {[1, 2, 3, 4, 5, 6, 7].map((s) => <span key={s} className={s <= stage ? 'on' : ''} />)}
      </div>

      <AnimatePresence mode="wait">
        {stage === 1 && (
          <motion.section key="s1" className="stage" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, scale: 0.96 }}>
            <motion.div className="envelope" animate={{ y: [0, -12, 0], rotate: [0, -1.5, 1.5, 0] }} transition={{ repeat: Infinity, duration: 4 }}>
              <MailOpen size={92} strokeWidth={1.1} />
              <Sparkles className="env-spark" size={30} />
            </motion.div>
            <p className="eyebrow">Advance Happy New Year 2027</p>
            <h1 className="mega">HEY! MA'AM</h1>
            <p className="script-line">I made something for you</p>
            <h2 className="script small-script">A Greeting Card For {CONFIG.teacherName} 💌</h2>
            <p className="sub">Someone special deserves a special surprise... a little something prepared with love and respect.</p>
            <button className="cta" onClick={() => { toggleMusic(true); setStage(2); }}>OPEN YOUR GREETING CARD 💌</button>
          </motion.section>
        )}

        {stage === 2 && (
          <motion.section key="s2" className="stage" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            {!noClicked ? (<>
              <h2 className="script gold">Hello Ma'am! 👋</h2>
              <div className="glass question-card">
                <p className="question-text">I got your name in the <strong>gift exchange</strong> 🎁<br />
                Do you really want a gift from <strong>Vignesh</strong>?</p>
                <div className="yes-arena" ref={yesArenaRef}>
                  <motion.button className="cta yes-btn" type="button"
                    animate={{ x: yesPos.x, y: yesPos.y }}
                    transition={{ type: 'spring', stiffness: 420, damping: 18 }}
                    onPointerEnter={fleeYes} onPointerDown={(e) => { e.preventDefault(); fleeYes(); }}
                    onTouchStart={(e) => { e.preventDefault(); fleeYes(); }}
                    onClick={(e) => { e.preventDefault(); fleeYes(); }}
                    aria-label="Yes (it runs away!)">YES 😍</motion.button>
                  <button className="ghost no-btn" type="button"
                    onClick={() => { setNoClicked(true); setBurst(Date.now()); }}>NO 🙈</button>
                </div>
                {yesTries > 0 && <p className="sub small">{yesTries < 3 ? 'Oops! The YES button is shy 😄 Try NO, Ma\'am...' : 'Hehe, YES is running away! NO is the magic button ✨'}</p>}
              </div>
            </>) : (<>
              <motion.div className="big-gift" initial={{ scale: 0.4, rotate: -8 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 160, damping: 13 }}>
                <Gift size={120} strokeWidth={0.9} />
              </motion.div>
              <h2 className="script pink">Don't Worry, Ma'am! 💖</h2>
              <p className="sub">Vignesh created a <strong>special gift</strong> for you.<br />Please click below 👇</p>
              <button className="cta" onClick={() => setStage(3)}>Open My Special Gift 🎁</button>
            </>)}
          </motion.section>
        )}

        {stage === 3 && (
          <motion.section key="s3" className="stage" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            {count > 0 ? <div className="countdown" key={count}>{count}</div> : (<>
              <p className="eyebrow">Advance</p>
              <h1 className="mega">HAPPY NEW YEAR<br />2027</h1>
              <p className="script-line">with lots of respect &amp; gratitude</p>
              <h2 className="script pink">Dear {CONFIG.teacherName} ❤️</h2>
              <p className="sub">May this New Year bring endless happiness, good health, peace and success into your life.</p>
              <p className="from">A Small Surprise From Your Favourite Student – Vignesh</p>
              <button className="cta" onClick={() => setStage(4)}>Continue <ChevronRight size={18} /></button>
            </>)}
          </motion.section>
        )}

        {stage === 4 && (
          <motion.section key="s4" className="stage" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <h2 className="script gold">Four Gifts For You</h2>
            <p className="sub">Tap each gift box to open it · {opened.length}/4 gifts opened</p>
            <div className="gifts">
              {GIFTS.map((g, i) => (
                <motion.button key={g.title} className={'gift' + (opened.includes(i) ? ' opened' : '')}
                  whileHover={{ scale: 1.05, rotate: -1 }} whileTap={{ scale: 0.95 }}
                  onClick={() => { setActiveGift(i); if (!opened.includes(i)) { setOpened([...opened, i]); setBurst(Date.now()); } }}
                  aria-label={`Open gift ${g.title}`}>
                  <Gift size={54} strokeWidth={1.2} />
                  <span>{g.title}</span>
                  {opened.includes(i) && <Star className="gift-star" size={18} fill="currentColor" />}
                </motion.button>
              ))}
            </div>
            {opened.length === 4 && (
              <motion.button className="cta" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} onClick={() => setStage(5)}>
                All gifts opened — Continue <ChevronRight size={18} />
              </motion.button>
            )}
          </motion.section>
        )}

        {stage === 5 && (
          <motion.section key="s5" className="stage" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <div className="letter glass">
              <pre>{LETTER.slice(0, typed)}{typed < LETTER.length && <span className="caret">|</span>}</pre>
            </div>
            {typed < LETTER.length
              ? <button className="ghost" onClick={() => setTyped(LETTER.length)}>Skip typing</button>
              : <button className="cta" onClick={() => setStage(6)}>Continue <ChevronRight size={18} /></button>}
          </motion.section>
        )}

        {stage === 6 && (
          <motion.section key="s6" className="stage" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            {!unwrapped ? (<>
              <h2 className="script gold">Wait... There Is One Last Surprise!</h2>
              <p className="sub">Something special is waiting inside this gift.</p>
              <motion.div className="big-gift" animate={finalCount !== null ? { rotate: [0, -4, 4, -4, 4, 0], scale: [1, 1.06, 1] } : { y: [0, -10, 0] }}
                transition={{ repeat: Infinity, duration: finalCount !== null ? 0.5 : 3 }}>
                <Gift size={130} strokeWidth={0.9} />
              </motion.div>
              {finalCount > 0
                ? <div className="countdown small">{finalCount}</div>
                : <button className="cta" onClick={unwrap}>UNWRAP THE FINAL GIFT 🎁</button>}
            </>) : (<>
              <div className="portrait-frame">
                <AsciiPortrait src={CONFIG.madamPhoto} alt={`Animated ASCII portrait of ${CONFIG.teacherName}`} />
              </div>
              <p className="portrait-caption">THE MOST SPECIAL PERSON DESERVES THE MOST SPECIAL WISHES ❤️</p>
              <h2 className="script pink">Happy New Year, {CONFIG.teacherName}!</h2>
              <button className="cta" onClick={() => setStage(7)}>Continue <ChevronRight size={18} /></button>
            </>)}
          </motion.section>
        )}

        {stage === 7 && (
          <motion.section key="s7" className="stage" initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}>
            <PartyPopper className="finale-icon" size={40} />
            <h2 className="script gold">Thank You for Being an Amazing Teacher!</h2>
            <p className="sub">May your smile shine brighter than the stars, and may 2027 be your most beautiful year yet.</p>
            <p className="telugu">మీకు నూతన సంవత్సర శుభాకాంక్షలు!</p>
            <div className="polaroid-stage">
              <h3 className="mega light">THANK YOU MA'AM</h3>
              <p className="script-line light">for every lesson &amp; every smile</p>
              <div className="polaroid-string">
                <figure className="polaroid tilt-l">
                  <img src={CONFIG.memoryPhoto} alt="Vignesh with Pramila Ma'am in the classroom" />
                  <figcaption>A beautiful memory with you, Ma'am ❤️</figcaption>
                </figure>
                <figure className="polaroid tilt-r">
                  <img src={CONFIG.giftPhotos[0]} alt="Pramila Ma'am" />
                  <figcaption>Our amazing teacher ✨</figcaption>
                </figure>
              </div>
            </div>
            <video className="surprise-video" src={CONFIG.surpriseVideo} controls playsInline preload="metadata"
              style={{ display: videoOk ? 'block' : 'none' }}
              onLoadedData={() => setVideoOk(true)} onError={() => setVideoOk(false)} />
            {videoOk && <p className="sub small">A little video surprise for you, Ma'am 🎬</p>}
            <img className="vignesh-photo" src={CONFIG.vigneshPhoto} alt="Vignesh Patel" />
            <p className="from big">Thank You Ma'am — From Your {CONFIG.senderName} ❤️</p>
            <div className="rating-box glass">
              <p className="rating-title">Rate my efforts, Ma'am ⭐</p>
              <div className="stars" role="radiogroup" aria-label="Rate my efforts">
                {[1, 2, 3, 4, 5].map((n) => (
                  <motion.button key={n} type="button" className={'star-btn' + ((hoverRating || rating) >= n ? ' lit' : '')}
                    whileHover={{ scale: 1.25, rotate: 8 }} whileTap={{ scale: 0.9 }}
                    onMouseEnter={() => setHoverRating(n)} onMouseLeave={() => setHoverRating(0)}
                    onClick={() => { setRating(n); if (n >= 4) setBurst(Date.now()); }}
                    aria-label={`${n} star${n > 1 ? 's' : ''}`} aria-checked={rating === n} role="radio">
                    <Star size={40} fill={(hoverRating || rating) >= n ? 'currentColor' : 'none'} />
                  </motion.button>
                ))}
              </div>
              {rating > 0 && (
                <motion.p className="rating-msg" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                  {rating === 5 && 'Not only a five star review, give me a Five Star chocolate also, Ma\'am! 🍫⭐'}
                  {rating === 4 && 'Four stars, Ma\'am! One star is missing... maybe it went to buy the chocolate 😄🍫'}
                  {rating === 3 && 'Three stars, Ma\'am? Then half chocolate only? 😅 Vignesh will earn the other half next time!'}
                  {rating === 2 && 'Only two stars, Ma\'am? 😢 No chocolate today... Vignesh will practice more and come back!'}
                  {rating === 1 && 'Ouch, one star, Ma\'am! Even the gift box is crying 🎁😭 Please try again — your student promises better!'}
                </motion.p>
              )}
            </div>
            <div className="row">
              <button className="cta" onClick={() => setBurst(Date.now())}>Celebrate Again 🎆</button>
              <button className="ghost" onClick={replay}><RotateCcw size={16} /> Replay Surprise</button>
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {activeGift !== null && (
          <motion.div className="modal-bg" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setActiveGift(null)}>
            <motion.div className="modal glass" initial={{ scale: 0.8, y: 40 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.85, opacity: 0 }}
              onClick={(e) => e.stopPropagation()} role="dialog" aria-label={GIFTS[activeGift].title}>
              <div className="modal-icon">{GIFTS[activeGift].icon}</div>
              <h3 className="script gold">{GIFTS[activeGift].title}</h3>
              {GIFTS[activeGift].photo
                ? (<>
                    <motion.img className="gift-photo" style={{ objectPosition: GIFTS[activeGift].pos }} src={GIFTS[activeGift].photo}
                      alt={`${CONFIG.teacherName} — gift ${activeGift + 1}`}
                      initial={{ scale: 0.85, opacity: 0, rotate: -2 }} animate={{ scale: 1, opacity: 1, rotate: 0 }}
                      transition={{ type: 'spring', stiffness: 150, damping: 15 }} />
                    <p>{GIFTS[activeGift].caption}</p>
                  </>)
                : <p className="emotional-text">{GIFTS[activeGift].text}</p>}
              <button className="cta" onClick={() => setActiveGift(null)}>Close</button>
            </motion.div>
          </motion.div>
        )}
        {secret && (
          <motion.div className="modal-bg" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSecret(false)}>
            <motion.div className="modal glass" initial={{ scale: 0.8 }} animate={{ scale: 1 }} exit={{ scale: 0.85, opacity: 0 }} onClick={(e) => e.stopPropagation()}>
              <div className="modal-icon">❤️</div>
              <p>Ma'am, some teachers teach subjects. You taught us to believe in ourselves. That is a gift we will carry forever.</p>
              <button className="cta" onClick={() => setSecret(false)}>Close</button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      <footer>Created with ❤️ by Vignesh · A Little Surprise for {CONFIG.teacherName} – New Year 2027</footer>
    </div>
  );
}
