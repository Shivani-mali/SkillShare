const fs = require('fs');
const path = require('path');

const files = [
    'index.html',
    'login.html',
    'register.html',
    'profile.html',
    'category.html',
    'search.html',
    'todos.html',
    'edit_profile.html'
];

const oldNavbarRegex = /<nav class="navbar navbar-expand-lg navbar-dark">[\s\S]*?<\/nav>/;

const newNavbar = `<nav class="navbar navbar-expand-lg navbar-dark">
  <div class="container">
    <a class="navbar-brand fw-bold me-4" href="/">Skill Share</a>
    <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#mainNavbar" aria-controls="mainNavbar" aria-expanded="false" aria-label="Toggle navigation">
      <span class="navbar-toggler-icon"></span>
    </button>
    <div class="collapse navbar-collapse" id="mainNavbar">
      <ul class="navbar-nav me-auto mb-2 mb-lg-0 fw-semibold">
        <li class="nav-item"><a class="nav-link" href="/youtube.html"><i class="bi bi-youtube text-danger me-1"></i>Skill Gain</a></li>
        <li class="nav-item"><a class="nav-link" href="/video-chat.html"><i class="bi bi-camera-video me-1"></i>Video Call</a></li>
        <li class="nav-item"><a class="nav-link" href="/todos.html"><i class="bi bi-check2-square me-1"></i>To-Do</a></li>
      </ul>
      <form class="d-flex ms-auto me-3 my-2 my-lg-0" method="get" action="/search.html">
        <div class="input-group">
          <input class="form-control" type="search" name="q" placeholder="Search profiles" aria-label="Search" required>
          <button class="btn btn-outline-light" type="submit">Search</button>
        </div>
      </form>
      <div class="d-flex align-items-center gap-2">
        <a class="btn btn-outline-info btn-sm fw-bold" href="https://landbot.online/v3/H-3179163-A23F9XK4G6Q7IGN1/index.html" target="_blank" rel="noopener noreferrer"><i class="bi bi-robot me-1"></i>AI Chatbot</a>
        <div id="auth-links" class="d-flex gap-2 align-items-center">
            <!-- Injected by common.js -->
        </div>
      </div>
    </div>
  </div>
</nav>`;

files.forEach(file => {
    const filePath = path.join(__dirname, file);
    if (fs.existsSync(filePath)) {
        let content = fs.readFileSync(filePath, 'utf8');
        content = content.replace(oldNavbarRegex, newNavbar);
        fs.writeFileSync(filePath, content, 'utf8');
        console.log(`Updated navbar in ${file}`);
    }
});
