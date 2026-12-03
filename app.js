if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js');
}

function getSavedPin() {
  return localStorage.getItem('thvl_admin_pin') || '1234';
}

const MORNING_PROGRAMS = [
  "Chào buổi sáng",
  "Nhịp sống thể thao",
  "Người đưa tin 24H trong nước",
  "Người đưa tin 24H quốc tế"
];

const TIME_SLOTS = [
  "Trước 30-20 phút",
  "Trước 20-10 phút",
  "Trước 10-5 phút",
  "Trước 5-1 phút",
  "Sau khi lên sóng"
];

// Các vị trí thuộc Nhóm A
const GROUP_A_ROLES = [
  "Đạo diễn - trưởng ekip",
  "Kỹ thuật âm thanh - ánh sáng",
  "Kỹ thuật vận hành màn hình LED",
  "Kỹ thuật vận hành phim trường ảo"
];

// Các vị trí hiển thị đầy đủ cả Mục 1 (Thời gian nhận file)
const NEED_FILE_ROLES = [
  "Đạo diễn - trưởng ekip",
  "Kỹ thuật vận hành màn hình LED",
  "Kỹ thuật vận hành phim trường ảo"
];

function buildMatrixTable(tbodyId, prefix) {
  const tbody = document.getElementById(tbodyId);
  tbody.innerHTML = MORNING_PROGRAMS.map((prog) => {
    const cells = TIME_SLOTS.map((slot) => 
      `<td><input type="checkbox" name="${prefix}" data-prog="${prog}" value="${slot}"></td>`
    ).join('');
    return `<tr><td>${prog}</td>${cells}</tr>`;
  }).join('');
}

window.addEventListener('DOMContentLoaded', () => {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  document.getElementById('shiftTime').value = `${hh}:${mm}`;

  buildMatrixTable('matrix-file-sang', 'fileSang');
  buildMatrixTable('matrix-kb-sang', 'kbSang');
  renderReports();
});

function toggleIssue(isError) {
  const card = document.getElementById('issueCard');
  const detail = document.getElementById('issueDetail');
  if (isError) {
    card.classList.remove('hidden');
    detail.setAttribute('required', 'true');
  } else {
    card.classList.add('hidden');
    detail.removeAttribute('required');
    detail.value = '';
  }
}

function getSelectedRoles() {
  let roles = [];
  document.querySelectorAll('input[name="role"]:checked').forEach(cb => roles.push(cb.value));
  if (document.getElementById('roleOtherCheck').checked) {
    const otherRole = document.getElementById('roleOtherText').value.trim();
    if (otherRole) roles.push(otherRole);
  }
  return roles;
}

function goToPage2() {
  const name = document.getElementById('staffName').value;
  const shiftTime = document.getElementById('shiftTime').value;
  const roles = getSelectedRoles();
  const status = document.querySelector('input[name="status"]:checked').value;
  const issue = document.getElementById('issueDetail').value.trim();
  const program = document.querySelector('input[name="program"]:checked');

  if (!name) { alert('Vui lòng chọn Tên người nộp báo cáo!'); return; }
  if (!shiftTime) { alert('Vui lòng chọn Thời gian vào ca trực!'); return; }
  if (roles.length === 0) { alert('Vui lòng chọn ít nhất 1 Vị trí đảm nhiệm!'); return; }
  if (status === 'Không ổn định' && !issue) { alert('Vui lòng nêu rõ tình trạng sự cố ở Câu 5!'); return; }
  if (!program) { alert('Vui lòng chọn Ca trực tiếp ở Câu 6!'); return; }

  const isGroupA = roles.some(r => GROUP_A_ROLES.includes(r));
  const needsFileSection = roles.some(r => NEED_FILE_ROLES.includes(r));

  document.getElementById('form-page-1').classList.add('hidden');
  document.getElementById('form-page-2').classList.remove('hidden');

  if (isGroupA) {
    document.getElementById('page2-group-a').classList.remove('hidden');
    document.getElementById('page2-other-placeholder').classList.add('hidden');
    document.getElementById('finalSummaryGroupA').setAttribute('required', 'true');

    const fileCard = document.getElementById('card-file-sang');
    if (needsFileSection) {
      // Đạo diễn, LED, Phim trường ảo: hiện đủ 4 mục (1, 2, 3, 4)
      fileCard.classList.remove('hidden');
      document.getElementById('num-file-sang').innerText = '1.';
      document.getElementById('num-kb-sang').innerText = '2.';
      document.getElementById('num-rating').innerText = '3.';
      document.getElementById('num-final-summary').innerText = '4.';
    } else {
      // Chỉ chọn Kỹ thuật âm thanh - ánh sáng: bỏ mục 1, đánh lại số 1, 2, 3
      fileCard.classList.add('hidden');
      document.querySelectorAll('input[name="fileSang"]').forEach(cb => cb.checked = false);
      document.getElementById('num-kb-sang').innerText = '1.';
      document.getElementById('num-rating').innerText = '2.';
      document.getElementById('num-final-summary').innerText = '3.';
    }
  } else {
    document.getElementById('page2-group-a').classList.add('hidden');
    document.getElementById('page2-other-placeholder').classList.remove('hidden');
    document.getElementById('finalSummaryGroupA').removeAttribute('required');
  }
  window.scrollTo(0, 0);
}

function backToPage1() {
  document.getElementById('form-page-2').classList.add('hidden');
  document.getElementById('form-page-1').classList.remove('hidden');
  window.scrollTo(0, 0);
}

function switchTab(tab) {
  document.getElementById('tab-form').classList.toggle('hidden', tab !== 'form');
  document.getElementById('tab-admin').classList.toggle('hidden', tab !== 'admin');
  document.getElementById('nav-form').classList.toggle('active', tab === 'form');
  document.getElementById('nav-admin').classList.toggle('active', tab === 'admin');
  if (tab === 'admin') renderReports();
}

function unlockAdmin() {
  const pin = document.getElementById('adminPin').value;
  if (pin === getSavedPin()) {
    document.getElementById('admin-lock').classList.add('hidden');
    document.getElementById('admin-content').classList.remove('hidden');
    document.getElementById('adminPin').value = '';
    renderReports();
  } else {
    alert('Sai mã PIN!');
  }
}

function toggleChangePin() {
  const box = document.getElementById('change-pin-box');
  box.classList.toggle('hidden');
  document.getElementById('oldPinInput').value = '';
  document.getElementById('newPinInput').value = '';
  document.getElementById('confirmPinInput').value = '';
}

function saveNewPin() {
  const oldPin = document.getElementById('oldPinInput').value.trim();
  const newPin = document.getElementById('newPinInput').value.trim();
  const confirmPin = document.getElementById('confirmPinInput').value.trim();

  if (oldPin !== getSavedPin()) { alert('❌ Mã PIN hiện tại không đúng!'); return; }
  if (newPin.length < 4) { alert('⚠️ Mã PIN mới phải có ít nhất 4 ký tự!'); return; }
  if (newPin !== confirmPin) { alert('❌ Nhập lại mã PIN mới chưa khớp!'); return; }

  localStorage.setItem('thvl_admin_pin', newPin);
  alert('✅ Đã đổi mã PIN quản lý thành công!');
  toggleChangePin();
}

function requestNotifPermission() {
  if (!("Notification" in window)) {
    alert("Trình duyệt này chưa hỗ trợ thông báo đẩy.");
    return;
  }
  Notification.requestPermission().then(permission => {
    if (permission === "granted") alert("✅ Đã bật cảnh báo sự cố trên điện thoại!");
  });
}

function triggerEmergencyAlert(report) {
  if ("Notification" in window && Notification.permission === "granted") {
    new Notification("🚨 CẢNH BÁO SỰ CỐ THIẾT BỊ - THVL", {
      body: `${report.name} (${report.roles}) báo KHÔNG ỔN ĐỊNH ở ca ${report.program}: ${report.issue}`,
      vibrate: [300, 100, 300, 100, 300]
    });
  }
}

function collectMatrixData(inputName) {
  let result = [];
  document.querySelectorAll(`input[name="${inputName}"]:checked`).forEach(cb => {
    result.push(`${cb.dataset.prog}: ${cb.value}`);
  });
  return result.join(' | ');
}

document.getElementById('reportForm').addEventListener('submit', function(e) {
  e.preventDefault();

  const name = document.getElementById('staffName').value;
  const shiftTime = document.getElementById('shiftTime').value;
  const roles = getSelectedRoles();
  const status = document.querySelector('input[name="status"]:checked').value;
  const issue = status === 'Không ổn định' ? document.getElementById('issueDetail').value.trim() : '';

  let program = document.querySelector('input[name="program"]:checked').value;
  if (program === 'Khác') {
    program = document.getElementById('progOtherText').value.trim() || 'Ca khác';
  }

  const isGroupA = roles.some(r => GROUP_A_ROLES.includes(r));
  let fileTime = '';
  let scriptTime = '';
  let rating = '';
  let finalReport = '';

  if (isGroupA) {
    fileTime = collectMatrixData('fileSang');
    scriptTime = collectMatrixData('kbSang');
    const ratingEl = document.querySelector('input[name="ratingGroupA"]:checked');
    rating = ratingEl ? ratingEl.value : '';
    finalReport = document.getElementById('finalSummaryGroupA').value.trim();
  } else {
    finalReport = document.getElementById('finalSummaryOther').value.trim();
  }

  const now = new Date();
  const timestamp = now.toLocaleString('vi-VN');

  const newReport = {
    id: Date.now(),
    timestamp,
    name,
    shiftTime,
    roles: roles.join(', '),
    status,
    issue,
    program,
    fileTime,
    scriptTime,
    rating,
    finalReport
  };

  let reports = JSON.parse(localStorage.getItem('thvl_reports') || '[]');
  reports.unshift(newReport);
  localStorage.setItem('thvl_reports', JSON.stringify(reports));

  if (status === 'Không ổn định') {
    triggerEmergencyAlert(newReport);
    alert('⚠️ ĐÃ GỬI BÁO CÁO SỰ CỐ KHẨN CẤP!');
  } else {
    alert('✅ Hoàn thành báo cáo ca trực!');
  }

  this.reset();
  toggleIssue(false);
  backToPage1();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  document.getElementById('shiftTime').value = `${hh}:${mm}`;
});

function renderReports() {
  const reports = JSON.parse(localStorage.getItem('thvl_reports') || '[]');
  document.getElementById('totalCount').innerText = reports.length;
  const container = document.getElementById('reportList');
  
  if (reports.length === 0) {
    container.innerHTML = '<p style="text-align:center; color:#6b7280; font-size:14px;">Chưa có dữ liệu điểm danh nào.</p>';
    return;
  }

  const sorted = [...reports].sort((a, b) => (b.status === 'Không ổn định') - (a.status === 'Không ổn định'));

  container.innerHTML = sorted.map(r => {
    const isErr = r.status === 'Không ổn định';
    return `
      <div class="log-card ${isErr ? 'alert' : ''}">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
          <strong style="font-size:16px;">${r.name}</strong>
          <span class="badge ${isErr ? 'badge-err' : 'badge-ok'}">${r.status}</span>
        </div>
        <div style="font-size:13px; color:#374151; line-height:1.5;">
          <div>🛠 <b>Vị trí:</b> ${r.roles}</div>
          <div>📺 <b>Ca trực:</b> ${r.program}</div>
          <div>⏰ <b>Vào ca:</b> ${r.shiftTime} <span style="color:#6b7280; font-size:11px;">(${r.timestamp})</span></div>
          ${isErr ? `<div style="margin-top:6px; padding:8px; background:#ffe3e3; border-radius:6px; color:#9b0000;"><b>🚨 Sự cố đầu ca:</b> ${r.issue}</div>` : ''}
          ${r.fileTime ? `<div>📂 <b>Nhận file:</b> ${r.fileTime}</div>` : ''}
          ${r.scriptTime ? `<div>📄 <b>Nhận kịch bản:</b> ${r.scriptTime}</div>` : ''}
          ${r.rating ? `<div>⭐ <b>Đánh giá tiến độ:</b> ${r.rating}</div>` : ''}
          ${r.finalReport ? `<div style="margin-top:4px; padding-top:4px; border-top:1px dashed #e5e7eb;">📝 <b>Báo cáo toàn ca:</b> ${r.finalReport}</div>` : ''}
        </div>
      </div>
    `;
  }).join('');
}

function exportToExcel() {
  const reports = JSON.parse(localStorage.getItem('thvl_reports') || '[]');
  if (reports.length === 0) {
    alert('Chưa có dữ liệu để xuất!');
    return;
  }

  let csv = '\uFEFFThời gian nộp,Tên nhân sự,Giờ vào ca,Vị trí đảm nhiệm,Tình trạng đầu ca,Chi tiết sự cố đầu ca,Ca trực tiếp,Thời gian nhận file,Thời gian nhận kịch bản,Đánh giá tiến độ,Báo cáo toàn ca\n';
  reports.forEach(r => {
    const row = [
      r.timestamp, r.name, r.shiftTime, r.roles, r.status, r.issue, r.program,
      r.fileTime || '', r.scriptTime || '', r.rating || '', r.finalReport || ''
    ].map(val => `"${String(val).replace(/"/g, '""')}"`).join(',');
    csv += row + '\n';
  });

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const today = new Date().toISOString().slice(0, 10);
  link.href = url;
  link.download = `Bao_Cao_Ca_Truc_THVL_${today}.csv`;
  link.click();
}

function syncGoogleSheets() {
  alert('Tính năng đẩy online sang Google Sheets đang ở chế độ chờ. Mày có thể dùng nút "XUẤT FILE EXCEL" ngay phía trên để tải file về mở bằng Excel/Google Sheets nhé!');
}
