const DEFAULT_TALLY_FORM_ID = "kb6DX6";
const TALLY_FORM_ID = import.meta.env.VITE_TALLY_FORM_ID || DEFAULT_TALLY_FORM_ID;

export function getFeedbackEmbedUrl(formId = TALLY_FORM_ID) {
  const encodedFormId = encodeURIComponent(formId.trim());
  return `https://tally.so/embed/${encodedFormId}?alignLeft=1&hideTitle=1&transparentBackground=1`;
}

export function getFeedbackPublicUrl(formId = TALLY_FORM_ID) {
  return `https://tally.so/r/${encodeURIComponent(formId.trim())}`;
}

export function bindFeedbackForm() {
  const dialog = document.getElementById("feedback-modal");
  const openButton = document.getElementById("feedback-btn");
  const closeButton = document.getElementById("close-feedback");
  const iframe = document.getElementById("feedback-form-frame");
  const fallbackLink = document.getElementById("feedback-form-link");

  if (!dialog || !openButton || !closeButton || !iframe || !fallbackLink) return;

  fallbackLink.href = getFeedbackPublicUrl();

  openButton.addEventListener("click", () => {
    document.getElementById("account-menu").open = false;
    if (!iframe.src) iframe.src = getFeedbackEmbedUrl();
    dialog.showModal();
  });

  closeButton.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
}
