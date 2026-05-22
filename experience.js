(() => {
  const canvas = document.querySelector("#aetherField");
  if (!canvas) return;

  const ctx = canvas.getContext("2d", { alpha: false });
  const pointer = { x: 0.55, y: 0.35, tx: 0.55, ty: 0.35 };
  const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  const particles = [];
  let width = 0;
  let height = 0;
  let dpr = 1;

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
  }

  function color(hue, alpha) {
    if (hue === "gold") return `rgba(255, 211, 122, ${alpha})`;
    if (hue === "mint") return `rgba(158, 243, 200, ${alpha})`;
    return `rgba(112, 215, 255, ${alpha})`;
  }

  function draw(time = 0) {
    pointer.x += (pointer.tx - pointer.x) * 0.06;
    pointer.y += (pointer.ty - pointer.y) * 0.06;

    const sky = ctx.createLinearGradient(0, 0, width, height);
    sky.addColorStop(0, "#050b17");
    sky.addColorStop(0.48, "#08172a");
    sky.addColorStop(1, "#020408");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);

    const cx = width * (0.74 + (pointer.x - 0.5) * 0.08);
    const cy = height * (0.25 + (pointer.y - 0.5) * 0.08);
    const glow = ctx.createRadialGradient(cx, cy, 8, cx, cy, Math.max(width, height) * 0.72);
    glow.addColorStop(0, "rgba(255, 211, 122, 0.46)");
    glow.addColorStop(0.12, "rgba(112, 215, 255, 0.16)");
    glow.addColorStop(0.52, "rgba(112, 215, 255, 0.04)");
    glow.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);

    for (const particle of particles) {
      const px = particle.x + (pointer.x - 0.5) * particle.z * 44;
      const py = particle.y + (pointer.y - 0.5) * particle.z * 30;
      const alpha = 0.18 + Math.sin(time * 0.0015 + particle.phase) * 0.22;
      ctx.beginPath();
      ctx.arc(px, py, particle.r, 0, Math.PI * 2);
      ctx.fillStyle = color(particle.hue, Math.max(0.08, alpha));
      ctx.fill();
    }

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(time * 0.00005);
    ctx.strokeStyle = "rgba(112, 215, 255, 0.18)";
    ctx.lineWidth = 1.2;
    for (let index = 0; index < 5; index += 1) {
      ctx.beginPath();
      ctx.ellipse(0, 0, width * (0.18 + index * 0.055), height * (0.08 + index * 0.024), index * 0.2, 0, Math.PI * 1.7);
      ctx.stroke();
    }
    ctx.restore();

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
