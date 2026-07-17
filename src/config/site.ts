/**
 * Central configuration for site-wide constants
 */

export const siteConfig = {
  name: 'Harmony & Design',
  email: 'angelo@harmonyand.design',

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
