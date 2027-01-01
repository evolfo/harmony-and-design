import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import test from 'node:test'

// Inspect the deterministic static HTML emitted by Astro, not hydrated UI or production.
const origin = 'https://harmonyand.design'
const dist = 'dist'
const sitemap = readFileSync(join(dist, 'sitemap.xml'), 'utf8')
const routes = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1])
const htmlPath = (path) => join(dist, path.replace(/^\/+|\/+$/g, ''), 'index.html')
const pageHtml = (path) => readFileSync(htmlPath(path), 'utf8')
const decode = (value) => value?.replace(/&(?:amp|#0*38|#x0*26);/gi, '&').replace(/&(?:quot|#0*34|#x0*22);/gi, '"').replace(/&(?:apos|#0*39|#x0*27);/gi, "'")
const attr = (tag, key) => decode(tag.match(new RegExp(`(?:^|\\s)${key}="([^"]*)"`))?.[1])
const tags = (html, name) => [...html.matchAll(new RegExp(`<${name}(?=\\s|>)[^>]*>`, 'gi'))].map((match) => match[0])
const meta = (html, key) => attr(tags(html, 'meta').find((tag) => attr(tag, 'name') === key || attr(tag, 'property') === key) ?? '', 'content')
const graph = (html) => JSON.parse(html.match(/<script[^>]+type="application\/ld\+json"[^>]*>(.*?)<\/script>/s)?.[1] ?? '{}')['@graph']
const existing = readdirSync(dist, { recursive: true }).map(String).filter((path) => path.endsWith('index.html')).map((path) => path === 'index.html' ? '/' : `/${path.replace(/\/index\.html$/, '')}`)

test('all rendered pages are represented exactly once by canonical sitemap URLs', () => {
  assert.equal(new Set(routes).size, routes.length)
  const paths = routes.map((url) => new URL(url).pathname)
  assert.deepEqual([...paths].sort(), existing.sort())
  const robots = readFileSync(join(dist, 'robots.txt'), 'utf8')
  assert.match(robots, /Allow:\s*\//)
  assert.match(robots, /Sitemap:\s*https:\/\/harmonyand\.design\/sitemap\.xml/)
  assert.doesNotMatch(robots, /Disallow:\s*\//)
})

test('every page exposes distinct metadata, one H1, consistent canonical and valid linked schema', () => {
  const titles = new Set()
  const descriptions = new Set()
  for (const route of routes) {
    const url = new URL(route)
    assert.equal(url.origin, origin)
    assert.equal(url.hash, '')
    const html = pageHtml(url.pathname)
    const canonical = tags(html, 'link').filter((tag) => attr(tag, 'rel') === 'canonical')
    assert.equal(canonical.length, 1, route)
    assert.equal(attr(canonical[0], 'href'), route)
    assert.equal(meta(html, 'og:url'), route)
    const title = decode(html.match(/<title>([^<]+)<\/title>/)?.[1])
    const description = meta(html, 'description')
    assert.ok(title && !titles.has(title), route)
    assert.ok(description && !descriptions.has(description), route)
    assert.equal(meta(html, 'og:title'), title)
    assert.equal(meta(html, 'og:description'), description)
    titles.add(title); descriptions.add(description)
    assert.equal(tags(html, 'h1').length, 1, route)
    assert.doesNotMatch(meta(html, 'robots') ?? '', /noindex/i)
    const image = meta(html, 'og:image')
    if (image) {
      const imageUrl = new URL(image)
      assert.equal(imageUrl.origin, origin)
      assert.ok(existsSync(join(dist, imageUrl.pathname.replace(/^\//, ''))), image)
      assert.equal(meta(html, 'twitter:image'), image)
      assert.ok(meta(html, 'og:image:alt'), route)
    }
    const entities = graph(html)
    const ids = entities.map((entity) => entity['@id'])
    assert.equal(new Set(ids).size, ids.length, route)
    assert.equal(entities.filter((entity) => entity['@type'] === 'Organization').length, 1, route)
    assert.equal(entities.find((entity) => entity['@id'] === `${route}#webpage`)?.url, route)
    for (const entity of entities) {
      for (const key of ['publisher', 'provider', 'creator', 'mainEntity', 'isPartOf', 'breadcrumb']) {
        const ref = entity[key]?.['@id']
        if (ref) assert.ok(ids.includes(ref), `${route} ${key} references absent ${ref}`)
      }
    }
  }
})

test('internal HTML links and fragments resolve and every sitemap page is reachable from home', () => {
  const linksByRoute = new Map()
  for (const route of routes) {
    const html = pageHtml(new URL(route).pathname)
    const links = []
    for (const tag of tags(html, 'a')) {
      const href = attr(tag, 'href')
      if (!href || /^(mailto:|tel:)/i.test(href)) continue
      const url = new URL(href, route)
      if (url.origin !== origin) continue
      const target = `${origin}${url.pathname}`
      assert.ok(routes.includes(target), `${route} links to ${href} absent in sitemap`)
      if (url.hash) {
        const targetHtml = pageHtml(url.pathname)
        assert.ok(targetHtml.includes(`id="${decodeURIComponent(url.hash.slice(1))}"`), `${route} has broken fragment ${href}`)
      }
      links.push(target)
    }
    linksByRoute.set(route, links)
  }
  const pending = [`${origin}/`]
  const visited = new Set()
  while (pending.length) {
    const next = pending.pop()
    if (visited.has(next)) continue
    visited.add(next)
    pending.push(...linksByRoute.get(next))
  }
  assert.deepEqual([...visited].sort(), [...routes].sort())
})

test('web service exposes buyer-oriented content and preserves existing contact and music paths', () => {
  const path = '/services/web-development'
  const route = `${origin}${path}`
  assert.ok(routes.includes(route))
  assert.equal(routes.length, 5)
  assert.match(pageHtml('/'), /href="mailto:info@tourpro\.app\?subject=Music%20project"/)
  assert.match(pageHtml('/about'), /href="mailto:info@tourpro\.app\?subject=Music%20project"/)
  const web = pageHtml(path)
  for (const phrase of ['Marketing websites and landing pages', 'Custom React and Next.js web applications', 'Content-led websites with Astro', 'Website redesign and frontend quality', 'What should I share when asking for a quote?']) {
    assert.ok(web.includes(phrase), phrase)
  }
  const service = graph(web).find((entity) => entity['@type'] === 'Service')
  assert.equal(service.url, route)
  assert.equal(service.provider['@id'], `${origin}/#organization`)
  assert.equal(graph(web).find((entity) => entity['@id'] === `${route}#webpage`).mainEntity['@id'], service['@id'])
  assert.match(web, /href="mailto:info@tourpro\.app\?subject=Web%20project"/)
  assert.equal(graph(pageHtml('/about')).find((entity) => entity['@type'] === 'AboutPage').mainEntity['@id'], `${origin}/#organization`)
})


test('web service presents the published portfolio with clear, crawlable project links', () => {
  const web = pageHtml('/services/web-development')
  const work = web.match(/<h2[^>]*>Selected web work<\/h2>([\s\S]*?)<\/section>/)?.[1]
  assert.ok(work, 'Selected web work must be present in the static HTML')
  const links = [...work.matchAll(/<a(?=\s|>)[^>]*>([\s\S]*?)<\/a>/g)].map((match) => ({
    href: attr(match[0].match(/<a[^>]*>/)[0], 'href'),
    label: decode(match[1].replace(/<[^>]+>/g, '').trim()),
  }))
  assert.deepEqual(links, [
    { href: '/work/tourpro', label: 'Read the TourPro case study' },
    { href: 'https://www.tourpro.app/', label: 'Visit TourPro' },
    { href: 'https://www.wireshark.org/', label: 'Visit Wireshark.org' },
    { href: 'https://goclarityconnect.com/', label: 'Visit Clarity' },
    { href: 'https://foodofloverecords.com/', label: 'Visit Food of Love Records' },
  ])
  const clarityDescription = 'An operations platform for skilled nursing facilities, bringing morning meetings, follow-ups, compliance scheduling, and family education into one place.'
  assert.ok(pageHtml('/').includes(clarityDescription), 'Clarity must retain the existing published context')
  assert.ok(work.includes(clarityDescription), 'Clarity proof must be visible on the web service page')
  const clarityImage = tags(work, 'img').find((tag) => attr(tag, 'src') === '/images/portfolio/clarity.jpg')
  assert.ok(clarityImage)
  assert.equal(attr(clarityImage, 'alt'), 'Clarity website showing the daily briefing for skilled nursing staff')
  assert.equal(attr(clarityImage, 'loading'), 'lazy')
  assert.equal(attr(clarityImage, 'width'), '1280')
  assert.equal(attr(clarityImage, 'height'), '800')
  const source = tags(work, 'source').find((tag) => attr(tag, 'srcset')?.includes('/images/portfolio/clarity-'))
  assert.equal(attr(source ?? '', 'srcset'), '/images/portfolio/clarity-320.webp 320w, /images/portfolio/clarity-640.webp 640w, /images/portfolio/clarity-1100.webp 1100w')
  for (const asset of ['clarity.jpg', 'clarity-320.webp', 'clarity-640.webp', 'clarity-1100.webp']) {
    assert.ok(existsSync(join(dist, 'images/portfolio', asset)), asset)
  }
})

test('homepage introduction keeps both studio disciplines and the two clear visitor actions', () => {
  const home = pageHtml('/')
  const hero = home.match(/<section[^>]*aria-labelledby="studio-hero-title"[^>]*>([\s\S]*?)<\/section>/)?.[1]
  assert.ok(hero, 'Homepage introduction must be a named region')
  const heading = hero.match(/<h1[^>]*id="studio-hero-title"[^>]*>([\s\S]*?)<\/h1>/)?.[1]
  assert.equal(decode(heading?.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()), 'Websites, software & original music')
  assert.deepEqual(tags(hero, 'a').map((tag) => attr(tag, 'href')), ['#work', 'mailto:info@tourpro.app'])
  assert.match(hero, /View selected work/)
  assert.match(hero, /Start a conversation/)
  assert.doesNotMatch(hero, /(?:animate-float|animate-pulse-slow|animate-fade-in-up|bg-clip-text)/)
})

test('About project links name their destinations and the TourPro case study retains its actions', () => {
  const anchors = (html) => [...html.matchAll(/<a(?=\s|>)([^>]*)>([\s\S]*?)<\/a>/gi)].map(([, attributes, content]) => ({
    href: attr(attributes, 'href'),
    name: attr(attributes, 'aria-label') ?? decode(content.replace(/<span[^>]*aria-hidden="true"[^>]*>[\s\S]*?<\/span>/g, '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()),
  }))
  const about = anchors(pageHtml('/about'))
  const projectLinks = about.filter((link) => ['https://www.wireshark.org/', 'https://orcd.co/memoire', 'https://foodofloverecords.com/'].includes(link.href))
  assert.deepEqual(projectLinks, [
    { href: 'https://www.wireshark.org/', name: 'Visit Wireshark.org' },
    { href: 'https://orcd.co/memoire', name: 'Listen to Memoire' },
    { href: 'https://foodofloverecords.com/', name: 'Visit Food of Love Records' },
  ])
  assert.ok(about.some((link) => link.href === '/work/tourpro' && link.name === 'Case study: TourPro'))
  const work = anchors(pageHtml('/work/tourpro'))
  for (const expected of [
    { href: 'https://www.tourpro.app/', name: 'Visit TourPro' },
    { href: 'https://www.tourpro.app/pricing', name: 'See current plans and pricing' },
    { href: 'https://apps.apple.com/us/app/tourpro-mobile/id6759233330', name: 'View TourPro on the App Store' },
    { href: 'https://play.google.com/store/apps/details?id=app.tourpro.mobile', name: 'View TourPro on Google Play' },
    { href: 'https://www.tourpro.app/about', name: "Read TourPro's About page" },
  ]) assert.ok(work.some((link) => link.href === expected.href && link.name === expected.name), expected.name)
})
