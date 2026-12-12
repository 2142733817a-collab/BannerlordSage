import { afterEach, expect, test } from 'bun:test'
import { mkdtempSync, mkdirSync, realpathSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, parse, resolve, sep } from 'node:path'
import { listDirectory } from '../tools/list-directory'
import { readFile } from '../tools/read-file'
import { PathSandbox } from './path-sandbox'

const fixtures: string[] = []

afterEach(() => {
  for (const fixture of fixtures.splice(0)) {
    if (!resolve(fixture).startsWith(resolve(tmpdir()) + sep)) throw new Error('Unexpected cleanup path')
    rmSync(fixture, { recursive: true, force: true })
  }
})

function createFixture() {
  const fixture = mkdtempSync(join(tmpdir(), 'bannerlordsage-sandbox-'))
  fixtures.push(fixture)
  const base = join(fixture, 'assets')
  const outside = join(fixture, 'outside')
  mkdirSync(join(base, '..allowed'), { recursive: true })
  mkdirSync(outside)
  writeFileSync(join(base, '..allowed', 'inside.txt'), 'inside marker')
  writeFileSync(join(outside, 'secret.txt'), 'outside marker')
  return { base, outside, sandbox: new PathSandbox(base) }
}

test('accepts paths within the root, including names beginning with two dots', async () => {
  const { base, sandbox } = createFixture()
  const file = join(base, '..allowed', 'inside.txt')
  expect(sandbox.validateAndResolve('')).toBe(realpathSync(base))
  expect(sandbox.validateAndResolve(file)).toBe(realpathSync(file))
  expect((await readFile(sandbox, join('..allowed', 'inside.txt'))).content[0].text).toContain('inside marker')
})

test('rejects parent traversal and paths outside the root', async () => {
  const { base, outside, sandbox } = createFixture()
  expect(() => sandbox.validateAndResolve(join('..', 'outside', 'secret.txt'))).toThrow('Path escapes')
  expect(() => sandbox.validateAndResolve(join(outside, 'secret.txt'))).toThrow('Path escapes')
  expect(() => sandbox.validateAndResolve(`${base}-sibling`)).toThrow('Path escapes')
  await expect(readFile(sandbox, join('..', 'outside', 'secret.txt'))).rejects.toThrow()
})

test('rejects Windows paths on another drive before attempting filesystem access', () => {
  if (process.platform !== 'win32') return
  const { base, sandbox } = createFixture()
  const currentDrive = parse(base).root.slice(0, 1).toUpperCase()
  const otherDrive = currentDrive === 'Z' ? 'Y' : 'Z'
  expect(() => sandbox.validateAndResolve(`${otherDrive}:\\outside\\secret.txt`)).toThrow('Path escapes')
  expect(() => sandbox.validateAndResolve('\\\\example-server\\share\\secret.txt')).toThrow('Path escapes')
})

test('allows links within the root but rejects directory links leading outside', async () => {
  const { base, outside, sandbox } = createFixture()
  symlinkSync(join(base, '..allowed'), join(base, 'safe-link'), 'junction')
  symlinkSync(outside, join(base, 'escape-link'), 'junction')
  expect((await readFile(sandbox, join('safe-link', 'inside.txt'))).content[0].text).toContain('inside marker')
  expect(() => sandbox.validateAndResolve(join('escape-link', 'secret.txt'))).toThrow('Path escapes')
  await expect(readFile(sandbox, join('escape-link', 'secret.txt'))).rejects.toThrow()
  await expect(listDirectory(sandbox, 'escape-link')).rejects.toThrow()
})

test('accepts a sandbox root that is itself a directory link', async () => {
  const { base } = createFixture()
  const linkedBase = `${base}-link`
  symlinkSync(base, linkedBase, 'junction')
  const sandbox = new PathSandbox(linkedBase)
  expect((await readFile(sandbox, join('..allowed', 'inside.txt'))).content[0].text).toContain('inside marker')
})
