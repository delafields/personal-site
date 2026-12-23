import ProjectWrapper from "../../components/ProjectWrapper"
import OsTile from "../../components/OsTile"
import osApps from "../../assets/osApps.js"

export const metadata = {
  title: "Jeremy OS",
}

export default function JeremyOS() {
  return (
    <ProjectWrapper pageTitle="jeremy os">
      <div className="w-full max-w-5xl pl-20 pr-4 sm:px-24">
        <p className="text-center text-slate-600">
          Little apps, toys, and games. Some live here, some you can take home.
        </p>
        <div className="grid grid-cols-1 mt-10 gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {osApps.map((app) => <OsTile key={app.slug} app={app} />)}
        </div>
      </div>
    </ProjectWrapper>
  )
}
