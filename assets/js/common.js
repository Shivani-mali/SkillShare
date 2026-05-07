import { auth, onAuthStateChanged, signOut } from './firebase-config.js';

document.addEventListener('DOMContentLoaded', () => {
  const authLinksContainer = document.getElementById('auth-links');
  
  onAuthStateChanged(auth, (user) => {
    if (user) {
      if (authLinksContainer) {
        authLinksContainer.innerHTML = `
          <a class="btn btn-outline-light btn-sm me-2" href="/profile.html#id=${user.uid}">My Profile</a>
          <button id="logout-btn" class="btn btn-light btn-sm">Logout</button>
        `;
        document.getElementById('logout-btn').addEventListener('click', () => {
          signOut(auth).then(() => {
            window.location.href = '/index.html';
          });
        });
      }
      
      // Update welcome text if it exists
      const welcomeText = document.getElementById('welcome-text');
      if (welcomeText) {
        welcomeText.innerHTML = `<span class="d-block mb-2">Welcome back.</span>
            <a class="btn btn-accent btn-lg me-2" href="/profile.html#id=${user.uid}">My Profile</a>
            <button id="hero-logout-btn" class="btn btn-outline-light btn-lg">Logout</button>`;
            
        document.getElementById('hero-logout-btn').addEventListener('click', () => {
          signOut(auth).then(() => {
            window.location.href = '/index.html';
          });
        });
      }
    } else {
      if (authLinksContainer) {
        authLinksContainer.innerHTML = `
          <a class="btn btn-outline-light btn-sm me-2" href="/login.html">Login</a>
          <a class="btn btn-light btn-sm" href="/register.html">Register</a>
        `;
      }
      
      const welcomeText = document.getElementById('welcome-text');
      if (welcomeText) {
        welcomeText.innerHTML = `
            <a class="btn btn-accent btn-lg me-2" href="/register.html">Get Started</a>
            <a class="btn btn-outline-light btn-lg" href="/login.html">Sign in</a>
        `;
      }
    }
  });
});
