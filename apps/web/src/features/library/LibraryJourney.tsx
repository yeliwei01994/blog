import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { diarySummaries, loadDiaryArticle } from '../../generated/diary';
import type { DiarySummary } from '../diary/diary-types';
import { classifyDiariesByTome, TOME_DEFINITIONS, type Tome } from './library-engine';
import { profile, work } from './book-content';
import { createLibraryAudio } from './library-audio';
import { acts, lights } from './library-camera.json';
import { withBase } from '../../site/site-url';
import type { TomeFlight } from './LibraryScene3D';
import { createHeroBurn, BURN_MS } from './hero-burn';
import './library-journey.css';

const groups = classifyDiariesByTome(diarySummaries);
const latest = diarySummaries[0];
const count = diarySummaries.length;
type Reading = { tome: Tome; entry?: DiarySummary };
function useJourney(open: (reading: Reading) => void) {
  const go = useRef<(act: number) => void>(() => {});
  const [moving, setMoving] = useState(false);
  const track = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [act, setAct] = useState(1);
  const hero = useRef<HTMLElement>(null);
  const embers = useRef<HTMLCanvasElement>(null);
  const [heroPhase, setHeroPhase] = useState<'idle' | 'burning' | 'gone'>('idle');
  const [progress, setProgress] = useState(0);
  const [active, setActive] = useState(-1);
  const curtain = useRef<HTMLDivElement>(null);
  const [audio] = useState(() => createLibraryAudio(lights.braziers.length));
  const [sound, setSound] = useState(false);
  const [pending, setPending] = useState(false);
  const [tip, setTip] = useState('');
  async function toggleSound() {
    if (sound) {
      audio.close();
      setSound(false);
    } else {
      setPending(true);
      setSound(await audio.enable());
      setPending(false);
    }
  }
  const scene = useRef({
    audio, tip: setTip, diaries: diarySummaries,
    readDiary(entry: DiarySummary) {
      const tome = TOME_DEFINITIONS.find(t => groups[t.id].includes(entry));
      if (tome) open({ tome, entry });
    },
    ready: false, flight: undefined as TomeFlight | undefined,
    stage: 0, moving: false, active: -1,
    hover(index: number) {
      this.active = index;
      setActive(index);
    },
    open(index: number) {
      if (this.moving || this.stage !== 2) return;
      if (!this.ready || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
        this.show(index);
        return;
      }
      this.flight = { index, start: performance.now(), phase: 'opening' };
      this.moving = true;
      setMoving(true);
      this.hover(-1);
    },
    show: (index: number) => open({ tome: TOME_DEFINITIONS[index] }),
    transition(value: number) {
      if (curtain.current) curtain.current.style.opacity = String(value);
    },
    settled() {
      this.flight = undefined;
      this.moving = false;
      setMoving(false);
      this.transition(0);
    },
    progress(value: number) {
      this.ready = value === 100;
      if (value === 100) this.loading = false;
      setProgress(value);
    },
    loading: true,
    failed() {
      setTip('');
      this.loading = false;
      setProgress(-1);
    },
  });
  function highlight(index: number) {
    if (!scene.current.moving) scene.current.hover(index);
  }
  function selectTome(index: number) { scene.current.open(index); }
  function returnTome() {
    const flight = scene.current.flight;
    if (flight?.phase === 'reading') {
      flight.phase = 'returning';
      flight.start = performance.now();
    }
  }

  useEffect(() => {
    const surface = canvas.current!;
    const root = track.current!;
    const state = scene.current;
    const motion = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    let current = 1, request = 0;
    let disposed = false;
    let destroy: (() => void) | undefined;
    if (window.WebGL2RenderingContext && surface.getContext('webgl2', { antialias: true, powerPreference: 'high-performance' })) {
      void import('./LibraryScene3D').then(({ createLibraryScene }) => {
        if (!disposed) destroy = createLibraryScene(surface, state);
      }).catch(() => { if (!disposed) state.failed(); });
    } else state.failed();

    const reading = () => !!root.parentElement?.querySelector('.lj-reader[open]');
    go.current = target => {
      if (state.loading || state.moving || reading() || request || target === current || target < 1 || target > acts.length) return;
      state.hover(-1);
      const start = performance.now();
      const burn = current === 1 && target === 2 && !motion?.matches && !/jsdom/i.test(navigator.userAgent);
      if (burn) setHeroPhase('burning');
      let drawBurn: ReturnType<typeof createHeroBurn> | undefined;
      const duration = !destroy ? (burn ? BURN_MS : 0)
        : Math.min(current, target) === 2 ? 1800 : 1150 * Math.abs(target - current);
      function tick(now: number) {
        const elapsed = Math.max(0, now - start);
        const t = motion?.matches || !duration ? 1 : Math.min(1, elapsed / duration);
        if (burn && hero.current && embers.current) {
          if (elapsed >= BURN_MS) setHeroPhase('gone');
          else {
            drawBurn ??= createHeroBurn(hero.current, embers.current);
            drawBurn(elapsed);
          }
        }
        const eased = t * t * (3 - 2 * t);
        state.stage = current - 1 + (target - current) * eased;
        if (t < 1) {
          request = requestAnimationFrame(tick);
          return;
        }
        request = 0;
        current = target;
        setHeroPhase('idle');
        setAct(current);
        state.moving = false;
        setMoving(false);
      }
      state.moving = true;
      setMoving(true);
      tick(start);
    };

    function canScroll(target: EventTarget | null, delta: number) {
      const spread = target instanceof Element && target.closest('.lj-spread');
      return spread && (delta < 0 ? spread.scrollTop > 0
        : spread.scrollTop + spread.clientHeight < spread.scrollHeight - 1);
    }
    let lastWheel = -Infinity;
    function wheel(event: WheelEvent) {
      if (reading() || event.ctrlKey || Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
      const gap = event.timeStamp - lastWheel;
      lastWheel = event.timeStamp;
      if (canScroll(event.target, event.deltaY)) return;
      event.preventDefault();
      if (gap > 180) go.current(current + Math.sign(event.deltaY));
    }
    function key(event: KeyboardEvent) {
      if (reading() || event.ctrlKey || event.altKey || event.metaKey) return;
      const down = event.key === 'ArrowDown' || event.key === 'PageDown';
      if (!down && event.key !== 'ArrowUp' && event.key !== 'PageUp') return;
      event.preventDefault();
      if (!event.repeat) go.current(current + (down ? 1 : -1));
    }
    let startTouch: Touch | undefined;
    let scrollUp = false, scrollDown = false;
    function touchStart(event: TouchEvent) {
      startTouch = !reading() && event.touches.length === 1 ? event.touches[0] : undefined;
      scrollUp = !!canScroll(event.target, -1);
      scrollDown = !!canScroll(event.target, 1);
    }
    function touchEnd(event: TouchEvent) {
      const start = startTouch, end = event.changedTouches[0];
      startTouch = undefined;
      if (!start || !end) return;
      const dy = start.clientY - end.clientY;
      if (Math.abs(dy) < 32 || Math.abs(dy) <= Math.abs(start.clientX - end.clientX)) return;
      if (!(dy > 0 ? scrollDown : scrollUp)) go.current(current + Math.sign(dy));
    }

    window.addEventListener('wheel', wheel, { passive: false });
    window.addEventListener('keydown', key);
    window.addEventListener('touchstart', touchStart, { passive: true });
    window.addEventListener('touchend', touchEnd);
    return () => {
      disposed = true;
      state.ready = false;
      destroy?.();
      audio.close();
      if (request) cancelAnimationFrame(request);
      window.removeEventListener('wheel', wheel);
      window.removeEventListener('keydown', key);
      window.removeEventListener('touchstart', touchStart);
      window.removeEventListener('touchend', touchEnd);
    };
  }, [audio]);
  return { sound, pending, toggleSound, tip, track, canvas, curtain, hero, embers, heroPhase, act, progress, moving, go, highlight, active, selectTome, returnTome };
}

function Links({ header = false }) {
  return <nav className="lj-links" aria-label={header ? 'Main' : 'Footer'}>
    {header && <Link to="/">HOME</Link>}
    <Link to="/diary/">ARCHIVE</Link><Link to="/about/">ABOUT</Link>
    <Link to="/guestbook/">GUESTBOOK</Link>
    <a href="https://github.com/yeliwei01994" target="_blank" rel="noopener noreferrer">GITHUB{header && ' ↗'}</a>
  </nav>;
}

function Spread({ ready }: { ready: boolean }) {
  const hidden = ready ? 'sr-only visually-hidden' : undefined;
  return <section className={ready ? 'lj-book-links' : 'lj-spread'}>
    <div>
      <div className={hidden}>
        <h2>{profile.heading}</h2>
        <h3>{profile.school}</h3>
        <p>{profile.focus}</p>
        <p>{profile.tools}</p>
      </div>
      <Link to="/about/">{profile.link}</Link>
    </div>
    <div>
      <div className={hidden}>
        <h2>{work.heading}</h2>
        {work.entries.map(([title, description]) => <div key={title}>
          <strong>{title}</strong><p>{description}</p>
        </div>)}
      </div>
      <Link to="/guestbook/">{work.link}</Link>
    </div>
  </section>;
}

// Generated diary HTML normally lives at /diary/:id/. Resolve it before images start loading.
function prepareArticle(html: string, id: string) {
  const base = new URL(withBase('/diary/' + id + '/'), window.location.origin);
  const template = document.createElement('template');
  template.innerHTML = html;
  for (const element of template.content.querySelectorAll('a[href], img[src]')) {
    const attr = element.tagName === 'A' ? 'href' : 'src';
    const value = element.getAttribute(attr)!;
    if (attr === 'href' && value.startsWith('#')) continue;
    const url = URL.canParse(value, base) ? new URL(value, base) : null;
    if (!url || !['http:', 'https:', 'mailto:', 'tel:'].includes(url.protocol)) {
      element.removeAttribute(attr);
      continue;
    }
    element.setAttribute(attr, url.href);
    if (attr === 'href' && /^https?:$/.test(url.protocol) && url.origin !== base.origin) {
      element.setAttribute('target', '_blank');
      element.setAttribute('rel', 'noopener noreferrer');
    }
  }
  return { __html: template.innerHTML };
}

function DiaryLeaf({ entry }: { entry: DiarySummary }) {
  const [markup, setMarkup] = useState<{ __html: string } | null>();
  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const article = await loadDiaryArticle(entry.id);
        if (!cancelled) setMarkup(article ? prepareArticle(article.html, entry.id) : null);
      } catch {
        if (!cancelled) setMarkup(null);
      }
    }
    void load();
    return () => { cancelled = true; };
  }, [entry.id]);

  return <article tabIndex={0} aria-label={entry.title}>
    <header>
      <small><time dateTime={entry.publishedAt}>{entry.publishedAt}</time> · {entry.readingMinutes} 分钟阅读 · {entry.wordCount.toLocaleString('zh-CN')} 字</small>
      <h2>{entry.title}</h2>
      <p>{entry.description}</p>
    </header>
    {markup ? <div className="lj-prose" dangerouslySetInnerHTML={markup} />
      : <p role="status">{markup === null ? '正文加载失败，请打开全文页重试。' : '正在翻开书页…'}</p>}
  </article>;
}

function Reader({ tome, entry: initial, close }: Reading & { close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const entries = groups[tome.id];
  const [entry, select] = useState(initial ?? entries[0]);
  useLayoutEffect(() => {
    const el = dialog.current!;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    if (el.showModal) el.showModal();
    else el.open = true;
    return () => {
      el.close?.();
      document.body.style.overflow = overflow;
    };
  }, []);
  return <dialog className="lj-reader" ref={dialog}
    aria-label={tome.title} onCancel={close}>
    <div className="lj-pages">
      <div className="lj-actions">
        <button onClick={close}>← BACK TO LIBRARY</button>
        <span>{tome.label}</span>
        {entry && <Link to={'/diary/' + entry.id + '/'}>OPEN FULL PAGE ↗</Link>}
      </div>
      <div className="lj-list">
        <h2>{tome.title} <small>{entries.length} 篇</small></h2>
        {entries.map(item => <button key={item.id} aria-pressed={item === entry} onClick={() => select(item)}>
          <small>{item.publishedAt} · {item.readingMinutes} MIN</small>{item.title}
        </button>)}
      </div>
      <span className="lj-folio" aria-hidden="true">— I —</span>
      {entry && <DiaryLeaf key={entry.id} entry={entry} />}
      <span className="lj-folio" aria-hidden="true">— II —</span>
    </div>
  </dialog>;
}

export function LibraryJourney() {
  const [reading, setReading] = useState<Reading>();
  const { sound, pending, toggleSound, tip, track, canvas, curtain, hero, embers, heroPhase, act, progress, moving, go, highlight, active, selectTome, returnTome } = useJourney(setReading);
  const selected = TOME_DEFINITIONS[active];
  return <div className="lj-root">
    <a className="skip-link" href="#main-content">跳到正文</a>
    <main id="main-content" ref={track} className="lj-track">
      <div className="lj-stage" data-act={act} data-moving={moving}>
        <nav className="lj-dots" aria-label="Scenes">
          {acts.map((stop, i) => <button key={stop.id} aria-label={`Scene ${i + 1}`}
            aria-current={act === i + 1 ? 'step' : undefined} onClick={() => go.current(i + 1)} />)}
        </nav>
        <header className="lj-bar">
          <Link to="/">YE / BLOG</Link>
          <Links header />
          <button className="lj-sound" aria-pressed={sound} disabled={pending} onClick={toggleSound}>
            SOUND: {sound ? 'ON' : 'OFF'}
          </button>
        </header>
        <div className="lj-scene-tip" aria-live="polite">{tip}</div>
        <div className="lj-camera" aria-hidden="true">
          {progress < 0
            ? <img className="lj-scene" data-ready="true" alt=""
                src={withBase('/frames/library/frame-' + String(acts[act - 1].frame).padStart(3, '0') + '.webp')} />
            : <canvas className="lj-scene" data-ready={progress === 100} ref={canvas} />}
        </div>
        {progress >= 0 && progress < 100 && <div className="lj-loading" role="status">LOADING · {progress}%</div>}
        {act === 1 && heroPhase !== 'gone' && <section className="lj-hero" ref={hero}
          data-burning={heroPhase === 'burning'} inert={heroPhase === 'burning'}>
          <h1>YE / ARCHIVE</h1>
          <p>Vision · Deep Learning · Agent Systems</p>
          <small>{count} ENTRIES · UPDATED {latest?.publishedAt}</small>
          <div className="lj-links">
            <button onClick={() => go.current(2)}>SCROLL TO ENTER ↓</button>
            {latest && <Link to={'/diary/' + latest.id + '/'}>LATEST ENTRY ↗</Link>}
          </div>
        </section>}
        {heroPhase === 'burning' && <canvas ref={embers} className="lj-embers" aria-hidden="true" />}
        {act === 2 && <Spread ready={progress === 100} />}
        {act === 3 && <>
          <div className="lj-hint">SELECT A TOME</div>
          {selected && <div key={selected.id} className="lj-preview">
            <small>{selected.label}</small><b>{selected.title}</b> · {groups[selected.id].length} ENTRIES · {selected.intro}
          </div>}
          <div className="lj-volumes">
            {TOME_DEFINITIONS.map((book, i) =>
              <button key={book.id} disabled={moving} className="lj-tome" onClick={() => selectTome(i)}
                aria-label={book.label + ' ' + book.title + ' ' + groups[book.id].length + ' ENTRIES · ' + book.intro}
                data-active={active === i} onFocus={() => highlight(i)} onBlur={() => highlight(-1)}
                onPointerEnter={() => highlight(i)} onPointerLeave={() => highlight(-1)}>
                {book.title}
              </button>)}
          </div>
          <Link className="lj-all" to="/diary/">ALL {count} ENTRIES →</Link>
        </>}
      </div>
    </main>
    <footer role="contentinfo" className="lj-bar"><Link to="/">YE / blog</Link><Links /></footer>
    <div className="lj-curtain" aria-hidden="true" ref={curtain} />
    {reading && <Reader {...reading} close={() => { returnTome(); setReading(undefined); }} />}
  </div>;
}
