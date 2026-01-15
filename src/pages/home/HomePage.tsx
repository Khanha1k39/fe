import { useAppSelector, useAppDispatch } from '@store'
import { useUsers, useCreateUser } from '@hooks/api/userQueries'
import { addNotification } from '@store/slices/uiSlice'
import Button from '@components/ui/Button'
import ThemeToggle from '@components/ui/ThemeToggle'

const HomePage = () => {
  const dispatch = useAppDispatch()
  const theme = useAppSelector((state) => state.ui.theme)
  const { data: usersData, isLoading } = useUsers()
  const createUserMutation = useCreateUser()

  const handleCreateUser = async () => {
    try {
      await createUserMutation.mutateAsync({
        name: 'New User',
        email: `user${Date.now()}@example.com`,
      })
      dispatch(addNotification({
        type: 'success',
        message: 'User created successfully!',
      }))
    } catch (error) {
      dispatch(addNotification({
        type: 'error',
        message: 'Failed to create user',
      }))
    }
  }

  const handleShowNotification = () => {
    dispatch(addNotification({
      type: 'info',
      message: 'This is a demo notification!',
    }))
  }

  return (
    <div className="px-4 py-6 sm:px-0">
      <div className="border-4 border-dashed border-gray-200 rounded-lg p-8">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Welcome to Modern React App
          </h1>
          <p className="text-lg text-gray-600 mb-8">
            A modern React application with TypeScript, Vite, React Router, Redux Toolkit, TanStack Query, and Axios
          </p>
          
          <div className="flex justify-center gap-4 mb-8">
            <ThemeToggle />
            <Button onClick={handleShowNotification}>
              Show Notification
            </Button>
            <Button 
              onClick={handleCreateUser}
              disabled={createUserMutation.isPending}
            >
              {createUserMutation.isPending ? 'Creating...' : 'Create User'}
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
            <div className="bg-white p-6 rounded-lg shadow">
              <h3 className="text-xl font-semibold mb-2">Redux Toolkit</h3>
              <p className="text-gray-600 mb-2">State management with modern Redux</p>
              <p className="text-sm text-gray-500">Current theme: {theme}</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow">
              <h3 className="text-xl font-semibold mb-2">TanStack Query</h3>
              <p className="text-gray-600 mb-2">Server state management</p>
              <p className="text-sm text-gray-500">
                Users loaded: {isLoading ? 'Loading...' : usersData?.data?.length || 0}
              </p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow">
              <h3 className="text-xl font-semibold mb-2">Axios</h3>
              <p className="text-gray-600 mb-2">HTTP client with interceptors</p>
              <p className="text-sm text-gray-500">Auto token handling</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default HomePage