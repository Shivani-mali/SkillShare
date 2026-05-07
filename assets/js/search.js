import { db, collection, getDocs } from './firebase-config.js';

document.addEventListener('DOMContentLoaded', async () => {
  const params = new URLSearchParams(window.location.search);
  const qStr = (params.get('q') || '').toLowerCase();
  
  document.title = `Search: ${qStr} - Skill Share`;
  const container = document.getElementById('search-results-container');
  const loading = document.getElementById('loading');
  
  if (!qStr) {
    container.innerHTML = '<p>Please enter a search query.</p>';
    return;
  }
  
  loading.classList.remove('d-none');
  
  try {
    const usersRef = collection(db, 'users');
    const querySnapshot = await getDocs(usersRef);
    
    loading.classList.add('d-none');
    
    const results = [];
    querySnapshot.forEach((docSnap) => {
      const u = docSnap.data();
      if ((u.full_name || '').toLowerCase().includes(qStr) || 
          (u.username || '').toLowerCase().includes(qStr)) {
        results.push(u);
      }
    });
    
    if (results.length === 0) {
      container.innerHTML = `<p>No profiles found for <strong>${qStr}</strong>.</p>`;
    } else {
      let html = `<p>Found ${results.length} profiles for <strong>${qStr}</strong>:</p><div class="list-group">`;
      results.forEach(u => {
        html += `
        <a class="list-group-item list-group-item-action" href="/profile.html#id=${u.uid}">
            <div class="fw-bold">${u.full_name} <small class="text-muted">@${u.username}</small></div>
            ${u.bio ? `<div class="small text-truncate" style="max-width:60%">${u.bio}</div>` : ''}
        </a>`;
      });
      html += '</div>';
      container.innerHTML = html;
    }
  } catch (error) {
    loading.classList.add('d-none');
    container.innerHTML = `<div class="alert alert-danger">${error.message}</div>`;
  }
});
