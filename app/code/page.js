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
        <div className="grid w-full max-w-6xl grid-cols-1 gap-x-8 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
          {newProjects.map((project) => <CodeTile key={project.slug} project={project} />)}
        </div>
      )}
      <BreakSeparator>typer&apos;s block</BreakSeparator>
      <div className="grid w-full max-w-6xl grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
        {projectsData.map((project, index) =>
          <ProjectCard
            type="code"
            key={project.title}
            variant={index}
            title={project.title}
            description={project.description}
            imgSrc={project.imgSrc}
            date={project.date}
            links={project.links}
          />
        )}
      </div>
    </ProjectWrapper>
  )
}
