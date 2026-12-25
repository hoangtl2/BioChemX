import { useEffect, useState } from 'react'
import { ArrowRight, ChartNoAxesColumn, Crosshair, ListChecks, Flame, Swords, Trophy, Zap } from 'lucide-react'
import { contentRepository, progressStore } from '../services'
import type { PackEntry, Snapshot } from '../services/types'
import type { GameId, SubjectConfig } from '../subjects/types'
import { Illustration } from './Illustration'

type Exam = PackEntry & { resume: boolean }
type QuickGameId = Exclude<GameId, 'boss'>

export function HomeHub({ subject }: { subject: SubjectConfig }) {
  const [stats, setStats] = useState<Snapshot>()
  const [counts, setCounts] = useState<Partial<Record<QuickGameId, number>>>()
  const [exams, setExams] = useState<Exam[]>()
  const [error, setError] = useState('')
  const [attempt, retry] = useState(0)
  const { id, games } = subject
  const boss = games.find(g => g.id === 'boss')
  const base = '#/' + id + '/'

  useEffect(() => {
    let active = true
    setError('')
    progressStore.getSnapshot(id).then(value => {
      if (active) setStats(value)
    }).catch(() => { if (active) setError('Không thể đọc tiến độ.') })
    contentRepository.getManifest(id).then(async m => {
      if (!active) return
      setCounts({
        detective: m.detectivePacks.length,
        impostor: m.impostorPacks.length,
        domino: m.dominoPacks?.length ?? 0,
        memory: m.memoryPacks?.length ?? 0,
        electrochem: m.electrochemPacks?.length ?? 0,
        equilibrium: m.equilibriumPacks?.length ?? 0,
      })
      const list = await Promise.all(m.bossExams.map(async exam => ({
        ...exam, resume: !!(await progressStore.getBossCheckpoint(id, exam.id)),
      })))
      if (active) setExams(list)
    }).catch(() => { if (active) setError('Không thể tải danh sách đề.') })
    return () => { active = false }
  }, [id, attempt])

  return <>
    <div className="bench">
      {boss && <section className="panel feature">
        <Illustration game="boss"/>
        <div className="eyebrow"><Swords aria-hidden="true" size={19}/> Luyện đề · {subject.name}</div>
        <h1>{boss.title}</h1>
        <p>{boss.description}</p>
        {error && <div role="alert">{error} <button onClick={() => retry(n => n + 1)}>Thử lại</button></div>}
        {!error && !exams && <p role="status">Đang tải danh sách đề…</p>}
        {exams?.length === 0 && <p className="empty">Chưa có đề thi cho môn này.</p>}
        {exams?.map(e => <a className="exam" key={e.id} href={base + 'boss/' + e.id}>
          {e.resume ? 'Tiếp tục đề' : 'Mở đề'}
          <span className="exam-title">{e.title}</span>
          <span aria-hidden="true" className={e.resume ? 'badge resume' : 'badge'}>
            {e.resume ? 'Tiếp tục' : 'Mở đề'}
          </span>
          <ArrowRight aria-hidden="true" size={18}/>
        </a>)}
        <a className="primary" href={base + 'boss'}>Vào đấu trường Boss <ArrowRight aria-hidden="true" size={19}/></a>
      </section>}
      <aside className="panel stats">
        <h2><ChartNoAxesColumn aria-hidden="true"/>Tiến độ cá nhân</h2>
        <dl>
          <div><dt><Crosshair aria-hidden="true"/>Boss đã hạ</dt><dd>{stats?.bossesCleared ?? '–'}</dd></div>
          <div><dt><Trophy aria-hidden="true"/>Điểm Boss cao nhất</dt><dd>{stats?.bossBest.toLocaleString('vi-VN') ?? '–'}</dd></div>
          <div><dt><ListChecks aria-hidden="true"/>Tổng bài luyện nhanh đã hoàn thành</dt>
            <dd>{stats ? [stats.detectiveBest, stats.impostorBest, stats.dominoBest, stats.memoryBest,
              stats.electrochemBest, stats.equilibriumBest].reduce((n, best) => n + Object.keys(best).length, 0) : '–'}</dd>
          </div>
          <div><dt><Flame aria-hidden="true"/>Chuỗi ngày ôn</dt><dd>{stats?.streak ?? '–'}</dd></div>
        </dl>
      </aside>
    </div>
    <h2 className="rack-title"><Zap aria-hidden="true"/>Luyện nhanh</h2>
    <div className="rack">
      {games.filter(g => g.id !== 'boss').map(game =>
        <a key={game.id} className={'panel quick ' + game.id} href={base + game.id}>
          <div className="vessel"><Illustration game={game.id}/></div>
          <div>
            {counts && game.id !== 'boss' && <small>{counts[game.id]} gói bài</small>}
            <h3>{game.title}</h3><p>{game.description}</p>
            <span>Vào phòng <ArrowRight aria-hidden="true" size={17}/></span>
          </div>
        </a>)}
    </div>
  </>
}
