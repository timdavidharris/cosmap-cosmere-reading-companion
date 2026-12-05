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
  const settingsDialog = document.getElementById("settings-modal");
  const openButtons = [
    document.getElementById("feedback-btn"),
    document.getElementById("settings-feedback-btn"),
  ].filter(Boolean);
  const closeButton = document.getElementById("close-feedback");
  const settingsButton = document.getElementById("settings-btn");
  const closeSettingsButton = document.getElementById("close-settings");
  const iframe = document.getElementById("feedback-form-frame");
  const fallbackLink = document.getElementById("feedback-form-link");

  if (!dialog || !closeButton || !iframe || !fallbackLink) return;

  fallbackLink.href = getFeedbackPublicUrl();

  const openFeedback = () => {
    document.getElementById("account-menu").open = false;
    if (settingsDialog?.open) settingsDialog.close();
    if (!iframe.src) iframe.src = getFeedbackEmbedUrl();
    dialog.showModal();
  };

  openButtons.forEach((button) => button.addEventListener("click", openFeedback));

  settingsButton?.addEventListener("click", () => {
    document.getElementById("account-menu").open = false;
    settingsDialog?.showModal();
  });

  closeSettingsButton?.addEventListener("click", () => settingsDialog?.close());
  settingsDialog?.addEventListener("click", (event) => {
    if (event.target === settingsDialog) settingsDialog.close();
  });

  closeButton.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
}
