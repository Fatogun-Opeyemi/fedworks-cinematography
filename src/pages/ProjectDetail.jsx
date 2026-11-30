import React, { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'

import Reveal from '../components/Reveal.jsx'
import SectionHeader from '../components/SectionHeader.jsx'
import VideoPlayer from '../components/media/VideoPlayer.jsx'
import MediaImage from '../components/media/MediaImage.jsx'
import MediaViewer from '../components/media/MediaViewer.jsx'

import {
  getProjectBySlug,
  getFeaturedProjects,
  urlFor,
  getFileUrl,
  getCategoryLabel,
  formatProjectDate,
  getVideoEmbedInfo,
} from '../libs/sanity.js'

export default function ProjectDetail() {
  const { slug } = useParams()

  const [project, setProject] = useState(null)
  const [nextProject, setNextProject] = useState(null)
  const [loading, setLoading] = useState(true)
  const [lightboxImage, setLightboxImage] = useState(null)

  useEffect(() => {
    let mounted = true

    setLoading(true)

    async function loadProject() {
      try {
        const [current, featured] = await Promise.all([
          getProjectBySlug(slug),
          getFeaturedProjects(),
        ])

        if (!mounted) return

        setProject(current)

        if (
          current &&
          Array.isArray(featured) &&
          featured.length > 1
        ) {
          const sorted = [...featured].sort(
            (a, b) =>
              (a.sortOrder ?? 99) - (b.sortOrder ?? 99),
          )

          const currentIndex = sorted.findIndex(
            (p) => p._id === current._id,
          )

          if (currentIndex !== -1) {
            const next = sorted[(currentIndex + 1) % sorted.length]
            setNextProject(next)
          } else {
            setNextProject(null)
          }
        } else {
          setNextProject(null)
        }
      } catch (error) {
        console.error('Failed to load project:', error)
        if (!mounted) return
        setProject(null)
        setNextProject(null)
      } finally {
        if (mounted) {
          setLoading(false)
        }
      }
    }

    loadProject()

    return () => {
      mounted = false
    }
  }, [slug])

  /* Loading skeleton */
  if (loading) {
    return (
      <div
        className="editorial-page-section project-detail-page"
        style={{ minHeight: '80vh', paddingTop: '2rem' }}
      >
        <div className="site-container">
          <div className="project-detail-skeleton">
            <span className="project-detail-skeleton-line project-detail-skeleton-line--kicker" />
            <span className="project-detail-skeleton-line project-detail-skeleton-line--title" />
          </div>

          <div
            className="project-detail-primary"
            style={{ marginTop: '2.5rem', marginBottom: '5rem' }}
          >
            <div className="project-detail-primary-media">
              <div
                className="project-detail-skeleton-media"
                style={{ aspectRatio: '1.45' }}
              />
            </div>

            <div className="project-detail-primary-info">
              <span className="project-detail-skeleton-line project-detail-skeleton-line--label" />
              {Array.from({ length: 5 }).map((_, i) => (
                <div
                  key={i}
                  className="project-detail-skeleton-row"
                >
                  <span className="project-detail-skeleton-line project-detail-skeleton-line--cell" />
                  <span className="project-detail-skeleton-line project-detail-skeleton-line--cell" />
                </div>
              ))}
            </div>
          </div>

          <div
            className="project-detail-skeleton"
            style={{ marginBottom: '2rem' }}
          >
            <span className="project-detail-skeleton-line project-detail-skeleton-line--kicker" />
            <span className="project-detail-skeleton-line project-detail-skeleton-line--title" />
          </div>

          <div
            className="project-detail-skeleton-gallery"
            style={{
              display: 'grid',
              gridTemplateColumns:
                'repeat(auto-fit, minmax(320px, 1fr))',
              gap: '1.5rem',
            }}
          >
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="project-detail-skeleton-media"
                style={{ aspectRatio: '16 / 9' }}
              />
            ))}
          </div>
        </div>

        <style>{`
          @keyframes project-detail-shimmer {
            from { background-position: 100% 0; }
            to   { background-position: -100% 0; }
          }

          .project-detail-skeleton-line,
          .project-detail-skeleton-media {
            display: block;
            background: linear-gradient(
              100deg,
              #e9e7e3 25%,
              #f4f2ef 45%,
              #e9e7e3 65%
            );
            background-size: 300% 100%;
            animation: project-detail-shimmer 1.5s ease-in-out infinite;
            border-radius: 2px;
          }

          .project-detail-skeleton-line--kicker {
            width: 120px;
            height: 10px;
            margin-bottom: 14px;
          }

          .project-detail-skeleton-line--title {
            width: 60%;
            height: 28px;
          }

          .project-detail-skeleton-line--label {
            width: 140px;
            height: 10px;
            margin-bottom: 20px;
          }

          .project-detail-skeleton-line--cell {
            width: 100%;
            height: 12px;
          }

          .project-detail-skeleton-row {
            display: grid;
            grid-template-columns: 145px minmax(0, 1fr);
            column-gap: 1.5rem;
            padding: 0.9rem 0;
            border-top: 1px solid rgba(10, 10, 10, 0.08);
          }

          .project-detail-skeleton-media {
            width: 100%;
          }

          @media (prefers-reduced-motion: reduce) {
            .project-detail-skeleton-line,
            .project-detail-skeleton-media {
              animation: none;
            }
          }

          @media (max-width: 700px) {
            .project-detail-skeleton-row {
              grid-template-columns: 130px minmax(0, 1fr);
            }
          }
        `}</style>
      </div>
    )
  }

  if (!project) {
    return (
      <div
        className="editorial-page-section"
        style={{ minHeight: '80vh', paddingTop: '8rem' }}
      >
        <div className="site-container">
          <SectionHeader
            kicker="Document Status"
            title="Project Not Found"
            subtitle="The requested cinematography commission does not exist or has been archived."
          />

          <div style={{ marginTop: '2rem' }}>
            <Link to="/work" className="btn-primary-action">
              ← Return to Archive
            </Link>
          </div>
        </div>
      </div>
    )
  }

  const categories = Array.isArray(project.categories)
    ? project.categories
    : []

  const categoryLabel =
    categories.length > 0
      ? categories
        .map((category) => getCategoryLabel(category))
        .join(' · ')
      : ''

  const dateFormatted = formatProjectDate(project.month, project.year)

  const coverMedia = project.coverMedia || null

  const coverVideoUrl =
    coverMedia?.type === 'video'
      ? getFileUrl(coverMedia.video)
      : null

  const coverPosterUrl =
    coverMedia?.type === 'video'
      ? coverMedia.poster
        ? urlFor(coverMedia.poster)?.url()
        : null
      : null

  const coverImageUrl =
    coverMedia?.type === 'image'
      ? coverMedia.image
        ? urlFor(coverMedia.image)?.url()
        : null
      : null

  const hasVideo = Boolean(coverVideoUrl)

  const coverImage = coverImageUrl || coverPosterUrl || ''

  const fullVideoInfo = getVideoEmbedInfo(project.fullVideoUrl)

  const galleryStills = Array.isArray(project.media)
    ? project.media
      .filter(
        (item) =>
          item?.type === 'image' &&
          item?.role === 'main' &&
          item?.image,
      )
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
      .map((item) => ({
        src: urlFor(item.image)?.url() || '',
        alt: item.alt || `${project.title} still`,
        caption: item.caption || '',
      }))
      .filter((item) => item.src)
    : []

  const credits = Array.isArray(project.credits) ? project.credits : []

  const roleLabelMap = {
    director: 'Director',
    'director-of-photography': 'Director of Photography',
    producer: 'Producer',
    'first-ac': '1st AC',
    gaffer: 'Gaffer',
    editor: 'Editor',
    colorist: 'Colorist',
    'production-designer': 'Production Designer',
    sound: 'Sound',
    stylist: 'Stylist',
    other: 'Other',
  }

  return (
    <div
      className="editorial-page-section project-detail-page"
      style={{ paddingTop: '2rem' }}
    >
      <div className="site-container">
        <SectionHeader
          kicker={`${categoryLabel}${dateFormatted ? ` · ${dateFormatted}` : ''
            }`}
          title={project.title}
        />

        <Reveal delay={0.08}>
          <div
            className="project-detail-primary"
            style={{ marginBottom: '5rem' }}
          >
            <div className="project-detail-primary-media">
              {fullVideoInfo ? (
                <LiteVideoEmbed
                  key={project._id}
                  info={fullVideoInfo}
                  title={`${project.title} — full video`}
                  posterFallback={coverImage}
                />
              ) : hasVideo ? (
                <VideoPlayer
                  videoSrc={coverVideoUrl}
                  posterSrc={coverPosterUrl}
                  aspectRatio="1.45"
                  title={project.title}
                />
              ) : coverImage ? (
                <MediaImage
                  src={coverImage}
                  alt={coverMedia?.alt || project.title}
                  aspectRatio="1.45"
                />
              ) : null}
            </div>

            <div className="project-detail-primary-info">
              <div
                style={{
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  letterSpacing: '0.1em',
                  textTransform: 'uppercase',
                  marginBottom: '0.75rem',
                }}
              >
                Credits & Technical Notes
              </div>

              <div className="editorial-spec-row">
                <span className="editorial-spec-label">Category</span>
                <span className="editorial-spec-val">
                  {categoryLabel || '—'}
                </span>
              </div>

              <div className="editorial-spec-row">
                <span className="editorial-spec-label">Year</span>
                <span className="editorial-spec-val tabular-nums">
                  {project.year || '—'}
                </span>
              </div>

              {project.clientOrArtist && (
                <div className="editorial-spec-row">
                  <span className="editorial-spec-label">Client / Artist</span>
                  <span className="editorial-spec-val">
                    {project.clientOrArtist}
                  </span>
                </div>
              )}

              {project.location && (
                <div className="editorial-spec-row">
                  <span className="editorial-spec-label">Location</span>
                  <span className="editorial-spec-val">
                    {project.location}
                  </span>
                </div>
              )}

              {credits.length > 0 && (
                <div
                  className="project-detail-credit-divider"
                  aria-hidden="true"
                />
              )}

              {credits.map((credit, idx) => {
                const role =
                  credit.role === 'other'
                    ? credit.customRole || 'Other'
                    : credit.role

                return (
                  <div
                    key={credit._key || `${credit.name}-${idx}`}
                    className="editorial-spec-row"
                  >
                    <span className="editorial-spec-label">
                      {roleLabelMap[role] || role}
                    </span>
                    <span className="editorial-spec-val">
                      {credit.name}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>
        </Reveal>

        {galleryStills.length > 0 && (
          <div
            className="project-detail-stills"
            style={{ marginBottom: '5rem' }}
          >
            <SectionHeader
              kicker="Frame Stills"
              title="Optical Frames & Details"
            />

            <div
              style={{
                display: 'grid',
                gridTemplateColumns:
                  'repeat(auto-fit, minmax(320px, 1fr))',
                gap: '1.5rem',
                marginTop: '1.5rem',
              }}
            >
              {galleryStills.map((still, idx) => (
                <div
                  key={idx}
                  onClick={() => setLightboxImage(still.src)}
                  style={{
                    cursor: 'pointer',
                    overflow: 'hidden',
                    backgroundColor: 'var(--color-black-soft)',
                    aspectRatio: '16 / 9',
                  }}
                >
                  <MediaImage
                    src={still.src}
                    alt={still.alt || `${project.title} still ${idx + 1}`}
                    aspectRatio="16/9"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {nextProject && (
          <div
            style={{
              paddingTop: '3rem',
              borderTop: '1px solid var(--border-light)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-end',
              flexWrap: 'wrap',
              gap: '1rem',
            }}
          >
            <div>
              <div
                style={{
                  fontSize: '0.75rem',
                  color: 'rgba(10, 10, 10, 0.5)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.1em',
                }}
              >
                Next Project
              </div>

              <Link
                to={`/work/${nextProject.slug?.current || nextProject.slug
                  }`}
                style={{
                  fontSize: 'clamp(1.5rem, 3vw, 2.5rem)',
                  fontWeight: 500,
                  color: 'var(--color-black)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  marginTop: '0.25rem',
                }}
              >
                <span>{nextProject.title}</span>
                <span style={{ color: 'var(--color-red)' }}></span>
              </Link>
            </div>

            <Link
              to="/work"
              style={{
                fontSize: '0.8125rem',
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                textDecoration: 'underline',
              }}
            >
              All Projects
            </Link>
          </div>
        )}
      </div>

      <MediaViewer
        isOpen={Boolean(lightboxImage)}
        onClose={() => setLightboxImage(null)}
        mediaType="image"
        mediaSrc={lightboxImage}
        title={project.title}
        caption="Film still archive."
      />

      <style>{`
        .project-detail-primary {
          display: grid;
          grid-template-columns: minmax(0, 1fr) minmax(280px, 0.72fr);
          gap: clamp(2.5rem, 6vw, 7rem);
          align-items: start;
        }

        .project-detail-primary-media {
          width: 100%;
          max-width: 760px;
        }

        .project-detail-primary-info {
          width: 100%;
          max-width: 520px;
          padding-top: 0.25rem;
        }

        .project-detail-primary-info .editorial-spec-row {
          display: grid;
          grid-template-columns: 145px minmax(0, 1fr);
          column-gap: 1.5rem;
          padding: 0.9rem 0;
          border-top: 1px solid rgba(10, 10, 10, 0.12);
        }

        .project-detail-primary-info .editorial-spec-row:last-child {
          border-bottom: 1px solid rgba(10, 10, 10, 0.12);
        }

        .project-detail-credit-divider {
          height: 2rem;
        }

        .project-detail-primary-info .editorial-spec-label {
          font-size: 0.65rem;
          line-height: 1.4;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: rgba(10, 10, 10, 0.5);
        }

        .project-detail-primary-info .editorial-spec-val {
          min-width: 0;
          font-size: 0.82rem;
          line-height: 1.45;
        }

        .project-detail-stills {
          padding-top: 1rem;
        }

        @media (max-width: 900px) {
          .project-detail-primary {
            grid-template-columns: minmax(0, 1fr) minmax(240px, 0.65fr);
            gap: 2.5rem;
          }

          .project-detail-primary-info .editorial-spec-row {
            grid-template-columns: 115px minmax(0, 1fr);
            column-gap: 1rem;
          }
        }

        @media (max-width: 700px) {
          .project-detail-primary {
            grid-template-columns: 1fr;
            gap: 2.5rem;
          }

          .project-detail-primary-media,
          .project-detail-primary-info {
            max-width: 100%;
          }

          .project-detail-primary-info .editorial-spec-row {
            grid-template-columns: 130px minmax(0, 1fr);
          }
        }

        @media (max-width: 500px) {
          .project-detail-primary {
            margin-top: 2rem !important;
            margin-bottom: 4rem !important;
          }

          .project-detail-primary-info .editorial-spec-row {
            grid-template-columns: 1fr;
            gap: 0.3rem;
          }

          .project-detail-primary-info .editorial-spec-label {
            font-size: 0.6rem;
          }

          .project-detail-primary-info .editorial-spec-val {
            font-size: 0.8rem;
          }

          .project-detail-credit-divider {
            height: 1rem;
          }
        }

        .lite-video-embed {
          position: relative;
          display: block;
          width: 100%;
          overflow: hidden;
          background: #000;
          border: 0;
          padding: 0;
          margin: 0;
          cursor: pointer;
        }

        .lite-video-embed iframe {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          border: 0;
        }

        .lite-video-embed--poster img {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
        }

        .lite-video-embed__placeholder {
          position: absolute;
          inset: 0;
          background: #111;
        }

        .lite-video-embed__play {
          position: absolute;
          inset: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #fff;
          font-size: 3rem;
          pointer-events: none;
        }

        .lite-video-embed__play svg {
          width: 72px;
          height: 72px;
          padding: 16px;
          border-radius: 50%;
          background: rgba(0, 0, 0, 0.55);
          border: 1px solid rgba(255, 255, 255, 0.5);
          backdrop-filter: blur(6px);
          transition: transform 160ms ease, background 160ms ease;
        }

        .lite-video-embed--poster:hover .lite-video-embed__play svg {
          background: rgba(0, 0, 0, 0.78);
          transform: scale(1.06);
        }

        @media (max-width: 640px) {
          .lite-video-embed__play svg {
            width: 56px;
            height: 56px;
            padding: 12px;
          }
        }
      `}</style>
    </div>
  )
}

function LiteVideoEmbed({ info, title, posterFallback }) {
  const [playing, setPlaying] = useState(false)
  const [posterSrc, setPosterSrc] = useState(
    info.thumbnailUrl || posterFallback || null,
  )

  useEffect(() => {
    setPosterSrc(info.thumbnailUrl || posterFallback || null)
    setPlaying(false)
  }, [info.thumbnailUrl, posterFallback])

  const handlePosterError = () => {
    if (info.thumbnailFallbackUrl && posterSrc !== info.thumbnailFallbackUrl) {
      setPosterSrc(info.thumbnailFallbackUrl)
    } else if (posterFallback && posterSrc !== posterFallback) {
      setPosterSrc(posterFallback)
    } else {
      setPosterSrc(null)
    }
  }

  if (playing) {
    return (
      <div
        className="lite-video-embed lite-video-embed--playing"
        style={{ aspectRatio: '16 / 9' }}
      >
        <iframe
          src={info.embedUrl}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          loading="lazy"
        />
      </div>
    )
  }

  return (
    <button
      type="button"
      onClick={() => setPlaying(true)}
      className="lite-video-embed lite-video-embed--poster"
      style={{ aspectRatio: '16 / 9' }}
      aria-label={`Play ${title}`}
    >
      {posterSrc ? (
        <img
          src={posterSrc}
          alt=""
          onError={handlePosterError}
          loading="lazy"
        />
      ) : (
        <span className="lite-video-embed__placeholder" aria-hidden="true" />
      )}

      <span className="lite-video-embed__play" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="currentColor">
          <polygon points="6 3 20 12 6 21 6 3" />
        </svg>
      </span>
    </button>
  )
}