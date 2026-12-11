import { create } from 'zustand'
import { DEFAULT_LANGUAGE, type Language } from './languages'

interface LanguageState {
  language: Language
  /** Compact top-bar menu (3 languages + Other). */
  isMenuOpen: boolean
  /** Full sheet with all 15 languages. */
  isSheetOpen: boolean
  select: (language: Language) => void
  openMenu: () => void
  openSheet: () => void
  /** From the menu's "Other": swap the menu for the full sheet. */
  showAll: () => void
  dismiss: () => void
  /** Back to the default language for the next guest. */
  reset: () => void
}

export const useLanguage = create<LanguageState>()((set) => ({
  language: DEFAULT_LANGUAGE,
  isMenuOpen: false,
  isSheetOpen: false,
  select: (language) => set({ language, isMenuOpen: false, isSheetOpen: false }),
  openMenu: () => set({ isMenuOpen: true }),
  openSheet: () => set({ isSheetOpen: true }),
  showAll: () => set({ isMenuOpen: false, isSheetOpen: true }),
  dismiss: () => set({ isMenuOpen: false, isSheetOpen: false }),
  reset: () => set({ language: DEFAULT_LANGUAGE, isMenuOpen: false, isSheetOpen: false }),
}))
