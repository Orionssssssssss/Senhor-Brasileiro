/* Sr. Brasileiro — cenas, cardápio e navegação. JavaScript puro, sem dependências. */
(() => {
  "use strict";

  const MENU_URL = "https://balcao.cardapioweb.com/sr_brasileiro";
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));

  /* ---------- Rolagem: uma leitura e uma escrita por frame ---------- */
  const hero = document.querySelector(".hero-scroll");
  const heroFrame = hero?.querySelector(".hero-frame");
  const burgerStage = document.querySelector(".burgers-stage");
  let scrollScheduled = false;

  function updateScenes() {
    scrollScheduled = false;
    if (hero && burgerStage) {
      if (reducedMotion.matches) {
        burgerStage.style.setProperty("--progress", "1");
      } else {
        const rect = hero.getBoundingClientRect();
        const frameHeight = heroFrame?.getBoundingClientRect().height || window.innerHeight;
        const distance = Math.max(1, hero.offsetHeight - frameHeight);
        // A distância não muda quando a barra do navegador móvel recolhe durante o gesto.
        const isMobile = window.innerWidth < 640;
        const scrubDistance = Math.min(isMobile ? 380 : 240, distance);
        const visibleProgress = clamp(-rect.top / scrubDistance);
        burgerStage.style.setProperty("--progress", visibleProgress.toFixed(3));
      }
    }

  }

  function scheduleScenes() {
    if (!scrollScheduled) {
      scrollScheduled = true;
      requestAnimationFrame(updateScenes);
    }
  }

  window.addEventListener("scroll", scheduleScenes, { passive: true });
  window.addEventListener("resize", scheduleScenes, { passive: true });
  reducedMotion.addEventListener?.("change", scheduleScenes);
  window.addEventListener("load", scheduleScenes, { once: true });
  updateScenes();

  /* ---------- Navegação móvel ---------- */
  const nav = document.querySelector(".site-nav");
  const navToggle = document.querySelector(".nav__toggle");
  const mobileMenu = document.querySelector(".mobile-menu");

  function setMenu(open, returnFocus = false) {
    if (!nav || !navToggle || !mobileMenu) return;
    nav.classList.toggle("is-open", open);
    navToggle.setAttribute("aria-expanded", String(open));
    navToggle.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
    mobileMenu.hidden = !open;
    if (open) mobileMenu.querySelector("a")?.focus();
    if (returnFocus) navToggle.focus();
  }

  navToggle?.addEventListener("click", () => {
    setMenu(navToggle.getAttribute("aria-expanded") !== "true");
  });
  mobileMenu?.addEventListener("click", event => {
    if (event.target.closest("a")) setMenu(false);
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && nav?.classList.contains("is-open")) setMenu(false, true);
  });
  document.addEventListener("click", event => {
    if (nav?.classList.contains("is-open") && !nav.contains(event.target)) setMenu(false);
  });
  window.matchMedia("(min-width: 1024px)").addEventListener?.("change", event => {
    if (event.matches) setMenu(false);
  });

  /* ---------- Cardápio: dados reais coletados em 06/12/2026 ---------- */
  const menuData = {
    burgers: [
      { name: "Vicentão", description: "Carne de sol, queijo coalho e geleia de abacaxi com pimenta.", price: "R$ 38,90", image: "vicentao.webp", tag: "Autoral" },
      { name: "O Fenômeno", description: "Burger de 150 g, cheddar, bacon e cebola grelhada ao molho BBQ.", price: "R$ 29,90", image: "fenomeno.webp" },
      { name: "Classicão", description: "Burger de 90 g, queijo cremoso e maionese especial da casa.", price: "R$ 20,90", image: "classicao.webp" },
      { name: "Ojuara", description: "Burger de 150 g, queijo coalho no melaço, bacon e banana-da-terra.", price: "R$ 34,90", image: "ojuara.webp" }
    ],
    combos: [
      { name: "Combo Vicentão", description: "Vicentão, batata e refrigerante lata.", price: "R$ 52,90", image: "vicentao-detalhe.webp", tag: "Autoral" },
      { name: "Combo Classicão", description: "Classicão, batata e refrigerante.", price: "R$ 34,90", image: "combo-classicao.webp", tag: "Oferta" },
      { name: "Combo Cheeseburger", description: "Cheeseburger, batata e Coca-Cola lata.", price: "R$ 38,90", image: "combo-cheeseburger.webp", tag: "Oferta" },
      { name: "Combo Fenômeno", description: "O Fenômeno, batata e Coca-Cola lata.", price: "R$ 42,90", image: "fenomeno.webp" }
    ],
    porcoes: [
      { name: "Batata Suprema", description: "Batata frita, maionese caseira e farofa crocante de bacon.", price: "R$ 22,90", image: "batata-suprema.webp", tag: "220 g" },
      { name: "Nuggets Supreme", description: "Oito unidades crocantes, acompanhadas de molho BBQ.", price: "R$ 16,90", image: "nuggets.webp", tag: "8 unidades" }
    ],
    bebidas: [
      { name: "Suco de Maracujá", description: "Suco de maracujá sem açúcar. Copo de 300 ml.", price: "R$ 6,00", image: "suco-maracuja.webp", tag: "300 ml" },
      { name: "Coca-Cola KS", description: "Refrigerante Coca-Cola, garrafa KS de 290 ml.", price: "R$ 5,00", image: "coca-ks.webp", tag: "290 ml" },
      { name: "Água com gás saborizada", description: "Nos sabores maçã, limão ou maracujá.", price: "R$ 8,00", image: "agua-mac.webp" },
      { name: "Pudim tradicional", description: "Pudim tradicional servido no copo americano. 150 g.", price: "R$ 14,00", image: "pudim.webp", tag: "150 g" }
    ]
  };

  const menuGrid = document.querySelector("#menu-grid");
  const menuPanel = document.querySelector(".menu-panel");
  const tabs = [...document.querySelectorAll(".menu-tabs [role='tab']")];

  function menuCard(item) {
    const article = document.createElement("article");
    article.className = "menu-card";

    const photoLink = document.createElement("a");
    photoLink.className = "menu-photo m-zoom";
    photoLink.href = MENU_URL;
    photoLink.target = "_blank";
    photoLink.rel = "noopener noreferrer";

    const image = document.createElement("img");
    image.src = `assets/img/${item.image}`;
    image.alt = item.name;
    image.width = 900;
    image.height = 750;
    image.loading = "lazy";
    image.dataset.source = "client";
    image.dataset.subject = item.name;
    photoLink.append(image);
    if (item.tag) {
      const tag = document.createElement("span");
      tag.className = "menu-tag";
      tag.textContent = item.tag;
      photoLink.append(tag);
    }

    const body = document.createElement("div");
    body.className = "menu-card__body";
    const copy = document.createElement("div");
    const title = document.createElement("h3");
    title.textContent = item.name;
    const description = document.createElement("p");
    description.textContent = item.description;
    copy.append(title, description);

    const foot = document.createElement("div");
    foot.className = "menu-card__foot";
    const price = document.createElement("strong");
    price.textContent = item.price;
    const order = document.createElement("a");
    order.href = MENU_URL;
    order.target = "_blank";
    order.rel = "noopener noreferrer";
    order.setAttribute("aria-label", `Pedir ${item.name}`);
    order.textContent = "Pedir ↗";
    foot.append(price, order);
    body.append(copy, foot);
    article.append(photoLink, body);
    return article;
  }

  function selectCategory(tab, focusPanel = false) {
    const category = tab.dataset.category;
    const items = menuData[category];
    if (!items || !menuGrid || !menuPanel) return;

    tabs.forEach(item => {
      const selected = item === tab;
      item.setAttribute("aria-selected", String(selected));
      item.tabIndex = selected ? 0 : -1;
    });
    menuPanel.id = `panel-${category}`;
    menuPanel.setAttribute("aria-labelledby", tab.id);
    menuPanel.setAttribute("aria-label", `${items.length} itens em ${tab.textContent.trim()}`);
    menuGrid.dataset.count = String(items.length);
    menuGrid.replaceChildren(...items.map(menuCard));
    if (!reducedMotion.matches) {
      menuGrid.classList.remove("is-changing");
      void menuGrid.offsetWidth;
      menuGrid.classList.add("is-changing");
    }
    if (focusPanel) menuPanel.focus({ preventScroll: true });
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => selectCategory(tab));
    tab.addEventListener("keydown", event => {
      let next = null;
      if (event.key === "ArrowRight") next = (index + 1) % tabs.length;
      if (event.key === "ArrowLeft") next = (index - 1 + tabs.length) % tabs.length;
      if (event.key === "Home") next = 0;
      if (event.key === "End") next = tabs.length - 1;
      if (next === null) return;
      event.preventDefault();
      tabs[next].focus();
      selectCategory(tabs[next]);
    });
  });

  /* ---------- Aberto agora: fuso de Capela, não o fuso do dispositivo ---------- */
  const status = document.querySelector("[data-open-status]");
  function updateOpenStatus() {
    if (!status) return;
    try {
      const parts = new Intl.DateTimeFormat("en-US", {
        timeZone: "America/Maceio",
        weekday: "short",
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23"
      }).formatToParts(new Date());
      const read = type => parts.find(part => part.type === type)?.value;
      const weekday = read("weekday");
      const minutes = Number(read("hour")) * 60 + Number(read("minute"));
      const late = weekday === "Fri" || weekday === "Sat";
      const close = late ? 23 * 60 : 22 * 60 + 30;
      const closeLabel = late ? "23h" : "22h30";
      const open = minutes >= 17 * 60 && minutes < close;
      const message = open
        ? `Aberto agora · até ${closeLabel}`
        : minutes < 17 * 60
          ? "Fechado agora · abre hoje às 17h"
          : "Fechado agora · abre amanhã às 17h";
      status.classList.toggle("is-closed", !open);
      status.querySelector("strong").textContent = message;
    } catch {
      status.querySelector("strong").textContent = "Aberto todos os dias a partir das 17h";
    }
  }
  updateOpenStatus();
  window.setInterval(updateOpenStatus, 60_000);
  document.querySelector("#year").textContent = String(new Date().getFullYear());
})();
