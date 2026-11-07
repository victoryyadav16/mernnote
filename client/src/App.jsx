import { useState, useEffect } from 'react';
import axios from 'axios';
import {
  Plus,
  Search,
  Pin,
  Edit3,
  Trash2,
  X,
  AlertTriangle,
  StickyNote,
  Calendar,
  Loader2,
  LogOut,
  User,
  Shield,
  Briefcase,
  Lock,
  Mail,
  UserCheck,
} from 'lucide-react';
const BACKEND_URL =
  import.meta.env.VITE_API_URL || 'https://mernnote-kj4j.onrender.com';
const API_NOTES = `${BACKEND_URL}/api/notes`;
const API_AUTH = `${BACKEND_URL}/api/auth`;

const CATEGORY_STYLES = {
  Personal: 'bg-blue-50 text-blue-700 border-blue-200',
  Work: 'bg-purple-50 text-purple-700 border-purple-200',
  Ideas: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Urgent: 'bg-rose-50 text-rose-700 border-rose-200',
};

const ROLE_BADGE = {
  Admin: 'bg-rose-100 text-rose-700 border-rose-300',
  Lead: 'bg-amber-100 text-amber-800 border-amber-300',
  User: 'bg-blue-100 text-blue-800 border-blue-300',
};

export default function App() {
  // Auth state
  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem('mern_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [authMode, setAuthMode] = useState('login'); // 'login' or 'register'
  const [authForm, setAuthForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'User',
  });
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  // Note app states
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [appError, setAppError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  // Modal states
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingNote, setEditingNote] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    category: 'Personal',
    isPinned: false,
  });
  const [submitting, setSubmitting] = useState(false);

  // Delete modal state
  const [noteToDelete, setNoteToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Helper: get axios auth header config
  const getAuthConfig = () => {
    const token = currentUser?.token;
    return {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };
  };

  // READ: Fetch notes from server
  const fetchNotes = async () => {
    if (!currentUser?.token) return;
    try {
      setLoading(true);
      const { data } = await axios.get(API_NOTES, getAuthConfig());
      setNotes(data);
      setAppError('');
    } catch (err) {
      if (err.response?.status === 401) {
        handleLogout();
      } else {
        setAppError('Failed to load notes. Please verify backend is running.');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (currentUser) {
      fetchNotes();
    }
  }, [currentUser]);

  // Handle Authentication (Login & Register)
  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError('');

    try {
      const endpoint = authMode === 'login' ? `${API_AUTH}/login` : `${API_AUTH}/register`;
      const payload =
        authMode === 'login'
          ? { email: authForm.email, password: authForm.password }
          : authForm;

      const { data } = await axios.post(endpoint, payload);
      localStorage.setItem('mern_user', JSON.stringify(data));
      setCurrentUser(data);
      setAuthForm({ name: '', email: '', password: '', role: 'User' });
    } catch (err) {
        let message = 'Authentication failed. Please check inputs.';
        if (err.response?.data?.error) {
          message = typeof err.response.data.error === 'string'
            ? err.response.data.error
            : JSON.stringify(err.response.data.error);
        } else if (err.message) {
          message = err.message;
        }
        setAuthError(message);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('mern_user');
    setCurrentUser(null);
    setNotes([]);
  };

  // Modal actions
  const openAddModal = () => {
    setEditingNote(null);
    setFormData({ title: '', content: '', category: 'Personal', isPinned: false });
    setIsFormModalOpen(true);
  };

  const openEditModal = (note) => {
    setEditingNote(note);
    setFormData({
      title: note.title,
      content: note.content,
      category: note.category || 'Personal',
      isPinned: note.isPinned || false,
    });
    setIsFormModalOpen(true);
  };

  const closeFormModal = () => {
    setIsFormModalOpen(false);
    setEditingNote(null);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setAppError('');

    try {
      if (editingNote) {
        await axios.put(`${API_NOTES}/${editingNote._id}`, formData, getAuthConfig());
      } else {
        await axios.post(API_NOTES, formData, getAuthConfig());
      }
      await fetchNotes();
      closeFormModal();
    } catch (err) {
      const message =
      err.response?.data?.error ||
      err.response?.data?.message ||
      err.message ||
      'Failed to save note.';
      setAppError(typeof message === 'string' ? message : JSON.stringify(message));
    } finally {
      setSubmitting(false);
    }
  };

  const handleTogglePin = async (note) => {
    try {
      await axios.put(
        `${API_NOTES}/${note._id}`,
        { ...note, isPinned: !note.isPinned },
        getAuthConfig()
      );
      fetchNotes();
    } catch (err) {
      setAppError(err.response?.data?.error || 'Failed to toggle pin.');
    }
  };

  const confirmDelete = async () => {
    if (!noteToDelete) return;
    setDeleting(true);
    try {
      await axios.delete(`${API_NOTES}/${noteToDelete._id}`, getAuthConfig());
      setNotes((prev) => prev.filter((n) => n._id !== noteToDelete._id));
      setNoteToDelete(null);
    } catch (err) {
      setAppError(err.response?.data?.error || 'Failed to delete note.');
    } finally {
      setDeleting(false);
    }
  };

  // Filter notes
  const filteredNotes = notes.filter((note) => {
    const matchesSearch =
      note.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      note.content.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory =
      selectedCategory === 'All' || (note.category || 'Personal') === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // =========================================================================
  // VIEW 1: AUTHENTICATION SCREEN (LOGIN / REGISTER)
  // =========================================================================
  if (!currentUser) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-md overflow-hidden">
          <div className="bg-indigo-600 p-6 text-white text-center">
            <div className="inline-flex p-3 bg-white/10 rounded-xl mb-3">
              <StickyNote className="w-8 h-8" />
            </div>
            <h1 className="text-2xl font-bold">MERN Notes</h1>
            <p className="text-xs text-indigo-100 mt-1">
              Role-Based Access Management (User, Lead, Admin)
            </p>
          </div>

          <div className="flex border-b border-slate-200">
            <button
              onClick={() => { setAuthMode('login'); setAuthError(''); }}
              className={`flex-1 py-3 text-sm font-semibold transition cursor-pointer ${
                authMode === 'login'
                  ? 'border-b-2 border-indigo-600 text-indigo-600'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Sign In
            </button>
            <button
              onClick={() => { setAuthMode('register'); setAuthError(''); }}
              className={`flex-1 py-3 text-sm font-semibold transition cursor-pointer ${
                authMode === 'register'
                  ? 'border-b-2 border-indigo-600 text-indigo-600'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Register
            </button>
          </div>

          <form onSubmit={handleAuthSubmit} className="p-6 space-y-4">
            {authError && (
              <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-lg">
                {authError}
              </div>
            )}

            {authMode === 'register' && (
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">
                  Full Name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    placeholder="e.g. John Doe"
                    value={authForm.name}
                    onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })}
                    className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  placeholder="name@example.com"
                  value={authForm.email}
                  onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
                  className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={authForm.password}
                  onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
                  className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            {authMode === 'register' && (
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">
                  Select Role
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {['User', 'Lead', 'Admin'].map((role) => (
                    <button
                      key={role}
                      type="button"
                      onClick={() => setAuthForm({ ...authForm, role })}
                      className={`py-2 text-xs font-semibold rounded-lg border transition cursor-pointer ${
                        authForm.role === role
                          ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {role}
                    </button>
                  ))}
                </div>
                <p className="text-[11px] text-slate-400 mt-1">
                  {authForm.role === 'User' && 'User: Can manage own notes only.'}
                  {authForm.role === 'Lead' && 'Lead: Can view team notes, manage own.'}
                  {authForm.role === 'Admin' && 'Admin: Full power to view, edit & delete all notes.'}
                </p>
              </div>
            )}

            <button
              type="submit"
              disabled={authLoading}
              className="w-full py-2.5 mt-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-sm font-semibold rounded-lg transition shadow-xs flex items-center justify-center gap-2 cursor-pointer"
            >
              {authLoading && <Loader2 className="w-4 h-4 animate-spin" />}
              {authMode === 'login' ? 'Sign In' : 'Create Account'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // =========================================================================
  // VIEW 2: AUTHENTICATED NOTE DASHBOARD WITH ROLES
  // =========================================================================
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Top Navbar */}
      <header className="sticky top-0 z-20 bg-white border-b border-slate-200 shadow-xs">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-600 text-white rounded-lg shadow-xs">
              <StickyNote className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold tracking-tight text-slate-900">MERN Notes</h1>
                <span
                  className={`px-2 py-0.5 text-[11px] font-bold rounded-md border ${
                    ROLE_BADGE[currentUser.role]
                  }`}
                >
                  {currentUser.role}
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Logged in as <span className="font-semibold text-slate-700">{currentUser.name}</span> ({currentUser.email})
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Search */}
            <div className="relative flex-1 sm:w-56">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search notes..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 text-sm bg-slate-100 border border-transparent rounded-lg focus:bg-white focus:border-indigo-500 focus:outline-none transition"
              />
            </div>

            {/* Add Note Button */}
            <button
              onClick={openAddModal}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg shadow-xs transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add</span>
            </button>

            {/* Logout Button */}
            <button
              onClick={handleLogout}
              title="Logout"
              className="p-2 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition cursor-pointer border border-slate-200"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6">
        {/* Role privilege notice */}
        <div className="mb-6 p-3 bg-indigo-50/60 border border-indigo-100 rounded-xl flex items-center justify-between text-xs text-indigo-900">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-indigo-600" />
            <span>
              {currentUser.role === 'Admin' &&
                'Admin Mode: You have full permissions to view, edit, and delete all notes across the database.'}
              {currentUser.role === 'Lead' &&
                'Lead Mode: You can view all notes across the organization, and edit/delete your own notes.'}
              {currentUser.role === 'User' &&
                'User Mode: You can view and manage your own personal notes.'}
            </span>
          </div>
          <span className="font-semibold">{filteredNotes.length} notes available</span>
        </div>

        {appError && (
          <div className="mb-6 p-4 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl flex items-center justify-between text-sm">
            <span>{appError}</span>
            <button onClick={() => setAppError('')} className="text-rose-500 hover:text-rose-700">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Categories */}
        <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-6">
          {['All', 'Personal', 'Work', 'Ideas', 'Urgent'].map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-slate-900 text-white'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* 3-Column Card Grid */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 text-slate-400">
            <Loader2 className="w-8 h-8 animate-spin mb-2 text-indigo-600" />
            <p className="text-sm">Fetching notes from MongoDB...</p>
          </div>
        ) : filteredNotes.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border border-dashed border-slate-300">
            <StickyNote className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            <h3 className="text-base font-semibold text-slate-700">No notes found</h3>
            <p className="text-xs text-slate-500 mt-1 mb-4">Click "Add" to create a new note.</p>
            <button
              onClick={openAddModal}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-600 text-white text-xs font-medium rounded-lg hover:bg-indigo-700 transition"
            >
              <Plus className="w-3.5 h-3.5" />
              Create Note
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredNotes.map((note) => {
              const category = note.category || 'Personal';
              const badgeStyle = CATEGORY_STYLES[category] || CATEGORY_STYLES.Personal;
              const isOwner = note.user === currentUser._id;
              const canModify = currentUser.role === 'Admin' || isOwner;

              return (
                <div
                  key={note._id}
                  className={`flex flex-col justify-between rounded-xl border p-4 transition-all hover:shadow-md ${
                    note.isPinned
                      ? 'bg-amber-50/40 border-amber-300 ring-1 ring-amber-200'
                      : 'bg-white border-slate-200'
                  }`}
                >
                  <div>
                    {/* Header: Category Badge + Author info + Pin */}
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`px-2 py-0.5 text-[11px] font-medium rounded-full border ${badgeStyle}`}
                        >
                          {category}
                        </span>
                        {note.creatorName && (
                          <span className="text-[11px] text-slate-400">
                            by {isOwner ? 'You' : note.creatorName}
                          </span>
                        )}
                      </div>

                      {canModify && (
                        <button
                          onClick={() => handleTogglePin(note)}
                          title={note.isPinned ? 'Unpin' : 'Pin to top'}
                          className={`p-1 rounded-md transition cursor-pointer ${
                            note.isPinned
                              ? 'text-amber-600 bg-amber-100 hover:bg-amber-200'
                              : 'text-slate-400 hover:bg-slate-100'
                          }`}
                        >
                          <Pin className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    <h3 className="font-semibold text-slate-900 text-sm mb-1.5 line-clamp-1">
                      {note.title}
                    </h3>
                    <p className="text-slate-600 text-xs whitespace-pre-wrap line-clamp-4 mb-3">
                      {note.content}
                    </p>
                  </div>

                  {/* Card Footer */}
                  <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {note.updatedAt
                        ? new Date(note.updatedAt).toLocaleDateString()
                        : 'Today'}
                    </span>

                    {/* Show Edit/Delete ONLY if authorized */}
                    {canModify ? (
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => openEditModal(note)}
                          className="inline-flex items-center gap-1 px-2 py-1 text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 rounded font-medium transition cursor-pointer"
                        >
                          <Edit3 className="w-3 h-3" />
                          Edit
                        </button>
                        <button
                          onClick={() => setNoteToDelete(note)}
                          className="inline-flex items-center gap-1 px-2 py-1 text-slate-600 hover:text-rose-600 hover:bg-rose-50 rounded font-medium transition cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                          Delete
                        </button>
                      </div>
                    ) : (
                      <span className="text-[10px] bg-slate-100 text-slate-500 px-2 py-0.5 rounded">
                        Read Only
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* MODAL 1: ADD / EDIT NOTE */}
      {isFormModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-lg overflow-hidden">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100">
              <h2 className="text-base font-bold text-slate-900">
                {editingNote ? 'Edit Note' : 'Add New Note'}
              </h2>
              <button
                onClick={closeFormModal}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="p-5 space-y-3.5">
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
                  Title
                </label>
                <input
                  type="text"
                  required
                  placeholder="Enter note title..."
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
                    Category
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-indigo-500"
                  >
                    <option value="Personal">Personal</option>
                    <option value="Work">Work</option>
                    <option value="Ideas">Ideas</option>
                    <option value="Urgent">Urgent</option>
                  </select>
                </div>

                <div className="flex items-end pb-1.5">
                  <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={formData.isPinned}
                      onChange={(e) => setFormData({ ...formData, isPinned: e.target.checked })}
                      className="w-4 h-4 text-indigo-600 rounded border-slate-300 focus:ring-indigo-500"
                    />
                    Pin note to top
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
                  Content
                </label>
                <textarea
                  rows="4"
                  required
                  placeholder="Write your note details..."
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-indigo-500 resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={closeFormModal}
                  className="px-3.5 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-medium text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 rounded-lg transition cursor-pointer"
                >
                  {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  {editingNote ? 'Save Changes' : 'Create Note'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: DELETE CONFIRMATION */}
      {noteToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-sm p-5">
            <div className="flex items-start gap-3">
              <div className="p-2.5 bg-rose-100 text-rose-600 rounded-full shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">Delete Note?</h3>
                <p className="text-xs text-slate-600 mt-1">
                  Are you sure you want to delete{' '}
                  <span className="font-semibold text-slate-900">"{noteToDelete.title}"</span>?
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 mt-5 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setNoteToDelete(null)}
                disabled={deleting}
                className="px-3.5 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                disabled={deleting}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-white bg-rose-600 hover:bg-rose-700 disabled:opacity-50 rounded-lg transition cursor-pointer"
              >
                {deleting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}