import { MainLayout } from '@/layouts/MainLayout'
import { HomePage } from '@/pages/HomePage'

// Cuando existan varias páginas, aquí se agregará el enrutador (p. ej. react-router).
export default function App() {
  return (
    <MainLayout>
      <HomePage />
    </MainLayout>
  )
}
