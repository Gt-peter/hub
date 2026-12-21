/**
 * projects.json 의 각 url 을 Playwright(Chromium)로 촬영해 public/thumbnails/{id}.png 로 저장
 *
 *   npm run capture:install          # 최초 1회: Chromium 다운로드
 *   npm run capture                  # 전체 촬영
 *   npm run capture -- --id=foo,bar  # 특정 프로젝트만
 *   npm run capture -- --skip-existing
 */
import { mkdir, readFile, access } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium, type Browser } from 'playwright'
import type { Project } from '../src/types/project.ts'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const DATA_FILE = resolve(ROOT, 'src/data/projects.json')
const OUT_DIR = resolve(ROOT, 'public/thumbnails')

const VIEWPORT = { width: 1280, height: 720 } // 카드 비율 16:9
const NAV_TIMEOUT = 30_000
const SETTLE_MS = 1_500 // 진입 애니메이션이 끝날 시간

const args = process.argv.slice(2)
const onlyIds = args
  .find((a) => a.startsWith('--id='))
  ?.slice('--id='.length)
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean)
const skipExisting = args.includes('--skip-existing')

const exists = (p: string) =>
  access(p).then(
    () => true,
    () => false,
  )

async function capture(browser: Browser, project: Project): Promise<string> {
  const out = resolve(OUT_DIR, `${project.id}.png`)
  if (skipExisting && (await exists(out))) return `skip (exists)`

  const context = await browser.newContext({
    viewport: VIEWPORT,
    deviceScaleFactor: 1,
    colorScheme: 'dark',
    reducedMotion: 'reduce',
  })
  const page = await context.newPage()
  try {
    try {
      await page.goto(project.url, { waitUntil: 'networkidle', timeout: NAV_TIMEOUT })
    } catch {
      // 롱폴링·분석 스크립트 등으로 networkidle 에 도달하지 못하는 사이트 대비
      await page.goto(project.url, { waitUntil: 'load', timeout: NAV_TIMEOUT })
    }
    await page.waitForTimeout(SETTLE_MS)
    await page.screenshot({ path: out, type: 'png' })
    const expected = `/thumbnails/${project.id}.png`
    return project.thumbnail === expected
      ? 'ok'
      : `ok  (참고: projects.json thumbnail 값을 "${expected}" 로 맞추면 이 이미지가 쓰입니다)`
  } finally {
    await context.close()
  }
}

async function main() {
  const projects = JSON.parse(await readFile(DATA_FILE, 'utf8')) as Project[]
  const targets = onlyIds ? projects.filter((p) => onlyIds.includes(p.id)) : projects
  if (targets.length === 0) {
    console.log('촬영할 프로젝트가 없습니다.')
    return
  }

  await mkdir(OUT_DIR, { recursive: true })
  console.log(`📸 ${targets.length}개 프로젝트 촬영 → ${OUT_DIR}\n`)

  const browser = await chromium.launch()
  let failed = 0
  try {
    for (const project of targets) {
      process.stdout.write(`  • ${project.id.padEnd(24)} ${project.url}\n    `)
      try {
        console.log(await capture(browser, project))
      } catch (err) {
        failed++
        console.log(`✗ 실패: ${(err as Error).message.split('\n')[0]}`)
      }
    }
  } finally {
    await browser.close()
  }

  console.log(`\n완료: ${targets.length - failed} 성공 / ${failed} 실패`)
  if (failed) process.exitCode = 1
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
