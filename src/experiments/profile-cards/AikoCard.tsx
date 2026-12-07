import { useEffect, useRef, useState, type PointerEvent } from "react";
import { HoloMosaic } from "./HoloMosaic";
import type { Achievement, AikoProfile } from "./people";
import styles from "./aiko.module.css";

const PIXEL_GAP = 6;
const PIXEL_SPEED = 0.035;
const CURSOR_SHIMMER_RADIUS = 56;
const PIXEL_COLORS = ["#ecfdf5", "#d1fae5", "#a7f3d0", "#6ee7b7", "#bbf7d0", "#fef9c3"];

interface Point {
  x: number;
  y: number;
}

class Pixel {
  private ctx: CanvasRenderingContext2D;
  private x: number;
  private y: number;
  private color: string;
  private speed: number;
  private size: number;
  private minSize = 0.5;
  private maxSizeInteger = 2.4;
  private maxSize: number;
  private isReverse: boolean;

  constructor(ctx: CanvasRenderingContext2D, x: number, y: number, color: string, speed: number) {
    this.ctx = ctx;
    this.x = x;
    this.y = y;
    this.color = color;
    this.speed = (Math.random() * 0.8 + 0.1) * speed;
    this.maxSize = Math.random() * (this.maxSizeInteger - this.minSize) + this.minSize;
    this.size = this.minSize + Math.random() * (this.maxSize - this.minSize);
    this.isReverse = Math.random() > 0.5;
  }

  draw(boost = 0) {
    const drawSize = Math.min(PIXEL_GAP - 1.5, this.size + boost * 1.8);
    const centerOffset = this.maxSizeInteger * 0.5 - drawSize * 0.5;
    this.ctx.fillStyle = boost > 0.35 ? "#ffffff" : this.color;
    this.ctx.fillRect(this.x + centerOffset, this.y + centerOffset, drawSize, drawSize);
  }

  update(pointer: Point | null) {
    let boost = 0;
    if (pointer) {
      const dist = Math.hypot(this.x - pointer.x, this.y - pointer.y);
      if (dist < CURSOR_SHIMMER_RADIUS) {
        const t = 1 - dist / CURSOR_SHIMMER_RADIUS;
        boost = t * t;
      }
    }

    if (this.size >= this.maxSize) {
      this.isReverse = true;
    } else if (this.size <= this.minSize) {
      this.isReverse = false;
    }
    const step = this.speed * (1 + boost * 2.4);
    this.size += this.isReverse ? -step : step;
    this.draw(boost);
  }
}

function readIsDarkTheme(): boolean {
  if (typeof window === "undefined") return false;
  const theme = document.documentElement.dataset.theme;
  if (theme === "dark") return true;
  if (theme === "light") return false;
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

function AchievementBadge({
  achievement,
  size = 48,
  showCount = false,
}: {
  achievement: Achievement;
  size?: 48 | 64;
  showCount?: boolean;
}) {
  const iconSize = size === 64 ? 28 : 22;

  return (
    <span className={styles.achBadge} data-size={size} data-shape={achievement.shape}>
      <span className={styles.achBaseWrap}>
        <img src={achievement.baseSrc} alt="" className={styles.achBaseImg} />
      </span>
      <span className={styles.achNoise} aria-hidden="true" />
      <i
        className={`ph ph-${achievement.icon} ${styles.achIcon}`}
        style={{ fontSize: iconSize }}
        aria-hidden="true"
      />
      {showCount && achievement.count && <span className={styles.achCountPill}>{achievement.count}</span>}
    </span>
  );
}

export function AikoCard({ person }: { person: AikoProfile }) {
  const [following, setFollowing] = useState(false);
  const [activeAchId, setActiveAchId] = useState<string | null>(null);
  const [popoverAnchor, setPopoverAnchor] = useState<Point | null>(null);
  const closeTimerRef = useRef<number | null>(null);
  const achGridWrapRef = useRef<HTMLDivElement>(null);

  const bannerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pixelsRef = useRef<Pixel[]>([]);
  const pointerRef = useRef<Point | null>(null);

  const activeAchIndex = person.achievements.findIndex((a) => a.id === activeAchId);
  const activeAchievement = activeAchIndex >= 0 ? person.achievements[activeAchIndex] : null;
  const activeShowcaseBg = activeAchievement
    ? activeAchievement.tone === "accent"
      ? "var(--accent-subtle)"
      : `var(--${activeAchievement.tone}-soft)`
    : undefined;
  const isDarkTheme = readIsDarkTheme();

  useEffect(() => {
    return () => {
      if (closeTimerRef.current !== null) window.clearTimeout(closeTimerRef.current);
    };
  }, []);

  // Banner pixel grid — always visible and shimmering, with cursor boost on hover
  useEffect(() => {
    const banner = bannerRef.current;
    const canvas = canvasRef.current;
    if (!banner || !canvas) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = 0;
    let height = 0;

    const initPixels = () => {
      const rect = banner.getBoundingClientRect();
      width = Math.floor(rect.width);
      height = Math.floor(rect.height);
      if (width <= 0 || height <= 0) return;

      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const next: Pixel[] = [];
      for (let x = 0; x < width; x += PIXEL_GAP) {
        for (let y = 0; y < height; y += PIXEL_GAP) {
          const color = PIXEL_COLORS[Math.floor(Math.random() * PIXEL_COLORS.length)];
          next.push(new Pixel(ctx, x, y, color, PIXEL_SPEED));
        }
      }
      pixelsRef.current = next;

      // Paint initial frame immediately (and keep static under reduced motion)
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < next.length; i += 1) {
        next[i].draw();
      }
    };

    initPixels();

    const observer = new ResizeObserver(() => initPixels());
    observer.observe(banner);

    if (reducedMotion) {
      return () => observer.disconnect();
    }

    let rafId = 0;
    const frameInterval = 1000 / 60;
    let lastTime = performance.now();

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);

      if (now - lastTime < frameInterval) return;
      lastTime = now - ((now - lastTime) % frameInterval);

      const ctx = canvas.getContext("2d");
      if (!ctx || width <= 0 || height <= 0) return;

      ctx.clearRect(0, 0, width, height);
      const pixels = pixelsRef.current;
      const pointer = pointerRef.current;
      for (let i = 0; i < pixels.length; i += 1) {
        pixels[i].update(pointer);
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(rafId);
    };
  }, []);

  function getBannerPoint(event: PointerEvent<HTMLElement>): Point | null {
    const banner = bannerRef.current;
    if (!banner) return null;
    const rect = banner.getBoundingClientRect();
    const rawX = event.clientX - rect.left;
    const rawY = event.clientY - rect.top;
    if (rawX < 0 || rawX > rect.width || rawY < 0 || rawY > rect.height) {
      return null;
    }
    return { x: rawX, y: rawY };
  }

  function onCardPointerMove(event: PointerEvent<HTMLElement>) {
    if (event.pointerType !== "mouse") return;
    pointerRef.current = getBannerPoint(event);
  }

  function onCardPointerLeave(event: PointerEvent<HTMLElement>) {
    if (event.pointerType !== "mouse") return;
    pointerRef.current = null;
  }

  function keepAchievementOpen() {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }

  function openAchievement(id: string, triggerEl: HTMLElement) {
    keepAchievementOpen();
    const wrap = achGridWrapRef.current;
    if (wrap) {
      const rawX = triggerEl.offsetLeft + triggerEl.offsetWidth * 0.5;
      const y = triggerEl.offsetTop;
      const wrapRect = wrap.getBoundingClientRect();
      const halfW = 144; // half of 288px popover width
      const minX = 12 + halfW - wrapRect.left;
      const maxX = window.innerWidth - 12 - halfW - wrapRect.left;
      const x = minX <= maxX ? Math.min(maxX, Math.max(minX, rawX)) : rawX;
      setPopoverAnchor({ x, y });
    }
    setActiveAchId(id);
  }

  function scheduleCloseAchievement() {
    if (closeTimerRef.current !== null) window.clearTimeout(closeTimerRef.current);
    closeTimerRef.current = window.setTimeout(() => {
      setActiveAchId(null);
      closeTimerRef.current = null;
    }, 90);
  }

  return (
    <article
      className={styles.card}
      onPointerMove={onCardPointerMove}
      onPointerLeave={onCardPointerLeave}
      aria-label={`${person.name}, ${person.role}`}
    >
      <div ref={bannerRef} className={styles.banner}>
        <div className={styles.bannerCenter}>
          <img src={person.bannerSrc} alt="" className={styles.bannerImg} />
        </div>
        <canvas ref={canvasRef} className={styles.pixelCanvas} aria-hidden="true" />
      </div>

      <div className={styles.avatar}>
        <div className={styles.avatarCrop}>
          <img src={person.avatarSrc} alt={person.name} className={styles.avatarImg} />
        </div>
      </div>

      <div className={styles.actions}>
        <button type="button" className={styles.messageBtn} aria-label={`Message ${person.name}`}>
          <i className={`ph ph-envelope-simple ${styles.envelopeIcon}`} style={{ fontSize: 20 }} aria-hidden="true" />
        </button>

        <button
          type="button"
          className={styles.followBtn}
          aria-pressed={following}
          onClick={() => setFollowing((f) => !f)}
        >
          {following ? "Following" : "Follow"}
        </button>
      </div>

      <div className={styles.body}>
        <div className={styles.identity}>
          <h4 className={styles.name}>{person.name}</h4>
          <p className={styles.role}>{person.role}</p>
        </div>

        <section className={styles.achSection} aria-label="Achievements">
          <p className={styles.sectionLabel}>Achievements</p>

          <div ref={achGridWrapRef} className={styles.achGridWrap}>
            <div className={styles.achGrid}>
              {person.achievements.map((ach) => {
                const isActive = activeAchId === ach.id;
                return (
                  <button
                    key={ach.id}
                    type="button"
                    className={styles.achTrigger}
                    data-active={isActive || undefined}
                    aria-label={ach.count ? `${ach.title} (${ach.count})` : ach.title}
                    aria-expanded={isActive}
                    onPointerEnter={(e) => {
                      if (e.pointerType === "mouse") openAchievement(ach.id, e.currentTarget);
                    }}
                    onPointerLeave={(e) => {
                      if (e.pointerType === "mouse") scheduleCloseAchievement();
                    }}
                    onFocus={(e) => openAchievement(ach.id, e.currentTarget)}
                    onBlur={() => scheduleCloseAchievement()}
                    onClick={(e) => {
                      if (activeAchId === ach.id) {
                        setActiveAchId(null);
                      } else {
                        openAchievement(ach.id, e.currentTarget);
                      }
                    }}
                  >
                    <AchievementBadge achievement={ach} size={48} showCount />
                  </button>
                );
              })}
            </div>

            {activeAchievement && popoverAnchor && (
              <div
                key={activeAchievement.id}
                className={styles.achPopover}
                style={{ left: popoverAnchor.x, top: popoverAnchor.y - 10 }}
                role="dialog"
                aria-label={activeAchievement.title}
                onPointerEnter={keepAchievementOpen}
                onPointerLeave={() => scheduleCloseAchievement()}
              >
                <div className={styles.achShowcase} style={{ background: activeShowcaseBg }}>
                  <HoloMosaic
                    className={styles.holoMosaic}
                    lightMode={!isDarkTheme}
                    color={activeShowcaseBg}
                    metalColor={`var(--${activeAchievement.tone})`}
                    tileSize={0.34}
                    intensity={isDarkTheme ? 0.9 : 0.95}
                    saturation={isDarkTheme ? 0.45 : 0.5}
                    speed={0.45}
                    variation={activeAchIndex}
                    intro
                  />
                  <div key={activeAchievement.id} className={styles.achShowcaseBadge}>
                    <AchievementBadge achievement={activeAchievement} size={64} />
                  </div>
                </div>

                <div className={styles.achHeader}>
                  <h5 className={styles.achTitle}>{activeAchievement.title}</h5>
                  <p className={styles.achDesc}>{activeAchievement.description}</p>
                </div>

                <hr className={styles.achDivider} />

                <div className={styles.achHistory}>
                  {activeAchievement.entries.map((entry) => (
                    <div key={`${entry.dayMonth}-${entry.year}-${entry.text}`} className={styles.achHistoryRow}>
                      <div className={styles.achDate}>
                        <span>{entry.dayMonth}</span>
                        <span>{entry.year}</span>
                      </div>
                      <p className={styles.achEntryText}>{entry.text}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>

        <section className={styles.highlightsSection} aria-label="Highlights">
          <p className={styles.sectionLabel}>Highlights</p>
          <div className={styles.highlightRow}>
            <i className={`ph ph-cpu ${styles.highlightIcon}`} style={{ fontSize: 18 }} aria-hidden="true" />
            <span className={styles.highlightText}>{person.highlight}</span>
          </div>
        </section>
      </div>
    </article>
  );
}
