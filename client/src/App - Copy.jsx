import { useState, useEffect } from 'react';
import axios from 'axios';

const API_URL = '/api/notes';

export default function App() {
  const [notes, setNotes] = useState([]);
  const [form, setForm] = useState({ title: '', content: '', isPinned: false });
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');

  // READ: Fetch notes on mount
  const fetchNotes = async () => {
    try {
      const { data } = await axios.get(API_URL);
      setNotes(data);
    } catch (err) {
      setError('Failed to load notes. Ensure the backend server is running.');
    }
  };

  useEffect(() => {
    fetchNotes();
  }, []);

  // CREATE & UPDATE: Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (editingId) {
        const { data } = await axios.put(`${API_URL}/${editingId}`, form);
        setNotes((prev) => prev.map((n) => (n._id === editingId ? data : n)));
        setEditingId(null);
      } else {
        const { data } = await axios.post(API_URL, form);
        setNotes((prev) => [data, ...prev]);
      }
      setForm({ title: '', content: '', isPinned: false });
    } catch (err) {
      setError(err.response?.data?.error || 'Operation failed');
    }
  };

  // Populate form for editing
  const startEdit = (note) => {
    setEditingId(note._id);
    setForm({ title: note.title, content: note.content, isPinned: note.isPinned });
  };

  // Toggle Pin Status
  const togglePin = async (note) => {
    try {
      const { data } = await axios.put(`${API_URL}/${note._id}`, {
        ...note,
        isPinned: !note.isPinned,
      });
      fetchNotes(); // Re-fetch to apply sort order
    } catch (err) {
      setError('Could not update pin status');
    }
  };

  // DELETE: Remove a note
  const handleDelete = async (id) => {
    try {
      await axios.delete(`${API_URL}/${id}`);
      setNotes((prev) => prev.filter((n) => n._id !== id));
    } catch (err) {
      setError('Could not delete note');
    }
  };

  return (
    <div style={{ maxWidth: '720px', margin: '2rem auto', fontFamily: 'system-ui, sans-serif', padding: '0 1rem' }}>
      <h1>MERN Note App</h1>
      {error && <p style={{ color: '#dc2626', background: '#fee2e2', padding: '0.75rem', borderRadius: '6px' }}>{error}</p>}

      <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '0.75rem', marginBottom: '2rem', padding: '1rem', border: '1px solid #e5e7eb', borderRadius: '8px' }}>
        <input
          type="text"
          placeholder="Note Title"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          required
          style={{ padding: '0.5rem', fontSize: '1rem' }}
        />
        <textarea
          rows="4"
          placeholder="Write your note here..."
          value={form.content}
          onChange={(e) => setForm({ ...form, content: e.target.value })}
          required
          style={{ padding: '0.5rem', fontSize: '1rem' }}
        />
        <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <input
            type="checkbox"
            checked={form.isPinned}
            onChange={(e) => setForm({ ...form, isPinned: e.target.checked })}
          />
          Pin this note to top
        </label>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button type="submit" style={{ padding: '0.6rem 1.2rem', background: '#2563eb', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
            {editingId ? 'Update Note' : 'Add Note'}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={() => { setEditingId(null); setForm({ title: '', content: '', isPinned: false }); }}
              style={{ padding: '0.6rem 1.2rem', background: '#6b7280', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div style={{ display: 'grid', gap: '1rem' }}>
        {notes.map((note) => (
          <div key={note._id} style={{ padding: '1rem', border: '1px solid #d1d5db', borderRadius: '8px', background: note.isPinned ? '#fefce8' : '#fff' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0 }}>{note.isPinned ? '📌 ' : ''}{note.title}</h3>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button onClick={() => togglePin(note)}>{note.isPinned ? 'Unpin' : 'Pin'}</button>
                <button onClick={() => startEdit(note)}>Edit</button>
                <button onClick={() => handleDelete(note._id)} style={{ color: '#dc2626' }}>Delete</button>
              </div>
            </div>
            <p style={{ whiteSpace: 'pre-wrap', marginTop: '0.5rem', color: '#374151' }}>{note.content}</p>
          </div>
        ))}
      </div>
    </div>
  );
}