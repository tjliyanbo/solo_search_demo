import { useEffect } from 'react'
import { Blocks, GitBranchPlus, Route, Sparkles } from 'lucide-react'

import AlgorithmPanel from '@/components/AlgorithmPanel'
import ControlBar from '@/components/ControlBar'
import Legend from '@/components/Legend'
import SummaryBoard from '@/components/SummaryBoard'
import { useMazeStore } from '@/hooks/useMazeStore'

export default function Home() {
  const {
    maze,
    mazeName,
    mazeDescription,
    bfs,
    dfs,
    bfsIndex,
    dfsIndex,
    speed,
    isRunning,
    hasStarted,
    startPlayback,
    pausePlayback,
    resumePlayback,
    resetPlayback,
    cycleMaze,
    setSpeed,
    stepPlayback,
  } = useMazeStore()

  useEffect(() => {
    if (!isRunning) {
      return undefined
    }

    const timerId = window.setInterval(() => {
      stepPlayback()
    }, speed)

    return () => {
      window.clearInterval(timerId)
    }
  }, [isRunning, speed, stepPlayback])

  const bfsFrame = bfs.frames[bfsIndex]
  const dfsFrame = dfs.frames[dfsIndex]

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#060816] text-slate-100">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(74,222,128,0.14),_transparent_28%),radial-gradient(circle_at_top_right,_rgba(34,211,238,0.18),_transparent_24%),radial-gradient(circle_at_center,_rgba(168,85,247,0.14),_transparent_38%)]" />
      <div className="pointer-events-none absolute inset-0 opacity-25 [background-image:linear-gradient(rgba(125,211,252,0.08)_1px,transparent_1px),linear-gradient(90deg,rgba(125,211,252,0.08)_1px,transparent_1px)] [background-size:36px_36px]" />

      <div className="relative mx-auto flex w-full max-w-[1440px] flex-col gap-6 px-4 py-6 md:px-8 md:py-8 xl:px-10">
        <section className="rounded-[36px] border border-white/10 bg-white/[0.06] px-6 py-8 shadow-[0_24px_80px_rgba(4,9,30,0.5)] backdrop-blur-xl md:px-8 md:py-10">
          <div className="grid gap-8 xl:grid-cols-[1.18fr_0.82fr]">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-300/8 px-4 py-2 text-xs uppercase tracking-[0.32em] text-cyan-100">
                <Sparkles size={14} />
                8 x 8 Maze Search Lab
              </div>
              <h1 className="mt-6 max-w-4xl font-title text-4xl leading-tight text-white md:text-6xl">
                用一张网页，动态看懂
                <span className="mx-3 text-cyan-200">BFS</span>
                与
                <span className="mx-3 text-fuchsia-200">DFS</span>
                的本质差异
              </h1>
              <p className="mt-5 max-w-3xl text-base leading-8 text-slate-300 md:text-lg">
                左侧是层层扩散的广度优先搜索，右侧是不断深潜并回退的深度优先搜索。你可以暂停、继续、重置，也可以切换迷宫观察不同地形下的搜索行为。
              </p>

              <div className="mt-6 grid gap-4 md:grid-cols-3">
                <FeatureCard
                  icon={Route}
                  title="最短路径"
                  text="BFS 在无权迷宫中天然保证最短路径，因此非常适合教学演示“为什么第一次到终点就是最优”。"
                />
                <FeatureCard
                  icon={GitBranchPlus}
                  title="搜索风格"
                  text="DFS 会先沿一条路尽量走深，再在走不通时回退，适合用来理解递归或显式栈的行为。"
                />
                <FeatureCard
                  icon={Blocks}
                  title="逐帧动画"
                  text="每一步都保留访问、前沿和路径状态，让抽象算法真正变成可观察的动态过程。"
                />
              </div>
            </div>

            <aside className="rounded-[32px] border border-white/10 bg-slate-950/[0.4] p-5">
              <p className="text-xs uppercase tracking-[0.28em] text-slate-500">当前迷宫</p>
              <h2 className="mt-3 font-title text-3xl text-white">{mazeName}</h2>
              <p className="mt-3 text-sm leading-7 text-slate-300">{mazeDescription}</p>

              <div className="mt-6 space-y-3">
                <StatusPill label="网格规模" value="8 行 x 8 列" accent="cyan" />
                <StatusPill label="BFS 路径" value={`${bfs.summary.pathLength} 步`} accent="emerald" />
                <StatusPill label="DFS 路径" value={`${dfs.summary.pathLength} 步`} accent="violet" />
                <StatusPill label="当前状态" value={isRunning ? '播放中' : hasStarted ? '已暂停' : '待开始'} accent="amber" />
              </div>
            </aside>
          </div>
        </section>

        <ControlBar
          speed={speed}
          isRunning={isRunning}
          hasStarted={hasStarted}
          onStart={startPlayback}
          onPause={pausePlayback}
          onResume={resumePlayback}
          onReset={resetPlayback}
          onCycleMaze={cycleMaze}
          onSpeedChange={setSpeed}
        />

        <section className="grid gap-6 xl:grid-cols-2">
          <AlgorithmPanel
            title="BFS"
            subtitle="广度优先搜索"
            modeHint="使用队列，优先把距离起点更近的一圈节点全部扩展完，再向外推进，因此在无权迷宫里能稳定得到最短路径。"
            maze={maze}
            frame={bfsFrame}
            frameIndex={bfsIndex}
            totalFrames={bfs.frames.length}
            summary={bfs.summary}
          />
          <AlgorithmPanel
            title="DFS"
            subtitle="深度优先搜索"
            modeHint="使用栈或递归，先沿一条分支走到更深处，遇到死路再回退，因此更容易看到“试探 - 回撤 - 再试探”的过程。"
            maze={maze}
            frame={dfsFrame}
            frameIndex={dfsIndex}
            totalFrames={dfs.frames.length}
            summary={dfs.summary}
          />
        </section>

        <SummaryBoard bfs={bfs.summary} dfs={dfs.summary} />
        <Legend />
      </div>
    </main>
  )
}

type FeatureCardProps = {
  icon: typeof Route
  title: string
  text: string
}

function FeatureCard({ icon: Icon, title, text }: FeatureCardProps) {
  return (
    <article className="rounded-[28px] border border-white/10 bg-slate-950/[0.34] p-4">
      <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-cyan-300/10 text-cyan-100">
        <Icon size={22} />
      </span>
      <h3 className="mt-4 text-lg font-semibold text-white">{title}</h3>
      <p className="mt-2 text-sm leading-7 text-slate-300">{text}</p>
    </article>
  )
}

type StatusPillProps = {
  label: string
  value: string
  accent: 'cyan' | 'emerald' | 'violet' | 'amber'
}

function StatusPill({ label, value, accent }: StatusPillProps) {
  const accentClassName = {
    cyan: 'border-cyan-300/20 bg-cyan-300/10 text-cyan-100',
    emerald: 'border-emerald-300/20 bg-emerald-300/10 text-emerald-100',
    violet: 'border-violet-300/20 bg-violet-300/10 text-violet-100',
    amber: 'border-amber-300/20 bg-amber-300/10 text-amber-100',
  }[accent]

  return (
    <div className={`flex items-center justify-between rounded-2xl border px-4 py-3 text-sm ${accentClassName}`}>
      <span className="text-xs uppercase tracking-[0.24em]">{label}</span>
      <strong className="font-semibold">{value}</strong>
    </div>
  )
}
