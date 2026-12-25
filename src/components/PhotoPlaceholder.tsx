import photoIcon from '../assets/icons/photo.svg'

// Figma "Photo placeholder". Pass `src` for a real photo; set `focus` so no face is cropped.
// `eager` is for the first photo on a page, so it loads straight away.
type Props = {
  brief: string
  src?: string
  alt?: string
  focus?: string
  className?: string
  eager?: boolean
  width?: number
  height?: number
}

export default function Photo({ brief, src, alt = '', focus = 'center', className = '', eager, width, height }: Props) {
  if (src)
    return (
      <img
        className={`photo ${className}`}
        src={src}
        alt={alt}
        width={width}
        height={height}
        style={{ objectPosition: focus }}
        loading={eager ? 'eager' : 'lazy'}
        fetchPriority={eager ? 'high' : undefined}
        decoding="async"
      />
    )
  return (
    <div className={`photo photo--placeholder ${className}`} role="img" aria-label={brief}>
      <img src={photoIcon} alt="" width={32} height={32} />
      <p>{brief}</p>
    </div>
  )
}
