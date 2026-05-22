(() => {
  const canvas = document.querySelector("#aetherField");
  if (!canvas) return;

  const ctx = canvas.getContext("2d", { alpha: false });
  const pointer = { x: 0.55, y: 0.35, tx: 0.55, ty: 0.35 };
  const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  const riftImage = new Image();
  const particles = [];
  const meteors = [];
  const fractures = [];
  const ribbons = [];
  let width = 0;
  let height = 0;
  let dpr = 1;
  let imageReady = false;

  riftImage.onload = () => {
    imageReady = true;
    if (reduced) draw();
  };
  riftImage.src = "./assets/aetherrift-rift-sky.png";

  function resize() {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    particles.length = 0;
    meteors.length = 0;
    fractures.length = 0;
    ribbons.length = 0;

    const count = Math.max(70, Math.floor((width * height) / 12000));
    for (let index = 0; index < count; index += 1) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        z: 0.4 + Math.random() * 1.6,
        r: 0.5 + Math.random() * 2.3,
        hue: Math.random() > 0.7 ? "gold" : Math.random() > 0.52 ? "mint" : "cyan",
        phase: Math.random() * Math.PI * 2
      });
    }

    const meteorCount = Math.max(6, Math.floor(width / 190));
    for (let index = 0; index < meteorCount; index += 1) {
      meteors.push({
        x: Math.random() * width * 1.15 - width * 0.18,
        y: Math.random() * height * 0.48 + height * 0.02,
        length: 80 + Math.random() * 180,
        speed: 0.000045 + Math.random() * 0.000085,
        phase: Math.random()
      });
    }

    const fractureCount = Math.max(7, Math.floor(width / 160));
    for (let index = 0; index < fractureCount; index += 1) {
      fractures.push({
        x: width * (0.56 + Math.random() * 0.34),
        y: height * (0.06 + Math.random() * 0.62),
        length: Math.min(width, height) * (0.12 + Math.random() * 0.3),
        angle: -1.1 + Math.random() * 1.8,
        phase: Math.random() * Math.PI * 2,
        jag: Array.from({ length: 7 }, () => (Math.random() - 0.5) * 38)
      });
    }

    const ribbonCount = width < 720 ? 4 : 6;
    for (let index = 0; index < ribbonCount; index += 1) {
      ribbons.push({
        y: height * (0.24 + Math.random() * 0.44),
        amplitude: 22 + Math.random() * 62,
        thickness: 10 + Math.random() * 24,
        phase: Math.random() * Math.PI * 2,
        hue: index % 3
      });
    }
  }

  function color(hue, alpha) {
    if (hue === "gold") return `rgba(255, 211, 122, ${alpha})`;
    if (hue === "mint") return `rgba(158, 243, 200, ${alpha})`;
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
    ctx.drawImage(image, -extraX * 0.58 + panX, -extraY * 0.48 + panY, drawWidth, drawHeight);
  }

  function drawBackground(time) {
    ctx.fillStyle = "#02050d";
    ctx.fillRect(0, 0, width, height);

    if (imageReady) {
      drawCoverImage(riftImage, (pointer.x - 0.5) * -30, (pointer.y - 0.5) * -22);
    } else {
      const sky = ctx.createLinearGradient(0, 0, width, height);
      sky.addColorStop(0, "#050b17");
      sky.addColorStop(0.48, "#08172a");
      sky.addColorStop(1, "#020408");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, width, height);
    }

    const shade = ctx.createLinearGradient(0, 0, width, 0);
    shade.addColorStop(0, "rgba(1, 5, 14, 0.74)");
    shade.addColorStop(0.42, "rgba(1, 5, 14, 0.38)");
    shade.addColorStop(1, "rgba(1, 5, 14, 0.18)");
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, width, height);
  }

  function drawParticles(time) {
    for (const particle of particles) {
      const px = particle.x + (pointer.x - 0.5) * particle.z * 44;
      const py = particle.y + (pointer.y - 0.5) * particle.z * 30;
      const alpha = 0.18 + Math.sin(time * 0.0015 + particle.phase) * 0.22;
      ctx.beginPath();
      ctx.arc(px, py, particle.r, 0, Math.PI * 2);
      ctx.fillStyle = color(particle.hue, Math.max(0.08, alpha));
      ctx.fill();
    }
  }

  function drawAurora(time) {
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    ribbons.forEach((ribbon, index) => {
      const startY = ribbon.y + (pointer.y - 0.5) * (28 + index * 6);
      const gradient = ctx.createLinearGradient(0, startY - 80, width, startY + 80);
      gradient.addColorStop(0, "rgba(112, 215, 255, 0)");
      gradient.addColorStop(0.35, ribbon.hue === 0 ? "rgba(112, 215, 255, 0.13)" : "rgba(158, 243, 200, 0.1)");
      gradient.addColorStop(0.62, ribbon.hue === 2 ? "rgba(255, 211, 122, 0.12)" : "rgba(138, 96, 255, 0.1)");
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

  function drawFractures(time) {
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    fractures.forEach((fracture, index) => {
      const pulse = Math.max(0, Math.sin(time * 0.0012 + fracture.phase));
      const alpha = 0.08 + pulse * 0.24;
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
      ctx.shadowBlur = 12 + pulse * 26;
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
      streak.addColorStop(1, `rgba(255, 238, 186, ${0.8 * fade})`);
      ctx.strokeStyle = streak;
      ctx.lineWidth = 1.3 + fade * 1.2;
      ctx.beginPath();
      ctx.moveTo(tailX, tailY);
      ctx.lineTo(x, y);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawLens(time) {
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
      ctx.strokeStyle = ring === 0 ? "rgba(255, 211, 122, 0.25)" : "rgba(112, 215, 255, 0.16)";
      ctx.lineWidth = 1.1;
      ctx.stroke();
    }
    ctx.restore();
  }

  function draw(time = 0) {
    pointer.x += (pointer.tx - pointer.x) * 0.06;
    pointer.y += (pointer.ty - pointer.y) * 0.06;
    drawBackground(time);
    drawAurora(time);
    drawParticles(time);
    drawFractures(time);
    drawMeteors(time);
    drawLens(time);
    if (!reduced) requestAnimationFrame(draw);
  }

  window.addEventListener("resize", resize, { passive: true });
  window.addEventListener("pointermove", (event) => {
    pointer.tx = event.clientX / Math.max(1, width);
    pointer.ty = event.clientY / Math.max(1, height);
  }, { passive: true });

  document.querySelectorAll(".portal-card, .orbital-card, .plan-card").forEach((card) => {
    card.addEventListener("pointermove", (event) => {
      const rect = card.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
      const y = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
      card.style.setProperty("--tilt-x", `${(-y * 6).toFixed(2)}deg`);
      card.style.setProperty("--tilt-y", `${(x * 7).toFixed(2)}deg`);
      card.style.setProperty("--glow-x", `${((x + 1) * 50).toFixed(1)}%`);
      card.style.setProperty("--glow-y", `${((y + 1) * 50).toFixed(1)}%`);
    });

    card.addEventListener("pointerleave", () => {
      card.style.setProperty("--tilt-x", "0deg");
      card.style.setProperty("--tilt-y", "0deg");
      card.style.setProperty("--glow-x", "50%");
      card.style.setProperty("--glow-y", "50%");
    });
  });

  resize();
  draw();
})();
