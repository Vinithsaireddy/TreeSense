import styles from './LandingPage.module.css'
import { TreeIcon, LeafIcon } from '../components/Icons'

export default function LandingPage({ onStart }) {
  return (
    <div className={styles.page}>
      {/* ── HEADER ── */}
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <div className={styles.logo}>
            <TreeIcon size={28} className={styles.logoIcon} />
            <span className={styles.logoText}>TreeSense</span>
          </div>
          <nav className={styles.nav}>
            <a href="#features" className={styles.navLink}>Features</a>
            <button onClick={onStart} className={styles.navCta}>
              Launch App
            </button>
          </nav>
        </div>
      </header>

      {/* ── HERO ── */}
      <section className={styles.hero}>
        <div className={styles.heroContent}>
          <div className={styles.heroBadge}>
            <LeafIcon size={14} />
            SIH 2023 · Environmental Monitoring
          </div>
          <h1 className={styles.heroTitle}>
            Count every tree.<br />
            <span className={styles.heroAccent}>Before they're gone.</span>
          </h1>
          <p className={styles.heroSub}>
            TreeSense uses YOLO-based aerial image analysis to enumerate tree canopies,
            measure green cover, and compute optimal survey routes — directly in your browser.
          </p>
          <div className={styles.heroCtas}>
            <button onClick={onStart} className={styles.ctaPrimary} id="hero-cta">
              Upload Imagery →
            </button>
            <a href="#features" className={styles.ctaSecondary}>
              See what it does
            </a>
          </div>
          <div className={styles.heroStats}>
            <div className={styles.heroStat}>
              <span className={styles.heroStatNum}>YOLOv8</span>
              <span className={styles.heroStatLabel}>Detection Model</span>
            </div>
            <div className={styles.heroStatDivider} />
            <div className={styles.heroStat}>
              <span className={styles.heroStatNum}>In-browser</span>
              <span className={styles.heroStatLabel}>No server upload</span>
            </div>
            <div className={styles.heroStatDivider} />
            <div className={styles.heroStat}>
              <span className={styles.heroStatNum}>ONNX</span>
              <span className={styles.heroStatLabel}>Runtime engine</span>
            </div>
          </div>
        </div>
        <div className={styles.heroVisual}>
          <div className={styles.heroImageFrame}>
            <div className={styles.heroImageOverlay}>
              <div className={styles.heroImageGrid}>
                {/* Decorative aerial grid pattern */}
                {Array.from({ length: 20 }).map((_, i) => (
                  <div key={i} className={styles.heroGridCell}
                    style={{ animationDelay: `${(i * 0.15) % 2}s` }} />
                ))}
              </div>
              <div className={styles.heroDetectionDemo}>
                <div className={styles.demoBbox} style={{ top: '18%', left: '22%', width: '14%', height: '16%' }} />
                <div className={styles.demoBbox} style={{ top: '38%', left: '54%', width: '12%', height: '14%' }} />
                <div className={styles.demoBbox} style={{ top: '55%', left: '30%', width: '13%', height: '15%' }} />
                <div className={styles.demoBbox} style={{ top: '25%', left: '68%', width: '11%', height: '13%' }} />
                <div className={styles.demoBbox} style={{ top: '62%', left: '62%', width: '10%', height: '12%' }} />
                <div className={styles.demoCount}>
                  <span className={styles.demoCountNum}>142</span>
                  <span className={styles.demoCountLabel}>trees detected</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section id="features" className={styles.features}>
        <div className={styles.featuresInner}>
          <p className={styles.featuresEyebrow}>Capabilities</p>
          <h2 className={styles.featuresTitle}>Everything for aerial tree analysis</h2>
          <div className={styles.featureCards}>
            {FEATURES.map((f) => (
              <div key={f.title} className={styles.featureCard}>
                <div className={styles.featureIconWrap}>
                  <f.Icon size={28} />
                </div>
                <h3 className={styles.featureCardTitle}>{f.title}</h3>
                <p className={styles.featureCardDesc}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA BANNER ── */}
      <section className={styles.ctaBanner}>
        <div className={styles.ctaBannerInner}>
          <h2 className={styles.ctaBannerTitle}>Ready to analyse your imagery?</h2>
          <p className={styles.ctaBannerSub}>Upload any aerial or satellite image — results in seconds, no account needed.</p>
          <button onClick={onStart} className={styles.ctaPrimary} id="banner-cta">
            Upload Imagery →
          </button>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <div className={styles.footerLogo}>
            <TreeIcon size={20} className={styles.logoIcon} />
            <span>TreeSense Imaging</span>
          </div>
          <p className={styles.footerCopy}>© 2023 TreeSense Imaging · Built for SIH 2023</p>
          <div className={styles.footerLinks}>
            <a href="https://github.com" target="_blank" rel="noreferrer" className={styles.footerLink}>GitHub</a>
          </div>
        </div>
      </footer>
    </div>
  )
}

const FEATURES = [
  {
    Icon: TreeIcon,
    title: 'Tree Enumeration',
    desc: 'YOLO-powered canopy detection counts individual trees from aerial images with bounding box precision.'
  },
  {
    Icon: LeafIcon,
    title: 'Green Cover %',
    desc: 'Pixel-level segmentation quantifies vegetated area as a percentage of total image coverage.'
  }
]
