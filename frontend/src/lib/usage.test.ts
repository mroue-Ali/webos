import { describe, expect, it } from 'vitest'
import type { ContainerUsage } from '../api/types'
import { memoryByApp } from './usage'

const container = (name: string, project: string | null, memory_used: number): ContainerUsage => ({
  id: name,
  name,
  project,
  cpu_percent: 0,
  memory_used,
  memory_limit: 0,
  net_rx: 0,
  net_tx: 0,
})

describe('memoryByApp', () => {
  it('adds up each project and puts the heaviest first', () => {
    const apps = memoryByApp([
      container('shop-web-1', 'shop', 100),
      container('rag-web-1', 'rag', 300),
      container('shop-db-1', 'shop', 150),
      container('rag-db-1', 'rag', 500),
    ])
    expect(apps).toEqual([
      { project: 'rag', memory: 800, containers: 2 },
      { project: 'shop', memory: 250, containers: 2 },
    ])
  })

  it('groups containers without a compose project together', () => {
    const apps = memoryByApp([container('a', null, 10), container('b', null, 5), container('c', 'shop', 1)])
    expect(apps[0]).toEqual({ project: null, memory: 15, containers: 2 })
  })

  it('returns nothing when no container is running', () => {
    expect(memoryByApp([])).toEqual([])
  })
})
