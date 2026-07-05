import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { LOGO_B64 } from '../../lib/logo'
import { LayoutDashboard, Users, School, LogOut, Menu, X } from 'lucide-react'

const NAV = [
  { to:'/admin',          label:'Overview',         Icon:LayoutDashboard, end:true },
  { to:'/admin/teachers', label:'Manage Teachers',  Icon:Users },
  { to:'/admin/classes',  label:'Classes & Students',Icon:School },
]

function SidebarContent({ onNav }) {
  const { logout } = useAuth()
  const navigate = useNavigate()
  function handleLogout() { logout(); navigate('/') }

  return (
    <div className="flex flex-col h-full">
      <div className="p-4 flex items-center gap-3" style={{background:'linear-gradient(135deg,#007B83,#005F66)'}}>
        <img src={LOGO_B64} alt="OCECS" className="w-9 h-9 rounded-full object-contain bg-white p-0.5"/>
        <div>
          <div className="text-white font-bold text-sm font-display">Admin Panel</div>
          <div className="text-white/70 text-xs">OCECS Platform</div>
        </div>
      </div>
      <nav className="flex-1 py-2">
        {NAV.map(({ to, label, Icon, end }) => (
          <NavLink key={to} to={to} end={end}
            onClick={onNav}
            className={({ isActive }) => `sidebar-item ${isActive ? 'active' : ''}`}>
            <Icon size={16}/>{label}
          </NavLink>
        ))}
      </nav>
      <div className="p-3 border-t border-gray-100">
        <button onClick={handleLogout} className="btn w-full justify-center text-sm">
          <LogOut size={14}/>Sign out
        </button>
      </div>
    </div>
  )
}

export default function AdminLayout() {
  const [drawerOpen, setDrawerOpen] = useState(false)

  return (
    <div className="flex min-h-screen">
      {/* Desktop sidebar */}
      <aside className="hidden md:flex flex-col w-56 bg-white border-r border-gray-200 sticky top-0 h-screen">
        <SidebarContent/>
      </aside>

      {/* Mobile drawer overlay */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setDrawerOpen(false)}/>
          <div className="absolute left-0 top-0 h-full w-64 bg-white shadow-2xl">
            <div className="absolute top-3 right-3">
              <button onClick={() => setDrawerOpen(false)} className="btn btn-sm p-1.5"><X size={16}/></button>
            </div>
            <SidebarContent onNav={() => setDrawerOpen(false)}/>
          </div>
        </div>
      )}

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile topbar */}
        <div className="md:hidden sticky top-0 z-40 h-14 px-4 flex items-center gap-3 shadow-md no-print"
             style={{background:'linear-gradient(135deg,#007B83,#005F66)'}}>
          <button onClick={() => setDrawerOpen(true)}
            className="text-white p-1.5 rounded-lg hover:bg-white/20"><Menu size={20}/></button>
          <img src={LOGO_B64} alt="OCECS" className="w-7 h-7 rounded-full object-contain bg-white p-0.5"/>
          <span className="text-white font-bold text-sm font-display">Admin Panel</span>
        </div>
        <main className="flex-1 overflow-auto">
          <Outlet/>
        </main>
      </div>
    </div>
  )
}
