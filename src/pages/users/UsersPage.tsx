import { useUsers, useCreateUser } from '@hooks/api/userQueries'
import { useAppDispatch } from '@store'
import { addNotification } from '@store/slices/uiSlice'
import Button from '@components/ui/Button'

const UsersPage = () => {
  const dispatch = useAppDispatch()
  const { data: usersData, isLoading, error } = useUsers()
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

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-lg">Loading users...</div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="text-center text-red-600">
        Error loading users: {(error as Error).message}
      </div>
    )
  }

  return (
    <div className="px-4 py-6 sm:px-0">
      <div className="bg-white shadow rounded-lg p-8">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Users</h1>
          <Button
            onClick={handleCreateUser}
            disabled={createUserMutation.isPending}
          >
            {createUserMutation.isPending ? 'Creating...' : 'Create User'}
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {usersData?.data?.map((user) => (
            <div key={user.id} className="bg-gray-50 p-4 rounded-lg">
              <h3 className="font-semibold text-gray-900">{user.name}</h3>
              <p className="text-gray-600">{user.email}</p>
              {user.avatar && (
                <img
                  src={user.avatar}
                  alt={user.name}
                  className="w-12 h-12 rounded-full mt-2"
                />
              )}
            </div>
          )) || (
            <div className="col-span-full text-center text-gray-500 py-8">
              No users found. Click "Create User" to add some!
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default UsersPage
