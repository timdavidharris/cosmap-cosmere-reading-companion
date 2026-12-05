const DEFAULT_TALLY_FORM_ID = "kb6DX6";
const TALLY_FORM_ID = import.meta.env.VITE_TALLY_FORM_ID || DEFAULT_TALLY_FORM_ID;

export function getFeedbackEmbedUrl(formId = TALLY_FORM_ID) {
  const encodedFormId = encodeURIComponent(formId.trim());
  return `https://tally.so/embed/${encodedFormId}?alignLeft=1&hideTitle=1&transparentBackground=1&dynamicHeight=1`;
}

export function bindFeedbackForm() {
  const dialog = document.getElementById("feedback-modal");
  const openButton = document.getElementById("feedback-btn");
  const closeButton = document.getElementById("close-feedback");
  const iframe = document.getElementById("feedback-form-frame");

  if (!dialog || !openButton || !closeButton || !iframe) return;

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
