import { siteConfig } from './site'

export interface BreadcrumbItem {
  name: string
  path: string
}

const breadcrumbsByPath: Record<string, BreadcrumbItem[]> = {
  [siteConfig.pages.about]: [
    { name: 'Home', path: '/' },
    { name: 'About', path: siteConfig.pages.about },
  ],
  [siteConfig.pages.webDevelopment]: [
    { name: 'Home', path: '/' },
    { name: 'Services', path: siteConfig.nav.services },
    { name: 'Web design and development', path: siteConfig.pages.webDevelopment },
  ],
  [siteConfig.pages.musicComposition]: [
    { name: 'Home', path: '/' },
    { name: 'Services', path: siteConfig.nav.services },
    { name: 'Music composition', path: siteConfig.pages.musicComposition },
  ],
  [siteConfig.pages.tourpro]: [
    { name: 'Home', path: '/' },
    { name: 'Selected work', path: siteConfig.nav.work },
    { name: 'TourPro case study', path: siteConfig.pages.tourpro },
  ],
  [siteConfig.pages.privacy]: [
    { name: 'Home', path: '/' },
    { name: 'Privacy policy', path: siteConfig.pages.privacy },
  ],
}

export function getBreadcrumbs(path: string): BreadcrumbItem[] {
  const normalizedPath = path.replace(/\/+$/, '') || '/'
  return breadcrumbsByPath[normalizedPath] ?? []
}
