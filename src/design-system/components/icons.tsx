/* Icons from the Figma file, drawn with currentColor so CSS sets their colour. */

export function BackIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 17.4142 17.4142" fill="none" aria-hidden="true">
      <path d="M17.4142 8.70711H1.41421" stroke="currentColor" strokeWidth="2" />
      <path d="M9.41421 16.7071L1.41421 8.70711L9.41421 0.707107" stroke="currentColor" strokeWidth="2" />
    </svg>
  )
}

export function CloseIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 15.4142 15.4142" fill="currentColor" aria-hidden="true">
      <path d="M0.707163 14.7071L1.41427 15.4142L15.4142 1.41422L14.7071 0.707108L14 0L5.8027e-05 14L0.707163 14.7071Z" />
      <path d="M14.707 14.7071L15.4142 14L1.41421 5.96037e-08L0.707105 0.707108L0 1.41422L13.9999 15.4142L14.707 14.7071Z" />
    </svg>
  )
}

export function PlusIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
      <rect x="0" y="9" width="20" height="2" />
      <rect x="9" y="0" width="2" height="20" />
    </svg>
  )
}

/** Figma: "Info", 18 × 18 in a 20 × 20 box, neutral-400. */
export function InfoIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M9 17C13.4183 17 17 13.4183 17 9C17 4.58172 13.4183 1 9 1C4.58172 1 1 4.58172 1 9C1 13.4183 4.58172 17 9 17Z" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M9 13.4444V9.88889" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M9.00065 6.4974C8.63246 6.4974 8.33398 6.19892 8.33398 5.83073C8.33398 5.46253 8.63246 5.16406 9.00065 5.16406" />
      <path d="M9 6.4974C9.3682 6.4974 9.66667 6.19892 9.66667 5.83073C9.66667 5.46253 9.3682 5.16406 9 5.16406" />
    </svg>
  )
}
