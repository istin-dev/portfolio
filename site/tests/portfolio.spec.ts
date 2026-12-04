import { expect, test } from '@playwright/test'

const SECTIONS = ['hero', 'about', 'experience', 'skills', 'projects', 'contact']

test('renders every section with no console errors and screenshots each', async ({ page }, info) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))

  await page.goto('/')
  await expect(page.locator('.loader')).toBeHidden({ timeout: 60_000 })
  await expect(page.locator('canvas')).toBeVisible()
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Istin B')
  await page.waitForTimeout(3200) // particle intro
  await page.screenshot({ path: `screenshots/${info.project.name}-hero.png` })

  for (const id of SECTIONS.slice(1)) {
    await page.locator(`#${id}`).scrollIntoViewIfNeeded()
    await page.evaluate((id) => document.getElementById(id)!.scrollIntoView({ block: 'start' }), id)
    await page.waitForTimeout(1600)
    await page.screenshot({ path: `screenshots/${info.project.name}-${id}.png` })
  }

  // mid-way through the pinned horizontal project scroll
  await page.evaluate(() => {
    const el = document.getElementById('projects')!
    window.scrollTo(0, el.offsetTop + el.offsetHeight * 0.45)
  })
  await page.waitForTimeout(1600)
  await page.screenshot({ path: `screenshots/${info.project.name}-projects-mid.png` })

  expect(errors).toEqual([])
})

test('external links point to the right profiles', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('a[href="https://www.linkedin.com/in/istinb/"]').first()).toBeAttached()
  await expect(page.locator('a[href="https://vilha.in"]')).toBeAttached()
  await expect(page.locator('a[href="https://github.com/istin-dev"]').first()).toBeAttached()
})

test('no horizontal overflow', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('.loader')).toBeHidden({ timeout: 60_000 })
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
  expect(overflow).toBeLessThanOrEqual(1)
})
