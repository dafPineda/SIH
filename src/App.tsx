import { BrowserRouter, Route, Routes } from 'react-router'
import { RequireAuth } from '@/components/layout/RequireAuth'
import { AppShell } from '@/layouts/AppShell'
import { BudgetPage } from '@/modules/budget'
import { CalendarPage } from '@/modules/calendar'
import { ContactsPage } from '@/modules/contacts'
import { DashboardPage } from '@/modules/dashboard'
import { GroupPage, GroupProvider } from '@/modules/group'
import { MenuPage } from '@/modules/menu'
import { RecommendationsPage } from '@/modules/recommendations'
import { ShoppingListPage } from '@/modules/shopping'
import { TasksPage } from '@/modules/tasks'
import { ConnectionStatusPage } from '@/pages/ConnectionStatusPage'
import { DesignSystemPage } from '@/pages/DesignSystemPage'
import { LoginPage } from '@/pages/auth/LoginPage'
import { SignUpPage } from '@/pages/auth/SignUpPage'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { AuthProvider } from '@/providers/AuthProvider'

// Rutas de la app. Cada módulo nuevo registra aquí su página
// y se habilita en src/config/navigation.ts.
export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="login" element={<LoginPage />} />
          <Route path="registro" element={<SignUpPage />} />
          {/* Todo lo demás requiere sesión */}
          <Route element={<RequireAuth />}>
            {/* El grupo (modo comunidad) se carga una vez y lo comparten todas las páginas */}
            <Route
              element={
                <GroupProvider>
                  <AppShell />
                </GroupProvider>
              }
            >
              <Route index element={<DashboardPage />} />
              <Route path="calendario" element={<CalendarPage />} />
              <Route path="tareas" element={<TasksPage />} />
              <Route path="contactos" element={<ContactsPage />} />
              <Route path="grupo" element={<GroupPage />} />
              <Route path="compras" element={<ShoppingListPage />} />
              <Route path="menu" element={<MenuPage />} />
              <Route path="presupuesto" element={<BudgetPage />} />
              <Route path="recomendaciones" element={<RecommendationsPage />} />
              <Route path="estado" element={<ConnectionStatusPage />} />
              <Route path="diseno" element={<DesignSystemPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
