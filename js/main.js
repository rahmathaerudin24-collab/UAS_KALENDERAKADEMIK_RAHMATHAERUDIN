// ===== JavaScript murni: variabel, array, fungsi, perulangan, DOM, event =====
const STORAGE_KEY = "agendaSaya";
let agenda = JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; // array penampung data

const form = document.getElementById("agendaForm");
const tbody = document.getElementById("agendaBody");

function formatTanggal(iso) {
  const bulan = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "Mei",
    "Jun",
    "Jul",
    "Agu",
    "Sep",
    "Okt",
    "Nov",
    "Des",
  ];
  const [y, m, d] = iso.split("-");
  return parseInt(d, 10) + " " + bulan[parseInt(m, 10) - 1] + " " + y;
}

function showToast(text, isError) {
  const t = document.getElementById("toast");
  t.textContent = text;
  t.className = "toast" + (isError ? " err" : "");
  t.style.display = "block";
  setTimeout(() => {
    t.style.display = "none";
  }, 2500);
}

// Validasi: mengembalikan array pesan error spesifik
function validasi(data) {
  const errors = [];
  const emailRe = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/;
  const telpRe = /^(\+62|62|0)8[1-9][0-9]{7,10}$/;

  if (data.nama === "") errors.push("Nama wajib diisi.");
  else if (data.nama.length < 3) errors.push("Nama minimal 3 karakter.");

  if (data.email === "") errors.push("Email wajib diisi.");
  else if (!emailRe.test(data.email))
    errors.push("Format email tidak valid (contoh: nama@email.com).");

  if (data.telp === "") errors.push("Nomor telepon wajib diisi.");
  else if (!telpRe.test(data.telp))
    errors.push("Nomor telepon harus diawali 08/+628/628 dan 10–13 digit.");

  if (data.judul === "") errors.push("Judul agenda wajib diisi.");
  if (data.kategori === "") errors.push("Kategori wajib dipilih.");
  if (data.tanggal === "") errors.push("Tanggal wajib diisi.");
  return errors;
}

function simpan() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(agenda));
}

function render() {
  tbody.innerHTML = "";
  let nomor = 0;
  for (let i = 0; i < agenda.length; i++) {
    if (!agenda[i]) continue; // lewati data kosong
    nomor++;
    const tr = document.createElement("tr");
    tr.innerHTML =
      "<td>" +
      nomor +
      "</td><td>" +
      agenda[i].judul +
      "<br><small>" +
      agenda[i].nama +
      " · " +
      agenda[i].telp +
      "</small></td>" +
      '<td><span class="badge">' +
      agenda[i].kategori +
      "</span></td>" +
      "<td>" +
      formatTanggal(agenda[i].tanggal) +
      "</td>" +
      '<td><button class="del" data-id="' +
      agenda[i].id +
      '">Hapus</button></td>';
    tbody.appendChild(tr);
  }
  document.getElementById("emptyMsg").style.display =
    nomor === 0 ? "block" : "none";
  document.getElementById("statMine").textContent = nomor;
  document.getElementById("statNext").textContent = agendaTerdekat();
}

function agendaTerdekat() {
  const hariIni = new Date().toISOString().split("T")[0];
  const urut = agenda
    .slice()
    .sort((a, b) => a.tanggal.localeCompare(b.tanggal));
  for (const a of urut) {
    if (a.tanggal >= hariIni) return formatTanggal(a.tanggal); // keluar dari loop saat ketemu
  }
  return "-";
}

form.addEventListener("submit", function (e) {
  e.preventDefault();
  const data = {
    id: Date.now(),
    nama: document.getElementById("nama").value.trim(),
    email: document.getElementById("email").value.trim(),
    telp: document.getElementById("telp").value.trim(),
    judul: document.getElementById("judul").value.trim(),
    kategori: document.getElementById("kategori").value,
    tanggal: document.getElementById("tanggal").value,
    ket: document.getElementById("ket").value.trim(),
  };
  const errors = validasi(data);
  const list = document.getElementById("errors");
  list.innerHTML = "";

  if (errors.length > 0) {
    errors.forEach((msg) => {
      const li = document.createElement("li");
      li.textContent = msg;
      list.appendChild(li);
    });
    showToast("Data belum valid, periksa kembali.", true);
    return;
  }
  agenda.push(data);
  simpan();
  render();
  form.reset();
  document.getElementById("counter").textContent = "0/100";
  showToast('Agenda "' + data.judul + '" berhasil disimpan!');
});

// Hapus data (event delegation)
tbody.addEventListener("click", function (e) {
  if (!e.target.classList.contains("del")) return;
  const id = Number(e.target.dataset.id);
  if (!confirm("Hapus agenda ini?")) return;
  agenda = agenda.filter((a) => a.id !== id);
  simpan();
  render();
  showToast("Agenda dihapus.");
});

// Event input: penghitung karakter keterangan
document.getElementById("ket").addEventListener("input", function () {
  document.getElementById("counter").textContent = this.value.length + "/100";
});

render();
