/* =============================================
   MAIN.JS — Shared utilities for all pages
   ============================================= */

// ---- Toast Notifications ----
function showToast(message, type = 'info') {
  const container = document.getElementById('toastContainer');
  if (!container) return;
  const icons = { success: '✅', error: '❌', info: '⚡' };
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `<span>${icons[type] || '•'}</span><span class="toast-msg">${message}</span>`;
  container.appendChild(toast);
  setTimeout(() => { toast.style.opacity = '0'; toast.style.transform = 'translateX(20px)'; setTimeout(() => toast.remove(), 300); }, 3000);
}

// ---- Navbar scroll effect ----
const navbar = document.getElementById('navbar');
if (navbar) {
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 60);
  });
}

// ---- Hamburger menu ----
const hamburger = document.getElementById('hamburger');
if (hamburger) {
  hamburger.addEventListener('click', () => {
    document.body.classList.toggle('nav-mobile-open');
  });
}

// ---- Search ----
function performSearch() {
  const query = document.getElementById('searchInput')?.value;
  const spec = document.getElementById('searchSpec')?.value;
  if (!query && !spec) { showToast('Enter a search term or select a specialization', 'error'); return; }
  showToast(`Searching for "${query || spec}"…`, 'info');
}

// ---- Animate numbers (counter) ----
function animateCounter(el, target, suffix = '') {
  const start = Date.now();
  const duration = 1400;
  const tick = () => {
    const elapsed = Date.now() - start;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.round(eased * target).toLocaleString('en-IN') + suffix;
    if (progress < 1) requestAnimationFrame(tick);
  };
  tick();
}

// ---- Scroll reveal ----
function initScrollReveal() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  document.querySelectorAll('.lawyer-card, .testimonial-card, .step-item, .stat-card').forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(20px)';
    el.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
    observer.observe(el);
  });
}

// ---- Lawyer data ----
const LAWYERS = [
  { id: 1, name: 'Adv. Khushi Sharma',    spec: 'Corporate Law',   rating: 4.9, cases: 55,  city: 'Mumbai',    fee: 5000,  emoji: '👩‍⚖️', exp: 12 },
  { id: 2, name: 'Adv. Rajan Mehta',     spec: 'Criminal Law',    rating: 4.7, cases: 120, city: 'Delhi',     fee: 3500,  emoji: '⚖️',  exp: 18 },
  { id: 3, name: 'Adv. Sunita Nair',     spec: 'Family Law',      rating: 4.8, cases: 88,  city: 'Bangalore', fee: 4000,  emoji: '👩‍⚖️', exp: 10 },
  { id: 4, name: 'Adv. Arun Bose',       spec: 'Property Law',    rating: 4.6, cases: 73,  city: 'Kolkata',   fee: 3000,  emoji: '⚖️',  exp: 15 },
  { id: 5, name: 'Adv. Deepa Krishnan',  spec: 'Civil Law',       rating: 4.9, cases: 94,  city: 'Chennai',   fee: 4500,  emoji: '👩‍⚖️', exp: 14 },
  { id: 6, name: 'Adv. Vikram Singh',    spec: 'Labour Law',      rating: 4.5, cases: 61,  city: 'Lucknow',   fee: 2500,  emoji: '⚖️',  exp: 9  },
  { id: 7, name: 'Adv. Meena Joshi',     spec: 'IP Law',          rating: 4.8, cases: 42,  city: 'Pune',      fee: 5500,  emoji: '👩‍⚖️', exp: 11 },
  { id: 8, name: 'Adv. Kiran Reddy',     spec: 'Tax Law',         rating: 4.7, cases: 35,  city: 'Hyderabad', fee: 6000,  emoji: '⚖️',  exp: 16 },
];

function renderStars(rating) {
  const full = Math.floor(rating);
  return '★'.repeat(full) + (rating % 1 >= 0.5 ? '½' : '') + '☆'.repeat(5 - Math.ceil(rating));
}

function renderLawyerCard(lawyer) {
  return `
    <div class="lawyer-card" onclick="showToast('Opening ${lawyer.name} profile…','info')">
      <div class="lawyer-avatar">${lawyer.emoji}</div>
      <div class="lawyer-name">${lawyer.name}</div>
      <div class="lawyer-spec">${lawyer.spec}</div>
      <div class="lawyer-meta">
        <span class="stars">${'★'.repeat(Math.floor(lawyer.rating))}</span>
        <span>${lawyer.rating}</span>
        <span>•</span>
        <span>${lawyer.cases} cases</span>
      </div>
      <div class="lawyer-meta" style="margin-top:0.35rem">
        <span>📍 ${lawyer.city}</span>
        <span>•</span>
        <span>${lawyer.exp} yrs exp</span>
      </div>
      <div style="display:flex;justify-content:space-between;align-items:center;margin-top:1rem;padding-top:1rem;border-top:1px solid var(--border-subtle)">
        <span style="color:var(--gold);font-weight:700;font-family:'Playfair Display',serif">₹${lawyer.fee.toLocaleString('en-IN')}/hr</span>
        <button class="btn btn-primary btn-sm" onclick="event.stopPropagation();showToast('Contact request sent!','success')">Contact</button>
      </div>
    </div>
  `;
}

// ---- Render homepage lawyers ----
const lawyersGrid = document.getElementById('lawyersGrid');
if (lawyersGrid) {
  lawyersGrid.innerHTML = LAWYERS.slice(0, 8).map(renderLawyerCard).join('');
  setTimeout(initScrollReveal, 100);
}

// ---- Render homepage testimonials ----
const testimonialsData = [
  { text: 'LexBridge connected me with an exceptional family lawyer within 24 hours. The case tracking dashboard kept me informed every step of the way. Highly recommended.', name: 'Ramesh Gupta', role: 'Client · Delhi', emoji: '👨' },
  { text: 'As a lawyer, LexBridge transformed how I manage clients. The messaging system and document management are seamless. My practice grew 40% since joining.', name: 'Adv. Khushi Sharma', role: 'Corporate Lawyer · Mumbai', emoji: '👩' },
  { text: 'I was dealing with a complex property dispute. The platform made it easy to upload evidence and communicate clearly. Resolved in just 3 months.', name: 'Sunita Patel', role: 'Client · Ahmedabad', emoji: '👩' },
  { text: 'The admin panel makes managing our practice effortless. Document approvals, client tracking, and billing in one place is game-changing.', name: 'Adv. Kiran Reddy', role: 'Tax Lawyer · Hyderabad', emoji: '👨' },
  { text: 'Found the perfect criminal lawyer for my brother\'s case within minutes. The review system gave me confidence in the choice. Outstanding platform.', name: 'Arjun Kumar', role: 'Client · Chennai', emoji: '👨' },
  { text: 'The secure messaging feature is invaluable. Discussing sensitive case details knowing it\'s encrypted gives both me and my clients peace of mind.', name: 'Adv. Meena Joshi', role: 'IP Lawyer · Pune', emoji: '👩' },
];

const testimonialsGrid = document.getElementById('testimonialsGrid');
if (testimonialsGrid) {
  testimonialsGrid.innerHTML = testimonialsData.map((t, i) => `
    <div class="testimonial-card animate-fadeInUp delay-${(i % 3) + 1}">
      <div class="quote-icon">"</div>
      <p class="testimonial-text">${t.text}</p>
      <div class="testimonial-author">
        <div class="t-avatar">${t.emoji}</div>
        <div><div class="t-name">${t.name}</div><div class="t-role">${t.role}</div></div>
      </div>
    </div>
  `).join('');
}

// ---- Counter animations on homepage ----
const statLawyers = document.getElementById('statLawyers');
const statCases = document.getElementById('statCases');
if (statLawyers) {
  const obs = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting) {
      animateCounter(statLawyers, 2800, '+');
      animateCounter(statCases, 14000, '+');
      obs.disconnect();
    }
  });
  obs.observe(statLawyers);
}

// ---- Dashboard: Tab navigation ----
function showTab(tabId) {
  document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  const tab = document.getElementById('tab-' + tabId);
  if (tab) tab.classList.add('active');

  // Set page title
  const titles = {
    overview: 'Dashboard Overview', cases: 'My Cases', documents: 'Documents',
    messages: 'Messages', findlawyer: 'Find a Lawyer', newcase: 'New Case Request',
    billing: 'Billing', settings: 'Settings', requests: 'Case Requests',
    active: 'Active Cases', profile: 'My Profile', earnings: 'Earnings',
    ratings: 'Ratings & Reviews', analytics: 'Analytics', users: 'User Management',
    lawyers: 'Lawyer Management', disputes: 'Disputes', verifications: 'Verifications',
    reports: 'Reports'
  };
  const titleEl = document.getElementById('pageTitle');
  if (titleEl) titleEl.textContent = titles[tabId] || 'Dashboard';

  // Mark active nav item
  document.querySelectorAll('.nav-item').forEach(n => {
    if (n.getAttribute('onclick') && n.getAttribute('onclick').includes(`'${tabId}'`)) {
      n.classList.add('active');
    }
  });
}

// ---- Dashboard: Sidebar toggle ----
function toggleSidebar() {
  document.getElementById('sidebar')?.classList.toggle('open');
}

// ---- Dashboard: Notification dropdown ----
function toggleNotif() {
  const dd = document.getElementById('notifDropdown');
  if (dd) { dd.style.display = dd.style.display === 'none' ? 'block' : 'none'; }
}
document.addEventListener('click', (e) => {
  const dd = document.getElementById('notifDropdown');
  const btn = document.getElementById('notifBtn');
  if (dd && btn && !btn.contains(e.target) && !dd.contains(e.target)) {
    dd.style.display = 'none';
  }
});

// ---- Export render helpers ----
window.LAWYERS = LAWYERS;
window.renderLawyerCard = renderLawyerCard;
window.showToast = showToast;
window.showTab = showTab;
window.toggleSidebar = toggleSidebar;
window.toggleNotif = toggleNotif;
window.renderStars = renderStars;