// A local source inventory for planning, independent of the installed Krate CLI.
import { lstat, readFile, readdir } from 'node:fs/promises'
import { join, extname } from 'node:path'

const excluded = new Set(['node_modules', 'dist', '.git', '.krate', '.next'])
const frameworks = ['next', 'vue', 'vite', 'pinia', 'vue-router', 'react', 'react-router-dom']
const manifest = 'package.json'

async function inspect(root) {
  const metadata = join(root, manifest)
  if (!(await lstat(metadata)).isFile()) throw Error('Expected a regular package.json')
  const pkg = JSON.parse(await readFile(metadata, 'utf8'))
  const has = (section, key) => {
    const value = pkg?.[section]
    return value && typeof value === 'object' && Object.hasOwn(value, key)
  }
  const deps = frameworks.filter(key => has('dependencies', key) || has('devDependencies', key))
  const files = await readdir(root, { withFileTypes: true })
  const configs = files.filter(f => f.isFile() && /^(next|vite)\.config\.[cm]?[jt]s$/.test(f.name))
    .map(f => f.name).sort()
  const next = deps.includes('next') || has('peerDependencies', 'next') ||
    has('optionalDependencies', 'next') || configs.some(f => f.startsWith('next.'))
  const vue = deps.includes('vue') && deps.includes('vite')
  let review = 'manual'
  if (next && vue) review = 'mixed-next-and-vue'
  else if (next) review = 'next'
  else if (vue) review = 'vue-vite'
  else if (deps.includes('react') && deps.includes('vite')) review = 'react-vite'

  const src = files.find(f => f.name === 'src')
  const counts = { vue: 0, sass: 0, ts: 0, tsx: 0, js: 0, jsx: 0, css: 0 }
  const dirs = src?.isDirectory() ? [join(root, 'src')] : []
  while (dirs.length) {
    const dir = dirs.pop()
    for (const entry of await readdir(dir, { withFileTypes: true })) {
      if (entry.isDirectory() && !excluded.has(entry.name)) dirs.push(join(dir, entry.name))
      if (!entry.isFile()) continue
      const ext = extname(entry.name).slice(1)
      const key = ext === 'scss' ? 'sass' : ext
      if (Object.hasOwn(counts, key)) counts[key]++
    }
  }
  return {
    review, dependencies: deps, configs,
    src: src?.isDirectory() ? 'scanned' : src ? 'skipped' : 'absent',
    counts, scope: 'Regular files under src only. Review custom roots, inline styles and plugins separately.'
  }
}

try {
  if (process.argv.length !== 3) throw Error('Usage: node inspect.mjs <application-directory>')
  console.log(JSON.stringify(await inspect(process.argv[2]), null, 2))
} catch (error) {
  console.error(error instanceof SyntaxError ? 'Invalid package.json' : error.message)
  process.exitCode = 1
}
