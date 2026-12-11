import type { Language } from '../../i18n/languages'
import styles from './Flag.module.css'
import { FLAGS } from './flags'

/** A round illustrated flag, with the white ring when it's the current language. */
export function Flag({ language, selected = false }: { language: Language; selected?: boolean }) {
  return (
    <span className={styles.flag}>
      <img className={styles.image} src={FLAGS[language]} alt="" width={50} height={50} draggable={false} />
      {selected && <span className={styles.ring} />}
    </span>
  )
}
