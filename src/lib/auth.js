import { isSupabaseConfigured, supabase } from "./supabase.js";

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
  accountLabel().textContent = user
    ? `Signed in as ${user.email || "Google account"}`
    : "Not signed in";
  if (user) showMessage("");
}

export async function initializeAuth() {
  if (!isSupabaseConfigured) {
    renderAuth(null);
    showMessage("Sign-in setup is incomplete. Add the Supabase environment variables to enable Google sign-in.");
    signInButton().disabled = true;
    return;
  }

  signInButton().disabled = false;
  supabase.auth.onAuthStateChange((_event, session) => renderAuth(session));

  const { data, error } = await supabase.auth.getSession();
  if (error) {
    showMessage("Couldn't restore your sign-in session. Please refresh and try again.", true);
  }
  renderAuth(data?.session ?? null);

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
