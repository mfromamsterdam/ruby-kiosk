/** Marks a screen as a stand-in until its design is built. Developer-only, not translated. */
export function PlaceholderNote({ children }: { children: string }) {
  return (
    <span
      style={{
        display: 'inline-block',
        padding: '4px 12px',
        border: '1px dashed var(--color-divider)',
        borderRadius: 999,
        color: 'var(--color-text-secondary)',
        font: '400 16px/1.5 var(--font-body)',
      }}
    >
      PLACEHOLDER · {children}
    </span>
  )
}
