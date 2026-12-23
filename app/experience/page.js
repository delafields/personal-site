import Link from "next/link"
import ProjectWrapper from "../../components/ProjectWrapper"
import RaceNumber from "../../components/RaceNumber"
import experienceData from "../../assets/experience.js"

export const metadata = {
  title: "Jeremy's work experience",
}

const resumeLink = <Link href="/resume" className="text-racered hover:text-ink">View resume →</Link>

export default function Experience() {
  return (
    <ProjectWrapper pageTitle="work experience" action={resumeLink}>
      <ul className="w-full max-w-6xl border-t-2 border-ink">
        {experienceData.map(({ title, company, date, description }) => (
          <li key={date} className="flex flex-col gap-5 border-b-2 py-7 border-ink sm:flex-row sm:gap-12">
            <RaceNumber value={date.match(/\d{4}/)[0]} className="self-start w-auto h-14 sm:h-20 shrink-0" />
            <div className="max-w-2xl">
              <h2 className="text-xl font-bold leading-tight tracking-tight">{title}</h2>
              <p className="font-bold">{company}</p>
              <p className="mt-2 text-sm font-bold text-racered">{date}</p>
              <p className="mt-3 leading-relaxed">{description}</p>
            </div>
          </li>
        ))}
      </ul>
    </ProjectWrapper>
  )
}
