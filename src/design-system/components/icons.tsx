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

/** Figma: "Pencil-Edit", 20 × 20. Edit the guest's name. */
export function PencilIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M7.67961 16.8515L1.90137 18.1202L3.17011 12.3402L13.2512 2.21738C13.5182 1.98625 13.8657 1.8699 14.218 1.89366C14.5704 1.91742 14.8991 2.07937 15.1326 2.34425L17.6429 4.85275C17.9086 5.08665 18.0709 5.41624 18.0944 5.76946C18.1178 6.12266 18.0005 6.4708 17.768 6.73775L7.67961 16.8515Z" />
    </svg>
  )
}

/** Figma: "Icon/arrow down small", 10 × 5 in a 20 × 20 box. Points down; rotate for open. */
export function ChevronIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M5 8L10 13L15 8" />
    </svg>
  )
}

/** Figma: stepper check, 22 × 20. */
export function CheckIcon() {
  return (
    <svg width="14" height="10" viewBox="11.5 13.4 13.6 9.3" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M12 18.0703L16.2426 22.313L24.7279 13.8277" />
    </svg>
  )
}

/** Figma: signature reset, 24 × 24. */
export function ResetIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M4.44043 14.1596C4.44043 15.6548 4.88382 17.1165 5.71452 18.3597C6.54522 19.603 7.72593 20.5719 9.10734 21.1441C10.4888 21.7163 12.0088 21.8661 13.4753 21.5743C14.9418 21.2826 16.2889 20.5626 17.3462 19.5053C18.4034 18.4481 19.1235 17.101 19.4152 15.6345C19.7069 14.168 19.5572 12.6479 18.985 11.2665C18.4128 9.88511 17.4438 8.7044 16.2005 7.8737C14.9573 7.043 13.4957 6.59961 12.0004 6.59961H6.60043" strokeLinejoin="round" />
      <path d="M10.9196 2.28027L6.59961 6.60027L10.9196 10.9203" strokeLinecap="square" />
    </svg>
  )
}

/** Figma: "Pen-Draw" — three lines of growing thickness, 20 × 16.5. Line thickness picker. */
export function ThicknessIcon() {
  return (
    <svg width="20" height="17" viewBox="0 0 20 16.5" fill="currentColor" aria-hidden="true">
      <rect x="0" y="0" width="20" height="1" />
      <rect x="0" y="5.5" width="20" height="2" />
      <rect x="0" y="12.5" width="20" height="4" />
    </svg>
  )
}
