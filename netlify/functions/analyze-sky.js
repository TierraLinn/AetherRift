const json = (statusCode, body) => ({
  statusCode,
  headers: {
    "Content-Type": "application/json",
    "Cache-Control": "no-store",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Allow-Methods": "POST, OPTIONS"
  },
  body: JSON.stringify(body)
});

function extractOutputText(payload) {
  if (payload.output_text) return payload.output_text;
  const parts = [];
  for (const item of payload.output || []) {
    for (const content of item.content || []) {
      if ((content.type === "output_text" || content.type === "text") && content.text) parts.push(content.text);
    }
  }
  return parts.join("\n").trim();
}

function array(value) {
  return Array.isArray(value) ? value : [];
}

function text(value, fallback = "") {
  if (typeof value === "string") return value;
  if (Array.isArray(value)) return value.join(" ");
  return fallback;
}

function normalize(analysis) {
  return {
    directAnswer: analysis.directAnswer || analysis.likelyContent || "The sky phenomenon could not be identified from the submitted frames.",
    classification: analysis.classification || { primaryCategory: "unknown sky phenomenon", confidence: "low" },
    candidateRanking: array(analysis.candidateRanking || analysis.candidates),
    frameByFrame: array(analysis.frameByFrame || analysis.frameObservations),
    motionAnalysis: analysis.motionAnalysis || "",
    visualEvidence: array(analysis.visualEvidence || analysis.scientificFacts),
    scientificExplanation: array(analysis.scientificExplanation || analysis.scienceSummary),
    reliableFacts: array(analysis.reliableFacts),
    atmosphericOptics: array(analysis.atmosphericOptics),
    artifactAssessment: array(analysis.artifactAssessment || analysis.cameraArtifactReview),
    otherInterpretation: text(analysis.otherInterpretation, "No separate speculative interpretation was returned."),
    normalExplanations: array(analysis.normalExplanations || analysis.ordinaryExplanations),
    reliabilityNotes: array(analysis.reliabilityNotes),
    nextChecks: array(analysis.nextChecks || analysis.nextQuestions),
    researchKeywords: array(analysis.researchKeywords),
    confidence: analysis.confidence || analysis.classification?.confidence || "low"
  };
}

function safeParse(text) {
  try {
    return normalize(JSON.parse(text));
  } catch {
    return normalize({
      directAnswer: text || "The AI returned no readable sky-phenomenon analysis.",
      reliabilityNotes: ["The AI response was not valid JSON, so the result could not be structured."],
      nextChecks: ["Try again with a shorter clip, clearer zoom, location, date/time, direction, and weather details."],
      confidence: "low"
    });
  }
}

async function callOpenAI({ apiKey, model, prompt, imageDataUrls }) {
  return fetch("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${apiKey}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model,
      input: [
        {
          role: "user",
          content: [
            { type: "input_text", text: prompt },
            ...imageDataUrls.map((imageUrl, index) => ({
              type: "input_image",
              image_url: imageUrl,
              detail: index === 0 ? "high" : "low"
            }))
          ]
        }
      ]
    })
  });
}

exports.handler = async (event) => {
  if (event.httpMethod === "OPTIONS") return json(200, { ok: true });
  if (event.httpMethod !== "POST") return json(405, { error: "Use POST for sky media analysis." });

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return json(503, {
      error: "OPENAI_API_KEY is not configured in Netlify.",
      setupRequired: true
    });
  }

  let request;
  try {
    request = JSON.parse(event.body || "{}");
  } catch {
    return json(400, { error: "Invalid JSON body." });
  }

  const {
    imageDataUrls = [],
    fileName = "sky capture",
    fileType = "unknown",
    frameCount = imageDataUrls.length,
    captureLocation = "",
    captureTime = "",
    captureDirection = "",
    notes = "",
    localAnalysis = {}
  } = request;

  const frames = imageDataUrls
    .filter((item) => typeof item === "string" && item.startsWith("data:image/"))
    .slice(0, 6);

  if (!frames.length) {
    return json(400, { error: "At least one readable image/video frame is required." });
  }

  const prompt = [
    "You are AetherRift Sky Forensics, a practical sky-media analysis assistant. Analyze only the uploaded sky image or extracted video frames.",
    "Your job is to identify the most likely real-world category of the visible sky phenomenon, explain the scientific evidence, and give follow-up checks.",
    "Use science first: atmospheric optics, meteorology, astronomy, aircraft/space tracking, phone-camera behavior, and basic image evidence.",
    "You may include a short other/symbolic/lore interpretation only as clearly speculative, never as proof and never mixed with the scientific answer.",
    "Compare these candidate classes: aircraft, drone, bird, balloon, satellite, meteor/fireball, rocket/space debris, planet/star, sun halo/22-degree halo, sundog/parhelion, solar corona, cloud iridescence, circumzenithal arc, rainbow, crepuscular or anticrepuscular rays, light pillar, lenticular cloud, mammatus cloud, asperitas cloud, contrail, smoke/haze/wildfire haze, searchlight/laser, reflection/window artifact, lens flare/ghosting, rolling-shutter artifact, HDR/bloom/overexposure, sensor/compression artifact, and unknown sky phenomenon.",
    "",
    "Return ONLY valid JSON with these keys:",
    "directAnswer: 3-5 sentences explaining what the sky phenomenon appears to be, why, and how certain/uncertain the read is.",
    "classification: object with primaryCategory and confidence. Confidence must be low, medium, or high.",
    "candidateRanking: array of 3-5 candidates. Each candidate must include category, confidence, evidenceFor, evidenceAgainst, and whatWouldConfirm.",
    "frameByFrame: array describing visible object position, shape, color, trail, blinking, and changes for each submitted frame.",
    "motionAnalysis: sentence or short paragraph comparing movement across frames. Mention straight/curved path, speed impression, hovering, blinking, trail, or no reliable motion.",
    "visualEvidence: array of concrete evidence from pixels: shape, edges, color, brightness, trail, wings, rotors, navigation lights, blinking pattern, cloud relation, sun position clues, horizon relation, focus/blur, reflection clues.",
    "scientificExplanation: array of evidence-based explanations. Mention atmospheric optics, cloud physics, astronomy, aircraft/drone/satellite clues, or camera optics when relevant.",
    "reliableFacts: array of stable factual facts that apply to the strongest candidates, without pretending to verify live records.",
    "atmosphericOptics: array explaining halos, sundogs, corona, iridescence, rays, pillars, arcs, haze, or cloud effects if visible or possible.",
    "artifactAssessment: array explaining lens flare, internal reflections, window/glass reflection, HDR/bloom, compression, rolling shutter, autofocus, zoom, or sensor noise if possible.",
    "normalExplanations: array of mundane explanations that fit the media.",
    "otherInterpretation: one short paragraph. If the image has symbolic, folklore, or unknown-feeling qualities, describe that as speculative/interpretive only. If not useful, say so.",
    "reliabilityNotes: array of limits: blur, zoom, low light, compression, missing location/time/direction, frame sampling, no audio, no EXIF.",
    "nextChecks: array of exact next actions: compare time/location with flight trackers, satellite passes, star/planet map, weather radar/clouds, atmospheric-optics examples, meteor reports, and record another clip with stable horizon/zoom.",
    "researchKeywords: array of 8-14 search terms based on visible subject and strongest candidates. Include location/time/direction only if supplied.",
    "confidence: one of low, medium, high.",
    "",
    "Important rules:",
    "- Be specific and useful. Avoid vague words like anomaly unless the category truly remains unknown.",
    "- Never claim certainty from one blurry frame. Use confidence and alternatives.",
    "- If a clip shows a dot, classify by motion and context: steady straight path may be aircraft/satellite; blinking colored lights may be aircraft/drone; erratic flapping may be bird; drifting round object may be balloon; streak with trail may be meteor; stationary bright point may be planet/star.",
    "- If it shows a ring, arc, bright patch, rainbow color, glowing cloud edge, or rays near the sun, compare halo, sundog, corona, iridescence, rays, glare, haze, and phone-camera artifacts.",
    "- If it could be camera/window reflection, lens flare, HDR/bloom, or compression, say what visual evidence supports that.",
    "- Do not invent location, time, compass direction, size, distance, altitude, speed, or official records.",
    "",
    `File: ${fileName}`,
    `File type: ${fileType}`,
    `Submitted frame count: ${frameCount}; analyzed frames: ${frames.length}`,
    `Approx location: ${captureLocation || "not provided"}`,
    `Date/time: ${captureTime || "not provided"}`,
    `Direction: ${captureDirection || "not provided"}`,
    `User notes: ${notes || "none"}`,
    `Local browser pre-analysis: ${JSON.stringify(localAnalysis).slice(0, 7000)}`
  ].join("\n");

  const preferredModel = process.env.OPENAI_MODEL || "gpt-5.5";
  let model = preferredModel;
  let response = await callOpenAI({ apiKey, model, prompt, imageDataUrls: frames });
  let payload = await response.json().catch(() => ({}));

  if (!response.ok && !process.env.OPENAI_MODEL && (response.status === 404 || payload.error?.code === "model_not_found")) {
    model = "gpt-5.4-mini";
    response = await callOpenAI({ apiKey, model, prompt, imageDataUrls: frames });
    payload = await response.json().catch(() => ({}));
  }

  if (!response.ok) {
    return json(response.status, {
      error: payload.error?.message || "OpenAI sky analysis failed.",
      details: payload.error?.type || payload.error?.code || null
    });
  }

  return json(200, {
    ok: true,
    model,
    framesAnalyzed: frames.length,
    analysis: safeParse(extractOutputText(payload))
  });
};
