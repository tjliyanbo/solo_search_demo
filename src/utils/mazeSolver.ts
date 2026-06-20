export type MazeSymbol = 'S' | 'E' | '#' | '.'

export type MazeRows = string[]

export type Position = {
  row: number
  col: number
}

export type AlgorithmFrame = {
  current: Position | null
  visited: Position[]
  frontier: Position[]
  path: Position[]
  done: boolean
  phase: 'idle' | 'search' | 'path' | 'done'
}

export type SolverSummary = {
  found: boolean
  pathLength: number
  visitedCount: number
  isShortest: boolean
  guaranteesShortestPath: boolean
}

export type SolverResult = {
  name: 'BFS' | 'DFS'
  frames: AlgorithmFrame[]
  summary: SolverSummary
}

export type MazeScenario = {
  id: string
  name: string
  description: string
  rows: MazeRows
}

type SearchBundle = {
  maze: MazeRows
  bfs: SolverResult
  dfs: SolverResult
}

const BFS_ORDER: Position[] = [
  { row: 0, col: 1 },
  { row: 1, col: 0 },
  { row: 0, col: -1 },
  { row: -1, col: 0 },
]

const DFS_ORDER: Position[] = [
  { row: 1, col: 0 },
  { row: 0, col: 1 },
  { row: -1, col: 0 },
  { row: 0, col: -1 },
]

export const MAZE_SCENARIOS: MazeScenario[] = [
  {
    id: 'lab-a',
    name: '案例 A',
    description: 'BFS 很快沿最短通道逼近终点，DFS 则会先向下深入一条更长的支路。',
    rows: [
      'S.#...##',
      '...#....',
      '....##..',
      '..##....',
      '........',
      '...#.#..',
      '...#...#',
      '..#....E',
    ],
  },
  {
    id: 'lab-b',
    name: '案例 B',
    description: '开放区域更多，BFS 呈现明显的层层扩散，DFS 的路径更像一次试探性的深潜。',
    rows: [
      'S.##.#..',
      '...#...#',
      '.......#',
      '...#....',
      '.#...#..',
      '.....#..',
      '.#..#...',
      '....##.E',
    ],
  },
]

export function buildSearchBundle(mazeRows: MazeRows): SearchBundle {
  const bfs = solveWithBfs(mazeRows)
  const dfs = solveWithDfs(mazeRows, bfs.summary.pathLength)

  return {
    maze: mazeRows,
    bfs,
    dfs,
  }
}

export function getCell(mazeRows: MazeRows, position: Position): MazeSymbol {
  return mazeRows[position.row][position.col] as MazeSymbol
}

export function findMarker(mazeRows: MazeRows, marker: 'S' | 'E'): Position {
  for (let row = 0; row < mazeRows.length; row += 1) {
    for (let col = 0; col < mazeRows[row].length; col += 1) {
      if (mazeRows[row][col] === marker) {
        return { row, col }
      }
    }
  }

  throw new Error(`Marker ${marker} not found in maze`)
}

function solveWithBfs(mazeRows: MazeRows): SolverResult {
  const start = findMarker(mazeRows, 'S')
  const end = findMarker(mazeRows, 'E')
  const queue: Position[] = [start]
  const visited = new Set<string>([toKey(start)])
  const previous = new Map<string, string>()
  const frames: AlgorithmFrame[] = [
    createFrame({
      frontier: [start],
      visited: [start],
      phase: 'idle',
    }),
  ]

  while (queue.length > 0) {
    const current = queue.shift() as Position

    if (!isSamePosition(current, end)) {
      for (const neighbor of getNeighbors(mazeRows, current, BFS_ORDER)) {
        const neighborKey = toKey(neighbor)

        if (!visited.has(neighborKey)) {
          visited.add(neighborKey)
          previous.set(neighborKey, toKey(current))
          queue.push(neighbor)
        }
      }
    }

    frames.push(
      createFrame({
        current,
        frontier: [...queue],
        visited: positionArrayFromKeys(visited),
        phase: 'search',
      }),
    )

    if (isSamePosition(current, end)) {
      const fullPath = reconstructPath(previous, start, end)

      for (let index = 1; index <= fullPath.length; index += 1) {
        frames.push(
          createFrame({
            current: end,
            visited: positionArrayFromKeys(visited),
            path: fullPath.slice(0, index),
            phase: index === fullPath.length ? 'done' : 'path',
            done: index === fullPath.length,
          }),
        )
      }

      return {
        name: 'BFS',
        frames,
        summary: {
          found: true,
          pathLength: fullPath.length - 1,
          visitedCount: visited.size,
          isShortest: true,
          guaranteesShortestPath: true,
        },
      }
    }
  }

  return {
    name: 'BFS',
    frames: [
      ...frames,
      createFrame({
        visited: positionArrayFromKeys(visited),
        phase: 'done',
        done: true,
      }),
    ],
    summary: {
      found: false,
      pathLength: 0,
      visitedCount: visited.size,
      isShortest: false,
      guaranteesShortestPath: true,
    },
  }
}

function solveWithDfs(mazeRows: MazeRows, shortestLength: number): SolverResult {
  const start = findMarker(mazeRows, 'S')
  const end = findMarker(mazeRows, 'E')
  const stack: Array<{ position: Position; path: Position[] }> = [{ position: start, path: [start] }]
  const visited = new Set<string>()
  const frames: AlgorithmFrame[] = [
    createFrame({
      frontier: [start],
      visited: [start],
      path: [start],
      phase: 'idle',
    }),
  ]

  while (stack.length > 0) {
    const item = stack.pop() as { position: Position; path: Position[] }
    const currentKey = toKey(item.position)

    if (visited.has(currentKey)) {
      continue
    }

    visited.add(currentKey)

    if (!isSamePosition(item.position, end)) {
      const neighbors = getNeighbors(mazeRows, item.position, DFS_ORDER)

      for (let index = neighbors.length - 1; index >= 0; index -= 1) {
        const neighbor = neighbors[index]
        const neighborKey = toKey(neighbor)

        if (!visited.has(neighborKey)) {
          stack.push({
            position: neighbor,
            path: [...item.path, neighbor],
          })
        }
      }
    }

    frames.push(
      createFrame({
        current: item.position,
        frontier: stack.map((entry) => entry.position),
        visited: positionArrayFromKeys(visited),
        path: item.path,
        phase: isSamePosition(item.position, end) ? 'path' : 'search',
      }),
    )

    if (isSamePosition(item.position, end)) {
      for (let index = 1; index <= item.path.length; index += 1) {
        frames.push(
          createFrame({
            current: end,
            visited: positionArrayFromKeys(visited),
            path: item.path.slice(0, index),
            phase: index === item.path.length ? 'done' : 'path',
            done: index === item.path.length,
          }),
        )
      }

      return {
        name: 'DFS',
        frames,
        summary: {
          found: true,
          pathLength: item.path.length - 1,
          visitedCount: visited.size,
          isShortest: item.path.length - 1 === shortestLength,
          guaranteesShortestPath: false,
        },
      }
    }
  }

  return {
    name: 'DFS',
    frames: [
      ...frames,
      createFrame({
        visited: positionArrayFromKeys(visited),
        phase: 'done',
        done: true,
      }),
    ],
    summary: {
      found: false,
      pathLength: 0,
      visitedCount: visited.size,
      isShortest: false,
      guaranteesShortestPath: false,
    },
  }
}

function reconstructPath(previous: Map<string, string>, start: Position, end: Position): Position[] {
  const path: Position[] = []
  let currentKey: string | undefined = toKey(end)

  while (currentKey) {
    path.push(fromKey(currentKey))

    if (currentKey === toKey(start)) {
      break
    }

    currentKey = previous.get(currentKey)
  }

  return path.reverse()
}

function getNeighbors(mazeRows: MazeRows, position: Position, directions: Position[]): Position[] {
  return directions
    .map((direction) => ({
      row: position.row + direction.row,
      col: position.col + direction.col,
    }))
    .filter((candidate) => isWalkable(mazeRows, candidate))
}

function isWalkable(mazeRows: MazeRows, position: Position): boolean {
  const withinRows = position.row >= 0 && position.row < mazeRows.length
  const withinCols = position.col >= 0 && position.col < mazeRows[0].length

  if (!withinRows || !withinCols) {
    return false
  }

  return getCell(mazeRows, position) !== '#'
}

function createFrame(partial: Partial<AlgorithmFrame>): AlgorithmFrame {
  return {
    current: null,
    visited: [],
    frontier: [],
    path: [],
    done: false,
    phase: 'search',
    ...partial,
  }
}

function positionArrayFromKeys(keys: Iterable<string>): Position[] {
  return [...keys].map(fromKey)
}

function toKey(position: Position): string {
  return `${position.row},${position.col}`
}

function fromKey(key: string): Position {
  const [row, col] = key.split(',').map(Number)
  return { row, col }
}

function isSamePosition(left: Position, right: Position): boolean {
  return left.row === right.row && left.col === right.col
}
