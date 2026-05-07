import { auth, db, collection, query, where, getDocs, addDoc, doc, updateDoc, deleteDoc, onAuthStateChanged } from './firebase-config.js';

document.addEventListener('DOMContentLoaded', () => {
  const params = new URLSearchParams(window.location.search);
  const userIdFromUrl = params.get('user_id');
  
  const listContainer = document.getElementById('todos-list');
  const loading = document.getElementById('loading');
  const addSection = document.getElementById('add-todo-section');
  const addForm = document.getElementById('add-todo-form');
  
  onAuthStateChanged(auth, async (user) => {
    const targetUserId = userIdFromUrl || (user ? user.uid : null);
    
    if (!targetUserId) {
      loading.classList.add('d-none');
      listContainer.innerHTML = '<div class="alert alert-warning">Please login to view your todos, or specify a user ID.</div>';
      return;
    }
    
    if (user && user.uid === targetUserId) {
      addSection.classList.remove('d-none');
    }
    
    await loadTodos(targetUserId, user ? user.uid : null);
    
    if (addForm) {
      addForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const title = document.getElementById('title').value;
        const due_date = document.getElementById('due_date').value;
        const notes = document.getElementById('notes').value;
        
        await addDoc(collection(db, 'todos'), {
          user_id: user.uid,
          title, due_date, notes, is_done: false,
          created_at: new Date().toISOString()
        });
        
        addForm.reset();
        await loadTodos(targetUserId, user.uid);
      });
    }
  });
  
  async function loadTodos(targetUserId, currentUserId) {
    listContainer.innerHTML = '';
    loading.classList.remove('d-none');
    
    const q = query(collection(db, 'todos'), where('user_id', '==', targetUserId));
    const snap = await getDocs(q);
    
    loading.classList.add('d-none');
    
    let html = '';
    
    const todos = [];
    snap.forEach(d => { todos.push({ id: d.id, ...d.data() }); });
    todos.sort((a,b) => new Date(b.created_at) - new Date(a.created_at));
    
    if (todos.length === 0) {
      listContainer.innerHTML = '<p>No todos found.</p>';
      return;
    }
    
    todos.forEach(t => {
      const canEdit = currentUserId === targetUserId;
      html += `
      <div class="list-group-item d-flex justify-content-between align-items-start">
        <div>
          <div class="d-flex align-items-center mb-1">
            ${canEdit ? `
            <button class="btn btn-sm ${t.is_done ? 'btn-success' : 'btn-outline-secondary'} toggle-btn" data-id="${t.id}" data-done="${t.is_done}" style="margin-right:8px;">
              ${t.is_done ? 'Done' : 'Mark'}
            </button>` : `<span class="badge ${t.is_done ? 'bg-success' : 'bg-secondary'} me-2">${t.is_done ? 'Done' : 'Pending'}</span>`}
            <strong>${t.title}</strong>
          </div>
          ${t.due_date ? `<div class="small text-muted">Due: ${t.due_date}</div>` : ''}
          ${t.notes ? `<div class="small mt-1">${t.notes}</div>` : ''}
        </div>
        ${canEdit ? `
        <div>
          <button class="btn btn-sm btn-danger delete-btn" data-id="${t.id}">Delete</button>
        </div>` : ''}
      </div>`;
    });
    
    listContainer.innerHTML = html;
    
    document.querySelectorAll('.toggle-btn').forEach(btn => {
      btn.addEventListener('click', async (e) => {
        const id = e.target.getAttribute('data-id');
        const currentDone = e.target.getAttribute('data-done') === 'true';
        await updateDoc(doc(db, 'todos', id), { is_done: !currentDone });
        await loadTodos(targetUserId, currentUserId);
      });
    });
    
    document.querySelectorAll('.delete-btn').forEach(btn => {
      btn.addEventListener('click', async (e) => {
        const id = e.target.getAttribute('data-id');
        await deleteDoc(doc(db, 'todos', id));
        await loadTodos(targetUserId, currentUserId);
      });
    });
  }
});
