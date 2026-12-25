import { lazy, Suspense } from 'react'
import { Layout } from './Layout'
import { HomeHub } from './HomeHub'
import { useRoute } from './router'
import { ThemeProvider } from './ThemeContext'

const EquilibriumGame = lazy(() => import('../games/chem/equilibrium/EquilibriumGame'))
const ElectrochemGame = lazy(() => import('../games/chem/electrochem/ElectrochemGame'))
const DetectiveLab = lazy(() => import('../games/shared/detective/DetectiveLab'))
const ImpostorGame = lazy(() => import('../games/shared/impostor/ImpostorGame'))
const MemoryGame = lazy(() => import('../games/shared/memory/MemoryGame'))
const DominoGame = lazy(() => import('../games/chem/domino/DominoGame'))
const BossGame = lazy(() => import('../games/shared/boss/BossGame'))

export function App() {
  const { subject, page, examId } = useRoute()
  return <ThemeProvider>
    <Layout subject={subject} page={page}>
      <Suspense fallback={<p>Đang tải phòng chơi…</p>}>
        {page === 'boss' ? <BossGame key={subject.id} subject={subject} examId={examId}/> :
          page === 'detective' ? <DetectiveLab key={subject.id} subject={subject}/> :
          page === 'impostor' ? <ImpostorGame key={subject.id} subject={subject}/> :
          page === 'equilibrium' ? <EquilibriumGame/> :
          page === 'electrochem' ? <ElectrochemGame/> :
          page === 'memory' ? <MemoryGame key={subject.id} subject={subject}/> :
          page === 'domino' ? <DominoGame key={subject.id} subject={subject}/> :
          <HomeHub key={subject.id} subject={subject}/>}
      </Suspense>
    </Layout>
  </ThemeProvider>
}
