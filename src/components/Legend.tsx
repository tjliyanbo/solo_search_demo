const ITEMS = [
  { label: '起点', className: 'algorithm-cell-start' },
  { label: '终点', className: 'algorithm-cell-end' },
  { label: '墙体', className: 'algorithm-cell-wall' },
  { label: 'BFS 已访问', className: 'algorithm-cell-bfs-visited' },
  { label: 'DFS 已访问', className: 'algorithm-cell-dfs-visited' },
  { label: '待探索前沿', className: 'algorithm-cell-frontier' },
  { label: '最终路径', className: 'algorithm-cell-bfs-path' },
]

export default function Legend() {
  return (
    <section className="rounded-[28px] border border-white/10 bg-white/[0.06] p-5 backdrop-blur-xl">
      <p className="text-xs uppercase tracking-[0.32em] text-cyan-200/65">图例说明</p>
      <div className="mt-4 flex flex-wrap gap-3">
        {ITEMS.map((item) => (
          <div
            key={item.label}
            className="inline-flex items-center gap-3 rounded-2xl border border-white/[0.08] bg-slate-950/[0.35] px-4 py-3 text-sm text-slate-200"
          >
            <span className={`algorithm-cell algorithm-cell-legend ${item.className}`} />
            {item.label}
          </div>
        ))}
      </div>
    </section>
  )
}
