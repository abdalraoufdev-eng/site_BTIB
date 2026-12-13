/*
  الواجهة لا تقرأ Microsoft Forms مباشرة.
  ضع هنا endpoint من خادمك أو Azure Function يعيد JSON بهذا الشكل:
  { "registrations": 12, "lights": [true, false, ...], "updatedAt": "2026-12-09T12:00:00Z" }
*/
const CONFIG = {
  stateUrl: "https://script.google.com/macros/s/AKfycbybX3cDJjglug3nqMvJKWZfxuvq9Svc28Ir0mpIkFBdp_RHUG9k_JWWBfqVGEEfeTzEsA/exec",
  pollMs: 5000,
  demoMode: false,
  qrImageUrl: "assets/form-qr.png"
};

const grid = document.getElementById("lightGrid");
const statusEl = document.getElementById("connectionStatus");
const qrImage = document.getElementById("qrImage");
const qrPlaceholder = document.getElementById("qrPlaceholder");
const LIGHT_COUNT = 64;

for (let i = 0; i < LIGHT_COUNT; i += 1) {
  const light = document.createElement("span");
  light.className = "light";
  light.dataset.index = String(i);
  light.setAttribute("aria-label", `مصباح ${i + 1}`);
  grid.appendChild(light);
}

if (CONFIG.qrImageUrl) {
  qrImage.addEventListener("load", () => {
    qrImage.hidden = false;
    qrPlaceholder.hidden = true;
  });
  qrImage.addEventListener("error", () => {
    qrImage.hidden = true;
    qrPlaceholder.hidden = false;
    console.error("QR image failed to load:", CONFIG.qrImageUrl);
  });
  qrImage.src = CONFIG.qrImageUrl;
}

function renderLights(values) {
  const lights = Array.isArray(values) ? values : [];
  document.querySelectorAll(".light").forEach((el, index) => {
    el.classList.toggle("on", Boolean(lights[index]));
  });
}

// ينشئ ترتيباً عشوائياً ثابتاً لكل دورة حتى لا يتغير المصباح
// عند كل تحديث تلقائي للبيانات كل 5 ثوانٍ.
function randomOrder(cycle) {
  const order = Array.from({ length: LIGHT_COUNT }, (_, index) => index);
  let seed = (0x9e3779b9 ^ (cycle * 0x45d9f3b)) >>> 0;

  for (let i = order.length - 1; i > 0; i -= 1) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const j = seed % (i + 1);
    [order[i], order[j]] = [order[j], order[i]];
  }

  return order;
}

function lightsFromRegistrations(registrations) {
  const count = Math.max(0, Math.floor(Number(registrations) || 0));
  const values = Array(LIGHT_COUNT).fill(false);

  // قبل أول تسجيل تكون كل المصابيح مطفأة.
  if (count === 0) return values;

  // المصباح رقم 64 يضيء عند التسجيل رقم 64، ثم تبدأ دورة جديدة
  // من مصباح عشوائي واحد عند التسجيل رقم 65.
  const completedCycles = Math.floor((count - 1) / LIGHT_COUNT);
  const activeCount = ((count - 1) % LIGHT_COUNT) + 1;
  const order = randomOrder(completedCycles);

  for (let i = 0; i < activeCount; i += 1) {
    values[order[i]] = true;
  }

  return values;
}

function demoState() {
  const values = Array(LIGHT_COUNT).fill(false);
  const activeCount = Math.floor(Math.random() * 12) + 4;
  for (let i = 0; i < activeCount; i += 1) {
    values[Math.floor(Math.random() * LIGHT_COUNT)] = true;
  }
  return values;
}

async function refreshState() {
  if (CONFIG.demoMode) {
    renderLights(demoState());
    statusEl.textContent = "وضع العرض التجريبي";
    return;
  }

  try {
    const response = await fetch(CONFIG.stateUrl, {
      method: "GET",
      headers: { Accept: "application/json" },
      cache: "no-store"
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const payload = await response.json();
    if (Number.isFinite(Number(payload.registrations))) {
      renderLights(lightsFromRegistrations(payload.registrations));
    } else {
      renderLights(payload.lights);
    }
    statusEl.textContent = payload.updatedAt
      ? `آخر تحديث: ${new Date(payload.updatedAt).toLocaleTimeString("ar-LY")}`
      : "متصل";
  } catch (error) {
    statusEl.textContent = "تعذر الاتصال بمصدر البيانات";
    console.error("Light state error:", error);
  }
}

refreshState();
setInterval(refreshState, CONFIG.pollMs);
document.querySelectorAll(".light").length

const fullscreenButton = document.getElementById("fullscreenButton");

async function toggleFullscreen() {
  try {
    if (!document.fullscreenElement) {
      await document.documentElement.requestFullscreen();
    } else {
      await document.exitFullscreen();
    }
  } catch (error) {
    console.error("Fullscreen error:", error);
  }
}

function updateFullscreenButton() {
  const isFullscreen = Boolean(document.fullscreenElement);
  fullscreenButton.textContent = isFullscreen
    ? "الخروج من ملء الشاشة"
    : "ملء الشاشة";
  fullscreenButton.setAttribute(
    "aria-label",
    isFullscreen ? "الخروج من ملء الشاشة" : "تشغيل ملء الشاشة"
  );
}

fullscreenButton.addEventListener("click", toggleFullscreen);
document.addEventListener("fullscreenchange", updateFullscreenButton);
updateFullscreenButton();
