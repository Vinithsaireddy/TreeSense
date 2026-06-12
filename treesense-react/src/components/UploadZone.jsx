import { useState, useRef, useCallback } from 'react'
import styles from './UploadZone.module.css'
import { UploadIcon, AlertIcon } from './Icons'

const ACCEPTED = ['image/jpeg', 'image/png', 'image/tiff', 'image/webp']
const MAX_SIZE = 20 * 1024 * 1024 // 20 MB

export default function UploadZone({ onFile, label = 'aerial image' }) {
  const [state, setState] = useState('idle') // idle | hover | loaded | error
  const [preview, setPreview] = useState(null)
  const [filename, setFilename] = useState('')
  const [filesize, setFilesize] = useState('')
  const [errorMsg, setErrorMsg] = useState('')
  const inputRef = useRef(null)

  const handleFile = useCallback((file) => {
    if (!file) return
    if (!ACCEPTED.includes(file.type)) {
      setState('error')
      setErrorMsg(`"${file.name}" isn't supported. Use JPG, PNG, or TIFF.`)
      return
    }
    if (file.size > MAX_SIZE) {
      setState('error')
      setErrorMsg(`File too large (${(file.size / 1024 / 1024).toFixed(1)} MB). Max is 20 MB.`)
      return
    }
    const url = URL.createObjectURL(file)
    setPreview(url)
    setFilename(file.name)
    setFilesize((file.size / 1024).toFixed(0) + ' KB')
    setState('loaded')
    onFile && onFile(file)
  }, [onFile])

  const onDrop = useCallback((e) => {
    e.preventDefault()
    setState('idle')
    handleFile(e.dataTransfer.files[0])
  }, [handleFile])

  const onDragOver = useCallback((e) => {
    e.preventDefault()
    setState('hover')
  }, [])

  const onDragLeave = useCallback(() => {
    setState('idle')
  }, [])

  const zoneClass = [
    styles.zone,
    state === 'hover'  ? styles.zoneHover  : '',
    state === 'loaded' ? styles.zoneLoaded : '',
    state === 'error'  ? styles.zoneError  : '',
  ].join(' ')

  return (
    <div
      className={zoneClass}
      onDrop={onDrop}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onClick={() => state !== 'loaded' && inputRef.current?.click()}
      role="button"
      tabIndex={0}
      onKeyDown={e => e.key === 'Enter' && inputRef.current?.click()}
      aria-label={`Upload ${label}`}
    >
      <input
        ref={inputRef}
        type="file"
        id="fileInput"
        accept="image/*"
        hidden
        onChange={e => handleFile(e.target.files[0])}
      />

      {state === 'loaded' ? (
        <div className={styles.loadedContent}>
          <img src={preview} alt="Uploaded preview" className={styles.preview} />
          <div className={styles.loadedMeta}>
            <span className={styles.loadedName}>{filename}</span>
            <span className={styles.loadedSize}>{filesize}</span>
            <button
              className={styles.changeBtn}
              onClick={e => { e.stopPropagation(); inputRef.current?.click() }}
              id="change-image-btn"
            >
              Change image
            </button>
          </div>
        </div>
      ) : state === 'error' ? (
        <div className={styles.errorContent}>
          <AlertIcon size={32} className={styles.errorIcon} />
          <p className={styles.errorMsg}>{errorMsg}</p>
          <button
            className={styles.retryBtn}
            onClick={e => { e.stopPropagation(); setState('idle'); setErrorMsg('') }}
            id="upload-retry-btn"
          >
            Try again
          </button>
        </div>
      ) : (
        <div className={styles.idleContent}>
          <div className={styles.iconWrap}>
            <UploadIcon size={36} className={styles.uploadIcon} />
          </div>
          <p className={styles.primary}>Drop {label} here</p>
          <p className={styles.secondary}>
            or{' '}
            <label htmlFor="fileInput" className={styles.browseLabel}
              onClick={e => e.stopPropagation()}>
              browse files
            </label>
          </p>
          <p className={styles.hint}>Supports JPG, PNG, TIFF · Max 20 MB</p>
        </div>
      )}
    </div>
  )
}
