import { auth, db, createUserWithEmailAndPassword, signInWithPopup, googleProvider, doc, setDoc, getDoc } from './firebase-config.js';

document.addEventListener('DOMContentLoaded', () => {
  const registerForm = document.getElementById('register-form');
  const googleBtn = document.getElementById('google-signup-btn');
  const errorMessage = document.getElementById('error-message');

  if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const email = document.getElementById('email').value;
      const password = document.getElementById('password').value;
      const username = document.getElementById('username').value;
      const full_name = document.getElementById('full_name').value;
      const bio = document.getElementById('bio').value;
      const category = document.getElementById('category').value;
      const google_classroom = document.getElementById('google_classroom').value;
      const profileImageInput = document.getElementById('profile_image');

      errorMessage.classList.add('d-none');
      errorMessage.innerText = '';

      let profile_image = '';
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
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;

        try {
          await setDoc(doc(db, "users", user.uid), {
            uid: user.uid,
            email: email,
            username: username,
            full_name: full_name,
            bio: bio,
            category: category,
            google_classroom: google_classroom,
            profile_image: profile_image,
            created_at: new Date().toISOString()
          });

          window.location.href = `/profile.html#id=${user.uid}`;
        } catch (dbError) {
          await user.delete();
          throw new Error("Failed to save profile data. Please try again.");
        }
      } catch (error) {
        errorMessage.classList.remove('d-none');
        errorMessage.innerText = error.message;
      }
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
