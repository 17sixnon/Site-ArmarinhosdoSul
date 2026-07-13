(function () {
  "use strict";

  document.getElementById("year").textContent = new Date().getFullYear();

  const header = document.getElementById("header");
  const navToggle = document.getElementById("navToggle");
  const navLinks = document.getElementById("navLinks");
  const toTop = document.getElementById("toTop");
  const whatsappFab = document.getElementById("whatsappFab");

  // Sticky header shadow + floating buttons
  function onScroll() {
    const y = window.scrollY;
    header.classList.toggle("scrolled", y > 10);
    toTop.classList.toggle("show", y > 500);
    if (whatsappFab) whatsappFab.classList.toggle("show", y > 300);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Mobile menu
  navToggle.addEventListener("click", function () {
    const open = navLinks.classList.toggle("open");
    navToggle.classList.toggle("active", open);
    navToggle.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
  });
  navLinks.querySelectorAll("a").forEach(function (a) {
    a.addEventListener("click", function () {
      navLinks.classList.remove("open");
      navToggle.classList.remove("active");
    });
  });

  // Scroll-spy: highlight active nav link
  const sections = ["inicio", "sobre", "produtos", "avaliacoes", "contato"]
    .map(function (id) { return document.getElementById(id); })
    .filter(Boolean);
  const navItems = Array.from(navLinks.querySelectorAll("a")).filter(function (a) {
    return a.getAttribute("href").startsWith("#");
  });
  function spy() {
    const pos = window.scrollY + window.innerHeight * 0.3;
    let current = sections[0] ? sections[0].id : null;
    sections.forEach(function (sec) {
      if (sec.offsetTop <= pos) current = sec.id;
    });
    navItems.forEach(function (a) {
      a.classList.toggle("active", a.getAttribute("href") === "#" + current);
    });
  }
  window.addEventListener("scroll", spy, { passive: true });
  spy();

  // Live open/closed status (Seg-Sáb 09:00-22:00, Dom fechado)
  (function liveStatus() {
    const pill = document.getElementById("statusPill");
    const text = document.getElementById("statusText");
    if (!pill || !text) return;
    function update() {
      const now = new Date();
      const day = now.getDay();
      const h = now.getHours() + now.getMinutes() / 60;
      const open = day !== 0 && h >= 9 && h < 22;
      pill.classList.toggle("closed", !open);
      text.textContent = open
        ? "Aberto agora · fecha às 22:00"
        : (day === 0 ? "Fechado hoje · abre Seg. às 09:00" : "Fechado agora · abre às 09:00");
    }
    update();
    setInterval(update, 60000);
  })();

  // Reveal on scroll
  (function reveal() {
    const items = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) {
      items.forEach(function (el) { el.classList.add("in"); });
      return;
    }
    const obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          obs.unobserve(e.target);
        }
      });
    }, { threshold: 0.12 });
    items.forEach(function (el) { obs.observe(el); });
  })();

  // Reviews slider
  const track = document.getElementById("reviewsTrack");
  const prevBtn = document.getElementById("prevBtn");
  const nextBtn = document.getElementById("nextBtn");
  const dotsWrap = document.getElementById("reviewsDots");
  const slides = track ? Array.from(track.children) : [];
  let index = 0;

  function buildDots() {
    if (!dotsWrap) return;
    slides.forEach(function (_, i) {
      const dot = document.createElement("button");
      dot.setAttribute("aria-label", "Avaliação " + (i + 1));
      dot.addEventListener("click", function () { goTo(i); });
      dotsWrap.appendChild(dot);
    });
  }

  function goTo(i) {
    index = (i + slides.length) % slides.length;
    track.scrollTo({ left: track.clientWidth * index, behavior: "smooth" });
    updateDots();
  }

  function updateDots() {
    const dots = dotsWrap ? Array.from(dotsWrap.children) : [];
    dots.forEach(function (d, i) {
      d.classList.toggle("active", i === index);
    });
  }

  if (track && slides.length) {
    buildDots();
    updateDots();
    if (prevBtn) prevBtn.addEventListener("click", function () { goTo(index - 1); });
    if (nextBtn) nextBtn.addEventListener("click", function () { goTo(index + 1); });
    let auto = setInterval(function () { goTo(index + 1); }, 6000);
    track.addEventListener("mouseenter", function () { clearInterval(auto); });
    track.addEventListener("mouseleave", function () {
      auto = setInterval(function () { goTo(index + 1); }, 6000);
    });
    // Snap to nearest on manual scroll
    let t;
    track.addEventListener("scroll", function () {
      clearTimeout(t);
      t = setTimeout(function () {
        const i = Math.round(track.scrollLeft / track.clientWidth);
        if (i !== index) { index = i; updateDots(); }
      }, 120);
    });

    // Touch / pointer swipe
    let startX = 0, scrollStart = 0, down = false;
    track.addEventListener("pointerdown", function (e) {
      down = true; startX = e.clientX; scrollStart = track.scrollLeft;
      track.classList.add("dragging"); clearInterval(auto);
    });
    track.addEventListener("pointermove", function (e) {
      if (!down) return;
      track.scrollLeft = scrollStart - (e.clientX - startX);
    });
    function endDrag() {
      if (!down) return;
      down = false; track.classList.remove("dragging");
      goTo(Math.round(track.scrollLeft / track.clientWidth));
      auto = setInterval(function () { goTo(index + 1); }, 6000);
    }
    track.addEventListener("pointerup", endDrag);
    track.addEventListener("pointerleave", endDrag);
    track.addEventListener("pointercancel", endDrag);
  }
})();
