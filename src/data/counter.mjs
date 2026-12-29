// The visit counter. GoatCounter (goatcounter.com) counts the visits and shows where readers came
// from, without cookies. Its script is copied into public/goatcounter.js, so the page runs no code
// from elsewhere; the content security policy (astro.config.mjs) lets only the count itself go out.
// Links handed out (the CVs, LinkedIn) carry their source in ?ref=, which GoatCounter lists as
// where the visit came from.
export const counterOrigin = 'https://slawek.goatcounter.com';
export const counterEndpoint = `${counterOrigin}/count`;
