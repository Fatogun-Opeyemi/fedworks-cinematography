import React, { useEffect } from 'react'
import { AnimatePresence, motion } from 'motion/react'

const STYLES = `
.video-embed-modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 10000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: clamp(16px, 3vw, 40px);
  background: rgba(0, 0, 0, 0.94);
  backdrop-filter: blur(8px);
}

.video-embed-modal-inner {
  position: relative;
  width: min(1400px, 100%);
  background: #000;
  box-shadow: 0 24px 80px rgba(0, 0, 0, 0.5);
}

.video-embed-modal-frame {
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 9;
  background: #000;
}

.video-embed-modal-frame iframe {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  border: 0;
}

.video-embed-modal-close {
  position: absolute;
  top: 12px;
  right: 12px;
  z-index: 5;
  width: 40px;
  height: 40px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  border: 1px solid rgba(255, 255, 255, 0.35);
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.55);
  color: #fff;
  cursor: pointer;
  backdrop-filter: blur(6px);
  transition: background 160ms ease, transform 160ms ease;
}

.video-embed-modal-close:hover {
  background: rgba(0, 0, 0, 0.85);
  transform: scale(1.04);
}

.video-embed-modal-close svg {
  width: 17px;
  height: 17px;
}

@media (max-width: 640px) {
  .video-embed-modal-backdrop {
    padding: 8px;
  }
  .video-embed-modal-close {
    top: 8px;
    right: 8px;
    width: 34px;
    height: 34px;
  }
}
`

function ensureStyles() {
    if (typeof document === 'undefined') return
    if (document.getElementById('video-embed-modal-styles')) return
    const el = document.createElement('style')
    el.id = 'video-embed-modal-styles'
    el.textContent = STYLES
    document.head.appendChild(el)
}

export default function VideoEmbedModal({ isOpen, onClose, info, title }) {
    useEffect(() => {
        ensureStyles()
    }, [])

    useEffect(() => {
        if (!isOpen) return undefined

        const handleKey = (event) => {
            if (event.key === 'Escape') onClose?.()
        }

        const previousOverflow = document.body.style.overflow
        document.body.style.overflow = 'hidden'
        window.addEventListener('keydown', handleKey)

        return () => {
            document.body.style.overflow = previousOverflow
            window.removeEventListener('keydown', handleKey)
        }
    }, [isOpen, onClose])

    return (
        <AnimatePresence>
            {isOpen && info && (
                <motion.div
                    className="video-embed-modal-backdrop"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    onClick={onClose}
                    role="dialog"
                    aria-modal="true"
                    aria-label={title || 'Video'}
                >
                    <motion.div
                        className="video-embed-modal-inner"
                        initial={{ opacity: 0, scale: 0.97 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.97 }}
                        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                        onClick={(event) => event.stopPropagation()}
                    >
                        <button
                            type="button"
                            className="video-embed-modal-close"
                            onClick={onClose}
                            aria-label="Close video"
                        >
                            <svg
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.6"
                                strokeLinecap="round"
                            >
                                <line x1="6" y1="6" x2="18" y2="18" />
                                <line x1="18" y1="6" x2="6" y2="18" />
                            </svg>
                        </button>

                        <div className="video-embed-modal-frame">
                            <iframe
                                src={info.embedUrl}
                                title={title || 'Video'}
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                allowFullScreen
                                loading="lazy"
                            />
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    )
}