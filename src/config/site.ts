/**
 * Central configuration for site-wide constants
 */

export const siteConfig = {
  name: 'Harmony & Design',
  email: 'harmony-and-design@proton.me',

  links: {
    github: '#',
    linkedin: '#',
    soundcloud: '#',
  },

  nav: {
    services: '#services',
    process: '#process',
    work: '#work',
  },

  pages: {
    privacy: '/privacy',
    terms: '#',
  }
} as const;
