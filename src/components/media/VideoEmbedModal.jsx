import React, { useEffect, useRef, useState } from 'react'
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
  overflow: hidden;
}

.video-embed-modal-frame iframe {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  border: 0;
}

.video-embed-player-mount {
  position: absolute;
  inset: 0;
}

.video-embed-player-mount iframe {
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

.video-embed-fallback {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 18px;
  padding: 32px;
  text-align: center;
  color: #fff;
  background: #000;
  z-index: 4;
}

.video-embed-fallback-icon {
  width: 48px;
  height: 48px;
  opacity: 0.55;
}

.video-embed-fallback-title {
  margin: 0;
  font-size: clamp(16px, 2vw, 20px);
  font-weight: 600;
  color: #fff;
}

.video-embed-fallback-text {
  margin: 0;
  max-width: 420px;
  font-size: clamp(13px, 1.4vw, 15px);
  line-height: 1.5;
  color: rgba(255, 255, 255, 0.7);
}

.video-embed-fallback-cta {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 12px 22px;
  border-radius: 999px;
  background: #f00;
  color: #fff;
  font-weight: 600;
  font-size: 14px;
  text-decoration: none;
  transition: background 160ms ease, transform 160ms ease;
}

.video-embed-fallback-cta:hover {
  background: #d00;
  transform: translateY(-1px);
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
  .video-embed-fallback {
    padding: 20px;
    gap: 14px;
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

// Load the YouTube IFrame API script exactly once per page.
let ytApiPromise = null
function loadYouTubeApi() {
    if (ytApiPromise) return ytApiPromise
    ytApiPromise = new Promise((resolve, reject) => {
        if (window.YT?.Player) return resolve(window.YT)
        const prev = window.onYouTubeIframeAPIReady
        window.onYouTubeIframeAPIReady = () => {
            prev?.()
            resolve(window.YT)
        }
        const tag = document.createElement('script')
        tag.src = 'https://www.youtube.com/iframe_api'
        tag.async = true
        tag.onerror = () => reject(new Error('Failed to load YouTube IFrame API'))
        document.body.appendChild(tag)
    })
    return ytApiPromise
}

function extractYouTubeId(url) {
    if (!url) return null
    try {
        const u = new URL(url)
        if (u.hostname === 'youtu.be') return u.pathname.slice(1)
        if (u.hostname.endsWith('youtube.com')) {
            if (u.pathname === '/watch') return u.searchParams.get('v')
            const parts = u.pathname.split('/').filter(Boolean)
            if (['embed', 'shorts', 'v'].includes(parts[0])) return parts[1]
        }
        return null
    } catch {
        return null
    }
}

// YouTube IFrame API error codes we treat as "cannot play here".
// 2   = invalid parameter
// 5   = HTML5 player error
// 100 = video not found / removed
// 101 = embedding disallowed by owner
// 150 = embedding disallowed by owner (same as 101, common for Vevo)
const UNAVAILABLE_ERROR_CODES = new Set([2, 5, 100, 101, 150])

export default function VideoEmbedModal({ isOpen, onClose, info, title }) {
    const containerRef = useRef(null)
    const playerRef = useRef(null)
    const [unavailable, setUnavailable] = useState(false)

    const videoId = info?.provider === 'youtube' ? extractYouTubeId(info.url) : null
    const isYouTube = Boolean(videoId)
    const watchUrl = isYouTube
        ? `https://www.youtube.com/watch?v=${videoId}`
        : info?.url

    useEffect(() => {
        ensureStyles()
    }, [])

    // Initialize / tear down the YouTube player when the modal opens or closes.
    useEffect(() => {
        if (!isOpen) return undefined
        setUnavailable(false)

        // Non-YouTube providers render a plain iframe — nothing to do here.
        if (!isYouTube) return undefined

        let cancelled = false
        const container = containerRef.current
        if (!container) return undefined
        container.innerHTML = ''

        // If the API never responds (blocked script, network, etc.) fall back.
        const timeoutId = setTimeout(() => {
            if (!cancelled && !playerRef.current) setUnavailable(true)
        }, 8000)

        loadYouTubeApi()
            .then((YT) => {
                if (cancelled || !YT?.Player) return
                clearTimeout(timeoutId)

                const mount = document.createElement('div')
                container.appendChild(mount)

                playerRef.current = new YT.Player(mount, {
                    videoId,
                    playerVars: {
                        autoplay: 1,
                        rel: 0,
                        playsinline: 1,
                    },
                    events: {
                        onError: (e) => {
                            if (UNAVAILABLE_ERROR_CODES.has(e.data)) setUnavailable(true)
                        },
                    },
                })
            })
            .catch(() => {
                clearTimeout(timeoutId)
                if (!cancelled) setUnavailable(true)
            })

        return () => {
            cancelled = true
            clearTimeout(timeoutId)
            try {
                playerRef.current?.destroy?.()
            } catch {
                /* ignore */
            }
            playerRef.current = null
            if (container) container.innerHTML = ''
        }
    }, [isOpen, isYouTube, videoId])

    // Close on Escape + lock body scroll.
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
                            {unavailable ? (
                                <div className="video-embed-fallback">
                                    <svg
                                        className="video-embed-fallback-icon"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="1.5"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        aria-hidden="true"
                                    >
                                        <rect x="2" y="5" width="20" height="14" rx="2" />
                                        <line x1="10" y1="9" x2="15" y2="12" />
                                        <line x1="15" y1="12" x2="10" y2="15" />
                                        <line x1="10" y1="9" x2="10" y2="15" />
                                    </svg>
                                    <h4 className="video-embed-fallback-title">
                                        This video can’t play here
                                    </h4>
                                    <p className="video-embed-fallback-text">
                                        The rights holder has disabled playback on this site.
                                        You can watch it directly on YouTube instead.
                                    </p>
                                    <a
                                        className="video-embed-fallback-cta"
                                        href={watchUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                    >
                                        Watch on YouTube
                                        <svg
                                            viewBox="0 0 24 24"
                                            width="14"
                                            height="14"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth="2"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            aria-hidden="true"
                                        >
                                            <path d="M7 17L17 7" />
                                            <path d="M7 7h10v10" />
                                        </svg>
                                    </a>
                                </div>
                            ) : isYouTube ? (
                                <div ref={containerRef} className="video-embed-player-mount" />
                            ) : (
                                <iframe
                                    src={info.embedUrl}
                                    title={title || 'Video'}
                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                    allowFullScreen
                                    loading="lazy"
                                />
                            )}
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    )
}