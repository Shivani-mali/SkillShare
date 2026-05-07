import { auth, db, signInWithEmailAndPassword, signInWithPopup, googleProvider, doc, getDoc, setDoc } from './firebase-config.js';

document.addEventListener('DOMContentLoaded', () => {
  const loginForm = document.getElementById('login-form');
  const googleBtn = document.getElementById('google-signin-btn');
  const errorMessage = document.getElementById('error-message');

  if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const email = document.getElementById('email').value;
      const password = document.getElementById('password').value;
      
      errorMessage.classList.add('d-none');
      errorMessage.innerText = '';
      
      signInWithEmailAndPassword(auth, email, password)
        .then((userCredential) => {
          const user = userCredential.user;
          window.location.href = `/profile.html#id=${user.uid}`;
        })
        .catch((error) => {
          errorMessage.classList.remove('d-none');
          errorMessage.innerText = error.message;
        });
    });
  }

  if (googleBtn) {
    googleBtn.addEventListener('click', async () => {
      try {
        const result = await signInWithPopup(auth, googleProvider);
        const user = result.user;
        
        const userRef = doc(db, 'users', user.uid);
        const userSnap = await getDoc(userRef);
        
        if (!userSnap.exists()) {
          await setDoc(userRef, {
            uid: user.uid,
            email: user.email,
            username: user.email.split('@')[0],
            full_name: user.displayName || 'Google User',
            bio: '',
            category: 'python',
            google_classroom: '',
            profile_image: user.photoURL || '',
            created_at: new Date().toISOString()
          });
        }
        
        window.location.href = `/profile.html#id=${user.uid}`;
      } catch (error) {
        errorMessage.classList.remove('d-none');
        errorMessage.innerText = error.message;
      }
    });
  }
});
