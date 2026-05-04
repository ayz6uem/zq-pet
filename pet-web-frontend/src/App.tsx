import { Routes, Route, Navigate } from 'react-router-dom'
import { ConfigProvider } from 'antd'
import zhCN from 'antd/locale/zh_CN'
import type { ThemeConfig } from 'antd'
import { useEffect, useState } from 'react'

import MainLayout from '@/layouts/MainLayout'
import AdminLayout from '@/layouts/AdminLayout'

import HomePage from '@/pages/home'
import PetListPage from '@/pages/pets'
import PetDetailPage from '@/pages/pets/[id]'
import AdoptionPage from '@/pages/adoption'
import MyApplicationsPage from '@/pages/my-applications'
import FollowUpPage from '@/pages/follow-up'
import SheltersPage from '@/pages/shelters'
import LoginPage from '@/pages/login'

import AdminDashboard from '@/pages/admin/dashboard'
import PetManagement from '@/pages/admin/pets'
import ApplicationReview from '@/pages/admin/applications'
import FollowUpManagement from '@/pages/admin/follow-ups'
import StatisticsPage from '@/pages/admin/statistics'

import { useUserStore, selectIsAuthenticated, selectIsAdmin, selectIsShelter } from '@/store/userStore'

const theme: ThemeConfig = {
  token: {
    colorPrimary: '#FF6B6B',
    colorSuccess: '#4ECDC4',
    colorWarning: '#FFE66D',
    colorError: '#FF6B6B',
    colorInfo: '#45B7D1',
    borderRadius: 8,
    fontFamily: 'system-ui, -apple-system, sans-serif'
  },
  components: {
    Button: {
      borderRadius: 20,
      controlHeight: 44
    },
    Card: {
      borderRadiusLG: 16
    },
    Input: {
      borderRadius: 8
    },
    Select: {
      borderRadius: 8
    },
    DatePicker: {
      borderRadius: 8
    }
  }
}

function PrivateRoute({ children }: { children: React.ReactNode }) {
  const isAuthenticated = useUserStore(selectIsAuthenticated)
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" replace />
}

function AdminRoute({ children }: { children: React.ReactNode }) {
  const isAuthenticated = useUserStore(selectIsAuthenticated)
  const isAdmin = useUserStore(selectIsAdmin)
  const isShelter = useUserStore(selectIsShelter)

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  if (!isAdmin && !isShelter) {
    return <Navigate to="/" replace />
  }

  return <>{children}</>
}

export default function App() {
  const [loading, setLoading] = useState(true)
  const isAuthenticated = useUserStore(selectIsAuthenticated)

  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(false)
    }, 500)
    return () => clearTimeout(timer)
  }, [])

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
      }}>
        <div style={{
          color: 'white',
          fontSize: '24px',
          fontWeight: 'bold'
        }}>
          正在加载...
        </div>
      </div>
    )
  }

  return (
    <ConfigProvider theme={theme} locale={zhCN}>
      <Routes>
        <Route path="/login" element={
          isAuthenticated ? <Navigate to="/" replace /> : <LoginPage />
        } />

        <Route element={<MainLayout />}>
          <Route index element={<HomePage />} />
          <Route path="pets" element={<PetListPage />} />
          <Route path="pets/:id" element={<PetDetailPage />} />
          <Route path="shelters" element={<SheltersPage />} />

          <Route path="adoption" element={
            <PrivateRoute>
              <AdoptionPage />
            </PrivateRoute>
          } />

          <Route path="my-applications" element={
            <PrivateRoute>
              <MyApplicationsPage />
            </PrivateRoute>
          } />

          <Route path="follow-up/:applicationId" element={
            <PrivateRoute>
              <FollowUpPage />
            </PrivateRoute>
          } />
        </Route>

        <Route path="admin" element={
          <AdminRoute>
            <AdminLayout />
          </AdminRoute>
        }>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="pets" element={<PetManagement />} />
          <Route path="applications" element={<ApplicationReview />} />
          <Route path="follow-ups" element={<FollowUpManagement />} />
          <Route path="statistics" element={<StatisticsPage />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </ConfigProvider>
  )
}
