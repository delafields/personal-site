'use client'

import useSWR from 'swr'
import fetcher from '../lib/fetcher'

export default function TrackList({ title, url, ranked = false }) {
  const { data, error } = useSWR(url, fetcher)
  const tracks = data?.tracks || []

  let message = null
  if (error) message = 'Failed to load tracks'
  else if (!data) message = 'Loading...'
  else if (!tracks.length) message = 'No tracks available'

  return (
    <section className="w-full">
      <h2 className="pb-3 text-xl font-bold tracking-tight border-b-2 border-ink">{title}</h2>
      {message ? <p className="py-4 font-bold">{message}</p> : (
        <ol>
          {tracks.map((track, index) => (
            <li key={index} className="flex items-baseline gap-4 py-3 border-b border-ink/20">
              {ranked ? <span className="w-6 font-bold shrink-0 text-racered">{index + 1}</span> : null}
              <div className="min-w-0 break-words">
                <a className="font-bold hover:text-racered" href={track.songUrl} target="_blank" rel="noopener noreferrer">
                  {track.title}
                </a>
                <p className="text-sm">{track.artist}</p>
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}
