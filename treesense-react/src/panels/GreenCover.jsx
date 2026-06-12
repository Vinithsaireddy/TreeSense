import { useState, useRef, useEffect } from 'react'
import styles from './GreenCover.module.css'
import UploadZone from '../components/UploadZone'
import { LeafIcon } from '../components/Icons'
import { Doughnut } from 'react-chartjs-2'
import {
  Chart as ChartJS, ArcElement, Tooltip, Legend
} from 'chart.js'

ChartJS.register(ArcElement, Tooltip, Legend)

export default function GreenCover() {
  const [result, setResult] = useState(null)
  const [processing, setProcessing] = useState(false)
  const [previewUrl, setPreviewUrl] = useState(null)
  const [processedUrl, setProcessedUrl] = useState(null)

  const processImage = (file) => {
    setProcessing(true)
    const url = URL.createObjectURL(file)
    setPreviewUrl(url)

    const reader = new FileReader()
    reader.onloadend = () => {
      const img = new Image()
      img.onload = () => {
        const canvas = document.createElement('canvas')
        canvas.width = img.width
        canvas.height = img.height
        const ctx = canvas.getContext('2d')
        ctx.drawImage(img, 0, 0)
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
        let blackPixelCount = 0
        let totalGreen = 0

        for (let i = 1; i < imageData.data.length; i += 4)
          totalGreen += imageData.data[i]
        const meanGreen = totalGreen / (imageData.data.length / 4)

        for (let i = 0; i < imageData.data.length; i += 4) {
          let gray = imageData.data[i + 1] * 0.587
          if (gray < meanGreen / 1.5) { gray = 0; blackPixelCount++ }
          else gray = 255
          imageData.data[i] = gray
          imageData.data[i + 1] = gray
          imageData.data[i + 2] = gray
          imageData.data[i + 3] = 255
        }

        ctx.putImageData(imageData, 0, 0)
        const greenPct = ((blackPixelCount / (canvas.width * canvas.height)) * 100).toFixed(1)
        setProcessedUrl(canvas.toDataURL())
        setResult({ green: parseFloat(greenPct), idle: (100 - parseFloat(greenPct)).toFixed(1) })
        setProcessing(false)
      }
      img.src = reader.result
    }
    reader.readAsDataURL(file)
  }

  const chartData = result ? {
    datasets: [{
      data: [parseFloat(result.green), parseFloat(result.idle)],
      backgroundColor: ['#22c55e', 'rgba(34, 197, 94, 0.10)'],
      borderColor: ['#22c55e', 'rgba(34, 197, 94, 0.20)'],
      borderWidth: 2,
      hoverBackgroundColor: ['#4ade80', 'rgba(34, 197, 94, 0.15)'],
    }],
    labels: ['Green Cover', 'Non-vegetated'],
  } : null

  const chartOptions = {
    cutout: '70%',
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: 'rgba(13, 22, 17, 0.95)',
        borderColor: 'rgba(34, 197, 94, 0.3)',
        borderWidth: 1,
        titleColor: '#e2f5e9',
        bodyColor: '#a7c4af',
        callbacks: { label: ctx => `${ctx.label}: ${ctx.parsed.toFixed(1)}%` }
      }
    },
    animation: { duration: 800 }
  }

  return (
    <div className={styles.panel}>
      <div className={styles.header}>
        <div className={styles.headerIcon}><LeafIcon size={24} /></div>
        <div>
          <h1 className={styles.title}>Green Cover</h1>
          <p className={styles.subtitle}>Pixel-level vegetation segmentation</p>
        </div>
      </div>

      <UploadZone onFile={processImage} label="aerial image" />

      {processing && (
        <div className={styles.processingState}>
          <div className={styles.spinner} />
          <p>Analysing green pixels…</p>
        </div>
      )}

      {result && !processing && (
        <div className={styles.results}>
          {/* Donut chart */}
          <div className={styles.chartCard}>
            <div className={styles.donutWrap}>
              <Doughnut data={chartData} options={chartOptions} />
              <div className={styles.donutCenter}>
                <span className={styles.donutNum}>{result.green}%</span>
                <span className={styles.donutLabel}>green</span>
              </div>
            </div>
            <div className={styles.legend}>
              <div className={styles.legendItem}>
                <div className={styles.legendDot} style={{ background: '#22c55e' }} />
                <span>Green Cover — {result.green}%</span>
              </div>
              <div className={styles.legendItem}>
                <div className={styles.legendDot} style={{ background: 'rgba(34, 197, 94, 0.20)', border: '1px solid rgba(34,197,94,0.3)' }} />
                <span>Non-vegetated — {result.idle}%</span>
              </div>
            </div>
          </div>

          {/* Image comparison */}
          <div className={styles.imageComparison}>
            <div className={styles.imgBox}>
              <h3 className={styles.imgBoxTitle}>Original</h3>
              <img src={previewUrl} alt="Uploaded aerial image" className={styles.compImg} />
            </div>
            <div className={styles.imgBox}>
              <h3 className={styles.imgBoxTitle}>Green Analysis</h3>
              <img src={processedUrl} alt="Processed green cover mask" className={styles.compImg} />
            </div>
          </div>
        </div>
      )}

      {!result && !processing && (
        <div className={styles.emptyState}>
          <LeafIcon size={48} className={styles.emptyIcon} />
          <p className={styles.emptyTitle}>Upload an image to see green cover analysis</p>
        </div>
      )}
    </div>
  )
}
