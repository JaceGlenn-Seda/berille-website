export default function OptionGroup({ title, value, onChange, options }) {
  return (
    <div>
      <h2 className="text-3xl text-primary font-semibold mb-5">{title}</h2>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {options.map(([id, label, sub]) => (
          <button key={id} onClick={() => onChange(id)} className={`rounded-xl border p-4 text-left transition ${value === id ? "border-primary ring-1 ring-primary bg-primary/5" : "border-border bg-card hover:border-primary/50"}`}>
            <div className="font-medium">{label}</div>
            {sub && <div className="text-xs text-muted-foreground mt-1">{sub}</div>}
          </button>
        ))}
      </div>
    </div>
  );
}
