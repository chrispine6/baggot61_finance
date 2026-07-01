interface StatCardProps {
  label: string
  value: string
  sub?: string
  positive?: boolean
}

export default function StatCard({ label, value, sub, positive }: StatCardProps) {
  return (
    <div className="glass-card rounded-xl p-5">
      <p className="text-xs text-gray-400 mb-1">{label}</p>
      <p className="text-2xl font-semibold text-white tracking-tight">{value}</p>
      {sub !== undefined && (
        <p className={`text-xs mt-1 ${positive ? 'text-emerald-400' : positive === false ? 'text-red-400' : 'text-gray-400'}`}>
          {sub}
        </p>
      )}
    </div>
  )
}
