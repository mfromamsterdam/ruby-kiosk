import type { CSSProperties } from 'react'
import { NATIVE_NAMES, type Language } from '../../i18n/languages'
import { Flag } from './Flag'
import styles from './LanguageOption.module.css'

interface LanguageOptionProps {
  language: Language
  selected: boolean
  onSelect: () => void
  /** Highlight the selected row's cell (sheet) or only ring the flag (menu). */
  highlight?: boolean
  /** Row height: 80 in the sheet, 70 in the menu (Figma). */
  height?: number
  /** Space before the flag box: 15 in the sheet, 27 in the menu (Figma). */
  inset?: number
}

export function LanguageOption({ language, selected, onSelect, highlight = true, height = 80, inset = 15 }: LanguageOptionProps) {
  return (
    <button
      type="button"
      className={`${styles.option} ${highlight && selected ? styles.selected : ''}`}
      style={{ height, paddingLeft: inset } satisfies CSSProperties}
      onClick={onSelect}
      aria-pressed={selected}
      data-testid={`language-${language}`}
    >
      <Flag language={language} selected={selected} />
      <span className={styles.name}>{NATIVE_NAMES[language]}</span>
    </button>
  )
}
