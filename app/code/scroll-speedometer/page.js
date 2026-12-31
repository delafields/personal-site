import ProjectWrapper from '../../../components/ProjectWrapper'
import ScrollSpeedometer from './ScrollSpeedometer'

export const metadata = {
  title: 'Scroll speedometer',
  description: 'See how fast you scroll in mph. Go too fast and you get a speeding ticket.',
}

export default function Page() {
  return (
    <ProjectWrapper pageTitle="scroll speedometer">
      <ScrollSpeedometer />
    </ProjectWrapper>
  )
}
