import Image from 'next/image'
import Link from 'next/link'

const kindLabels = {
  web: 'web app',
  desktop: 'desktop',
  extension: 'extension',
  mobile: 'mobile',
}

function getAction(project) {
  if (project.buyUrl) return { href: project.buyUrl, label: `Buy${project.price ? ` ${project.price}` : ''} ↗`, external: true }
  if (project.href?.startsWith('/')) return { href: project.href, label: 'Open →', external: false }
  if (project.href) return { href: project.href, label: 'Get it ↗', external: true }
  if (project.kind === 'web') return { href: `/code/${project.slug}`, label: 'Open →', external: false }
  return null
}

export default function CodeTile({ project }) {
  const action = getAction(project)

  const content = (
    <>
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="text-lg font-bold leading-none tracking-tight">{project.title}</h3>
        <span className="shrink-0 text-[10px] uppercase tracking-widest text-slate-500">
          {kindLabels[project.kind] || project.kind}
        </span>
      </div>
      <p className="mt-2 mb-3 text-sm text-slate-600 grow">{project.description}</p>
      <div className="relative w-full overflow-hidden border-8 border-white shadow-poster aspect-[4/3] bg-slate-200 transition-transform duration-200 group-hover:-translate-y-1">
        {project.cover ? (
          <Image
            fill
            sizes="(max-width: 640px) 80vw, (max-width: 1024px) 45vw, 30vw"
            style={{ objectFit: 'cover' }}
            src={project.cover}
            alt={`${project.title} cover`}
          />
        ) : null}
        {action ? (
          <span className="absolute bottom-0 right-0 px-3 py-1 text-xs font-medium uppercase tracking-wide bg-racered text-white">
            {action.label}
          </span>
        ) : null}
      </div>
    </>
  )

  if (!action) return <div className="flex flex-col h-full group">{content}</div>

  return action.external ? (
    <a href={action.href} target="_blank" rel="noreferrer" className="flex flex-col h-full group">{content}</a>
  ) : (
    <Link href={action.href} className="flex flex-col h-full group">{content}</Link>
  )
}
