import { state } from "../state.js";
import { getShareProgressData } from "../lib/shareProgress.js";
import { createShareProgressImage } from "../lib/shareImage.js";

function getCurrentTheme() {
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

function downloadBlob(blob) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "my-cosmere-reading-journey.png";
  document.body.append(link);
  link.click();
  link.remove();
  // Give the browser time to consume the object URL before releasing it.
  // Revoking synchronously can race download handling in some browsers.
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function bindShareProgress() {
  const trigger = document.getElementById("share-progress-trigger");
  const dialog = document.getElementById("share-progress-dialog");
  const closeButton = document.getElementById("share-progress-close");
  const preview = document.getElementById("share-progress-preview");
  const includeCurrent = document.getElementById("share-progress-current");
  const includeExtras = document.getElementById("share-progress-extras");
  const displayNameInput = document.getElementById("share-progress-name");
  const downloadButton = document.getElementById("share-progress-download");
  const shareButton = document.getElementById("share-progress-share");
  const status = document.getElementById("share-progress-status");

  if (!trigger || !dialog || !closeButton || !preview || !includeCurrent || !includeExtras || !displayNameInput
    || !downloadButton || !shareButton || !status || trigger.dataset.shareProgressBound === "true") return;

  trigger.dataset.shareProgressBound = "true";
  let imageBlob = null;
  let previewUrl = null;
  let generation = 0;

  const setBusy = (busy) => {
    downloadButton.disabled = busy || !imageBlob;
    shareButton.disabled = busy || !imageBlob;
    includeCurrent.disabled = busy;
    includeExtras.disabled = busy;
    preview.setAttribute("aria-busy", String(busy));
    if (busy) status.textContent = "Preparing your reading journey image…";
  };

  const releasePreview = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    previewUrl = null;
    preview.removeAttribute("src");
    preview.hidden = true;
  };

  const generatePreview = async () => {
    const requestId = ++generation;
    imageBlob = null;
    setBusy(true);
    releasePreview();
    try {
      const data = getShareProgressData({
        completedWorkIds: state.completed,
        readingWorkIds: state.readingIds,
        includeCurrentlyReading: includeCurrent.checked,
        includeExtras: includeExtras.checked,
      });
      const blob = await createShareProgressImage(data, {
        theme: getCurrentTheme(),
        includeCurrentlyReading: includeCurrent.checked,
        includeExtras: includeExtras.checked,
        displayName: displayNameInput.value,
      });
      if (requestId !== generation) return;
      imageBlob = blob;
      previewUrl = URL.createObjectURL(blob);
      preview.src = previewUrl;
      preview.hidden = false;
      status.textContent = "Preview ready. This is the exact PNG that will be shared or downloaded.";
    } catch {
      if (requestId !== generation) return;
      status.textContent = "The preview couldn't be generated in this browser. Please try again.";
    } finally {
      if (requestId === generation) setBusy(false);
    }
  };

  trigger.addEventListener("click", () => {
    if (!dialog.open) dialog.showModal();
    void generatePreview();
  });

  includeCurrent.addEventListener("change", () => {
    if (dialog.open) void generatePreview();
  });
  includeExtras.addEventListener("change", () => {
    if (dialog.open) void generatePreview();
  });
  // Wait until the reader finishes editing the optional name before regenerating.
  displayNameInput.addEventListener("change", () => {
    if (dialog.open) void generatePreview();
  });

  downloadButton.addEventListener("click", () => {
    if (!imageBlob) return;
    downloadBlob(imageBlob);
    status.textContent = "Your PNG download has started.";
  });

  shareButton.addEventListener("click", async () => {
    if (!imageBlob) return;
    const file = new File([imageBlob], "my-cosmere-reading-journey.png", { type: "image/png" });
    if (typeof navigator.share !== "function" || typeof navigator.canShare !== "function"
      || !navigator.canShare({ files: [file] })) {
      downloadBlob(imageBlob);
      status.textContent = "File sharing isn't available here, so your PNG download has started.";
      return;
    }

    try {
      await navigator.share({
        files: [file],
        title: "My Cosmere Reading Journey",
        text: "My personal Cosmere reading journey, made with The CosMap.",
      });
      status.textContent = "Your reading journey was shared.";
    } catch (error) {
      if (error?.name !== "AbortError") {
        status.textContent = "Sharing wasn't available. You can still download the PNG.";
      }
    }
  });

  closeButton.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener("close", () => {
    generation += 1;
    imageBlob = null;
    displayNameInput.value = "";
    releasePreview();
    status.textContent = "";
    trigger.focus();
  });
}
