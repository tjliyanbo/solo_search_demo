import { BarChart3, Compass, GitCompareArrows, Trophy } from 'lucide-react'

import type { SolverSummary } from '@/utils/mazeSolver'

type SummaryBoardProps = {
  bfs: SolverSummary
  dfs: SolverSummary
}

export default function SummaryBoard({ bfs, dfs }: SummaryBoardProps) {
  const winner = bfs.pathLength <= dfs.pathLength ? 'BFS' : 'DFS'
  const visitGap = bfs.visitedCount - dfs.visitedCount

  return (
    <section className="rounded-[32px] border border-white/10 bg-white/[0.06] p-6 shadow-[0_24px_80px_rgba(5,10,30,0.25)] backdrop-blur-xl">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.35em] text-cyan-200/70">结论看板</p>
          <h2 className="mt-2 font-title text-3xl text-white">最短路径、访问范围与搜索风格一眼看清</h2>
        </div>
        <p className="max-w-2xl text-sm leading-6 text-slate-300">
          BFS 使用队列分层推进，保证第一次抵达终点时拿到最短路径；DFS 使用栈式深潜策略，可能更早形成一条可行解，但不保证它最短。
        </p>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-4">
        <SummaryCard
          icon={Trophy}
          label="本轮最短路径"
          value={winner}
          helper={winner === 'BFS' ? 'BFS 在当前案例中给出更短或相同的解。' : '该迷宫中 DFS 恰好也找到了最短解。'}
        />
        <SummaryCard
          icon={Compass}
          label="路径长度"
          value={`BFS ${bfs.pathLength} 步 / DFS ${dfs.pathLength} 步`}
          helper="数字越小，代表从起点走到终点所需移动次数越少。"
        />
        <SummaryCard
          icon={BarChart3}
          label="访问节点"
          value={`BFS ${bfs.visitedCount} / DFS ${dfs.visitedCount}`}
          helper={visitGap > 0 ? 'BFS 为了保证最短路径，通常会覆盖更大范围。' : 'DFS 在该案例中也访问了大量节点。'}
        />
        <SummaryCard
          icon={GitCompareArrows}
          label="最短性保证"
          value={bfs.guaranteesShortestPath ? 'BFS 保证最短' : 'DFS 不保证最短'}
          helper={dfs.isShortest ? '本次 DFS 恰好找到最短路径，但这不是算法保证。' : '本次 DFS 找到的是一条可行路径，不一定最短。'}
        />
      </div>
    </section>
  )
}

type SummaryCardProps = {
  icon: typeof Trophy
  label: string
  value: string
  helper: string
}

function SummaryCard({ icon: Icon, label, value, helper }: SummaryCardProps) {
  return (
    <article className="rounded-[28px] border border-white/10 bg-slate-950/[0.42] p-5">
      <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-white/[0.08] text-cyan-100">
        <Icon size={22} />
      </span>
      <p className="mt-4 text-xs uppercase tracking-[0.26em] text-slate-500">{label}</p>
      <p className="mt-2 text-xl font-semibold text-white">{value}</p>
      <p className="mt-3 text-sm leading-6 text-slate-400">{helper}</p>
    </article>
  )
}
