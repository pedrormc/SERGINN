import { Route, Routes, Navigate } from 'react-router-dom'
import { AppLayout } from '@/components/layout/AppLayout'
import { ProtectedRoute, GuestOnly } from './guards'

import { LoginPage } from '@/pages/auth/LoginPage'
import { ForgotPasswordPage } from '@/pages/auth/ForgotPasswordPage'
import { ResetPasswordPage } from '@/pages/auth/ResetPasswordPage'

import { DashboardPage } from '@/pages/admin/DashboardPage'
import { ClientsPage } from '@/pages/admin/ClientsPage'
import { ClientDetailPage } from '@/pages/admin/ClientDetailPage'
import { TasksPage } from '@/pages/admin/TasksPage'
import { PayablesPage } from '@/pages/admin/PayablesPage'
import { ReceivablesPage } from '@/pages/admin/ReceivablesPage'
import { ReconciliationPage } from '@/pages/admin/ReconciliationPage'
import { CashFlowPage } from '@/pages/admin/CashFlowPage'
import { ReportsPage } from '@/pages/admin/ReportsPage'
import { DocumentsPage } from '@/pages/admin/DocumentsPage'
import { UsersPage } from '@/pages/admin/UsersPage'

import { PortalPage } from '@/pages/portal/PortalPage'

export function AppRouter() {
  return (
    <Routes>
      <Route
        path="/login"
        element={
          <GuestOnly>
            <LoginPage />
          </GuestOnly>
        }
      />
      <Route
        path="/esqueci-senha"
        element={
          <GuestOnly>
            <ForgotPasswordPage />
          </GuestOnly>
        }
      />
      <Route
        path="/redefinir-senha/:token"
        element={
          <GuestOnly>
            <ResetPasswordPage />
          </GuestOnly>
        }
      />

      <Route
        path="/"
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/dashboard" replace />} />

        <Route
          path="dashboard"
          element={
            <ProtectedRoute roles={['ADMIN']}>
              <DashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="clientes"
          element={
            <ProtectedRoute roles={['ADMIN']}>
              <ClientsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="clientes/:id"
          element={
            <ProtectedRoute roles={['ADMIN']}>
              <ClientDetailPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="tarefas"
          element={
            <ProtectedRoute roles={['ADMIN']}>
              <TasksPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="financeiro/pagar"
          element={
            <ProtectedRoute roles={['ADMIN']}>
              <PayablesPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="financeiro/receber"
          element={
            <ProtectedRoute roles={['ADMIN']}>
              <ReceivablesPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="conciliacao"
          element={
            <ProtectedRoute roles={['ADMIN']}>
              <ReconciliationPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="fluxo-de-caixa"
          element={
            <ProtectedRoute roles={['ADMIN']}>
              <CashFlowPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="relatorios"
          element={
            <ProtectedRoute roles={['ADMIN']}>
              <ReportsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="documentos"
          element={
            <ProtectedRoute roles={['ADMIN']}>
              <DocumentsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="usuarios"
          element={
            <ProtectedRoute roles={['ADMIN']}>
              <UsersPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="portal"
          element={
            <ProtectedRoute roles={['CLIENT']}>
              <PortalPage />
            </ProtectedRoute>
          }
        />
      </Route>

      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  )
}
