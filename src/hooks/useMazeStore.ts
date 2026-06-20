import { create } from 'zustand'

import {
  MAZE_SCENARIOS,
  buildSearchBundle,
  type MazeRows,
  type SolverResult,
} from '@/utils/mazeSolver'

type MazeState = {
  maze: MazeRows
  mazeIndex: number
  mazeName: string
  mazeDescription: string
  bfs: SolverResult
  dfs: SolverResult
  bfsIndex: number
  dfsIndex: number
  speed: number
  isRunning: boolean
  hasStarted: boolean
  startPlayback: () => void
  pausePlayback: () => void
  resumePlayback: () => void
  resetPlayback: () => void
  setSpeed: (speed: number) => void
  cycleMaze: () => void
  stepPlayback: () => void
}

const initialScenario = MAZE_SCENARIOS[0]
const initialBundle = buildSearchBundle(initialScenario.rows)

export const useMazeStore = create<MazeState>((set) => ({
  maze: initialBundle.maze,
  mazeIndex: 0,
  mazeName: initialScenario.name,
  mazeDescription: initialScenario.description,
  bfs: initialBundle.bfs,
  dfs: initialBundle.dfs,
  bfsIndex: 0,
  dfsIndex: 0,
  speed: 220,
  isRunning: false,
  hasStarted: false,
  startPlayback: () =>
    set((state) => {
      const resetIndices = state.hasStarted
        ? {}
        : {
            bfsIndex: 0,
            dfsIndex: 0,
          }

      return {
        ...resetIndices,
        hasStarted: true,
        isRunning: true,
      }
    }),
  pausePlayback: () =>
    set({
      isRunning: false,
    }),
  resumePlayback: () =>
    set((state) => ({
      hasStarted: true,
      isRunning: true,
      bfsIndex: state.bfsIndex,
      dfsIndex: state.dfsIndex,
    })),
  resetPlayback: () =>
    set({
      bfsIndex: 0,
      dfsIndex: 0,
      isRunning: false,
      hasStarted: false,
    }),
  setSpeed: (speed) =>
    set({
      speed,
    }),
  cycleMaze: () =>
    set((state) => {
      const nextIndex = (state.mazeIndex + 1) % MAZE_SCENARIOS.length
      const nextScenario = MAZE_SCENARIOS[nextIndex]
      const nextBundle = buildSearchBundle(nextScenario.rows)

      return {
        maze: nextBundle.maze,
        mazeIndex: nextIndex,
        mazeName: nextScenario.name,
        mazeDescription: nextScenario.description,
        bfs: nextBundle.bfs,
        dfs: nextBundle.dfs,
        bfsIndex: 0,
        dfsIndex: 0,
        isRunning: false,
        hasStarted: false,
      }
    }),
  stepPlayback: () =>
    set((state) => {
      if (!state.isRunning) {
        return state
      }

      const nextBfsIndex = Math.min(state.bfsIndex + 1, state.bfs.frames.length - 1)
      const nextDfsIndex = Math.min(state.dfsIndex + 1, state.dfs.frames.length - 1)
      const finished =
        nextBfsIndex === state.bfs.frames.length - 1 && nextDfsIndex === state.dfs.frames.length - 1

      return {
        bfsIndex: nextBfsIndex,
        dfsIndex: nextDfsIndex,
        isRunning: !finished,
      }
    }),
}))
