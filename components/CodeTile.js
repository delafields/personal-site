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
  if (project.href) return { href: project.href, label: 'Get it ↗', external: true }
  if (project.kind === 'web') return { href: `/code/${project.slug}`, label: 'Open →', external: false }
  return null
}

export default function CodeTile({ project }) {
  const action = getAction(project)

  const content = (
    <>
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="text-3xl leading-none font-['Staatliches'] tracking-wide">{project.title}</h3>
        <span className="shrink-0 text-[10px] uppercase tracking-widest text-slate-500">
          {kindLabels[project.kind] || project.kind}
        </span>
      </div>
      <p className="mt-2 mb-3 text-sm text-slate-600 grow">{project.description}</p>
      <div className="relative w-full overflow-hidden border border-slate-900 aspect-[4/3] bg-slate-200 transition-transform duration-200 group-hover:-translate-y-1 group-hover:shadow-[6px_6px_0_0_#0f172a]">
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
          <span className="absolute bottom-0 right-0 px-3 py-1 text-xs font-medium uppercase tracking-wide bg-slate-900 text-mycream">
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
