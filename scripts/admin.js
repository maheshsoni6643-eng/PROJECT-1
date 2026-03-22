// ── LexBridge · Admin Panel JS ───────────────────────────────────────────────

const ADMIN_USERS = [
  { id: 'USR-001', name: 'Rajesh Kumar',  email: 'rajesh@email.com',  phone: '+91-98765-43210', joined: '2026-01-15', cases: 3, status: 'Active'   },
  { id: 'USR-002', name: 'Khushi Mehta',   email: 'khushi@email.com',   phone: '+91-97654-32109', joined: '2026-01-28', cases: 1, status: 'Active'   },
  { id: 'USR-003', name: 'Arun Singh',    email: 'arun@email.com',    phone: '+91-96543-21098', joined: '2026-02-03', cases: 2, status: 'Suspended' },
  { id: 'USR-004', name: 'Kavya Reddy',   email: 'kavya@email.com',   phone: '+91-95432-10987', joined: '2026-02-17', cases: 1, status: 'Active'   },
  { id: 'USR-005', name: 'Meera Pillai',  email: 'meera@email.com',   phone: '+91-94321-09876', joined: '2026-03-01', cases: 0, status: 'Pending'  },
];

const ADMIN_LAWYERS = [
  { id: 'LAW-001', name: 'Adv. Arjun Sharma',   email: 'arjun@lexbridge.in',  spec: 'Property Law',    bar: 'DL/2018/04521', exp: '8 yrs', rating: 4.9, cases: 42, status: 'Verified'  },
  { id: 'LAW-002', name: 'Adv. Sunita Rao',     email: 'sunita@lexbridge.in', spec: 'Family Law',       bar: 'MH/2015/09834', exp: '11 yrs', rating: 4.8, cases: 67, status: 'Verified'  },
  { id: 'LAW-003', name: 'Adv. Kiran Bose',     email: 'kiran@lexbridge.in',  spec: 'Criminal Defense', bar: 'WB/2020/01234', exp: '6 yrs', rating: 4.7, cases: 28, status: 'Pending'   },
  { id: 'LAW-004', name: 'Adv. Rohit Verma',    email: 'rohit@lexbridge.in',  spec: 'Contract Law',     bar: 'UP/2019/07892', exp: '7 yrs', rating: 4.6, cases: 35, status: 'Verified'  },
  { id: 'LAW-005', name: 'Adv. Deepa Nair',     email: 'deepa@lexbridge.in',  spec: 'Corporate Law',    bar: 'KL/2016/05678', exp: '10 yrs', rating: 4.9, cases: 54, status: 'Suspended' },
];

const ADMIN_CASES = [
  { id: 'CASE-2024-0187', client: 'Rajesh Kumar',  lawyer: 'Adv. Arjun Sharma', type: 'Property Dispute', opened: '2024-11-10', status: 'Active',   hearing: '2026-03-22' },
  { id: 'CASE-2024-0201', client: 'Priya Mehta',   lawyer: 'Adv. Sunita Rao',   type: 'Family Law',       opened: '2024-12-05', status: 'Active',   hearing: '2026-04-05' },
  { id: 'CASE-2024-0215', client: 'Arun Singh',    lawyer: 'Adv. Rohit Verma',  type: 'Contract Law',     opened: '2025-01-18', status: 'Active',   hearing: '2026-03-28' },
  { id: 'CASE-2025-0032', client: 'Kavya Reddy',   lawyer: 'Adv. Deepa Nair',   type: 'Corporate Law',    opened: '2025-03-22', status: 'Pending',  hearing: '2026-04-10' },
  { id: 'CASE-2025-0094', client: 'Vivek Tiwari',  lawyer: 'Adv. Kiran Bose',   type: 'Criminal Defense', opened: '2025-06-14', status: 'Closed',   hearing: '—'          },
];

const ADMIN_DOCS = [
  { id: 'DOC-1021', name: 'Property_Title_Rajesh.pdf',  case: 'CASE-2024-0187', uploaded: '2026-03-10', size: '1.2 MB', status: 'Verified'    },
  { id: 'DOC-1022', name: 'Marriage_Cert_Priya.pdf',    case: 'CASE-2024-0201', uploaded: '2026-03-08', size: '0.8 MB', status: 'Pending'      },
  { id: 'DOC-1023', name: 'Contract_Draft_Arun.docx',   case: 'CASE-2024-0215', uploaded: '2026-03-06', size: '0.4 MB', status: 'Verified'     },
  { id: 'DOC-1024', name: 'MOA_Kavya_Corp.pdf',         case: 'CASE-2025-0032', uploaded: '2026-03-04', size: '2.1 MB', status: 'Under Review' },
  { id: 'DOC-1025', name: 'Bail_Application_Vivek.pdf', case: 'CASE-2025-0094', uploaded: '2026-02-28', size: '0.6 MB', status: 'Verified'     },
];

const DISPUTES = [
  { id: 'DIS-001', from: 'Rajesh Kumar',  against: 'Adv. Arjun Sharma',  subject: 'Delayed case update communication',   date: '2026-03-12', severity: 'Medium', status: 'Open'        },
  { id: 'DIS-002', from: 'Priya Mehta',   against: 'Adv. Sunita Rao',    subject: 'Billing discrepancy for consultation', date: '2026-03-09', severity: 'High',   status: 'Investigating'},
  { id: 'DIS-003', from: 'Arun Singh',    against: 'Adv. Rohit Verma',   subject: 'Documents shared without consent',     date: '2026-03-07', severity: 'High',   status: 'Resolved'    },
];

const VERIFICATIONS = [
  { id: 'VER-001', name: 'Adv. Kiran Bose',   bar: 'WB/2020/01234', submitted: '2026-03-13', docs: ['Bar Certificate', 'ID Proof', 'Degree'] },
  { id: 'VER-002', name: 'Adv. Priti Ghosh',  bar: 'OD/2021/07812', submitted: '2026-03-14', docs: ['Bar Certificate', 'ID Proof'] },
];

// ── Chart Data ────────────────────────────────────────────────────────────────

const MONTHLY_DATA = {
  labels:   ['Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar'],
  cases:    [18, 24, 31, 27, 35, 42],
  revenue:  [2.1, 2.8, 3.4, 3.1, 4.0, 4.8],
  users:    [45, 62, 78, 91, 108, 134],
};

// ── Badge Helpers ─────────────────────────────────────────────────────────────

function statusBadge(s) {
  const map = { Active: 'badge-success', Verified: 'badge-success', Open: 'badge-warning', Investigating: 'badge-warning', Pending: 'badge-info', Resolved: 'badge-success', Suspended: 'badge-danger', Closed: 'badge-danger' };
  return `<span class="badge ${map[s] || 'badge-info'}">${s}</span>`;
}

function severityBadge(s) {
  const map = { High: 'badge-danger', Medium: 'badge-warning', Low: 'badge-success' };
  return `<span class="badge ${map[s] || 'badge-info'}">${s}</span>`;
}

// ── Render Functions ──────────────────────────────────────────────────────────

function renderUsersTable(data = ADMIN_USERS) {
  const tbody = document.getElementById('usersTableBody');
  if (!tbody) return;
  tbody.innerHTML = data.map(u => `
    <tr>
      <td><code style="font-size:.8rem">${u.id}</code></td>
      <td><strong>${u.name}</strong></td>
      <td>${u.email}</td>
      <td>${u.phone}</td>
      <td>${u.joined}</td>
      <td>${u.cases}</td>
      <td>${statusBadge(u.status)}</td>
      <td>
        <button class="btn btn-sm btn-ghost" onclick="showToast('Viewing ${u.name}','info')">View</button>
        <button class="btn btn-sm btn-ghost" onclick="toggleUserStatus('${u.id}')">${u.status === 'Suspended' ? 'Reinstate' : 'Suspend'}</button>
      </td>
    </tr>`).join('');
}

function renderLawyersTable(data = ADMIN_LAWYERS) {
  const tbody = document.getElementById('lawyersTableBody');
  if (!tbody) return;
  tbody.innerHTML = data.map(l => `
    <tr>
      <td><code style="font-size:.8rem">${l.id}</code></td>
      <td><strong>${l.name}</strong></td>
      <td>${l.email}</td>
      <td>${l.spec}</td>
      <td>${l.bar}</td>
      <td>${l.exp}</td>
      <td>⭐ ${l.rating}</td>
      <td>${l.cases}</td>
      <td>${statusBadge(l.status)}</td>
      <td>
        <button class="btn btn-sm btn-ghost" onclick="showToast('Viewing ${l.name}','info')">View</button>
        <button class="btn btn-sm btn-ghost" onclick="toggleLawyerStatus('${l.id}')">${l.status === 'Suspended' ? 'Reinstate' : 'Suspend'}</button>
      </td>
    </tr>`).join('');
}

function renderCasesTable(data = ADMIN_CASES) {
  const tbody = document.getElementById('adminCasesTableBody');
  if (!tbody) return;
  tbody.innerHTML = data.map(c => `
    <tr>
      <td><code style="font-size:.8rem">${c.id}</code></td>
      <td>${c.client}</td>
      <td>${c.lawyer}</td>
      <td>${c.type}</td>
      <td>${c.opened}</td>
      <td>${statusBadge(c.status)}</td>
      <td>${c.hearing}</td>
      <td>
        <button class="btn btn-sm btn-ghost" onclick="showToast('Opening ${c.id}','info')">View</button>
      </td>
    </tr>`).join('');
}

function renderDocsTable(data = ADMIN_DOCS) {
  const tbody = document.getElementById('adminDocsTableBody');
  if (!tbody) return;
  const sMap = { Verified: 'badge-success', Pending: 'badge-warning', 'Under Review': 'badge-info' };
  tbody.innerHTML = data.map(d => `
    <tr>
      <td><code style="font-size:.8rem">${d.id}</code></td>
      <td>📄 ${d.name}</td>
      <td><code style="font-size:.8rem">${d.case}</code></td>
      <td>${d.uploaded}</td>
      <td>${d.size}</td>
      <td><span class="badge ${sMap[d.status] || 'badge-info'}">${d.status}</span></td>
      <td>
        <button class="btn btn-sm btn-ghost" onclick="showToast('Downloading...','info')">Download</button>
        ${d.status === 'Pending' || d.status === 'Under Review' ? `<button class="btn btn-sm btn-primary" onclick="verifyDoc('${d.id}')">Verify</button>` : ''}
      </td>
    </tr>`).join('');
}

function renderDisputes() {
  const container = document.getElementById('disputesContainer');
  if (!container) return;
  container.innerHTML = DISPUTES.map(d => `
    <div class="dispute-card">
      <div class="dispute-header">
        <div>
          <strong>${d.id}</strong>
          <span style="margin-left:.75rem;color:var(--text-muted);font-size:.85rem">${d.date}</span>
        </div>
        <div style="display:flex;gap:.5rem">
          ${severityBadge(d.severity)}
          ${statusBadge(d.status)}
        </div>
      </div>
      <div class="dispute-body">
        <div><span style="color:var(--text-muted)">Filed by:</span> <strong>${d.from}</strong></div>
        <div><span style="color:var(--text-muted)">Against:</span> <strong>${d.against}</strong></div>
        <div style="margin-top:.5rem;color:var(--text-muted)">${d.subject}</div>
      </div>
      <div class="dispute-actions">
        ${d.status !== 'Resolved' ? `
          <button class="btn btn-sm btn-primary" onclick="resolveDispute('${d.id}')">Mark Resolved</button>
          <button class="btn btn-sm btn-ghost" onclick="showToast('Escalating...','info')">Escalate</button>
        ` : `<span style="color:var(--gold);font-size:.85rem">✓ Resolved</span>`}
      </div>
    </div>`).join('');
}

function renderVerifications() {
  const container = document.getElementById('verificationsContainer');
  if (!container) return;
  container.innerHTML = VERIFICATIONS.map(v => `
    <div class="verification-card">
      <div style="display:flex;justify-content:space-between;align-items:flex-start">
        <div>
          <strong>${v.name}</strong>
          <div style="color:var(--text-muted);font-size:.85rem;margin-top:.2rem">Bar No: ${v.bar}</div>
          <div style="color:var(--text-muted);font-size:.8rem">Submitted: ${v.submitted}</div>
        </div>
        <span class="badge badge-warning">Pending</span>
      </div>
      <div style="margin-top:.75rem">
        <div style="font-size:.85rem;color:var(--text-muted);margin-bottom:.5rem">Submitted Documents:</div>
        <div style="display:flex;gap:.5rem;flex-wrap:wrap">
          ${v.docs.map(doc => `<span style="background:rgba(201,168,76,.12);color:var(--gold);padding:.25rem .6rem;border-radius:20px;font-size:.8rem">📄 ${doc}</span>`).join('')}
        </div>
      </div>
      <div style="margin-top:1rem;display:flex;gap:.75rem">
        <button class="btn btn-sm btn-primary" onclick="approveVerification('${v.id}','${v.name}')">Approve</button>
        <button class="btn btn-sm btn-ghost" onclick="rejectVerification('${v.id}','${v.name}')">Reject</button>
        <button class="btn btn-sm btn-ghost" onclick="showToast('Requesting more docs...','info')">Request Docs</button>
      </div>
    </div>`).join('');
}

function renderChart() {
  const container = document.getElementById('analyticsChart');
  if (!container) return;
  const max = Math.max(...MONTHLY_DATA.cases);
  container.innerHTML = `
    <div style="display:flex;align-items:flex-end;gap:.75rem;height:180px;padding:0 .5rem">
      ${MONTHLY_DATA.labels.map((label, i) => `
        <div style="display:flex;flex-direction:column;align-items:center;gap:.4rem;flex:1">
          <div style="font-size:.75rem;color:var(--gold)">${MONTHLY_DATA.cases[i]}</div>
          <div style="width:100%;background:linear-gradient(180deg,var(--gold),rgba(201,168,76,.3));border-radius:4px 4px 0 0;height:${Math.round(MONTHLY_DATA.cases[i]/max*140)}px;transition:height .6s ease"></div>
          <div style="font-size:.75rem;color:var(--text-muted)">${label}</div>
        </div>`).join('')}
    </div>
    <div style="margin-top:.75rem;text-align:center;font-size:.8rem;color:var(--text-muted)">Monthly New Cases (Oct 2025 – Mar 2026)</div>`;
}

// ── Actions ───────────────────────────────────────────────────────────────────

function toggleUserStatus(id) {
  const user = ADMIN_USERS.find(u => u.id === id);
  if (!user) return;
  user.status = user.status === 'Suspended' ? 'Active' : 'Suspended';
  renderUsersTable();
  if (window.showToast) showToast(`${user.name} status updated to ${user.status}`, 'info');
}

function toggleLawyerStatus(id) {
  const lawyer = ADMIN_LAWYERS.find(l => l.id === id);
  if (!lawyer) return;
  lawyer.status = lawyer.status === 'Suspended' ? 'Verified' : 'Suspended';
  renderLawyersTable();
  if (window.showToast) showToast(`${lawyer.name} status updated to ${lawyer.status}`, 'info');
}

function verifyDoc(id) {
  const doc = ADMIN_DOCS.find(d => d.id === id);
  if (!doc) return;
  doc.status = 'Verified';
  renderDocsTable();
  if (window.showToast) showToast(`Document ${id} verified.`, 'success');
}

function resolveDispute(id) {
  const d = DISPUTES.find(x => x.id === id);
  if (!d) return;
  d.status = 'Resolved';
  renderDisputes();
  if (window.showToast) showToast(`Dispute ${id} marked as resolved.`, 'success');
}

function approveVerification(id, name) {
  const idx = VERIFICATIONS.findIndex(v => v.id === id);
  if (idx !== -1) {
    VERIFICATIONS.splice(idx, 1);
    const lawyer = ADMIN_LAWYERS.find(l => l.name === name || l.name.includes(name.split(' ').pop()));
    if (lawyer) { lawyer.status = 'Verified'; renderLawyersTable(); }
    renderVerifications();
    if (window.showToast) showToast(`${name} verified and approved!`, 'success');
  }
}

function rejectVerification(id, name) {
  const idx = VERIFICATIONS.findIndex(v => v.id === id);
  if (idx !== -1) {
    VERIFICATIONS.splice(idx, 1);
    renderVerifications();
    if (window.showToast) showToast(`Verification for ${name} rejected.`, 'info');
  }
}

// ── Search / Filter ───────────────────────────────────────────────────────────

function searchUsers(query) {
  const q = query.toLowerCase();
  renderUsersTable(ADMIN_USERS.filter(u => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q) || u.id.toLowerCase().includes(q)));
}

function searchLawyers(query) {
  const q = query.toLowerCase();
  renderLawyersTable(ADMIN_LAWYERS.filter(l => l.name.toLowerCase().includes(q) || l.spec.toLowerCase().includes(q) || l.bar.toLowerCase().includes(q)));
}

function filterCasesByStatus(status) {
  renderCasesTable(status === 'all' ? ADMIN_CASES : ADMIN_CASES.filter(c => c.status === status));
}

// ── Counter Animations ────────────────────────────────────────────────────────

function animateAdminCounters() {
  const counters = [
    { id: 'admin-stat-users',    target: 1247 },
    { id: 'admin-stat-lawyers',  target: 189  },
    { id: 'admin-stat-cases',    target: 3421 },
    { id: 'admin-stat-revenue',  target: 48, suffix: 'L' },
  ];
  counters.forEach(({ id, target, suffix = '' }) => {
    const el = document.getElementById(id);
    if (!el) return;
    let start = 0, duration = 1200, step = 16;
    const inc = target / (duration / step);
    const timer = setInterval(() => {
      start = Math.min(start + inc, target);
      el.textContent = Math.floor(start).toLocaleString('en-IN') + suffix;
      if (start >= target) clearInterval(timer);
    }, step);
  });
}

// ── Init ──────────────────────────────────────────────────────────────────────

document.addEventListener('DOMContentLoaded', () => {
  renderUsersTable();
  renderLawyersTable();
  renderCasesTable();
  renderDocsTable();
  renderDisputes();
  renderVerifications();
  renderChart();
  animateAdminCounters();

  // User search
  const userSearch = document.getElementById('userSearchInput');
  if (userSearch) userSearch.addEventListener('input', e => searchUsers(e.target.value));

  // Lawyer search
  const lawSearch = document.getElementById('lawyerSearchInput');
  if (lawSearch) lawSearch.addEventListener('input', e => searchLawyers(e.target.value));

  // Case status filter chips
  document.querySelectorAll('[data-case-filter]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-case-filter]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      filterCasesByStatus(btn.dataset.caseFilter);
    });
  });

  // Settings save
  const saveSettingsBtn = document.getElementById('saveSettingsBtn');
  if (saveSettingsBtn) saveSettingsBtn.addEventListener('click', () => {
    if (window.showToast) showToast('Platform settings saved.', 'success');
  });

  // Reports generate
  const genReport = document.getElementById('generateReportBtn');
  if (genReport) genReport.addEventListener('click', () => {
    if (window.showToast) showToast('Report generation queued.', 'info');
  });
});