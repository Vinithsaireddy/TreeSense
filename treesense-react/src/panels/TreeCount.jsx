import { useState, useRef, useEffect, useCallback } from 'react'
// tf is loaded globally via <script src="tf.min.js"> in index.html
// Accessed inside functions (not at module scope) to avoid timing issues.
import styles from './TreeCount.module.css'
import UploadZone from '../components/UploadZone'
import InferenceLoader from '../components/InferenceLoader'
import { EyeIcon, EyeOffIcon, TreeIcon, AlertIcon } from '../components/Icons'

// ── Constants ────────────────────────────────────────────
const CONFIDENCE_THRESHOLD = 0.35
const DRAW_THRESHOLD = 0.55
// Local TF.js web model — served from public/web_model/ by Vite
const MODEL_URL = '/web_model/model.json'
const LEAF_COLOR = 'rgba(74, 222, 128, 0.92)'
const INPUT_SIZE = 640

// ── Count animation hook ─────────────────────────────────
function useCountUp(target, duration = 800) {
  const [count, setCount] = useState(0)
  useEffect(() => {
    if (target === null || target === undefined) return
    let start = null
    const step = (ts) => {
      if (!start) start = ts
      const p = Math.min((ts - start) / duration, 1)
      setCount(Math.round(p * target))
      if (p < 1) requestAnimationFrame(step)
    }
    requestAnimationFrame(step)
  }, [target, duration])
  return count
}

export default function TreeCount() {
  const [file, setFile] = useState(null)
  const [inferring, setInferring] = useState(false)
  const [stage, setStage] = useState(0)
  const [boxes, setBoxes] = useState(null)
  const [showBoxes, setShowBoxes] = useState(true)
  const [error, setError] = useState(null)
  const canvasRef = useRef(null)
  const imgRef = useRef(null)

  const displayCount = useCountUp(boxes?.length ?? 0)
  const avgConf = boxes?.length
    ? (boxes.reduce((s, b) => s + b[4], 0) / boxes.length * 100).toFixed(1)
    : '—'
  const highConf = boxes?.filter(b => b[4] >= DRAW_THRESHOLD).length ?? 0

  // ── Run inference ────────────────────────────────────────
  const handleFile = useCallback(async (f) => {
    setFile(f)
    setBoxes(null)
    setError(null)
    setInferring(true)
    setStage(0)

    try {
      const tf = window.tf
      if (!tf) throw new Error('TensorFlow.js not loaded — check internet connection')
      // Stage 0: load model (tf is statically imported at top)
      setStage(0)
      const model = await tf.loadGraphModel(MODEL_URL)

      // Stage 1: preprocess
      setStage(1)
      const { tensor, iw, ih } = await preprocessImage(f, INPUT_SIZE)

      // Stage 2: detect
      setStage(2)
      const rawOutput = model.predict(tensor)
      const outputShape = rawOutput.shape   // log actual shape for debugging
      console.log('[TreeSense] model output shape:', outputShape)
      const data = await rawOutput.data()
      rawOutput.dispose()
      tensor.dispose()

      // Stage 3: post-process
      setStage(3)
      const detections = processOutput(data, outputShape, iw, ih)
      setBoxes(detections)
    } catch (e) {
      console.error(e)
      setError('Model failed to load or run. Ensure the web_model files are in public/web_model/.')
    } finally {
      setInferring(false)
    }
  }, [])

  // ── Draw bounding boxes ───────────────────────────────────
  useEffect(() => {
    if (!boxes || !canvasRef.current || !imgRef.current) return
    const img = imgRef.current
    const canvas = canvasRef.current
    canvas.width = img.naturalWidth
    canvas.height = img.naturalHeight
    const ctx = canvas.getContext('2d')
    ctx.clearRect(0, 0, canvas.width, canvas.height)

    if (!showBoxes) return

    boxes.forEach(([x1, y1, x2, y2, prob]) => {
      ctx.strokeStyle = LEAF_COLOR
      ctx.lineWidth = 3
      ctx.strokeRect(x1, y1, x2 - x1, y2 - y1)

      if (prob >= DRAW_THRESHOLD) {
        const label = `${(prob * 100).toFixed(0)}%`
        ctx.font = `bold 13px 'JetBrains Mono', monospace`
        const tw = ctx.measureText(label).width
        ctx.fillStyle = LEAF_COLOR
        ctx.fillRect(x1, y1 - 22, tw + 8, 20)
        ctx.fillStyle = '#fff'
        ctx.fillText(label, x1 + 4, y1 - 6)
      }
    })
  }, [boxes, showBoxes])

  return (
    <div className={styles.panel}>
      <div className={styles.header}>
        <div className={styles.headerIcon}><TreeIcon size={24} /></div>
        <div>
          <h1 className={styles.title}>Tree Count</h1>
          <p className={styles.subtitle}>YOLOv8 aerial canopy detection · local TF.js model</p>
        </div>
      </div>

      <div className={styles.body}>
        <div className={styles.uploadSection}>
          <UploadZone onFile={handleFile} label="aerial image" />
        </div>

        {/* Empty state */}
        {!file && !inferring && !error && (
          <div className={styles.emptyState}>
            <TreeIcon size={48} className={styles.emptyIcon} />
            <p className={styles.emptyTitle}>Upload an aerial image to begin</p>
            <p className={styles.emptySub}>
              Supports JPG, PNG, TIFF · Runs fully in-browser · No data leaves your device
            </p>
          </div>
        )}

        {/* Error state */}
        {error && (
          <div className={styles.errorState}>
            <AlertIcon size={32} className={styles.errorIcon} />
            <p className={styles.errorTitle}>{error}</p>
            <button className={styles.retryBtn} id="model-retry-btn"
              onClick={() => { setError(null); setFile(null) }}>
              Try again
            </button>
          </div>
        )}

        {/* Loading */}
        {inferring && (
          <div className={styles.loaderWrap}>
            <InferenceLoader visible={true} stage={stage} />
          </div>
        )}

        {/* Results */}
        {boxes !== null && !error && (
          <div className={styles.results}>
            {/* Result cards */}
            <div className={styles.resultCards}>
              <div className={styles.resultCard} style={{ '--card-delay': '0ms' }}>
                <span className={styles.resultCardLabel}>Trees Detected</span>
                <span className={styles.resultNum}>{displayCount}</span>
                <span className={styles.resultSub}>total canopy detections</span>
              </div>
              <div className={styles.resultCard} style={{ '--card-delay': '80ms' }}>
                <span className={styles.resultCardLabel}>Avg Confidence</span>
                <span className={styles.resultNum}>
                  {avgConf}<span className={styles.resultUnit}>%</span>
                </span>
                <span className={styles.resultSub}>detection accuracy</span>
              </div>
              <div className={styles.resultCard} style={{ '--card-delay': '160ms' }}>
                <span className={styles.resultCardLabel}>High Confidence</span>
                <span className={styles.resultNum}>{highConf}</span>
                <span className={styles.resultSub}>above {(DRAW_THRESHOLD * 100).toFixed(0)}% threshold</span>
              </div>
            </div>

            {/* No trees */}
            {boxes.length === 0 && (
              <div className={styles.noTreesState}>
                <TreeIcon size={32} className={styles.emptyIcon} />
                <p className={styles.emptyTitle}>No trees detected in this image</p>
                <p className={styles.emptySub}>
                  Try an aerial image with clearer canopy contrast, or lower the detection threshold.
                </p>
              </div>
            )}

            {/* Canvas overlay */}
            {boxes.length > 0 && (
              <div className={styles.canvasSection}>
                <div className={styles.canvasHeader}>
                  <h3 className={styles.canvasTitle}>Detection Overlay</h3>
                  <button
                    className={styles.toggleBtn}
                    onClick={() => setShowBoxes(v => !v)}
                    id="toggle-boxes-btn"
                  >
                    {showBoxes ? <EyeOffIcon size={16} /> : <EyeIcon size={16} />}
                    {showBoxes ? 'Hide boxes' : 'Show boxes'}
                  </button>
                </div>
                <div className={styles.canvasWrap}>
                  <img
                    ref={imgRef}
                    src={URL.createObjectURL(file)}
                    alt={`Aerial image with ${boxes.length} detected tree canopies`}
                    className={styles.resultImg}
                  />
                  <canvas ref={canvasRef} className={styles.overlayCanvas} />
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

// ── Inference helpers ─────────────────────────────────────

async function preprocessImage(file, size) {
  const tf = window.tf
  return new Promise((resolve) => {
    const img = new Image()
    img.onload = () => {
      const iw = img.naturalWidth
      const ih = img.naturalHeight
      // Draw image on 640×640 canvas
      const canvas = document.createElement('canvas')
      canvas.width = size; canvas.height = size
      canvas.getContext('2d').drawImage(img, 0, 0, size, size)

      // TF.js model expects NHWC: [1, 640, 640, 3]
      // tf.browser.fromPixels returns [H,W,C] already — just add batch dim.
      // Do NOT transpose to CHW (that's for ONNX/PyTorch models only).
      const tensor = tf.tidy(() => {
        const imageTensor = tf.browser.fromPixels(canvas)            // [640,640,3]
        const normalised = imageTensor.toFloat().div(tf.scalar(255)) // [640,640,3], 0–1
        return normalised.expandDims(0)                              // [1,640,640,3] ✓
      })

      resolve({ tensor, iw, ih })
    }
    img.src = URL.createObjectURL(file)
  })
}

/**
 * Process raw output from TF.js YOLOv8 graph model.
 *
 * The TF.js converted model can produce two possible shapes:
 *   [1, 5, 8400]  — channels-first  → data[ch * 8400 + box]
 *   [1, 8400, 5]  — rows-first      → data[box * 5 + ch]
 *
 * We detect which layout by inspecting outputShape and read accordingly.
 * Channels: [cx, cy, w, h, conf]  — all in model-input pixel space (0–640).
 */
function processOutput(data, outputShape, iw, ih) {
  // Determine layout from shape
  // shape[1] is either numBoxes (rows-first) or numChannels (channels-first)
  const dim1 = outputShape[1]
  const dim2 = outputShape[2]

  let numBoxes, channelsFirst
  if (dim1 === 5 && dim2 === 8400) {
    // [1, 5, 8400] — channels-first
    numBoxes = 8400
    channelsFirst = true
  } else if (dim1 === 8400 && dim2 === 5) {
    // [1, 8400, 5] — rows-first
    numBoxes = 8400
    channelsFirst = false
  } else {
    // Unknown shape — try to infer
    numBoxes = Math.max(dim1, dim2)
    channelsFirst = dim1 < dim2
    console.warn('[TreeSense] Unexpected output shape:', outputShape, '— attempting best-guess layout')
  }

  const get = channelsFirst
    ? (ch, i) => data[ch * numBoxes + i]   // channels-first
    : (ch, i) => data[i * 5 + ch]          // rows-first

  let boxes = []
  for (let i = 0; i < numBoxes; i++) {
    const conf = get(4, i)
    if (conf < CONFIDENCE_THRESHOLD) continue

    const cx = get(0, i)  // centre x in model-space (0–640)
    const cy = get(1, i)  // centre y
    const w  = get(2, i)  // width
    const h  = get(3, i)  // height

    const x1 = ((cx - w / 2) / 640) * iw
    const y1 = ((cy - h / 2) / 640) * ih
    const x2 = ((cx + w / 2) / 640) * iw
    const y2 = ((cy + h / 2) / 640) * ih

    // Sanity-check: skip degenerate boxes
    if (x2 <= x1 || y2 <= y1) continue

    boxes.push([x1, y1, x2, y2, conf])
  }

  // NMS: greedy, sort by conf desc, suppress overlapping boxes
  boxes.sort((a, b) => b[4] - a[4])
  const result = []
  while (boxes.length > 0) {
    result.push(boxes[0])
    boxes = boxes.filter(b => iou(boxes[0], b) < 0.7)
  }
  return result
}

function iou(a, b) {
  const ix1 = Math.max(a[0], b[0]), iy1 = Math.max(a[1], b[1])
  const ix2 = Math.min(a[2], b[2]), iy2 = Math.min(a[3], b[3])
  const inter = Math.max(0, ix2 - ix1) * Math.max(0, iy2 - iy1)
  const aA = (a[2]-a[0])*(a[3]-a[1]), bA = (b[2]-b[0])*(b[3]-b[1])
  return inter / (aA + bA - inter)
}
