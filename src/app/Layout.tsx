import { useContext, useState, type ReactNode } from 'react'
import { Moon, Sun } from 'lucide-react'
import { subjects } from '../subjects'
import type { SubjectConfig } from '../subjects/types'
import { ThemeContext } from './ThemeContext'

export function Layout({ subject, page, children }: { subject: SubjectConfig; page: string; children: ReactNode }) {
  const { dark, toggle } = useContext(ThemeContext)
  const [open, setOpen] = useState(false)
  const home = '#/' + subject.id
  return <div data-subject={subject.id}>
    <header><div className="wrap toolbar">
      <a className="brand" onClick={() => setOpen(false)} href={home}><img src="./favicon.svg" width="38" height="38" alt="" />BioChemx</a>
      <div className="switcher">
        {Object.values(subjects).map(s => s.status === 'active'
          ? <a key={s.id} href={'#/' + s.id} aria-current={subject.id === s.id}>{s.shortLabel}</a>
          : <button key={s.id} disabled title={s.name + ' sắp mở'}>{s.shortLabel} · Sắp mở</button>)}
      </div>
      <button className="game-menu" aria-expanded={open} aria-controls="games" onClick={() => setOpen(!open)}>
        {open ? 'Đóng' : 'Trò chơi'}
      </button>
      <nav id="games" aria-label="Điều hướng" onClick={() => setOpen(false)}>
        {[{ id: 'home', label: 'Phòng Lab' }, ...subject.games].map(item =>
          <a key={item.id} aria-current={page === item.id ? 'page' : undefined}
            href={item.id === 'home' ? home : home + '/' + item.id}>{item.label}</a>)}
      </nav>
      <button className="theme" onClick={toggle} aria-label={dark ? 'Chuyển sang Bàn Sứ' : 'Chuyển sang Phổ Tối'}>
        {dark ? <Moon size={18}/> : <Sun size={18}/>} <span>{dark ? 'Phổ Tối' : 'Bàn Sứ'}</span>
      </button>
    </div></header>
    <main className="wrap">{children}</main>
    <footer className="wrap">BioChemx · Ôn thi HSG 12</footer>
  </div>
}
