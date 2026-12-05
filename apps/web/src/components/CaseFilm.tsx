import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { chapterLanded, filmPoseAt, type FilmPose } from '../lib/case-film';

/**
 * The case film: one scroll moment for the landing page, vanilla JS
 * and CSS only, in the Scrolltide shape: a tall section with a sticky
 * frame inside it, and the scroll progress driving the scene by
 * arithmetic, never a CSS transition on a property the scroll writes.
 *
 * The case file opens as you scroll. First the file parts: the contract
 * sheet slides away and the findings sheet rises. Then the teal seal
 * turns and presses shut and its ring closes. Then a teal route draws
 * itself across the desk from Upload to Read to Decide, with the seal
 * riding it, and each step lands on its station as the route reaches it.
 *
 * Desktop: the frame pins while the scroll drives it. Phone: no pin and
 * no scroll morph; the file sits open, the route drawn, the seal
 * pressed. Under reduced motion the film renders once in its final
 * state. The seal is drawn in SVG, so there is no WebGL dependency.
 * The scroll never goes through React state: the loop writes styles
 * directly and only the current step number crosses into state, when it
 * changes.
 */

export const FILM_STEPS = [
  {
    title: 'Upload an agreement',
    body: 'Choose a PDF, DOCX or TXT file up to 15 MB. Scans need OCR before upload.',
  },
  {
    title: 'Read the findings',
    body: 'Check the original text, matched wording and proposed revisions where available. Compare two clauses when you need to see them together.',
  },
  {
    title: 'Record your decisions',
    body: 'Accept a clause as written, request a revision or escalate it with a note. Export a Markdown report for your review.',
  },
] as const;

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

export function CaseFilm() {
  const sectionRef = useRef<HTMLElement>(null);
  const sealRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<SVGCircleElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const findingsRef = useRef<HTMLDivElement>(null);
  const routeRef = useRef<SVGPathElement>(null);
  const dotRef = useRef<SVGCircleElement>(null);
  const stepRefs = useRef<Array<HTMLLIElement | null>>([]);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const desktop = window.matchMedia('(min-width: 900px)').matches;

    const progressRef = { target: 0, smooth: 0 };
    let visible = true;
    let stopped = false;
    let raf = 0;
    let routeLength = 0;

    function applyPose(pose: FilmPose) {
      const seal = sealRef.current;
      if (seal) {
        /* The seal turns on its edge mid film, so its width narrows
           as it tilts, then it presses flat again at full size. */
        const narrow = 1 - 0.45 * Math.sin(pose.tilt);
        seal.style.transform = `rotate(${pose.turn}rad) scale(${pose.scale * narrow}, ${pose.scale})`;
      }
      if (ringRef.current) ringRef.current.style.opacity = String(pose.ring);
      const sheet = sheetRef.current;
      if (sheet) {
        sheet.style.transform = `translateX(${pose.sheetX}%)`;
        sheet.style.opacity = String(pose.sheetOpacity);
        /* A faded sheet is hidden, not left as a pale smudge over the
           chapters, and its text never fails a contrast check. */
        sheet.style.visibility = pose.sheetOpacity <= 0.01 ? 'hidden' : 'visible';
      }
      const findings = findingsRef.current;
      if (findings) {
        findings.style.transform = `translateY(${pose.findingsY}px)`;
        findings.style.opacity = String(pose.findingsOpacity);
        findings.style.visibility = pose.findingsOpacity <= 0.01 ? 'hidden' : 'visible';
      }
      const route = routeRef.current;
      const dot = dotRef.current;
      if (route && routeLength > 0) {
        route.style.strokeDashoffset = String(routeLength * (1 - pose.route));
        if (dot) {
          const point = route.getPointAtLength(routeLength * pose.route);
          dot.setAttribute('cx', String(point.x));
          dot.setAttribute('cy', String(point.y));
          dot.style.opacity = pose.route > 0 ? '1' : '0';
        }
      }
      stepRefs.current.forEach((li, index) => {
        if (!li) return;
        const landed = chapterLanded(progressRef.smooth, index);
        li.style.opacity = String(0.25 + 0.75 * landed);
        li.style.transform = `translateY(${(1 - landed) * 16}px)`;
      });
    }

    function render() {
      if (!visible || document.hidden) return;
      progressRef.smooth = reduced
        ? progressRef.target
        : progressRef.smooth + (progressRef.target - progressRef.smooth) * 0.08;
      const pose = filmPoseAt(progressRef.smooth);
      applyPose(pose);
      setActive((prev) => (prev === pose.chapter ? prev : pose.chapter));
    }

    function loop() {
      if (stopped) return;
      /* The section is taller than the viewport on a wide desk, so the
         scroll progress is how far the section has passed through it. */
      const rect = section.getBoundingClientRect();
      const total = Math.max(1, rect.height - window.innerHeight);
      progressRef.target = clamp01(-rect.top / total);
      render();
      raf = requestAnimationFrame(loop);
    }

    const observer = new IntersectionObserver(
      (entries) => { visible = entries[0]?.isIntersecting ?? true; },
      { threshold: 0 },
    );
    observer.observe(section);

    const route = routeRef.current;
    if (route) {
      routeLength = route.getTotalLength();
      route.style.strokeDasharray = String(routeLength);
      route.style.strokeDashoffset = String(routeLength);
    }

    if (reduced || !desktop) {
      /* Still on a phone, still under reduced motion: the file sits
         open, the route drawn, the seal pressed. */
      progressRef.target = 1;
      progressRef.smooth = 1;
      applyPose(filmPoseAt(1));
      setActive(2);
    } else {
      raf = requestAnimationFrame(loop);
    }

    return () => {
      stopped = true;
      cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, []);

  return (
    <section id="how-it-works" ref={sectionRef} className="frame case-film" aria-labelledby="film-title">
      <div className="film-pin">
        <div className="film-chapters">
          <p className="news-pill">How a review works</p>
          <h2 id="film-title" className="section-title film-title">The file, opened</h2>
          <ol className="film-steps">
            {FILM_STEPS.map((step, index) => (
              <li
                key={step.title}
                ref={(node) => { stepRefs.current[index] = node; }}
                data-active={active === index}
                aria-current={active === index ? 'step' : undefined}
              >
                <span className="step-number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                <div>
                  <h3 className="font-semibold">{step.title}</h3>
                  <p className="reading mt-1 text-text-secondary">{step.body}</p>
                </div>
              </li>
            ))}
          </ol>
          <Link to="/login" className="action action-primary">Start a review</Link>
        </div>
        <div className="film-stage">
          <div className="film-layers">
            <div ref={sheetRef} className="film-sheet film-contract" aria-hidden="true">
              <p className="film-sheet-title">Mutual NDA</p>
              <span className="film-line" />
              <span className="film-line" />
              <span className="film-line film-line-marked" />
              <span className="film-line" />
              <span className="film-line film-line-short" />
            </div>
            <div ref={findingsRef} className="film-sheet film-findings" aria-hidden="true">
              <p className="film-sheet-title">Limitation of liability</p>
              <p className="film-sheet-risk">Critical</p>
              <span className="film-line" />
              <span className="film-line film-line-marked" />
              <span className="film-line film-line-short" />
            </div>
            <div ref={sealRef} className="film-seal" role="img" aria-label="A deep teal seal with a check mark">
              <svg viewBox="0 0 120 120" aria-hidden="true">
                <circle ref={ringRef} cx="60" cy="60" r="52" fill="none" stroke="var(--accent)" strokeWidth="2" opacity="0" />
                <circle cx="60" cy="60" r="44" fill="var(--accent)" />
                <circle cx="60" cy="60" r="32" fill="none" stroke="var(--on-accent)" strokeWidth="2" opacity="0.65" />
                <path d="M46 60 L56 70 L76 50" stroke="var(--on-accent)" strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
          </div>
          <svg className="film-route" viewBox="0 0 600 48" aria-hidden="true">
            <path d="M 30 24 L 300 8 L 570 24" fill="none" stroke="var(--rule)" strokeWidth="2" strokeDasharray="4 6" />
            <path ref={routeRef} d="M 30 24 L 300 8 L 570 24" fill="none" stroke="var(--accent)" strokeWidth="2.5" />
            <circle cx="30" cy="24" r="5" fill="var(--bg-panel)" stroke="var(--accent)" strokeWidth="2" />
            <circle cx="300" cy="8" r="5" fill="var(--bg-panel)" stroke="var(--accent)" strokeWidth="2" />
            <circle cx="570" cy="24" r="5" fill="var(--bg-panel)" stroke="var(--accent)" strokeWidth="2" />
            <circle ref={dotRef} r="9" fill="var(--accent)" stroke="var(--on-accent)" strokeWidth="2" style={{ opacity: 0 }} />
          </svg>
          <div className="film-route-labels" aria-hidden="true">
            <span style={{ left: '5%' }}>Upload</span>
            <span style={{ left: '50%' }}>Read</span>
            <span style={{ left: '95%' }}>Decide</span>
          </div>
        </div>
      </div>
      <div className="film-apron" aria-hidden="true" />
    </section>
  );
}
