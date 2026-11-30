// The API's cookies are httpOnly, so the page cannot see them. This flag remembers that someone
// signed in on this browser, so anonymous visitors don't pay for a /me request that would fail.
const KEY = 'shopnest-session';

export const hasSessionHint = () => {
  try {
    return localStorage.getItem(KEY) === '1';
  } catch {
    return false;
  }
};

export const setSessionHint = (signedIn: boolean) => {
  try {
    if (signedIn) localStorage.setItem(KEY, '1');
    else localStorage.removeItem(KEY);
  } catch {
    // Storage can be unavailable (private mode); the app still works, it just asks /me.
  }
};
