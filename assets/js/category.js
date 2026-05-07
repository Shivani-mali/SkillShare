import { db, collection, query, where, getDocs } from './firebase-config.js';

document.addEventListener('DOMContentLoaded', async () => {
  const params = new URLSearchParams(window.location.search);
  const cat = params.get('cat') || 'python';
  
  document.getElementById('category-title').innerText = cat.charAt(0).toUpperCase() + cat.slice(1);
  document.title = `Category: ${cat.charAt(0).toUpperCase() + cat.slice(1)} - Skill Share`;
  
  const usersList = document.getElementById('users-list');
  const loading = document.getElementById('loading');
  
  try {
    const usersRef = collection(db, 'users');
    const q = query(usersRef, where('category', '==', cat));
    const querySnapshot = await getDocs(q);
    
    loading.classList.add('d-none');
    
    if (querySnapshot.empty) {
      usersList.innerHTML = `<div class="col-12"><div class="alert alert-info">No users found in this category yet.</div></div>`;
      return;
    }
    
    let html = '';
    querySnapshot.forEach((docSnap) => {
      const u = docSnap.data();
      const imgUrl = u.profile_image || 'assets/images/avatar-placeholder.png';
      html += `
      <div class="col-md-6 col-lg-4">
        <div class="card p-3">
          <div class="d-flex gap-3 align-items-start">
            <img src="${imgUrl}" alt="avatar" style="width:72px;height:72px;object-fit:cover;border-radius:8px;border:1px solid rgba(255,255,255,0.04)" onerror="this.src='assets/images/avatar-placeholder.png'">
            <div>
              <h5 class="mb-1">${u.full_name || u.username}</h5>
              <div class="small text-muted">@${u.username}</div>
              <p class="small mt-2 text-truncate" style="max-width:100%">${u.bio || ''}</p>
              <div class="mt-2">
                <a class="btn btn-sm btn-accent" href="/profile.html#id=${u.uid}">View profile</a>
              </div>
            </div>
          </div>
        </div>
      </div>
      `;
    });
    
    usersList.innerHTML = html;
  } catch (error) {
    loading.classList.add('d-none');
    usersList.innerHTML = `<div class="col-12"><div class="alert alert-danger">${error.message}</div></div>`;
  }
});
