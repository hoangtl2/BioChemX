import { lazy, Suspense } from 'react'
import { Layout } from './Layout'
import { HomeHub } from './HomeHub'
import { useRoute } from './router'
import { ThemeProvider } from './ThemeContext'

const DetectiveLab = lazy(() => import('../games/shared/detective/DetectiveLab'))
const BossGame = lazy(() => import('../games/shared/boss/BossGame'))

export function App() {
  const { subject, page, examId } = useRoute()
  const game = subject.games.find(g => g.id === page)
  return <ThemeProvider>
    <Layout subject={subject} page={page}>
      {page === 'boss' ? <Suspense fallback={<p>Đang tải phòng chơi…</p>}>
        <BossGame key={subject.id} subject={subject} examId={examId}/>
      </Suspense> : page === 'detective' ? <Suspense fallback={<p>Đang tải phòng chơi…</p>}>
        <DetectiveLab key={subject.id} subject={subject}/>
      </Suspense> : game ? <section className="panel">
        <h1>{game.title}</h1>
        <p>Phòng chơi đang được chuẩn bị.</p>
        <a className="primary" href={'#/' + subject.id}>Về Phòng Lab</a>
      </section> : <HomeHub key={subject.id} subject={subject}/>}
    </Layout>
  </ThemeProvider>
}
