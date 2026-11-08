
// import React, { useEffect, useRef, useState } from 'react'
// import { Link } from 'react-router-dom'
// import Reveal from '../Reveal.jsx'
// import VideoPlayer from './VideoPlayer.jsx'
// // import MediaViewer from './MediaViewer.jsx'

// import {
//   urlFor,
//   urlForRect,
//   getFileUrl,
//   getCategoryLabel,
//   formatProjectDate,
// } from '../../libs/sanity.js'

// export default function MediaSquareCard({
//   project,
//   delay = 0,
//   hideCategoryTag = false,
//   showOnlyTitle = false,
//   showCategory = true,
//   showMetadata = true,
//   onBtsMediaClick
// }) {
//   const containerRef = useRef(null)
//   const videoRef = useRef(null)

//   const [videoActive, setVideoActive] = useState(false)
//   // const [isBtsViewerOpen, setIsBtsViewerOpen] = useState(false)

//   const slug =
//     typeof project?.slug === 'string'
//       ? project.slug
//       : project?.slug?.current

//   /*
//    * --------------------------------------------------------------------------
//    * Project Metadata
//    * --------------------------------------------------------------------------
//    */

//   const categories = Array.isArray(project?.categories)
//     ? project.categories
//     : []

//   const isBts = categories.some(
//     (category) => String(category).toLowerCase() === 'bts'
//   )

//   const categoryLabel =
//     categories.length > 0
//       ? categories
//         .map((category) => getCategoryLabel(category))
//         .join(' · ')
//       : ''

//   const dateFormatted = formatProjectDate(
//     project?.month,
//     project?.year,
//   )

//   /*
//    * --------------------------------------------------------------------------
//    * Cover Media
//    * --------------------------------------------------------------------------
//    */

//   const coverMedia = project?.coverMedia || null

//   const hasVideo =
//     coverMedia?.type === 'video' &&
//     Boolean(coverMedia?.video)

//   const isBtsImage =
//     isBts &&
//     coverMedia?.type === 'image' &&
//     Boolean(coverMedia?.image)

//   const videoUrl = hasVideo
//     ? getFileUrl(coverMedia.video)
//     : null

//   const posterSource =
//     coverMedia?.type === 'video'
//       ? coverMedia?.poster
//       : coverMedia?.type === 'image'
//         ? coverMedia?.image
//         : null

//   // BTS images use the original image proportions.
//   // Other project images retain the existing rectangular crop.
//   const posterUrl = posterSource
//     ? isBtsImage
//       ? urlFor(posterSource).quality(90).auto('format').url()
//       : urlForRect(posterSource)
//     : ''

//   /*
//    * --------------------------------------------------------------------------
//    * BTS Media Viewer
//    * --------------------------------------------------------------------------
//    */

//   const openBtsViewer = () => {
//     if (!isBts || (!videoUrl && !posterUrl)) return

//     onBtsMediaClick?.(project)
//   }
//   /*
//    * --------------------------------------------------------------------------
//    * Pause Active Video When Card Leaves Viewport
//    * --------------------------------------------------------------------------
//    */

//   useEffect(() => {
//     if (!hasVideo || !videoActive) return

//     const container = containerRef.current
//     const video = videoRef.current

//     if (!container || !video) return

//     const observer = new IntersectionObserver(
//       ([entry]) => {
//         if (!entry.isIntersecting && !video.paused) {
//           video.pause()
//         }
//       },
//       {
//         threshold: 0.15,
//       },
//     )

//     observer.observe(container)

//     return () => observer.disconnect()
//   }, [hasVideo, videoActive])

//   if (!project || !slug) {
//     return null
//   }

//   const activateVideo = () => {
//     if (!videoUrl) return

//     if (isBts) {
//       openBtsViewer()
//       return
//     }

//     setVideoActive(true)
//   }

//   /*
//    * --------------------------------------------------------------------------
//    * BTS Image Presentation
//    * --------------------------------------------------------------------------
//    */

//   const btsImageStyle = isBtsImage
//     ? {
//       display: 'block',
//       width: '100%',
//       height: 'auto',
//       aspectRatio: 'auto',
//       objectFit: 'contain',
//     }
//     : undefined

//   const btsImageButtonStyle = isBtsImage
//     ? {
//       display: 'block',
//       width: '100%',
//       height: 'auto',
//       aspectRatio: 'auto',
//       overflow: 'visible',
//       padding: 0,
//       border: 0,
//       background: 'transparent',
//     }
//     : undefined

//   /*
//    * --------------------------------------------------------------------------
//    * Media Content
//    * --------------------------------------------------------------------------
//    */

//   let mediaContent

//   if (hasVideo && videoUrl) {
//     if (videoActive) {
//       mediaContent = (
//         <VideoPlayer
//           ref={videoRef}
//           videoSrc={videoUrl}
//           posterSrc={posterUrl}
//           aspectRatio="3/2"
//           title={project.title || 'Project video'}
//           controls
//           playsInline
//           preload="none"
//           autoPlay
//         />
//       )
//     } else {
//       mediaContent = (
//         <button
//           type="button"
//           className="square-video-poster"
//           onClick={activateVideo}
//           aria-label={
//             isBts
//               ? `View ${project.title || 'behind the scenes'}`
//               : `Play ${project.title || 'project video'}`
//           }
//         >
//           {posterUrl ? (
//             <img
//               src={posterUrl}
//               alt={
//                 coverMedia?.alt ||
//                 project.title ||
//                 'Project'
//               }
//               loading="lazy"
//               decoding="async"
//               referrerPolicy="no-referrer"
//               className="square-media-asset"
//             />
//           ) : (
//             <span className="square-image-placeholder">
//               <span>
//                 {project.title || 'Project'}
//               </span>
//             </span>
//           )}

//           <span
//             className="square-video-play"
//             aria-hidden="true"
//           >
//             <svg
//               viewBox="0 0 24 24"
//               fill="none"
//               aria-hidden="true"
//             >
//               <path
//                 d="M9 6.5L18 12L9 17.5V6.5Z"
//                 fill="currentColor"
//               />
//             </svg>
//           </span>
//         </button>
//       )
//     }
//   } else if (posterUrl) {
//     if (isBts) {
//       mediaContent = (
//         <button
//           type="button"
//           className="square-image-link bts-media-trigger"
//           style={btsImageButtonStyle}
//           onClick={openBtsViewer}
//           aria-label={`View ${project.title || 'BTS media'}`}
//         >
//           <img
//             src={posterUrl}
//             alt={
//               coverMedia?.alt ||
//               project.title ||
//               'Project'
//             }
//             loading="lazy"
//             decoding="async"
//             referrerPolicy="no-referrer"
//             className="square-media-asset"
//             style={btsImageStyle}
//           />
//         </button>
//       )
//     } else {
//       mediaContent = (
//         <Link
//           to={`/work/${slug}`}
//           className="square-image-link"
//           aria-label={`View ${project.title || 'project'}`}
//         >
//           <img
//             src={posterUrl}
//             alt={
//               coverMedia?.alt ||
//               project.title ||
//               'Project'
//             }
//             loading="lazy"
//             decoding="async"
//             referrerPolicy="no-referrer"
//             className="square-media-asset"
//           />
//         </Link>
//       )
//     }
//   } else {
//     if (isBts) {
//       mediaContent = (
//         <div className="square-image-placeholder">
//           <span>
//             {project.title || 'Project'}
//           </span>
//         </div>
//       )
//     } else {
//       mediaContent = (
//         <Link
//           to={`/work/${slug}`}
//           className="square-image-placeholder"
//           aria-label={`View ${project.title || 'project'}`}
//         >
//           <span>
//             {project.title || 'Project'}
//           </span>
//         </Link>
//       )
//     }
//   }

//   /*
//    * --------------------------------------------------------------------------
//    * Render
//    * --------------------------------------------------------------------------
//    */

//   return (
//     <>
//       <Reveal delay={delay}>
//         <article
//           ref={containerRef}
//           className="media-square-card"
//         >
//           <div
//             className="square-media-box"
//             style={
//               isBtsImage
//                 ? {
//                   height: 'auto',
//                   aspectRatio: 'auto',
//                   overflow: 'visible',
//                 }
//                 : undefined
//             }
//           >
//             {mediaContent}

//             {showMetadata &&
//               showCategory &&
//               !hideCategoryTag &&
//               categoryLabel && (
//                 <div className="square-category-tag">
//                   {categoryLabel}
//                 </div>
//               )}
//           </div>

//           {showMetadata && (
//             <div className="square-meta-box">
//               {showOnlyTitle ? (
//                 <h3 className="square-project-title">
//                   {isBts ? (
//                     project.title
//                   ) : (
//                     <Link to={`/work/${slug}`}>
//                       {project.title}
//                     </Link>
//                   )}
//                 </h3>
//               ) : (
//                 <>
//                   <h3 className="square-project-title">
//                     {isBts ? (
//                       project.title
//                     ) : (
//                       <Link to={`/work/${slug}`}>
//                         {project.title}
//                       </Link>
//                     )}
//                   </h3>

//                   <div className="square-project-line">
//                     {showCategory && categoryLabel}

//                     {showCategory &&
//                       categoryLabel &&
//                       project.clientOrArtist && (
//                         <span className="meta-separator">
//                           ·
//                         </span>
//                       )}

//                     {project.clientOrArtist && (
//                       <span>
//                         {project.clientOrArtist}
//                       </span>
//                     )}
//                   </div>

//                   <div className="square-project-subline tabular-nums">
//                     {project.location && (
//                       <span>
//                         {project.location}
//                       </span>
//                     )}

//                     {project.location &&
//                       dateFormatted && (
//                         <span className="meta-separator">
//                           ·
//                         </span>
//                       )}

//                     {dateFormatted && (
//                       <span>
//                         {dateFormatted}
//                       </span>
//                     )}
//                   </div>
//                 </>
//               )}
//             </div>
//           )}
//         </article>
//       </Reveal>

//       {/* {isBts && (
//         <MediaViewer
//           isOpen={isBtsViewerOpen}
//           onClose={() => setIsBtsViewerOpen(false)}
//           mediaType={hasVideo ? 'video' : 'image'}
//           mediaSrc={hasVideo ? videoUrl : posterUrl}
//           posterSrc={posterUrl}
//           title={project.title || 'Behind the scenes'}
//           caption="Behind the scenes"
//           showControls={hasVideo}
//         />
//       )} */}
//     </>
//   )
// }


import React, { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Reveal from '../Reveal.jsx'
import VideoPlayer from './VideoPlayer.jsx'

import {
  urlFor,
  urlForRect,
  getFileUrl,
  getCategoryLabel,
  formatProjectDate,
} from '../../libs/sanity.js'

const CARD_EMBED_STYLES = `
.square-embed-play {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 56px;
  height: 56px;
  display: flex;
  align-items: center;
  justify-content: center;
  transform: translate(-50%, -50%);
  border: 1px solid rgba(255, 255, 255, 0.5);
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.55);
  color: #fff;
  backdrop-filter: blur(6px);
  pointer-events: none;
  transition: transform 160ms ease, background 160ms ease;
}

.square-embed-play svg {
  width: 20px;
  height: 20px;
  margin-left: 3px;
}

.square-media-box:hover .square-embed-play {
  background: rgba(0, 0, 0, 0.82);
  transform: translate(-50%, -50%) scale(1.06);
}

@media (max-width: 640px) {
  .square-embed-play {
    width: 46px;
    height: 46px;
  }
  .square-embed-play svg {
    width: 16px;
    height: 16px;
  }
}
`

function ensureCardEmbedStyles() {
  if (typeof document === 'undefined') return
  if (document.getElementById('square-card-embed-styles')) return
  const el = document.createElement('style')
  el.id = 'square-card-embed-styles'
  el.textContent = CARD_EMBED_STYLES
  document.head.appendChild(el)
}

export default function MediaSquareCard({
  project,
  delay = 0,
  hideCategoryTag = false,
  showOnlyTitle = false,
  showCategory = true,
  showMetadata = true,
  onBtsMediaClick,
  onPlayVideo,
}) {
  const containerRef = useRef(null)
  const videoRef = useRef(null)

  const [videoActive, setVideoActive] = useState(false)

  useEffect(() => {
    ensureCardEmbedStyles()
  }, [])

  const slug =
    typeof project?.slug === 'string'
      ? project.slug
      : project?.slug?.current

  const categories = Array.isArray(project?.categories)
    ? project.categories
    : []

  const isBts = categories.some(
    (category) => String(category).toLowerCase() === 'bts'
  )

  const categoryLabel =
    categories.length > 0
      ? categories
        .map((category) => getCategoryLabel(category))
        .join(' · ')
      : ''

  const dateFormatted = formatProjectDate(
    project?.month,
    project?.year,
  )

  const coverMedia = project?.coverMedia || null

  const hasVideo =
    coverMedia?.type === 'video' && Boolean(coverMedia?.video)

  const isBtsImage =
    isBts &&
    coverMedia?.type === 'image' &&
    Boolean(coverMedia?.image)

  const videoUrl = hasVideo ? getFileUrl(coverMedia.video) : null

  const posterSource =
    coverMedia?.type === 'video'
      ? coverMedia?.poster
      : coverMedia?.type === 'image'
        ? coverMedia?.image
        : null

  const posterUrl = posterSource
    ? isBtsImage
      ? urlFor(posterSource).quality(90).auto('format').url()
      : urlForRect(posterSource)
    : ''

  // Music-video embed path. Only active when the project has a
  // fullVideoUrl set in Sanity AND a handler was passed down.
  const canOpenEmbed =
    Boolean(project?.fullVideoUrl) && typeof onPlayVideo === 'function'

  const openBtsViewer = () => {
    if (!isBts || (!videoUrl && !posterUrl)) return
    onBtsMediaClick?.(project)
  }

  const handleOpenEmbed = () => {
    onPlayVideo?.(project)
  }

  useEffect(() => {
    if (!hasVideo || !videoActive) return

    const container = containerRef.current
    const video = videoRef.current

    if (!container || !video) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting && !video.paused) {
          video.pause()
        }
      },
      { threshold: 0.15 },
    )

    observer.observe(container)

    return () => observer.disconnect()
  }, [hasVideo, videoActive])

  if (!project || !slug) {
    return null
  }

  const activateVideo = () => {
    if (!videoUrl) return
    if (isBts) {
      openBtsViewer()
      return
    }
    setVideoActive(true)
  }

  const btsImageStyle = isBtsImage
    ? {
      display: 'block',
      width: '100%',
      height: 'auto',
      aspectRatio: 'auto',
      objectFit: 'contain',
    }
    : undefined

  const btsImageButtonStyle = isBtsImage
    ? {
      display: 'block',
      width: '100%',
      height: 'auto',
      aspectRatio: 'auto',
      overflow: 'visible',
      padding: 0,
      border: 0,
      background: 'transparent',
    }
    : undefined

  let mediaContent

  if (hasVideo && videoUrl) {
    if (canOpenEmbed) {
      // Music-video style: poster + play overlay, opens the embed
      // modal. Styled like the BTS image button so the masonry CSS
      // (height: auto, object-fit: contain) fires correctly.
      mediaContent = (
        <button
          type="button"
          className="square-image-link bts-media-trigger"
          style={
            isBts
              ? btsImageButtonStyle
              : {
                position: 'relative',
                display: 'block',
                width: '100%',
                padding: 0,
                border: 0,
                background: 'transparent',
                cursor: 'pointer',
              }
          }
          onClick={handleOpenEmbed}
          aria-label={`Play ${project.title || 'video'}`}
        >
          {posterUrl ? (
            <img
              src={posterUrl}
              alt={coverMedia?.alt || project.title || 'Project'}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              className="square-media-asset"
              style={isBts ? btsImageStyle : undefined}
            />
          ) : (
            <span className="square-image-placeholder">
              <span>{project.title || 'Project'}</span>
            </span>
          )}

          <span className="square-embed-play" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="currentColor">
              <polygon points="6 3 20 12 6 21 6 3" />
            </svg>
          </span>
        </button>
      )
    } else if (videoActive) {
      mediaContent = (
        <VideoPlayer
          ref={videoRef}
          videoSrc={videoUrl}
          posterSrc={posterUrl}
          aspectRatio="3/2"
          title={project.title || 'Project video'}
          controls
          playsInline
          preload="none"
          autoPlay
        />
      )
    } else {
      mediaContent = (
        <button
          type="button"
          className="square-video-poster"
          onClick={activateVideo}
          aria-label={
            isBts
              ? `View ${project.title || 'behind the scenes'}`
              : `Play ${project.title || 'project video'}`
          }
        >
          {posterUrl ? (
            <img
              src={posterUrl}
              alt={coverMedia?.alt || project.title || 'Project'}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              className="square-media-asset"
            />
          ) : (
            <span className="square-image-placeholder">
              <span>{project.title || 'Project'}</span>
            </span>
          )}

          <span className="square-video-play" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M9 6.5L18 12L9 17.5V6.5Z" fill="currentColor" />
            </svg>
          </span>
        </button>
      )
    }
  } else if (posterUrl) {
    if (canOpenEmbed) {
      mediaContent = (
        <button
          type="button"
          className="square-image-link bts-media-trigger"
          style={
            isBts
              ? btsImageButtonStyle
              : {
                position: 'relative',
                display: 'block',
                width: '100%',
                padding: 0,
                border: 0,
                background: 'transparent',
                cursor: 'pointer',
              }
          }
          onClick={handleOpenEmbed}
          aria-label={`Play ${project.title || 'video'}`}
        >
          <img
            src={posterUrl}
            alt={coverMedia?.alt || project.title || 'Project'}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            className="square-media-asset"
            style={isBts ? btsImageStyle : undefined}
          />

          <span className="square-embed-play" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="currentColor">
              <polygon points="6 3 20 12 6 21 6 3" />
            </svg>
          </span>
        </button>
      )
    } else if (isBts) {
      mediaContent = (
        <button
          type="button"
          className="square-image-link bts-media-trigger"
          style={btsImageButtonStyle}
          onClick={openBtsViewer}
          aria-label={`View ${project.title || 'BTS media'}`}
        >
          <img
            src={posterUrl}
            alt={coverMedia?.alt || project.title || 'Project'}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            className="square-media-asset"
            style={btsImageStyle}
          />
        </button>
      )
    } else {
      mediaContent = (
        <Link
          to={`/work/${slug}`}
          className="square-image-link"
          aria-label={`View ${project.title || 'project'}`}
        >
          <img
            src={posterUrl}
            alt={coverMedia?.alt || project.title || 'Project'}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            className="square-media-asset"
          />
        </Link>
      )
    }
  } else {
    if (isBts) {
      mediaContent = (
        <div className="square-image-placeholder">
          <span>{project.title || 'Project'}</span>
        </div>
      )
    } else {
      mediaContent = (
        <Link
          to={`/work/${slug}`}
          className="square-image-placeholder"
          aria-label={`View ${project.title || 'project'}`}
        >
          <span>{project.title || 'Project'}</span>
        </Link>
      )
    }
  }

  return (
    <Reveal delay={delay}>
      <article ref={containerRef} className="media-square-card">
        <div
          className="square-media-box"
          style={
            isBtsImage
              ? {
                height: 'auto',
                aspectRatio: 'auto',
                overflow: 'visible',
              }
              : undefined
          }
        >
          {mediaContent}

          {showMetadata &&
            showCategory &&
            !hideCategoryTag &&
            categoryLabel && (
              <div className="square-category-tag">{categoryLabel}</div>
            )}
        </div>

        {showMetadata && (
          <div className="square-meta-box">
            {showOnlyTitle ? (
              <h3 className="square-project-title">
                {isBts ? (
                  project.title
                ) : (
                  <Link to={`/work/${slug}`}>{project.title}</Link>
                )}
              </h3>
            ) : (
              <>
                <h3 className="square-project-title">
                  {isBts ? (
                    project.title
                  ) : (
                    <Link to={`/work/${slug}`}>{project.title}</Link>
                  )}
                </h3>

                <div className="square-project-line">
                  {showCategory && categoryLabel}

                  {showCategory && categoryLabel && project.clientOrArtist && (
                    <span className="meta-separator">·</span>
                  )}

                  {project.clientOrArtist && (
                    <span>{project.clientOrArtist}</span>
                  )}
                </div>

                <div className="square-project-subline tabular-nums">
                  {project.location && <span>{project.location}</span>}

                  {project.location && dateFormatted && (
                    <span className="meta-separator">·</span>
                  )}

                  {dateFormatted && <span>{dateFormatted}</span>}
                </div>
              </>
            )}
          </div>
        )}
      </article>
    </Reveal>
  )
}