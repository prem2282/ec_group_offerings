document.addEventListener("DOMContentLoaded", () => {
  setupImageFallbacks();
  setupCopyPrompts();
  setupDownloads();
});

function setupImageFallbacks() {
  document.querySelectorAll(".ig-photo img").forEach((img) => {
    const fallback =
      img.getAttribute("data-fallback") ||
      "assets/img/infographics/_placeholder.svg";
    const src = img.getAttribute("src") || "";
    const match = src.match(/^(.*\/)(\d{2})\.(png|jpg|jpeg|webp)$/i);
    if (!match) {
      img.addEventListener("error", () => {
        img.src = fallback;
      });
      return;
    }

    const folder = match[1];
    const id = match[2];
    const candidates = [
      `${folder}${id}.png`,
      `${folder}${id}.jpg`,
      `${folder}${id}.jpeg`,
      `${folder}${id}.webp`,
      fallback,
    ];
    let index = Math.max(0, candidates.findIndex((c) => c === src));

    const tryLoad = (i) => {
      if (i >= candidates.length) return;
      img.onerror = () => tryLoad(i + 1);
      img.onload = () => {
        img.onerror = null;
      };
      img.src = candidates[i];
    };

    img.onerror = () => tryLoad(index + 1);
    if (img.complete && img.naturalWidth === 0) tryLoad(index + 1);
  });
}

function setupCopyPrompts() {
  document.querySelectorAll("[data-copy-prompt]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const id = btn.getAttribute("data-copy-prompt");
      const el = document.getElementById(`prompt-${id}`);
      if (!el) return;
      try {
        await navigator.clipboard.writeText(el.value);
        const prev = btn.textContent;
        btn.textContent = "Copied";
        setTimeout(() => {
          btn.textContent = prev;
        }, 1600);
      } catch (err) {
        el.hidden = false;
        el.style.cssText =
          "display:block;width:100%;min-height:6rem;margin:0.5rem 0;font-size:0.75rem;";
        el.select();
        btn.textContent = "Select & copy below";
      }
    });
  });
}

function setupDownloads() {
  document.querySelectorAll("[data-download]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const id = btn.getAttribute("data-download");
      const card = document.getElementById(`capture-${id}`);
      const unit = document.getElementById(`card-${id}`);
      if (!card) return;

      if (location.protocol === "file:") {
        alert(
          "PNG export needs a local web server (browsers block canvas export from file://).\n\nIn Terminal:\n  cd ec_group_offerings && python3 -m http.server 8080\nThen open http://localhost:8080/infographics.html"
        );
        return;
      }

      const prev = btn.textContent;
      btn.disabled = true;
      btn.textContent = "Rendering…";

      let host = null;

      try {
        if (document.fonts && document.fonts.ready) await document.fonts.ready;
        await waitImages(card);

        // Capture from a fixed-width off-screen clone (avoids clipping / overlap bugs)
        host = document.getElementById("ig-capture-root");
        if (!host) {
          host = document.createElement("div");
          host.id = "ig-capture-root";
          document.body.appendChild(host);
        }
        host.innerHTML = "";

        const clone = card.cloneNode(true);
        clone.id = `capture-clone-${id}`;
        clone.classList.add("is-capturing");
        clone.style.width = "540px";
        clone.style.maxWidth = "540px";
        clone.style.margin = "0";
        clone.style.boxShadow = "none";
        host.appendChild(clone);

        // Re-point images in clone to data URLs
        await inlineImagesAsDataUrls(clone);
        await waitImages(clone);

        // Let layout settle
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));

        const slug = (unit && unit.dataset.slug) || id;
        const filename = `ec-group-datasoft-${slug}.png`;
        const width = 540;
        const height = Math.ceil(clone.scrollHeight);

        let dataUrl = null;
        let lastErr = null;

        if (window.htmlToImage && typeof window.htmlToImage.toPng === "function") {
          try {
            dataUrl = await window.htmlToImage.toPng(clone, {
              cacheBust: true,
              pixelRatio: 2,
              width,
              height,
              backgroundColor: "#ffffff",
              style: {
                width: `${width}px`,
                height: `${height}px`,
                transform: "none",
                margin: "0",
              },
            });
          } catch (err) {
            lastErr = err;
            console.warn("html-to-image failed", err);
          }
        }

        if (!dataUrl && typeof html2canvas === "function") {
          try {
            const canvas = await html2canvas(clone, {
              backgroundColor: "#ffffff",
              scale: 2,
              width,
              height,
              windowWidth: width,
              windowHeight: height,
              useCORS: true,
              allowTaint: false,
              imageTimeout: 15000,
              logging: false,
            });
            dataUrl = canvas.toDataURL("image/png");
          } catch (err) {
            lastErr = err;
            console.warn("html2canvas failed", err);
          }
        }

        if (!dataUrl) throw lastErr || new Error("No export library available");
        downloadDataUrl(dataUrl, filename);
      } catch (err) {
        console.error(err);
        alert(
          "Could not export PNG.\n\n" +
            (err && err.message ? err.message + "\n\n" : "") +
            "Serve over http:\n  cd ec_group_offerings && python3 -m http.server 8080\n" +
            "Then open http://localhost:8080/infographics.html"
        );
      } finally {
        if (host) host.innerHTML = "";
        btn.disabled = false;
        btn.textContent = prev;
      }
    });
  });
}

function downloadDataUrl(dataUrl, filename) {
  const link = document.createElement("a");
  link.download = filename;
  link.href = dataUrl;
  document.body.appendChild(link);
  link.click();
  link.remove();
}

function waitImages(root) {
  const imgs = [...root.querySelectorAll("img")];
  return Promise.all(
    imgs.map(
      (img) =>
        new Promise((resolve) => {
          if (img.complete && img.naturalWidth > 0) return resolve();
          img.addEventListener("load", resolve, { once: true });
          img.addEventListener("error", resolve, { once: true });
          setTimeout(resolve, 3000);
        })
    )
  );
}

async function inlineImagesAsDataUrls(root) {
  const imgs = [...root.querySelectorAll("img")];
  for (const img of imgs) {
    if (!img.src || img.src.startsWith("data:")) continue;
    try {
      const dataUrl = await fetchAsDataUrl(img.currentSrc || img.src);
      img.src = dataUrl;
      await new Promise((resolve) => {
        if (img.complete && img.naturalWidth > 0) return resolve();
        img.addEventListener("load", resolve, { once: true });
        img.addEventListener("error", resolve, { once: true });
        setTimeout(resolve, 2000);
      });
    } catch (err) {
      console.warn("Could not inline image", img.src, err);
    }
  }
}

async function fetchAsDataUrl(url) {
  const res = await fetch(url, { cache: "force-cache" });
  if (!res.ok) throw new Error(`Failed to fetch ${url}`);
  const blob = await res.blob();
  return await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}
