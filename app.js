const OWNER_WHATSAPP = "917387578302";
const MAX_PORTFOLIO = 10;
const STORAGE_KEY = "epic_film_portfolio_v1";
const SESSION_KEY = "epic_film_admin_preview_v1";

function svgPlaceholder(label) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600">
    <rect width="800" height="600" fill="#181818"/>
    <rect x="28" y="28" width="744" height="544" fill="none" stroke="#343434"/>
    <text x="50%" y="49%" text-anchor="middle" fill="#EAEAEA" font-family="Georgia, serif" font-size="40" letter-spacing="6">${label.toUpperCase()}</text>
    <text x="50%" y="57%" text-anchor="middle" fill="#8A8A8A" font-family="sans-serif" font-size="14" letter-spacing="5">EPIC FILM PHOTOGRAPHY</text>
  </svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

const SERVICES = [
  { name: "Engagement", desc: "Ring exchanges, portraits, and family warmth." },
  { name: "Wedding", desc: "Full ceremony coverage from prep to vidaai." },
  { name: "Reception", desc: "Evening entrances, toasts, and dance-floor energy." },
  { name: "Pre-Wedding", desc: "Unrushed location sessions built around your pace." },
  { name: "Maternity", desc: "Quiet, minimal portraits in natural light." },
  { name: "Other", desc: "Anniversaries, milestones, and custom commissions." }
];

const DEFAULT_PORTFOLIO = [
  { id: "p1", title: "First Look", category: "Wedding", src: svgPlaceholder("Wedding") },
  { id: "p2", title: "Ring Detail", category: "Engagement", src: svgPlaceholder("Engagement") },
  { id: "p3", title: "Evening Walk", category: "Pre-Wedding", src: svgPlaceholder("Pre-Wedding") }
];

function loadPortfolio() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [...DEFAULT_PORTFOLIO];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(0, MAX_PORTFOLIO) : [...DEFAULT_PORTFOLIO];
  } catch {
    return [...DEFAULT_PORTFOLIO];
  }
}

let portfolio = loadPortfolio();
let lightboxIndex = 0;

function savePortfolio() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(portfolio.slice(0, MAX_PORTFOLIO)));
}

function renderServices() {
  const grid = document.getElementById("servicesGrid");
  grid.innerHTML = "";
  SERVICES.forEach((svc) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "service-card";
    btn.innerHTML = `
      <div class="service-thumb">
        <img src="${svgPlaceholder(svc.name)}" alt="${svc.name}" />
      </div>
      <div class="service-body">
        <h3>${svc.name}</h3>
        <p>${svc.desc}</p>
      </div>
    `;
    btn.addEventListener("click", () => {
      document.getElementById("eventType").value = svc.name;
      document.getElementById("contact").scrollIntoView({ behavior: "smooth" });
    });
    grid.appendChild(btn);
  });
}

function renderPortfolio() {
  const grid = document.getElementById("portfolioGrid");
  document.getElementById("portfolioSubtitle").textContent =
    `${portfolio.length} / ${MAX_PORTFOLIO} images published.`;

  if (!portfolio.length) {
    grid.innerHTML = `<div class="empty-state" style="grid-column: 1 / -1;">No portfolio frames yet. Add up to 10 in Admin.</div>`;
    return;
  }

  grid.innerHTML = "";
  portfolio.forEach((item, idx) => {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "portfolio-item";
    card.innerHTML = `
      <img src="${item.src}" alt="${item.title || item.category}" />
      <div class="portfolio-meta">
        <strong>${item.title || "Untitled Frame"}</strong>
        <span>${item.category}</span>
      </div>
    `;
    card.addEventListener("click", () => openLightbox(idx));
    grid.appendChild(card);
  });
}

function openLightbox(idx) {
  if (!portfolio.length) return;
  lightboxIndex = (idx + portfolio.length) % portfolio.length;
  const item = portfolio[lightboxIndex];
  document.getElementById("lightboxImg").src = item.src;
  document.getElementById("lightboxImg").alt = item.title || item.category;
  document.getElementById("lightboxTitle").textContent = item.title || "Untitled Frame";
  document.getElementById("lightboxTag").textContent = item.category;
  document.getElementById("lightboxModal").classList.add("open");
}

function closeLightbox() {
  document.getElementById("lightboxModal").classList.remove("open");
}

document.getElementById("lbPrev").addEventListener("click", () => openLightbox(lightboxIndex - 1));
document.getElementById("lbNext").addEventListener("click", () => openLightbox(lightboxIndex + 1));
document.getElementById("lbClose").addEventListener("click", closeLightbox);
document.getElementById("lightboxModal").addEventListener("click", (e) => {
  if (e.target.id === "lightboxModal") closeLightbox();
});

document.addEventListener("keydown", (e) => {
  const open = document.getElementById("lightboxModal").classList.contains("open");
  if (!open) return;
  if (e.key === "Escape") closeLightbox();
  if (e.key === "ArrowLeft") openLightbox(lightboxIndex - 1);
  if (e.key === "ArrowRight") openLightbox(lightboxIndex + 1);
});

const menuToggle = document.getElementById("menuToggle");
const mobileDrawer = document.getElementById("mobileDrawer");
menuToggle.addEventListener("click", () => {
  const open = mobileDrawer.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(open));
});
mobileDrawer.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    mobileDrawer.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
  });
});

document.getElementById("enquiryForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const status = document.getElementById("formStatus");
  const fullName = document.getElementById("fullName").value.trim();
  const mobile = document.getElementById("mobile").value.trim();
  const eventDate = document.getElementById("eventDate").value;
  const email = document.getElementById("email").value.trim();
  const eventType = document.getElementById("eventType").value;
  const eventCity = document.getElementById("eventCity").value.trim();
  const eventAddress = document.getElementById("eventAddress").value.trim();
  const digits = mobile.replace(/\D/g, "");

  if (!fullName || digits.length < 10 || !eventDate || !email.includes("@") || !eventCity || !eventAddress) {
    status.textContent = "Please fill in all required fields and a valid 10-digit mobile number.";
    status.classList.add("show");
    return;
  }

  const reqs = Array.from(document.querySelectorAll('input[name="req"]:checked')).map((el) => el.value);
  const message = [
    "New Enquiry — EPIC FILM PHOTOGRAPHY",
    `Full Name: ${fullName}`,
    `Mobile: ${mobile}`,
    `Event Date: ${eventDate}`,
    `Email: ${email}`,
    `Event Type: ${eventType}`,
    `Event Location/City: ${eventCity}`,
    `Event Address: ${eventAddress}`,
    `Photography Requirements: ${reqs.length ? reqs.join(", ") : "Not specified"}`
  ].join("\n");

  const waUrl = `https://wa.me/${OWNER_WHATSAPP}?text=${encodeURIComponent(message)}`;
  document.getElementById("waPreview").textContent = message;
  document.getElementById("directWaLink").href = waUrl;
  document.getElementById("fallbackBox").classList.add("show");

  const popup = window.open(waUrl, "_blank", "noopener,noreferrer");
  status.textContent = popup
    ? "WhatsApp opened with your enquiry details."
    : "Pop-up blocked. Use Open WhatsApp or Copy Message below.";
  status.classList.add("show");
});

document.getElementById("copyWaBtn").addEventListener("click", async () => {
  const text = document.getElementById("waPreview").textContent;
  try {
    await navigator.clipboard.writeText(text);
    document.getElementById("formStatus").textContent = "Enquiry copied to clipboard.";
  } catch {
    document.getElementById("formStatus").textContent = "Select and copy the message box above.";
  }
});

function compressImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => {
      const img = new Image();
      img.onerror = reject;
      img.onload = () => {
        const maxW = 1400;
        const scale = Math.min(1, maxW / img.width);
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.82));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

function renderAdmin() {
  const signedIn = Boolean(sessionStorage.getItem(SESSION_KEY));
  document.getElementById("adminSignedOut").style.display = signedIn ? "none" : "block";
  document.getElementById("adminSignedIn").style.display = signedIn ? "block" : "none";
  if (!signedIn) return;

  document.getElementById("imageCounter").textContent = `${portfolio.length} / ${MAX_PORTFOLIO} images`;
  const atCap = portfolio.length >= MAX_PORTFOLIO;
  document.getElementById("photoFile").disabled = atCap;
  document.getElementById("uploadBtn").disabled = atCap;

  const list = document.getElementById("adminList");
  list.innerHTML = "";
  portfolio.forEach((item, idx) => {
    const row = document.createElement("div");
    row.className = "admin-row";
    row.innerHTML = `
      <img src="${item.src}" alt="${item.title || item.category}" />
      <div>
        <div><strong>${item.title || "Untitled Frame"}</strong></div>
        <div style="font-size: 0.78rem; color: var(--muted);">${item.category}</div>
      </div>
      <div class="admin-row-actions">
        <button type="button" class="mini-btn" data-act="up" ${idx === 0 ? "disabled" : ""}>Up</button>
        <button type="button" class="mini-btn" data-act="down" ${idx === portfolio.length - 1 ? "disabled" : ""}>Down</button>
        <button type="button" class="mini-btn" data-act="del">Delete</button>
      </div>
    `;
    row.querySelector('[data-act="up"]').addEventListener("click", () => {
      [portfolio[idx - 1], portfolio[idx]] = [portfolio[idx], portfolio[idx - 1]];
      savePortfolio();
      renderPortfolio();
      renderAdmin();
    });
    row.querySelector('[data-act="down"]').addEventListener("click", () => {
      [portfolio[idx + 1], portfolio[idx]] = [portfolio[idx], portfolio[idx + 1]];
      savePortfolio();
      renderPortfolio();
      renderAdmin();
    });
    row.querySelector('[data-act="del"]').addEventListener("click", () => {
      portfolio.splice(idx, 1);
      savePortfolio();
      renderPortfolio();
      renderAdmin();
    });
    list.appendChild(row);
  });
}

document.getElementById("openAdminBtn").addEventListener("click", () => {
  renderAdmin();
  document.getElementById("adminModal").classList.add("open");
});

document.getElementById("closeAdminBtn").addEventListener("click", () => {
  document.getElementById("adminModal").classList.remove("open");
});

document.getElementById("adminLoginForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const email = document.getElementById("adminEmail").value.trim();
  if (!email) return;
  sessionStorage.setItem(SESSION_KEY, email);
  renderAdmin();
});

document.getElementById("adminLogoutBtn").addEventListener("click", () => {
  sessionStorage.removeItem(SESSION_KEY);
  renderAdmin();
});

document.getElementById("uploadForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  if (portfolio.length >= MAX_PORTFOLIO) return;
  const fileInput = document.getElementById("photoFile");
  const file = fileInput.files && fileInput.files[0];
  if (!file) return;

  const compressed = await compressImage(file);
  portfolio.push({
    id: `p_${Date.now()}`,
    title: document.getElementById("photoTitle").value.trim(),
    category: document.getElementById("photoCategory").value,
    src: compressed
  });
  savePortfolio();
  fileInput.value = "";
  document.getElementById("photoTitle").value = "";
  renderPortfolio();
  renderAdmin();
});

renderServices();
renderPortfolio();
