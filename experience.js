const state = {
  file: null,
  fileSignature: "",
  currentCaseId: "",
  previewUrl: null,
  frameDataUrls: [],
  localAnalysis: null,
  aiRequestId: 0
};

const DB_NAME = "aetherrift-media-db";
const DB_VERSION = 1;
const STORE_NAME = "uploads";
const TRIAL_KEY = "aetherrift-membership";
const TRIAL_DAYS = 7;

const skyCategories = [
  "aircraft",
  "drone",
  "bird",
  "balloon",
  "satellite",
  "meteor",
  "rocket/space debris",
  "planet/star",
  "sun halo",
  "sundog/parhelion",
  "solar corona",
  "cloud iridescence",
  "crepuscular rays",
  "light pillar",
  "lenticular/cloud form",
  "reflection/window artifact",
  "lens flare",
  "camera artifact",
  "unknown sky phenomenon"
];

const els = {
  file: document.querySelector("#skyFile"),
  camera: document.querySelector("#skyCamera"),
  fileName: document.querySelector("#fileName"),
  preview: document.querySelector("#mediaPreview"),
  status: document.querySelector("#statusText"),
  frameCount: document.querySelector("#frameCount"),
  mode: document.querySelector("#analysisMode"),
  directAnswer: document.querySelector("#directAnswer"),
  confidenceLine: document.querySelector("#confidenceLine"),
  scienceSummary: document.querySelector("#scienceSummary"),
  otherInterpretation: document.querySelector("#otherInterpretation"),
  candidates: document.querySelector("#candidateList"),
  frameFindings: document.querySelector("#frameFindings"),
  evidence: document.querySelector("#evidenceList"),
  nextSteps: document.querySelector("#nextSteps"),
  researchQuery: document.querySelector("#researchQuery"),
  researchLinks: document.querySelector("#researchLinks"),
  archiveList: document.querySelector("#archiveList"),
  portfolioList: document.querySelector("#portfolioList"),
  contestFit: document.querySelector("#contestFit"),
  contestResources: document.querySelector("#contestResources"),
  trialStatus: document.querySelector("#trialStatus"),
  startTrial: document.querySelector("#startTrial"),
  upgradePlan: document.querySelector("#upgradePlan"),
  location: document.querySelector("#captureLocation"),
  time: document.querySelector("#captureTime"),
  direction: document.querySelector("#captureDirection"),
  notes: document.querySelector("#captureNotes"),
  rerun: document.querySelector("#rerunAnalysis"),
  clear: document.querySelector("#clearCase"),
  clearArchive: document.querySelector("#clearArchive")
};

function initAetherField() {
  const canvas = document.querySelector("#aetherField");
  if (!canvas) return;

  const ctx = canvas.getContext("2d", { alpha: false });
  const prefersReducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  const riftImage = new Image();
  const pointer = { x: 0.58, y: 0.36, tx: 0.58, ty: 0.36 };
  const stars = [];
  const sparks = [];
  const meteors = [];
  const fractures = [];
  const ribbons = [];
  let width = 0;
  let height = 0;
  let dpr = 1;
  let frame = 0;
  let imageReady = false;

  riftImage.onload = () => {
    imageReady = true;
    if (prefersReducedMotion) renderReduced();
  };
  riftImage.src = "./assets/aetherrift-rift-sky.png";

  function resetField() {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    stars.length = 0;
    sparks.length = 0;
    meteors.length = 0;
    fractures.length = 0;
    ribbons.length = 0;

    const starCount = Math.max(90, Math.floor((width * height) / 11000));
    for (let index = 0; index < starCount; index += 1) {
      stars.push({
        x: Math.random() * width,
        y: Math.random() * height,
        z: 0.35 + Math.random() * 1.4,
        radius: 0.4 + Math.random() * 1.7,
        phase: Math.random() * Math.PI * 2,
        tint: Math.random() > 0.74 ? "gold" : Math.random() > 0.58 ? "mint" : "cyan"
      });
    }

    const sparkCount = Math.max(26, Math.floor(width / 34));
    for (let index = 0; index < sparkCount; index += 1) {
      sparks.push({
        angle: Math.random() * Math.PI * 2,
        orbit: 0.22 + Math.random() * 0.5,
        speed: 0.00055 + Math.random() * 0.0015,
        size: 1.2 + Math.random() * 3.8,
        phase: Math.random() * Math.PI * 2
      });
    }

    const meteorCount = Math.max(7, Math.floor(width / 170));
    for (let index = 0; index < meteorCount; index += 1) {
      meteors.push({
        x: Math.random() * width * 1.15 - width * 0.18,
        y: Math.random() * height * 0.48 + height * 0.02,
        length: 90 + Math.random() * 220,
        speed: 0.000045 + Math.random() * 0.000095,
        phase: Math.random()
      });
    }

    const fractureCount = Math.max(8, Math.floor(width / 150));
    for (let index = 0; index < fractureCount; index += 1) {
      fractures.push({
        x: width * (0.56 + Math.random() * 0.33),
        y: height * (0.05 + Math.random() * 0.62),
        length: Math.min(width, height) * (0.12 + Math.random() * 0.32),
        angle: -1.1 + Math.random() * 1.8,
        phase: Math.random() * Math.PI * 2,
        jag: Array.from({ length: 7 }, () => (Math.random() - 0.5) * 44)
      });
    }

    const ribbonCount = width < 720 ? 4 : 7;
    for (let index = 0; index < ribbonCount; index += 1) {
      ribbons.push({
        y: height * (0.26 + Math.random() * 0.42),
        amplitude: 26 + Math.random() * 72,
        thickness: 12 + Math.random() * 30,
        phase: Math.random() * Math.PI * 2,
        hue: index % 3
      });
    }
  }

  function colorFor(tint, alpha) {
    if (tint === "gold") return `rgba(255, 211, 122, ${alpha})`;
    if (tint === "mint") return `rgba(158, 243, 200, ${alpha})`;
    return `rgba(112, 215, 255, ${alpha})`;
  }

  function drawCoverImage(image, panX, panY) {
    const imageRatio = image.naturalWidth / image.naturalHeight;
    const canvasRatio = width / height;
    let drawWidth = width;
    let drawHeight = height;

    if (imageRatio > canvasRatio) {
      drawHeight = height;
      drawWidth = height * imageRatio;
    } else {
      drawWidth = width;
      drawHeight = width / imageRatio;
    }

    const extraX = Math.max(0, drawWidth - width);
    const extraY = Math.max(0, drawHeight - height);
    const x = -extraX * 0.58 + panX;
    const y = -extraY * 0.48 + panY;
    ctx.drawImage(image, x, y, drawWidth, drawHeight);
  }

  function drawBackground(time) {
    const sunX = width * (0.73 + (pointer.x - 0.5) * 0.05);
    const sunY = height * (0.19 + (pointer.y - 0.5) * 0.06);
    ctx.fillStyle = "#02050d";
    ctx.fillRect(0, 0, width, height);

    if (imageReady) {
      const panX = (pointer.x - 0.5) * -34;
      const panY = (pointer.y - 0.5) * -22 + Math.sin(time * 0.00018) * 8;
      drawCoverImage(riftImage, panX, panY);
    } else {
      const sky = ctx.createLinearGradient(0, 0, width, height);
      sky.addColorStop(0, "#050b17");
      sky.addColorStop(0.42, "#071526");
      sky.addColorStop(1, "#020409");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, width, height);
    }

    const cinematicShade = ctx.createLinearGradient(0, 0, width, 0);
    cinematicShade.addColorStop(0, "rgba(1, 5, 14, 0.76)");
    cinematicShade.addColorStop(0.34, "rgba(1, 5, 14, 0.42)");
    cinematicShade.addColorStop(0.7, "rgba(1, 5, 14, 0.05)");
    cinematicShade.addColorStop(1, "rgba(1, 5, 14, 0.22)");
    ctx.fillStyle = cinematicShade;
    ctx.fillRect(0, 0, width, height);

    const horizonShade = ctx.createLinearGradient(0, height * 0.5, 0, height);
    horizonShade.addColorStop(0, "rgba(1, 5, 14, 0)");
    horizonShade.addColorStop(1, "rgba(1, 5, 14, 0.62)");
    ctx.fillStyle = horizonShade;
    ctx.fillRect(0, 0, width, height);

    const glow = ctx.createRadialGradient(sunX, sunY, 12, sunX, sunY, Math.max(width, height) * 0.7);
    glow.addColorStop(0, "rgba(255, 225, 150, 0.5)");
    glow.addColorStop(0.08, "rgba(255, 211, 122, 0.22)");
    glow.addColorStop(0.18, "rgba(112, 215, 255, 0.12)");
    glow.addColorStop(0.45, "rgba(112, 215, 255, 0.04)");
    glow.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);

    const dawn = ctx.createLinearGradient(0, height * 0.68, width, height);
    dawn.addColorStop(0, "rgba(112, 215, 255, 0)");
    dawn.addColorStop(0.55, "rgba(255, 211, 122, 0.08)");
    dawn.addColorStop(1, "rgba(158, 243, 200, 0.03)");
    ctx.fillStyle = dawn;
    ctx.fillRect(0, height * 0.5, width, height * 0.5);

    drawHalo(sunX, sunY, time);
  }

  function drawAuroraRibbons(time) {
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    ribbons.forEach((ribbon, index) => {
      const startY = ribbon.y + (pointer.y - 0.5) * (30 + index * 7);
      const gradient = ctx.createLinearGradient(0, startY - 80, width, startY + 80);
      gradient.addColorStop(0, "rgba(112, 215, 255, 0)");
      gradient.addColorStop(0.32, ribbon.hue === 0 ? "rgba(112, 215, 255, 0.13)" : "rgba(158, 243, 200, 0.1)");
      gradient.addColorStop(0.58, ribbon.hue === 2 ? "rgba(255, 211, 122, 0.12)" : "rgba(138, 96, 255, 0.1)");
      gradient.addColorStop(1, "rgba(112, 215, 255, 0)");

      ctx.beginPath();
      ctx.moveTo(-80, startY);
      for (let x = -80; x <= width + 80; x += 80) {
        const wave = Math.sin(x * 0.006 + time * 0.00055 + ribbon.phase) * ribbon.amplitude;
        const cross = Math.cos(x * 0.003 + time * 0.00028 + index) * ribbon.amplitude * 0.38;
        ctx.lineTo(x, startY + wave + cross);
      }
      ctx.lineWidth = ribbon.thickness;
      ctx.strokeStyle = gradient;
      ctx.shadowColor = ribbon.hue === 2 ? "rgba(255, 211, 122, 0.35)" : "rgba(112, 215, 255, 0.38)";
      ctx.shadowBlur = 24;
      ctx.stroke();
    });
    ctx.restore();
  }

  function drawHalo(sunX, sunY, time) {
    const radius = Math.min(width, height) * 0.32;
    ctx.save();
    ctx.translate(sunX, sunY);
    ctx.rotate(time * 0.000035 + (pointer.x - 0.5) * 0.25);
    for (let ring = 0; ring < 4; ring += 1) {
      const r = radius + ring * 34;
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 1.34, r * 0.48, -0.15, Math.PI * 0.06, Math.PI * (1.23 + ring * 0.04));
      ctx.strokeStyle = ring % 2
        ? "rgba(158, 243, 200, 0.16)"
        : "rgba(112, 215, 255, 0.2)";
      ctx.lineWidth = ring === 0 ? 1.8 : 1;
      ctx.stroke();
    }

    ctx.setLineDash([10, 18]);
    ctx.lineDashOffset = -time * 0.018;
    ctx.beginPath();
    ctx.ellipse(0, 0, radius * 1.9, radius * 0.68, 0.22, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(255, 211, 122, 0.18)";
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();
    ctx.setLineDash([]);
  }

  function drawStars(time) {
    for (const star of stars) {
      const parallaxX = (pointer.x - 0.5) * star.z * 38;
      const parallaxY = (pointer.y - 0.5) * star.z * 25;
      const twinkle = 0.38 + Math.sin(time * 0.0015 + star.phase) * 0.34;
      ctx.beginPath();
      ctx.arc(star.x + parallaxX, star.y + parallaxY, star.radius, 0, Math.PI * 2);
      ctx.fillStyle = colorFor(star.tint, Math.max(0.08, twinkle));
      ctx.fill();
    }
  }

  function drawGrid(time) {
    const gap = width < 700 ? 58 : 72;
    const drift = (time * 0.008) % gap;
    ctx.save();
    ctx.globalAlpha = 0.26;
    ctx.strokeStyle = "rgba(112, 215, 255, 0.13)";
    ctx.lineWidth = 1;

    for (let x = -gap + drift; x < width + gap; x += gap) {
      ctx.beginPath();
      ctx.moveTo(x + (pointer.x - 0.5) * 18, height * 0.08);
      ctx.lineTo(x - width * 0.16, height);
      ctx.stroke();
    }

    for (let y = height * 0.18; y < height; y += gap) {
      ctx.beginPath();
      ctx.moveTo(0, y + (pointer.y - 0.5) * 15);
      ctx.lineTo(width, y - height * 0.05);
      ctx.stroke();
    }

    ctx.restore();
  }

  function drawFractures(time) {
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    fractures.forEach((fracture, index) => {
      const pulse = Math.max(0, Math.sin(time * 0.0012 + fracture.phase));
      const alpha = 0.08 + pulse * 0.26;
      const segments = fracture.jag.length - 1;
      ctx.beginPath();
      for (let step = 0; step <= segments; step += 1) {
        const progress = step / segments;
        const distance = fracture.length * progress;
        const bend = fracture.jag[step] * (0.55 + pulse * 0.7);
        const x = fracture.x + Math.cos(fracture.angle) * distance + Math.cos(fracture.angle + Math.PI / 2) * bend;
        const y = fracture.y + Math.sin(fracture.angle) * distance + Math.sin(fracture.angle + Math.PI / 2) * bend;
        if (step === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = index % 3 === 0
        ? `rgba(255, 211, 122, ${alpha})`
        : `rgba(112, 215, 255, ${alpha})`;
      ctx.lineWidth = 1 + pulse * 1.4;
      ctx.shadowColor = index % 3 === 0 ? "rgba(255, 211, 122, 0.8)" : "rgba(112, 215, 255, 0.8)";
      ctx.shadowBlur = 14 + pulse * 28;
      ctx.stroke();
    });
    ctx.restore();
  }

  function drawMeteors(time) {
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    for (const meteor of meteors) {
      const travel = (meteor.phase + time * meteor.speed) % 1;
      const x = meteor.x + travel * width * 1.32;
      const y = meteor.y + travel * height * 0.26;
      const tailX = x - meteor.length;
      const tailY = y + meteor.length * 0.26;
      const fade = Math.sin(travel * Math.PI);
      const streak = ctx.createLinearGradient(tailX, tailY, x, y);
      streak.addColorStop(0, "rgba(112, 215, 255, 0)");
      streak.addColorStop(0.58, `rgba(112, 215, 255, ${0.12 * fade})`);
      streak.addColorStop(1, `rgba(255, 238, 186, ${0.82 * fade})`);
      ctx.strokeStyle = streak;
      ctx.lineWidth = 1.4 + fade * 1.3;
      ctx.beginPath();
      ctx.moveTo(tailX, tailY);
      ctx.lineTo(x, y);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, y, 1.5 + fade * 2.5, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 238, 186, ${0.58 * fade})`;
      ctx.fill();
    }
    ctx.restore();
  }

  function drawSparks(time) {
    const cx = width * (0.72 + (pointer.x - 0.5) * 0.08);
    const cy = height * (0.42 + (pointer.y - 0.5) * 0.05);
    const base = Math.min(width, height);

    for (const spark of sparks) {
      const angle = spark.angle + time * spark.speed;
      const rx = base * spark.orbit * 1.38;
      const ry = base * spark.orbit * 0.42;
      const x = cx + Math.cos(angle) * rx;
      const y = cy + Math.sin(angle) * ry;
      const alpha = 0.18 + Math.sin(time * 0.002 + spark.phase) * 0.16;
      ctx.beginPath();
      ctx.arc(x, y, spark.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(158, 243, 200, ${Math.max(0.06, alpha)})`;
      ctx.fill();
    }
  }

  function drawScanBeam(time) {
    const startX = width * (0.08 + pointer.x * 0.06);
    const endX = width * (0.78 + pointer.x * 0.08);
    const y = height * (0.58 + Math.sin(time * 0.00055) * 0.18);
    const beam = ctx.createLinearGradient(startX, y, endX, y - height * 0.28);
    beam.addColorStop(0, "rgba(112, 215, 255, 0)");
    beam.addColorStop(0.45, "rgba(112, 215, 255, 0.13)");
    beam.addColorStop(1, "rgba(255, 211, 122, 0)");
    ctx.strokeStyle = beam;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(startX, y);
    ctx.quadraticCurveTo(width * 0.52, y - height * 0.22, endX, y - height * 0.28);
    ctx.stroke();
  }

  function drawRiftLens(time) {
    const cx = width * (0.62 + (pointer.x - 0.5) * 0.22);
    const cy = height * (0.42 + (pointer.y - 0.5) * 0.18);
    const radius = Math.min(width, height) * (width < 720 ? 0.22 : 0.16);
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    ctx.translate(cx, cy);
    ctx.rotate(time * 0.00016);
    for (let ring = 0; ring < 3; ring += 1) {
      ctx.beginPath();
      ctx.ellipse(0, 0, radius * (1 + ring * 0.42), radius * (0.42 + ring * 0.2), ring * 0.42, 0, Math.PI * 2);
      ctx.strokeStyle = ring === 0 ? "rgba(255, 211, 122, 0.28)" : "rgba(112, 215, 255, 0.16)";
      ctx.lineWidth = 1.1;
      ctx.stroke();
    }
    ctx.setLineDash([2, 10]);
    ctx.lineDashOffset = -time * 0.018;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 1.86, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(158, 243, 200, 0.2)";
    ctx.stroke();
    ctx.restore();
    ctx.setLineDash([]);
  }

  function render(time = 0) {
    pointer.x += (pointer.tx - pointer.x) * 0.055;
    pointer.y += (pointer.ty - pointer.y) * 0.055;

    drawBackground(time);
    drawAuroraRibbons(time);
    drawStars(time);
    drawGrid(time);
    drawFractures(time);
    drawMeteors(time);
    drawSparks(time);
    drawScanBeam(time);
    drawRiftLens(time);

    frame = window.requestAnimationFrame(render);
  }

  function renderReduced() {
    drawBackground(0);
    drawAuroraRibbons(0);
    drawStars(0);
    drawGrid(0);
    drawFractures(0);
    drawSparks(0);
    drawRiftLens(0);
  }

  window.addEventListener("resize", () => {
    window.cancelAnimationFrame(frame);
    resetField();
    if (prefersReducedMotion) renderReduced();
    else render();
  }, { passive: true });

  window.addEventListener("pointermove", (event) => {
    pointer.tx = event.clientX / Math.max(1, width);
    pointer.ty = event.clientY / Math.max(1, height);
    document.documentElement.style.setProperty("--rift-x", String((pointer.tx - 0.5).toFixed(3)));
    document.documentElement.style.setProperty("--rift-y", String((pointer.ty - 0.5).toFixed(3)));
  }, { passive: true });

  window.addEventListener("touchmove", (event) => {
    const touch = event.touches?.[0];
    if (!touch) return;
    pointer.tx = touch.clientX / Math.max(1, width);
    pointer.ty = touch.clientY / Math.max(1, height);
    document.documentElement.style.setProperty("--rift-x", String((pointer.tx - 0.5).toFixed(3)));
    document.documentElement.style.setProperty("--rift-y", String((pointer.ty - 0.5).toFixed(3)));
  }, { passive: true });

  window.addEventListener("scroll", () => {
    pointer.ty = Math.min(0.86, 0.34 + window.scrollY / Math.max(900, document.body.scrollHeight));
    document.documentElement.style.setProperty("--rift-y", String((pointer.ty - 0.5).toFixed(3)));
  }, { passive: true });

  resetField();
  if (prefersReducedMotion) renderReduced();
  else render();
}

function escapeHtml(value = "") {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function fileSignature(file) {
  if (!file) return "";
  return [file.name, file.size, file.type, file.lastModified || 0].join(":");
}

function formatBytes(bytes = 0) {
  if (!bytes) return "0 KB";
  const units = ["B", "KB", "MB", "GB"];
  const index = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)));
  return `${(bytes / (1024 ** index)).toFixed(index ? 1 : 0)} ${units[index]}`;
}

function openMediaDb() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: "id" });
        store.createIndex("createdAt", "createdAt");
        store.createIndex("portfolioScore", "portfolioScore");
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function withStore(mode, callback) {
  const db = await openMediaDb();
  return await new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, mode);
    const store = transaction.objectStore(STORE_NAME);
    const result = callback(store);
    transaction.oncomplete = () => {
      db.close();
      resolve(result?.result ?? result);
    };
    transaction.onerror = () => {
      db.close();
      reject(transaction.error);
    };
  });
}

function getAllRecords() {
  return withStore("readonly", (store) => store.getAll());
}

function putRecord(record) {
  return withStore("readwrite", (store) => store.put(record));
}

async function patchRecord(id, patch) {
  if (!id) return;
  const existing = await withStore("readonly", (store) => store.get(id));
  if (!existing) return;
  await putRecord({ ...existing, ...patch, updatedAt: new Date().toISOString() });
}

function clearRecords() {
  return withStore("readwrite", (store) => store.clear());
}

function makeId() {
  if (window.crypto?.randomUUID) return window.crypto.randomUUID();
  return `case-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function setStatus(text) {
  els.status.textContent = text;
}

function renderList(target, items, empty = "No result yet.") {
  target.innerHTML = (items?.length ? items : [empty])
    .map((item) => `<li>${escapeHtml(item)}</li>`)
    .join("");
}

function membershipState() {
  const raw = localStorage.getItem(TRIAL_KEY);
  if (!raw) return { plan: "free", trialStartedAt: "", trialEndsAt: "" };
  try {
    return JSON.parse(raw);
  } catch {
    return { plan: "free", trialStartedAt: "", trialEndsAt: "" };
  }
}

function saveMembership(stateValue) {
  localStorage.setItem(TRIAL_KEY, JSON.stringify(stateValue));
  renderMembership();
}

function startFreeTrial() {
  const now = Date.now();
  const trialEndsAt = new Date(now + TRIAL_DAYS * 24 * 60 * 60 * 1000).toISOString();
  saveMembership({
    plan: "trial",
    trialStartedAt: new Date(now).toISOString(),
    trialEndsAt
  });
}

function renderMembership() {
  const membership = membershipState();
  if (!els.trialStatus) return;

  if (membership.plan === "trial" && membership.trialEndsAt) {
    const msLeft = new Date(membership.trialEndsAt).getTime() - Date.now();
    const daysLeft = Math.max(0, Math.ceil(msLeft / (24 * 60 * 60 * 1000)));
    els.trialStatus.textContent = daysLeft
      ? `Free trial active: ${daysLeft} day${daysLeft === 1 ? "" : "s"} left on this device.`
      : "Free trial expired on this device. Upgrade to keep premium storage and contest tools ready.";
    els.startTrial.textContent = daysLeft ? "Trial Active" : "Restart Local Trial";
    return;
  }

  els.trialStatus.textContent = "Free mode is ready. Start a local free trial to unlock the full contest-and-portfolio workflow on this device.";
  els.startTrial.textContent = "Start Free Trial";
}

function resetResults(message = "No sky phenomenon analyzed yet.") {
  els.directAnswer.textContent = message;
  els.confidenceLine.textContent = "Upload a photo or video for category, confidence, and evidence.";
  renderList(els.scienceSummary, ["Physics, weather, optics, astronomy, and aircraft explanations will appear here."]);
  els.otherInterpretation.textContent = "Speculative meaning, lore, or unknown possibilities will stay clearly separated from evidence.";
  els.candidates.innerHTML = `<p class="empty">${escapeHtml("Candidates will appear after analysis.")}</p>`;
  renderList(els.frameFindings, ["Video frame observations will appear here after upload."]);
  renderList(els.evidence, ["Lighting, shape, motion, trail, blinking, and camera clues will appear here."]);
  renderList(els.nextSteps, ["Upload a sky capture to get exact next checks."]);
  els.researchQuery.textContent = "No query generated yet.";
  els.researchLinks.innerHTML = "";
}

function renderPreview(file) {
  if (state.previewUrl) URL.revokeObjectURL(state.previewUrl);
  els.preview.innerHTML = "";
  if (!file) {
    els.preview.innerHTML = "<span>No sky capture loaded</span>";
    state.previewUrl = null;
    return;
  }
  state.previewUrl = URL.createObjectURL(file);
  const media = file.type.startsWith("video/") ? document.createElement("video") : document.createElement("img");
  media.src = state.previewUrl;
  if (media.tagName === "VIDEO") {
    media.controls = true;
    media.muted = true;
    media.playsInline = true;
    media.preload = "metadata";
    media.setAttribute("playsinline", "");
    media.setAttribute("webkit-playsinline", "");
  }
  media.alt = "Uploaded sky capture preview";
  els.preview.appendChild(media);
}

function nextFrame() {
  return new Promise((resolve) => requestAnimationFrame(() => resolve()));
}

function configureVideo(video, url) {
  video.muted = true;
  video.defaultMuted = true;
  video.playsInline = true;
  video.preload = "auto";
  video.setAttribute("muted", "");
  video.setAttribute("playsinline", "");
  video.setAttribute("webkit-playsinline", "");
  video.style.position = "fixed";
  video.style.left = "-9999px";
  video.style.top = "-9999px";
  video.style.width = "1px";
  video.style.height = "1px";
  video.src = url;
}

function waitForVideo(video, timeoutMs = 12000) {
  if (video.readyState >= 2 && video.videoWidth && video.videoHeight) return Promise.resolve(true);
  return new Promise((resolve) => {
    let done = false;
    let attemptedPlay = false;
    const events = ["loadedmetadata", "loadeddata", "canplay", "timeupdate"];
    const finish = (ok) => {
      if (done) return;
      done = true;
      clearTimeout(timeout);
      events.forEach((name) => video.removeEventListener(name, check));
      video.removeEventListener("error", fail);
      resolve(ok);
    };
    const tryPlay = () => {
      if (attemptedPlay || video.readyState < 1) return;
      attemptedPlay = true;
      const playPromise = video.play?.();
      if (playPromise?.catch) playPromise.catch(() => {});
    };
    const check = () => {
      if (video.readyState >= 2 && video.videoWidth && video.videoHeight) finish(true);
      else tryPlay();
    };
    const fail = () => finish(false);
    const timeout = setTimeout(() => finish(false), timeoutMs);
    events.forEach((name) => video.addEventListener(name, check));
    video.addEventListener("error", fail);
    try {
      video.load();
    } catch {
      fail();
    }
    check();
  });
}

function seekVideo(video, time, timeoutMs = 2500) {
  const target = Math.max(0, Number.isFinite(time) ? time : 0);
  if (Math.abs((video.currentTime || 0) - target) < 0.04 && video.readyState >= 2) {
    return nextFrame().then(() => true);
  }
  return new Promise((resolve) => {
    let done = false;
    const events = ["seeked", "timeupdate", "loadeddata", "canplay"];
    const finish = (ok) => {
      if (done) return;
      done = true;
      clearTimeout(timeout);
      events.forEach((name) => video.removeEventListener(name, check));
      video.removeEventListener("error", fail);
      nextFrame().then(() => resolve(ok));
    };
    const check = () => {
      if (video.readyState >= 2 && video.videoWidth && video.videoHeight) finish(true);
    };
    const fail = () => finish(false);
    const timeout = setTimeout(() => finish(video.readyState >= 2 && !!video.videoWidth), timeoutMs);
    events.forEach((name) => video.addEventListener(name, check));
    video.addEventListener("error", fail);
    try {
      video.currentTime = target;
      setTimeout(check, 240);
    } catch {
      finish(video.readyState >= 2 && !!video.videoWidth);
    }
  });
}

function drawFrame(drawable, width, height) {
  const maxSide = 1180;
  const scale = Math.min(1, maxSide / Math.max(width, height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width * scale));
  canvas.height = Math.max(1, Math.round(height * scale));
  const ctx = canvas.getContext("2d");
  ctx.drawImage(drawable, 0, 0, canvas.width, canvas.height);
  return {
    dataUrl: canvas.toDataURL("image/jpeg", 0.86),
    metrics: sampleFrame(canvas, width, height)
  };
}

function sampleFrame(canvas, naturalWidth, naturalHeight) {
  const width = Math.min(180, canvas.width);
  const height = Math.max(1, Math.round(canvas.height * (width / canvas.width)));
  const scratch = document.createElement("canvas");
  scratch.width = width;
  scratch.height = height;
  const ctx = scratch.getContext("2d", { willReadFrequently: true });
  ctx.drawImage(canvas, 0, 0, width, height);
  const { data } = ctx.getImageData(0, 0, width, height);
  let brightness = 0;
  let bluePixels = 0;
  let grayPixels = 0;
  let darkPixels = 0;
  let brightPixels = 0;
  let redOrangePixels = 0;
  let greenPixels = 0;
  let overexposedPixels = 0;
  let candidateX = 0;
  let candidateY = 0;
  let candidateCount = 0;

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const offset = (y * width + x) * 4;
      const r = data[offset];
      const g = data[offset + 1];
      const b = data[offset + 2];
      const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
      const max = Math.max(r, g, b);
      const min = Math.min(r, g, b);
      const chroma = max - min;
      brightness += lum;
      if (b > r + 18 && b > g + 4 && lum > 60) bluePixels += 1;
      if (chroma < 18 && lum > 70 && lum < 225) grayPixels += 1;
      if (lum < 45) darkPixels += 1;
      if (lum > 222) brightPixels += 1;
      if (r > g + 24 && r > b + 18 && lum > 70) redOrangePixels += 1;
      if (g > r + 15 && g > b + 10 && lum > 55) greenPixels += 1;
      if (lum > 248 && chroma < 20) overexposedPixels += 1;
      const skyOutlier = lum > 232 || lum < 34 || chroma > 82;
      if (skyOutlier) {
        candidateX += x / width;
        candidateY += y / height;
        candidateCount += 1;
      }
    }
  }

  const count = width * height;
  return {
    naturalWidth,
    naturalHeight,
    brightness: Math.round(brightness / count),
    blueRatio: bluePixels / count,
    grayRatio: grayPixels / count,
    darkRatio: darkPixels / count,
    brightRatio: brightPixels / count,
    redOrangeRatio: redOrangePixels / count,
    greenRatio: greenPixels / count,
    overexposedRatio: overexposedPixels / count,
    candidateDensity: candidateCount / count,
    candidateCenter: candidateCount ? {
      x: Number((candidateX / candidateCount).toFixed(2)),
      y: Number((candidateY / candidateCount).toFixed(2))
    } : null
  };
}

function describeLocalMetrics(frames, file) {
  if (!frames.length) return null;
  const avg = (key) => frames.reduce((sum, frame) => sum + (frame.metrics[key] || 0), 0) / frames.length;
  const first = frames[0].metrics;
  const last = frames[frames.length - 1].metrics;
  const motion = first.candidateCenter && last.candidateCenter
    ? {
      deltaX: Number((last.candidateCenter.x - first.candidateCenter.x).toFixed(2)),
      deltaY: Number((last.candidateCenter.y - first.candidateCenter.y).toFixed(2))
    }
    : null;
  const skyType = avg("blueRatio") > 0.28
    ? "blue/day sky"
    : avg("darkRatio") > 0.38
      ? "dark/night sky"
      : avg("grayRatio") > 0.32
        ? "gray/cloudy sky"
        : avg("redOrangeRatio") > 0.12
          ? "warm sunset/sunrise tones"
          : "mixed or unclear sky background";
  const phenomenonHints = [
    avg("overexposedRatio") > 0.01 ? "possible sun disk, glare, bloom, or overexposed light source" : "",
    avg("brightRatio") > 0.045 ? "strong bright regions that may fit sun glare, halo, cloud edge lighting, or reflective objects" : "",
    avg("grayRatio") > 0.32 ? "cloud-dominant frame; atmospheric optics and cloud structure should be checked" : "",
    avg("redOrangeRatio") > 0.12 ? "warm sky color; sunset/sunrise scattering, haze, smoke, or camera white balance may matter" : "",
    motion && Math.abs(motion.deltaX) + Math.abs(motion.deltaY) > 0.12 ? "measurable movement between sampled frames" : ""
  ].filter(Boolean);

  return {
    fileName: file.name,
    fileType: file.type,
    fileSize: formatBytes(file.size),
    framesPrepared: frames.length,
    skyType,
    averageBrightness: Math.round(avg("brightness")),
    brightObjectDensity: Number(avg("brightRatio").toFixed(4)),
    darkObjectDensity: Number(avg("darkRatio").toFixed(4)),
    overexposedDensity: Number(avg("overexposedRatio").toFixed(4)),
    phenomenonHints,
    colorHints: {
      blueRatio: Number(avg("blueRatio").toFixed(3)),
      grayRatio: Number(avg("grayRatio").toFixed(3)),
      redOrangeRatio: Number(avg("redOrangeRatio").toFixed(3)),
      greenRatio: Number(avg("greenRatio").toFixed(3))
    },
    candidateCenters: frames.map((frame, index) => ({
      frame: index + 1,
      center: frame.metrics.candidateCenter,
      candidateDensity: Number(frame.metrics.candidateDensity.toFixed(4))
    })),
    estimatedMotion: motion
  };
}

function videoTargets(duration) {
  if (Number.isFinite(duration) && duration > 1) {
    return [0.08, duration * 0.18, duration * 0.38, duration * 0.62, duration * 0.82, Math.max(0, duration - 0.12)]
      .map((time) => Math.max(0, Math.min(Math.max(0, duration - 0.05), time)));
  }
  return [0];
}

async function prepareFrames(file) {
  if (!file) return [];
  if (file.type.startsWith("image/")) {
    const url = URL.createObjectURL(file);
    try {
      const image = new Image();
      image.src = url;
      await image.decode();
      return [drawFrame(image, image.naturalWidth || image.width, image.naturalHeight || image.height)];
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  if (file.type.startsWith("video/")) {
    const url = URL.createObjectURL(file);
    const video = document.createElement("video");
    configureVideo(video, url);
    document.body.appendChild(video);
    try {
      const ready = await waitForVideo(video);
      if (!ready) return [];
      const frames = [];
      for (const target of videoTargets(video.duration)) {
        const ok = await seekVideo(video, target);
        if (!ok || !video.videoWidth || !video.videoHeight) continue;
        frames.push(drawFrame(video, video.videoWidth, video.videoHeight));
      }
      return frames.slice(0, 6);
    } finally {
      try {
        video.pause();
        video.removeAttribute("src");
        video.load();
      } catch {
        // Media teardown can throw on some mobile browsers.
      }
      video.remove();
      URL.revokeObjectURL(url);
    }
  }

  return [];
}

function renderLocalWaiting(localAnalysis) {
  els.directAnswer.textContent = `Prepared ${localAnalysis.framesPrepared} frame${localAnalysis.framesPrepared === 1 ? "" : "s"} from the ${localAnalysis.skyType}. Asking AI to identify the sky phenomenon now.`;
  els.confidenceLine.textContent = `Local precheck: ${localAnalysis.fileType || "unknown type"}, ${localAnalysis.fileSize}, average brightness ${localAnalysis.averageBrightness}/255.`;
  renderList(els.scienceSummary, localAnalysis.phenomenonHints.length
    ? localAnalysis.phenomenonHints
    : ["Local precheck completed. AI will compare aircraft, astronomy, atmospheric optics, cloud, and camera-artifact explanations."]);
  renderList(els.evidence, [
    `Sky/background type: ${localAnalysis.skyType}.`,
    `Prepared frames: ${localAnalysis.framesPrepared}.`,
    `Bright object density: ${localAnalysis.brightObjectDensity}.`,
    localAnalysis.estimatedMotion ? `Estimated movement between first and last frame: x ${localAnalysis.estimatedMotion.deltaX}, y ${localAnalysis.estimatedMotion.deltaY}.` : "Motion estimate needs a clearer tracked object."
  ]);
}

function localConfidence(localAnalysis) {
  const signal = (localAnalysis.phenomenonHints || []).length
    + (localAnalysis.brightObjectDensity > 0.018 ? 1 : 0)
    + (localAnalysis.overexposedDensity > 0.004 ? 1 : 0)
    + (localAnalysis.estimatedMotion && Math.abs(localAnalysis.estimatedMotion.deltaX) + Math.abs(localAnalysis.estimatedMotion.deltaY) > 0.08 ? 1 : 0);
  if (signal >= 4) return "medium";
  return "low";
}

function localCandidates(localAnalysis, file) {
  const hints = (localAnalysis.phenomenonHints || []).join(" ").toLowerCase();
  const sky = String(localAnalysis.skyType || "").toLowerCase();
  const motion = localAnalysis.estimatedMotion;
  const moving = motion && Math.abs(motion.deltaX) + Math.abs(motion.deltaY) > 0.08;
  const isVideo = file?.type?.startsWith("video/");
  const candidates = [];

  if (/overexposed|glare|bloom|light source/.test(hints) || localAnalysis.overexposedDensity > 0.004) {
    candidates.push({
      category: "sun glare, lens flare, HDR bloom, or overexposed light source",
      confidence: localAnalysis.overexposedDensity > 0.015 ? "medium" : "low",
      evidenceFor: "The sampled frames contain very bright or clipped regions, which commonly come from the sun, glare, phone HDR bloom, or internal lens reflections.",
      evidenceAgainst: "A real object can also appear bright if it is reflective or illuminated; location, direction, and a second angle would help.",
      whatWouldConfirm: "Compare whether the bright mark moves opposite the camera motion or lines up with the sun; lens flare often shifts with the phone rather than the sky."
    });
  }

  if (/cloud|gray|halo|sun|atmospheric/.test(`${hints} ${sky}`)) {
    candidates.push({
      category: "atmospheric optics or cloud structure",
      confidence: /cloud|gray/.test(sky) || localAnalysis.brightObjectDensity > 0.03 ? "medium" : "low",
      evidenceFor: "The local read found cloud or strong-light clues, so halos, sundogs, corona, iridescence, rays, haze, or cloud-edge lighting should be compared first.",
      evidenceAgainst: "A phone artifact can mimic rings, rays, and colored patches, especially near the sun or through glass.",
      whatWouldConfirm: "Check sun direction, weather conditions, cloud type, and whether nearby photos show the same arc or glow in the same part of the sky."
    });
  }

  if (moving || isVideo) {
    candidates.push({
      category: "aircraft, drone, satellite, bird, or balloon",
      confidence: moving ? "medium" : "low",
      evidenceFor: moving
        ? `The sampled frames show a rough candidate shift of x ${motion.deltaX}, y ${motion.deltaY}, which means object motion or camera motion should be analyzed.`
        : "The upload is a video, so aircraft lights, drones, satellites, birds, balloons, or camera movement remain plausible until motion is reviewed.",
      evidenceAgainst: "Without exact timestamp, direction, zoom level, and stabilized frames, motion alone cannot separate real object movement from camera movement.",
      whatWouldConfirm: "Compare the date/time and direction against FlightRadar24, ADS-B Exchange, Stellarium, Heavens-Above, N2YO, and local wind direction."
    });
  }

  if (/dark|night/.test(sky)) {
    candidates.push({
      category: "planet, star, satellite pass, aircraft lights, or meteor",
      confidence: moving ? "medium" : "low",
      evidenceFor: "The local sky type trends dark/night, where bright points are often planets, stars, satellites, aircraft, drones, or meteors depending on motion and blinking.",
      evidenceAgainst: "Low light, digital zoom, autofocus hunting, and compression can make ordinary lights look unusual.",
      whatWouldConfirm: "Use Stellarium for planets/stars, Heavens-Above or N2YO for satellite passes, and American Meteor Society reports for fireballs."
    });
  }

  candidates.push({
    category: "camera, window, compression, or zoom artifact",
    confidence: "low",
    evidenceFor: "Phone video can create reflections, autofocus blur, rolling shutter, stabilization warping, HDR bloom, sensor noise, and compression blocks around tiny bright objects.",
    evidenceAgainst: "A repeat capture from a different angle or with a steady landmark can prove the feature belongs to the sky rather than the device.",
    whatWouldConfirm: "Record again without glass in front of the lens, lock focus if possible, include the horizon, and avoid heavy digital zoom."
  });

  const seen = new Set();
  return candidates.filter((candidate) => {
    if (seen.has(candidate.category)) return false;
    seen.add(candidate.category);
    return true;
  }).slice(0, 5);
}

function localKeywords(localAnalysis, file) {
  const base = [
    "sky phenomenon identification",
    localAnalysis.skyType,
    file?.type?.startsWith("video/") ? "video frame sky object analysis" : "sky photo analysis",
    ...localCandidates(localAnalysis, file).map((candidate) => candidate.category),
    ...(localAnalysis.phenomenonHints || [])
  ];
  return [...new Set(base.flatMap((item) => String(item || "").split(/,| or /)).map((item) => item.trim()).filter(Boolean))].slice(0, 14);
}

function buildLocalAnalysis(file, localAnalysis, reason = "") {
  const confidence = localConfidence(localAnalysis);
  const candidates = localCandidates(localAnalysis, file);
  const motion = localAnalysis.estimatedMotion;
  const moving = motion && Math.abs(motion.deltaX) + Math.abs(motion.deltaY) > 0.08;
  const primaryCategory = candidates[0]?.category || "unknown sky phenomenon";

  return {
    directAnswer: [
      `AetherRift decoded ${localAnalysis.framesPrepared} readable frame${localAnalysis.framesPrepared === 1 ? "" : "s"} from this ${file?.type?.startsWith("video/") ? "video" : "image"} and found a ${localAnalysis.skyType} with average brightness ${localAnalysis.averageBrightness}/255.`,
      candidates[0]
        ? `The strongest local read is ${candidates[0].category}, but this is a browser-side result until the AI vision backend is connected.`
        : "The strongest local read is still uncertain because the visual signal is weak.",
      moving
        ? `There is measurable frame-to-frame shift, so the next step is separating actual object movement from phone/camera movement.`
        : "No strong motion track was isolated from the sampled frames, so single-frame evidence, sun direction, and camera artifacts matter most.",
      reason ? `Backend note: ${reason}` : ""
    ].filter(Boolean).join(" "),
    classification: { primaryCategory, confidence },
    candidateRanking: candidates,
    frameByFrame: localAnalysis.candidateCenters.map((frame) => (
      frame.center
        ? `Frame ${frame.frame}: strongest visual outliers cluster near x ${frame.center.x}, y ${frame.center.y}; candidate density ${frame.candidateDensity}.`
        : `Frame ${frame.frame}: no strong outlier cluster was isolated; inspect full-resolution media for tiny lights, trails, edges, or glare.`
    )),
    motionAnalysis: moving
      ? `The sampled candidate center shifted about x ${motion.deltaX}, y ${motion.deltaY}. That may be object movement, camera movement, stabilization drift, or a combination.`
      : "The sampled frames did not isolate a strong moving candidate; a steadier clip with horizon or building reference would improve motion separation.",
    visualEvidence: [
      `Sky/background type: ${localAnalysis.skyType}.`,
      `Average brightness: ${localAnalysis.averageBrightness}/255.`,
      `Bright density: ${localAnalysis.brightObjectDensity}; overexposed density: ${localAnalysis.overexposedDensity}; dark density: ${localAnalysis.darkObjectDensity}.`,
      `Color ratios: blue ${localAnalysis.colorHints.blueRatio}, gray ${localAnalysis.colorHints.grayRatio}, warm red/orange ${localAnalysis.colorHints.redOrangeRatio}, green ${localAnalysis.colorHints.greenRatio}.`,
      ...(localAnalysis.phenomenonHints || [])
    ],
    scientificExplanation: [
      "Bright clipped regions near the sun can indicate glare, bloom, lens flare, halo/corona effects, cloud-edge lighting, or a reflective object.",
      "Cloud-heavy frames should be compared against atmospheric optics: 22-degree halo, sundog, corona, cloud iridescence, crepuscular rays, light pillars, haze, smoke, and unusual cloud forms.",
      "Moving points in sky video should be checked against aircraft, drones, birds, balloons, satellites, meteors, and rocket or space-debris paths before treating them as unknown."
    ],
    reliableFacts: [
      "Phone video frames can be analyzed as still images, but compression, digital zoom, stabilization, and autofocus can change small lights or edges.",
      "Exact time, location, direction, weather, and whether the video was shot through glass are necessary for stronger identification."
    ],
    atmosphericOptics: [
      "If the feature is near the sun, compare it with halos, sundogs, solar corona, iridescence, rays, haze, and overexposure examples.",
      "If the feature tracks with cloud edges or color bands, cloud physics and ice/water droplet scattering are more likely than a discrete object."
    ],
    artifactAssessment: [
      "Check for lens flare by seeing whether the mark mirrors the sun position or moves with the camera.",
      "Check window reflection by recording again outside or changing angle; reflections often keep a fixed relationship to the phone rather than the sky.",
      "Check compression/zoom artifacts by comparing the original file with a screenshot or social-media-compressed copy."
    ],
    normalExplanations: candidates.map((candidate) => candidate.category),
    otherInterpretation: "The footage can still feel unusual or symbolic, but this local result keeps that separate from evidence. Treat the unknown feeling as a creative caption angle, not proof.",
    reliabilityNotes: [
      "This is a browser-side fallback because the AI backend did not return a completed result.",
      "The local read uses sampled frames and pixel metrics, so it cannot verify live flight, satellite, weather, or astronomy records by itself.",
      "A clearer clip with a stable landmark, timestamp, direction, and no glass between camera and sky will improve the read."
    ],
    nextChecks: [
      "Open FlightRadar24 and ADS-B Exchange for aircraft near the capture time and direction.",
      "Open Stellarium Web for bright planets/stars in that direction.",
      "Open Heavens-Above and N2YO for satellite passes.",
      "Check NOAA weather/satellite imagery for cloud bands, haze, smoke, and storm light.",
      "Compare with Atmospheric Optics examples for halos, sundogs, corona, iridescence, rays, and pillars.",
      "If it looked like a fireball, check or submit a report to the American Meteor Society.",
      "Record another 10-20 second clip with the horizon or a building in frame and avoid shooting through glass."
    ],
    researchKeywords: localKeywords(localAnalysis, file),
    confidence
  };
}

function renderCandidates(candidates = []) {
  if (!candidates.length) {
    els.candidates.innerHTML = `<p class="empty">${escapeHtml("No candidate ranking returned yet.")}</p>`;
    return;
  }
  els.candidates.innerHTML = candidates.map((candidate) => {
    const label = candidate.category || candidate.label || "Unknown candidate";
    const confidence = candidate.confidence || "low";
    const evidence = candidate.evidenceFor || candidate.evidence || "No evidence text returned.";
    const against = candidate.evidenceAgainst ? `<p><strong>Against:</strong> ${escapeHtml(candidate.evidenceAgainst)}</p>` : "";
    return `
      <article class="candidate">
        <header>
          <h3>${escapeHtml(label)}</h3>
          <span class="score">${escapeHtml(confidence)}</span>
        </header>
        <p><strong>For:</strong> ${escapeHtml(evidence)}</p>
        ${against}
      </article>
    `;
  }).join("");
}

function researchLinks(query) {
  const encoded = encodeURIComponent(query || "sky phenomenon sun halo sundog cloud iridescence lens flare aircraft satellite meteor");
  return [
    ["Google Images", `https://www.google.com/search?tbm=isch&q=${encoded}`],
    ["Google Web", `https://www.google.com/search?q=${encoded}`],
    ["Atmospheric Optics", "https://atoptics.co.uk/"],
    ["NASA Earth Observatory", "https://earthobservatory.nasa.gov/"],
    ["NOAA Satellite Imagery", "https://www.nesdis.noaa.gov/imagery"],
    ["SpaceWeather", "https://spaceweather.com/"],
    ["FlightRadar24", "https://www.flightradar24.com/"],
    ["ADS-B Exchange", "https://globe.adsbexchange.com/"],
    ["Stellarium Web", "https://stellarium-web.org/"],
    ["Heavens-Above", "https://www.heavens-above.com/"],
    ["N2YO Satellites", "https://www.n2yo.com/"],
    ["American Meteor Society", "https://fireball.amsmeteors.org/members/imo/report_intro"],
    ["NOAA Weather", "https://www.weather.gov/"]
  ];
}

function renderResearch(keywords = [], category = "") {
  const base = [...new Set([...keywords, category, els.location.value.trim(), els.direction.value.trim()].filter(Boolean))]
    .join(" ")
    .trim();
  els.researchQuery.textContent = base ? `Search query: ${base}` : "No query generated yet.";
  els.researchLinks.innerHTML = researchLinks(base).map(([label, href]) => (
    `<a href="${href}" target="_blank" rel="noreferrer">${escapeHtml(label)}</a>`
  )).join("");
}

function currentMetadata() {
  return {
    location: els.location.value.trim(),
    time: els.time.value.trim(),
    direction: els.direction.value.trim(),
    notes: els.notes.value.trim()
  };
}

function contestResources(query = "sky phenomenon photography video contest cash prize") {
  const encoded = encodeURIComponent(query);
  return [
    ["Cash-prize photo/video search", `https://www.google.com/search?q=${encoded}`],
    ["Picter open calls", "https://www.picter.com/"],
    ["Submittable Discover", "https://www.submittable.com/discover"],
    ["FilmFreeway festivals", "https://filmfreeway.com/"],
    ["LensCulture competitions", "https://www.lensculture.com/photo-competitions"],
    ["CEWE Photo Award", "https://contest.cewe.co.uk/cewephotoaward"],
    ["YouTube upload", "https://www.youtube.com/upload"]
  ];
}

function contestFitFor(analysis = {}, file = state.file, localAnalysis = state.localAnalysis) {
  const classification = analysis.classification || {};
  const category = classification.primaryCategory || "unknown sky phenomenon";
  const text = [
    category,
    analysis.directAnswer,
    ...(analysis.researchKeywords || []),
    ...(analysis.scientificExplanation || []),
    ...(localAnalysis?.phenomenonHints || [])
  ].join(" ").toLowerCase();
  const isVideo = file?.type?.startsWith("video/");
  const fits = [];

  if (/halo|sundog|corona|iridescence|ray|pillar|arc|cloud|haze|sun|atmospheric/.test(text)) {
    fits.push({
      title: "Atmospheric optics / weather photography",
      angle: "Best for photo awards, weather-image calls, science communication, nature/landscape contests, and unusual-light galleries.",
      keywords: ["atmospheric optics photography contest", "weather photography award", "cloud iridescence photo contest"]
    });
  }

  if (/aircraft|drone|satellite|meteor|fireball|rocket|space|planet|star|object/.test(text)) {
    fits.push({
      title: "Sky-object evidence / science video",
      angle: "Best for astronomy, science media, unexplained-sky documentation, short documentary, and experimental video submissions.",
      keywords: ["astronomy photo contest", "science video contest", "short documentary festival sky footage"]
    });
  }

  if (/lens|flare|artifact|reflection|hdr|bloom|overexposure|compression/.test(text)) {
    fits.push({
      title: "Experimental visual / phone-camera study",
      angle: "Best for experimental photography, mobile photography, visual-art open calls, and process-based media submissions.",
      keywords: ["mobile photography contest", "experimental photography open call", "visual art media open call"]
    });
  }

  if (isVideo) {
    fits.push({
      title: "Short film / creator platforms",
      angle: "Best for short-form festivals, YouTube channel publishing, experimental film, and science-communication reels.",
      keywords: ["short film festival nature video", "experimental short film contest", "science communication video contest"]
    });
  }

  if (!fits.length) {
    fits.push({
      title: "General nature / unusual sky submission",
      angle: "Best for open photography calls, local news/weather submissions, nature contests, and broad visual-art competitions.",
      keywords: ["nature photography contest cash prize", "unusual sky photo contest", "open call photography contest"]
    });
  }

  return fits.slice(0, 4);
}

function contestSearchQuery(fits = [], analysis = {}) {
  const keywords = fits.flatMap((fit) => fit.keywords || []);
  return [...new Set([
    ...(analysis.researchKeywords || []),
    ...keywords,
    "cash prize",
    "open call"
  ])].slice(0, 10).join(" ");
}

function portfolioScoreFor(record) {
  const analysis = record.analysis || {};
  const direct = analysis.directAnswer || "";
  const confidence = analysis.classification?.confidence || analysis.confidence || "low";
  let score = 46;
  if (record.fileType?.startsWith("video/")) score += 8;
  if (confidence === "high") score += 20;
  if (confidence === "medium") score += 12;
  if (/halo|sundog|iridescence|meteor|fireball|satellite|unusual|rare|dramatic|bright/i.test(direct)) score += 14;
  score += Math.min(12, (analysis.visualEvidence || []).length * 2);
  score += Math.min(10, (analysis.scientificExplanation || []).length * 2);
  return Math.max(0, Math.min(100, Math.round(score)));
}

function renderContestFit(analysis = {}, file = state.file) {
  const fits = contestFitFor(analysis, file);
  els.contestFit.innerHTML = fits.map((fit) => `
    <article class="contest-card">
      <h3>${escapeHtml(fit.title)}</h3>
      <p>${escapeHtml(fit.angle)}</p>
      <div class="pill-row">${fit.keywords.map((keyword) => `<span class="pill">${escapeHtml(keyword)}</span>`).join("")}</div>
    </article>
  `).join("");
  renderContestResources(contestSearchQuery(fits, analysis));
  return fits;
}

function renderContestResources(query = "sky phenomenon photography video contest cash prize") {
  els.contestResources.innerHTML = contestResources(query).map(([label, href]) => (
    `<a href="${href}" target="_blank" rel="noreferrer">${escapeHtml(label)}</a>`
  )).join("");
}

function fileKindLabel(record) {
  if (record.fileType?.startsWith("video/")) return "video";
  if (record.fileType?.startsWith("image/")) return "photo";
  return "media";
}

function renderMediaCard(record) {
  const url = record.fileBlob ? URL.createObjectURL(record.fileBlob) : "";
  const isVideo = record.fileType?.startsWith("video/");
  const thumb = url
    ? isVideo
      ? `<video src="${url}" muted playsinline preload="metadata"></video>`
      : `<img src="${url}" alt="">`
    : `<span>${escapeHtml(fileKindLabel(record))}</span>`;
  const primary = record.analysis?.classification?.primaryCategory || record.localAnalysis?.skyType || "pending analysis";
  const score = record.portfolioScore ?? portfolioScoreFor(record);
  const created = record.createdAt ? new Date(record.createdAt).toLocaleString() : "saved";
  return `
    <article class="media-card">
      <div class="media-thumb">${thumb}</div>
      <div>
        <h3>${escapeHtml(record.fileName || "Untitled sky capture")}</h3>
        <p>${escapeHtml(primary)} | ${escapeHtml(fileKindLabel(record))} | ${escapeHtml(created)}</p>
        <div class="pill-row">
          <span class="pill">portfolio ${score}/100</span>
          <span class="pill">${escapeHtml(record.fileSize || "")}</span>
          ${record.metadata?.location ? `<span class="pill">${escapeHtml(record.metadata.location)}</span>` : ""}
        </div>
      </div>
    </article>
  `;
}

async function refreshLibrary() {
  try {
    const records = (await getAllRecords()).sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
    if (!records.length) {
      els.archiveList.innerHTML = `<p class="empty">${escapeHtml("Uploads will save here on this device after analysis starts.")}</p>`;
      els.portfolioList.innerHTML = `<p class="empty">${escapeHtml("AetherRift will rank your strongest sky photos and videos here.")}</p>`;
      return;
    }

    els.archiveList.innerHTML = records.map(renderMediaCard).join("");
    els.portfolioList.innerHTML = [...records]
      .map((record) => ({ ...record, portfolioScore: record.portfolioScore ?? portfolioScoreFor(record) }))
      .sort((a, b) => b.portfolioScore - a.portfolioScore)
      .slice(0, 6)
      .map(renderMediaCard)
      .join("");
  } catch (error) {
    els.archiveList.innerHTML = `<p class="empty">${escapeHtml("Local archive is not available in this browser session.")}</p>`;
    els.portfolioList.innerHTML = `<p class="empty">${escapeHtml("Portfolio ranking needs local browser database access.")}</p>`;
  }
}

async function ensureCurrentRecord(file) {
  if (state.currentCaseId) return state.currentCaseId;
  const id = makeId();
  state.currentCaseId = id;
  const record = {
    id,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    fileName: file.name,
    fileType: file.type,
    fileSize: formatBytes(file.size),
    fileBlob: file,
    metadata: currentMetadata(),
    status: "started",
    portfolioScore: 40
  };
  try {
    await putRecord(record);
    await refreshLibrary();
  } catch (error) {
    renderList(els.nextSteps, [
      "This browser could not save the upload locally. Continue analysis, then export or upload the original file somewhere safe.",
      "Large videos can exceed browser storage quota; try a shorter clip if archive saving fails."
    ]);
  }
  return id;
}

function renderAiResult(result) {
  const analysis = result.analysis || result;
  const classification = analysis.classification || {};
  const candidates = analysis.candidateRanking || analysis.candidates || [];
  els.directAnswer.textContent = analysis.directAnswer || analysis.likelyContent || "The AI did not return a direct answer.";
  els.confidenceLine.textContent = `Primary category: ${classification.primaryCategory || "unknown"} | Confidence: ${classification.confidence || analysis.confidence || "low"}`;
  renderList(els.scienceSummary, [
    ...(analysis.scientificExplanation || []),
    ...(analysis.reliableFacts || []).map((item) => `Reliable fact: ${item}`),
    ...(analysis.atmosphericOptics || []).map((item) => `Atmospheric optics: ${item}`),
    ...(analysis.artifactAssessment || []).map((item) => `Camera/artifact check: ${item}`)
  ], "No scientific summary returned.");
  els.otherInterpretation.textContent = typeof analysis.otherInterpretation === "string"
    ? analysis.otherInterpretation
    : (analysis.otherInterpretation || []).join(" ") || "No separate speculative interpretation returned.";
  renderCandidates(candidates);
  renderList(els.frameFindings, analysis.frameByFrame || analysis.frameObservations || []);
  renderList(els.evidence, [
    ...(analysis.visualEvidence || []),
    ...(analysis.motionAnalysis ? [`Motion analysis: ${analysis.motionAnalysis}`] : []),
    ...(analysis.normalExplanations || []).map((item) => `Ordinary possibility: ${item}`),
    ...(analysis.reliabilityNotes || []).map((item) => `Reliability: ${item}`)
  ]);
  renderList(els.nextSteps, analysis.nextChecks || analysis.nextQuestions || []);
  renderResearch(analysis.researchKeywords || [], classification.primaryCategory);
  const contestFits = renderContestFit(analysis, state.file);
  const recordPatch = {
    analysis,
    contestFits,
    status: "analyzed"
  };
  recordPatch.portfolioScore = portfolioScoreFor({
    fileType: state.file?.type || "",
    analysis
  });
  patchRecord(state.currentCaseId, recordPatch).then(refreshLibrary).catch(() => {});
}

async function requestAi(file, localAnalysis, frameDataUrls, signature) {
  const requestId = state.aiRequestId + 1;
  state.aiRequestId = requestId;
  setStatus("AI is comparing sky, cloud, sun, object, and camera candidates...");
  try {
    const response = await fetch("/.netlify/functions/analyze-sky", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        imageDataUrls: frameDataUrls,
        fileName: file.name,
        fileType: file.type,
        frameCount: frameDataUrls.length,
        captureLocation: els.location.value.trim(),
        captureTime: els.time.value.trim(),
        captureDirection: els.direction.value.trim(),
        notes: els.notes.value.trim(),
        localAnalysis
      })
    });
    const payload = await response.json().catch(() => ({}));
    if (requestId !== state.aiRequestId || signature !== state.fileSignature) return;
    if (!response.ok) {
      const setup = payload.setupRequired ? " Add OPENAI_API_KEY in Netlify environment variables." : "";
      const reason = `${payload.error || response.statusText}.${setup}`.trim();
      renderAiResult({ analysis: buildLocalAnalysis(file, localAnalysis, reason) });
      setStatus("Local decipher complete. AI backend still needs connection for deeper vision.");
      return;
    }
    renderAiResult(payload);
    setStatus("Analysis complete.");
  } catch (error) {
    if (requestId !== state.aiRequestId || signature !== state.fileSignature) return;
    renderAiResult({ analysis: buildLocalAnalysis(file, localAnalysis, "AI backend was not reachable from this browser session.") });
    setStatus("Local decipher complete. AI backend is not reachable yet.");
  }
}

async function analyzeCurrentFile() {
  const file = state.file;
  if (!file) {
    setStatus("Choose a sky photo or video first.");
    return;
  }
  await ensureCurrentRecord(file);
  const signature = fileSignature(file);
  state.fileSignature = signature;
  resetResults("Reading your sky capture...");
  setStatus("Extracting frames from the upload...");
  els.frameCount.textContent = "0";

  const frames = await prepareFrames(file);
  if (signature !== state.fileSignature) return;
  state.frameDataUrls = frames.map((frame) => frame.dataUrl);
  els.frameCount.textContent = String(state.frameDataUrls.length);

  if (!frames.length) {
    setStatus("Could not decode readable frames from this file.");
    els.directAnswer.textContent = "The browser could not read frames from this upload.";
    renderList(els.nextSteps, ["Try a standard MP4/H.264 video, MOV, JPEG, PNG, or a shorter clip."]);
    return;
  }

  state.localAnalysis = describeLocalMetrics(frames, file);
  renderLocalWaiting(state.localAnalysis);
  renderContestFit({}, file);
  patchRecord(state.currentCaseId, {
    localAnalysis: state.localAnalysis,
    metadata: currentMetadata(),
    status: "frames prepared",
    portfolioScore: 48
  }).then(refreshLibrary).catch(() => {});
  renderResearch(["sky phenomenon identification", state.localAnalysis.skyType, ...(state.localAnalysis.phenomenonHints || [])], "unknown sky phenomenon");
  await requestAi(file, state.localAnalysis, state.frameDataUrls, signature);
}

function handleSelectedFile(file, sourceInput) {
  state.file = file;
  state.currentCaseId = "";
  state.fileSignature = fileSignature(file);
  els.fileName.textContent = file ? file.name : "No file selected";
  if (sourceInput === els.file && els.camera) els.camera.value = "";
  if (sourceInput === els.camera && els.file) els.file.value = "";
  renderPreview(file);
  if (file) {
    setStatus("Upload received. Starting analysis automatically.");
    analyzeCurrentFile();
  } else {
    setStatus("Upload media to start.");
    resetResults();
  }
}

els.file.addEventListener("change", () => {
  handleSelectedFile(els.file.files[0] || null, els.file);
});

els.camera?.addEventListener("change", () => {
  handleSelectedFile(els.camera.files[0] || null, els.camera);
});

els.rerun.addEventListener("click", analyzeCurrentFile);
els.clear.addEventListener("click", () => {
  state.aiRequestId += 1;
  state.file = null;
  state.fileSignature = "";
  state.currentCaseId = "";
  state.frameDataUrls = [];
  state.localAnalysis = null;
  els.file.value = "";
  if (els.camera) els.camera.value = "";
  els.fileName.textContent = "No file selected";
  els.frameCount.textContent = "0";
  renderPreview(null);
  setStatus("Upload media to start.");
  resetResults();
});

els.clearArchive?.addEventListener("click", async () => {
  await clearRecords();
  await refreshLibrary();
});

els.startTrial?.addEventListener("click", startFreeTrial);

els.upgradePlan?.addEventListener("click", async () => {
  setStatus("Opening subscription checkout...");
  try {
    const response = await fetch("/.netlify/functions/create-checkout-session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ plan: "rift-pro" })
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok || !payload.url) {
      setStatus(payload.error || "Subscription checkout is not configured yet. Add STRIPE_SECRET_KEY and STRIPE_PRICE_ID in Netlify.");
      return;
    }
    window.location.href = payload.url;
  } catch {
    setStatus("Subscription checkout is not reachable yet. Add Stripe environment variables in Netlify.");
  }
});

initAetherField();
resetResults();
renderMembership();
renderContestResources();
refreshLibrary();
