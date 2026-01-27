import React from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '../api';

export default function TaskList() {
  const { data: tasks, isLoading, isError } = useQuery({
    queryKey: ['tasks'],
    queryFn: async () => {
      const res = await api.get('/api/tasks');
      return res.data;
    }
  });

  if (isLoading) return <div>Loading tasks...</div>;
  if (isError) return <div>Error loading tasks.</div>;

  return (
    <div>
      <h3>Current Tasks</h3>
      {tasks.length === 0 ? (
        <p>No tasks found.</p>
      ) : (
        <ul style={{ listStyle: 'none', padding: 0 }}>
          {tasks.map(task => (
            <li key={task.id} style={{ padding: '10px', borderBottom: '1px solid #eee' }}>
              <strong>{task.title}</strong>
              <div style={{ fontSize: '0.9em', color: '#666', whiteSpace: 'pre-wrap' }}>
                {task.notes}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
