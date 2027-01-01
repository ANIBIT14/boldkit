// scripts/indexnow.ts: submit every sitemap URL to IndexNow (Bing, Yandex, Seznam, Naver…).
// Run after a deploy: `bun run indexnow`. The key file public/<KEY>.txt must be live first.
import { getAllRoutes, SITE_URL } from '../src/config/routes-meta.js'

const KEY = '833e9a887893f676f86ea8a401bf6f18'
const urlList = getAllRoutes().map((r) => r.meta.canonical)

const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({
    host: new URL(SITE_URL).host,
    key: KEY,
    keyLocation: `${SITE_URL}/${KEY}.txt`,
    urlList,
  }),
})
console.log(`IndexNow: ${res.status} ${res.statusText} (${urlList.length} URLs)`)
if (!res.ok) {
  console.error(await res.text())
  process.exit(1)
}
