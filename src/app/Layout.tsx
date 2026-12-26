import { useContext, useState, useSyncExternalStore, type ReactNode } from 'react'
import { Menu, Moon, Sun, Volume2, VolumeX, X } from 'lucide-react'
import { isMuted, subscribeSound, toggleMuted } from '../services/sound'
import { subjects } from '../subjects'
import type { SubjectConfig } from '../subjects/types'
import { ThemeContext } from './ThemeContext'

export function Layout({ subject, page, children }: { subject: SubjectConfig; page: string; children: ReactNode }) {
  const { dark, toggle } = useContext(ThemeContext)
  const [open, setOpen] = useState(false)
  const muted = useSyncExternalStore(subscribeSound, isMuted, isMuted)
  const home = '#/' + subject.id
  return <div data-subject={subject.id}>
    <header><div className="wrap toolbar">
      <a className="brand" onClick={() => setOpen(false)} href={home}><img src="./favicon.svg" width="38" height="38" alt="" />BioChemX</a>
      <div className="switcher">
        {Object.values(subjects).map(s => s.status === 'active'
          ? <a key={s.id} href={'#/' + s.id} aria-current={subject.id === s.id}>{s.shortLabel}</a>
          : <button key={s.id} disabled title={s.name + ' sắp mở'}>{s.shortLabel} · Sắp mở</button>)}
      </div>
      <button className="game-menu" aria-label={open ? 'Đóng menu trò chơi' : 'Mở menu trò chơi'} aria-expanded={open} aria-controls="games" onClick={() => setOpen(!open)}>
        {open ? <X aria-hidden="true"/> : <Menu aria-hidden="true"/>}
      </button>
      <nav id="games" aria-label="Điều hướng" onClick={() => setOpen(false)}>
        {[{ id: 'home', label: 'Phòng Lab' }, ...subject.games].map(item =>
          <a key={item.id} aria-current={page === item.id ? 'page' : undefined}
            href={item.id === 'home' ? home : home + '/' + item.id}>{item.label}</a>)}
      </nav>
      <div className="toolbar-actions">
        <button className="theme" onClick={toggleMuted} aria-pressed={!muted}
          aria-label={muted ? 'Bật âm thanh' : 'Tắt âm thanh'}>
          {muted ? <VolumeX aria-hidden="true" size={18}/> : <Volume2 aria-hidden="true" size={18}/>}
        </button>
        <button className="theme" onClick={toggle} aria-label={dark ? 'Chuyển sang Bàn Sứ' : 'Chuyển sang Phổ Tối'}>
          {dark ? <Moon aria-hidden="true" size={18}/> : <Sun aria-hidden="true" size={18}/>} <span>{dark ? 'Phổ Tối' : 'Bàn Sứ'}</span>
        </button>
      </div>
    </div></header>
    <main className="wrap">{children}</main>
    <footer className="wrap">BioChemX · Ôn thi HSG 12</footer>
  </div>
}
