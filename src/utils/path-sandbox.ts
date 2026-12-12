import { realpathSync } from 'node:fs'
import { isAbsolute, relative, resolve, sep } from 'node:path'
import { root } from './env'

export class PathSandbox {
  readonly #basePath: string

  constructor(basePath: string) {
    this.#basePath = isAbsolute(basePath) ? resolve(basePath) : resolve(root, basePath)
  }

  validateAndResolve(relativePath: string): string {
    const fullPath = resolve(this.#basePath, relativePath)
    if (!isWithinRoot(this.#basePath, fullPath)) {
      throw new Error(`Path escapes the sandbox root: "${relativePath}"`)
    }

    // Check the filesystem paths as well as the lexical paths, so links and
    // Windows junctions cannot redirect a read outside the sandbox.
    const realBasePath = realpathSync(this.#basePath)
    const realFullPath = realpathSync(fullPath)
    if (!isWithinRoot(realBasePath, realFullPath)) {
      throw new Error(`Path escapes the sandbox root: "${relativePath}"`)
    }

    return realFullPath
  }

  get basePath(): string {
    return this.#basePath
  }
}

function isWithinRoot(basePath: string, candidatePath: string): boolean {
  const rel = relative(basePath, candidatePath)
  return rel !== '..' && !rel.startsWith(`..${sep}`) && !isAbsolute(rel)
}
