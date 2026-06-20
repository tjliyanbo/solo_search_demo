import { describe, expect, it } from 'vitest'

import { MAZE_SCENARIOS, buildSearchBundle, type Position } from '@/utils/mazeSolver'

describe('mazeSolver', () => {
  it('ensures BFS path is not longer than DFS path in teaching scenarios', () => {
    for (const scenario of MAZE_SCENARIOS) {
      const result = buildSearchBundle(scenario.rows)

      expect(result.bfs.summary.found).toBe(true)
      expect(result.dfs.summary.found).toBe(true)
      expect(result.bfs.summary.pathLength).toBeLessThanOrEqual(result.dfs.summary.pathLength)
      expect(result.bfs.summary.guaranteesShortestPath).toBe(true)
      expect(result.dfs.summary.guaranteesShortestPath).toBe(false)
    }
  })

  it('generates contiguous BFS path frames', () => {
    const result = buildSearchBundle(MAZE_SCENARIOS[0].rows)
    const finalFrame = result.bfs.frames[result.bfs.frames.length - 1]

    expect(finalFrame.done).toBe(true)
    expect(finalFrame.path.length - 1).toBe(result.bfs.summary.pathLength)

    for (let index = 1; index < finalFrame.path.length; index += 1) {
      expect(isAdjacent(finalFrame.path[index - 1], finalFrame.path[index])).toBe(true)
    }
  })

  it('keeps DFS final path connected even when it is longer', () => {
    const result = buildSearchBundle(MAZE_SCENARIOS[1].rows)
    const finalFrame = result.dfs.frames[result.dfs.frames.length - 1]

    expect(finalFrame.done).toBe(true)
    expect(finalFrame.path.length - 1).toBe(result.dfs.summary.pathLength)

    for (let index = 1; index < finalFrame.path.length; index += 1) {
      expect(isAdjacent(finalFrame.path[index - 1], finalFrame.path[index])).toBe(true)
    }
  })
})

function isAdjacent(left: Position, right: Position): boolean {
  return Math.abs(left.row - right.row) + Math.abs(left.col - right.col) === 1
}
