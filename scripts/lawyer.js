// ── LexBridge · Lawyer Dashboard JS ──────────────────────────────────────────

const CASE_REQUESTS = [
  { id: 'REQ-001', client: 'Meera Pillai',    type: 'Family Law',      desc: 'Divorce proceeding & asset division',            date: '2026-03-14', urgency: 'high',   budget: '₹45,000' },
  { id: 'REQ-002', client: 'Suresh Nair',     type: 'Property Dispute', desc: 'Land boundary dispute with neighbour',           date: '2026-03-13', urgency: 'medium', budget: '₹30,000' },
  { id: 'REQ-003', client: 'Ananya Sharma',   type: 'Contract Law',    desc: 'Partnership agreement review & drafting',        date: '2026-03-12', urgency: 'low',    budget: '₹18,000' },
  { id: 'REQ-004', client: 'Vikram Joshi',    type: 'Criminal Defense', desc: 'Bail application & pre-trial representation',    date: '2026-03-11', urgency: 'high',   budget: '₹60,000' },
];

const ACTIVE_CASES = [
  { id: 'CASE-2024-0187', client: 'Rajesh Kumar',  type: 'Property Dispute', status: 'In Progress', nextHearing: '2026-03-22', stage: 'Discovery',    progress: 65 },
  { id: 'CASE-2024-0201', client: 'Priya Mehta',   type: 'Family Law',       status: 'Pending',     nextHearing: '2026-04-05', stage: 'Mediation',    progress: 40 },
  { id: 'CASE-2024-0215', client: 'Arun Singh',    type: 'Contract Law',     status: 'Active',      nextHearing: '2026-03-28', stage: 'Pre-Trial',    progress: 80 },
  { id: 'CASE-2025-0032', client: 'Kavya Reddy',   type: 'Corporate Law',    status: 'In Progress', nextHearing: '2026-04-10', stage: 'Filing',       progress: 25 },
];

const LAWYER_MESSAGES = [
  { id: 1, from: 'Rajesh Kumar',  avatar: 'RK', preview: 'Can we reschedule the next hearing date?',       time: '10:22 AM', unread: 2 },
  { id: 2, from: 'Priya Mehta',   avatar: 'PM', preview: 'I have uploaded the new documents you asked for', time: 'Yesterday', unread: 0 },
  { id: 3, from: 'Arun Singh',    avatar: 'AS', preview: 'What is the latest update on my case?',           time: 'Yesterday', unread: 1 },
  { id: 4, from: 'LexBridge',     avatar: 'LB', preview: 'New case request from Vikram Joshi awaits review', time: 'Mon',       unread: 0 },
];

const LAWYER_CONVERSATION = [
  { from: 'client', name: 'Rajesh Kumar', text: 'Hello, I wanted to discuss the upcoming hearing.',           time: '10:15 AM' },
  { from: 'me',                           text: 'Of course, Rajesh. The hearing is scheduled for March 22nd.', time: '10:18 AM' },
  { from: 'client', name: 'Rajesh Kumar', text: 'Can we reschedule? I have a work conflict on that day.',      time: '10:22 AM' },
];

const DOCUMENTS_DATA = [
  { name: 'Property_Title_Rajesh.pdf',  case: 'CASE-2024-0187', uploaded: '2026-03-10', size: '1.2 MB', status: 'Verified'  },
  { name: 'Marriage_Cert_Priya.pdf',    case: 'CASE-2024-0201', uploaded: '2026-03-08', size: '0.8 MB', status: 'Pending'   },
  { name: 'Contract_Draft_Arun.docx',   case: 'CASE-2024-0215', uploaded: '2026-03-06', size: '0.4 MB', status: 'Verified'  },
  { name: 'MOA_Kavya_Corp.pdf',         case: 'CASE-2025-0032', uploaded: '2026-03-04', size: '2.1 MB', status: 'Under Review'},
];

const EARNINGS_DATA = [
  { period: 'March 2026',    cases: 4, consultations: 6, total: '₹82,000',  status: 'Current'  },
  { period: 'February 2026', cases: 5, consultations: 8, total: '₹96,500',  status: 'Paid'     },
  { period: 'January 2026',  cases: 3, consultations: 5, total: '₹61,000',  status: 'Paid'     },
  { period: 'December 2025', cases: 6, consultations: 9, total: '₹1,14,000',status: 'Paid'     },
];

const RATINGS_DATA = [
  { client: 'Rajesh Kumar', rating: 5, review: 'Extremely professional and thorough. Won my property case convincingly.', date: 'Feb 2026' },
  { client: 'Sonal Desai',  rating: 4, review: 'Very knowledgeable. Communication could be slightly faster but overall great.', date: 'Jan 2026' },
  { client: 'Manoj Tiwari', rating: 5, review: 'Handled a very complex contract dispute brilliantly. Highly recommended.', date: 'Dec 2025' },
  { client: 'Lata Bose',    rating: 4, review: 'Competent lawyer, explained every step clearly throughout the case.', date: 'Nov 2025' },
];

// ── Render Helpers ────────────────────────────────────────────────────────────

function urgencyBadge(u) {
  const map = { high: 'badge-danger', medium: 'badge-warning', low: 'badge-success' };
  return `<span class="badge ${map[u] || 'badge-info'}">${u}</span>`;
}

function statusBadge(s) {
  const map = { 'In Progress': 'badge-warning', 'Active': 'badge-success', 'Pending': 'badge-info', 'Closed': 'badge-danger' };
  return `<span class="badge ${map[s] || 'badge-info'}">${s}</span>`;
}

function docStatusBadge(s) {
  const map = { 'Verified': 'badge-success', 'Pending': 'badge-warning', 'Under Review': 'badge-info' };
  return `<span class="badge ${map[s] || 'badge-info'}">${s}</span>`;
}

function renderRequests() {
  const tbody = document.getElementById('requestsTableBody');
  if (!tbody) return;
  tbody.innerHTML = CASE_REQUESTS.map(r => `
    <tr>
      <td>${r.id}</td>
      <td><strong>${r.client}</strong></td>
      <td>${r.type}</td>
      <td style="max-width:220px;white-space:normal;font-size:.85rem;color:var(--text-muted)">${r.desc}</td>
      <td>${r.date}</td>
      <td>${urgencyBadge(r.urgency)}</td>
      <td>${r.budget}</td>
      <td>
        <button class="btn btn-sm btn-primary" onclick="acceptRequest('${r.id}')">Accept</button>
        <button class="btn btn-sm btn-ghost" onclick="declineRequest('${r.id}')">Decline</button>
      </td>
    </tr>`).join('');
}

function renderActiveCases() {
  const tbody = document.getElementById('lawyerCasesTableBody');
  if (!tbody) return;
  tbody.innerHTML = ACTIVE_CASES.map(c => `
    <tr>
      <td><code style="font-size:.8rem">${c.id}</code></td>
      <td><strong>${c.client}</strong></td>
      <td>${c.type}</td>
      <td>${statusBadge(c.status)}</td>
      <td>${c.nextHearing}</td>
      <td>${c.stage}</td>
      <td>
        <div style="display:flex;align-items:center;gap:.5rem">
          <div class="progress-bar-wrap" style="flex:1;height:6px;background:rgba(255,255,255,.08);border-radius:4px">
            <div style="width:${c.progress}%;height:100%;background:var(--gold);border-radius:4px"></div>
          </div>
          <span style="font-size:.8rem;color:var(--text-muted)">${c.progress}%</span>
        </div>
      </td>
      <td>
        <button class="btn btn-sm btn-ghost" onclick="window.showToast && showToast('Opening case ${c.id}...','info')">View</button>
        <button class="btn btn-sm btn-ghost" onclick="window.showToast && showToast('Update logged','success')">Update</button>
      </td>
    </tr>`).join('');
}

function renderMessages() {
  const list = document.getElementById('lawyerConvList');
  if (!list) return;
  list.innerHTML = LAWYER_MESSAGES.map((m, i) => `
    <div class="conv-item ${i === 0 ? 'active' : ''}" onclick="selectConv(${i})">
      <div class="conv-avatar">${m.avatar}</div>
      <div class="conv-info">
        <div class="conv-name">${m.from}</div>
        <div class="conv-preview">${m.preview}</div>
      </div>
      <div class="conv-meta">
        <div class="conv-time">${m.time}</div>
        ${m.unread ? `<div class="conv-unread">${m.unread}</div>` : ''}
      </div>
    </div>`).join('');
  renderConvMessages();
}

function renderConvMessages() {
  const chat = document.getElementById('lawyerMsgBody');
  if (!chat) return;
  chat.innerHTML = LAWYER_CONVERSATION.map(m => `
    <div class="message ${m.from === 'me' ? 'message-out' : 'message-in'}">
      ${m.from !== 'me' ? `<div class="msg-avatar">${m.name.split(' ').map(n=>n[0]).join('')}</div>` : ''}
      <div class="msg-bubble">
        <div class="msg-text">${m.text}</div>
        <div class="msg-time">${m.time}</div>
      </div>
    </div>`).join('');
  chat.scrollTop = chat.scrollHeight;
}

function renderDocuments() {
  const tbody = document.getElementById('lawyerDocsTableBody');
  if (!tbody) return;
  tbody.innerHTML = DOCUMENTS_DATA.map(d => `
    <tr>
      <td>📄 ${d.name}</td>
      <td><code style="font-size:.8rem">${d.case}</code></td>
      <td>${d.uploaded}</td>
      <td>${d.size}</td>
      <td>${docStatusBadge(d.status)}</td>
      <td>
        <button class="btn btn-sm btn-ghost" onclick="showToast('Downloading...','info')">Download</button>
      </td>
    </tr>`).join('');
}

function renderEarnings() {
  const tbody = document.getElementById('earningsTableBody');
  if (!tbody) return;
  tbody.innerHTML = EARNINGS_DATA.map(e => `
    <tr>
      <td><strong>${e.period}</strong></td>
      <td>${e.cases}</td>
      <td>${e.consultations}</td>
      <td style="color:var(--gold);font-weight:600">${e.total}</td>
      <td>${statusBadge(e.status === 'Paid' ? 'Active' : 'In Progress').replace(e.status === 'Paid' ? 'Active' : 'In Progress', e.status)}</td>
      <td>
        ${e.status === 'Paid' ? `<button class="btn btn-sm btn-ghost" onclick="showToast('Invoice downloaded','success')">Invoice</button>` : '<span style="color:var(--text-muted);font-size:.85rem">Pending</span>'}
      </td>
    </tr>`).join('');
}

function renderRatings() {
  const container = document.getElementById('ratingsContainer');
  if (!container) return;
  const stars = n => '★'.repeat(n) + '☆'.repeat(5 - n);
  container.innerHTML = RATINGS_DATA.map(r => `
    <div class="rating-card">
      <div class="rating-header">
        <div class="rating-avatar">${r.client.split(' ').map(n=>n[0]).join('')}</div>
        <div>
          <div style="font-weight:600">${r.client}</div>
          <div style="color:var(--text-muted);font-size:.8rem">${r.date}</div>
        </div>
        <div style="margin-left:auto;color:#f5a623;font-size:1.1rem">${stars(r.rating)}</div>
      </div>
      <p style="margin:.75rem 0 0;color:var(--text-muted);font-size:.9rem;line-height:1.5">"${r.review}"</p>
    </div>`).join('');
}

// ── Actions ───────────────────────────────────────────────────────────────────

function acceptRequest(id) {
  const idx = CASE_REQUESTS.findIndex(r => r.id === id);
  if (idx !== -1) {
    const req = CASE_REQUESTS.splice(idx, 1)[0];
    ACTIVE_CASES.unshift({ id: 'CASE-2026-0'+Math.floor(Math.random()*900+100), client: req.client, type: req.type, status: 'Active', nextHearing: 'TBD', stage: 'Filing', progress: 5 });
    renderRequests();
    renderActiveCases();
    if (window.showToast) showToast(`Case from ${req.client} accepted!`, 'success');
  }
}

function declineRequest(id) {
  const idx = CASE_REQUESTS.findIndex(r => r.id === id);
  if (idx !== -1) {
    const req = CASE_REQUESTS.splice(idx, 1)[0];
    renderRequests();
    if (window.showToast) showToast(`Request from ${req.client} declined.`, 'info');
  }
}

function selectConv(i) {
  document.querySelectorAll('.conv-item').forEach((el, j) => el.classList.toggle('active', j === i));
}

function lawyerSendMessage() {
  const input = document.getElementById('lawyerMsgInput');
  if (!input || !input.value.trim()) return;
  const text = input.value.trim();
  LAWYER_CONVERSATION.push({ from: 'me', text, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) });
  input.value = '';
  renderConvMessages();
  setTimeout(() => {
    LAWYER_CONVERSATION.push({ from: 'client', name: 'Rajesh Kumar', text: 'Understood. I will coordinate accordingly.', time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) });
    renderConvMessages();
  }, 1200);
}

function saveProfile() {
  if (window.showToast) showToast('Profile updated successfully!', 'success');
}

// ── Init ──────────────────────────────────────────────────────────────────────

document.addEventListener('DOMContentLoaded', () => {
  renderRequests();
  renderActiveCases();
  renderMessages();
  renderDocuments();
  renderEarnings();
  renderRatings();

  // Overview stats counters
  const overviewStats = [
    { id: 'stat-active-cases',   target: ACTIVE_CASES.length },
    { id: 'stat-pending-req',    target: CASE_REQUESTS.length },
    { id: 'stat-monthly-earn',   target: 82, suffix: 'K' },
    { id: 'stat-avg-rating',     target: 4.7, decimals: 1 },
  ];
  overviewStats.forEach(s => {
    const el = document.getElementById(s.id);
    if (!el) return;
    let start = 0, end = s.target, dec = s.decimals || 0, duration = 1000, step = 16;
    const inc = (end - start) / (duration / step);
    const timer = setInterval(() => {
      start = Math.min(start + inc, end);
      el.textContent = (s.decimals ? start.toFixed(dec) : Math.floor(start)) + (s.suffix || '');
      if (start >= end) clearInterval(timer);
    }, step);
  });

  // Profile save button
  const saveBtn = document.getElementById('saveProfileBtn');
  if (saveBtn) saveBtn.addEventListener('click', saveProfile);

  // Message send
  const sendBtn = document.getElementById('lawyerSendBtn');
  if (sendBtn) sendBtn.addEventListener('click', lawyerSendMessage);
  const msgInput = document.getElementById('lawyerMsgInput');
  if (msgInput) msgInput.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); lawyerSendMessage(); } });

  // Availability toggle
  const availToggle = document.getElementById('availabilityToggle');
  if (availToggle) availToggle.addEventListener('change', () => {
    const status = availToggle.checked ? 'Available' : 'Busy';
    if (window.showToast) showToast(`Status set to ${status}`, 'info');
  });
});