import { NavLink } from 'react-router-dom'
import { HomeIcon, InformationCircleIcon, UsersIcon, ArrowRightOnRectangleIcon } from '@heroicons/react/24/outline'

const navItems = [
  { to: '/', label: 'Home', icon: HomeIcon },
  { to: '/about', label: 'About', icon: InformationCircleIcon },
  { to: '/users', label: 'Users', icon: UsersIcon },
  { to: '/login', label: 'Login', icon: ArrowRightOnRectangleIcon },
]

const Sidebar = () => {
  return (
    <aside className="w-64 bg-white border-r shadow-sm hidden md:flex md:flex-col">
      <div className="h-16 flex items-center px-4 border-b">
        <span className="text-lg font-semibold text-gray-900">Navigation</span>
      </div>
      <nav className="flex-1 p-4 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                [
                  'flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-blue-50 text-blue-700 border border-blue-100'
                    : 'text-gray-700 hover:bg-gray-50',
                ].join(' ')
              }
            >
              <Icon className="h-5 w-5" />
              {item.label}
            </NavLink>
          )
        })}
      </nav>
    </aside>
  )
}

export default Sidebar

