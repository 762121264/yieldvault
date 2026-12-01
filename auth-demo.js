import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.120.0';

const statusEl = document.querySelector('#auth-status');
const form = document.querySelector('#auth-form');
const signupButton = document.querySelector('#signup-btn');
const signoutButton = document.querySelector('#signout-btn');
const accountPanel = document.querySelector('#account-panel');
const accountEmail = document.querySelector('#account-email');

const projectUrl = window.YIELDVAULT_SUPABASE_URL;
const publishableKey = window.YIELDVAULT_SUPABASE_PUBLISHABLE_KEY;
const configured = typeof projectUrl === 'string'
  && /^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(projectUrl)
  && typeof publishableKey === 'string'
  && publishableKey.startsWith('sb_publishable_')
  && !publishableKey.includes('REPLACE_WITH');

function status(message) {
  statusEl.textContent = message;
}

function setSignedIn(user) {
  const signedIn = Boolean(user);
  accountPanel.hidden = !signedIn;
  signoutButton.hidden = !signedIn;
  signupButton.hidden = signedIn;
  document.querySelector('#signin-btn').hidden = signedIn;
  accountEmail.textContent = signedIn ? user.email : '';
  if (signedIn) status('Signed in successfully. This is a test account only.');
}

if (!configured) {
  status('Setup required: copy supabase-config.example.js to supabase-config.js and enter your project URL and publishable key. No authentication request has been sent.');
  form.addEventListener('submit', event => event.preventDefault());
  signupButton.disabled = true;
  document.querySelector('#signin-btn').disabled = true;
  signoutButton.disabled = true;
} else {
  const supabase = createClient(projectUrl, publishableKey, {
    auth: { autoRefreshToken: true, persistSession: true, detectSessionInUrl: true }
  });

  async function getCredentials() {
    const email = document.querySelector('#email').value.trim();
    const password = document.querySelector('#password').value;
    if (!email || password.length < 8) throw new Error('Enter a valid email and a password of at least 8 characters.');
    return { email, password };
  }

  signupButton.addEventListener('click', async () => {
    try {
      signupButton.disabled = true;
      status('Creating test account…');
      const { email, password } = await getCredentials();
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: window.location.href.split('#')[0] }
      });
      if (error) throw error;
      if (data.session) setSignedIn(data.user);
      else status('Account request received. Check the email inbox for the confirmation link, then return here to sign in.');
    } catch (error) {
      status(error.message || 'Could not create the account. Check the configuration and try again.');
    } finally {
      signupButton.disabled = false;
    }
  });

  form.addEventListener('submit', async event => {
    event.preventDefault();
    try {
      document.querySelector('#signin-btn').disabled = true;
      status('Signing in…');
      const { email, password } = await getCredentials();
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      setSignedIn(data.user);
    } catch (error) {
      status(error.message || 'Sign-in failed. Check the details and try again.');
    } finally {
      document.querySelector('#signin-btn').disabled = false;
    }
  });

  signoutButton.addEventListener('click', async () => {
    signoutButton.disabled = true;
    const { error } = await supabase.auth.signOut();
    if (error) status(error.message);
    else {
      setSignedIn(null);
      status('Signed out.');
    }
    signoutButton.disabled = false;
  });

  supabase.auth.onAuthStateChange((_event, session) => {
    setSignedIn(session?.user ?? null);
  });

  const { data: { user }, error } = await supabase.auth.getUser();
  if (error && error.name !== 'AuthSessionMissingError') status('No active session. Create a test account or sign in.');
  else if (user) setSignedIn(user);
  else status('Ready. Create a test account or sign in.');
}
