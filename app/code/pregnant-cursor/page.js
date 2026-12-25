import ProjectWrapper from '../../../components/ProjectWrapper'
import PregnantCursor from './PregnantCursor'

export const metadata = {
  title: 'Pregnant cursor',
  description: 'Your cursor gets pregnant when there is something on your clipboard.',
}

export default function Page() {
  return (
    <ProjectWrapper pageTitle="pregnant cursor">
      <PregnantCursor />
    </ProjectWrapper>
  )
}
