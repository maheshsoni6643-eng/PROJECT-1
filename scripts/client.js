/* =============================================
   CLIENT.JS — Client dashboard functionality
   ============================================= */

// ---- Sample Data ----
const CLIENT_CASES = [
  { id: 'C-0041', title: 'Property Dispute — High Court', lawyer: 'Adv. Khushi Sharma', status: 'active', hearing: 'Mar 22, 2025', filed: 'Jan 15, 2025', type: 'Property', notes: 'Boundary dispute with adjoining landowner. Documentation submitted.' },
  { id: 'C-0038', title: 'Cheque Bounce — Magistrate Court', lawyer: 'Adv. Rajan Mehta', status: 'pending', hearing: 'Apr 5, 2025', filed: 'Feb 3, 2025', type: 'Criminal', notes: 'Awaiting notice issuance.' },
  { id: 'C-0029', title: 'Employment Dispute — Labour Court', lawyer: 'Adv. Vikram Singh', status: 'urgent', hearing: 'Mar 18, 2025', filed: 'Dec 10, 2024', type: 'Labour', notes: 'Wrongful termination. Reinstatement sought.' },
  { id: 'C-0015', title: 'Divorce Settlement — Family Court', lawyer: 'Adv. Sunita Nair', status: 'closed', hearing: 'Closed', filed: 'Oct 1, 2024', type: 'Family', notes: 'Settled amicably. Case closed.' },
];

const CLIENT_DOCUMENTS = [
  { name: 'Property Deed.pdf', case: 'C-0041', type: 'PDF', size: '2.4 MB', uploaded: 'Mar 10, 2025', status: 'Approved' },
  { name: 'Survey Report.pdf', case: 'C-0041', type: 'PDF', size: '1.1 MB', uploaded: 'Mar 8, 2025',  status: 'Approved' },
  { name: 'Cheque Copy.jpg',   case: 'C-0038', type: 'Image', size: '0.3 MB', uploaded: 'Feb 5, 2025', status: 'Approved' },
  { name: 'Employment Letter.pdf', case: 'C-0029', type: 'PDF', size: '0.8 MB', uploaded: 'Dec 12, 2024', status: 'Pending Review' },
];

const CLIENT_MESSAGES = [
  { from: 'lawyer', name: 'Adv. Khushi Sharma', text: 'Good morning! I have reviewed the property documents. The boundary survey report looks strong.', time: '10:15 AM' },
  { from: 'client', name: 'You', text: 'Thank you! When is the next hearing scheduled?', time: '10:22 AM' },
  { from: 'lawyer', name: 'Adv. Khushi Sharma', text: 'The next hearing is March 22nd at 10:30 AM, Room 4B, High Court. Please be present.', time: '10:25 AM' },
  { from: 'client', name: 'You', text: 'Noted. Should I bring any additional documents?', time: '10:30 AM' },
  { from: 'lawyer', name: 'Adv. Khushi Sharma', text: 'Yes, please bring your original property registration certificate and two copies of the latest bank statement.', time: '10:35 AM' },
];

const CLIENT_CONVERSATIONS = [
  { name: 'Adv. Khushi Sharma', case: 'Property Dispute', unread: 2, time: '10:35 AM', status: 'online' },
  { name: 'Adv. Rajan Mehta',  case: 'Cheque Bounce',    unread: 1, time: '9:10 AM',  status: 'away'   },
  { name: 'Adv. Vikram Singh', case: 'Labour Dispute',   unread: 0, time: 'Yesterday', status: 'offline' },
];

const STATUS_MAP = {
  active: '<span class="badge badge-success">Active</span>',
  pending: '<span class="badge badge-gold">Pending</span>',
  urgent:  '<span class="badge badge-danger">Urgent</span>',
  closed:  '<span class="badge badge-muted">Closed</span>',
};

const ACTIVITY = [
  { icon: '📋', type: 'gold',    text: '<strong>Case updated</strong> — Property Dispute hearing scheduled',         time: '5 min ago'  },
  { icon: '📁', type: 'info',    text: '<strong>Document approved</strong> — Survey Report.pdf by admin',            time: '2 hrs ago'  },
  { icon: '💬', type: 'success', text: '<strong>New message</strong> from Adv. Khushi Sharma',                        time: '3 hrs ago'  },
  { icon: '✅', type: 'success', text: '<strong>Case request accepted</strong> by Adv. Khushi Sharma',                time: 'Yesterday'  },
  { icon: '📥', type: 'gold',    text: '<strong>New document</strong> uploaded to your case vault',                  time: '2 days ago' },
];

// ---- Init on DOM Ready ----
document.addEventListener('DOMContentLoaded', () => {
  renderCasesTable();
  renderActivityList();
  renderCasesCards();
  renderDocumentsList();
  renderConversations();
  renderMessages();
  renderDashLawyers();
});

// ---- Cases in overview table ----
function renderCasesTable() {
  const tbody = document.getElementById('casesTableBody');
  if (!tbody) return;
  tbody.innerHTML = CLIENT_CASES.slice(0, 3).map(c => `
    <tr>
      <td><strong style="color:var(--text-primary)">${c.title}</strong><br><small style="color:var(--text-muted)">${c.id}</small></td>
      <td style="color:var(--text-primary)">${c.lawyer}</td>
      <td>${STATUS_MAP[c.status] || ''}</td>
      <td>${c.hearing}</td>
      <td><button class="btn btn-outline btn-sm" onclick="showTab('cases')">View</button></td>
    </tr>
  `).join('');
}

// ---- Activity list ----
function renderActivityList() {
  const list = document.getElementById('activityList');
  if (!list) return;
  list.innerHTML = ACTIVITY.map(a => `
    <div class="activity-item">
      <div class="activity-icon ${a.type}">${a.icon}</div>
      <div><div class="activity-text">${a.text}</div><div class="activity-time">${a.time}</div></div>
    </div>
  `).join('');
}

// ---- Cases cards (full cases tab) ----
function renderCasesCards() {
  const container = document.getElementById('casesCards');
  if (!container) return;
  container.innerHTML = CLIENT_CASES.map(c => `
    <div class="dash-panel" style="margin-bottom:1rem">
      <div class="panel-header">
        <div>
          <span style="font-family:'Playfair Display',serif;font-weight:600">${c.title}</span>
          <span style="font-size:0.78rem;color:var(--text-muted);margin-left:0.75rem">${c.id}</span>
        </div>
        ${STATUS_MAP[c.status] || ''}
      </div>
      <div class="panel-body">
        <div class="dash-grid" style="grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:1rem;margin-bottom:1rem">
          <div><div style="font-size:0.75rem;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.06em">Lawyer</div><div style="font-weight:600;margin-top:0.2rem">${c.lawyer}</div></div>
          <div><div style="font-size:0.75rem;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.06em">Type</div><div style="font-weight:600;margin-top:0.2rem">${c.type}</div></div>
          <div><div style="font-size:0.75rem;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.06em">Filed</div><div style="font-weight:600;margin-top:0.2rem">${c.filed}</div></div>
          <div><div style="font-size:0.75rem;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.06em">Next Hearing</div><div style="font-weight:600;margin-top:0.2rem;color:var(--gold)">${c.hearing}</div></div>
        </div>
        <p style="font-size:0.87rem;color:var(--text-secondary)">${c.notes}</p>
        <div style="display:flex;gap:0.75rem;margin-top:1rem">
          <button class="btn btn-outline btn-sm" onclick="showToast('Opening case details…','info')">📋 View Details</button>
          <button class="btn btn-outline btn-sm" onclick="showTab('messages')">💬 Message Lawyer</button>
          <button class="btn btn-outline btn-sm" onclick="showTab('documents')">📁 Documents</button>
        </div>
      </div>
    </div>
  `).join('');
}

// ---- Documents ----
function renderDocumentsList() {
  const container = document.getElementById('documentsList');
  if (!container) return;
  if (CLIENT_DOCUMENTS.length === 0) {
    container.innerHTML = '<div class="empty-state"><div class="empty-icon">📁</div><div class="empty-title">No documents yet</div><div class="empty-sub">Upload your first document above</div></div>';
    return;
  }
  container.innerHTML = `
    <div class="dash-panel">
      <div class="panel-header"><span class="panel-title">Uploaded Documents (${CLIENT_DOCUMENTS.length})</span></div>
      <div class="panel-body" style="padding:0">
        <table class="dash-table">
          <thead><tr><th>File Name</th><th>Case</th><th>Type</th><th>Size</th><th>Uploaded</th><th>Status</th><th>Action</th></tr></thead>
          <tbody>${CLIENT_DOCUMENTS.map(d => `
            <tr>
              <td><strong>📄 ${d.name}</strong></td>
              <td style="color:var(--gold)">${d.case}</td>
              <td>${d.type}</td>
              <td>${d.size}</td>
              <td>${d.uploaded}</td>
              <td>${d.status === 'Approved' ? '<span class="badge badge-success">Approved</span>' : '<span class="badge badge-gold">Pending</span>'}</td>
              <td>
                <button class="btn btn-outline btn-sm" onclick="showToast('Downloading…','info')">⬇</button>
                <button class="btn btn-ghost btn-sm" onclick="showToast('Document deleted','error')">🗑</button>
              </td>
            </tr>
          `).join('')}</tbody>
        </table>
      </div>
    </div>
  `;
}

// ---- Handle file upload ----
function handleFileUpload(event) {
  const files = event.target.files;
  if (!files.length) return;
  Array.from(files).forEach(file => {
    showToast(`Uploading "${file.name}"…`, 'info');
    setTimeout(() => showToast(`"${file.name}" uploaded successfully!`, 'success'), 1200);
    CLIENT_DOCUMENTS.unshift({ name: file.name, case: 'C-0041', type: file.type.includes('pdf') ? 'PDF' : 'Image', size: (file.size / 1024 / 1024).toFixed(1) + ' MB', uploaded: 'Just now', status: 'Pending Review' });
    setTimeout(renderDocumentsList, 1400);
  });
}

// ---- Conversations ----
function renderConversations() {
  const list = document.getElementById('conversationList');
  if (!list) return;
  const statusColors = { online: 'var(--success)', away: 'var(--gold)', offline: 'var(--text-muted)' };
  list.innerHTML = CLIENT_CONVERSATIONS.map(c => `
    <div onclick="showToast('Opening chat with ${c.name}…','info')" style="padding:0.75rem 1rem;cursor:pointer;border-bottom:1px solid var(--border-subtle);transition:background var(--transition)" onmouseover="this.style.background='var(--bg-glass)'" onmouseout="this.style.background='transparent'">
      <div style="display:flex;justify-content:space-between;align-items:flex-start">
        <div style="font-weight:600;font-size:0.88rem">${c.name}${c.unread > 0 ? `<span class="nav-badge" style="margin-left:0.5rem">${c.unread}</span>` : ''}</div>
        <div style="font-size:0.72rem;color:var(--text-muted)">${c.time}</div>
      </div>
      <div style="font-size:0.78rem;color:var(--text-muted);margin-top:0.2rem">${c.case}</div>
      <div style="font-size:0.72rem;color:${statusColors[c.status]};margin-top:0.2rem">● ${c.status}</div>
    </div>
  `).join('');
}

// ---- Messages ----
function renderMessages() {
  const list = document.getElementById('messageList');
  if (!list) return;
  list.innerHTML = CLIENT_MESSAGES.map(m => `
    <div class="message-bubble ${m.from === 'client' ? 'sent' : 'received'}">
      <div class="msg-content">${m.text}</div>
      <div class="msg-meta">${m.time}</div>
    </div>
  `).join('');
  list.scrollTop = list.scrollHeight;
}

// ---- Send message ----
function sendMessage() {
  const input = document.getElementById('msgInput');
  if (!input || !input.value.trim()) return;
  const text = input.value.trim();
  CLIENT_MESSAGES.push({ from: 'client', name: 'You', text, time: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) });
  input.value = '';
  renderMessages();
  // Simulate reply
  setTimeout(() => {
    CLIENT_MESSAGES.push({ from: 'lawyer', name: 'Adv. Khushi Sharma', text: 'Thank you for your message. I will review and get back to you shortly.', time: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) });
    renderMessages();
  }, 2000);
}

// ---- Dashboard lawyers grid ----
function renderDashLawyers() {
  const grid = document.getElementById('dashLawyersGrid');
  if (!grid) return;
  grid.innerHTML = (window.LAWYERS || []).map(l => window.renderLawyerCard ? window.renderLawyerCard(l) : '').join('');
}

// ---- Submit new case ----
function submitCase(event) {
  event.preventDefault();
  const btn = event.target.querySelector('button[type="submit"]');
  btn.textContent = 'Submitting…';
  btn.disabled = true;
  setTimeout(() => {
    showToast('Case submitted successfully! A lawyer will be assigned within 24 hours.', 'success');
    btn.textContent = 'Submit Case Request';
    btn.disabled = false;
    setTimeout(() => showTab('cases'), 1200);
  }, 1500);
}

// ---- Drag & drop upload ----
const uploadArea = document.getElementById('uploadArea');
if (uploadArea) {
  uploadArea.addEventListener('dragover', (e) => { e.preventDefault(); uploadArea.classList.add('drag-over'); });
  uploadArea.addEventListener('dragleave', () => uploadArea.classList.remove('drag-over'));
  uploadArea.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadArea.classList.remove('drag-over');
    const fakeEvent = { target: { files: e.dataTransfer.files } };
    handleFileUpload(fakeEvent);
  });
}

window.handleFileUpload = handleFileUpload;
window.sendMessage = sendMessage;
window.submitCase = submitCase;