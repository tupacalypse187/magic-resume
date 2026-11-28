import { createFileRoute } from '@tanstack/react-router'
import RenderTemplateViewer from '../../../components/preview/RenderTemplateViewer'

export const Route = createFileRoute('/app/render-template/$id')({
  ssr: false,
  component: RenderTemplateViewer,
})
