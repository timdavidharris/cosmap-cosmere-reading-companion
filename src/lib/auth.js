import { isSupabaseConfigured, supabase } from "./supabase.js";
import { setActiveUserId } from "./storage.js";

const signInButton = () => document.getElementById("google-sign-in");
const signOutButton = () => document.getElementById("sign-out");
const accountLabel = () => document.getElementById("account-label");
const authMessage = () => document.getElementById("auth-message");

function showMessage(message, isError = false) {
  const element = authMessage();
  if (!element) return;
  element.textContent = message;
  element.hidden = !message;
  element.classList.toggle("is-error", isError);
}

function renderAuth(session) {
  const user = session?.user;
  signInButton().hidden = Boolean(user);
  signOutButton().hidden = !user;
  accountLabel().textContent = user ? `Signed in as ${user.email || "Google account"}` : "Not signed in";
  if (user) showMessage("");
}

export async function initializeAuth(onSession) {
  if (!isSupabaseConfigured) {
    renderAuth(null);
    signInButton().disabled = true;
    showMessage("Google sign-in isn't configured yet. Add Supabase environment variables and finish provider setup.");
    return;
  }

  signInButton().disabled = false;
  let lastSyncedUserId = null;
  supabase.auth.onAuthStateChange((_event, session) => {
    setActiveUserId(session?.user?.id ?? null);
    renderAuth(session);
    const user = session?.user;
    if (user && user.id !== lastSyncedUserId) {
      lastSyncedUserId = user.id;
      Promise.resolve().then(() => onSession(user));
    }
    if (!user) lastSyncedUserId = null;
  });

  const { data, error } = await supabase.auth.getSession();
  if (error) showMessage("Couldn't restore your sign-in session. Please refresh and try again.", true);
  setActiveUserId(data?.session?.user?.id ?? null);
  renderAuth(data?.session ?? null);
  if (data?.session?.user) {
    lastSyncedUserId = data.session.user.id;
    await onSession(data.session.user);
  }

  signInButton().addEventListener("click", async () => {
    signInButton().disabled = true;
    showMessage("Redirecting to Google…");
    const { error: signInError } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: window.location.origin },
    });
    if (signInError) {
      showMessage(signInError.message || "Google sign-in couldn't be started.", true);
      signInButton().disabled = false;
    }
  });

  signOutButton().addEventListener("click", async () => {
    signOutButton().disabled = true;
    const { error: signOutError } = await supabase.auth.signOut();
    if (signOutError) showMessage(signOutError.message || "Sign-out failed.", true);
    signOutButton().disabled = false;
  });
}
