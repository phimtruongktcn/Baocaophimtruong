if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js');
}

function getSavedPin() {
  return localStorage.getItem('thvl_admin_pin') || '1234';
}

// Danh sách chương trình cho Trang 2.1 (Ca sáng)
const MORNING_PROGRAMS = [
  "Chào buổi sáng",
  "Nhịp sống thể thao",
  "Người đưa tin 24H trong nước",
  "Người đưa tin 24H quốc tế"
];

// Danh sách chương trình cho Trang 2.2 (Ca trưa)
const NOON_PROGRAMS = [
  "Bản tin trưa",
  "Người đưa tin 24H trong nước",
  "Người đưa tin 24H quốc tế"
];

// Danh sách chương trình cho Trang 2.4 (Thời sự)
const THOI_SU_PROGRAMS = [
  "Tin trong nước",
  "Tin quốc tế"
];

const TIME_SLOTS = [
  "Trước 30-20 phút",
  "Trước 20-10 phút",
  "Trước 10-5 phút",
  "Trước 5-1 phút",
  "Sau khi lên sóng"
];

function buildMatrixTable(tbodyId, prefix, programList) {
  const tbody = document.getElementById(tbodyId);
  tbody.innerHTML = programList.map((prog) => {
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
  const programRadio = document.querySelector('input[name="program"]:checked');

  if (!name) { alert('Vui lòng chọn Tên người nộp báo cáo!'); return; }
  if (!shiftTime) { alert('Vui lòng chọn Thời gian vào ca trực!'); return; }
  if (roles.length === 0) { alert('Vui lòng chọn ít nhất 1 Vị trí đảm nhiệm!'); return; }
  if (status === 'Không ổn định' && !issue) { alert('Vui lòng nêu rõ tình trạng sự cố ở Câu 5!'); return; }
  if (!programRadio) { alert('Vui lòng chọn Ca trực tiếp ở Câu 6!'); return; }

  const selectedProgram = programRadio.value;
  const isMorning = selectedProgram === "Chào buổi sáng - Nhịp sống thể thao - Người đưa tin 24H";
  const isNoon = selectedProgram === "Bản tin trưa - Người đưa tin 24H";
  const isTinNhanh = selectedProgram === "Tin nhanh 24H";
  const isThoiSu = selectedProgram === "Thời sự";

  document.getElementById('form-page-1').classList.add('hidden');
  document.getElementById('form-page-2').classList.remove('hidden');

  const matrixSection = document.getElementById('page2-matrix-section');
  const tinNhanhSection = document.getElementById('page2-tinnhanh-section');
  const otherSection = document.getElementById('page2-other-placeholder');

  // Ẩn tất cả section trang 2 trước khi bật đúng nhánh
  matrixSection.classList.add('hidden');
  tinNhanhSection.classList.add('hidden');
  otherSection.classList.add('hidden');
  document.getElementById('finalSummaryMain').removeAttribute('required');
  document.getElementById('finalSummaryTinNhanh').removeAttribute('required');
  document.getElementById('finalSummaryOther').removeAttribute('required');

  if (isMorning || isNoon || isThoiSu) {
    matrixSection.classList.remove('hidden');
    document.getElementById('finalSummaryMain').setAttribute('required', 'true');

    if (isMorning) {
      // Trang 2.1: Ca trực sáng
      document.getElementById('page2-badge').innerText = "Trang 2.1 / 2 — Ca trực sáng";
      document.getElementById('title-file').innerText = "1. Thời gian nhận được file ca trực sáng";
      document.getElementById('note-file').innerText = "Ghi chú: Bỏ qua mục này đối với vị trí Đạo diễn, Kỹ thuật âm thanh - ánh sáng và Quay phim";
      document.getElementById('title-kb').innerText = "2. Thời gian nhận được kịch bản ca trực sáng";
      buildMatrixTable('matrix-file-body', 'fileMatrix', MORNING_PROGRAMS);
      buildMatrixTable('matrix-kb-body', 'kbMatrix', MORNING_PROGRAMS);
    } else if (isNoon) {
      // Trang 2.2: Ca trực trưa
      document.getElementById('page2-badge').innerText = "Trang 2.2 / 2 — Ca trực trưa";
      document.getElementById('title-file').innerText = "1. Thời gian nhận được file ca trực trưa";
      document.getElementById('note-file').innerText = "Ghi chú: Bỏ qua mục này đối với vị trí Kỹ thuật âm thanh - ánh sáng và Quay phim";
      document.getElementById('title-kb').innerText = "2. Thời gian nhận được kịch bản ca trực trưa";
      buildMatrixTable('matrix-file-body', 'fileMatrix', NOON_PROGRAMS);
      buildMatrixTable('matrix-kb-body', 'kbMatrix', NOON_PROGRAMS);
    } else {
      // Trang 2.4: Thời sự
      document.getElementById('page2-badge').innerText = "Trang 2.4 / 2 — Chương trình Thời sự";
      document.getElementById('title-file').innerText = "1. Thời gian nhận được file chương trình Thời sự";
      document.getElementById('note-file').innerText = "Ghi chú: Bỏ qua mục này đối với vị trí Kỹ thuật âm thanh - ánh sáng và Quay phim";
      document.getElementById('title-kb').innerText = "2. Thời gian nhận được kịch bản chương trình Thời sự";
      buildMatrixTable('matrix-file-body', 'fileMatrix', THOI_SU_PROGRAMS);
      buildMatrixTable('matrix-kb-body', 'kbMatrix', THOI_SU_PROGRAMS);
    }
  } else if (isTinNhanh) {
    // Trang 2.3: Tin nhanh 24H
    tinNhanhSection.classList.remove('hidden');
    document.getElementById('page2-badge').innerText = "Trang 2.3 / 2 — Tin nhanh 24H";
    document.getElementById('finalSummaryTinNhanh').setAttribute('required', 'true');
  } else {
    // Mục Khác
    otherSection.classList.remove('hidden');
    document.getElementById('page2-badge').innerText = "Trang 2 / 2 — Báo cáo chi tiết ca trực";
    document.getElementById('finalSummaryOther').setAttribute('required', 'true');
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

  const selectedProgram = document.querySelector('input[name="program"]:checked').value;
  let program = selectedProgram;
  if (program === 'Khác') {
    program = document.getElementById('progOtherText').value.trim() || 'Ca khác';
  }

  const isMatrixProgram = (selectedProgram === "Chào buổi sáng - Nhịp sống thể thao - Người đưa tin 24H") ||
                          (selectedProgram === "Bản tin trưa - Người đưa tin 24H") ||
                          (selectedProgram === "Thời sự");
  const isTinNhanh = (selectedProgram === "Tin nhanh 24H");

  let fileTime = '';
  let scriptTime = '';
  let rating = '';
  let finalReport = '';

  if (isMatrixProgram) {
    fileTime = collectMatrixData('fileMatrix');
    scriptTime = collectMatrixData('kbMatrix');
    const ratingEl = document.querySelector('input[name="ratingMatrix"]:checked');
    rating = ratingEl ? ratingEl.value : '';
    finalReport = document.getElementById('finalSummaryMain').value.trim();
  } else if (isTinNhanh) {
    fileTime = document.getElementById('tnFileTime').value;
    scriptTime = document.getElementById('tnScriptTime').value;
    const ratingEl = document.querySelector('input[name="ratingTinNhanh"]:checked');
    rating = ratingEl ? ratingEl.value : '';
    finalReport = document.getElementById('finalSummaryTinNhanh').value.trim();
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
