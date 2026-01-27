import React, { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../api';

export default function TaskForm() {
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState('Low');
  const [estTime, setEstTime] = useState(1);
  const [unit, setUnit] = useState('h');

  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (newTask) => {
      return api.post('/api/tasks', newTask);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      setTitle('');
      setPriority('Low');
      setEstTime(1);
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    const notes = `Priority: ${priority}\nEst Time: ${estTime}${unit}`;
    mutation.mutate({ title, notes });
  };

  return (
    <div style={{ marginBottom: '20px', padding: '15px', border: '1px solid #ccc', borderRadius: '5px' }}>
      <h3>Create New Task</h3>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <input
          type="text"
          placeholder="Task Name"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          style={{ padding: '8px' }}
        />
        <div style={{ display: 'flex', gap: '10px' }}>
          <select value={priority} onChange={(e) => setPriority(e.target.value)} style={{ padding: '8px' }}>
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
            <option value="Critical">Critical</option>
          </select>
          <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
             <label>Est Time:</label>
             <input
               type="number"
               min="0.1"
               step="0.1"
               value={estTime}
               onChange={(e) => setEstTime(e.target.value)}
               style={{ padding: '8px', width: '60px' }}
             />
             <select value={unit} onChange={(e) => setUnit(e.target.value)} style={{ padding: '8px' }}>
               <option value="h">Hours</option>
               <option value="m">Minutes</option>
             </select>
          </div>
        </div>
        <button type="submit" disabled={mutation.isPending} style={{ padding: '10px', backgroundColor: '#007bff', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
          {mutation.isPending ? 'Creating...' : 'Add Task'}
        </button>
        {mutation.isError && <p style={{ color: 'red' }}>Error creating task</p>}
      </form>
    </div>
  );
}
