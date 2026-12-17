(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* split headings into masked words */
  document.querySelectorAll("[data-split]").forEach((h) => {
    let n = 0;
    const out = document.createDocumentFragment();
    h.childNodes.forEach((node) => {
      if (node.nodeType === 3) {
        node.textContent.split(/(\s+)/).forEach((part) => {
          if (!part.trim()) { out.append(" "); return; }
          const w = document.createElement("span");
          w.className = "w";
          const inner = document.createElement("span");
          inner.style.setProperty("--n", n++);
          inner.textContent = part;
          w.append(inner);
          out.append(w);
        });
      } else {
        if (node.nodeName === "BR") out.append(" "); // keeps words apart when the <br> is hidden on phones
        out.append(node.cloneNode(true));
      }
    });
    h.replaceChildren(out);
  });

  /* give grid cards alternating entry directions */
  document.querySelectorAll("[data-stagger]").forEach((grid) => {
    const dirs = matchMedia("(max-width: 620px)").matches ? ["left", "right"] : ["left", "up", "right"];
    [...grid.children].forEach((el, i) => {
      el.dataset.reveal = dirs[i % dirs.length];
      el.style.setProperty("--delay", `${(i % 4) * 0.09}s`);
    });
  });

  /* reveal on scroll */
  const targets = document.querySelectorAll("[data-reveal],[data-split]");
  if (reduce || !("IntersectionObserver" in window)) {
    targets.forEach((t) => t.classList.add("in"));
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add("in");
        io.unobserve(e.target);
        if (e.target.matches("[data-reveal]")) {
          // clear the stagger delay after entry so hover effects respond instantly
          setTimeout(() => e.target.classList.add("done"), 1500);
        }
      });
    }, { threshold: 0.18, rootMargin: "0px 0px -6% 0px" });
    targets.forEach((t) => io.observe(t));
  }

  /* count-up numbers */
  const fmt = (v, dec) => dec ? v.toFixed(dec) : Math.round(v).toLocaleString("en-IN");
  document.querySelectorAll("[data-count]").forEach((el) => {
    const end = parseFloat(el.dataset.count);
    const dec = String(el.dataset.count).includes(".") ? 1 : 0;
    const suffix = el.dataset.suffix || "";
    if (reduce) return;
    el.textContent = fmt(0, dec) + suffix;
    new IntersectionObserver((entries, obs) => {
      if (!entries[0].isIntersecting) return;
      obs.disconnect();
      const t0 = performance.now(), dur = 1800;
      const tick = (t) => {
        const p = Math.min((t - t0) / dur, 1);
        el.textContent = fmt(end * (1 - Math.pow(1 - p, 3)), dec) + suffix;
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }, { threshold: 0.6 }).observe(el);
  });

  /* mobile card stacking: pin each section once its bottom reaches the screen bottom,
     so the next section slides up over it */
  const stacks = [...document.querySelectorAll(".stack")];
  const pin = () => {
    const mobile = matchMedia("(max-width: 860px)").matches;
    stacks.forEach((el) => {
      el.style.top = mobile ? Math.min(0, innerHeight - el.offsetHeight) + "px" : "";
    });
  };
  if (stacks.length) {
    pin();
    addEventListener("resize", pin);
    addEventListener("load", pin);
    if (document.fonts) document.fonts.ready.then(pin);
    // heights change as fonts/images load and text re-wraps, so re-pin on any size change
    if ("ResizeObserver" in window) {
      const ro = new ResizeObserver(pin);
      stacks.forEach((el) => ro.observe(el));
    }
  }

  /* nav, progress bar, parallax */
  const nav = document.getElementById("nav");
  const par = [...document.querySelectorAll("[data-speed]")];
  let ticking = false;
  const update = () => {
    const y = scrollY;
    nav.classList.toggle("solid", y > 40);
    if (!reduce) par.forEach((el) => {
      const r = el.getBoundingClientRect();
      el.style.translate = `0 ${(r.top + r.height / 2 - innerHeight / 2) * parseFloat(el.dataset.speed)}px`;
    });
    ticking = false;
  };
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  update();

  /* rotate screenshots in the app phone */
  const shot = document.getElementById("shot");
  if (shot && !reduce) {
    const base = shot.src.replace("shot-home.png", "");
    const imgs = ["shot-home.png", "shot-booking.png"];
    let i = 0;
    setInterval(() => {
      i = (i + 1) % imgs.length;
      shot.style.opacity = 0;
      setTimeout(() => { shot.src = base + imgs[i]; shot.style.opacity = 1; }, 300);
    }, 3500);
  }

  /* legal pages: build table of contents */
  const prose = document.getElementById("prose"), toc = document.getElementById("toc");
  if (prose && toc) {
    const heads = [...prose.querySelectorAll("h2")];
    heads.forEach((h, i) => {
      h.id = "s" + (i + 1);
      const li = document.createElement("li");
      li.innerHTML = `<a href="#${h.id}"></a>`;
      li.firstChild.textContent = h.textContent;
      toc.append(li);
    });
    const links = [...toc.querySelectorAll("a")];
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) links.forEach((a) => a.classList.toggle("on", a.hash === "#" + e.target.id));
      });
    }, { rootMargin: "-20% 0px -70% 0px" });
    heads.forEach((h) => spy.observe(h));
  }
})();

/* partner form */
(() => {
  const dlg = document.getElementById("partner-dialog");
  const form = document.getElementById("partner-form");
  if (!dlg || !form) return;
  const msg = document.getElementById("pf-msg");
  const btn = form.querySelector(".pf-submit");
  const open = () => { msg.textContent = ""; msg.className = "pf-msg"; dlg.showModal(); };
  document.querySelectorAll("[data-partner-open]").forEach((el) =>
    el.addEventListener("click", (e) => { e.preventDefault(); open(); }));
  dlg.querySelector("[data-partner-close]").addEventListener("click", () => dlg.close());
  dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    btn.disabled = true; msg.className = "pf-msg"; msg.textContent = "Sending...";
    try {
      const res = await fetch(form.action, { method: "POST", body: new FormData(form) });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok) {
        form.reset();
        msg.className = "pf-msg ok";
        msg.textContent = "Thank you! We have received your details and will contact you soon.";
      } else {
        msg.className = "pf-msg err";
        msg.textContent = Object.values(data.errors || {})[0] || "Something went wrong. Please try again.";
      }
    } catch (_) {
      msg.className = "pf-msg err"; msg.textContent = "Network error. Please try again.";
    }
    btn.disabled = false;
  });
})();
