import { useEffect, useState } from 'react'
import { ArrowRight, ChartNoAxesColumn, Crosshair, ListChecks, Flame, Swords, Trophy, Zap } from 'lucide-react'
import { contentRepository, progressStore } from '../services'
import type { Manifest, PackEntry, Snapshot } from '../services/types'
import type { GameId, SubjectConfig } from '../subjects/types'
import { Illustration } from './Illustration'

type Exam = PackEntry & { resume: boolean }
type QuickGameId = Exclude<GameId, 'boss'>

const units = {
  detective: 'mẫu chất', impostor: 'hồ sơ', domino: 'chuỗi',
  memory: 'bộ thẻ', electrochem: 'bài tập', equilibrium: 'hệ cân bằng',
} satisfies Record<QuickGameId, string>

function conquest(packs: PackEntry[] = [], unit: string, best?: Record<string, number>) {
  const completed = new Map(packs.map(pack => [pack.id, new Set<string>()]))
  for (const key of Object.keys(best ?? {})) {
    let pair: unknown
    try { pair = JSON.parse(key) } catch { continue }
    if (!Array.isArray(pair) || pair.length !== 2) continue
    const [pack, item] = pair
    if (typeof pack !== 'string' || typeof item !== 'string') continue
    const baseId = item.split(/[:|#@]/, 1)[0].trim()
    if (baseId) completed.get(pack)?.add(baseId)
  }

  let total = 0
  let done = 0
  for (const pack of packs) {
    const count = pack.itemCount
    const size = completed.get(pack.id)?.size ?? 0
    done += Math.min(size, count ?? size)
    total += count ?? 0
  }
  const known = packs.length > 0 && packs.every(pack => pack.itemCount !== undefined)
  const badge = known ? total + ' ' + unit : packs.length + ' gói bài'
  return { badge, done, total: known ? total : 0, unit }
}

function ConquestBar({ title, progress }: { title: string, progress: ReturnType<typeof conquest> }) {
  const { done, total, unit } = progress
  if (!total) return null
  const label = (done === total ? 'Hoàn thành 100% · ' : 'Đã qua ') + done + '/' + total + ' ' + unit
  return <div className="conquest">
    {label}
    <div role="progressbar" aria-label={'Tiến độ ' + title} aria-valuetext={label}
      aria-valuemin={0} aria-valuemax={total} aria-valuenow={done}>
      <div style={{ transform: 'scaleX(' + done / total + ')' }}/>
    </div>
  </div>
}

export function HomeHub({ subject }: { subject: SubjectConfig }) {
  const [stats, setStats] = useState<Snapshot>()
  const [manifest, setManifest] = useState<Manifest>()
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
      setManifest(m)
      const list = await Promise.all(m.bossExams.map(async exam => ({
        ...exam, resume: !!(await progressStore.getBossCheckpoint(id, exam.id)),
      })))
      if (active) setExams(list)
    }).catch(() => { if (active) setError('Không thể tải danh sách đề.') })
    return () => { active = false }
  }, [id, attempt])

  const quickGames = games.flatMap(game => {
    if (game.id === 'boss') return []
    const progress = conquest(manifest?.[`${game.id}Packs`], units[game.id], stats?.[`${game.id}Best`])
    return [{ game, progress }]
  })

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
          <span className="exam-title">{e.title}{e.itemCount !== undefined && !e.title.includes(e.itemCount + ' câu') && <small> · {e.itemCount} câu</small>}</span>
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
            <dd>{stats && manifest ? quickGames.reduce((sum, { progress }) => sum + progress.done, 0) : '–'}</dd>
          </div>
          <div><dt><Flame aria-hidden="true"/>Chuỗi ngày ôn</dt><dd>{stats?.streak ?? '–'}</dd></div>
        </dl>
      </aside>
    </div>
    <h2 className="rack-title"><Zap aria-hidden="true"/>Luyện nhanh</h2>
    <div className="rack">
      {quickGames.map(({ game, progress }) =>
        <a key={game.id} className={'panel quick ' + game.id} href={base + game.id}>
          <div className="vessel"><Illustration game={game.id}/></div>
          <div>
            {manifest && <small>{progress.badge}</small>}
            <h3>{game.title}</h3><p>{game.description}</p>
            {stats && <ConquestBar title={game.title} progress={progress}/>}
            <span>Vào phòng <ArrowRight aria-hidden="true" size={17}/></span>
          </div>
        </a>)}
    </div>
  </>
}
