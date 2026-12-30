import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdir, mkdtemp, readdir, readFile, rm, symlink, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

const script = fileURLToPath(new URL('../skills/krate-migration/scripts/inspect.mjs', import.meta.url))

async function fixture(t, pkg) {
  const root = await mkdtemp(join(tmpdir(), 'migration-test-'))
  t.after(() => rm(root, { recursive: true, force: true }))
  const write = (file, body) => writeFile(join(root, file), body)
  const run = () => spawnSync(process.execPath, [script, root], { encoding: 'utf8', timeout: 10000 })
  await write('package.json', JSON.stringify(pkg))
  return { root, write, run }
}

test('counts regular source files without evaluating config or changing the project', async t => {
  const pkg = { name: 'next', dependencies: { vue: '3', pinia: '3' }, devDependencies: { vite: '5' } }
  const { root, write, run } = await fixture(t, pkg)
  await mkdir(join(root, 'src/dist'), { recursive: true })
  await write('vite.config.ts', 'throw Error("do not run")')
  await write('src/Home.vue', '<style lang="scss"></style>')
  await write('src/tokens.sass', '')
  await write('src/main.scss', '')
  await write('src/dist/Bundle.vue', '')
  await symlink(join(root, 'src'), join(root, 'src/cycle'), 'junction')
  const files = () => readdir(root, { recursive: true, withFileTypes: true }).then(
    items => items.map(item => join(item.parentPath, item.name)).sort()
  )
  const before = await files()
  const result = run()
  assert.equal(result.status, 0, result.stderr)
  const data = JSON.parse(result.stdout)
  assert.equal(data.review, 'vue-vite')
  assert.equal(data.counts.vue, 1)
  assert.equal(data.counts.sass, 2)
  assert.deepEqual(data.configs, ['vite.config.ts'])
  assert.deepEqual(await files(), before)
  assert.equal(await readFile(join(root, 'package.json'), 'utf8'), JSON.stringify(pkg))
})

test('distinguishes conflicting signals, React, config-only Next and unknown projects', async t => {
  const { write, run } = await fixture(t, { dependencies: { vue: '3', vite: '5', next: '15' } })
  const inspect = () => JSON.parse(run().stdout)
  assert.equal(inspect().review, 'mixed-next-and-vue')
  assert.equal(inspect().src, 'absent')
  await write('package.json', JSON.stringify({ dependencies: { react: '19', vite: '5' } }))
  assert.equal(inspect().review, 'react-vite')
  await write('package.json', '{"name":"next"}')
  assert.equal(inspect().review, 'manual')
  await write('next.config.mjs', '')
  assert.equal(inspect().review, 'next')
})

test('declines invalid manifests without printing their contents', async t => {
  const { run, write } = await fixture(t, {})
  await write('package.json', 'private-example')
  const result = run()
  assert.notEqual(result.status, 0)
  assert.equal(result.stdout, '')
  assert.doesNotMatch(result.stderr, /private-example/)
})
