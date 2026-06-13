import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

const API_URL = 'http://localhost:5000/api';

function App() {
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isLogin, setIsLogin] = useState(true);
  
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    if (token) fetchTasks();
  }, [token]);

  const fetchTasks = async () => {
    try {
      const res = await axios.get(`${API_URL}/tasks`, { headers: { Authorization: token } });
      setTasks(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAuth = async (e) => {
    e.preventDefault();
    const endpoint = isLogin ? 'login' : 'register';
    try {
      const res = await axios.post(`${API_URL}/auth/${endpoint}`, { username, password });
      if (isLogin) {
        localStorage.setItem('token', res.data.token);
        setToken(res.data.token);
      } else {
        alert('Registration successful! Please login.');
        setIsLogin(true);
      }
    } catch (err) { 
      alert(err.response?.data?.message || 'Authentication failed'); 
    }
  };

  const handleCreateOrUpdateTask = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await axios.put(`${API_URL}/tasks/${editingId}`, { title, description }, { headers: { Authorization: token } });
        setEditingId(null);
      } else {
        await axios.post(`${API_URL}/tasks`, { title, description }, { headers: { Authorization: token } });
      }
      setTitle('');
      setDescription('');
      fetchTasks();
    } catch (err) {
      console.error(err);
    }
  };

  const handleStatusChange = async (id, currentStatus) => {
    const statuses = ['Pending', 'In Progress', 'Completed'];
    const nextStatus = statuses[(statuses.indexOf(currentStatus) + 1) % statuses.length];
    try {
      await axios.put(`${API_URL}/tasks/${id}`, { status: nextStatus }, { headers: { Authorization: token } });
      fetchTasks();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`${API_URL}/tasks/${id}`, { headers: { Authorization: token } });
      fetchTasks();
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setToken('');
  };

  if (!token) {
    return (
      <div className="auth-container">
        <h2>{isLogin ? 'Login' : 'Register Account'}</h2>
        <form onSubmit={handleAuth}>
          <input type="text" placeholder="Username" value={username} onChange={e => setUsername(e.target.value)} required />
          <input type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} required />
          <button type="submit">{isLogin ? 'Sign In' : 'Sign Up'}</button>
        </form>
        <p onClick={() => setIsLogin(!isLogin)} style={{cursor: 'pointer', color: '#6366f1', marginTop: '15px'}}>
          {isLogin ? "Don't have an account? Register" : 'Already have an account? Login'}
        </p>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <header>
        <h2>Task Dashboard</h2>
        <button className="logout-btn" onClick={handleLogout}>Logout</button>
      </header>

      <form onSubmit={handleCreateOrUpdateTask} className="task-form">
        <input type="text" placeholder="Task Title" value={title} onChange={e => setTitle(e.target.value)} required />
        <textarea placeholder="Description (Optional)" value={description} onChange={e => setDescription(e.target.value)} />
        <button type="submit">{editingId ? 'Save Changes' : 'Create Task'}</button>
      </form>

      <div className="task-list">
        {tasks.map(task => (
          <div key={task._id} className="task-card">
            <div>
              <h3>{task.title}</h3>
              <p>{task.description}</p>
            </div>
            <div className="task-actions">
              <button 
                onClick={() => handleStatusChange(task._id, task.status)} 
                className={`status-${task.status.toLowerCase().replace(' ', '-')}`}
              >
                {task.status}
              </button>
              <button onClick={() => { setEditingId(task._id); setTitle(task.title); setDescription(task.description); }}>Edit</button>
              <button onClick={() => handleDelete(task._id)} className="delete-btn">Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;