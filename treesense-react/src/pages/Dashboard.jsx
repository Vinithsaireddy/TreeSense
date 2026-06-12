import { useState } from 'react'
import styles from './Dashboard.module.css'
import {
  TreeIcon, LeafIcon, ChartIcon,
  UploadIcon, MenuIcon, ChevronLeftIcon
} from '../components/Icons'
import TreeCount from '../panels/TreeCount'
import GreenCover from '../panels/GreenCover'
import HistoricalData from '../panels/HistoricalData'

const NAV_ITEMS = [
  { id: 'tree-count',    label: 'Tree Count',      Icon: TreeIcon },
  { id: 'green-cover',   label: 'Green Cover',     Icon: LeafIcon },
  { id: 'historical',    label: 'Historical Data', Icon: ChartIcon },
]

const PANELS = {
  'tree-count':   <TreeCount />,
  'green-cover':  <GreenCover />,
  'historical':   <HistoricalData />,
}

export default function Dashboard({ onHome }) {
  const [active, setActive] = useState('tree-count')
  const [collapsed, setCollapsed] = useState(false)

  return (
    <div className={styles.dashboard}>
      {/* ── SIDEBAR ── */}
      <aside className={`${styles.sidebar} ${collapsed ? styles.sidebarCollapsed : ''}`}
        aria-label="Dashboard navigation">
        <div className={styles.sidebarHeader}>
          {!collapsed && (
            <button onClick={onHome} className={styles.brandBtn} id="sidebar-brand">
              <TreeIcon size={22} className={styles.brandIcon} />
              <span className={styles.brandName}>TreeSense</span>
            </button>
          )}
          <button
            onClick={() => setCollapsed(c => !c)}
            className={styles.collapseBtn}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            id="sidebar-toggle"
          >
            {collapsed ? <MenuIcon size={20} /> : <ChevronLeftIcon size={20} />}
          </button>
        </div>

        <nav className={styles.sidebarNav}>
          {NAV_ITEMS.map(({ id, label, Icon }) => (
            <button
              key={id}
              id={`nav-${id}`}
              className={`${styles.navItem} ${active === id ? styles.navItemActive : ''}`}
              onClick={() => setActive(id)}
              title={collapsed ? label : undefined}
              aria-current={active === id ? 'page' : undefined}
            >
              <Icon size={20} className={styles.navIcon} />
              {!collapsed && <span className={styles.navLabel}>{label}</span>}
            </button>
          ))}
        </nav>

        {!collapsed && (
          <div className={styles.sidebarFooter}>
            <button onClick={onHome} className={styles.homeBtn} id="sidebar-home">
              ← Back to Home
            </button>
          </div>
        )}
      </aside>

      {/* ── MAIN CONTENT ── */}
      <main className={styles.main}>
        {/* Topbar (shows on mobile) */}
        <div className={styles.topbar}>
          <button onClick={() => setCollapsed(c => !c)} className={styles.topbarMenu} id="topbar-menu">
            <MenuIcon size={22} />
          </button>
          <div className={styles.topbarLogo}>
            <TreeIcon size={20} className={styles.brandIcon} />
            <span>TreeSense</span>
          </div>
        </div>

        <div className={styles.panelWrap}>
          {PANELS[active]}
        </div>
      </main>

      {/* ── BOTTOM NAV (mobile) ── */}
      <nav className={styles.bottomNav} aria-label="Mobile navigation">
        {NAV_ITEMS.slice(0, 4).map(({ id, label, Icon }) => (
          <button
            key={id}
            className={`${styles.bottomNavItem} ${active === id ? styles.bottomNavItemActive : ''}`}
            onClick={() => setActive(id)}
            id={`bottom-nav-${id}`}
          >
            <Icon size={20} />
            <span>{label.split(' ')[0]}</span>
          </button>
        ))}
      </nav>
    </div>
  )
}
