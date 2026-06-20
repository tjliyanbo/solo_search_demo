import { ArrowRight, BadgeCheck, Binary, ScanSearch, Waypoints } from 'lucide-react'

import { getCell, type AlgorithmFrame, type MazeRows, type Position, type SolverSummary } from '@/utils/mazeSolver'

type AlgorithmPanelProps = {
  title: 'BFS' | 'DFS'
  subtitle: string
  modeHint: string
  maze: MazeRows
  frame: AlgorithmFrame
  frameIndex: number
  totalFrames: number
  summary: SolverSummary
}

export default function AlgorithmPanel({
  title,
  subtitle,
  modeHint,
  maze,
  frame,
  frameIndex,
  totalFrames,
  summary,
}: AlgorithmPanelProps) {
  const visitedSet = toPositionSet(frame.visited)
  const frontierSet = toPositionSet(frame.frontier)
  const pathSet = toPositionSet(frame.path)
  const accentClassName =
    title === 'BFS'
      ? 'from-cyan-300/20 via-cyan-200/8 to-blue-400/14'
      : 'from-fuchsia-300/18 via-violet-300/10 to-purple-400/16'
  const currentLabel = frame.current ? `(${frame.current.row + 1}, ${frame.current.col + 1})` : '待启动'

  return (
    <section className={`rounded-[32px] border border-white/10 bg-gradient-to-br ${accentClassName} p-5 shadow-[0_24px_80px_rgba(5,10,30,0.35)] backdrop-blur-xl`}>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.08] px-3 py-1 text-xs uppercase tracking-[0.25em] text-slate-200">
            {title === 'BFS' ? <Waypoints size={14} /> : <Binary size={14} />}
            {title}
          </div>
          <h3 className="mt-4 font-title text-3xl text-slate-50">{subtitle}</h3>
          <p className="mt-2 max-w-xl text-sm leading-6 text-slate-300">{modeHint}</p>
        </div>

        <div className="rounded-3xl border border-white/10 bg-slate-950/[0.45] px-4 py-3 text-sm text-slate-300">
          <p className="text-xs uppercase tracking-[0.25em] text-slate-500">当前帧</p>
          <p className="mt-2 text-lg font-semibold text-white">
            {frameIndex + 1}
            <span className="mx-2 text-slate-500">/</span>
            {totalFrames}
          </p>
        </div>
      </div>

      <div className="mt-6 grid gap-4 xl:grid-cols-[1.18fr_0.82fr]">
        <div className="rounded-[28px] border border-white/10 bg-slate-950/[0.55] p-4">
          <div className="grid grid-cols-8 gap-2">
            {maze.flatMap((row, rowIndex) =>
              row.split('').map((_, colIndex) => {
                const position = { row: rowIndex, col: colIndex }
                const cell = getCell(maze, position)
                const isVisited = visitedSet.has(toKey(position))
                const isFrontier = frontierSet.has(toKey(position))
                const isPath = pathSet.has(toKey(position))
                const isCurrent = frame.current ? toKey(frame.current) === toKey(position) : false

                return (
                  <div
                    key={toKey(position)}
                    className={`algorithm-cell ${resolveCellClassName({
                      cell,
                      isVisited,
                      isFrontier,
                      isPath,
                      isCurrent,
                      title,
                    })}`}
                  >
                    <span>{cell === 'S' ? 'S' : cell === 'E' ? 'E' : ''}</span>
                  </div>
                )
              }),
            )}
          </div>
        </div>

        <div className="grid gap-3">
          <MetricCard
            icon={ScanSearch}
            label="当前探索"
            value={currentLabel}
            helper={frame.phase === 'path' || frame.phase === 'done' ? '正在回溯并高亮最终路径' : '高亮位置代表此刻正在处理的格子'}
          />
          <MetricCard
            icon={ArrowRight}
            label="前沿规模"
            value={`${frame.frontier.length} 个待探索节点`}
            helper={title === 'BFS' ? '队列让 BFS 一圈一圈向外扩散' : '栈让 DFS 优先沿一条通路不断下探'}
          />
          <MetricCard
            icon={BadgeCheck}
            label="访问统计"
            value={`${frame.visited.length} / ${summary.visitedCount} 个已访问`}
            helper={summary.found ? '搜索结束后会展示完整路径和对比结论' : '当前迷宫未找到可达终点'}
          />
        </div>
      </div>
    </section>
  )
}

type MetricCardProps = {
  icon: typeof ScanSearch
  label: string
  value: string
  helper: string
}

function MetricCard({ icon: Icon, label, value, helper }: MetricCardProps) {
  return (
    <div className="rounded-[28px] border border-white/10 bg-white/[0.06] p-4">
      <div className="flex items-center gap-3 text-slate-200">
        <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-white/10 text-cyan-100">
          <Icon size={18} />
        </span>
        <div>
          <p className="text-xs uppercase tracking-[0.24em] text-slate-500">{label}</p>
          <p className="mt-1 text-lg font-semibold text-white">{value}</p>
        </div>
      </div>
      <p className="mt-3 text-sm leading-6 text-slate-400">{helper}</p>
    </div>
  )
}

function resolveCellClassName({
  cell,
  isVisited,
  isFrontier,
  isPath,
  isCurrent,
  title,
}: {
  cell: string
  isVisited: boolean
  isFrontier: boolean
  isPath: boolean
  isCurrent: boolean
  title: 'BFS' | 'DFS'
}): string {
  if (cell === '#') {
    return 'algorithm-cell-wall'
  }

  if (cell === 'S') {
    return 'algorithm-cell-start'
  }

  if (cell === 'E') {
    return 'algorithm-cell-end'
  }

  if (isPath) {
    return title === 'BFS' ? 'algorithm-cell-bfs-path' : 'algorithm-cell-dfs-path'
  }

  if (isCurrent) {
    return title === 'BFS' ? 'algorithm-cell-bfs-current' : 'algorithm-cell-dfs-current'
  }

  if (isFrontier) {
    return 'algorithm-cell-frontier'
  }

  if (isVisited) {
    return title === 'BFS' ? 'algorithm-cell-bfs-visited' : 'algorithm-cell-dfs-visited'
  }

  return 'algorithm-cell-empty'
}

function toPositionSet(positions: Position[]): Set<string> {
  return new Set(positions.map(toKey))
}

function toKey(position: Position): string {
  return `${position.row},${position.col}`
}
