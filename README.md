# AetherRift Sky Forensics

AetherRift is a focused replacement app for analyzing sky photos and videos: unidentified objects, unusual clouds, strange sun effects, halos, rays, reflections, and phone-camera artifacts.

It is built to give a direct explanation instead of static filler. The app extracts image/video frames in the browser, sends those frames to a Netlify Function, and asks the AI to return structured scientific analysis with clearly separated uncertainty and optional symbolic/lore interpretation.

## What It Does

- Upload a sky photo or video.
- Extracts still frames from videos in the browser.
- Sends the frames to a Netlify Function using the OpenAI Responses API.
- Returns a direct forensic read, science summary, top candidates, frame-by-frame observations, visible evidence, ordinary explanations, reliability limits, next checks, and research links.
- Separates scientific explanations from speculative or symbolic interpretation.

## Candidate Coverage

Objects:
aircraft, drone, bird, balloon, satellite, meteor/fireball, rocket or space debris, planet/star, searchlight/laser, and unknown sky phenomenon.

Cloud/sun/atmospheric effects:
22-degree halo, sundog/parhelion, solar corona, cloud iridescence, circumzenithal arc, rainbow, crepuscular rays, anticrepuscular rays, light pillar, lenticular cloud, mammatus cloud, asperitas cloud, contrails, smoke, haze, and wildfire haze.

Camera and capture artifacts:
lens flare, ghosting, window reflection, glass reflection, HDR bloom, overexposure, rolling shutter, autofocus blur, zoom artifacts, sensor noise, and compression artifacts.

## Deploy On Netlify

1. Upload this folder to a GitHub repo.
2. Create a Netlify site from that GitHub repo.
3. In Netlify, add environment variable:

```text
OPENAI_API_KEY
```

4. Trigger deploy.
5. Open the site and upload a sky photo/video.

Optional model override:

```text
OPENAI_MODEL
```

If `OPENAI_MODEL` is not set, the function tries the default model in the code and falls back to a smaller model if the default is unavailable.

## Local Preview

```powershell
node .\static-server.cjs
```

Then open:

```text
http://127.0.0.1:4297/
```

Local preview can test the UI and frame extraction. Netlify deployment is required for real AI analysis unless you add a local proxy.

## Best Upload Tips

- Use the original photo or video from your phone when possible.
- Add the date/time, rough location, and direction if you know them.
- For video, keep the horizon or a fixed landmark in frame if possible.
- Upload both the original clip and a zoomed screenshot when something is tiny.
- Mention if it was shot through a window, windshield, screen door, or tinted glass.
