import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './hooks/useAuth'
import { ToastProvider } from './components/shared/UI'

// Pages
import LoginPage        from './pages/LoginPage'
import AdminLayout      from './components/admin/AdminLayout'
import AdminOverview    from './pages/admin/AdminOverview'
import AdminTeachers    from './pages/admin/AdminTeachers'
import AdminClasses     from './pages/admin/AdminClasses'
import TeacherDashboard from './pages/teacher/TeacherDashboard'
import ClassOverviewPage from './pages/teacher/ClassOverviewPage'
import ScoreEntryPage   from './pages/teacher/ScoreEntryPage'
import PrintReportPage  from './pages/teacher/PrintReportPage'
import TrackerPage      from './pages/teacher/TrackerPage'

// Route guards
function RequireAdmin({ children }) {
  const { session, loading } = useAuth()
  if (loading) return <div className="flex items-center justify-center min-h-screen text-gray-400">Loading…</div>
  if (!session || session.type !== 'admin') return <Navigate to="/" replace/>
  return children
}

function RequireTeacher({ children }) {
  const { session, loading } = useAuth()
  if (loading) return <div className="flex items-center justify-center min-h-screen text-gray-400">Loading…</div>
  if (!session) return <Navigate to="/" replace/>
  return children
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <ToastProvider/>
        <Routes>
          {/* Public */}
          <Route path="/"  element={<LoginPage/>}/>

          {/* Admin */}
          <Route path="/admin" element={<RequireAdmin><AdminLayout/></RequireAdmin>}>
            <Route index    element={<AdminOverview/>}/>
            <Route path="teachers" element={<AdminTeachers/>}/>
            <Route path="classes"  element={<AdminClasses/>}/>
          </Route>

          {/* Teacher */}
          <Route path="/teacher" element={<RequireTeacher><TeacherDashboard/></RequireTeacher>}/>
          <Route path="/teacher/class/:cls"      element={<RequireTeacher><ClassOverviewPage/></RequireTeacher>}/>
          <Route path="/teacher/entry/:studentId" element={<RequireTeacher><ScoreEntryPage/></RequireTeacher>}/>
          <Route path="/teacher/print/:studentId" element={<RequireTeacher><PrintReportPage/></RequireTeacher>}/>
          <Route path="/teacher/tracker/:studentId" element={<RequireTeacher><TrackerPage/></RequireTeacher>}/>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace/>}/>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
