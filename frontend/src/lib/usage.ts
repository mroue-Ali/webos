import type { ContainerUsage } from '../api/types'

export interface AppMemory {
  /** Compose project name; null groups containers started without Docker Compose. */
  project: string | null
  memory: number
  containers: number
}

/** Running containers' memory, added up per compose project, heaviest first. */
export function memoryByApp(usage: ContainerUsage[]): AppMemory[] {
  const apps = new Map<string | null, AppMemory>()
  for (const c of usage) {
    const app = apps.get(c.project) ?? { project: c.project, memory: 0, containers: 0 }
    app.memory += c.memory_used
    app.containers += 1
    apps.set(c.project, app)
  }
  return [...apps.values()].sort((a, b) => b.memory - a.memory)
}
