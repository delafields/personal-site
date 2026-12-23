import ProjectWrapper from "../../components/ProjectWrapper"
import ProjectCard from "../../components/ProjectCard"
import projectsData from "../../assets/IRLprojects.js"

export const metadata = {
  title: "Jeremy's physical builds",
}

export default function Builds() {
  return (
    <ProjectWrapper pageTitle="physical builds">
      <div className="grid w-full max-w-6xl grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
        {projectsData.map((project, index) =>
          <ProjectCard
            type="IRL"
            key={project.title}
            variant={index}
            title={project.title}
            description={project.description}
            imgSrc={project.imgSrc}
            date={project.date}
            links={project.links}
            product={project.product}
          />
        )}
      </div>
    </ProjectWrapper>
  )
}
