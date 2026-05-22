(() => {
  const DB_NAME = "aetherrift-media-db";
  const DB_VERSION = 1;
  const STORE_NAME = "uploads";
  const archive = document.querySelector("#archivePageList");
  const portfolio = document.querySelector("#portfolioPageList");

  function escapeHtml(value = "") {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function openDb() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: "id" });
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async function records() {
    const db = await openDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readonly");
      const req = tx.objectStore(STORE_NAME).getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error);
      tx.oncomplete = () => db.close();
    });
  }

  function score(record) {
    const analysis = record.analysis || {};
    let value = record.portfolioScore || 46;
    if ((analysis.visualEvidence || []).length > 3) value += 5;
    if (/halo|sundog|meteor|fireball|iridescence|dramatic|rare/i.test(analysis.directAnswer || "")) value += 10;
    return Math.min(100, value);
  }

  function card(record) {
    const url = record.fileBlob ? URL.createObjectURL(record.fileBlob) : "";
    const isVideo = record.fileType?.startsWith("video/");
    const thumb = url
      ? isVideo
        ? `<video src="${url}" muted playsinline preload="metadata"></video>`
        : `<img src="${url}" alt="">`
      : `<span>${isVideo ? "video" : "photo"}</span>`;
    const primary = record.analysis?.classification?.primaryCategory || record.localAnalysis?.skyType || "pending analysis";
    return `
      <article class="media-card">
        <div class="media-thumb">${thumb}</div>
        <div>
          <h3>${escapeHtml(record.fileName || "Untitled sky capture")}</h3>
          <p>${escapeHtml(primary)} | ${escapeHtml(record.fileSize || "")}</p>
          <div class="pill-row">
            <span class="pill">portfolio ${score(record)}/100</span>
            ${record.metadata?.location ? `<span class="pill">${escapeHtml(record.metadata.location)}</span>` : ""}
          </div>
        </div>
      </article>
    `;
  }

  records()
    .then((items) => {
      const sorted = items.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
      if (!sorted.length) return;
      archive.innerHTML = sorted.map(card).join("");
      portfolio.innerHTML = [...sorted].sort((a, b) => score(b) - score(a)).slice(0, 8).map(card).join("");
    })
    .catch(() => {
      archive.innerHTML = `<p class="empty">This browser could not open the local media database.</p>`;
      portfolio.innerHTML = `<p class="empty">Portfolio needs browser database access.</p>`;
    });
})();
