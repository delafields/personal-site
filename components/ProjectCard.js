import Image from 'next/image'
import Link from 'next/link'
import PosterStripes from './PosterStripes'
import RaceNumber from './RaceNumber'
import StripeButton from './StripeButton'

// A project as a small racing poster: white frame, stripes, one subject on top.
// The subject is the photo, or a race number roundel when there is no photo.
export default function ProjectCard({
  title,
  description,
  imgSrc,
  date,
  links,
  product,
  variant = 0
}) {
  const year = date.match(/\d{4}/g)?.at(-1)

  return (
    <article className="flex flex-col h-full p-3 bg-white shadow-poster group">
      <div className="relative flex flex-col overflow-hidden grow bg-poster isolate">
        <PosterStripes variant={variant} />
        <div className="absolute inset-0 opacity-60 mix-blend-multiply bg-noise" />

        <div className="relative w-3/4 p-5 leading-tight min-h-32">
          <h2 className="text-xl font-bold leading-none tracking-tight first-letter:uppercase">{title}</h2>
          <p className="mt-2 text-sm">{description}</p>
        </div>

        {imgSrc ? (
          <>
            <div className="relative w-[78%] mx-auto mt-auto aspect-square shadow-subject transition-transform duration-300 group-hover:-translate-y-1.5">
              <Image
                fill
                sizes="(max-width: 768px) 70vw, (max-width: 1024px) 40vw, 25vw"
                style={{ objectFit: 'cover' }}
                src={imgSrc}
                alt={title}
              />
            </div>
            <RaceNumber value={year} className="relative self-end h-9 md:h-12 m-5 mt-7 text-racered" />
          </>
        ) : (
          <div className="relative flex items-center justify-center w-1/2 mx-auto mt-auto mb-8 bg-white rounded-full aspect-square shadow-subject transition-transform duration-300 group-hover:-translate-y-1.5">
            <RaceNumber value={year.slice(-2)} className="h-1/2 text-ink" />
          </div>
        )}
      </div>

      {/* The strip keeps its height without links, so all posters in a row align */}
      <div className="flex items-center justify-end gap-3 pt-3 text-xs font-bold min-h-7">
        {(links || []).map(({ linkName, linkUrl }) =>
          <Link
            href={linkUrl}
            key={linkUrl}
            className="hover:text-racered"
            target="_blank"
            rel="noreferrer"
          >
            {linkName} ↗
          </Link>
        )}
      </div>
      {product ? <StripeButton product={product} /> : null}
    </article>
  )
}
