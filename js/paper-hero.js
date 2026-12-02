(() => {
  const root = document.querySelector(".pm");
  if (!root) return;

  const pauseBtn = root.querySelector(".pm__pause");
  const paper = root.querySelector(".pm__paper");
  const scanLine = root.querySelector(".pm__scan");
  const rows = Array.from(root.querySelectorAll(".pm__row"));
  const rowHighlights = Array.from(root.querySelectorAll(".pm__row-hl"));
  const rowInners = Array.from(root.querySelectorAll(".pm__row-inner"));
  const flyers = Array.from(root.querySelectorAll(".pm__fly"));
  const slots = Array.from(root.querySelectorAll(".pm__card-slot"));
  const cards = Array.from(root.querySelectorAll(".pm__card"));
  const skeleton = root.querySelector(".pm__skeleton");
  const phoneHead = root.querySelector(".pm__p-head");
  const chips = root.querySelector(".pm__chips");
  const cartBar = root.querySelector(".pm__cart-bar");
  const qrCard = root.querySelector(".pm__qr-card");

  const DURATION = 9000;
  const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

  let animations = [];
  let userPaused = false;
  let inView = true;
  let lastWidth = 0;
  let lastHeight = 0;

  function clearAnimations() {
    for (const anim of animations) {
      anim.cancel();
    }
    animations = [];
  }

  function buildAnimations(resumeTime = 0) {
    clearAnimations();

    if (reducedMotionQuery.matches) {
      root.classList.add("pm__static");
      return;
    }

    root.classList.remove("pm__static");

    const rootRect = root.getBoundingClientRect();
    const isMobile = rootRect.width < 768;
    const scanDist = Math.max(110, paper.clientHeight - 28);
    const timing = { duration: DURATION, iterations: Infinity, fill: "both" };

    animations.push(
      paper.animate(
        [
          { offset: 0, transform: isMobile ? "rotate(-1.5deg) translate3d(0, 0, 0)" : "rotate(-2.4deg) translate3d(0, 0, 0)" },
          { offset: 0.5, transform: isMobile ? "rotate(-1.5deg) translate3d(0, -3px, 0)" : "rotate(-2.4deg) translate3d(0, -4px, 0)" },
          { offset: 1, transform: isMobile ? "rotate(-1.5deg) translate3d(0, 0, 0)" : "rotate(-2.4deg) translate3d(0, 0, 0)" }
        ],
        { ...timing, easing: "ease-in-out" }
      )
    );

    animations.push(
      scanLine.animate(
        [
          { offset: 0, opacity: 0, transform: "translate3d(0, 0, 0)" },
          { offset: 0.07, opacity: 0, transform: "translate3d(0, 0, 0)" },
          { offset: 0.1, opacity: 1, transform: "translate3d(0, 10px, 0)" },
          { offset: 0.38, opacity: 1, transform: `translate3d(0, ${scanDist}px, 0)` },
          { offset: 0.41, opacity: 0, transform: `translate3d(0, ${scanDist + 8}px, 0)` },
          { offset: 1, opacity: 0, transform: "translate3d(0, 0, 0)" }
        ],
        { ...timing, easing: "linear" }
      )
    );

    rows.forEach((row, i) => {
      const peak = 0.14 + i * 0.05;
      const launch = 0.18 + i * 0.05;
      const land = 0.3 + i * 0.05;
      const flyEnd = launch + 0.14;
      const flyMid = (launch + flyEnd) * 0.5;

      animations.push(
        rowHighlights[i].animate(
          [
            { offset: 0, opacity: 0, clipPath: "inset(0 100% 0 0)" },
            { offset: peak - 0.04, opacity: 0, clipPath: "inset(0 100% 0 0)" },
            { offset: peak, opacity: 1, clipPath: "inset(0 0 0 0)" },
            { offset: peak + 0.06, opacity: 0.85, clipPath: "inset(0 0 0 0)" },
            { offset: peak + 0.12, opacity: 0, clipPath: "inset(0 0 0 0)" },
            { offset: 1, opacity: 0, clipPath: "inset(0 100% 0 0)" }
          ],
          { ...timing, easing: "ease-out" }
        )
      );

      animations.push(
        rowInners[i].animate(
          [
            { offset: 0, opacity: 1 },
            { offset: launch, opacity: 1 },
            { offset: launch + 0.04, opacity: 0.42 },
            { offset: 0.89, opacity: 0.42 },
            { offset: 0.96, opacity: 1 },
            { offset: 1, opacity: 1 }
          ],
          timing
        )
      );

      const srcRect = row.getBoundingClientRect();
      const dstRect = slots[i].getBoundingClientRect();
      const fly = flyers[i];
      const fw = fly.offsetWidth || 100;
      const fh = fly.offsetHeight || 26;

      const x0 = srcRect.left - rootRect.left + srcRect.width * 0.5 - fw * 0.5;
      const y0 = srcRect.top - rootRect.top + srcRect.height * 0.5 - fh * 0.5;
      const x1 = dstRect.left - rootRect.left + dstRect.width * 0.5 - fw * 0.5;
      const y1 = dstRect.top - rootRect.top + dstRect.height * 0.5 - fh * 0.5;

      const xm = isMobile
        ? (x0 + x1) * 0.5 + (i % 2 === 0 ? 1 : -1) * (34 + i * 3)
        : (x0 + x1) * 0.5;
      const ym = isMobile
        ? (y0 + y1) * 0.5
        : Math.min(y0, y1) - 42 - i * 4;

      const xLaunch = x0 + (xm - x0) * 0.14;
      const yLaunch = y0 + (ym - y0) * 0.22;

      animations.push(
        fly.animate(
          [
            { offset: 0, opacity: 0, transform: `translate3d(${x0}px, ${y0}px, 0) scale(0.88)` },
            { offset: launch, opacity: 0, transform: `translate3d(${x0}px, ${y0}px, 0) scale(0.88)` },
            { offset: launch + 0.025, opacity: 1, transform: `translate3d(${xLaunch}px, ${yLaunch}px, 0) scale(1.03)`, easing: "ease-out" },
            { offset: flyMid, opacity: 1, transform: `translate3d(${xm}px, ${ym}px, 0) scale(1.05)`, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
            { offset: flyEnd - 0.02, opacity: 1, transform: `translate3d(${x1}px, ${y1}px, 0) scale(0.95)` },
            { offset: flyEnd, opacity: 0, transform: `translate3d(${x1}px, ${y1}px, 0) scale(0.9)` },
            { offset: 1, opacity: 0, transform: `translate3d(${x0}px, ${y0}px, 0) scale(0.88)` }
          ],
          timing
        )
      );

      animations.push(
        cards[i].animate(
          [
            { offset: 0, opacity: 0, transform: "translate3d(0, 10px, 0) scale(0.92)" },
            { offset: land, opacity: 0, transform: "translate3d(0, 10px, 0) scale(0.92)" },
            { offset: land + 0.045, opacity: 1, transform: "translate3d(0, 0, 0) scale(1)", easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
            { offset: 0.86, opacity: 1, transform: "translate3d(0, 0, 0) scale(1)" },
            { offset: 0.94, opacity: 0, transform: "translate3d(0, -6px, 0) scale(0.96)" },
            { offset: 1, opacity: 0, transform: "translate3d(0, 10px, 0) scale(0.92)" }
          ],
          timing
        )
      );
    });

    animations.push(
      skeleton.animate(
        [
          { offset: 0, opacity: 1 },
          { offset: 0.26, opacity: 1 },
          { offset: 0.33, opacity: 0 },
          { offset: 0.92, opacity: 0 },
          { offset: 0.98, opacity: 1 },
          { offset: 1, opacity: 1 }
        ],
        timing
      )
    );

    animations.push(
      phoneHead.animate(
        [
          { offset: 0, opacity: 0, transform: "translate3d(0, -8px, 0)" },
          { offset: 0.48, opacity: 0, transform: "translate3d(0, -8px, 0)" },
          { offset: 0.55, opacity: 1, transform: "translate3d(0, 0, 0)", easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
          { offset: 0.86, opacity: 1, transform: "translate3d(0, 0, 0)" },
          { offset: 0.94, opacity: 0, transform: "translate3d(0, -5px, 0)" },
          { offset: 1, opacity: 0, transform: "translate3d(0, -8px, 0)" }
        ],
        timing
      )
    );

    animations.push(
      chips.animate(
        [
          { offset: 0, opacity: 0, transform: "translate3d(0, 6px, 0)" },
          { offset: 0.52, opacity: 0, transform: "translate3d(0, 6px, 0)" },
          { offset: 0.59, opacity: 1, transform: "translate3d(0, 0, 0)", easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
          { offset: 0.86, opacity: 1, transform: "translate3d(0, 0, 0)" },
          { offset: 0.94, opacity: 0, transform: "translate3d(0, -4px, 0)" },
          { offset: 1, opacity: 0, transform: "translate3d(0, 6px, 0)" }
        ],
        timing
      )
    );

    animations.push(
      cartBar.animate(
        [
          { offset: 0, opacity: 0, transform: "translate3d(0, 20px, 0) scale(0.95)" },
          { offset: 0.57, opacity: 0, transform: "translate3d(0, 20px, 0) scale(0.95)" },
          { offset: 0.64, opacity: 1, transform: "translate3d(0, 0, 0) scale(1)", easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
          { offset: 0.86, opacity: 1, transform: "translate3d(0, 0, 0) scale(1)" },
          { offset: 0.94, opacity: 0, transform: "translate3d(0, 12px, 0) scale(0.96)" },
          { offset: 1, opacity: 0, transform: "translate3d(0, 20px, 0) scale(0.95)" }
        ],
        timing
      )
    );

    animations.push(
      qrCard.animate(
        [
          { offset: 0, opacity: 0, transform: "translate3d(-26px, 6px, 0) scale(0.92)" },
          { offset: 0.64, opacity: 0, transform: "translate3d(-26px, 6px, 0) scale(0.92)" },
          { offset: 0.72, opacity: 1, transform: "translate3d(0, 0, 0) scale(1)", easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
          { offset: 0.86, opacity: 1, transform: "translate3d(0, 0, 0) scale(1)" },
          { offset: 0.93, opacity: 0, transform: "translate3d(-16px, 4px, 0) scale(0.94)" },
          { offset: 1, opacity: 0, transform: "translate3d(-26px, 6px, 0) scale(0.92)" }
        ],
        timing
      )
    );

    if (resumeTime > 0) {
      for (const anim of animations) {
        anim.currentTime = resumeTime % DURATION;
      }
    }

    syncPlayState();
  }

  function syncPauseButton() {
    const pausedVisual = userPaused || reducedMotionQuery.matches;
    pauseBtn.setAttribute("aria-pressed", pausedVisual ? "true" : "false");
    pauseBtn.setAttribute("aria-label", pausedVisual ? "Resume animation" : "Pause animation");
  }

  function syncPlayState() {
    const shouldPause = userPaused || !inView || document.hidden || reducedMotionQuery.matches;
    for (const anim of animations) {
      if (shouldPause) {
        anim.pause();
      } else {
        anim.play();
      }
    }
    syncPauseButton();
  }

  pauseBtn.addEventListener("click", () => {
    if (reducedMotionQuery.matches) return;
    userPaused = !userPaused;
    syncPlayState();
  });

  document.addEventListener("visibilitychange", syncPlayState);

  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        inView = entry.isIntersecting;
        syncPlayState();
      },
      { threshold: 0.1 }
    );
    io.observe(root);
  }

  if ("ResizeObserver" in window) {
    const ro = new ResizeObserver((entries) => {
      const rect = entries[0] && entries[0].contentRect;
      if (!rect) return;
      if (Math.abs(rect.width - lastWidth) < 1 && Math.abs(rect.height - lastHeight) < 1) return;
      lastWidth = rect.width;
      lastHeight = rect.height;
      const current = animations[0] && typeof animations[0].currentTime === "number" ? animations[0].currentTime : 0;
      buildAnimations(current);
    });
    ro.observe(root);
  }

  reducedMotionQuery.addEventListener("change", () => {
    buildAnimations(0);
    syncPauseButton();
  });

  const rect = root.getBoundingClientRect();
  lastWidth = rect.width;
  lastHeight = rect.height;
  buildAnimations(0);

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      const current = animations[0] && typeof animations[0].currentTime === "number" ? animations[0].currentTime : 0;
      buildAnimations(current);
    });
  }
})();
