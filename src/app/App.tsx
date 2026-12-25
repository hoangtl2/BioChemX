import { Layout } from './Layout'
import { HomeHub } from './HomeHub'
import { useRoute } from './router'
import { ThemeProvider } from './ThemeContext'

export function App() {
  const { subject, page, examId } = useRoute()
  const game = subject.games.find(g => g.id === page)
  return <ThemeProvider>
    <Layout subject={subject} page={page}>
      {game ? <section className="panel">
        <h1>{game.title}</h1>
        {examId && <p>Mã đề {examId}</p>}
        <p>Phòng chơi đang được chuẩn bị.</p>
        <a className="primary" href={'#/' + subject.id}>Về Phòng Lab</a>
      </section> : <HomeHub key={subject.id} subject={subject}/>}
    </Layout>
  </ThemeProvider>
}
