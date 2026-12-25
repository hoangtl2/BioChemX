import type { SubjectConfig } from '../subjects/types'
import type { BossExamMeta } from '../domain/schemas'
import { ChemText } from './ChemText'
import { ScienceDialog } from './ScienceDialog'

interface ReferenceProps {
  subject: SubjectConfig
  examMeta?: BossExamMeta
  onClose: () => void
}

export function ReferenceModal({ subject, examMeta, onClose }: ReferenceProps) {
  const sheet = subject.referenceSheet
  const title = examMeta?.referenceTitle ?? sheet.title
  const constants = examMeta ? [examMeta.atomicMasses] : sheet.constants
  return <ScienceDialog title={title} closeLabel="Đóng bảng tra cứu" onClose={onClose}>
    <section className="science-reference">
      <h2>{title}</h2>
      {constants.map((text, i) => <ChemText key={i} text={text} />)}
      <ul>{(examMeta?.notes ?? sheet.notes).map((text, i) =>
        <li key={i}><ChemText text={text} /></li>)}</ul>
    </section>
  </ScienceDialog>
}
