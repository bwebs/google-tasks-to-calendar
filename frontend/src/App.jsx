import { useQuery } from '@tanstack/react-query'
import api from './api'
import Login from './components/Login'
import TaskList from './components/TaskList'
import TaskForm from './components/TaskForm'

function App() {
  const { data: authStatus, isLoading } = useQuery({
    queryKey: ['authStatus'],
    queryFn: async () => {
      const res = await api.get('/api/auth/status');
      return res.data;
    }
  });

  if (isLoading) return <div>Loading...</div>;

  return (
    <div style={{ padding: '20px', fontFamily: 'sans-serif', maxWidth: '800px', margin: '0 auto' }}>
      <h1>Google Tasks Scheduler</h1>
      {!authStatus?.isAuthenticated ? (
        <Login />
      ) : (
        <>
           <TaskForm />
           <hr style={{ margin: '20px 0' }} />
           <TaskList />
        </>
      )}
    </div>
  )
}

export default App
