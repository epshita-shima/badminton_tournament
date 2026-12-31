import { PageHeader } from '../components/common/PageHeader.jsx'
import { Card } from '../components/common/Card.jsx'
import { EmptyState } from '../components/common/EmptyState.jsx'
import { ButtonLink } from '../components/common/Button.jsx'

export function NotFoundPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="404"
        title="Page not found"
        description="The requested screen is not part of the current application shell."
      />
      <Card>
        <EmptyState
          title="This page could not be found."
          description="Return to the dashboard to continue working in the operations console."
          action={
            <ButtonLink to="/">
              Return to dashboard
            </ButtonLink>
          }
        />
      </Card>
    </div>
  )
}
