/* =========================================================================
   INITIAL DATA STATE (MOCKS FOR DEMONSTRATION & EXTENSION)
   ========================================================================= */
let state = {
  apiConfig: {
    url: 'http://localhost:5000',
    gymId: '7ca310bd-ce93-4aeb-be43-cf8a56c0a0c6' // Default UUID
  },
  members: [
    { id: 'MEM-9401', firstName: 'Aarav', lastName: 'Sharma', email: 'aarav.sharma@gmail.com', phone: '+91 98100 12345', plan: 'PRO', status: 'ACTIVE', startDate: '2026-01-15', autoRenew: true },
    { id: 'MEM-2849', firstName: 'Priya', lastName: 'Patel', email: 'priya.patel@yahoo.com', phone: '+91 99200 67890', plan: 'BASIC', status: 'ACTIVE', startDate: '2026-03-10', autoRenew: false },
    { id: 'MEM-8830', firstName: 'Vikram', lastName: 'Singh', email: 'vikram.singh@outlook.com', phone: '+91 98111 22233', plan: 'ENTERPRISE', status: 'ACTIVE', startDate: '2025-10-01', autoRenew: true },
    { id: 'MEM-7294', firstName: 'Ananya', lastName: 'Iyer', email: 'ananya.iyer@gmail.com', phone: '+91 97112 33445', plan: 'PRO', status: 'FROZEN', startDate: '2026-02-20', autoRenew: false },
    { id: 'MEM-5012', firstName: 'Rohan', lastName: 'Mehta', email: 'rohan.mehta@gmail.com', phone: '+91 96114 55667', plan: 'BASIC', status: 'EXPIRED', startDate: '2025-06-15', autoRenew: false },
    { id: 'MEM-3195', firstName: 'Kabir', lastName: 'Kapoor', email: 'kabir.k@gmail.com', phone: '+91 95115 77889', plan: 'PRO', status: 'PENDING', startDate: '2026-07-01', autoRenew: true }
  ],
  attendance: [
    { memberId: 'MEM-9401', name: 'Aarav Sharma', checkIn: '08:15 AM', checkOut: '09:45 AM', method: 'QR_CODE', duration: '1h 30m' },
    { memberId: 'MEM-2849', name: 'Priya Patel', checkIn: '09:00 AM', checkOut: '10:05 AM', method: 'MANUAL', duration: '1h 05m' },
    { memberId: 'MEM-8830', name: 'Vikram Singh', checkIn: '06:30 AM', checkOut: '08:30 AM', method: 'BIOMETRIC', duration: '2h 00m' },
    { memberId: 'MEM-9401', name: 'Aarav Sharma', checkIn: '05:30 PM', checkOut: null, method: 'MOBILE_APP', duration: 'Active Session' }
  ],
  payments: [
    { invoiceNo: 'INV-2026-001', memberId: 'MEM-9401', name: 'Aarav Sharma', plan: 'PRO', amount: 6000, method: 'UPI', status: 'SUCCESS', date: '2026-07-01' },
    { invoiceNo: 'INV-2026-002', memberId: 'MEM-2849', name: 'Priya Patel', plan: 'BASIC', amount: 3000, method: 'CARD', status: 'SUCCESS', date: '2026-07-03' },
    { invoiceNo: 'INV-2026-003', memberId: 'MEM-8830', name: 'Vikram Singh', plan: 'ENTERPRISE', amount: 9000, method: 'NET_BANKING', status: 'SUCCESS', date: '2026-07-01' },
    { invoiceNo: 'INV-2026-004', memberId: 'MEM-7294', name: 'Ananya Iyer', plan: 'PRO', amount: 6000, method: 'UPI', status: 'PENDING', date: '2026-07-07' },
    { invoiceNo: 'INV-2026-005', memberId: 'MEM-3195', name: 'Kabir Kapoor', plan: 'PRO', amount: 6000, method: 'CASH', status: 'FAILED', date: '2026-07-02' }
  ]
};

// Global variables for charts to destroy/recreate on theme/data changes
let growthChartInstance = null;
let occupancyChartInstance = null;

/* =========================================================================
   ROUTING AND NAVIGATION LOGIC
   ========================================================================= */
const views = {
  dashboard: { title: 'Dashboard Overview', subtitle: "Welcome back, Administrator. Here's what's happening today." },
  members: { title: 'Member Directory', subtitle: 'Onboard, filter, and manage all gym client accounts.' },
  attendance: { title: 'Attendance Logging', subtitle: 'Monitor check-ins, record physical entries, and analyze peak hours.' },
  payments: { title: 'Payments & Invoicing', subtitle: 'Manage billing statements, record offline/online transactions, and track revenue.' },
  settings: { title: 'Platform Configuration', subtitle: 'Adjust multi-tenancy settings, configure API endpoints, and view logs.' }
};

document.querySelectorAll('.nav-link').forEach(link => {
  link.addEventListener('click', function(e) {
    e.preventDefault();
    const tabId = this.dataset.tab;
    
    // Switch active nav class
    document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
    this.classList.add('active');
    
    // Switch active view visibility
    document.querySelectorAll('.content-view').forEach(v => v.classList.remove('active'));
    document.getElementById(`view-${tabId}`).classList.add('active');
    
    // Update headers
    document.getElementById('page-title').textContent = views[tabId].title;
    document.getElementById('page-subtitle').textContent = views[tabId].subtitle;
    
    // Specific view rendering triggers
    if (tabId === 'dashboard') {
      renderDashboard();
      initGrowthChart();
    } else if (tabId === 'members') {
      renderMembersTable();
    } else if (tabId === 'attendance') {
      renderAttendanceView();
      initOccupancyChart();
    } else if (tabId === 'payments') {
      renderPaymentsView();
    }
  });
});

/* =========================================================================
   BACKEND HEALTH CHECK & API CONNECTIVITY
   ========================================================================= */
async function checkBackendStatus() {
  const url = state.apiConfig.url;
  const pulseWidget = document.getElementById('api-pulse');
  const sidebarBadge = document.getElementById('sidebar-connection');
  const statusValue = document.getElementById('api-status-value');
  
  const start = performance.now();
  try {
    const response = await fetch(`${url}/health`, { method: 'GET', mode: 'cors' });
    const end = performance.now();
    const duration = Math.round(end - start);
    
    if (response.ok) {
      pulseWidget.className = 'pulse-indicator connected';
      sidebarBadge.className = 'connection-badge connected';
      sidebarBadge.querySelector('.status-text').textContent = 'Backend Online';
      statusValue.textContent = `Online (${duration}ms)`;
      return true;
    }
  } catch (error) {
    // Offline
  }
  
  pulseWidget.className = 'pulse-indicator disconnected';
  sidebarBadge.className = 'connection-badge disconnected';
  sidebarBadge.querySelector('.status-text').textContent = 'Backend Offline';
  statusValue.textContent = 'Offline';
  return false;
}

// Background poller every 10 seconds
setInterval(checkBackendStatus, 10000);
// Run initially
checkBackendStatus();

/* =========================================================================
   DASHBOARD PANELS AND DATA RENDERING
   ========================================================================= */
function renderDashboard() {
  // Update core numeric metrics
  const activeMembersCount = state.members.filter(m => m.status === 'ACTIVE').length;
  document.getElementById('stat-total-members').textContent = activeMembersCount.toLocaleString();
  
  const totalRevenue = state.payments
    .filter(p => p.status === 'SUCCESS')
    .reduce((sum, p) => sum + p.amount, 0);
  document.getElementById('stat-revenue').textContent = `₹${totalRevenue.toLocaleString()}`;
  
  const todayCheckinsCount = state.attendance.length;
  document.getElementById('stat-attendance').textContent = todayCheckinsCount;
  
  // Render live member activity table
  const tbody = document.getElementById('recent-activity-tbody');
  tbody.innerHTML = '';
  
  // Display latest 4 logs
  const recentLogs = [...state.attendance].reverse().slice(0, 4);
  
  if (recentLogs.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" style="text-align: center; color: var(--text-muted);">No recent check-ins recorded for today.</td></tr>`;
    return;
  }
  
  recentLogs.forEach(log => {
    // Get member detail
    const member = state.members.find(m => m.id === log.memberId) || { plan: 'PRO' };
    const isSessionActive = log.checkOut === null;
    
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>
        <div class="member-identity">
          <span class="member-name">${log.name}</span>
          <span class="member-email">${log.memberId}</span>
        </div>
      </td>
      <td><span class="badge badge-method">${member.plan} Plan</span></td>
      <td>${log.checkIn}</td>
      <td>${log.checkOut || '<span class="pulse-indicator connected" style="display:inline-block; margin-right:6px;"></span>Active Now'}</td>
      <td><span class="badge badge-method">${log.method.replace('_', ' ')}</span></td>
      <td><span class="${isSessionActive ? 'badge badge-active' : ''}">${log.duration}</span></td>
      <td>
        ${isSessionActive 
          ? `<button class="btn btn-secondary btn-sm btn-checkout" data-id="${log.memberId}" data-time="${log.checkIn}">Check-Out</button>` 
          : `<span style="color: var(--text-muted); font-size: 0.8rem;">Session Ended</span>`
        }
      </td>
    `;
    tbody.appendChild(row);
  });
  
  // Hook check-out actions
  document.querySelectorAll('.btn-checkout').forEach(btn => {
    btn.addEventListener('click', function() {
      const memId = this.dataset.id;
      const chkTime = this.dataset.time;
      checkoutMember(memId, chkTime);
    });
  });
  
  lucide.createIcons();
}

function checkoutMember(memberId, checkInTime) {
  const log = state.attendance.find(a => a.memberId === memberId && a.checkIn === checkInTime && a.checkOut === null);
  if (log) {
    const now = new Date();
    let hours = now.getHours();
    let minutes = now.getMinutes();
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12;
    hours = hours ? hours : 12; // 0 should be 12
    minutes = minutes < 10 ? '0' + minutes : minutes;
    
    log.checkOut = `${hours}:${minutes} ${ampm}`;
    log.duration = '1h 15m'; // Calculated mock duration
    
    renderDashboard();
    // Update attendance view if currently active
    if (document.getElementById('view-attendance').classList.contains('active')) {
      renderAttendanceView();
    }
  }
}

/* =========================================================================
   MEMBERS DIRECTORY VIEW AND CRUD
   ========================================================================= */
function renderMembersTable() {
  const tbody = document.getElementById('members-list-tbody');
  tbody.innerHTML = '';
  
  const searchVal = document.getElementById('member-search').value.toLowerCase();
  const planFilter = document.getElementById('filter-plan').value;
  const statusFilter = document.getElementById('filter-status').value;
  
  const filtered = state.members.filter(member => {
    const fullName = `${member.firstName} ${member.lastName}`.toLowerCase();
    const matchesSearch = fullName.includes(searchVal) || 
                          member.email.toLowerCase().includes(searchVal) || 
                          member.phone.includes(searchVal) || 
                          member.id.toLowerCase().includes(searchVal);
                          
    const matchesPlan = planFilter === 'all' || member.plan === planFilter;
    const matchesStatus = statusFilter === 'all' || member.status === statusFilter;
    
    return matchesSearch && matchesPlan && matchesStatus;
  });
  
  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align: center; color: var(--text-muted); padding: 32px 0;">No matching members found.</td></tr>`;
    return;
  }
  
  filtered.forEach(m => {
    let statusClass = 'badge-active';
    if (m.status === 'EXPIRED') statusClass = 'badge-expired';
    if (m.status === 'PENDING') statusClass = 'badge-pending';
    if (m.status === 'FROZEN') statusClass = 'badge-frozen';
    
    // Format plan display
    const planTextMap = {
      'BASIC': '1 Month',
      'PRO': '3 Months',
      'ENTERPRISE': '1 Year'
    };
    const planText = planTextMap[m.plan] || m.plan;
    
    const row = document.createElement('tr');
    row.innerHTML = `
      <td><code style="color: var(--accent-teal); font-weight: 600;">${m.id}</code></td>
      <td>
        <div class="member-identity">
          <span class="member-name">${m.firstName} ${m.lastName}</span>
          <span class="member-email">${m.email} | ${m.phone}</span>
        </div>
      </td>
      <td><span class="badge badge-method">${planText}</span></td>
      <td><span class="badge ${statusClass}">${m.status}</span></td>
      <td><span style="font-size: 0.82rem;">${m.startDate} / Ongoing</span></td>
      <td>
        <span style="color: ${m.autoRenew ? 'var(--accent-green)' : 'var(--text-muted)'}; font-weight: 600;">
          ${m.autoRenew ? 'Enabled' : 'Disabled'}
        </span>
      </td>
      <td>
        <div style="display: flex; gap: 8px;">
          <button class="btn btn-secondary btn-sm edit-member-btn" data-id="${m.id}"><i data-lucide="edit-2" style="width:12px; height:12px;"></i></button>
          <button class="btn btn-danger btn-sm delete-member-btn" data-id="${m.id}"><i data-lucide="trash-2" style="width:12px; height:12px;"></i></button>
        </div>
      </td>
    `;
    tbody.appendChild(row);
  });
  
  // Hook actions
  document.querySelectorAll('.edit-member-btn').forEach(btn => {
    btn.addEventListener('click', function() {
      openMemberModal(this.dataset.id);
    });
  });
  
  document.querySelectorAll('.delete-member-btn').forEach(btn => {
    btn.addEventListener('click', function() {
      deleteMember(this.dataset.id);
    });
  });
  
  lucide.createIcons();
}

// Hook member search inputs
document.getElementById('member-search').addEventListener('input', renderMembersTable);
document.getElementById('filter-plan').addEventListener('change', renderMembersTable);
document.getElementById('filter-status').addEventListener('change', renderMembersTable);

/* Add Member Form Submission */
const memberModal = document.getElementById('modal-member');
const memberForm = document.getElementById('member-form');

document.getElementById('btn-add-member-modal').addEventListener('click', () => openMemberModal());
document.getElementById('btn-quick-add-member').addEventListener('click', () => {
  // Trigger members tab
  document.querySelector('.nav-link[data-tab="members"]').click();
  openMemberModal();
});
document.getElementById('btn-close-member-modal').addEventListener('click', closeMemberModal);
document.getElementById('btn-cancel-member-form').addEventListener('click', closeMemberModal);

function openMemberModal(memberId = null) {
  memberForm.reset();
  
  const today = new Date().toISOString().split('T')[0];
  document.getElementById('member-start-date').value = today;
  
  if (memberId) {
    const member = state.members.find(m => m.id === memberId);
    if (member) {
      document.getElementById('member-modal-title').textContent = 'Edit Member Profile';
      document.getElementById('member-form-id').value = member.id;
      document.getElementById('member-first-name').value = member.firstName;
      document.getElementById('member-last-name').value = member.lastName;
      document.getElementById('member-email').value = member.email;
      document.getElementById('member-phone').value = member.phone;
      document.getElementById('member-plan').value = member.plan;
      document.getElementById('member-start-date').value = member.startDate;
      document.getElementById('member-auto-renew').checked = member.autoRenew;
    }
  } else {
    document.getElementById('member-modal-title').textContent = 'Onboard New Member';
    document.getElementById('member-form-id').value = '';
  }
  
  memberModal.classList.add('active');
}

function closeMemberModal() {
  memberModal.classList.remove('active');
}

memberForm.addEventListener('submit', function(e) {
  e.preventDefault();
  
  const idField = document.getElementById('member-form-id').value;
  const firstName = document.getElementById('member-first-name').value;
  const lastName = document.getElementById('member-last-name').value;
  const email = document.getElementById('member-email').value;
  const phone = document.getElementById('member-phone').value;
  const plan = document.getElementById('member-plan').value;
  const startDate = document.getElementById('member-start-date').value;
  const autoRenew = document.getElementById('member-auto-renew').checked;
  
  if (idField) {
    // Update existing member
    const member = state.members.find(m => m.id === idField);
    if (member) {
      member.firstName = firstName;
      member.lastName = lastName;
      member.email = email;
      member.phone = phone;
      member.plan = plan;
      member.startDate = startDate;
      member.autoRenew = autoRenew;
    }
  } else {
    // Add new member
    const newId = `MEM-${Math.floor(1000 + Math.random() * 9000)}`;
    state.members.push({
      id: newId,
      firstName,
      lastName,
      email,
      phone,
      plan,
      status: 'ACTIVE',
      startDate,
      autoRenew
    });
    
    // Auto-create initial invoice for new members
    let amount = 6000; // PRO (3 Months)
    if (plan === 'BASIC') amount = 3000; // (1 Month)
    if (plan === 'ENTERPRISE') amount = 9000; // (1 Year)
    
    const invoiceNo = `INV-2026-${Math.floor(100 + Math.random() * 900)}`;
    state.payments.push({
      invoiceNo,
      memberId: newId,
      name: `${firstName} ${lastName}`,
      plan,
      amount,
      method: 'UPI',
      status: 'PENDING',
      date: startDate
    });
  }
  
  closeMemberModal();
  renderMembersTable();
  renderDashboard();
  populateDropdowns();
});

function deleteMember(memberId) {
  if (confirm(`Are you sure you want to permanently delete member ${memberId}?`)) {
    state.members = state.members.filter(m => m.id !== memberId);
    state.attendance = state.attendance.filter(a => a.memberId !== memberId);
    state.payments = state.payments.filter(p => p.memberId !== memberId);
    renderMembersTable();
    renderDashboard();
    populateDropdowns();
  }
}

/* =========================================================================
   ATTENDANCE LOGIC VIEW & MANUAL CHECK-IN
   ========================================================================= */
function renderAttendanceView() {
  const tbody = document.getElementById('attendance-list-tbody');
  tbody.innerHTML = '';
  
  if (state.attendance.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align: center; color: var(--text-muted); padding: 32px 0;">No entries recorded today.</td></tr>`;
    return;
  }
  
  [...state.attendance].reverse().forEach(log => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td><code style="color: var(--accent-purple); font-weight:600;">${log.memberId}</code></td>
      <td><span style="font-weight:600; color:var(--text-primary);">${log.name}</span></td>
      <td>${log.checkIn}</td>
      <td>${log.checkOut || '<span class="badge badge-active">Session Active</span>'}</td>
      <td><span class="badge badge-method">${log.method.replace('_', ' ')}</span></td>
      <td><span style="font-weight:500;">${log.duration}</span></td>
      <td>
        ${log.checkOut === null
          ? `<button class="btn btn-secondary btn-sm checkout-attendance-btn" data-id="${log.memberId}" data-time="${log.checkIn}">Check-Out</button>`
          : `<span style="color:var(--text-muted); font-size:0.8rem;">Completed</span>`
        }
      </td>
    `;
    tbody.appendChild(row);
  });
  
  document.querySelectorAll('.checkout-attendance-btn').forEach(btn => {
    btn.addEventListener('click', function() {
      checkoutMember(this.dataset.id, this.dataset.time);
    });
  });
}

// Checkin form submittal
const checkinForm = document.getElementById('attendance-checkin-form');
checkinForm.addEventListener('submit', function(e) {
  e.preventDefault();
  
  const memberId = document.getElementById('checkin-member-id').value;
  const method = document.getElementById('checkin-method').value;
  
  const member = state.members.find(m => m.id === memberId);
  if (!member) return;
  
  // Prevent double check-in for currently active sessions
  const activeSessionExists = state.attendance.some(a => a.memberId === memberId && a.checkOut === null);
  if (activeSessionExists) {
    alert(`${member.firstName} is already checked in for an active session.`);
    return;
  }
  
  const now = new Date();
  let hours = now.getHours();
  let minutes = now.getMinutes();
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12;
  hours = hours ? hours : 12;
  minutes = minutes < 10 ? '0' + minutes : minutes;
  
  state.attendance.push({
    memberId: member.id,
    name: `${member.firstName} ${member.lastName}`,
    checkIn: `${hours}:${minutes} ${ampm}`,
    checkOut: null,
    method,
    duration: 'Active Session'
  });
  
  checkinForm.reset();
  renderAttendanceView();
  renderDashboard();
});

document.getElementById('btn-quick-checkin').addEventListener('click', () => {
  document.querySelector('.nav-link[data-tab="attendance"]').click();
});

/* =========================================================================
   PAYMENTS & INVOICES VIEW
   ========================================================================= */
function renderPaymentsView() {
  const tbody = document.getElementById('payments-list-tbody');
  tbody.innerHTML = '';
  
  const searchVal = document.getElementById('payment-search').value.toLowerCase();
  const methodFilter = document.getElementById('filter-payment-method').value;
  const statusFilter = document.getElementById('filter-payment-status').value;
  
  const filtered = state.payments.filter(p => {
    const matchesSearch = p.invoiceNo.toLowerCase().includes(searchVal) || 
                          p.name.toLowerCase().includes(searchVal) || 
                          p.memberId.toLowerCase().includes(searchVal);
                          
    const matchesMethod = methodFilter === 'all' || p.method === methodFilter;
    const matchesStatus = statusFilter === 'all' || p.status === statusFilter;
    
    return matchesSearch && matchesMethod && matchesStatus;
  });
  
  // Update Payment Metrics
  const invoicedToday = filtered.reduce((sum, p) => sum + p.amount, 0);
  document.getElementById('payment-stat-invoiced').textContent = `₹${invoicedToday.toLocaleString()}`;
  
  const collectedTotal = filtered.filter(p => p.status === 'SUCCESS').reduce((sum, p) => sum + p.amount, 0);
  document.getElementById('payment-stat-collected').textContent = `₹${collectedTotal.toLocaleString()}`;
  
  const pendingTotal = filtered.filter(p => p.status === 'PENDING').reduce((sum, p) => sum + p.amount, 0);
  document.getElementById('payment-stat-pending').textContent = `₹${pendingTotal.toLocaleString()}`;
  
  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align: center; color: var(--text-muted); padding: 32px 0;">No transaction records found.</td></tr>`;
    return;
  }
  
  filtered.forEach(p => {
    let badgeClass = 'badge-active'; // success
    if (p.status === 'PENDING') badgeClass = 'badge-pending';
    if (p.status === 'FAILED') badgeClass = 'badge-expired';
    if (p.status === 'REFUNDED') badgeClass = 'badge-frozen';
    
    const row = document.createElement('tr');
    row.innerHTML = `
      <td><span style="font-weight:600; color:var(--text-primary);">${p.invoiceNo}</span></td>
      <td>
        <div class="member-identity">
          <span class="member-name">${p.name}</span>
          <span class="member-email">${p.memberId}</span>
        </div>
      </td>
      <td><span class="badge badge-method">${p.method}</span></td>
      <td><strong style="color:var(--text-primary);">₹${p.amount.toLocaleString()}</strong></td>
      <td><span class="badge ${badgeClass}">${p.status}</span></td>
      <td>${p.date}</td>
      <td>
        <div style="display:flex; gap:8px;">
          ${p.status === 'PENDING' 
            ? `<button class="btn btn-primary btn-sm pay-invoice-btn" data-id="${p.invoiceNo}">Mark Paid</button>`
            : `<button class="btn btn-secondary btn-sm view-invoice-btn" data-id="${p.invoiceNo}">Receipt</button>`
          }
        </div>
      </td>
    `;
    tbody.appendChild(row);
  });
  
  document.querySelectorAll('.pay-invoice-btn').forEach(btn => {
    btn.addEventListener('click', function() {
      markInvoicePaid(this.dataset.id);
    });
  });
  
  document.querySelectorAll('.view-invoice-btn').forEach(btn => {
    btn.addEventListener('click', function() {
      alert(`Invoice Detail ${this.dataset.id}\n\nClient: THE NEW DAY FITNESS MEMBER\nAmount: Completed`);
    });
  });
  
  lucide.createIcons();
}

function markInvoicePaid(invoiceNo) {
  const invoice = state.payments.find(p => p.invoiceNo === invoiceNo);
  if (invoice) {
    invoice.status = 'SUCCESS';
    renderPaymentsView();
    renderDashboard();
  }
}

document.getElementById('payment-search').addEventListener('input', renderPaymentsView);
document.getElementById('filter-payment-method').addEventListener('change', renderPaymentsView);
document.getElementById('filter-payment-status').addEventListener('change', renderPaymentsView);

/* New Invoice Form */
const paymentModal = document.getElementById('modal-payment');
const paymentForm = document.getElementById('payment-form');

document.getElementById('btn-record-payment-modal').addEventListener('click', () => openPaymentModal());
document.getElementById('btn-quick-payment').addEventListener('click', () => {
  document.querySelector('.nav-link[data-tab="payments"]').click();
  openPaymentModal();
});
document.getElementById('btn-close-payment-modal').addEventListener('click', closePaymentModal);
document.getElementById('btn-cancel-payment-form').addEventListener('click', closePaymentModal);

function openPaymentModal() {
  paymentForm.reset();
  paymentModal.classList.add('active');
}

function closePaymentModal() {
  paymentModal.classList.remove('active');
}

paymentForm.addEventListener('submit', function(e) {
  e.preventDefault();
  
  const memberId = document.getElementById('payment-member-id').value;
  const amount = parseFloat(document.getElementById('payment-amount').value);
  const method = document.getElementById('payment-method').value;
  const status = document.getElementById('payment-status').value;
  
  const member = state.members.find(m => m.id === memberId);
  if (!member) return;
  
  const invoiceNo = `INV-2026-${Math.floor(100 + Math.random() * 900)}`;
  const today = new Date().toISOString().split('T')[0];
  
  state.payments.push({
    invoiceNo,
    memberId,
    name: `${member.firstName} ${member.lastName}`,
    plan: member.plan,
    amount,
    method,
    status,
    date: today
  });
  
  closePaymentModal();
  renderPaymentsView();
  renderDashboard();
});

/* =========================================================================
   SETTINGS OPERATIONS
   ========================================================================= */
document.getElementById('btn-save-api-settings').addEventListener('click', function() {
  const urlVal = document.getElementById('settings-api-url').value;
  const gymIdVal = document.getElementById('settings-gym-id').value;
  
  state.apiConfig.url = urlVal.replace(/\/$/, ""); // Strip trailing slash
  if (gymIdVal) state.apiConfig.gymId = gymIdVal;
  
  alert('API Configurations Saved successfully!');
  checkBackendStatus();
});

document.getElementById('btn-test-api').addEventListener('click', async function() {
  const url = state.apiConfig.url;
  const consoleOut = document.getElementById('settings-console-output');
  consoleOut.textContent = `Connecting to ${url}/health ...\n`;
  
  try {
    const res = await fetch(`${url}/health`, { method: 'GET', mode: 'cors' });
    const data = await res.json();
    consoleOut.textContent += `HTTP Status: ${res.status}\n\n`;
    consoleOut.textContent += JSON.stringify(data, null, 2);
  } catch (error) {
    consoleOut.textContent += `Connection Failed!\n\nDetails:\n${error.message}\n\nPlease check if your express server is running and CORS allows requests.`;
  }
});

document.getElementById('btn-save-gym-settings').addEventListener('click', function() {
  const gymName = document.getElementById('settings-gym-name').value;
  document.querySelector('.brand-text h1').textContent = gymName;
  alert('Gym Profile settings saved!');
});

/* =========================================================================
   SHARED HELPERS AND CHARTS COMPILATIONS
   ========================================================================= */
function populateDropdowns() {
  const checkinDrop = document.getElementById('checkin-member-id');
  const paymentDrop = document.getElementById('payment-member-id');
  
  // Clear previous options (keeping first placeholder)
  checkinDrop.innerHTML = '<option value="" disabled selected>Choose a member to check-in...</option>';
  paymentDrop.innerHTML = '<option value="" disabled selected>Choose a member for billing...</option>';
  
  // Filter active members for checkin, and all members for payment
  state.members.forEach(m => {
    if (m.status === 'ACTIVE') {
      const opt = document.createElement('option');
      opt.value = m.id;
      opt.textContent = `${m.firstName} ${m.lastName} (${m.id})`;
      checkinDrop.appendChild(opt);
    }
    
    const opt2 = document.createElement('option');
    opt2.value = m.id;
    opt2.textContent = `${m.firstName} ${m.lastName} (${m.id})`;
    paymentDrop.appendChild(opt2);
  });
}

/* --- Dynamic ChartJS Configurations --- */
function initGrowthChart() {
  const ctx = document.getElementById('growthChart').getContext('2d');
  
  if (growthChartInstance) {
    growthChartInstance.destroy();
  }
  
  // Custom Gradients
  const gradPurple = ctx.createLinearGradient(0, 0, 0, 200);
  gradPurple.addColorStop(0, 'rgba(147, 51, 234, 0.4)');
  gradPurple.addColorStop(1, 'rgba(147, 51, 234, 0.0)');

  const gradTeal = ctx.createLinearGradient(0, 0, 0, 200);
  gradTeal.addColorStop(0, 'rgba(20, 184, 166, 0.4)');
  gradTeal.addColorStop(1, 'rgba(20, 184, 166, 0.0)');

  growthChartInstance = new Chart(ctx, {
    type: 'line',
    data: {
      labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'],
      datasets: [
        {
          label: 'Total Registered Members',
          data: [800, 890, 970, 1050, 1120, 1190, 1248],
          borderColor: 'hsl(270, 85%, 60%)',
          backgroundColor: gradPurple,
          fill: true,
          tension: 0.4,
          borderWidth: 3
        },
        {
          label: 'Daily Check-ins (Avg)',
          data: [75, 88, 92, 110, 120, 135, 142],
          borderColor: 'hsl(175, 90%, 48%)',
          backgroundColor: gradTeal,
          fill: true,
          tension: 0.4,
          borderWidth: 3
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          labels: { color: 'hsl(215, 15%, 70%)', font: { family: 'Outfit' } }
        }
      },
      scales: {
        x: {
          grid: { color: 'rgba(255,255,255,0.05)' },
          ticks: { color: 'hsl(215, 15%, 70%)', font: { family: 'Outfit' } }
        },
        y: {
          grid: { color: 'rgba(255,255,255,0.05)' },
          ticks: { color: 'hsl(215, 15%, 70%)', font: { family: 'Outfit' } }
        }
      }
    }
  });
}

function initOccupancyChart() {
  const ctx = document.getElementById('occupancyChart').getContext('2d');
  
  if (occupancyChartInstance) {
    occupancyChartInstance.destroy();
  }

  const gradBar = ctx.createLinearGradient(0, 0, 0, 200);
  gradBar.addColorStop(0, 'hsl(175, 90%, 48%)');
  gradBar.addColorStop(1, 'hsl(270, 85%, 60%)');

  occupancyChartInstance = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: ['6-8 AM', '8-10 AM', '10-12 PM', '12-3 PM', '3-5 PM', '5-7 PM', '7-9 PM'],
      datasets: [{
        label: 'Current Occupancy',
        data: [35, 48, 12, 8, 15, 52, 60],
        backgroundColor: gradBar,
        borderRadius: 8,
        borderWidth: 0
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false }
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { color: 'hsl(215, 15%, 70%)', font: { family: 'Outfit' } }
        },
        y: {
          grid: { color: 'rgba(255,255,255,0.05)' },
          ticks: { color: 'hsl(215, 15%, 70%)', font: { family: 'Outfit' } }
        }
      }
    }
  });
}

/* =========================================================================
   INITIALIZATION
   ========================================================================= */
window.addEventListener('DOMContentLoaded', () => {
  // Pre-load dashboard and metrics
  renderDashboard();
  initGrowthChart();
  populateDropdowns();
  
  // Mobile Dashboard Sidebar Drawer Toggle
  const btnSidebarToggle = document.getElementById('btn-sidebar-toggle');
  const sidebar = document.querySelector('.sidebar');
  const sidebarOverlay = document.getElementById('sidebar-overlay');
  
  if (btnSidebarToggle && sidebar && sidebarOverlay) {
    const toggleSidebar = () => {
      sidebar.classList.toggle('active');
      sidebarOverlay.classList.toggle('active');
    };
    
    btnSidebarToggle.addEventListener('click', toggleSidebar);
    sidebarOverlay.addEventListener('click', toggleSidebar);
    
    // Auto-close sidebar drawer when navigating links on mobile
    document.querySelectorAll('.sidebar .nav-link').forEach(link => {
      link.addEventListener('click', () => {
        sidebar.classList.remove('active');
        sidebarOverlay.classList.remove('active');
      });
    });
  }
  
  lucide.createIcons();
});
