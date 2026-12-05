import React, { useEffect, useRef, useState } from "react";

const INITIAL_LAYOUT = [
  { id: "button", x: 0.01, y: 0.80, rot: 0, vx: 0, vy: 0 },
  { id: "type", x: 0.06, y: 0.38, rot: 61, vx: 0, vy: 0 },
  { id: "search", x: 0.115, y: 0.31, rot: 61, vx: 0, vy: 0 },
  { id: "notes", x: 0.175, y: 0.25, rot: 61, vx: 0, vy: 0 },
  { id: "props", x: 0.245, y: 0.44, rot: 61, vx: 0, vy: 0 },
  { id: "card", x: 0.34, y: 0.01, rot: 9, vx: 0, vy: 0 },
  { id: "checkbox", x: 0.39, y: 0.69, rot: 0, vx: 0, vy: 0 },
  { id: "avatar", x: 0.42, y: 0.80, rot: 0, vx: 0, vy: 0 },
  { id: "switch", x: 0.525, y: 0.81, rot: 0, vx: 0, vy: 0 },
  { id: "seg", x: 0.56, y: 0.54, rot: 36, vx: 0, vy: 0 },
  { id: "dialog", x: 0.61, y: 0.06, rot: 36, vx: 0, vy: 0 },
  { id: "calendar", x: 0.76, y: -0.08, rot: 13, vx: 0, vy: 0 },
  { id: "toast", x: 0.77, y: 0.28, rot: 18, vx: 0, vy: 0 },
  { id: "tokens", x: 0.765, y: 0.54, rot: 22, vx: 0, vy: 0 },
  { id: "slider", x: 0.73, y: 0.81, rot: 0, vx: 0, vy: 0 },
];

export const ComponentPlayground = () => {
  const stageRef = useRef(null);
  const bodiesRef = useRef([]);
  const itemRefs = useRef({});
  const dragRef = useRef(null);
  const rafRef = useRef(null);

  const [paused, setPaused] = useState(false);
  const [checked, setChecked] = useState(true);
  const [toggleOn, setToggleOn] = useState(true);
  const [activeTab, setActiveTab] = useState("Overview");
  const [sliderVal, setSliderVal] = useState(62);
  const [toastMsg, setToastMsg] = useState("Design tokens updated successfully");
  const [btnClicks, setBtnClicks] = useState(0);
  const [rippleKey, setRippleKey] = useState(0);

  const initPositions = (animateDrop = false) => {
    const stage = stageRef.current;
    if (!stage) return;
    const w = stage.clientWidth;
    const h = stage.clientHeight;
    const scale = Math.min(0.95, Math.max(0.42, w / 1240));

    bodiesRef.current = INITIAL_LAYOUT.map((item, idx) => ({
      ...item,
      px: item.x * w,
      py: animateDrop ? item.y * h - 42 - (idx % 4) * 14 : item.y * h,
      baseX: item.x * w,
      baseY: item.y * h,
      baseRot: item.rot,
      rot: item.rot,
      vx: 0,
      vy: 0,
      scale,
      phase: idx * 0.73,
      moved: false,
      settling: animateDrop,
    }));

    bodiesRef.current.forEach((b) => {
      const el = itemRefs.current[b.id];
      if (el) {
        el.style.transform = `translate3d(${b.px}px, ${b.py}px, 0) rotate(${b.rot}deg) scale(${b.scale})`;
      }
    });
  };

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) setPaused(true);

    initPositions(!prefersReduced);

    const onResize = () => initPositions(false);
    window.addEventListener("resize", onResize);

    const mo = new MutationObserver(() => {
      setRippleKey((k) => k + 1);
    });
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-accent"],
    });

    return () => {
      window.removeEventListener("resize", onResize);
      mo.disconnect();
    };
  }, []);

  useEffect(() => {
    let start = performance.now();

    const step = (now) => {
      const stage = stageRef.current;
      const t = (now - start) / 1000;

      if (stage) {
        const w = stage.clientWidth;
        const h = stage.clientHeight;

        bodiesRef.current.forEach((b) => {
          const el = itemRefs.current[b.id];
          if (!el) return;

          if (dragRef.current?.id === b.id) {
            el.style.transform = `translate3d(${b.px}px, ${b.py}px, 0) rotate(${b.rot}deg) scale(${b.scale * 1.03})`;
            return;
          }

          if (!paused) {
            if (b.moved) {
              b.px += b.vx;
              b.py += b.vy;
              b.vx *= 0.96;
              b.vy *= 0.96;

              const elW = el.offsetWidth * b.scale;
              const elH = el.offsetHeight * b.scale;
              if (b.px < -20) {
                b.px = -20;
                b.vx = Math.abs(b.vx) * 0.6;
              } else if (b.px > w - elW + 20) {
                b.px = w - elW + 20;
                b.vx = -Math.abs(b.vx) * 0.6;
              }
              if (b.py < -24) {
                b.py = -24;
                b.vy = Math.abs(b.vy) * 0.6;
              } else if (b.py > h - elH + 16) {
                b.py = h - elH + 16;
                b.vy = -Math.abs(b.vy) * 0.6;
              }
              el.style.transform = `translate3d(${b.px}px, ${b.py}px, 0) rotate(${b.rot}deg) scale(${b.scale})`;
            } else {
              if (b.settling) {
                b.py += (b.baseY - b.py) * 0.14;
                if (Math.abs(b.baseY - b.py) < 0.4) {
                  b.py = b.baseY;
                  b.settling = false;
                }
              }
              const dy = Math.sin(t * 1.15 + b.phase) * 3.5;
              const dr = Math.cos(t * 0.85 + b.phase) * 0.9;
              el.style.transform = `translate3d(${b.px}px, ${b.py + dy}px, 0) rotate(${b.baseRot + dr}deg) scale(${b.scale})`;
            }
          }
        });
      }

      rafRef.current = requestAnimationFrame(step);
    };

    rafRef.current = requestAnimationFrame(step);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [paused]);

  const handlePointerDown = (id, event) => {
    if (
      event.target.closest("button") ||
      event.target.closest("input") ||
      event.target.closest("label")
    ) {
      return;
    }
    const body = bodiesRef.current.find((b) => b.id === id);
    if (!body) return;

    event.currentTarget.setPointerCapture?.(event.pointerId);
    dragRef.current = {
      id,
      lastX: event.clientX,
      lastY: event.clientY,
      pointerId: event.pointerId,
    };
    body.moved = true;
    body.vx = 0;
    body.vy = 0;
  };

  const handlePointerMove = (id, event) => {
    if (dragRef.current?.id !== id) return;
    const body = bodiesRef.current.find((b) => b.id === id);
    if (!body) return;
    const dx = event.clientX - dragRef.current.lastX;
    const dy = event.clientY - dragRef.current.lastY;
    body.px += dx;
    body.py += dy;
    body.vx = dx * 0.45;
    body.vy = dy * 0.45;
    dragRef.current.lastX = event.clientX;
    dragRef.current.lastY = event.clientY;
  };

  const handlePointerUp = (id) => {
    if (dragRef.current?.id === id) {
      dragRef.current = null;
    }
  };

  const flashToast = (msg) => {
    setToastMsg(msg);
  };

  const bindDrag = (id) => ({
    ref: (el) => {
      itemRefs.current[id] = el;
    },
    onPointerDown: (e) => handlePointerDown(id, e),
    onPointerMove: (e) => handlePointerMove(id, e),
    onPointerUp: () => handlePointerUp(id),
    onPointerCancel: () => handlePointerUp(id),
  });

  return (
    <div>
      <div className="playground-bar">
        <span>Component playground</span>
        <div className="playground-controls">
          <button
            type="button"
            className="text-control"
            onClick={() => initPositions(true)}
          >
            Reset layout
          </button>
          <button
            type="button"
            className="text-control"
            aria-pressed={paused}
            onClick={() => setPaused((p) => !p)}
          >
            {paused ? "Resume motion" : "Pause motion"}
          </button>
        </div>
      </div>

      <div
        className="playground-stage"
        ref={stageRef}
        aria-label="Interactive design system component playground — drag components or test controls"
      >
        {rippleKey > 0 && <div key={rippleKey} className="playground-ripple" aria-hidden="true" />}
        {/* 1. Primary Button */}
        <div className="pg-item" {...bindDrag("button")}>
          <button
            type="button"
            className="pg-btn"
            onClick={() => {
              const next = btnClicks + 1;
              setBtnClicks(next);
              flashToast(`Primary button triggered (${next}x)`);
            }}
          >
            Button
          </button>
        </div>

        {/* 2. Tilted inputs */}
        <div className="pg-item" {...bindDrag("type")}>
          <div className="pg-field">Type here...</div>
        </div>

        <div className="pg-item" {...bindDrag("search")}>
          <div className="pg-field">
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>
            <span>Search components...</span>
          </div>
        </div>

        <div className="pg-item" {...bindDrag("notes")}>
          <div className="pg-textarea">Write your notes...</div>
        </div>

        <div className="pg-item" {...bindDrag("props")}>
          <div className="pg-field">Edit component props</div>
        </div>

        {/* 3. Component Card */}
        <div className="pg-item" {...bindDrag("card")}>
          <div className="pg-card">
            <div className="pg-card__media" aria-hidden="true">
              <svg
                width="26"
                height="26"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
              >
                <rect x="3" y="3" width="18" height="18" rx="3" />
                <circle cx="9" cy="9" r="1.5" />
                <path d="m21 15-5-5L5 21" />
              </svg>
            </div>
            <div>
              <div className="pg-card__title">Component card</div>
              <div className="pg-card__sub">Image placeholder + actions</div>
            </div>
            <div className="pg-card__actions">
              <button
                type="button"
                className="pg-mini-btn"
                onClick={() => flashToast("Inspecting card anatomy")}
              >
                Details
              </button>
              <button
                type="button"
                className="pg-mini-btn pg-mini-btn--fill"
                onClick={() => flashToast("Component added to library")}
              >
                Add
              </button>
            </div>
          </div>
        </div>

        {/* 4. Checkbox */}
        <div className="pg-item" {...bindDrag("checkbox")}>
          <button
            type="button"
            className="pg-check"
            style={{ border: 0, background: "transparent", padding: 0 }}
            aria-pressed={checked}
            onClick={() => {
              setChecked((c) => !c);
              flashToast(`Auto-layout ${!checked ? "enabled" : "disabled"}`);
            }}
          >
            <span className="pg-check__box" data-checked={String(checked)}>
              {checked ? "✓" : ""}
            </span>
            <span>Auto-layout enabled</span>
          </button>
        </div>

        {/* 5. Avatar */}
        <div className="pg-item" {...bindDrag("avatar")}>
          <div className="pg-avatar">
            <img src="/furina.webp" alt="Bintang" width="40" height="40" />
          </div>
        </div>

        {/* 6. Toggle Switch */}
        <div className="pg-item" {...bindDrag("switch")}>
          <button
            type="button"
            className="pg-switch"
            role="switch"
            aria-checked={toggleOn}
            onClick={() => {
              setToggleOn((s) => !s);
              flashToast(`Live tokens ${!toggleOn ? "active" : "muted"}`);
            }}
          >
            <span className="pg-switch__track" data-on={String(toggleOn)}>
              <span className="pg-switch__thumb" />
            </span>
            <span>{toggleOn ? "On" : "Off"}</span>
          </button>
        </div>

        {/* 7. Segmented Control */}
        <div className="pg-item" {...bindDrag("seg")}>
          <div className="pg-seg" role="tablist" aria-label="Specimen views">
            {["Overview", "Specs", "Docs"].map((tab) => (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={activeTab === tab}
                data-active={String(activeTab === tab)}
                onClick={() => {
                  setActiveTab(tab);
                  flashToast(`Switched preview to ${tab}`);
                }}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* 8. Publish Dialog */}
        <div className="pg-item" {...bindDrag("dialog")}>
          <div className="pg-dialog">
            <div>
              <div className="pg-card__title">Publish component</div>
              <div className="pg-card__sub">
                Review before shipping to the library
              </div>
            </div>
            <div className="pg-slot">SLOT</div>
            <div className="pg-card__actions">
              <button
                type="button"
                className="pg-mini-btn"
                onClick={() => flashToast("Publish draft saved")}
              >
                Cancel
              </button>
              <button
                type="button"
                className="pg-mini-btn pg-mini-btn--fill"
                onClick={() => flashToast("Published to production")}
              >
                Confirm
              </button>
            </div>
          </div>
        </div>

        {/* 9. Mini Calendar */}
        <div className="pg-item" {...bindDrag("calendar")}>
          <div className="pg-cal">
            <div className="pg-cal__grid">
              {[20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31].map((d) => (
                <span
                  key={d}
                  className={`pg-cal__day ${d === 31 ? "pg-cal__day--active" : ""}`}
                >
                  {d}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* 10. Toast Notification */}
        <div className="pg-item" {...bindDrag("toast")}>
          <div className="pg-toast" role="status" aria-live="polite">
            <span className="pg-toast__dot" aria-hidden="true">
              ✓
            </span>
            <div style={{ minWidth: 0 }}>
              <div className="pg-card__title">Changes saved</div>
              <div
                className="pg-card__sub"
                style={{
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {toastMsg}
              </div>
            </div>
          </div>
        </div>

        {/* 11. Design Tokens Card */}
        <div className="pg-item" {...bindDrag("tokens")}>
          <div className="pg-tokens">
            <span className="pg-tokens__badge">DS</span>
            <div>
              <div className="pg-card__title">Design tokens</div>
              <div className="pg-card__sub">Color · Spacing · Radius</div>
            </div>
          </div>
        </div>

        {/* 12. Slider */}
        <div className="pg-item" {...bindDrag("slider")}>
          <label className="pg-slider">
            <span className="pg-slider__val">{sliderVal}</span>
            <input
              type="range"
              min="0"
              max="100"
              value={sliderVal}
              aria-label="Token scale slider"
              onChange={(e) => setSliderVal(Number(e.target.value))}
            />
          </label>
        </div>
      </div>
    </div>
  );
};
