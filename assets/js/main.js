// Inject the global loader HTML instantly
/*
const loaderHTML = `
<div id="global-loader">
  <div class="loader-content">
    ... (loader html)
  </div>
</div>
`;
document.body.insertAdjacentHTML('afterbegin', loaderHTML);

window.addEventListener('load', () => {
    const loader = document.getElementById('global-loader');
    if (loader) {
        setTimeout(() => {
            loader.classList.add('hidden');
            setTimeout(() => loader.remove(), 500);
        }, 500);
    }
});

setTimeout(() => {
    const loader = document.getElementById('global-loader');
    if (loader) {
        loader.classList.add('hidden');
        setTimeout(() => loader.remove(), 500);
    }
}, 2500);
*/

// Small UI niceties for Skill Share
document.addEventListener('DOMContentLoaded', function(){
    // Trim long bio text on load for elements with .text-truncate
    // No-op if Bootstrap handles it via CSS, but keep for future features.
    window.addEventListener('resize', function(){
        // placeholder for responsive behavior
    });
});
