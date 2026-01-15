import { Link } from 'react-router-dom'
import ThemeToggle from '@components/ui/ThemeToggle'

const Header = () => {
  return (
    <header className="bg-white shadow-sm border-b">
      <div className="px-4 sm:px-6 lg:px-8 flex justify-between items-center h-16">
        <div className="flex items-center">
          <Link to="/" className="text-xl font-bold text-gray-900">
            Modern App
          </Link>
        </div>
        <div className="flex items-center space-x-4">
          <Link
            to="/login"
            className="text-sm font-medium text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md border border-gray-200 hover:border-gray-300"
          >
            Login
          </Link>
          <ThemeToggle />
        </div>
      </div>
    </header>
  )
}

export default Header
