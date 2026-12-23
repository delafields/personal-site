import ProjectWrapper from '../../components/ProjectWrapper'
import TrackList from '../../components/TrackList'

export const metadata = {
  title: "Jeremy's tunes",
}

export default function Tunes() {
  return (
    <ProjectWrapper pageTitle="tunes">
      <div className="grid w-full max-w-6xl gap-12 lg:grid-cols-2">
        <TrackList title="Last 10 songs I've listened to" url="/api/recent-tracks" />
        <TrackList title="Most listened over the last 6 months" url="/api/top-tracks" ranked />
      </div>
    </ProjectWrapper>
  )
}
