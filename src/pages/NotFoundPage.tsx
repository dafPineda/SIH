import { Link } from 'react-router'
import { PageHeader } from '@/components/layout/PageHeader'

export function NotFoundPage() {
  return (
    <>
      <PageHeader title="Página no encontrada" description="La dirección no existe o la sección aún no está disponible." />
      <Link to="/" className="text-sm font-semibold text-teal-dark underline-offset-4 hover:underline">
        Volver a la vista general
      </Link>
    </>
  )
}
