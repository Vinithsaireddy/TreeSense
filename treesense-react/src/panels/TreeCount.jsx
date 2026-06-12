import { useState, useRef, useEffect, useCallback } from 'react'
// tf is loaded globally via <script src="tf.min.js"> in index.html
import styles from './TreeCount.module.css'
import UploadZone from '../components/UploadZone'
import InferenceLoader from '../components/InferenceLoader'
import { EyeIcon, EyeOffIcon, TreeIcon, AlertIcon } from '../components/Icons'

// ── Constants ────────────────────────────────────────────
const CONFIDENCE_THRESHOLD = 0.35
const DRAW_THRESHOLD = 0.55
const MODEL_URL = '/web_model/model.json'
const LEAF_COLOR = 'rgba(74, 222, 128, 0.92)'
const INPUT_SIZE = 640
const NMS_IOU_THRESHOLD = 0.7
const NMS_MAX_BOXES = 500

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

  // ── OPTIMIZATION 1: Store model in ref (stable, no re-renders) ──
  const modelRef = useRef(null)
  const [modelReady, setModelReady] = useState(false)

  const canvasRef = useRef(null)
  const imgRef = useRef(null)

  const displayCount = useCountUp(boxes?.length ?? 0)
  const avgConf = boxes?.length
    ? (boxes.reduce((s, b) => s + b[4], 0) / boxes.length * 100).toFixed(1)
    : '—'
  const highConf = boxes?.filter(b => b[4] >= DRAW_THRESHOLD).length ?? 0

  // ── OPTIMIZATION 1 + 2: Load model once on mount & warm up ──────
  useEffect(() => {
    async function initModel() {
      try {
        const tf = window.tf
        if (!tf) return

        setStage(0) // "Loading model…"
        const model = await tf.loadGraphModel(MODEL_URL)
        modelRef.current = model

        // OPTIMIZATION 2: Warm-up — forces GPU shader compilation
        // so the first real prediction is instant
        const dummy = tf.zeros([1, INPUT_SIZE, INPUT_SIZE, 3])
        const warmupOut = model.predict(dummy)
        warmupOut.dispose()
        dummy.dispose()

        setModelReady(true)
        console.log('[TreeSense] Model loaded & warmed up ✓')
      } catch (e) {
        console.error('[TreeSense] Model init failed:', e)
        setError('Model failed to load. Ensure the web_model files are in public/web_model/.')
      }
    }
    initModel()
  }, []) // runs exactly once on mount

  // ── Run inference ────────────────────────────────────────
  const handleFile = useCallback(async (f) => {
    setFile(f)
    setBoxes(null)
    setError(null)
    setInferring(true)

    try {
      const tf = window.tf
      if (!tf) throw new Error('TensorFlow.js not loaded — check internet connection')
      if (!modelRef.current) throw new Error('Model not ready yet — please wait a moment and try again')

      // Stage 1: preprocess
      setStage(1)
      const { tensor, iw, ih } = await preprocessImage(f, INPUT_SIZE)

      // Stage 2: detect (model already loaded — this is now fast!)
      setStage(2)
      const rawOutput = modelRef.current.predict(tensor)
      const outputShape = rawOutput.shape
      console.log('[TreeSense] model output shape:', outputShape)

      // Stage 3: post-process with built-in NMS
      setStage(3)
      const detections = await processOutput(tf, rawOutput, outputShape, iw, ih)

      rawOutput.dispose()
      tensor.dispose()

      setBoxes(detections)
    } catch (e) {
      console.error(e)
      setError(e.message || 'Model failed to run. Please try again.')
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
          <p className={styles.subtitle}>
            YOLOv8 aerial canopy detection · local TF.js model
            {!modelReady && !error && (
              <span style={{ color: 'var(--color-canopy)', marginLeft: 8, fontSize: '0.75em' }}>
                ⏳ Warming up model…
              </span>
            )}
            {modelReady && (
              <span style={{ color: 'var(--color-canopy)', marginLeft: 8, fontSize: '0.75em' }}>
                ✓ Model ready
              </span>
            )}
          </p>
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

// OPTIMIZATION 4: All intermediate tensors wrapped in tf.tidy → zero memory leaks
async function preprocessImage(file, size) {
  const tf = window.tf
  return new Promise((resolve) => {
    const img = new Image()
    img.onload = () => {
      const iw = img.naturalWidth
      const ih = img.naturalHeight
      const canvas = document.createElement('canvas')
      canvas.width = size; canvas.height = size
      canvas.getContext('2d').drawImage(img, 0, 0, size, size)

      // tf.tidy disposes every intermediate tensor automatically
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
 * OPTIMIZATION 3: Uses tf.image.nonMaxSuppressionAsync() instead of
 * manual JavaScript IoU loop — runs on GPU/WASM, far faster for dense scenes.
 */
async function processOutput(tf, rawOutput, outputShape, iw, ih) {
  const dim1 = outputShape[1]
  const dim2 = outputShape[2]

  let numBoxes, channelsFirst
  if (dim1 === 5 && dim2 === 8400) {
    numBoxes = 8400; channelsFirst = true
  } else if (dim1 === 8400 && dim2 === 5) {
    numBoxes = 8400; channelsFirst = false
  } else {
    numBoxes = Math.max(dim1, dim2)
    channelsFirst = dim1 < dim2
    console.warn('[TreeSense] Unexpected output shape:', outputShape)
  }

  const data = await rawOutput.data()

  const get = channelsFirst
    ? (ch, i) => data[ch * numBoxes + i]
    : (ch, i) => data[i * 5 + ch]

  // Collect raw boxes & scores above confidence threshold
  const rawBoxes = []  // [y1, x1, y2, x2] — format required by tf NMS
  const scores = []

  for (let i = 0; i < numBoxes; i++) {
    const conf = get(4, i)
    if (conf < CONFIDENCE_THRESHOLD) continue

    const cx = get(0, i)
    const cy = get(1, i)
    const w  = get(2, i)
    const h  = get(3, i)

    // Convert to pixel coords
    const x1 = ((cx - w / 2) / 640) * iw
    const y1 = ((cy - h / 2) / 640) * ih
    const x2 = ((cx + w / 2) / 640) * iw
    const y2 = ((cy + h / 2) / 640) * ih

    if (x2 <= x1 || y2 <= y1) continue

    // tf NMS expects [y1, x1, y2, x2] normalized 0–1
    rawBoxes.push([y1 / ih, x1 / iw, y2 / ih, x2 / iw])
    scores.push(conf)
  }

  if (rawBoxes.length === 0) return []

  // OPTIMIZATION 3: GPU-accelerated NMS
  const boxTensor   = tf.tensor2d(rawBoxes)
  const scoreTensor = tf.tensor1d(scores)

  const selectedIndices = await tf.image.nonMaxSuppressionAsync(
    boxTensor,
    scoreTensor,
    NMS_MAX_BOXES,
    NMS_IOU_THRESHOLD,
    CONFIDENCE_THRESHOLD
  )

  const indices = await selectedIndices.data()
  selectedIndices.dispose()
  boxTensor.dispose()
  scoreTensor.dispose()

  // Build final result in [x1, y1, x2, y2, conf] format
  return Array.from(indices).map(i => {
    const [ny1, nx1, ny2, nx2] = rawBoxes[i]
    return [nx1 * iw, ny1 * ih, nx2 * iw, ny2 * ih, scores[i]]
  })
}
