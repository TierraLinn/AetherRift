const state = {
  file: null,
  fileSignature: "",
  previewUrl: null,
  frameDataUrls: [],
  localAnalysis: null,
  aiRequestId: 0
};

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
  location: document.querySelector("#captureLocation"),
  time: document.querySelector("#captureTime"),
  direction: document.querySelector("#captureDirection"),
  notes: document.querySelector("#captureNotes"),
  rerun: document.querySelector("#rerunAnalysis"),
  clear: document.querySelector("#clearCase")
};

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

function setStatus(text) {
  els.status.textContent = text;
}

function renderList(target, items, empty = "No result yet.") {
  target.innerHTML = (items?.length ? items : [empty])
    .map((item) => `<li>${escapeHtml(item)}</li>`)
    .join("");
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
      setStatus(`AI backend did not finish: ${payload.error || response.statusText}.${setup}`);
      renderList(els.nextSteps, [
        "The local frame extractor worked, but the AI backend needs attention.",
        setup || "Try a shorter video or clearer image, then run again."
      ]);
      return;
    }
    renderAiResult(payload);
    setStatus("Analysis complete.");
  } catch (error) {
    if (requestId !== state.aiRequestId || signature !== state.fileSignature) return;
    setStatus("AI backend is not reachable yet. Local frame extraction still worked.");
    renderList(els.nextSteps, ["Check Netlify deployment and OPENAI_API_KEY, then re-run analysis."]);
  }
}

async function analyzeCurrentFile() {
  const file = state.file;
  if (!file) {
    setStatus("Choose a sky photo or video first.");
    return;
  }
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
  renderResearch(["sky phenomenon identification", state.localAnalysis.skyType, ...(state.localAnalysis.phenomenonHints || [])], "unknown sky phenomenon");
  await requestAi(file, state.localAnalysis, state.frameDataUrls, signature);
}

els.file.addEventListener("change", () => {
  const file = els.file.files[0] || null;
  state.file = file;
  state.fileSignature = fileSignature(file);
  els.fileName.textContent = file ? file.name : "No file selected";
  renderPreview(file);
  if (file) {
    setStatus("Upload received. Starting analysis automatically.");
    analyzeCurrentFile();
  } else {
    setStatus("Upload media to start.");
    resetResults();
  }
});

els.rerun.addEventListener("click", analyzeCurrentFile);
els.clear.addEventListener("click", () => {
  state.aiRequestId += 1;
  state.file = null;
  state.fileSignature = "";
  state.frameDataUrls = [];
  state.localAnalysis = null;
  els.file.value = "";
  els.fileName.textContent = "No file selected";
  els.frameCount.textContent = "0";
  renderPreview(null);
  setStatus("Upload media to start.");
  resetResults();
});

resetResults();
