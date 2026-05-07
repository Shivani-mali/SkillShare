import { auth, db, doc, getDoc, collection, query, where, getDocs, addDoc, onAuthStateChanged } from './firebase-config.js';

async function initProfile() {
  const params = new URLSearchParams(window.location.search);
  let profileId = params.get('id');

  if (!profileId && window.location.hash.startsWith('#id=')) {
    profileId = window.location.hash.substring(4);
  }
  
  if (!profileId) {
    onAuthStateChanged(auth, (user) => {
      if (user) {
        window.location.href = `/profile.html#id=${user.uid}`;
      } else {
        window.location.href = '/login.html';
      }
    });
    return;
  }

  try {
    const debugTimeout = setTimeout(() => {
        document.body.innerHTML += `<div style="position:fixed;top:10%;left:10%;right:10%;padding:20px;background:red;color:white;z-index:9999;">
            DEBUG: getDoc is hanging! Check Firebase Database connection. profileId: ${profileId}
        </div>`;
    }, 5000);

    const userDocRef = doc(db, 'users', profileId);
    const userDoc = await getDoc(userDocRef);
    clearTimeout(debugTimeout);
    
    if (!userDoc.exists()) {
      document.getElementById('loading').classList.add('d-none');
      onAuthStateChanged(auth, (user) => {
        if (user && user.uid === profileId) {
          window.location.href = '/edit_profile.html';
        } else {
          const err = document.getElementById('error-message');
          err.classList.remove('d-none');
          err.innerText = "User not found.";
        }
      });
      return;
    }
    
    const userData = userDoc.data();
    
    document.getElementById('full-name').innerText = userData.full_name;
    document.getElementById('username').innerText = `@${userData.username}`;
    document.getElementById('bio').innerText = userData.bio || '';
    document.getElementById('category').innerText = userData.category || '';
    
    document.title = `${userData.full_name} (@${userData.username}) - Skill Share`;

    const imgContainer = document.getElementById('profile-image-container');
    if (userData.profile_image) {
      imgContainer.innerHTML = `<img src="${userData.profile_image}" alt="Profile" class="profile-avatar">`;
    } else {
      imgContainer.innerHTML = `<div class="profile-avatar d-flex align-items-center justify-content-center bg-secondary text-white">No image</div>`;
    }
    
    const actionLinks = document.getElementById('action-links');
    let actionHtml = '';
    if (userData.google_classroom) {
      actionHtml += `<a class="btn btn-outline-light btn-sm" href="${userData.google_classroom}" target="_blank">Open Google Classroom</a> `;
    }
    actionHtml += `<a class="btn btn-accent btn-sm" href="/todos.html?user_id=${profileId}">View todos</a>`;
    actionLinks.innerHTML = actionHtml;
    
    document.getElementById('view-todos-btn').href = `/todos.html?user_id=${profileId}`;
    
    // Load ratings
    const ratingsRef = collection(db, 'ratings');
    const q = query(ratingsRef, where('user_id', '==', profileId));
    const querySnapshot = await getDocs(q);
    
    let sum = 0;
    let count = 0;
    querySnapshot.forEach((doc) => {
      sum += doc.data().rating;
      count++;
    });
    
    const statsElem = document.getElementById('rating-stats');
    if (count > 0) {
      statsElem.innerText = `${(sum/count).toFixed(1)} / 5 (${count} reviews)`;
    } else {
      statsElem.innerText = 'No ratings yet';
    }
    
    document.getElementById('loading').classList.add('d-none');
    document.getElementById('profile-content').classList.remove('d-none');
    
    onAuthStateChanged(auth, (user) => {
      if (user) {
        if (user.uid !== profileId) {
          document.getElementById('rate-section').classList.remove('d-none');
          
          document.getElementById('rate-form').addEventListener('submit', async (e) => {
            e.preventDefault();
            const checkedRadio = document.querySelector('input[name="rating"]:checked');
            if (!checkedRadio) return;
            const ratingVal = parseInt(checkedRadio.value);
            const msg = document.getElementById('rate-message');
            msg.innerText = 'Submitting...';
            
            try {
              await addDoc(collection(db, 'ratings'), {
                user_id: profileId,
                rater_id: user.uid,
                rating: ratingVal,
                created_at: new Date().toISOString()
              });
              msg.className = 'mt-2 small text-success';
              msg.innerText = 'Rating submitted!';
            } catch(err) {
              msg.className = 'mt-2 small text-danger';
              msg.innerText = err.message;
            }
          });
        } else {
          const actionLinks = document.getElementById('action-links');
          if (!actionLinks.innerHTML.includes('Edit Profile')) {
            actionLinks.innerHTML += `<a class="btn btn-secondary btn-sm" href="/edit_profile.html">Edit Profile</a>`;
          }
        }
      }
    });

  } catch (error) {
    document.getElementById('loading').classList.add('d-none');
    const err = document.getElementById('error-message');
    err.classList.remove('d-none');
    err.innerText = error.message;
  }
}

initProfile();
