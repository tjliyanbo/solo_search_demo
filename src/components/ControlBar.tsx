import { Gauge, Pause, Play, RotateCcw, Shuffle } from 'lucide-react'

type ControlBarProps = {
  speed: number
  isRunning: boolean
  hasStarted: boolean
  onStart: () => void
  onPause: () => void
  onResume: () => void
  onReset: () => void
  onCycleMaze: () => void
  onSpeedChange: (speed: number) => void
}

const SPEED_OPTIONS = [
  { label: '慢速观察', value: 360 },
  { label: '标准节奏', value: 220 },
  { label: '快速对比', value: 120 },
]

export default function ControlBar({
  speed,
  isRunning,
  hasStarted,
  onStart,
  onPause,
  onResume,
  onReset,
  onCycleMaze,
  onSpeedChange,
}: ControlBarProps) {
  return (
    <section className="rounded-[28px] border border-white/10 bg-white/[0.06] p-5 shadow-[0_24px_80px_rgba(8,15,45,0.35)] backdrop-blur-xl">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.35em] text-cyan-200/70">演示控制台</p>
          <h2 className="mt-2 font-title text-2xl text-slate-50">控制搜索节奏，观察两种策略如何分化</h2>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <ActionButton icon={Play} label="开始" onClick={onStart} variant="primary" />
          <ActionButton
            icon={isRunning ? Pause : Play}
            label={isRunning ? '暂停' : '继续'}
            onClick={isRunning ? onPause : onResume}
            variant="secondary"
            disabled={!hasStarted}
          />
          <ActionButton icon={RotateCcw} label="重置" onClick={onReset} variant="secondary" />
          <ActionButton icon={Shuffle} label="切换迷宫" onClick={onCycleMaze} variant="secondary" />
        </div>
      </div>

      <div className="mt-5 flex flex-col gap-3 rounded-3xl border border-white/[0.08] bg-slate-950/[0.45] p-4 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-3 text-sm text-slate-300">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-cyan-400/12 text-cyan-200">
            <Gauge size={18} />
          </span>
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-slate-500">播放速度</p>
            <p className="mt-1 text-slate-200">越慢越适合观察 DFS 的回溯细节，越快越适合看 BFS 扩散轮廓。</p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {SPEED_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => onSpeedChange(option.value)}
              className={`rounded-2xl border px-4 py-3 text-sm transition ${
                speed === option.value
                  ? 'border-cyan-300 bg-cyan-300/12 text-cyan-100 shadow-[0_0_0_1px_rgba(125,211,252,0.25)]'
                  : 'border-white/10 bg-white/5 text-slate-300 hover:border-white/20 hover:bg-white/10'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}

type ActionButtonProps = {
  icon: typeof Play
  label: string
  onClick: () => void
  variant: 'primary' | 'secondary'
  disabled?: boolean
}

function ActionButton({ icon: Icon, label, onClick, variant, disabled = false }: ActionButtonProps) {
  const variantClassName =
    variant === 'primary'
      ? 'border-cyan-200/60 bg-cyan-300 text-slate-950 hover:bg-cyan-200'
      : 'border-white/[0.12] bg-white/[0.06] text-slate-100 hover:border-white/20 hover:bg-white/10'

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex items-center gap-2 rounded-2xl border px-4 py-3 text-sm font-medium transition ${variantClassName} disabled:cursor-not-allowed disabled:opacity-45`}
    >
      <Icon size={16} />
      {label}
    </button>
  )
}
