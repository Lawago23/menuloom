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
  const phoneQr = root.querySelector(".pm__phone-qr");
  const cartBadge = root.querySelector(".pm__cart-badge");
  const chips = root.querySelector(".pm__chips");
  const cartBar = root.querySelector(".pm__cart-bar");
  const cartGo = root.querySelector(".pm__cart-go");
  const qrCard = root.querySelector(".pm__qr-card");

  const DURATION = 8400;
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
          { offset: 0, transform: isMobile ? "rotate(-1.5deg) translate3d(0, 0, 0) scale(1)" : "rotate(-2.4deg) translate3d(0, 0, 0) scale(1)" },
          { offset: 0.5, transform: isMobile ? "rotate(-1.1deg) translate3d(0, -3px, 0) scale(1.012)" : "rotate(-1.9deg) translate3d(0, -4px, 0) scale(1.012)" },
          { offset: 1, transform: isMobile ? "rotate(-1.5deg) translate3d(0, 0, 0) scale(1)" : "rotate(-2.4deg) translate3d(0, 0, 0) scale(1)" }
        ],
        { ...timing, easing: "ease-in-out" }
      )
    );

    animations.push(
      scanLine.animate(
        [
          { offset: 0, opacity: 0, transform: "translate3d(0, 0, 0)" },
          { offset: 0.06, opacity: 0, transform: "translate3d(0, 0, 0)" },
          { offset: 0.09, opacity: 1, transform: "translate3d(0, 10px, 0)" },
          { offset: 0.36, opacity: 1, transform: `translate3d(0, ${scanDist}px, 0)` },
          { offset: 0.39, opacity: 0, transform: `translate3d(0, ${scanDist + 8}px, 0)` },
          { offset: 1, opacity: 0, transform: "translate3d(0, 0, 0)" }
        ],
        { ...timing, easing: "linear" }
      )
    );

    rows.forEach((row, i) => {
      const peak = 0.11 + i * 0.055;
      const launch = 0.14 + i * 0.055;
      const flyEnd = launch + 0.13;
      const land = flyEnd - 0.015;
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
        ? (x0 + x1) * 0.5 + (i % 2 === 0 ? 16 : -16)
        : (x0 + x1) * 0.5;
      const ym = isMobile
        ? (y0 + y1) * 0.5 - 10
        : Math.max(14, Math.min(y0, y1) - 36 - i * 3);

      const xLaunch = x0 + (xm - x0) * 0.14;
      const yLaunch = y0 + (ym - y0) * 0.22;

      animations.push(
        fly.animate(
          [
            { offset: 0, opacity: 0, transform: `translate3d(${x0}px, ${y0}px, 0) scale(0.86) rotate(-4deg)` },
            { offset: launch, opacity: 0, transform: `translate3d(${x0}px, ${y0}px, 0) scale(0.86) rotate(-4deg)` },
            { offset: launch + 0.022, opacity: 1, transform: `translate3d(${xLaunch}px, ${yLaunch}px, 0) scale(1.04) rotate(-2deg)`, easing: "ease-out" },
            { offset: flyMid, opacity: 1, transform: `translate3d(${xm}px, ${ym}px, 0) scale(1.06) rotate(2deg)`, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
            { offset: flyEnd - 0.018, opacity: 1, transform: `translate3d(${x1}px, ${y1}px, 0) scale(0.96) rotate(0deg)` },
            { offset: flyEnd, opacity: 0, transform: `translate3d(${x1}px, ${y1}px, 0) scale(0.9) rotate(0deg)` },
            { offset: 1, opacity: 0, transform: `translate3d(${x0}px, ${y0}px, 0) scale(0.86) rotate(-4deg)` }
          ],
          timing
        )
      );

      animations.push(
        cards[i].animate(
          [
            { offset: 0, opacity: 0, transform: "translate3d(0, 10px, 0) scale(0.9)" },
            { offset: land, opacity: 0, transform: "translate3d(0, 10px, 0) scale(0.9)" },
            { offset: land + 0.035, opacity: 1, transform: "translate3d(0, -1px, 0) scale(1.02)", easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
            { offset: land + 0.055, opacity: 1, transform: "translate3d(0, 0, 0) scale(1)" },
            { offset: 0.87, opacity: 1, transform: "translate3d(0, 0, 0) scale(1)" },
            { offset: 0.94, opacity: 0, transform: "translate3d(0, -6px, 0) scale(0.96)" },
            { offset: 1, opacity: 0, transform: "translate3d(0, 10px, 0) scale(0.9)" }
          ],
          timing
        )
      );
    });

    animations.push(
      skeleton.animate(
        [
          { offset: 0, opacity: 1 },
          { offset: 0.22, opacity: 1 },
          { offset: 0.3, opacity: 0 },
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
          { offset: 0.42, opacity: 0, transform: "translate3d(0, -8px, 0)" },
          { offset: 0.49, opacity: 1, transform: "translate3d(0, 0, 0)", easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
          { offset: 0.87, opacity: 1, transform: "translate3d(0, 0, 0)" },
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
          { offset: 0.46, opacity: 0, transform: "translate3d(0, 6px, 0)" },
          { offset: 0.53, opacity: 1, transform: "translate3d(0, 0, 0)", easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
          { offset: 0.87, opacity: 1, transform: "translate3d(0, 0, 0)" },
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
          { offset: 0.53, opacity: 0, transform: "translate3d(0, 20px, 0) scale(0.95)" },
          { offset: 0.6, opacity: 1, transform: "translate3d(0, 0, 0) scale(1)", easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
          { offset: 0.87, opacity: 1, transform: "translate3d(0, 0, 0) scale(1)" },
          { offset: 0.94, opacity: 0, transform: "translate3d(0, 12px, 0) scale(0.96)" },
          { offset: 1, opacity: 0, transform: "translate3d(0, 20px, 0) scale(0.95)" }
        ],
        timing
      )
    );

    animations.push(
      qrCard.animate(
        [
          { offset: 0, opacity: 0, transform: isMobile ? "translate3d(20px, 6px, 0) scale(0.9)" : "translate3d(-22px, 6px, 0) scale(0.9)" },
          { offset: 0.62, opacity: 0, transform: isMobile ? "translate3d(20px, 6px, 0) scale(0.9)" : "translate3d(-22px, 6px, 0) scale(0.9)" },
          { offset: 0.7, opacity: 1, transform: "translate3d(0, 0, 0) scale(1)", easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
          { offset: 0.87, opacity: 1, transform: "translate3d(0, 0, 0) scale(1)" },
          { offset: 0.94, opacity: 0, transform: isMobile ? "translate3d(14px, 4px, 0) scale(0.94)" : "translate3d(-16px, 4px, 0) scale(0.94)" },
          { offset: 1, opacity: 0, transform: isMobile ? "translate3d(20px, 6px, 0) scale(0.9)" : "translate3d(-22px, 6px, 0) scale(0.9)" }
        ],
        timing
      )
    );

    if (phoneQr) {
      animations.push(
        phoneQr.animate(
          [
            { offset: 0, opacity: 0, transform: "scale(0.6)" },
            { offset: 0.62, opacity: 0, transform: "scale(0.6)" },
            { offset: 0.68, opacity: 1, transform: "scale(1.08)", easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
            { offset: 0.71, opacity: 1, transform: "scale(1)" },
            { offset: 0.87, opacity: 1, transform: "scale(1)" },
            { offset: 0.94, opacity: 0, transform: "scale(0.8)" },
            { offset: 1, opacity: 0, transform: "scale(0.6)" }
          ],
          timing
        )
      );
    }

    if (cartBadge) {
      animations.push(
        cartBadge.animate(
          [
            { offset: 0, transform: "scale(1)" },
            { offset: 0.5, transform: "scale(1)" },
            { offset: 0.54, transform: "scale(1.26)", easing: "ease-out" },
            { offset: 0.58, transform: "scale(1)" },
            { offset: 1, transform: "scale(1)" }
          ],
          timing
        )
      );
    }

    if (cartGo) {
      animations.push(
        cartGo.animate(
          [
            { offset: 0, transform: "scale(1)", boxShadow: "0 0 0 0 rgba(31, 122, 68, 0)" },
            { offset: 0.72, transform: "scale(1)", boxShadow: "0 0 0 0 rgba(31, 122, 68, 0)" },
            { offset: 0.755, transform: "scale(1.09)", boxShadow: "0 0 0 4px rgba(31, 122, 68, 0.38)", easing: "ease-out" },
            { offset: 0.81, transform: "scale(1)", boxShadow: "0 0 0 9px rgba(31, 122, 68, 0)" },
            { offset: 0.82, transform: "scale(1)", boxShadow: "0 0 0 0 rgba(31, 122, 68, 0)" },
            { offset: 1, transform: "scale(1)", boxShadow: "0 0 0 0 rgba(31, 122, 68, 0)" }
          ],
          timing
        )
      );
    }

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
    pauseBtn.setAttribute("aria-label", pausedVisual ? "Продолжить анимацию" : "Пауза анимации");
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

  function initHeadlineEntrance() {
    const hero = document.querySelector(".hero[data-enter]:not([data-enter='off'])");
    const h1 = hero && hero.querySelector("h1");
    if (!hero || !h1) return;

    const html = document.documentElement;
    const still =
      reducedMotionQuery.matches ||
      html.dataset.motion === "off" ||
      !html.classList.contains("m-enter") ||
      hero.getBoundingClientRect().bottom < 0;

    if (still) {
      hero.classList.add("is-still", "is-entered");
      return;
    }

    const original = document.createDocumentFragment();
    original.append(...h1.childNodes);
    const clone = original.cloneNode(true);
    const wordInners = [];

    const wrapText = (node) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 1) return wrapText(n);
        if (n.nodeType !== 3) return;
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) {
            frag.append(part);
            return;
          }
          const mask = document.createElement("span");
          const inner = document.createElement("span");
          mask.className = "pm-w";
          mask.setAttribute("aria-hidden", "true");
          inner.className = "pm-w__in";
          inner.textContent = part;
          mask.append(inner);
          frag.append(mask);
          wordInners.push(inner);
        });
        n.replaceWith(frag);
      });
    };

    wrapText(clone);
    const hadLabel = h1.hasAttribute("aria-label");
    if (!hadLabel) {
      h1.setAttribute("aria-label", original.textContent.replace(/\s+/g, " ").trim());
    }
    h1.append(clone);
    hero.classList.add("is-entering");

    const ease = "cubic-bezier(0.22, 1, 0.36, 1)";
    const anims = wordInners.map((el, i) =>
      el.animate(
        [
          { transform: "translate3d(0, 115%, 0)", opacity: 0 },
          { transform: "translate3d(0, 0, 0)", opacity: 1 }
        ],
        { duration: 600, delay: 40 + i * 60, easing: ease, fill: "both" }
      )
    );

    const followDelay = 40 + Math.max(0, wordInners.length - 1) * 60 + 180;
    const extras = [
      { el: hero.querySelector(".pill"), delay: 20 },
      { el: hero.querySelector(".hero__lead"), delay: followDelay },
      { el: hero.querySelector(".btn-row"), delay: followDelay + 70 }
    ];
    extras.forEach(({ el, delay }) => {
      if (!el) return;
      anims.push(
        el.animate(
          [
            { opacity: 0, transform: "translate3d(0, 12px, 0)" },
            { opacity: 1, transform: "translate3d(0, 0, 0)" }
          ],
          { duration: 500, delay, easing: ease, fill: "both" }
        )
      );
    });

    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      anims.forEach((a) => {
        try {
          a.cancel();
        } catch {}
      });
      h1.replaceChildren(original);
      if (!hadLabel) h1.removeAttribute("aria-label");
      hero.classList.remove("is-entering");
      hero.classList.add("is-entered");
    };

    Promise.all(anims.map((a) => a.finished)).then(finish, finish);
    setTimeout(finish, 2200);
  }

  initHeadlineEntrance();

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
