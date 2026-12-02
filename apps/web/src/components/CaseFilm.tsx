import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { chapterLanded, filmPoseAt, type FilmPose } from '../lib/case-film';

/**
 * The case film: one scroll moment for the landing page.
 *
 * The case file opens as you scroll. First the file parts: the contract
 * sheet slides away and the findings sheet rises. Then the wax seal
 * turns and presses shut. Then a burgundy route draws itself across the
 * desk from Upload to Read to Decide, with the seal riding it, and each
 * step lands on its station as the route reaches it.
 *
 * Desktop: the stage pins while the scroll drives it, scrubbed with
 * GSAP ScrollTrigger. Phone: no pin and no scroll morph; the file sits
 * open, the route drawn, the seal pressed. Under reduced motion the
 * film renders once in its final state. If WebGL is unavailable, a
 * drawn seal takes the 3D seal's place. The scroll never goes through
 * React state: the loop writes styles directly and only the current
 * step number crosses into state, when it changes.
 */

gsap.registerPlugin(ScrollTrigger);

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

/** Small deterministic noise for the wax edge, from a seeded generator. */
function waxNoise(x: number, y: number, z: number): number {
  const s = Math.sin(x * 5.1 + y * 2.7) * Math.cos(y * 4.3 + z * 3.1);
  const t = Math.sin((x + z) * 3.7 + y * 6.2) * 0.5;
  return (s + t) / 1.5;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function CaseFilm() {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const findingsRef = useRef<HTMLDivElement>(null);
  const routeRef = useRef<SVGPathElement>(null);
  const dotRef = useRef<SVGCircleElement>(null);
  const stepRefs = useRef<Array<HTMLLIElement | null>>([]);
  const [active, setActive] = useState(0);
  const [noWebgl, setNoWebgl] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    if (!section || !canvas) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const desktop = window.matchMedia('(min-width: 900px)').matches;

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    } catch {
      setNoWebgl(true);
      return;
    }
    if (!renderer.getContext()) {
      setNoWebgl(true);
      renderer.dispose();
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    renderer.setPixelRatio(dpr);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 50);
    camera.position.set(0, 0.4, 9.2);
    camera.lookAt(0, 0, 0);

    const dark = () => document.documentElement.classList.contains('dark');
    const sealColor = () => (dark() ? 0xd08a8a : 0x7c2d2d);

    const sealMat = new THREE.MeshStandardMaterial({
      color: sealColor(),
      roughness: 0.55,
      metalness: 0.05,
    });
    const segments = desktop ? 96 : 48;
    const sealGeo = new THREE.CylinderGeometry(1.25, 1.35, 0.3, segments, 3);
    const base = sealGeo.attributes.position.array.slice();
    const displaced = new Float32Array(base.length);
    for (let i = 0; i < base.length; i += 3) {
      const x = base[i];
      const y = base[i + 1];
      const z = base[i + 2];
      const n = waxNoise(x, y, z) * 0.14;
      const len = Math.hypot(x, z) || 1;
      displaced[i] = x + (x / len) * n;
      displaced[i + 1] = y + n * 0.4;
      displaced[i + 2] = z + (z / len) * n;
    }
    const seal = new THREE.Mesh(sealGeo, sealMat);
    /* The cylinder face points up; turn it once so the face meets the
       camera, then the group below carries the scroll poses. */
    seal.rotation.x = Math.PI / 2;
    const sealGroup = new THREE.Group();
    sealGroup.add(seal);
    scene.add(sealGroup);

    const ringMat = new THREE.MeshStandardMaterial({
      color: sealColor(),
      roughness: 0.5,
      metalness: 0.05,
      transparent: true,
      opacity: 0,
    });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.6, 0.045, 12, 96), ringMat);
    const ringGroup = new THREE.Group();
    ringGroup.add(ring);
    scene.add(ringGroup);

    const checkMat = new THREE.MeshStandardMaterial({
      color: 0xf7f3ee,
      roughness: 0.6,
      metalness: 0,
    });
    const check = new THREE.Group();
    /* A check, drawn as two arms: the short arm runs down to the elbow,
       the long arm runs up from it. */
    const armA = new THREE.Mesh(new THREE.BoxGeometry(0.39, 0.09, 0.06), checkMat);
    armA.position.set(-0.175, 0, 0);
    armA.rotation.z = -0.88;
    const armB = new THREE.Mesh(new THREE.BoxGeometry(0.53, 0.09, 0.06), checkMat);
    armB.position.set(0.15, 0.025, 0);
    armB.rotation.z = 0.72;
    check.add(armA, armB);
    check.position.z = 0.18;
    sealGroup.add(check);

    scene.add(new THREE.AmbientLight(0xffffff, 0.95));
    const key = new THREE.DirectionalLight(0xffffff, 1.6);
    key.position.set(2.5, 3, 4);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0xefe6d6, 0.6);
    rim.position.set(-3, -1, -2);
    scene.add(rim);

    const progressRef = { target: 0, smooth: 0 };
    let visible = true;
    let stopped = false;
    let raf = 0;
    let lastRough = -1;
    let routeLength = 0;

    function resize() {
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(1, Math.round(rect.width));
      const h = Math.max(1, Math.round(rect.height));
      renderer?.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }

    function applyPose(pose: FilmPose, time: number) {
      const breathe = reduced ? 1 : 1 + Math.sin(time * 0.0006) * 0.02;
      /* The seal sits small and a little high, clear of both sheets. */
      const sealScale = pose.scale * breathe * 0.72;
      sealGroup.scale.setScalar(sealScale);
      sealGroup.position.y = 0.35;
      sealGroup.rotation.x = pose.tilt;
      sealGroup.rotation.y = pose.turn;
      ringGroup.scale.setScalar(sealScale);
      ringGroup.position.y = 0.35;
      ringGroup.rotation.x = pose.tilt;
      ringGroup.rotation.y = pose.turn;
      ringMat.opacity = pose.ring;
      sealMat.color.setHex(sealColor());
      ringMat.color.setHex(sealColor());
      if (Math.abs(pose.rough - lastRough) > 0.004) {
        lastRough = pose.rough;
        const pos = sealGeo.attributes.position;
        for (let i = 0; i < pos.count; i += 1) {
          pos.array[i * 3] = lerp(base[i * 3], displaced[i * 3], pose.rough);
          pos.array[i * 3 + 1] = lerp(base[i * 3 + 1], displaced[i * 3 + 1], pose.rough);
          pos.array[i * 3 + 2] = lerp(base[i * 3 + 2], displaced[i * 3 + 2], pose.rough);
        }
        pos.needsUpdate = true;
        sealGeo.computeVertexNormals();
      }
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

    function render(time: number) {
      if (!visible || document.hidden) return;
      progressRef.smooth = reduced
        ? progressRef.target
        : progressRef.smooth + (progressRef.target - progressRef.smooth) * 0.08;
      const pose = filmPoseAt(progressRef.smooth);
      applyPose(pose, reduced ? 0 : time);
      renderer?.render(scene, camera);
      setActive((prev) => (prev === pose.chapter ? prev : pose.chapter));
    }

    function loop(time: number) {
      if (stopped) return;
      render(time);
      raf = requestAnimationFrame(loop);
    }

    const observer = new IntersectionObserver(
      (entries) => { visible = entries[0]?.isIntersecting ?? true; },
      { threshold: 0 },
    );
    observer.observe(canvas);
    const resizer = new ResizeObserver(resize);
    resizer.observe(canvas);
    resize();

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
      applyPose(filmPoseAt(1), 0);
      renderer.render(scene, camera);
    } else {
      raf = requestAnimationFrame(loop);
    }

    let ctx: gsap.Context | null = null;
    if (!reduced && desktop) {
      ctx = gsap.context(() => {
        ScrollTrigger.create({
          trigger: section,
          start: 'top top',
          end: '+=2400',
          pin: true,
          scrub: 1,
          onUpdate: (self) => {
            progressRef.target = self.progress;
          },
        });
      }, section);
      requestAnimationFrame(() => ScrollTrigger.refresh());
    }

    return () => {
      stopped = true;
      cancelAnimationFrame(raf);
      observer.disconnect();
      resizer.disconnect();
      ctx?.revert();
      sealGeo.dispose();
      sealMat.dispose();
      ringMat.dispose();
      checkMat.dispose();
      renderer?.dispose();
    };
  }, []);

  return (
    <section id="how-it-works" ref={sectionRef} className="frame case-film" aria-labelledby="film-title">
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
          {noWebgl ? (
            <div className="film-poster" role="img" aria-label="A burgundy wax seal with a check mark">
              <svg viewBox="0 0 120 120" aria-hidden="true">
                <circle cx="60" cy="60" r="44" fill="var(--accent)" />
                <circle cx="60" cy="60" r="32" fill="none" stroke="var(--on-accent)" strokeWidth="2" opacity="0.65" />
                <path d="M46 60 L56 70 L76 50" stroke="var(--on-accent)" strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
          ) : (
            <canvas ref={canvasRef} className="film-seal" aria-hidden="true" />
          )}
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
      <div className="film-apron" aria-hidden="true" />
    </section>
  );
}
