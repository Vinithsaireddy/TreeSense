import { useEffect, useRef, useState } from 'react'
import styles from './HistoricalData.module.css'
import { ChartIcon } from '../components/Icons'
import {
  Chart as ChartJS, CategoryScale, LinearScale, BarElement,
  LineElement, PointElement, Title, Tooltip, Legend
} from 'chart.js'
import { Bar, Line } from 'react-chartjs-2'

ChartJS.register(CategoryScale, LinearScale, BarElement, LineElement, PointElement, Title, Tooltip, Legend)

// Set global Chart.js dark theme defaults
ChartJS.defaults.font.family = "'Inter', sans-serif"
ChartJS.defaults.color = '#a7c4af'
ChartJS.defaults.borderColor = 'rgba(34, 197, 94, 0.12)'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const TREE_COUNTS = [1240, 1285, 1310, 1290, 1360, 1420, 1380, 1450, 1480, 1510, 1495, 1540]
const GREEN_PCT = [61, 63, 65, 62, 67, 72, 70, 74, 76, 77, 75, 78]

const baseBarOpts = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false },
    tooltip: {
      backgroundColor: 'rgba(13, 22, 17, 0.95)',
      borderColor: 'rgba(34, 197, 94, 0.3)',
      borderWidth: 1,
      titleColor: '#e2f5e9',
      bodyColor: '#a7c4af',
      callbacks: { label: ctx => `${Math.round(ctx.parsed.y)} trees` }
    }
  },
  scales: {
    x: { grid: { display: false }, ticks: { color: '#5d7a65', font: { family: 'Inter', size: 12 } } },
    y: { grid: { color: 'rgba(34,197,94,0.08)' }, ticks: { color: '#5d7a65', font: { family: 'Inter', size: 12 } } }
  }
}

const baseLineOpts = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false },
    tooltip: {
      backgroundColor: 'rgba(13, 22, 17, 0.95)',
      borderColor: 'rgba(34, 197, 94, 0.3)',
      borderWidth: 1,
      titleColor: '#e2f5e9',
      bodyColor: '#a7c4af',
      callbacks: { label: ctx => `${ctx.parsed.y.toFixed(1)}%` }
    }
  },
  scales: {
    x: { grid: { display: false }, ticks: { color: '#5d7a65' } },
    y: { grid: { color: 'rgba(34,197,94,0.08)' }, ticks: { color: '#5d7a65', callback: v => v + '%' } }
  }
}

export default function HistoricalData() {
  const barData = {
    labels: MONTHS,
    datasets: [{
      label: 'Tree Count',
      data: TREE_COUNTS,
      backgroundColor: 'rgba(34, 197, 94, 0.25)',
      borderColor: '#22c55e',
      borderWidth: 2,
      borderRadius: 6,
      hoverBackgroundColor: 'rgba(34, 197, 94, 0.45)',
    }]
  }

  const lineData = {
    labels: MONTHS,
    datasets: [{
      label: 'Green Cover %',
      data: GREEN_PCT,
      borderColor: '#4ade80',
      backgroundColor: 'rgba(74, 222, 128, 0.08)',
      borderWidth: 2.5,
      pointBackgroundColor: '#22c55e',
      pointBorderColor: '#0d1611',
      pointBorderWidth: 2,
      pointRadius: 5,
      fill: true,
      tension: 0.4,
    }]
  }

  return (
    <div className={styles.panel}>
      <div className={styles.header}>
        <div className={styles.headerIcon}><ChartIcon size={24} /></div>
        <div>
          <h1 className={styles.title}>Historical Data</h1>
          <p className={styles.subtitle}>Tree count & green cover trends over 12 months</p>
        </div>
      </div>

      <div className={styles.statsRow}>
        {[
          { label: 'Peak Tree Count', value: '1,540', sub: 'December' },
          { label: 'Avg Green Cover', value: '70.0%', sub: 'Annual average' },
          { label: 'YoY Growth', value: '+24%', sub: 'Tree population' },
        ].map((s) => (
          <div key={s.label} className={styles.statCard}>
            <span className={styles.statLabel}>{s.label}</span>
            <span className={styles.statNum}>{s.value}</span>
            <span className={styles.statSub}>{s.sub}</span>
          </div>
        ))}
      </div>

      <div className={styles.chartCard}>
        <h2 className={styles.chartTitle}>Monthly Tree Count</h2>
        <div className={styles.chartWrap}>
          <Bar data={barData} options={baseBarOpts} />
        </div>
      </div>

      <div className={styles.chartCard}>
        <h2 className={styles.chartTitle}>Green Cover Trend (%)</h2>
        <div className={styles.chartWrap}>
          <Line data={lineData} options={baseLineOpts} />
        </div>
      </div>
    </div>
  )
}
