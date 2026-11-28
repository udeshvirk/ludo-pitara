// Which host this build is for. `vite build --mode itch` produces the
// itch.io upload (relative paths, no service worker); every other build is
// the GitHub Pages PWA.
export const IS_ITCH = import.meta.env.MODE === 'itch';

// The installable app lives on the main site; itch players are sent there.
export const SITE_URL = 'https://udeshvirk.github.io/ludo-pitara/';
