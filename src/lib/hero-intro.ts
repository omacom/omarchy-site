/** Remembers, for the session, that the home page's intro has played. */
export const HERO_INTRO_SEEN = 'omarchy-intro-seen'

/**
 * Runs in the head, before the first paint: the hero's text is in the
 * server's HTML, so an intro decided any later takes away a headline that
 * is already showing. The home page marks the intro seen once it mounts.
 */
export const heroIntroInitScript = `(function(){try{if(!sessionStorage.getItem('${HERO_INTRO_SEEN}'))document.documentElement.classList.add('hero-intro')}catch(e){}})()`
