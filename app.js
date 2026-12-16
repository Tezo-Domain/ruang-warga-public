const today = new Date();
const todayDate = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long", year: "numeric" }).format(today);
const currentPeriod = new Intl.DateTimeFormat("id-ID", { month: "long", year: "numeric" }).format(today);

const announcements = [
  {
    title: "Kerja bakti lingkungan",
    date: todayDate,
    text: "Mari bersama menjaga lingkungan kita tetap bersih. Berkumpul di pos RT, jangan lupa membawa alat kebersihan.",
    tag: "Kegiatan",
    icon: "✦"
  },
  {
    title: "Jadwal ronda minggu ini",
    date: todayDate,
    text: "Jadwal ronda untuk kelompok B sudah tersedia. Silakan cek papan informasi di pos keamanan.",
    tag: "Informasi",
    icon: "⌂"
  },
  {
    title: "Pemadaman listrik terjadwal",
    date: todayDate,
    text: "Informasi dari PLN: pemeliharaan jaringan di area kita pukul 09.00–12.00 WIB.",
    tag: "Penting",
    icon: "!"
  }
];

const main = document.querySelector("#app-main");
const toast = document.querySelector("#toast");
const storageKeys = {
  reports: "ruang-warga-reports",
  members: "ruang-warga-members",
  reminders: "ruang-warga-reminders",
  activities: "ruang-warga-activities"
};
let currentPage = "home";
let toastTimer;

function getReports() {
  try {
    const stored = JSON.parse(localStorage.getItem(storageKeys.reports) || "[]");
    return Array.isArray(stored) ? stored : [];
  } catch {
    return [];
  }
}

function getStoredList(key) {
  try {
    const stored = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(stored) ? stored : [];
  } catch {
    return [];
  }
}

function getMembers() {
  return getStoredList(storageKeys.members);
}

function getReminders() {
  return getStoredList(storageKeys.reminders);
}

function getActivities() {
  return getStoredList(storageKeys.activities)
    .sort((a, b) => `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`));
}

function formatCurrency(amount) {
  return `Rp${new Intl.NumberFormat("id-ID").format(amount)}`;
}

function makeId() {
  return globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function formatDate(value) {
  const [year, month, day] = value.split("-").map(Number);
  return new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long", year: "numeric" })
    .format(new Date(year, month - 1, day));
}

function dateInputValue(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
}

function announcementCard(item) {
  return `
    <article class="announcement-card">
      <div class="announcement-head">
        <span class="announcement-icon" aria-hidden="true">${item.icon}</span>
        <div><h3>${escapeHtml(item.title)}</h3><span class="announcement-meta">${escapeHtml(item.date)}</span></div>
        <span class="announcement-tag ${item.tag === "Informasi" ? "tag-info" : ""}">${escapeHtml(item.tag)}</span>
      </div>
      <p>${escapeHtml(item.text)}</p>
    </article>`;
}

function activityCard(activity) {
  return `
    <article class="activity-card">
      <div class="activity-date" aria-hidden="true"><strong>${escapeHtml(activity.date.split("-")[2])}</strong><span>${escapeHtml(new Intl.DateTimeFormat("id-ID", { month: "short" }).format(new Date(`${activity.date}T12:00:00`)))}</span></div>
      <div class="activity-content">
        <div class="activity-meta">${escapeHtml(formatDate(activity.date))} · ${escapeHtml(activity.time)} WIB</div>
        <h3>${escapeHtml(activity.title)}</h3>
        <div class="activity-location">${escapeHtml(activity.location)}</div>
        ${activity.description ? `<p>${escapeHtml(activity.description)}</p>` : ""}
      </div>
    </article>`;
}

function homePage() {
  const members = getMembers();
  const totalDues = members.reduce((total, member) => total + Number(member.amount || 0), 0);
  const reminders = getReminders().filter((reminder) => !reminder.done);
  const activities = getActivities();
  const newsCards = [
    ...activities.slice(0, 2).map(activityCard),
    ...announcements.slice(0, Math.max(0, 2 - activities.length)).map((item) => announcementCard(item))
  ];
  return `
    <section class="page">
      <div class="greeting">
        <span class="eyebrow">SELAMAT DATANG 👋</span>
        <h1>Halo, Warga RT 03!</h1>
        <p>Senang bertemu lagi di lingkungan kita.</p>
      </div>

      <section class="dues-card" aria-label="Status iuran bulan ini">
        <div class="dues-card-top"><span class="eyebrow">TOTAL IURAN ${escapeHtml(currentPeriod.toLocaleUpperCase("id-ID"))}</span><span class="status-pill">${members.length} warga</span></div>
        <div class="dues-amount">${formatCurrency(totalDues)}</div>
        <div class="dues-caption">${members.length ? "Total nominal bulanan dari warga yang terdaftar." : "Tambahkan nama warga dan nominal iurannya."}</div>
        <div class="dues-card-footer"><span class="due-date">${reminders.length ? `${reminders.length} pengingat aktif` : "Data tersimpan di perangkat ini"}</span><button class="button button-light" type="button" data-page="dues">Kelola iuran <span aria-hidden="true">→</span></button></div>
      </section>

      <div class="section-heading"><h2>Akses cepat</h2></div>
      <div class="shortcut-grid">
        <button class="shortcut" type="button" data-page="dues"><span class="shortcut-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18m-13 5h4"/></svg></span><span>Iuran saya</span></button>
        <button class="shortcut" type="button" data-page="reports"><span class="shortcut-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z"/><path d="m9 12 2 2 4-4"/></svg></span><span>Lapor warga</span></button>
        <button class="shortcut" type="button" data-page="announcements"><span class="shortcut-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 14V9a2 2 0 0 1 2-2h3l8-4v17l-8-4H6a2 2 0 0 1-2-2Z"/></svg></span><span>Pengumuman</span></button>
      </div>

      <div class="section-heading"><h2>Kegiatan & kabar</h2><button class="text-button" type="button" data-page="announcements">Lihat semua</button></div>
      ${newsCards.join("")}
    </section>`;
}

function duesPage() {
  const members = getMembers();
  const paidMembers = members.filter((member) => member.paidPeriod === currentPeriod);
  const paidTotal = paidMembers.reduce((total, member) => total + Number(member.amount || 0), 0);
  const reminders = getReminders().sort((a, b) => a.date.localeCompare(b.date));
  const todayValue = dateInputValue(today);
  const paidRows = paidMembers.map((member, index) => `
    <tr>
      <td>${index + 1}</td>
      <td>${escapeHtml(member.name)}</td>
      <td>${formatCurrency(Number(member.amount))}</td>
      <td>Lunas</td>
    </tr>`).join("");
  const memberOptions = members.map((member) => `<option value="${escapeHtml(member.id)}">${escapeHtml(member.name)}</option>`).join("");
  const memberCards = members.map((member) => {
    const isPaid = member.paidPeriod === currentPeriod;
    return `
      <article class="resident-card">
        <div class="resident-card-head">
          <div class="resident-avatar" aria-hidden="true">${escapeHtml(member.name.trim().charAt(0).toUpperCase())}</div>
          <div class="resident-info"><h3>${escapeHtml(member.name)}</h3><span>${isPaid ? "Iuran bulan ini lunas" : "Belum lunas bulan ini"}</span></div>
          <strong class="resident-amount">${formatCurrency(Number(member.amount))}</strong>
        </div>
        <button class="button ${isPaid ? "button-quiet" : "button-primary"} button-block resident-toggle" type="button" data-action="toggle-payment" data-id="${escapeHtml(member.id)}">${isPaid ? "Tandai belum lunas" : "Tandai lunas"}</button>
      </article>`;
  }).join("");
  const reminderCards = reminders.map((reminder) => `
    <article class="reminder-card ${reminder.done ? "is-done" : ""}">
      <div class="reminder-card-head">
        <div class="reminder-icon" aria-hidden="true">${reminder.done ? "✓" : "◷"}</div>
        <div class="resident-info"><h3>${escapeHtml(reminder.name)}</h3><span>${escapeHtml(formatDate(reminder.date))}</span></div>
        ${reminder.done ? `<span class="reminder-done-label">Selesai</span>` : `<button class="text-button" type="button" data-action="complete-reminder" data-id="${escapeHtml(reminder.id)}">Selesai</button>`}
      </div>
      <p>${escapeHtml(reminder.message)}</p>
    </article>`).join("");
  return `
    <section class="page">
      <div class="page-title"><span class="eyebrow">KEUANGAN WARGA</span><h1>Iuran warga</h1><p>Catat nama warga, nominal iuran, status pembayaran, dan pengingat.</p></div>
      <form class="form-card" id="member-form">
        <h2>Tambah warga</h2>
        <div class="form-group"><label class="field-label" for="member-name">Nama warga</label><input class="input-control" id="member-name" name="name" placeholder="Contoh: Budi Santoso" maxlength="80" autocomplete="name" required></div>
        <div class="form-group"><label class="field-label" for="member-amount">Iuran per bulan (Rp)</label><input class="input-control" id="member-amount" name="amount" type="number" min="0" max="100000000" step="1000" inputmode="numeric" placeholder="Contoh: 50000" required></div>
        <button class="button button-primary button-block" type="submit">Simpan warga</button>
      </form>

      <div class="section-heading"><h2>Daftar warga</h2><span class="list-count">${members.length}</span></div>
      ${members.length ? `<div class="resident-list">${memberCards}</div>` : `<div class="empty-state"><div class="empty-icon" aria-hidden="true">⌂</div>Belum ada warga. Tambahkan nama dan nominal iuran untuk mulai mencatat.</div>`}
      <button class="button button-primary button-block print-trigger" type="button" data-action="print-paid" ${paidMembers.length ? "" : "disabled"}>Cetak rekap warga lunas (${paidMembers.length})</button>
      <section class="print-sheet" aria-label="Rekap iuran warga lunas">
        <h1>REKAP IURAN WARGA</h1>
        <h2>Warga RT 03</h2>
        <p>Periode: ${escapeHtml(currentPeriod)}</p>
        <table>
          <thead><tr><th>No.</th><th>Nama warga</th><th>Nominal</th><th>Status</th></tr></thead>
          <tbody>${paidRows || `<tr><td colspan="4">Belum ada warga yang lunas.</td></tr>`}</tbody>
          <tfoot><tr><th colspan="2">Total (${paidMembers.length} warga)</th><th>${formatCurrency(paidTotal)}</th><th></th></tr></tfoot>
        </table>
        <p class="print-date">Dicetak: ${escapeHtml(todayDate)}</p>
        <div class="print-signatures">
          <div>Ketua RT 03<br><br><br>(________________)</div>
          <div>Bendahara<br><br><br>(________________)</div>
        </div>
      </section>

      <div class="section-heading reminder-section-heading"><h2>Buat pengingat</h2></div>
      ${members.length ? `
        <form class="form-card" id="reminder-form">
          <div class="form-group"><label class="field-label" for="reminder-member">Nama warga</label><select class="input-control" id="reminder-member" name="memberId" required><option value="" selected disabled>Pilih warga</option>${memberOptions}</select></div>
          <div class="form-group"><label class="field-label" for="reminder-date">Tanggal pengingat</label><input class="input-control" id="reminder-date" name="date" type="date" min="${todayValue}" value="${todayValue}" required></div>
          <div class="form-group"><label class="field-label" for="reminder-message">Pesan pengingat</label><input class="input-control" id="reminder-message" name="message" maxlength="160" value="Mohon ingat iuran bulan ${escapeHtml(currentPeriod)}." required></div>
          <button class="button button-primary button-block" type="submit">Simpan pengingat</button>
          <p class="helper-text">Pengingat tersimpan dan ditampilkan di aplikasi ini; tidak mengirim notifikasi ke perangkat warga.</p>
        </form>` : `<div class="empty-state">Tambahkan warga terlebih dahulu untuk membuat pengingat.</div>`}

      <div class="section-heading"><h2>Daftar pengingat</h2><span class="list-count">${reminders.filter((reminder) => !reminder.done).length}</span></div>
      ${reminders.length ? `<div class="reminder-list">${reminderCards}</div>` : `<div class="empty-state">Belum ada pengingat tersimpan.</div>`}
    </section>`;
}

function announcementsPage() {
  const activities = getActivities();
  const todayValue = dateInputValue(today);
  return `
    <section class="page">
      <div class="page-title"><span class="eyebrow">DARI PENGURUS RT</span><h1>Kegiatan warga</h1><p>Catat kegiatan lingkungan dan bagikan informasinya di aplikasi.</p></div>
      <form class="form-card" id="activity-form">
        <h2>Tambah kegiatan</h2>
        <div class="form-group"><label class="field-label" for="activity-title">Nama kegiatan</label><input class="input-control" id="activity-title" name="title" placeholder="Contoh: Kerja bakti lingkungan" maxlength="100" required></div>
        <div class="form-row">
          <div class="form-group"><label class="field-label" for="activity-date">Tanggal</label><input class="input-control" id="activity-date" name="date" type="date" min="${todayValue}" value="${todayValue}" required></div>
          <div class="form-group"><label class="field-label" for="activity-time">Waktu</label><input class="input-control" id="activity-time" name="time" type="time" value="07:00" required></div>
        </div>
        <div class="form-group"><label class="field-label" for="activity-location">Lokasi</label><input class="input-control" id="activity-location" name="location" placeholder="Contoh: Pos RT 03" maxlength="100" required></div>
        <div class="form-group"><label class="field-label" for="activity-description">Keterangan (opsional)</label><textarea class="input-control" id="activity-description" name="description" placeholder="Tambahkan detail atau perlengkapan yang perlu dibawa..." maxlength="500"></textarea></div>
        <button class="button button-primary button-block" type="submit">Simpan kegiatan</button>
        <p class="helper-text">Kegiatan tersimpan di perangkat ini dan tampil di beranda.</p>
      </form>

      <div class="section-heading"><h2>Daftar kegiatan</h2><span class="list-count">${activities.length}</span></div>
      ${activities.length ? `<div class="activity-list">${activities.map(activityCard).join("")}</div>` : `<div class="empty-state">Belum ada kegiatan. Tambahkan kegiatan warga menggunakan formulir di atas.</div>`}

      <div class="section-heading"><h2>Pengumuman</h2></div>
      ${announcements.map((item) => announcementCard(item)).join("")}
    </section>`;
}

function reportCard(report) {
  return `
    <article class="report-card">
      <div class="report-card-head"><h3>${escapeHtml(report.category)}</h3><span class="report-status">Diterima</span></div>
      <p><strong>${escapeHtml(report.location)}</strong> · ${escapeHtml(report.date)}</p>
      <p>${escapeHtml(report.description)}</p>
    </article>`;
}

function reportsPage() {
  const reports = getReports();
  return `
    <section class="page">
      <div class="page-title"><span class="eyebrow">SUARA WARGA</span><h1>Lapor lingkungan</h1><p>Sampaikan kendala atau masukan kepada pengurus RT.</p></div>
      <form class="form-card" id="report-form">
        <div class="form-group"><label class="field-label" for="report-category">Kategori laporan</label><select class="input-control" id="report-category" name="category" required><option value="" selected disabled>Pilih kategori</option><option>Jalan & fasilitas umum</option><option>Kebersihan</option><option>Keamanan</option><option>Lainnya</option></select></div>
        <div class="form-group"><label class="field-label" for="report-location">Lokasi</label><input class="input-control" id="report-location" name="location" placeholder="Contoh: Jalan Melati dekat pos RT" maxlength="80" required></div>
        <div class="form-group"><label class="field-label" for="report-description">Ceritakan laporan Anda</label><textarea class="input-control" id="report-description" name="description" placeholder="Jelaskan masalah atau masukan secara singkat..." maxlength="500" required></textarea><p class="helper-text">Laporan tersimpan di perangkat ini dalam mode prototipe.</p></div>
        <button class="button button-primary button-block" type="submit">Kirim laporan <span aria-hidden="true">→</span></button>
      </form>
      <h2 class="list-title">Laporan saya</h2>
      ${reports.length ? reports.map(reportCard).join("") : `<div class="empty-state"><div class="empty-icon" aria-hidden="true">✦</div>Belum ada laporan. Masukan Anda membantu lingkungan jadi lebih baik.</div>`}
    </section>`;
}

const pages = { home: homePage, dues: duesPage, announcements: announcementsPage, reports: reportsPage };

function render(page = currentPage) {
  currentPage = pages[page] ? page : "home";
  main.innerHTML = pages[currentPage]();
  document.querySelectorAll(".nav-item").forEach((item) => {
    const active = item.dataset.page === currentPage;
    item.classList.toggle("is-active", active);
    if (active) item.setAttribute("aria-current", "page");
    else item.removeAttribute("aria-current");
  });
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("is-visible");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 2800);
}

document.addEventListener("click", (event) => {
  const pageButton = event.target.closest("[data-page]");
  if (pageButton) {
    event.preventDefault();
    render(pageButton.dataset.page);
    return;
  }
  const printButton = event.target.closest("[data-action='print-paid']");
  if (printButton) {
    if (window.Android && typeof window.Android.printPage === "function") {
      window.Android.printPage();
    } else {
      window.print();
    }
    return;
  }
  const paymentButton = event.target.closest("[data-action='toggle-payment']");
  if (paymentButton) {
    const members = getMembers();
    const member = members.find((item) => item.id === paymentButton.dataset.id);
    if (!member) return;
    member.paidPeriod = member.paidPeriod === currentPeriod ? null : currentPeriod;
    localStorage.setItem(storageKeys.members, JSON.stringify(members));
    render("dues");
    showToast(member.paidPeriod ? `${member.name} ditandai lunas.` : `${member.name} ditandai belum lunas.`);
    return;
  }
  const reminderButton = event.target.closest("[data-action='complete-reminder']");
  if (reminderButton) {
    const reminders = getReminders();
    const reminder = reminders.find((item) => item.id === reminderButton.dataset.id);
    if (!reminder) return;
    reminder.done = true;
    localStorage.setItem(storageKeys.reminders, JSON.stringify(reminders));
    render("dues");
    showToast("Pengingat ditandai selesai.");
  }
});

document.addEventListener("submit", (event) => {
  const formId = event.target.id;
  if (!["report-form", "member-form", "reminder-form", "activity-form"].includes(formId)) return;
  event.preventDefault();
  const values = new FormData(event.target);
  if (formId === "activity-form") {
    const activities = getStoredList(storageKeys.activities);
    activities.push({
      id: makeId(),
      title: values.get("title").trim(),
      date: values.get("date"),
      time: values.get("time"),
      location: values.get("location").trim(),
      description: values.get("description").trim()
    });
    localStorage.setItem(storageKeys.activities, JSON.stringify(activities));
    render("announcements");
    showToast("Kegiatan warga berhasil disimpan.");
    return;
  }
  if (formId === "member-form") {
    const name = values.get("name").trim();
    const members = getMembers();
    if (members.some((member) => member.name.toLocaleLowerCase("id-ID") === name.toLocaleLowerCase("id-ID"))) {
      showToast("Nama warga tersebut sudah terdaftar.");
      return;
    }
    members.push({ id: makeId(), name, amount: Number(values.get("amount")), paidPeriod: null });
    localStorage.setItem(storageKeys.members, JSON.stringify(members));
    render("dues");
    showToast(`${name} berhasil ditambahkan.`);
    return;
  }
  if (formId === "reminder-form") {
    const members = getMembers();
    const member = members.find((item) => item.id === values.get("memberId"));
    if (!member) {
      showToast("Pilih warga yang terdaftar.");
      return;
    }
    const reminders = getReminders();
    reminders.push({
      id: makeId(),
      memberId: member.id,
      name: member.name,
      date: values.get("date"),
      message: values.get("message").trim(),
      done: false
    });
    localStorage.setItem(storageKeys.reminders, JSON.stringify(reminders));
    render("dues");
    showToast(`Pengingat untuk ${member.name} berhasil disimpan.`);
    return;
  }
  const reports = getReports();
  reports.unshift({
    category: values.get("category"),
    location: values.get("location").trim(),
    description: values.get("description").trim(),
    date: todayDate
  });
  localStorage.setItem(storageKeys.reports, JSON.stringify(reports));
  render("reports");
  showToast("Laporan berhasil disimpan di perangkat ini.");
});

if ("serviceWorker" in navigator && location.protocol !== "file:") {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js", { updateViaCache: "none" }).then((registration) => registration.update()).catch((error) => {
      console.error("Service worker registration failed:", error);
    });
  });
}

render();
