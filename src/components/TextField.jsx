export default function TextField({ label, id, ...props }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-neon-cyan">
        {label}
      </label>
      <input id={id} className="neon-input" {...props} />
    </div>
  )
}
