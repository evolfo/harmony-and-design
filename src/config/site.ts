/**
 * Central configuration for site-wide constants
 */

export const siteConfig = {
  name: 'Harmony & Design',
  legalName: 'Harmony and Design Inc',
  url: 'https://harmonyand.design',
  email: 'angelo@harmonyand.design',
  defaultOgImage: '/images/portfolio/tourpro.jpg',

  nav: {
    services: '/#services',
    process: '/#process',
    work: '/#work',
    about: '/about',
  },

  pages: {
    about: '/about',
    privacy: '/privacy',
    webDevelopment: '/services/web-development',
    musicComposition: '/services/music-composition',
    tourpro: '/work/tourpro',
  }
} as const;
