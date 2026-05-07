import { auth, db, doc, getDoc, updateDoc, setDoc, onAuthStateChanged } from './firebase-config.js';

document.addEventListener('DOMContentLoaded', () => {
  const editForm = document.getElementById('edit-form');
  const loading = document.getElementById('loading');
  const errorMessage = document.getElementById('error-message');
  
  onAuthStateChanged(auth, async (user) => {
    if (!user) {
      window.location.href = '/login.html';
      return;
    }
    
    try {
      const userRef = doc(db, 'users', user.uid);
      const userSnap = await getDoc(userRef);
      
      loading.classList.add('d-none');
      
      let data = {};
      if (!userSnap.exists()) {
        // If profile doesn't exist (orphaned account), allow them to create it!
        data = {
          full_name: user.displayName || '',
          bio: '',
          category: 'python',
          google_classroom: '',
          profile_image: user.photoURL || ''
        };
      } else {
        data = userSnap.data();
      }
      document.getElementById('full_name').value = data.full_name || '';
      document.getElementById('bio').value = data.bio || '';
      document.getElementById('category').value = data.category || 'python';
      document.getElementById('google_classroom').value = data.google_classroom || '';
      // Cannot programmatically set a file input value for security reasons.
      
      editForm.classList.remove('d-none');
      
      editForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const full_name = document.getElementById('full_name').value;
        const bio = document.getElementById('bio').value;
        const category = document.getElementById('category').value;
        const google_classroom = document.getElementById('google_classroom').value;
        const profileImageInput = document.getElementById('profile_image');
        
        let profile_image = data.profile_image || '';
        if (profileImageInput.files && profileImageInput.files[0]) {
          const file = profileImageInput.files[0];
          profile_image = await new Promise((resolve) => {
            const reader = new FileReader();
            reader.onload = (event) => {
              const img = new Image();
              img.onload = () => {
                const canvas = document.createElement('canvas');
                const MAX_SIZE = 250;
                let width = img.width;
                let height = img.height;
                if (width > height && width > MAX_SIZE) {
                  height *= MAX_SIZE / width;
                  width = MAX_SIZE;
                } else if (height > MAX_SIZE) {
                  width *= MAX_SIZE / height;
                  height = MAX_SIZE;
                }
                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0, width, height);
                resolve(canvas.toDataURL('image/jpeg', 0.8));
              };
              img.src = event.target.result;
            };
            reader.readAsDataURL(file);
          });
        }
        
        try {
          // Use setDoc with merge:true instead of updateDoc, so it can create the document if it was orphaned
          await setDoc(userRef, {
            uid: user.uid,
            email: user.email,
            username: data.username || user.email.split('@')[0], // Ensure username exists
            full_name, bio, category, google_classroom, profile_image
          }, { merge: true });
          window.location.href = `/profile.html#id=${user.uid}`;
        } catch (err) {
          errorMessage.classList.remove('d-none');
          errorMessage.innerText = err.message;
        }
      });
      
    } catch (err) {
      loading.classList.add('d-none');
      errorMessage.classList.remove('d-none');
      errorMessage.innerText = err.message;
    }
  });
});
