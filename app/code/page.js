import ProjectWrapper from "../../components/ProjectWrapper"
import ProjectCard from "../../components/ProjectCard"
import CodeTile from "../../components/CodeTile"
import BreakSeparator from "../../components/BreakSeparator"
import newProjects from "../../assets/newCodeProjects.js"
import projectsData from "../../assets/codeProjects.js"

export const metadata = {
  title: "Jeremy's code builds",
}

export default function Code() {
  return (
    <ProjectWrapper pageTitle="code builds">
      {newProjects.length > 0 && (
        <div className="grid w-full max-w-5xl grid-cols-1 pl-20 pr-4 gap-x-8 gap-y-12 sm:px-24 sm:grid-cols-2 lg:grid-cols-3">
          {newProjects.map((project) => <CodeTile key={project.slug} project={project} />)}
        </div>
      )}
      <BreakSeparator>typer&apos;s block</BreakSeparator>
      {projectsData.map((project) =>
        <ProjectCard
          type="code"
          key={project.title}
          title={project.title}
          description={project.description}
          imgSrc={project.imgSrc}
          date={project.date}
          links={project.links}
        />
      )}
    </ProjectWrapper>
  )
}
