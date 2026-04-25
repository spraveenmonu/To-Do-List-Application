import React, { useState, useEffect, useRef } from 'react';
import { 
  Plus, 
  Search, 
  Check, 
  Trash2, 
  Tag, 
  Flag, 
  Layout,
  Calendar,
  Star,
  Settings,
  MoreVertical,
  LogOut,
  User as UserIcon,
  Circle,
  Clock,
  ChevronRight,
  Target,
  Edit2,
  Eye,
  EyeOff,
  Inbox,
  Briefcase,
  Layers,
  Activity,
  UserPlus,
  Mail,
  Lock,
  Power
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import './App.css';

// --- Default Categories ---
const DEFAULT_CATEGORIES = [
  { id: 'Personal', icon: '📋', color: '#58a6ff' },
  { id: 'Work', icon: '💼', color: '#3fb950' },
  { id: 'Research', icon: '🔬', color: '#ff7b72' },
  { id: 'Growth', icon: '📈', color: '#d29922' }
];

const PRIORITIES = [
  { id: 'low', label: 'Low', color: '#3fb950' },
  { id: 'medium', label: 'Medium', color: '#d29922' },
  { id: 'high', label: 'High', color: '#ff7b72' }
];

const CATEGORY_EMOJIS = [
  "📋", "💼", "🔬", "📈", "🌟", "🎯", "📚", "🎨", "🎵", "💡", "🔥", "💰", "🩺", "🚀", "✈️",
  "🛡️", "🏗️", "🤖", "🌐", "⚡", "🔨", "🔑", "📦", "🏷️", "📂", "📝", "📍", "⏰", "📅", "✅",
  "💻", "📱", "🏠", "🍕", "🍎", "☕", "🍺", "🏋️", "🧘", "🚲", "🚗", "🏖️", "🎮", "🎲", "🎬"
];

function App() {
  // --- Auth State ---
  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem('taskflow_session');
    return saved ? JSON.parse(saved) : null;
  });

  // --- Task/Category State (User Dependent) ---
  const [tasks, setTasks] = useState([]);
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const [activeView, setActiveView] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isAuthOpen, setIsAuthOpen] = useState(!currentUser);
  const [isCatModalOpen, setIsCatModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  
  // New Task Input State
  const [newTaskText, setNewText] = useState('');
  const [newTaskCategory, setNewCategory] = useState('Personal');
  const [newTaskPriority, setNewPriority] = useState('medium');

  // --- Effects ---
  useEffect(() => {
    if (currentUser) {
      const userData = JSON.parse(localStorage.getItem(`taskflow_data_${currentUser.email}`)) || { tasks: [], categories: DEFAULT_CATEGORIES };
      setTasks(userData.tasks);
      setCategories(userData.categories);
      setIsAuthOpen(false);
    } else {
      setTasks([]);
      setCategories(DEFAULT_CATEGORIES);
      setIsAuthOpen(true);
    }
  }, [currentUser]);

  useEffect(() => {
    if (currentUser) {
      const data = { tasks, categories };
      localStorage.setItem(`taskflow_data_${currentUser.email}`, JSON.stringify(data));
    }
  }, [tasks, categories, currentUser]);

  // --- Handlers ---
  const addTask = (e) => {
    if (e) e.preventDefault();
    if (!newTaskText.trim()) return;

    const newTask = {
      id: Date.now().toString(),
      title: newTaskText.trim(),
      category: newTaskCategory,
      priority: newTaskPriority,
      completed: false,
      createdAt: new Date().toISOString()
    };

    setTasks([newTask, ...tasks]);
    setNewText('');
  };

  const toggleTask = (id) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const deleteTask = (id) => {
    setTasks(tasks.filter(t => t.id !== id));
  };

  const handleLogin = (user) => {
    setCurrentUser(user);
    localStorage.setItem('taskflow_session', JSON.stringify(user));
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('taskflow_session');
  };

  // --- Category Handlers ---
  const saveCategory = (catData) => {
    if (editingCategory) {
      setCategories(categories.map(c => c.id === editingCategory.id ? { ...catData, id: catData.name } : c));
      setTasks(tasks.map(t => t.category === editingCategory.id ? { ...t, category: catData.name } : t));
    } else {
      setCategories([...categories, { ...catData, id: catData.name }]);
    }
    setIsCatModalOpen(false);
    setEditingCategory(null);
  };

  const deleteCategory = (e, id) => {
    e.stopPropagation();
    setCategories(categories.filter(c => c.id !== id));
    setTasks(tasks.map(t => t.category === id ? { ...t, category: 'Personal' } : t));
    if (activeView === id) setActiveView('all');
  };

  // --- Filtered Tasks & Stats ---
  const allFilteredTasks = tasks.filter(task => {
    const matchesSearch = task.title.toLowerCase().includes(searchQuery.toLowerCase());
    let matchesView = true;
    if (activeView === 'today') {
      const today = new Date().toDateString();
      matchesView = new Date(task.createdAt).toDateString() === today;
    } else if (activeView === 'important') {
      matchesView = task.priority === 'high';
    } else if (activeView !== 'all') {
      matchesView = task.category === activeView;
    }
    return matchesSearch && matchesView;
  });

  const pendingTasks = allFilteredTasks.filter(t => !t.completed);
  const completedTasks = allFilteredTasks.filter(t => t.completed);
  const progressPct = tasks.length > 0 ? Math.round((tasks.filter(t => t.completed).length / tasks.length) * 100) : 0;

  if (!currentUser && !isAuthOpen) return null;

  return (
    <div className="app-workspace">
      {/* Sidebar */}
      <aside className="sidebar-nav">
        <div className="brand">
          <div className="brand-logo">TF</div>
          <h1 className="brand-name">Taskflow</h1>
        </div>

        <div className="nav-group">
          <div className="group-label">Workspace</div>
          <div className={`nav-link ${activeView === 'all' ? 'active' : ''}`} onClick={() => setActiveView('all')}>
            <Layout size={16} /> <span>All Tasks</span>
          </div>
          <div className={`nav-link ${activeView === 'today' ? 'active' : ''}`} onClick={() => setActiveView('today')}>
            <Clock size={16} /> <span>Today Focus</span>
          </div>
          <div className={`nav-link ${activeView === 'important' ? 'active' : ''}`} onClick={() => setActiveView('important')}>
            <Star size={16} /> <span>High Priority</span>
          </div>
        </div>

        <div className="nav-group">
          <div className="group-label">Categories</div>
          {categories.map(cat => {
            return (
              <div key={cat.id} className={`nav-link ${activeView === cat.id ? 'active' : ''}`} onClick={() => setActiveView(cat.id)}>
                <span className="nav-emoji">{cat.icon}</span>
                <span className="flex-grow">{cat.id}</span>
                <div className="nav-actions">
                  <button className="nav-action-btn" onClick={(e) => { e.stopPropagation(); setEditingCategory(cat); setIsCatModalOpen(true); }}><Edit2 size={12} /></button>
                  <button className="nav-action-btn del" onClick={(e) => deleteCategory(e, cat.id)}><Trash2 size={12} /></button>
                </div>
              </div>
            );
          })}
          <button className="add-action" onClick={() => { setEditingCategory(null); setIsCatModalOpen(true); }}>
            <Plus size={14} /> Add Category
          </button>
        </div>

        <div className="sidebar-footer">
          <div className="user-display">
            <div className="user-avatar">{currentUser?.email?.charAt(0).toUpperCase()}</div>
            <div className="user-details">
              <span className="user-email-label">{currentUser?.email}</span>
            </div>
          </div>
          <button className="btn-logout" onClick={handleLogout}>
            <Power size={14} /> <span>Logout Workspace</span>
          </button>
        </div>
      </aside>

      {/* Main View */}
      <main className="view-content">
        <header className="view-header">
          <div className="header-left">
            <h2 className="header-title">
              {activeView === 'all' ? 'Task Dashboard' : 
               activeView === 'today' ? 'Daily Focus' : 
               activeView === 'important' ? 'Priority Queue' : activeView}
            </h2>
            <div className="header-meta">
              <span className="meta-badge">{pendingTasks.length} Pending</span>
              <span className="meta-divider"></span>
              <span className="meta-info">{progressPct}% Overall Completion</span>
            </div>
          </div>
          
          <div className="header-right">
            <div className="search-field">
              <Search size={14} />
              <input 
                type="text" 
                placeholder="Find task..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>
        </header>

        <section className="task-input-section">
          <form className="task-input-card" onSubmit={addTask}>
            <div className="input-row">
              <input 
                className="main-input"
                placeholder="Append new objective..."
                value={newTaskText}
                onChange={(e) => setNewText(e.target.value)}
                autoFocus
              />
              <button type="submit" className="btn btn-primary">Commit</button>
            </div>
            <div className="input-meta">
              <select value={newTaskCategory} onChange={(e) => setNewCategory(e.target.value)}>
                {categories.map(c => <option key={c.id} value={c.id}>{c.icon} {c.id}</option>)}
              </select>
              <select value={newTaskPriority} onChange={(e) => setNewPriority(e.target.value)}>
                {PRIORITIES.map(p => <option key={p.id} value={p.id}>{p.label} Priority</option>)}
              </select>
            </div>
          </form>
        </section>

        <div className="task-workspace">
          {/* Pending Section */}
          <div className="task-section">
            <div className="section-header">Active Objectives</div>
            <div className="task-list">
              <AnimatePresence mode='popLayout'>
                {pendingTasks.map(task => (
                  <TaskRow key={task.id} task={task} categories={categories} onToggle={() => toggleTask(task.id)} onDelete={() => deleteTask(task.id)} />
                ))}
              </AnimatePresence>
              {pendingTasks.length === 0 && (
                <div className="empty-state">
                  <Inbox size={40} />
                  <p>All objectives cleared. Ready for next sprint.</p>
                </div>
              )}
            </div>
          </div>

          {/* Completed Section */}
          {completedTasks.length > 0 && (
            <div className="task-section completed">
              <div className="section-header">Resolved Tasks</div>
              <div className="task-list">
                <AnimatePresence mode='popLayout'>
                  {completedTasks.map(task => (
                    <TaskRow key={task.id} task={task} categories={categories} onToggle={() => toggleTask(task.id)} onDelete={() => deleteTask(task.id)} />
                  ))}
                </AnimatePresence>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Modals */}
      {isAuthOpen && (
        <AuthModal 
          onLogin={handleLogin}
        />
      )}

      {isCatModalOpen && (
        <CategoryModal 
          onClose={() => setIsCatModalOpen(false)} 
          onSave={saveCategory}
          initialData={editingCategory}
        />
      )}
    </div>
  );
}

// --- Components ---

function TaskRow({ task, categories, onToggle, onDelete }) {
  const priority = PRIORITIES.find(p => p.id === task.priority);
  const category = categories.find(c => c.id === task.category);
  return (
    <motion.div 
      layout
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      className={`task-row ${task.completed ? 'is-done' : ''}`}
    >
      <div className={`task-check ${task.completed ? 'checked' : ''}`} onClick={onToggle}>
        {task.completed && <Check size={12} />}
      </div>
      <div className="task-info">
        <div className="task-title">{task.title}</div>
        <div className="task-labels">
          <span className="priority-label" style={{ backgroundColor: `${priority?.color}20`, color: priority?.color }}>
            {priority?.label}
          </span>
          <span className="label">{category?.icon} {task.category}</span>
          <span className="label-date">{new Date(task.createdAt).toLocaleDateString()}</span>
        </div>
      </div>
      <div className="task-actions">
        <button className="action-btn del" onClick={onDelete}><Trash2 size={14} /></button>
      </div>
    </motion.div>
  );
}

function AuthModal({ onLogin }) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    const users = JSON.parse(localStorage.getItem('taskflow_users')) || {};

    if (isSignUp) {
      if (users[email]) {
        setError('User already exists');
        return;
      }
      users[email] = { email, password };
      localStorage.setItem('taskflow_users', JSON.stringify(users));
      onLogin({ email });
    } else {
      if (users[email] && users[email].password === password) {
        onLogin({ email });
      } else {
        setError('Invalid email or password');
      }
    }
  };

  return (
    <div className="auth-overlay">
      <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="auth-card glass">
        <div className="auth-header">
          <h2 className="auth-title">{isSignUp ? 'Create Workspace' : 'Sign In'}</h2>
          <p className="auth-desc">Access your professional task dashboard.</p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          {error && <div className="auth-error">{error}</div>}
          <div className="field">
            <label>Email Address</label>
            <div className="field-input">
              <Mail size={16} />
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="name@company.com" required />
            </div>
          </div>
          <div className="field">
            <label>Security Key</label>
            <div className="field-input">
              <Lock size={16} />
              <input 
                type={showPassword ? 'text' : 'password'} 
                value={password} 
                onChange={e => setPassword(e.target.value)} 
                placeholder="••••••••" 
                required 
              />
              <button type="button" className="toggle-pass" onClick={() => setShowPassword(!showPassword)}>
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>
          <button type="submit" className="btn btn-primary w-full mt-4">
            {isSignUp ? 'Initialize Workspace' : 'Sign In to Workspace'}
          </button>
        </form>

        <div className="auth-switch">
          {isSignUp ? 'Already have a key?' : "Don't have a key?"}
          <button onClick={() => { setIsSignUp(!isSignUp); setError(''); }}>
            {isSignUp ? 'Sign In' : 'Sign Up'}
          </button>
        </div>
      </motion.div>
    </div>
  );
}

function CategoryModal({ onClose, onSave, initialData }) {
  const [name, setName] = useState(initialData?.id || '');
  const [icon, setIcon] = useState(initialData?.icon || CATEGORY_EMOJIS[0]);
  const [color, setColor] = useState(initialData?.color || '#58a6ff');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name) return;
    onSave({ name, icon, color });
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="modal glass" onClick={e => e.stopPropagation()}>
        <h3 className="modal-title">{initialData ? 'Update Category' : 'Add Category'}</h3>
        <form onSubmit={handleSubmit}>
          <div className="field">
            <label>Category Label</label>
            <input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Deployment" required />
          </div>
          <div className="field">
            <label>Select Identifier (Horizontal Grid)</label>
            <div className="icon-grid">
              {CATEGORY_EMOJIS.map(e => (
                <div 
                  key={e} 
                  className={`icon-item ${icon === e ? 'active' : ''}`}
                  onClick={() => setIcon(e)}
                >
                  {e}
                </div>
              ))}
            </div>
          </div>
          <div className="field">
            <label>Accent Color</label>
            <input type="color" value={color} onChange={e => setColor(e.target.value)} />
          </div>
          <div className="modal-actions">
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary">Save Category</button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

export default App;
