import { BrowserRouter, Route, Routes } from 'react-router'
import { AppShell } from '@/layouts/AppShell'
import { CalendarPage } from '@/modules/calendar'
import { ConnectionStatusPage } from '@/pages/ConnectionStatusPage'
import { DesignSystemPage } from '@/pages/DesignSystemPage'
import { HomePage } from '@/pages/HomePage'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { AuthProvider } from '@/providers/AuthProvider'

// Rutas de la app. Cada módulo nuevo registra aquí su página
// y se habilita en src/config/navigation.ts.
export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<AppShell />}>
            <Route index element={<HomePage />} />
            <Route path="calendario" element={<CalendarPage />} />
            <Route path="estado" element={<ConnectionStatusPage />} />
            <Route path="diseno" element={<DesignSystemPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
