const SUPABASE_URL = "https://xuviotkmbkmvafbeownv.supabase.co";
const SUPABASE_ANON_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inh1dmlvdGttYmttdmFmYmVvd252Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTUxOTc3NjAsImV4cCI6MjExMDc3Mzc2MH0.wFaYYN7IjYX5WfB-5sYc4QviS2DZYqUea5zE_EdwGxM";
const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

let transaksiList = [];
let pendingTransaksi = null;
const ADMIN_WA = "628567994100"; // Nomor Admin 0856 7994 100
const PIN_ADMIN = "ZISWAFalfalah"; // PIN rahasia Admin
let isAdmin = false;

function toggleModeAdmin() {
  if (!isAdmin) {
    bukaModalLoginAdmin();
    return;
  }

  isAdmin = false;
  sessionStorage.removeItem("ziswaf_admin_logged");
  terapkanHakAkses();
  // Kembalikan ke tab 1 (tab-bayar)
  const tab1 = document.querySelectorAll(".nav-btn")[0];
  switchTab("tab-bayar", tab1);
  alert("Anda telah keluar dari Mode Admin.");

  if (typeof renderPencarianJamaahAdmin === "function")
    renderPencarianJamaahAdmin();
  if (typeof renderPanelVerifikasiGerai === "function")
    renderPanelVerifikasiGerai();
  if (typeof cekNotifikasiTransferQris === "function")
    cekNotifikasiTransferQris();
}

function bukaModalLoginAdmin() {
  const lama = document.getElementById("modal-login-admin-upz");
  if (lama) lama.remove();

  const overlay = document.createElement("div");
  overlay.id = "modal-login-admin-upz";
  overlay.style.cssText =
    "position:fixed; inset:0; background:rgba(15,23,42,0.65); display:flex; align-items:center; justify-content:center; z-index:9999; padding:16px;";
  overlay.onclick = (e) => {
    if (e.target === overlay) overlay.remove();
  };

  overlay.innerHTML = `
    <div style="background:#ffffff; border-radius:14px; max-width:380px; width:100%; padding:20px; box-shadow:0 15px 35px rgba(0,0,0,0.25);">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
        <strong style="color:#065f46; font-size:16px;">🔐 Login Admin UPZ</strong>
        <button type="button" onclick="document.getElementById('modal-login-admin-upz').remove()" style="background:none; border:none; font-size:18px; color:#64748b; cursor:pointer;">✕</button>
      </div>
      <p style="font-size:12.5px; color:#475569; margin:0 0 12px;">Masukkan PIN Admin Masjid Al-Falah GDC:</p>
      <div style="position:relative; display:flex; align-items:center; margin-bottom:14px;">
        <input
          type="password"
          id="input-pin-admin-modal"
          placeholder="Masukkan PIN Admin..."
          style="width:100%; padding:10px 42px 10px 12px; border:1.5px solid #cbd5e1; border-radius:8px; font-size:14px; outline:none;"
        />
        <button
          type="button"
          id="btn-toggle-lihat-pin"
          title="Lihat / Sembunyikan PIN"
          style="position:absolute; right:8px; background:none; border:none; cursor:pointer; font-size:16px; color:#475569; padding:4px;"
        >👁️</button>
      </div>
      <div style="display:flex; gap:8px; justify-content:flex-end;">
        <button type="button" onclick="document.getElementById('modal-login-admin-upz').remove()" style="padding:8px 14px; border-radius:8px; border:1px solid #cbd5e1; background:#f8fafc; color:#334155; font-size:13px; cursor:pointer;">Batal</button>
        <button type="button" id="btn-submit-pin-admin" style="padding:8px 16px; border-radius:8px; border:none; background:#1d4ed8; color:#ffffff; font-weight:600; font-size:13px; cursor:pointer;">Masuk Admin</button>
      </div>
    </div>
  `;

  document.body.appendChild(overlay);

  const inputPin = document.getElementById("input-pin-admin-modal");
  const btnEye = document.getElementById("btn-toggle-lihat-pin");
  const btnSubmit = document.getElementById("btn-submit-pin-admin");

  // Tombol buka / tutup tampilan PIN
  btnEye.onclick = () => {
    const tertutup = inputPin.type === "password";
    inputPin.type = tertutup ? "text" : "password";
    btnEye.textContent = tertutup ? "🙈" : "👁️";
    inputPin.focus();
  };

  // Proses verifikasi PIN
  const prosesLogin = () => {
    if (inputPin.value === PIN_ADMIN) {
      isAdmin = true;
      sessionStorage.setItem("ziswaf_admin_logged", "true");
      terapkanHakAkses();
      overlay.remove();
      alert("Berhasil masuk sebagai Admin UPZ.");

      if (typeof renderPencarianJamaahAdmin === "function")
        renderPencarianJamaahAdmin();
      if (typeof renderPanelVerifikasiGerai === "function")
        renderPanelVerifikasiGerai();
      if (typeof cekNotifikasiTransferQris === "function")
        cekNotifikasiTransferQris();
    } else {
      alert("PIN salah! Akses ditolak.");
      inputPin.value = "";
      inputPin.focus();
    }
  };

  btnSubmit.onclick = prosesLogin;
  inputPin.onkeydown = (e) => {
    if (e.key === "Enter") prosesLogin();
  };

  setTimeout(() => inputPin.focus(), 50);
}
function terapkanHakAkses() {
  const adminElements = document.querySelectorAll(".admin-only");
  adminElements.forEach((el) => {
    el.style.display = isAdmin ? "inline-block" : "none";
  });

  const btnAdmin = document.getElementById("btn-toggle-admin");
  if (btnAdmin) {
    btnAdmin.textContent = isAdmin
      ? "🔓 Keluar Admin (Mode Aktif)"
      : "🔒 Login Admin";
    btnAdmin.style.background = isAdmin ? "#fef3c7" : "#ffffff";
  }
  if (typeof perbaruiInfoTarifFitrah === "function") perbaruiInfoTarifFitrah();
  if (typeof perbaruiInfoTarifFidyah === "function") perbaruiInfoTarifFidyah();
  if (typeof terapkanStatusBukaTutupFitrah === "function")
    terapkanStatusBukaTutupFitrah();
  if (typeof renderLaporanRamadhan === "function") renderLaporanRamadhan();
  // Sembunyikan dropdown daftar seluruh jama'ah di tab Nota jika bukan Admin
  const selectNota = document.getElementById("select-nota");
  if (selectNota) {
    selectNota.style.display = isAdmin ? "inline-block" : "none";
  }
}
// Ubah awalan 08xxx menjadi 628xxx untuk format link WhatsApp
function formatNomorWA(hp) {
  let bersih = (hp || "").replace(/\D/g, "");
  if (bersih.startsWith("0")) {
    bersih = "62" + bersih.slice(1);
  }
  return bersih;
}

// Susun teks laporan untuk Admin Masjid Al-Falah GDC
function buatPesanAdmin(trx) {
  let rincian = [];
  if (trx.beras > 0) rincian.push(`- Zakat Fitrah (Beras): ${trx.beras} kg`);
  if (trx.fitrahUang > 0)
    rincian.push(`- Zakat Fitrah (Uang): ${formatRupiah(trx.fitrahUang)}`);
  if (trx.maal > 0) rincian.push(`- Zakat Maal: ${formatRupiah(trx.maal)}`);
  if (trx.shadaqah > 0)
    rincian.push(`- Shadaqah: ${formatRupiah(trx.shadaqah)}`);
  if (trx.fidyah > 0) rincian.push(`- Fidyah: ${formatRupiah(trx.fidyah)}`);
  if (trx.infaq > 0)
    rincian.push(`- Infaq Pembangunan: ${formatRupiah(trx.infaq)}`);

  return `*KONFIRMASI PEMBAYARAN ZISWAF*
*MASJID AL-FALAH GRAND DEPOK CITY*
----------------------------------------
Assalamu'alaikum Wr. Wb. Admin Alfalah,
Telah masuk pembayaran ZISWAF dengan keterangan berikut:

*No. Invoice:* ${trx.id}
*Tanggal:* ${trx.tanggal}
*Penanggung Jawab:* ${trx.pjNama}
*No. HP Jama'ah:* ${trx.pjHp}
*Alamat:* ${trx.pjAlamat}
*Muzakki (${trx.muzakki.length} Orang):* ${trx.muzakki.join(", ")}

*Rincian Tunaian:*
${rincian.join("\n")}

*Total Uang:* ${formatRupiah(trx.totalUang)}
*Total Beras:* ${trx.beras} kg
*Metode Bayar:* ${trx.metode}
*Status:* LUNAS (Bukti terlampir di sistem)

Mohon dicek mutasi rekening / QRIS. Terima kasih.`;
}

// Susun teks Nota / Kwitansi resmi untuk Jama'ah
function buatPesanJamaah(trx) {
  let rincian = [];
  if (trx.beras > 0) rincian.push(`• Zakat Fitrah (Beras): ${trx.beras} kg`);
  if (trx.fitrahUang > 0)
    rincian.push(`• Zakat Fitrah (Uang): ${formatRupiah(trx.fitrahUang)}`);
  if (trx.maal > 0) rincian.push(`• Zakat Maal: ${formatRupiah(trx.maal)}`);
  if (trx.shadaqah > 0)
    rincian.push(`• Shadaqah: ${formatRupiah(trx.shadaqah)}`);
  if (trx.fidyah > 0) rincian.push(`• Fidyah: ${formatRupiah(trx.fidyah)}`);
  if (trx.infaq > 0)
    rincian.push(`• Infaq Pembangunan: ${formatRupiah(trx.infaq)}`);

  return `*NOTA / KWITANSI RESMI ZISWAF*
*MASJID AL-FALAH GRAND DEPOK CITY*
========================================
Assalamu'alaikum Wr. Wb. Bapak/Ibu *${trx.pjNama}*,
Terima kasih telah menunaikan ZISWAF melalui Masjid Al-Falah Grand Depok City. Berikut adalah bukti nota transaksi Anda:

*No. Kwitansi:* ${trx.id}
*Tanggal:* ${trx.tanggal}
*Alamat:* ${trx.pjAlamat}
*Nama Muzakki (${trx.muzakki.length}):* ${trx.muzakki.join(", ")}

*Rincian Pembayaran:*
${rincian.join("\n")}

*TOTAL UANG:* ${formatRupiah(trx.totalUang)}
*TOTAL BERAS:* ${trx.beras} kg
*Metode:* ${trx.metode}
*Status:* *LUNAS / DITERIMA*
========================================
_"Semoga Allah memberikan pahala atas apa yang telah engkau berikan, memberkahi harta yang masih tersisa, dan menjadikannya pembersih bagimu."_

Jazakumullah Khairan Katsiran.
*Panitia ZISWAF Masjid Al-Falah GDC*`;
}

function kirimWAKeAdmin(trxObj) {
  const id = document.getElementById("select-nota").value;
  const trx = trxObj || transaksiList.find((t) => t.id === id);
  if (!trx) return alert("Belum ada data transaksi.");
  const url = `https://wa.me/${ADMIN_WA}?text=${encodeURIComponent(buatPesanAdmin(trx))}`;
  window.open(url, "_blank");
}

function kirimWAKeJamaah(trxObj) {
  const id = document.getElementById("select-nota").value;
  const trx = trxObj || transaksiList.find((t) => t.id === id);
  if (!trx) return alert("Belum ada data transaksi.");
  const nomorJamaah = formatNomorWA(trx.pjHp);
  if (!nomorJamaah) return alert("Nomor HP jama'ah tidak valid.");
  const url = `https://wa.me/${nomorJamaah}?text=${encodeURIComponent(buatPesanJamaah(trx))}`;
  window.open(url, "_blank");
}

// Set tanggal otomatis ke hari ini saat halaman dibuka
document.addEventListener("DOMContentLoaded", () => {
  const today = new Date().toISOString().split("T")[0];
  document.getElementById("tgl-bayar").value = today;
  document.getElementById("filter-tanggal").value = today;
  isAdmin = sessionStorage.getItem("ziswaf_admin_logged") === "true";
  terapkanHakAkses();
  renderAll();
});

function formatRupiah(angka) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(angka || 0);
}

// Navigasi antar menu
function switchTab(tabId, btnElement) {
  document
    .querySelectorAll(".tab-section")
    .forEach((sec) => sec.classList.remove("active"));
  document
    .querySelectorAll(".nav-btn")
    .forEach((btn) => btn.classList.remove("active"));
  document.getElementById(tabId).classList.add("active");
  if (btnElement) btnElement.classList.add("active");
  renderAll();
}

// Tambah / Hapus Muzakki Dinamis
function tambahMuzakki() {
  const list = document.getElementById("muzakki-list");
  const count = list.children.length + 1;
  const row = document.createElement("div");
  row.className = "muzakki-row";
  row.innerHTML = `
    <input type="text" class="muzakki-input" placeholder="Nama Muzakki ${count}" required />
    <button type="button" class="btn btn-danger" onclick="hapusMuzakki(this)">Hapus</button>
  `;
  list.appendChild(row);
  hitungTotal();
}

function hapusMuzakki(btn) {
  btn.parentElement.remove();
  hitungTotal();
}

// Format otomatis titik ribuan saat mengetik nominal uang
function formatInputUang(el) {
  let angka = el.value.replace(/\D/g, "");
  if (angka === "") {
    el.value = "";
  } else {
    el.value = parseInt(angka, 10).toLocaleString("id-ID");
  }
  hitungTotal();
}

// Mengambil nilai angka murni (tanpa titik) untuk perhitungan
function ambilAngka(id) {
  const val = document.getElementById(id).value.replace(/\./g, "");
  return parseFloat(val) || 0;
}

// Kalkulasi real-time pada form
// Kalkulasi real-time pada form
function hitungTotal() {
  const beras = parseFloat(document.getElementById("fitrah-beras").value) || 0;
  const fitrahUang = ambilAngka("fitrah-uang");
  const maal = ambilAngka("zakat-maal");
  const shadaqah = ambilAngka("shadaqah");
  const fidyah = ambilAngka("fidyah");
  const infaq = ambilAngka("infaq-pembangunan");

  const totalUang = fitrahUang + maal + shadaqah + fidyah + infaq;
  const jmlMuzakki = document.querySelectorAll(".muzakki-input").length;

  document.getElementById("preview-total-uang").textContent =
    formatRupiah(totalUang);
  document.getElementById("preview-total-beras").textContent = `${beras} kg`;
  document.getElementById("preview-jml-muzakki").textContent =
    `${jmlMuzakki} orang`;

  if (typeof perbaruiInfoTarifFitrah === "function") {
    perbaruiInfoTarifFitrah();
  }
  if (typeof perbaruiInfoTarifFidyah === "function") perbaruiInfoTarifFidyah();
}
let metodeDipilih = "BSI";
let currentStep = 1;
let timerInterval = null;
let buktiBase64 = "";

function prosesUploadBukti(input) {
  const file = input.files[0];
  const btnKonfirmasi = document.getElementById("btn-konfirmasi-bayar");
  const previewWrap = document.getElementById("preview-bukti-wrapper");
  const previewImg = document.getElementById("preview-bukti-img");

  if (!file) {
    buktiBase64 = "";
    btnKonfirmasi.disabled = true;
    previewWrap.style.display = "none";
    return;
  }

  const reader = new FileReader();
  reader.onload = function (e) {
    buktiBase64 = e.target.result;
    previewImg.src = buktiBase64;
    previewWrap.style.display = "block";
    btnKonfirmasi.disabled = false;
  };
  reader.readAsDataURL(file);
}
// Submit Form -> Buka Tahap 1 (Pilih Metode Pembayaran)
document.getElementById("ziswaf-form").addEventListener("submit", function (e) {
  e.preventDefault();

  const muzakkiInputs = Array.from(document.querySelectorAll(".muzakki-input"))
    .map((inp) => inp.value.trim())
    .filter((val) => val !== "");

  const beras = parseFloat(document.getElementById("fitrah-beras").value) || 0;
  const fitrahUang = ambilAngka("fitrah-uang");
  const maal = ambilAngka("zakat-maal");
  const shadaqah = ambilAngka("shadaqah");
  const fidyah = ambilAngka("fidyah");
  const infaq = ambilAngka("infaq-pembangunan");
  const totalUang = fitrahUang + maal + shadaqah + fidyah + infaq;
  if (totalUang === 0 && beras === 0) {
    alert("Mohon isi minimal salah satu nominal ZISWAF atau berat beras.");
    return;
  }

  const nomorNota = "INV-" + Date.now().toString().slice(-6);

  pendingTransaksi = {
    id: nomorNota,
    tanggal: document.getElementById("tgl-bayar").value,
    pjNama: document.getElementById("pj-nama").value.trim(),
    pjAlamat: document.getElementById("pj-alamat").value.trim(),
    pjHp: document.getElementById("pj-hp").value.trim(),
    pjEmail: document.getElementById("pj-email").value.trim(),
    muzakki: muzakkiInputs,
    beras,
    fitrahUang,
    maal,
    shadaqah,
    fidyah,
    infaq,
    totalUang,
    metode: "",
  };

  tampilkanStep(1);
  document.getElementById("modal-barcode").classList.add("open");
});

function tampilkanStep(step) {
  currentStep = step;
  document.getElementById("pay-step-1").style.display =
    step === 1 ? "block" : "none";
  document.getElementById("pay-step-2").style.display =
    step === 2 ? "block" : "none";
  document.getElementById("pay-step-3").style.display =
    step === 3 ? "block" : "none";

  document.getElementById("step-lbl-1").classList.toggle("active", step === 1);
  document.getElementById("step-lbl-2").classList.toggle("active", step === 2);
  document.getElementById("step-lbl-3").classList.toggle("active", step === 3);

  const titles = {
    1: "Pilih Metode Pembayaran",
    2: "Konfirmasi Jumlah",
    3: "Status Pembayaran",
  };
  document.getElementById("pay-topbar-title").textContent = titles[step];
  document.getElementById("btn-step-back").style.visibility =
    step === 1 ? "hidden" : "visible";
}

function kembaliStep() {
  if (currentStep > 1) {
    tampilkanStep(currentStep - 1);
  }
}

function pilihMetode(metode) {
  metodeDipilih = metode;

  if (metode === "BSI") {
    pendingTransaksi.metode = "Transfer BSI (777-777-1218)";
  } else if (metode === "Beras Langsung") {
    pendingTransaksi.metode = "Penyerahan Beras Langsung (Gerai Masjid)";
  } else if (metode === "Tunai Langsung") {
    pendingTransaksi.metode = "Tunai Langsung (Gerai Masjid)";
  } else {
    pendingTransaksi.metode = "QRIS Barcode Al-Falah GDC";
  }

  const infoBeras =
    pendingTransaksi.beras > 0 ? ` + ${pendingTransaksi.beras} kg Beras` : "";
  document.getElementById("step2-total").textContent =
    formatRupiah(pendingTransaksi.totalUang) + infoBeras;
  document.getElementById("step2-muzakki").textContent =
    `${pendingTransaksi.pjNama} (${pendingTransaksi.muzakki.length} Muzakki)`;

  if (metode === "BSI") {
    document.getElementById("step2-metode-badge").innerHTML = `
      <div class="badge-bsi">BSI</div>
      <strong>BSI (Bank Syariah Indonesia)</strong>
    `;
    document.getElementById("step2-petunjuk").textContent =
      "Nomor rekening tujuan Masjid Al-Falah GDC akan ditampilkan setelah klik Bayar.";
  } else if (metode === "Beras Langsung") {
    document.getElementById("step2-metode-badge").innerHTML = `
      <div class="badge-beras">BERAS</div>
      <strong>Penyerahan Beras Langsung</strong>
    `;
    document.getElementById("step2-petunjuk").textContent =
      "Serahkan beras zakat langsung kepada panitia ZISWAF Masjid Al-Falah GDC di lokasi.";
  } else if (metode === "Tunai Langsung") {
    document.getElementById("step2-metode-badge").innerHTML = `
      <div class="badge-tunai">TUNAI</div>
      <strong>Tunai Langsung (Cash)</strong>
    `;
    document.getElementById("step2-petunjuk").textContent =
      "Bayarkan uang tunai langsung kepada petugas panitia ZISWAF Masjid Al-Falah GDC di lokasi.";
  } else {
    document.getElementById("step2-metode-badge").innerHTML = `
      <div class="badge-qris">QRIS</div>
      <strong>QRIS Barcode Al-Falah GDC</strong>
    `;
    document.getElementById("step2-petunjuk").textContent =
      "Kode QRIS siap pindai akan ditampilkan setelah klik Bayar.";
  }

  tampilkanStep(2);
}

function keStep3() {
  const infoBeras =
    pendingTransaksi.beras > 0 ? ` + ${pendingTransaksi.beras} kg Beras` : "";
  document.getElementById("step3-total").textContent =
    formatRupiah(pendingTransaksi.totalUang) + infoBeras;
  document.getElementById("step3-invoice").textContent = pendingTransaksi.id;

  const isBayarLangsung =
    metodeDipilih === "Beras Langsung" || metodeDipilih === "Tunai Langsung";

  const bsiBox = document.getElementById("step3-bsi-box");
  const qrisBox = document.getElementById("step3-qris-box");
  const inputBukti = document.getElementById("bukti-bayar-input");
  const areaUpload = inputBukti ? inputBukti.parentElement : null;

  // Hapus kotak info gerai lama jika ada
  const infoGeraiLama = document.getElementById("step3-gerai-box");
  if (infoGeraiLama) infoGeraiLama.remove();

  if (metodeDipilih === "BSI") {
    bsiBox.style.display = "block";
    qrisBox.style.display = "none";
  } else if (isBayarLangsung) {
    bsiBox.style.display = "none";
    qrisBox.style.display = "none";

    const geraiBox = document.createElement("div");
    geraiBox.id = "step3-gerai-box";
    geraiBox.className = "pay-box-card";
    geraiBox.style.cssText =
      "background:#f0fdf4; border:1px solid #86efac; color:#166534; margin-bottom:12px;";

    const detailSerahan =
      metodeDipilih === "Beras Langsung"
        ? `<b>${pendingTransaksi.beras} kg beras</b>`
        : `uang tunai sebesar <b>${formatRupiah(pendingTransaksi.totalUang)}</b>`;

    geraiBox.innerHTML = `
      <strong>Pembayaran Langsung di Gerai Masjid</strong><br>
      <small style="display:block; margin-top:4px;">
        Klik tombol konfirmasi di bawah untuk mendapatkan Nomor Invoice, lalu serahkan ${detailSerahan} ke meja panitia ZISWAF Masjid Al-Falah GDC untuk disahkan.
      </small>
    `;
    qrisBox.parentElement.insertBefore(geraiBox, qrisBox.nextSibling);
  } else {
    bsiBox.style.display = "none";
    qrisBox.style.display = "block";
  }

  mulaiCountdown();
  if (inputBukti) inputBukti.value = "";
  document.getElementById("preview-bukti-wrapper").style.display = "none";
  buktiBase64 = "";

  if (isBayarLangsung) {
    if (areaUpload) areaUpload.style.display = "none";
    document.getElementById("btn-konfirmasi-bayar").disabled = false;
  } else {
    if (areaUpload) areaUpload.style.display = "block";
    document.getElementById("btn-konfirmasi-bayar").disabled = true;
  }

  tampilkanStep(3);
}
function mulaiCountdown() {
  clearInterval(timerInterval);
  let sisaDetik = 24 * 3600 - 1;
  const deadline = new Date(Date.now() + 24 * 3600 * 1000);
  const opsiTanggal = {
    weekday: "long",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  };
  document.getElementById("pay-deadline").textContent =
    `(Sebelum ${deadline.toLocaleDateString("id-ID", opsiTanggal)} WIB)`;

  timerInterval = setInterval(() => {
    if (sisaDetik <= 0) {
      clearInterval(timerInterval);
      return;
    }
    sisaDetik--;
    const jam = String(Math.floor(sisaDetik / 3600)).padStart(2, "0");
    const menit = String(Math.floor((sisaDetik % 3600) / 60)).padStart(2, "0");
    const detik = String(sisaDetik % 60).padStart(2, "0");
    document.getElementById("pay-countdown").textContent =
      `${jam} Jam ${menit} Menit ${detik} Detik`;
  }, 1000);
}

function salinTeks(tipe) {
  const teks =
    tipe === "rek" ? "7777771218" : String(pendingTransaksi.totalUang);
  navigator.clipboard.writeText(teks);
  alert(
    tipe === "rek"
      ? "Nomor rekening BSI 777 777 1218 berhasil disalin!"
      : "Nominal pembayaran berhasil disalin!",
  );
}

function tutupModal() {
  clearInterval(timerInterval);
  document.getElementById("modal-barcode").classList.remove("open");
  pendingTransaksi = null;
}

async function konfirmasiPembayaran() {
  if (!pendingTransaksi) return;

  pendingTransaksi.buktiBayar = buktiBase64;

  const btnKonfirmasi = document.getElementById("btn-konfirmasi-bayar");
  if (btnKonfirmasi) {
    btnKonfirmasi.disabled = true;
    btnKonfirmasi.textContent = "Menyimpan data...";
  }

  // Simpan ke Supabase
  const dataBaru = {
    id: pendingTransaksi.id,
    tanggal: pendingTransaksi.tanggal,
    pj_nama:
      pendingTransaksi.pj?.nama ||
      pendingTransaksi.nama ||
      pendingTransaksi.pjNama ||
      "",
    pj_alamat:
      pendingTransaksi.pj?.alamat ||
      pendingTransaksi.alamat ||
      pendingTransaksi.pjAlamat ||
      "",
    pj_hp:
      pendingTransaksi.pj?.hp ||
      pendingTransaksi.hp ||
      pendingTransaksi.pjHp ||
      "",
    pj_email:
      pendingTransaksi.pj?.email ||
      pendingTransaksi.email ||
      pendingTransaksi.pjEmail ||
      "",
    muzakki: pendingTransaksi.muzakki || [],
    beras: pendingTransaksi.beras || 0,
    fitrah_uang:
      pendingTransaksi.fitrahUang || pendingTransaksi.fitrah_uang || 0,
    maal: pendingTransaksi.maal || 0,
    shadaqah: pendingTransaksi.shadaqah || 0,
    fidyah: pendingTransaksi.fidyah || 0,
    infaq: pendingTransaksi.infaq || 0,
    total_uang: pendingTransaksi.totalUang || pendingTransaksi.total_uang || 0,
    metode: pendingTransaksi.metode || "",
    bukti_bayar:
      pendingTransaksi.buktiBayar || pendingTransaksi.bukti_bayar || "",
    status: !isModeAdminAktif() ? "Menunggu Verifikasi" : "Sah",
  };
  const { error } = await db.from("transaksi_ziswaf").insert([dataBaru]);

  if (error) {
    alert("Gagal menyimpan transaksi ke database: " + error.message);
    if (btnKonfirmasi) {
      btnKonfirmasi.disabled = false;
      btnKonfirmasi.textContent = "Konfirmasi Sudah Bayar & Cetak Nota";
    }
    return;
  }
  pendingTransaksi.status = dataBaru.status;
  transaksiList.unshift(pendingTransaksi);

  const savedId = pendingTransaksi.id;
  // Catat ID nota ini sebagai milik perangkat/HP ini
  try {
    const notaSaya = JSON.parse(
      localStorage.getItem("ziswaf_nota_saya") || "[]",
    );
    if (!notaSaya.includes(String(dataBaru.id))) {
      notaSaya.push(String(dataBaru.id));
      localStorage.setItem("ziswaf_nota_saya", JSON.stringify(notaSaya));
    }
  } catch (e) {}
  tutupModal();

  if (btnKonfirmasi) {
    btnKonfirmasi.disabled = false;
    btnKonfirmasi.textContent = "Konfirmasi Sudah Bayar & Cetak Nota";
  }

  // Reset form kecuali tanggal
  const currentDate = document.getElementById("tgl-bayar").value;
  document.getElementById("ziswaf-form").reset();
  document.getElementById("tgl-bayar").value = currentDate;
  document.getElementById("muzakki-list").innerHTML = `
    <div class="muzakki-row">
      <input type="text" class="muzakki-input" placeholder="Nama Muzakki 1 (Wajib diisi)" required />
    </div>
  `;
  hitungTotal();
  renderAll();

  // Pindah otomatis ke tab Nota/Kwitansi
  const trxTersimpan = transaksiList.find((t) => t.id === savedId);

  // Jika masih menunggu verifikasi gerai (Tunai/Beras dari HP Jamaah), jangan tampilkan nota dulu
  if (trxTersimpan && trxTersimpan.status === "Menunggu Verifikasi") {
    alert(
      `Pengajuan ZISWAF berhasil dicatat dengan Nomor Invoice: ${savedId}.\n\nSilakan serahkan uang tunai / beras ke meja panitia Masjid Al-Falah GDC. Nota/Kwitansi resmi dapat dilihat setelah disahkan oleh admin.`,
    );
  } else {
    // Pindah otomatis ke tab Nota/Kwitansi jika sudah Sah
    const notaTabBtn = document.querySelectorAll(".nav-btn")[3];
    switchTab("tab-nota", notaTabBtn);
    document.getElementById("select-nota").value = savedId;
    tampilkanNotaDipilih();
  }
  // Otomatis buka WhatsApp konfirmasi ke Admin untuk SEMUA metode jika diisi oleh Jamaah
  if (trxTersimpan && !isModeAdminAktif()) {
    kirimWAKeAdmin(trxTersimpan);
  }
}
// Render semua laporan
function renderAll() {
  renderRekapHarian();
  renderTotalDanBagan();
  renderDropdownNota();
}

// Render Tab 2: Rekap Harian
function resetFilterTanggal() {
  document.getElementById("filter-tanggal").value = "";
  renderRekapHarian();
}

function ubahModeFilterRekap() {
  const mode = document.getElementById("mode-filter-rekap")?.value || "semua";
  const inputSatuan = document.getElementById("filter-tanggal");
  const boxRentang = document.getElementById("box-rentang-rekap");

  if (inputSatuan) {
    inputSatuan.style.display = mode === "satuan" ? "inline-block" : "none";
    if (mode !== "satuan") inputSatuan.value = "";
  }
  if (boxRentang) {
    boxRentang.style.display = mode === "rentang" ? "flex" : "none";
    if (mode !== "rentang") {
      const m = document.getElementById("rekap-tgl-mulai");
      const s = document.getElementById("rekap-tgl-selesai");
      if (m) m.value = "";
      if (s) s.value = "";
    }
  }
  renderRekapHarian();
}

function getFilteredTransaksiRekap() {
  const mode = document.getElementById("mode-filter-rekap")?.value || "semua";
  const filterTgl = document.getElementById("filter-tanggal")?.value || "";
  const tglMulai = document.getElementById("rekap-tgl-mulai")?.value || "";
  const tglSelesai = document.getElementById("rekap-tgl-selesai")?.value || "";

  const dataSah = transaksiList.filter(
    (t) => t.status !== "Menunggu Verifikasi",
  );

  if (mode === "satuan" && filterTgl) {
    return dataSah.filter((t) => (t.tanggal || "").slice(0, 10) === filterTgl);
  }
  if (mode === "rentang") {
    return dataSah.filter((t) => {
      const tgl = (t.tanggal || "").slice(0, 10);
      if (tglMulai && tgl < tglMulai) return false;
      if (tglSelesai && tgl > tglSelesai) return false;
      return true;
    });
  }
  return dataSah;
}

function renderRekapHarian() {
  const filtered = getFilteredTransaksiRekap().filter(
    (t) => !String(t.id || "").startsWith("SETTING-"),
  );
  const modeRekap =
    document.getElementById("mode-filter-rekap")?.value || "semua";
  const tglSatuan = document.getElementById("filter-tanggal")?.value || "";
  const tglMulai = document.getElementById("rekap-tgl-mulai")?.value || "";
  const tglSelesai = document.getElementById("rekap-tgl-selesai")?.value || "";
  const filterTgl =
    modeRekap === "satuan"
      ? tglSatuan
      : modeRekap === "rentang" && (tglMulai || tglSelesai)
        ? `${tglMulai || "..."} s.d. ${tglSelesai || "..."}`
        : "";
  const totalUang = filtered.reduce((sum, t) => sum + t.totalUang, 0);
  const totalBeras = filtered.reduce((sum, t) => sum + t.beras, 0);
  const totalMuzakki = filtered.reduce((sum, t) => sum + t.muzakki.length, 0);

  // Hitung rincian per jenis ZISWAF & metode pembayaran (Tunai, Transfer, QRIS, Total)
  const r = {
    fitrah: { tunai: 0, transfer: 0, qris: 0, total: 0 },
    maal: { tunai: 0, transfer: 0, qris: 0, total: 0 },
    shadaqah: { tunai: 0, transfer: 0, qris: 0, total: 0 },
    infaq: { tunai: 0, transfer: 0, qris: 0, total: 0 },
    fidyah: { tunai: 0, transfer: 0, qris: 0, total: 0 },
  };

  filtered.forEach((t) => {
    const m = (t.metode || "").toLowerCase();
    const tipe = m.includes("qris")
      ? "qris"
      : m.includes("transfer")
        ? "transfer"
        : "tunai";

    const vFitrah = Number(t.fitrahUang) || 0;
    const vMaal = Number(t.maal) || 0;
    const vShadaqah = Number(t.shadaqah) || 0;
    const vInfaq = Number(t.infaq) || 0;
    const vFidyah = Number(t.fidyah) || 0;

    r.fitrah[tipe] += vFitrah;
    r.fitrah.total += vFitrah;

    r.maal[tipe] += vMaal;
    r.maal.total += vMaal;

    r.shadaqah[tipe] += vShadaqah;
    r.shadaqah.total += vShadaqah;

    r.infaq[tipe] += vInfaq;
    r.infaq.total += vInfaq;

    r.fidyah[tipe] += vFidyah;
    r.fidyah.total += vFidyah;
  });

  const summaryEl = document.getElementById("rekap-summary-cards");
  summaryEl.innerHTML = `
    <div class="stat-card">
      <h4>Jumlah Transaksi (${filterTgl || "Semua"})</h4>
      <div class="value">${filtered.length} KK</div>
    </div>
    <div class="stat-card">
      <h4>Total Muzakki</h4>
      <div class="value">${totalMuzakki} Orang</div>
    </div>
    <div class="stat-card gold">
      <h4>Total Beras Terkumpul</h4>
      <div class="value">${totalBeras.toFixed(1)} kg</div>
    </div>
    <div class="stat-card">
      <h4>Total Dana Masuk</h4>
      <div class="value">${formatRupiah(totalUang)}</div>
    </div>
  `;

  // Sisipkan tabel rincian per kategori & metode tepat di bawah kartu utama
  let rincianBox = document.getElementById("rekap-rincian-metode-box");
  if (!rincianBox) {
    rincianBox = document.createElement("div");
    rincianBox.id = "rekap-rincian-metode-box";
    rincianBox.style.cssText =
      "margin: 16px 0 20px; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 14px; overflow-x: auto;";
    summaryEl.insertAdjacentElement("afterend", rincianBox);
  }

  const buatBarisKategori = (label, dataKat) => `
    <tr style="border-bottom: 1px solid #f1f5f9;">
      <td style="padding: 10px 12px; font-weight: 700; color: #0f172a;">${label}</td>
      <td style="padding: 10px 12px; text-align: right;">${formatRupiah(dataKat.tunai)}</td>
      <td style="padding: 10px 12px; text-align: right;">${formatRupiah(dataKat.transfer)}</td>
      <td style="padding: 10px 12px; text-align: right;">${formatRupiah(dataKat.qris)}</td>
      <td style="padding: 10px 12px; text-align: right; font-weight: 700; color: var(--primary-dark); background: #f0fdf4;">${formatRupiah(dataKat.total)}</td>
    </tr>
  `;

  rincianBox.innerHTML = `
    <div style="font-weight: 700; font-size: 14px; color: var(--primary-dark); margin-bottom: 10px;">
      📊 Rincian Penerimaan per Jenis & Metode Pembayaran (${filterTgl || "Semua Tanggal"})
    </div>
    <table style="width: 100%; border-collapse: collapse; font-size: 13px; min-width: 560px;">
      <thead>
        <tr style="background: #f8fafc; border-bottom: 2px solid #cbd5e1; color: #334155;">
          <th style="padding: 10px 12px; text-align: left;">Jenis ZISWAF</th>
          <th style="padding: 10px 12px; text-align: right;">Tunai</th>
          <th style="padding: 10px 12px; text-align: right;">Transfer</th>
          <th style="padding: 10px 12px; text-align: right;">QRIS</th>
          <th style="padding: 10px 12px; text-align: right; background: #dcfce7; color: #2c6656;">Total Seluruhnya</th>
        </tr>
      </thead>
      <tbody>
        ${buatBarisKategori("Zakat Fitrah (Uang)", r.fitrah)}
        ${buatBarisKategori("Zakat Maal", r.maal)}
        ${buatBarisKategori("Shadaqah", r.shadaqah)}
        ${buatBarisKategori("Infaq Pembangunan", r.infaq)}
        ${buatBarisKategori("Fidyah", r.fidyah)}
      </tbody>
    </table>
  `;

  const tbody = document.getElementById("rekap-tbody");
  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" class="empty-state">Tidak ada data transaksi pada tanggal ini.</td></tr>`;
    return;
  }

  tbody.innerHTML = filtered
    .map(
      (t) => `
      <tr>
        <td><strong>${t.id}</strong></td>
        <td>${t.tanggal}</td>
        <td>${t.pjNama}<br><small style="color:var(--muted);">${t.pjHp}</small></td>
        <td>${t.muzakki.join(", ")}</td>
        <td>${t.beras} kg</td>
        <td><strong>${formatRupiah(t.totalUang)}</strong></td>
        <td>
          <button class="btn btn-outline btn-sm" onclick="bukaNota('${t.id}')">Kwitansi</button>
        </td>
      </tr>
    `,
    )
    .join("");
}
// Render Tab 3: Total Seluruh & Bagan
function renderTotalDanBagan() {
  const sum = {
    fitrahUang: 0,
    maal: 0,
    shadaqah: 0,
    fidyah: 0,
    infaq: 0,
    beras: 0,
    totalUang: 0,
  };

  const metodeSum = {
    fitrah: { tunai: 0, transfer: 0, qris: 0 },
    maal: { tunai: 0, transfer: 0, qris: 0 },
    shadaqah: { tunai: 0, transfer: 0, qris: 0 },
    infaq: { tunai: 0, transfer: 0, qris: 0 },
    fidyah: { tunai: 0, transfer: 0, qris: 0 },
  };

  transaksiList
    .filter((t) => t.status !== "Menunggu Verifikasi")
    .forEach((t) => {
      const m = (t.metode || "").toLowerCase();
      const tipe = m.includes("qris")
        ? "qris"
        : m.includes("transfer")
          ? "transfer"
          : "tunai";

      const vFitrah = Number(t.fitrahUang) || 0;
      const vMaal = Number(t.maal) || 0;
      const vShadaqah = Number(t.shadaqah) || 0;
      const vFidyah = Number(t.fidyah) || 0;
      const vInfaq = Number(t.infaq) || 0;

      sum.fitrahUang += vFitrah;
      sum.maal += vMaal;
      sum.shadaqah += vShadaqah;
      sum.fidyah += vFidyah;
      sum.infaq += vInfaq;
      sum.beras += Number(t.beras) || 0;
      sum.totalUang += Number(t.totalUang) || 0;

      metodeSum.fitrah[tipe] += vFitrah;
      metodeSum.maal[tipe] += vMaal;
      metodeSum.shadaqah[tipe] += vShadaqah;
      metodeSum.infaq[tipe] += vInfaq;
      metodeSum.fidyah[tipe] += vFidyah;
    });

  const kartuKategori = (judul, totalKat, rMet) => `
    <div class="stat-card" style="display:flex; flex-direction:column; justify-content:space-between;">
      <div>
        <h4>${judul}</h4>
        <div class="value" style="font-size:1.25rem; margin-bottom:8px;">${formatRupiah(totalKat)}</div>
      </div>
      <div style="font-size:11px; color:#475569; border-top:1px dashed #cbd5e1; padding-top:6px; line-height:1.5;">
        <div>Tunai: <strong>${formatRupiah(rMet.tunai)}</strong></div>
        <div>Transfer: <strong>${formatRupiah(rMet.transfer)}</strong></div>
        <div>QRIS: <strong>${formatRupiah(rMet.qris)}</strong></div>
      </div>
    </div>
  `;

  const totalAllContainer = document.getElementById("total-all-cards");
  totalAllContainer.style.display = "block";
  totalAllContainer.innerHTML = `
    <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap:14px; margin-bottom:14px;">
      <div class="stat-card" style="border-left:4px solid var(--primary); background:#f0fdf4;">
        <h4>Grand Total Uang Masuk</h4>
        <div class="value" style="color:var(--primary-dark); font-size:1.6rem;">${formatRupiah(sum.totalUang)}</div>
      </div>
      <div class="stat-card gold" style="border-left:4px solid #d97706; background:#fffbeb;">
        <h4>Grand Total Zakat Fitrah (Beras)</h4>
        <div class="value" style="color:#b45309; font-size:1.6rem;">${sum.beras.toFixed(1)} kg</div>
      </div>
    </div>

    <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(185px, 1fr)); gap:12px;">
      ${kartuKategori("Zakat Fitrah (Uang)", sum.fitrahUang, metodeSum.fitrah)}
      ${kartuKategori("Zakat Maal", sum.maal, metodeSum.maal)}
      ${kartuKategori("Shadaqah", sum.shadaqah, metodeSum.shadaqah)}
      ${kartuKategori("Infaq Pembangunan", sum.infaq, metodeSum.infaq)}
      ${kartuKategori("Fidyah", sum.fidyah, metodeSum.fidyah)}
    </div>
  `;
  const kategori = [
    { label: "Zakat Fitrah (Uang)", nilai: sum.fitrahUang },
    { label: "Zakat Maal", nilai: sum.maal },
    { label: "Shadaqah", nilai: sum.shadaqah },
    { label: "Fidyah", nilai: sum.fidyah },
    { label: "Infaq Pembangunan", nilai: sum.infaq },
  ];

  const maxNilai = Math.max(...kategori.map((k) => k.nilai), 1);

  document.getElementById("chart-container").innerHTML = kategori
    .map((k) => {
      const persen = Math.round((k.nilai / maxNilai) * 100);
      return `
      <div class="bar-row">
        <div class="bar-label">
          <span>${k.label}</span>
          <span>${formatRupiah(k.nilai)}</span>
        </div>
        <div class="bar-track">
          <div class="bar-fill" style="width: ${persen}%;"></div>
        </div>
      </div>
    `;
    })
    .join("");
  // Hitung rincian jumlah muzakki per kategori (Fitrah = per Jiwa/Orang; Maal, Shadaqah, Fidyah, Infaq = per KK/Donatur)
  let muzFitrahBeras = 0;
  let muzFitrahUang = 0;
  let muzMaal = 0;
  let muzShadaqah = 0;
  let muzFidyah = 0;
  let muzInfaq = 0;

  let totalMuzakkiSemua = 0;
  let totalMuzakkiBeras = 0;
  let totalMuzakkiTunai = 0;

  transaksiList
    .filter((t) => t.status !== "Menunggu Verifikasi")
    .forEach((t) => {
      const jmlOrang =
        Array.isArray(t.muzakki) && t.muzakki.length > 0 ? t.muzakki.length : 1;
      const adaBeras = (Number(t.beras) || 0) > 0;
      const adaFitrahUang = (Number(t.fitrahUang) || 0) > 0;
      const adaMaal = (Number(t.maal) || 0) > 0;
      const adaShadaqah = (Number(t.shadaqah) || 0) > 0;
      const adaFidyah = (Number(t.fidyah) || 0) > 0;
      const adaInfaq = (Number(t.infaq) || 0) > 0;

      // Zakat Fitrah dihitung per jiwa (Orang)
      if (adaBeras) {
        muzFitrahBeras += jmlOrang;
        totalMuzakkiBeras += jmlOrang;
      }
      if (adaFitrahUang) {
        muzFitrahUang += jmlOrang;
        totalMuzakkiTunai += jmlOrang;
      }

      // Maal, Shadaqah, Fidyah & Infaq dihitung per 1 KK / 1 Donatur
      if (adaMaal) muzMaal += 1;
      if (adaShadaqah) muzShadaqah += 1;
      if (adaFidyah) muzFidyah += 1;
      if (adaInfaq) muzInfaq += 1;

      // Total keseluruhan muzakki/donatur: jiwa yang berzakat fitrah, atau 1 KK jika hanya membayar Maal/Shadaqah/Fidyah/Infaq
      if (adaBeras || adaFitrahUang) {
        totalMuzakkiSemua += jmlOrang;
      } else if (adaMaal || adaShadaqah || adaFidyah || adaInfaq) {
        totalMuzakkiSemua += 1;
        totalMuzakkiTunai += 1;
      }
    });

  // Rapikan grid 6 kartu muzakki agar simetris 3 kolom x 2 baris
  const kotakPertamaMuz = document.getElementById("muz-fitrah-beras");
  if (kotakPertamaMuz && kotakPertamaMuz.closest(".stat-card")?.parentElement) {
    const gridMuzakki = kotakPertamaMuz.closest(".stat-card").parentElement;
    gridMuzakki.style.setProperty("display", "grid", "important");
    gridMuzakki.style.setProperty(
      "grid-template-columns",
      "repeat(3, minmax(0, 1fr))",
      "important",
    );
    gridMuzakki.style.setProperty("gap", "12px", "important");
  }

  // Tampilkan ke masing-masing kotak dengan satuan yang sesuai (Orang vs KK / Donatur)
  document.getElementById("muz-fitrah-beras").textContent =
    `${muzFitrahBeras} Orang`;
  document.getElementById("muz-fitrah-uang").textContent =
    `${muzFitrahUang} Orang`;
  document.getElementById("muz-maal").textContent = `${muzMaal} Orang`;
  document.getElementById("muz-shadaqah").textContent =
    `${muzShadaqah} Donatur`;
  document.getElementById("muz-fidyah").textContent = `${muzFidyah} Orang`;
  document.getElementById("muz-infaq").textContent = `${muzInfaq} Donatur`;
  document.getElementById("muz-total-semua").textContent =
    `${totalMuzakkiSemua} Orang`;
  document.getElementById("muz-pisah-metode").innerHTML =
    `Zakat Beras: <strong>${totalMuzakkiBeras} Orang</strong> &nbsp;|&nbsp; ZISWAF Tunai (Uang): <strong>${totalMuzakkiTunai} Orang</strong>`;
}

// Render Tab 4: Nota / Kwitansi
function renderDropdownNota() {
  const select = document.getElementById("select-nota");
  if (!select) return;

  const notaSaya = JSON.parse(
    localStorage.getItem("ziswaf_nota_saya") || "[]",
  ).map(String);

  const dataSah = transaksiList.filter((t) => {
    const idStr = String(t.id || "");
    if (idStr.startsWith("SETTING-")) return false;
    if (t.status === "Menunggu Verifikasi" || t.status === "Ditolak")
      return false;
    // Jika bukan Admin, hanya tampilkan nota milik perangkat ini saja
    if (!isModeAdminAktif()) {
      return notaSaya.includes(idStr);
    }
    return true;
  });

  // Cek apakah ada nota milik jama'ah ini yang baru saja disahkan Admin
  if (!isModeAdminAktif() && dataSah.length > 0) {
    const sudahNotif = JSON.parse(
      localStorage.getItem("ziswaf_notif_sah") || "[]",
    ).map(String);
    const baruDisahkan = dataSah.find(
      (t) => !sudahNotif.includes(String(t.id)),
    );

    if (baruDisahkan) {
      sudahNotif.push(String(baruDisahkan.id));
      localStorage.setItem("ziswaf_notif_sah", JSON.stringify(sudahNotif));
      tampilkanBannerNotifVerifikasi(baruDisahkan);
    }
  }

  if (dataSah.length === 0) {
    select.innerHTML = `<option value="">-- Belum ada nota resmi milik Anda --</option>`;
    tampilkanNotaDipilih();
    return;
  }

  const currentVal = select.value;
  select.innerHTML = dataSah
    .map(
      (t) =>
        `<option value="${t.id}">${t.id} - ${t.pjNama} (${t.tanggal})</option>`,
    )
    .join("");

  if (currentVal && dataSah.some((t) => String(t.id) === String(currentVal))) {
    select.value = currentVal;
  }

  tampilkanNotaDipilih();
}

function tampilkanBannerNotifVerifikasi(trx) {
  let banner = document.getElementById("banner-notif-verifikasi-jamaah");
  if (!banner) {
    banner = document.createElement("div");
    banner.id = "banner-notif-verifikasi-jamaah";
    banner.style.cssText =
      "position:fixed; bottom:18px; left:50%; transform:translateX(-50%); z-index:9999; width:92%; max-width:420px; background:#065f46; color:#ffffff; padding:14px 16px; border-radius:12px; box-shadow:0 10px 25px rgba(0,0,0,0.25); font-size:13.5px; line-height:1.45; display:flex; align-items:center; justify-content:space-between; gap:10px;";
    document.body.appendChild(banner);
  }

  banner.innerHTML = `
    <div>
      <strong>✅ Nota Sudah Dicek & Disahkan!</strong><br/>
      <span style="font-size:12.5px; opacity:0.95;">Pembayaran <b>${trx.id}</b> (${trx.pjNama}) telah diverifikasi Admin. Kwitansi resmi sudah bisa dicetak.</span>
    </div>
    <button type="button" onclick="bukaNota('${trx.id}'); document.getElementById('banner-notif-verifikasi-jamaah').remove();" style="background:#10b981; color:#fff; border:none; padding:8px 12px; border-radius:8px; font-weight:600; cursor:pointer; white-space:nowrap;">
      Lihat Nota
    </button>
  `;
}
function bukaNota(id) {
  const notaTabBtn = document.querySelectorAll(".nav-btn")[3];
  switchTab("tab-nota", notaTabBtn);

  const trxBaru = transaksiList.find((t) => String(t.id) === String(id));
  if (trxBaru && trxBaru.status === "Menunggu Verifikasi") {
    const select = document.getElementById("select-nota");
    if (select) select.value = "";
    const container = document.getElementById("receipt-printable");
    if (container) {
      container.innerHTML = `
        <div class="empty-state" style="padding:24px; text-align:center; color:#92400e; background:#fffbeb; border:1px solid #fde68a; border-radius:10px;">
          <strong>⏳ Pembayaran Belum Diverifikasi Admin</strong><br/>
          <span style="font-size:13px;">Nota/Kwitansi resmi (${trxBaru.id}) hanya dapat diakses setelah pembayaran diverifikasi dan disahkan oleh panitia ZISWAF Masjid Al-Falah GDC.</span>
        </div>`;
    }
    return;
  }

  document.getElementById("select-nota").value = id;
  tampilkanNotaDipilih();
}
function tampilkanNotaDipilih() {
  const id = document.getElementById("select-nota").value;
  const trx = transaksiList.find((t) => t.id === id);
  const container = document.getElementById("receipt-printable");
  if (trx && trx.status === "Menunggu Verifikasi") {
    container.innerHTML = `
      <div class="empty-state" style="padding:24px; text-align:center; color:#92400e; background:#fffbeb; border:1px solid #fcd34d; border-radius:10px;">
        <strong>⏳ Pembayaran Belum Diverifikasi Admin</strong><br/>
        <span style="font-size:13px;">Nota/Kwitansi resmi hanya dapat diakses setelah uang tunai atau beras diterima dan disahkan oleh panitia ZISWAF Masjid Al-Falah GDC.</span>
      </div>
    `;
    return;
  }
  if (!trx) {
    if (container.innerHTML.includes("Pembayaran Belum Diverifikasi Admin"))
      return;
    container.innerHTML = `<div class="empty-state">Belum ada data transaksi.</div>`;
    return;
  }
  container.innerHTML = `
    <div class="receipt-header">
      <div class="receipt-header-left">
        <img class="receipt-logo" src="Alfalah.jpg" alt="Logo Masjid Al-Falah GDC">
        <div>
          <h2 style="color:var(--primary-dark); font-size:1.25rem;">MASJID AL-FALAH GRAND DEPOK CITY</h2>
          <p style="font-size:0.85rem; color:var(--muted);">Unit Pengumpul Zakat (UPZ) / Panitia ZISWAF</p>
        </div>
      </div>
      <div style="text-align:right;">
        <strong>KWITANSI RESMI</strong><br>
        <span style="font-size:0.85rem;">No: ${trx.id}</span><br>
        <span style="font-size:0.85rem;">Tgl: ${trx.tanggal}</span>
      </div>
    </div>

    <table class="receipt-table">
      <tr><td style="width:190px;"><strong>Penanggung Jawab</strong></td><td>: ${trx.pjNama}</td></tr>
      <tr><td><strong>Alamat</strong></td><td>: ${trx.pjAlamat}</td></tr>
      <tr><td><strong>No. HP / Email</strong></td><td>: ${trx.pjHp} ${trx.pjEmail ? "/ " + trx.pjEmail : ""}</td></tr>
      <tr><td><strong>Nama Muzakki (${trx.muzakki.length})</strong></td><td>: ${trx.muzakki.join(", ")}</td></tr>
    </table>

    <table>
      <thead>
        <tr>
          <th>Jenis Tunaian ZISWAF</th>
          <th style="text-align:right;">Jumlah / Nominal</th>
        </tr>
      </thead>
      <tbody>
        ${trx.beras > 0 ? `<tr><td>Zakat Fitrah (Beras)</td><td style="text-align:right;"><strong>${trx.beras} kg</strong></td></tr>` : ""}
        ${trx.fitrahUang > 0 ? `<tr><td>Zakat Fitrah (Uang)</td><td style="text-align:right;">${formatRupiah(trx.fitrahUang)}</td></tr>` : ""}
        ${trx.maal > 0 ? `<tr><td>Zakat Maal</td><td style="text-align:right;">${formatRupiah(trx.maal)}</td></tr>` : ""}
        ${trx.shadaqah > 0 ? `<tr><td>Shadaqah</td><td style="text-align:right;">${formatRupiah(trx.shadaqah)}</td></tr>` : ""}
        ${trx.fidyah > 0 ? `<tr><td>Fidyah</td><td style="text-align:right;">${formatRupiah(trx.fidyah)}</td></tr>` : ""}
        ${trx.infaq > 0 ? `<tr><td>Infaq Pembangunan</td><td style="text-align:right;">${formatRupiah(trx.infaq)}</td></tr>` : ""}
        <tr style="background:#ecfdf5;">
          <td><strong>TOTAL PEMBAYARAN UANG</strong></td>
          <td style="text-align:right; font-size:1.05rem; color:var(--primary-dark);"><strong>${formatRupiah(trx.totalUang)}</strong></td>
        </tr>
      </tbody>
    </table>

    <div class="receipt-footer">
      <div class="receipt-doa">
        "Semoga Allah memberikan pahala atas apa yang telah engkau berikan, memberkahi harta yang masih tersisa, dan menjadikannya pembersih bagimu."
      </div>
      <div class="receipt-sign">
        Depok, ${trx.tanggal}<br>
        <strong>Amil ZISWAF Al-Falah</strong>
        <div class="approval-stamp">
          <img class="receipt-stamp" src="stempel-transparent.png" alt="Stempel Dewan Kemakmuran Masjid Al-Falah">
          <img class="receipt-signature" src="tanda-tangan-transparent.png?v=2" alt="Tanda tangan Amil ZISWAF">
        </div>
        <strong class="receipt-name">Randiansyah</strong>
      </div>
    </div>
  `;
}

async function downloadKwitansiPDF() {
  const id = document.getElementById("select-nota").value;
  const trx = transaksiList.find((t) => t.id === id);
  const container = document.getElementById("receipt-printable");
  if (
    !trx ||
    trx.status === "Menunggu Verifikasi" ||
    trx.status === "Ditolak" ||
    !container.querySelector(".receipt-header")
  ) {
    alert("Pilih kwitansi resmi yang sudah diverifikasi untuk diunduh.");
    return;
  }
  if (typeof html2pdf !== "function" || !window.jspdf?.jsPDF) {
    alert(
      "Pembuat PDF belum tersedia. Periksa koneksi internet dan muat ulang halaman.",
    );
    return;
  }

  const button = document.getElementById("btn-download-pdf");
  const receipt = container.cloneNode(true);
  const namaFile = String(trx.id).replace(/[^a-zA-Z0-9_-]/g, "_");
  button.disabled = true;
  button.textContent = "Menyiapkan PDF...";
  try {
    await Promise.all(
      Array.from(receipt.querySelectorAll("img"), async (image) => {
        await image.decode();
        if (!image.naturalWidth)
          throw new Error("Gambar kwitansi tidak dapat dimuat.");
      }),
    );
    const canvas = await html2pdf()
      .set({
        margin: 10,
        html2canvas: { scale: 2, useCORS: true, scrollY: 0 },
        jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
        pagebreak: { mode: [] },
      })
      .from(receipt)
      .toCanvas()
      .get("canvas");
    const pdf = new window.jspdf.jsPDF({
      unit: "mm",
      format: "a4",
      orientation: "portrait",
    });
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    const imageWidth = Math.min(
      pageWidth - 20,
      ((pageHeight - 20) * canvas.width) / canvas.height,
    );
    const imageHeight = (imageWidth * canvas.height) / canvas.width;
    pdf.addImage(
      canvas.toDataURL("image/jpeg", 0.98),
      "JPEG",
      (pageWidth - imageWidth) / 2,
      10,
      imageWidth,
      imageHeight,
    );
    pdf.save(`Kwitansi-${namaFile}.pdf`);
  } catch (error) {
    console.error("Gagal mengunduh PDF kwitansi:", error);
    alert("PDF kwitansi gagal dibuat. Periksa koneksi dan coba lagi.");
  } finally {
    button.disabled = false;
    button.textContent = "Download PDF";
  }
}

// Ekspor CSV Backup
function exportCSV() {
  const dataEkspor =
    typeof getFilteredTransaksiRekap === "function"
      ? getFilteredTransaksiRekap()
      : transaksiList;

  if (dataEkspor.length === 0) {
    alert("Belum ada data untuk diekspor sesuai tanggal yang dipilih.");
    return;
  }
  const headers = [
    "No_Nota",
    "Tanggal",
    "Penanggung_Jawab",
    "No_HP",
    "Alamat",
    "Daftar_Muzakki",
    "Beras_kg",
    "Fitrah_Uang",
    "Zakat_Maal",
    "Shadaqah",
    "Fidyah",
    "Infaq_Pembangunan",
    "Total_Uang",
  ];

  const rows = dataEkspor
    .filter((t) => !String(t.id || "").startsWith("SETTING-"))
    .map((t) => [
      t.id,
      t.tanggal,
      t.pjName || t.pj_nama || "-",
      t.pjHp || t.pj_hp || "-",
      (t.pjAlamat || t.pj_alamat || "-").replace(/\n/g, " "),
      Array.isArray(t.muzakki) ? t.muzakki.join("; ") : "-",
      t.beras || 0,
      t.fitrahUang ?? t.fitrah_uang ?? 0,
      t.maal || 0,
      t.shadaqah || 0,
      t.fidyah || 0,
      t.infaq || 0,
      t.totalUang ?? t.total_uang ?? 0,
    ]);

  const escapeHtml = (val) =>
    String(val ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");

  const barisHeaderHtml = headers
    .map(
      (h) =>
        `<th style="background-color:#0f766e; color:#ffffff; font-weight:bold; border:1px solid #cbd5e1; padding:6px 10px;">${escapeHtml(
          h,
        )}</th>`,
    )
    .join("");

  const barisDataHtml = rows
    .map((r) => {
      const sel = r
        .map((val, idx) => {
          const gayaTeks = idx <= 5 ? "mso-number-format:'\\@';" : "";
          return `<td style="border:1px solid #cbd5e1; padding:5px 8px; ${gayaTeks}">${escapeHtml(
            val,
          )}</td>`;
        })
        .join("");
      return `<tr>${sel}</tr>`;
    })
    .join("");

  const tabelExcelHtml = `
    <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
    <head><meta charset="UTF-8" /></head>
    <body>
      <table border="1" style="border-collapse:collapse; font-family:Calibri, Arial, sans-serif; font-size:11pt;">
        <thead><tr>${barisHeaderHtml}</tr></thead>
        <tbody>${barisDataHtml}</tbody>
      </table>
    </body>
    </html>
  `;

  const blob = new Blob(["\uFEFF" + tabelExcelHtml], {
    type: "application/vnd.ms-excel;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute(
    "download",
    `Rekap_ZISWAF_AlFalah_GDC_${new Date().toISOString().slice(0, 10)}.xls`,
  );
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
// Reset Data dengan konfirmasi keamanan
async function hapusSemuaData() {
  if (
    confirm(
      "PERINGATAN: Semua data transaksi ZISWAF akan dihapus permanen. Pastikan Anda sudah mencetak laporan jika diperlukan. Lanjutkan reset?",
    )
  ) {
    const { error } = await db.from("transaksi_ziswaf").delete().neq("id", "");

    if (error) {
      alert("Gagal mereset data di database: " + error.message);
      return;
    }

    transaksiList = [];
    renderAll();
    alert("Seluruh data transaksi berhasil di-reset.");
  }
}
// Ambil & sinkronkan seluruh data transaksi dari Supabase saat halaman dibuka
async function muatDataDariSupabase() {
  try {
    const { data, error } = await db.from("transaksi_ziswaf").select("*");

    if (error) {
      console.error("Gagal memuat data dari Supabase:", error.message);
      return;
    }

    if (data) {
      transaksiList = data
        .filter(
          (row) =>
            row.id !== "SETTING-TARIF-FITRAH" &&
            row.id !== "SETTING-TARIF-FIDYAH",
        )
        .map((row) => ({
          id: row.id,
          tanggal: row.tanggal || "",
          pj: {
            nama: row.pj_nama || "",
            alamat: row.pj_alamat || "",
            hp: row.pj_hp || "",
            email: row.pj_email || "",
          },
          pjNama: row.pj_nama || "",
          pjAlamat: row.pj_alamat || "",
          pjHp: row.pj_hp || "",
          pjEmail: row.pj_email || "",
          nama: row.pj_nama || "",
          alamat: row.pj_alamat || "",
          hp: row.pj_hp || "",
          email: row.pj_email || "",
          muzakki: Array.isArray(row.muzakki) ? row.muzakki : [],
          beras: Number(row.beras) || 0,
          fitrahUang: Number(row.fitrah_uang) || 0,
          maal: Number(row.maal) || 0,
          shadaqah: Number(row.shadaqah) || 0,
          fidyah: Number(row.fidyah) || 0,
          infaq: Number(row.infaq) || 0,
          totalUang: Number(row.total_uang) || 0,
          metode: row.metode || "",
          buktiBayar: row.bukti_bayar || "",
          status: row.status || "Sah",
        }));

      if (typeof renderRekapHarian === "function") renderRekapHarian();
      if (typeof renderTotalDanBagan === "function") renderTotalDanBagan();
      if (typeof renderAll === "function") renderAll();
      if (typeof updateDropdownNota === "function") updateDropdownNota();
      renderPanelVerifikasiGerai();
      cekNotifikasiTransferQris();
      renderPencarianJamaahAdmin();
    }
  } catch (err) {
    console.error("Error saat sinkronisasi data:", err);
  }
}

muatDataDariSupabase();
window.addEventListener("DOMContentLoaded", muatDataDariSupabase);
// Otomatis perbarui data di layar setiap 5 detik tanpa perlu refresh manual
setInterval(() => {
  const elAktif = document.activeElement;
  const sedangMengetik =
    elAktif &&
    (elAktif.tagName === "INPUT" ||
      elAktif.tagName === "SELECT" ||
      elAktif.tagName === "TEXTAREA");
  if (sedangMengetik) return;

  muatDataDariSupabase();
}, 5000);
// === PANEL VERIFIKASI GERAI (KHUSUS ADMIN DI LAPTOP/HP PANITIA) ===
function isModeAdminAktif() {
  return typeof isAdmin !== "undefined"
    ? isAdmin
    : document.body.classList.contains("admin-mode") ||
        !!document.querySelector(
          ".admin-only[style*='block'], .admin-only:not([style*='none'])",
        );
}
function renderPanelVerifikasiGerai() {
  const panelGerai = document.getElementById("panel-verifikasi-gerai-admin");
  if (panelGerai) panelGerai.remove();
  return;
}

async function sahkanTransaksiGerai(idTransaksi) {
  if (
    !confirm(
      `Sahkan transaksi ${idTransaksi}? Pastikan uang tunai atau beras sudah diterima panitia.`,
    )
  ) {
    return;
  }

  const { error } = await db
    .from("transaksi_ziswaf")
    .update({ status: "Sah" })
    .eq("id", idTransaksi);

  if (error) {
    alert("Gagal mengesahkan transaksi: " + error.message);
    return;
  }

  alert(`Transaksi ${idTransaksi} berhasil disahkan dan masuk ke data induk!`);
  await muatDataDariSupabase();
}

// === PANEL VERIFIKASI PEMBAYARAN MASUK TERPADU (KHUSUS ADMIN) ===
function cekNotifikasiTransferQris() {
  if (!isModeAdminAktif()) {
    const existing = document.getElementById("panel-notif-transfer-admin");
    if (existing) existing.remove();
    return;
  }

  // Saring semua transaksi yang masih berstatus "Menunggu Verifikasi" (Transfer, QRIS, Tunai, maupun Beras)
  const notifBaru = transaksiList.filter(
    (t) =>
      !String(t.id || "").startsWith("SETTING-") &&
      t.status === "Menunggu Verifikasi",
  );

  let banner = document.getElementById("panel-notif-transfer-admin");

  if (notifBaru.length === 0) {
    if (banner) banner.remove();
    return;
  }

  if (!banner) {
    banner = document.createElement("div");
    banner.id = "panel-notif-transfer-admin";
    banner.style.cssText =
      "background:#ecfdf5; border:2px solid #10b981; border-radius:12px; padding:14px 16px; margin:14px auto; max-width:960px; box-shadow:0 4px 12px rgba(0,0,0,0.06);";

    const targetUtama = document.querySelector("main") || document.body;
    targetUtama.insertBefore(banner, targetUtama.firstChild);
  }

  banner.innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
      <strong style="color:#065f46; font-size:15px;">
        🔔 Verifikasi Pembayaran Masuk (${notifBaru.length})
      </strong>
      <button
        type="button"
        onclick="tandaiSemuaNotifDibaca()"
        style="background:transparent; border:1px solid #059669; color:#065f46; padding:4px 10px; border-radius:6px; font-size:12px; cursor:pointer;"
      >
        Tandai Semua Sudah Dicek
      </button>
    </div>
    <div style="display:flex; flex-direction:column; gap:8px;">
      ${notifBaru
        .map((t) => {
          const nominal =
            t.beras > 0 && t.totalUang > 0
              ? `${formatRupiah(t.totalUang)} + ${t.beras} kg Beras`
              : t.beras > 0
                ? `${t.beras} kg Beras`
                : formatRupiah(t.totalUang);
          const tombolBukti = t.buktiBayar
            ? `<button type="button" onclick="lihatBuktiBayar('${t.id}')" style="background:#0284c7; color:#fff; border:none; padding:6px 10px; border-radius:6px; font-size:12px; font-weight:600; cursor:pointer;">📄 Lihat Bukti</button>`
            : "";
          return `
            <div style="background:#ffffff; border:1px solid #a7f3d0; border-radius:8px; padding:10px 12px; display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap;">
              <div>
                <div style="font-weight:700; color:#1f2937;">${t.pjNama || t.nama} <span style="font-size:12px; color:#6b7280;">(${t.id})</span></div>
                <div style="font-size:13px; color:#047857;">Metode: <strong>${t.metode}</strong> — <strong>${nominal}</strong></div>
              </div>
              <div style="display:flex; gap:8px; align-items:center;">
                ${tombolBukti}
                <button
                  type="button"
                  onclick="tandaiNotifDibaca('${t.id}')"
                  style="background:#10b981; color:#fff; border:none; padding:6px 12px; border-radius:6px; font-weight:600; cursor:pointer; font-size:12px;"
                >
                  ✓ Sudah Dicek
                </button>
                <button
                  type="button"
                  onclick="tolakTransaksiTransferQris('${t.id}')"
                  style="background:#ef4444; color:#fff; border:none; padding:6px 12px; border-radius:6px; font-weight:600; cursor:pointer; font-size:12px;"
                >
                  ✕ Tolak
                </button>
              </div>
            </div>
          `;
        })
        .join("")}
    </div>
  `;
}

async function tandaiNotifDibaca(idTransaksi) {
  const { error } = await db
    .from("transaksi_ziswaf")
    .update({ status: "Sah" })
    .eq("id", idTransaksi);

  if (error) {
    alert("Gagal mengesahkan transaksi di database: " + error.message);
    return;
  }

  const trx = transaksiList.find((t) => String(t.id) === String(idTransaksi));
  if (trx) trx.status = "Sah";

  cekNotifikasiTransferQris();
  if (typeof renderRekapHarian === "function") renderRekapHarian();
  if (typeof renderTotalDanBagan === "function") renderTotalDanBagan();
  if (typeof renderDropdownNota === "function") renderDropdownNota();
  if (typeof renderAll === "function") renderAll();
}

async function tandaiSemuaNotifDibaca() {
  const antreanIds = transaksiList
    .filter(
      (t) =>
        !String(t.id || "").startsWith("SETTING-") &&
        t.status === "Menunggu Verifikasi",
    )
    .map((t) => t.id);

  if (antreanIds.length === 0) return;

  const { error } = await db
    .from("transaksi_ziswaf")
    .update({ status: "Sah" })
    .in("id", antreanIds);

  if (error) {
    alert("Gagal mengesahkan semua transaksi: " + error.message);
    return;
  }

  transaksiList.forEach((t) => {
    if (antreanIds.includes(t.id)) t.status = "Sah";
  });

  cekNotifikasiTransferQris();
  if (typeof renderRekapHarian === "function") renderRekapHarian();
  if (typeof renderTotalDanBagan === "function") renderTotalDanBagan();
  if (typeof renderDropdownNota === "function") renderDropdownNota();
  if (typeof renderAll === "function") renderAll();
}
function lihatBuktiBayar(idTransaksi) {
  const trx = transaksiList.find((t) => t.id === idTransaksi);
  if (!trx || !trx.buktiBayar) {
    alert("Bukti pembayaran tidak ditemukan.");
    return;
  }

  const lama = document.getElementById("modal-bukti-transfer-admin");
  if (lama) lama.remove();

  const overlay = document.createElement("div");
  overlay.id = "modal-bukti-transfer-admin";
  overlay.style.cssText =
    "position:fixed; inset:0; background:rgba(0,0,0,0.7); display:flex; align-items:center; justify-content:center; z-index:9999; padding:16px;";
  overlay.onclick = (e) => {
    if (e.target === overlay) overlay.remove();
  };

  overlay.innerHTML = `
    <div style="background:#ffffff; border-radius:12px; max-width:480px; width:100%; padding:16px; box-shadow:0 10px 25px rgba(0,0,0,0.3); text-align:center;">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
        <strong style="color:#065f46; font-size:15px;">Bukti Bayar — ${trx.pjNama || trx.nama} (${trx.id})</strong>
        <button type="button" onclick="document.getElementById('modal-bukti-transfer-admin').remove()" style="background:#ef4444; color:#fff; border:none; border-radius:6px; padding:4px 10px; font-weight:700; cursor:pointer;">✕</button>
      </div>
      <img src="${trx.buktiBayar}" alt="Bukti Transfer" style="max-width:100%; max-height:70vh; border-radius:8px; border:1px solid #d1d5db; object-fit:contain;" />
    </div>
  `;

  document.body.appendChild(overlay);
}
// === FITUR AUTO-FILL DATA JAMAAH LAMA (KHUSUS ADMIN LINTAS TAHUN) ===
function renderPencarianJamaahAdmin() {
  const inputNama = document.getElementById("pj-nama");
  if (!inputNama) return;

  const wadahLama = document.getElementById("box-pencarian-jamaah-admin");

  // Sembunyikan jika bukan Mode Admin (menjaga privasi data jamaah)
  if (!isModeAdminAktif()) {
    if (wadahLama) wadahLama.remove();
    return;
  }

  if (wadahLama) return; // Sudah terpasang

  const box = document.createElement("div");
  box.id = "box-pencarian-jamaah-admin";
  box.style.cssText =
    "background:#f0fdf4; border:1.5px solid #16a34a; border-radius:10px; padding:12px 14px; margin-bottom:16px;";

  box.innerHTML = `
    <label style="display:block; font-weight:700; color:#1d4ed8; font-size:13px; margin-bottom:6px;">
      🔍 Isi Otomatis Data Jamaah Terdaftar (Arsip 2026 / Tahun Sebelumnya)
    </label>
    <div style="position:relative;">
      <input
        type="text"
        id="input-cari-jamaah-lama"
        placeholder="Ketik nama kepala keluarga atau nomor HP untuk mengisi form otomatis..."
        autocomplete="off"
        oninput="cariDanTampilkanSaranJamaah(this.value)"
        style="width:100%; padding:9px 12px; border:1px solid #86efac; border-radius:8px; font-size:13px; background:#ffffff;"
      />
      <div
        id="hasil-saran-jamaah-lama"
        style="display:none; position:absolute; left:0; right:0; top:100%; margin-top:4px; background:#ffffff; border:1px solid #cbd5e1; border-radius:8px; box-shadow:0 8px 20px rgba(0,0,0,0.12); max-height:240px; overflow-y:auto; z-index:999;"
      ></div>
    </div>
    <small style="display:block; color:#1d4ed8; font-size:11.5px; margin-top:5px;">
      Pilih nama dari daftar untuk mengisi otomatis Nama, No. HP, Email, Alamat, dan seluruh daftar Muzakki keluarga.
    </small>
  `;

  // Sisipkan tepat di atas bagian Data Diri Penanggung Jawab
  const sectionForm =
    inputNama.closest(".form-section") || inputNama.parentElement.parentElement;
  sectionForm.parentElement.insertBefore(box, sectionForm);
}

function cariDanTampilkanSaranJamaah(kataKunci) {
  const dropdown = document.getElementById("hasil-saran-jamaah-lama");
  if (!dropdown) return;

  const q = (kataKunci || "").trim().toLowerCase();
  if (q.length < 2) {
    dropdown.style.display = "none";
    dropdown.innerHTML = "";
    return;
  }

  // Ambil data unik per kepala keluarga (prioritaskan transaksi terbaru)
  const petaKeluarga = new Map();
  [...transaksiList].reverse().forEach((t) => {
    const nama = (t.pjNama || t.nama || "").trim();
    const hp = (t.pjHp || t.hp || "").trim();
    if (!nama) return;

    const kunciUnik = `${nama.toLowerCase()}|${hp}`;
    if (!petaKeluarga.has(kunciUnik)) {
      petaKeluarga.set(kunciUnik, t);
    }
  });

  const cocok = Array.from(petaKeluarga.values())
    .filter((t) => {
      const nama = (t.pjNama || t.nama || "").toLowerCase();
      const hp = (t.pjHp || t.hp || "").toLowerCase();
      const alamat = (t.pjAlamat || t.alamat || "").toLowerCase();
      const daftarMuz = Array.isArray(t.muzakki)
        ? t.muzakki.join(" ").toLowerCase()
        : "";
      return (
        nama.includes(q) ||
        hp.includes(q) ||
        alamat.includes(q) ||
        daftarMuz.includes(q)
      );
    })
    .slice(0, 8);

  if (cocok.length === 0) {
    dropdown.style.display = "block";
    dropdown.innerHTML = `<div style="padding:10px 12px; font-size:12.5px; color:#64748b;">Tidak ditemukan data jamaah yang cocok dengan "${kataKunci}".</div>`;
    return;
  }

  dropdown.style.display = "block";
  dropdown.innerHTML = cocok
    .map((t) => {
      const nama = t.pjNama || t.nama || "-";
      const hp = t.pjHp || t.hp || "-";
      const alamat = t.pjAlamat || t.alamat || "-";
      const listMuz =
        Array.isArray(t.muzakki) && t.muzakki.length > 0
          ? t.muzakki.join(", ")
          : "-";
      const tahunTerakhir = (t.tanggal || "").slice(0, 4) || "-";

      return `
        <div
          onclick="terapkanDataJamaahLama('${t.id}')"
          style="padding:10px 12px; border-bottom:1px solid #f1f5f9; cursor:pointer; transition:background 0.15s;"
          onmouseover="this.style.background='#f0fdf4'"
          onmouseout="this.style.background='#ffffff'"
        >
          <div style="font-weight:700; color:#0f172a; font-size:13px;">
            ${nama} <span style="font-weight:400; color:#64748b; font-size:12px;">(${hp}) — Arsip ${tahunTerakhir}</span>
          </div>
          <div style="font-size:12px; color:#475569; margin-top:2px;">📍 ${alamat}</div>
          <div style="font-size:11.5px; color:#059669; margin-top:2px;">👥 Muzakki: ${listMuz}</div>
        </div>
      `;
    })
    .join("");
}

function terapkanDataJamaahLama(idTransaksiReferensi) {
  const trx = transaksiList.find((t) => t.id === idTransaksiReferensi);
  if (!trx) return;

  // 1. Isi data diri penanggung jawab
  const elNama = document.getElementById("pj-nama");
  const elHp = document.getElementById("pj-hp");
  const elEmail = document.getElementById("pj-email");
  const elAlamat = document.getElementById("pj-alamat");

  if (elNama) elNama.value = trx.pjNama || trx.nama || "";
  if (elHp) elHp.value = trx.pjHp || trx.hp || "";
  if (elEmail) elEmail.value = trx.pjEmail || trx.email || "";
  if (elAlamat) elAlamat.value = trx.pjAlamat || trx.alamat || "";

  // 2. Isi otomatis seluruh daftar nama muzakki keluarga
  const daftarMuzakki =
    Array.isArray(trx.muzakki) && trx.muzakki.length > 0
      ? trx.muzakki
      : [trx.pjNama || trx.nama || ""];

  const muzContainer = document.getElementById("muzakki-list");
  if (muzContainer) {
    muzContainer.innerHTML = "";
    daftarMuzakki.forEach((namaMuz, idx) => {
      if (typeof tambahMuzakki === "function") {
        tambahMuzakki();
        const inputs = muzContainer.querySelectorAll("input");
        if (inputs[idx]) inputs[idx].value = namaMuz;
      }
    });
  }

  // Perbarui kalkulasi otomatis jika tersedia
  if (typeof hitungTotal === "function") hitungTotal();

  // Tutup dropdown saran & bersihkan kotak cari
  const dropdown = document.getElementById("hasil-saran-jamaah-lama");
  const inputCari = document.getElementById("input-cari-jamaah-lama");
  if (dropdown) dropdown.style.display = "none";
  if (inputCari) inputCari.value = "";
}

// === TOLAK TRANSAKSI TRANSFER / QRIS & KONFIRMASI WA KE JAMAAH ===
async function tolakTransaksiTransferQris(idTransaksi) {
  const trx = transaksiList.find((t) => t.id === idTransaksi);
  if (!trx) return;

  const namaJamaah = trx.pjNama || trx.nama || "Bapak/Ibu";
  const alasan = prompt(
    `Tolak transaksi ${namaJamaah} (${trx.id})?\n\nTuliskan alasan penolakan untuk dikirim ke WhatsApp jamaah:`,
    "Nominal transfer tidak sesuai / bukti pembayaran kurang jelas.",
  );

  // Jika admin menekan Batal pada dialog
  if (alasan === null) return;

  const alasanBersih =
    alasan.trim() || "Data atau bukti transfer belum sesuai.";

  try {
    // Hapus transaksi tidak valid dari Supabase agar tidak masuk pembukuan & nota
    const { error } = await db
      .from("transaksi_ziswaf")
      .delete()
      .eq("id", idTransaksi);

    if (error) {
      alert("Gagal menghapus transaksi dari database: " + error.message);
      return;
    }

    // Perbarui daftar lokal & tampilan dashboard
    transaksiList = transaksiList.filter((t) => t.id !== idTransaksi);
    if (typeof renderAll === "function") renderAll();
    cekNotifikasiTransferQris();

    // Format nomor HP jamaah ke kode internasional 62
    let noWa = (trx.pjHp || trx.hp || "").replace(/[^0-9]/g, "");
    if (noWa.startsWith("0")) {
      noWa = "62" + noWa.slice(1);
    }

    if (noWa) {
      const pesan =
        `Assalamu'alaikum Wr. Wb. Yth. Bapak/Ibu *${namaJamaah}*,\n\n` +
        `Kami dari *UPZ / Panitia ZISWAF Masjid Al-Falah Grand Depok City* menginformasikan bahwa pengajuan ZISWAF Anda dengan rincian:\n` +
        `• No. Invoice: *${trx.id}*\n` +
        `• Metode: *${trx.metode}*\n` +
        `• Nominal Tercatat: *${formatRupiah(trx.totalUang)}*\n\n` +
        `Belum dapat kami sahkan karena kendala berikut:\n` +
        `*"${alasanBersih}"*\n\n` +
        `Mohon konfirmasi atau silakan lakukan input ulang dengan bukti pembayaran yang sesuai. Terima kasih.\n` +
        `Wassalamu'alaikum Wr. Wb.`;

      window.open(
        `https://wa.me/${noWa}?text=${encodeURIComponent(pesan)}`,
        "_blank",
      );
    } else {
      alert(
        "Transaksi telah ditolak dan dihapus dari pembukuan (nomor WhatsApp jamaah tidak tersedia).",
      );
    }
  } catch (err) {
    console.error("Error saat menolak transaksi:", err);
    alert("Terjadi kesalahan saat memproses penolakan transaksi.");
  }
}

// === PENGATURAN & KALKULATOR TARIF ZAKAT FITRAH (TITIP BELI BERAS) ===
const ID_SETTING_TARIF_FITRAH = "SETTING-TARIF-FITRAH";
let tarifFitrahPerJiwa =
  Number(localStorage.getItem("ziswaf_tarif_fitrah")) || 45000;

async function muatTarifFitrahDariSupabase() {
  try {
    const { data, error } = await db
      .from("transaksi_ziswaf")
      .select("fitrah_uang")
      .eq("id", ID_SETTING_TARIF_FITRAH)
      .maybeSingle();

    if (!error && data && Number(data.fitrah_uang) > 0) {
      tarifFitrahPerJiwa = Number(data.fitrah_uang);
      localStorage.setItem("ziswaf_tarif_fitrah", String(tarifFitrahPerJiwa));
    }
  } catch (e) {
    console.warn("Menggunakan tarif fitrah lokal:", e);
  }
  perbaruiInfoTarifFitrah();
}

function terapkanOtomatisFitrahUang() {
  const inputFitrah = document.getElementById("fitrah-uang");
  if (!inputFitrah) return;
  const jmlMuzakki = Math.max(
    1,
    document.querySelectorAll(".muzakki-input").length,
  );
  const totalFitrah = jmlMuzakki * tarifFitrahPerJiwa;
  inputFitrah.value = totalFitrah.toLocaleString("id-ID");
  hitungTotal();
}

async function ubahTarifFitrahAdmin() {
  if (!isAdmin) return;
  const inputBaru = prompt(
    `Masukkan besaran Zakat Fitrah (Uang / Titip Beli Beras) per Jiwa saat ini (Rp):\n\nTarif aktif sekarang: ${formatRupiah(tarifFitrahPerJiwa)}`,
    String(tarifFitrahPerJiwa),
  );
  if (inputBaru === null) return;

  const nominalBaru = Number(inputBaru.replace(/\D/g, ""));
  if (!nominalBaru || nominalBaru < 1000) {
    alert("Nominal tidak valid. Masukkan angka dalam Rupiah, contoh: 45000");
    return;
  }

  tarifFitrahPerJiwa = nominalBaru;
  localStorage.setItem("ziswaf_tarif_fitrah", String(nominalBaru));
  perbaruiInfoTarifFitrah();

  try {
    const { error } = await db.from("transaksi_ziswaf").upsert([
      {
        id: ID_SETTING_TARIF_FITRAH,
        tanggal: new Date().toISOString().split("T")[0],
        pj_nama: "PENGATURAN TARIF ZAKAT FITRAH",
        pj_hp: "-",
        pj_alamat: "-",
        muzakki: [],
        beras: 0,
        fitrah_uang: nominalBaru,
        maal: 0,
        shadaqah: 0,
        fidyah: 0,
        infaq: 0,
        total_uang: 0,
        metode: "SYSTEM_SETTING",
        status: "SETTING",
      },
    ]);

    if (error) {
      alert(
        "Tarif tersimpan di perangkat ini, namun gagal sinkron ke server: " +
          error.message,
      );
    } else {
      alert(
        `Berhasil! Tarif Zakat Fitrah (Titip Beli Beras) diperbarui menjadi ${formatRupiah(nominalBaru)} / jiwa.`,
      );
    }
  } catch (err) {
    console.error("Gagal simpan tarif fitrah:", err);
  }
}

function terapkanOtomatisFitrahBeras() {
  const inputBeras = document.getElementById("fitrah-beras");
  if (!inputBeras) return;
  const jmlMuzakki = Math.max(
    1,
    document.querySelectorAll(".muzakki-input").length,
  );
  const totalBeras = (jmlMuzakki * 2.5).toFixed(1).replace(/\.0$/, "");
  inputBeras.value = totalBeras;
  hitungTotal();
}

function hitungBerasDariLiter() {
  const inputBeras = document.getElementById("fitrah-beras");
  if (!inputBeras) return;
  const jmlMuzakki = Math.max(
    1,
    document.querySelectorAll(".muzakki-input").length,
  );
  const saranLiter = (jmlMuzakki * 3.5).toFixed(1).replace(/\.0$/, "");
  const inputLiter = prompt(
    `Masukkan jumlah beras dalam satuan LITER:\n(Standar 1 jiwa = 3,5 liter = 2,5 kg. Untuk ${jmlMuzakki} jiwa = ${saranLiter} liter)`,
    saranLiter,
  );
  if (inputLiter === null) return;

  const literVal = parseFloat(inputLiter.replace(",", "."));
  if (!literVal || literVal <= 0) {
    alert("Masukkan angka liter yang valid, contoh: 3.5 atau 7");
    return;
  }

  // Konversi standar BAZNAS: 3,5 liter = 2,5 kg (rasio 2.5 / 3.5)
  const hasilKg = ((literVal / 3.5) * 2.5).toFixed(2).replace(/\.?0+$/, "");
  inputBeras.value = hasilKg;
  hitungTotal();
}

function perbaruiInfoTarifFitrah() {
  const jmlMuzakki = Math.max(
    1,
    document.querySelectorAll(".muzakki-input").length,
  );

  // 1. Kotak Panduan & Isi Otomatis Zakat Fitrah - Beras (kg & Liter)
  const inputBeras = document.getElementById("fitrah-beras");
  if (inputBeras && inputBeras.parentElement) {
    let boxBeras = document.getElementById("box-info-tarif-beras");
    if (!boxBeras) {
      boxBeras = document.createElement("div");
      boxBeras.id = "box-info-tarif-beras";
      boxBeras.style.cssText =
        "margin-top:6px; padding:8px 10px; background:#fffbeb; border:1px solid #fde68a; border-radius:8px; font-size:12px; color:#92400e; display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:6px;";
      (
        inputBeras.parentElement.parentElement || inputBeras.parentElement
      ).appendChild(boxBeras);
    }

    const saranBeras = (jmlMuzakki * 2.5).toFixed(1).replace(/\.0$/, "");
    const saranLiter = (jmlMuzakki * 3.5).toFixed(1).replace(/\.0$/, "");
    const nilaiKgSaatIni = parseFloat(inputBeras.value) || 0;
    const infoKonversiSaatIni =
      nilaiKgSaatIni > 0
        ? ` • Terisi: <strong>${nilaiKgSaatIni} kg</strong> (≈ ${((nilaiKgSaatIni / 2.5) * 3.5).toFixed(1).replace(/\.0$/, "")} L)`
        : "";

    boxBeras.innerHTML = `
      <span>🌾 Takaran: <strong>2,5 kg</strong> / <strong>3,5 L</strong> per jiwa (${jmlMuzakki} jiwa = <strong>${saranBeras} kg</strong> / <strong>${saranLiter} L</strong>)${infoKonversiSaatIni}</span>
      <div style="display:flex; gap:5px; align-items:center; flex-wrap:wrap;">
        <button type="button" onclick="terapkanOtomatisFitrahBeras()" style="background:#d97706; color:#fff; border:none; padding:4px 8px; border-radius:6px; font-size:11px; font-weight:600; cursor:pointer;">⚡ Isi ${saranBeras} kg</button>
        <button type="button" onclick="hitungBerasDariLiter()" style="background:#1d4ed8; color:#fff; border:none; padding:4px 8px; border-radius:6px; font-size:11px; font-weight:600; cursor:pointer;">🔄 Hitung Liter</button>
      </div>
    `;
  }

  // 2. Kotak Panduan & Isi Otomatis Zakat Fitrah - Uang (Titip Beli Beras)
  const inputFitrah = document.getElementById("fitrah-uang");
  if (inputFitrah && inputFitrah.parentElement) {
    let boxInfo = document.getElementById("box-info-tarif-fitrah");
    if (!boxInfo) {
      boxInfo = document.createElement("div");
      boxInfo.id = "box-info-tarif-fitrah";
      boxInfo.style.cssText =
        "margin-top:6px; padding:8px 10px; background:#f0fdf4; border:1px solid #bbf7d0; border-radius:8px; font-size:12px; color:#166534; display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:6px;";
      (
        inputFitrah.parentElement.parentElement || inputFitrah.parentElement
      ).appendChild(boxInfo);
    }

    const saranTotal = jmlMuzakki * tarifFitrahPerJiwa;
    const tombolAdmin = isAdmin
      ? `<button type="button" onclick="ubahTarifFitrahAdmin()" style="background:#0f766e; color:#fff; border:none; padding:4px 8px; border-radius:6px; font-size:11px; font-weight:600; cursor:pointer;">⚙️ Ubah Tarif</button>`
      : "";

    boxInfo.innerHTML = `
      <span>🌾 Titip beli beras: <strong>${formatRupiah(tarifFitrahPerJiwa)}/jiwa</strong> (${jmlMuzakki} jiwa = <strong>${formatRupiah(saranTotal)}</strong>)</span>
      <div style="display:flex; gap:6px; align-items:center;">
        <button type="button" onclick="terapkanOtomatisFitrahUang()" style="background:#1d4ed8; color:#fff; border:none; padding:4px 9px; border-radius:6px; font-size:11px; font-weight:600; cursor:pointer;">⚡ Isi Otomatis</button>
        ${tombolAdmin}
      </div>
    `;
  }
}
document.addEventListener("DOMContentLoaded", () => {
  setTimeout(muatTarifFitrahDariSupabase, 600);
});
// === PENGATURAN & KALKULATOR TARIF FIDYAH (KEBIJAKAN DKM & SYARIAT) ===
const ID_SETTING_TARIF_FIDYAH = "SETTING-TARIF-FIDYAH";
let tarifFidyahPerHari =
  Number(localStorage.getItem("ziswaf_tarif_fidyah")) || 50000;

async function muatTarifFidyahDariSupabase() {
  try {
    const { data, error } = await db
      .from("transaksi_ziswaf")
      .select("fidyah")
      .eq("id", ID_SETTING_TARIF_FIDYAH)
      .maybeSingle();

    if (!error && data && Number(data.fidyah) > 0) {
      tarifFidyahPerHari = Number(data.fidyah);
      localStorage.setItem("ziswaf_tarif_fidyah", String(tarifFidyahPerHari));
    }
  } catch (e) {
    console.warn("Menggunakan tarif fidyah lokal:", e);
  }
  perbaruiInfoTarifFidyah();
}

function hitungOtomatisFidyah() {
  const inputFidyah = document.getElementById("fidyah");
  if (!inputFidyah) return;

  const hariEl = document.getElementById("fidyah-calc-hari");
  const jiwaEl = document.getElementById("fidyah-calc-jiwa");
  const jmlHari = Math.max(1, parseInt(hariEl ? hariEl.value : "1", 10) || 1);
  const jmlJiwa = Math.max(1, parseInt(jiwaEl ? jiwaEl.value : "1", 10) || 1);

  const totalFidyah = jmlHari * jmlJiwa * tarifFidyahPerHari;
  inputFidyah.value = totalFidyah.toLocaleString("id-ID");
  hitungTotal();
}

async function ubahTarifFidyahAdmin() {
  if (!isAdmin) return;
  const inputBaru = prompt(
    `Masukkan besaran Fidyah per Jiwa per Hari sesuai ketetapan DKM / BAZNAS (Rp):\n\nTarif aktif sekarang: ${formatRupiah(tarifFidyahPerHari)} / hari`,
    String(tarifFidyahPerHari),
  );
  if (inputBaru === null) return;

  const nominalBaru = Number(inputBaru.replace(/\D/g, ""));
  if (!nominalBaru || nominalBaru < 1000) {
    alert("Nominal tidak valid. Masukkan angka dalam Rupiah, contoh: 50000");
    return;
  }

  tarifFidyahPerHari = nominalBaru;
  localStorage.setItem("ziswaf_tarif_fidyah", String(nominalBaru));
  perbaruiInfoTarifFidyah();

  try {
    const { error } = await db.from("transaksi_ziswaf").upsert([
      {
        id: ID_SETTING_TARIF_FIDYAH,
        tanggal: new Date().toISOString().split("T")[0],
        pj_nama: "PENGATURAN TARIF FIDYAH",
        pj_hp: "-",
        pj_alamat: "-",
        muzakki: [],
        beras: 0,
        fitrah_uang: 0,
        maal: 0,
        shadaqah: 0,
        fidyah: nominalBaru,
        infaq: 0,
        total_uang: 0,
        metode: "SYSTEM_SETTING",
        status: "SETTING",
      },
    ]);

    if (error) {
      alert(
        "Tarif fidyah tersimpan di perangkat ini, namun gagal sinkron ke server: " +
          error.message,
      );
    } else {
      alert(
        `Berhasil! Tarif Fidyah DKM diperbarui menjadi ${formatRupiah(nominalBaru)} / hari / jiwa.`,
      );
    }
  } catch (err) {
    console.error("Gagal simpan tarif fidyah:", err);
  }
}

function perbaruiInfoTarifFidyah() {
  const inputFidyah = document.getElementById("fidyah");
  if (!inputFidyah || !inputFidyah.parentElement) return;

  let boxFidyah = document.getElementById("box-info-tarif-fidyah");
  if (!boxFidyah) {
    boxFidyah = document.createElement("div");
    boxFidyah.id = "box-info-tarif-fidyah";
    boxFidyah.style.cssText =
      "margin-top:6px; padding:8px 10px; background:#eff6ff; border:1px solid #bfdbfe; border-radius:8px; font-size:12px; color:#1e3a8a; display:flex; flex-direction:column; gap:6px;";
    (
      inputFidyah.parentElement.parentElement || inputFidyah.parentElement
    ).appendChild(boxFidyah);
  }

  const nilaiSaatIni = ambilAngka("fidyah");
  const infoEstimasiHari =
    nilaiSaatIni > 0 && tarifFidyahPerHari > 0
      ? ` • Setara <strong>${(nilaiSaatIni / tarifFidyahPerHari)
          .toFixed(1)
          .replace(/\.0$/, "")} hari</strong>`
      : "";

  const tombolAdmin = isAdmin
    ? `<button type="button" onclick="ubahTarifFidyahAdmin()" style="background:#0f766e; color:#fff; border:none; padding:4px 8px; border-radius:6px; font-size:11px; font-weight:600; cursor:pointer;">⚙️ Ubah Tarif</button>`
    : "";

  const hariSebelumnya =
    document.getElementById("fidyah-calc-hari")?.value || "30";
  const jiwaSebelumnya =
    document.getElementById("fidyah-calc-jiwa")?.value || "1";

  boxFidyah.innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:4px;">
      <span>🍲 Ketetapan DKM: <strong>${formatRupiah(tarifFidyahPerHari)}/hari/jiwa</strong>${infoEstimasiHari}</span>
      ${tombolAdmin}
    </div>
    <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
      <label style="font-size:11px;">Hari:
        <input type="number" id="fidyah-calc-hari" min="1" value="${hariSebelumnya}" style="width:52px; padding:3px 5px; border:1px solid #93c5fd; border-radius:5px; font-size:12px;">
      </label>
      <label style="font-size:11px;">× Jiwa:
        <input type="number" id="fidyah-calc-jiwa" min="1" value="${jiwaSebelumnya}" style="width:46px; padding:3px 5px; border:1px solid #93c5fd; border-radius:5px; font-size:12px;">
      </label>
      <button type="button" onclick="hitungOtomatisFidyah()" style="background:#1d4ed8; color:#fff; border:none; padding:4px 9px; border-radius:6px; font-size:11px; font-weight:600; cursor:pointer;">🧮 Terapkan</button>
    </div>
  `;
  // Sejajarkan rata atas semua kolom pada bagian C agar judul kiri & kanan lurus
  const gridPilihan =
    inputFidyah.closest(".form-grid, .grid-2, [style*='grid']") ||
    inputFidyah.parentElement?.parentElement?.parentElement;
  if (gridPilihan) {
    gridPilihan.style.alignItems = "start";
  }
}

document.addEventListener("DOMContentLoaded", () => {
  setTimeout(muatTarifFidyahDariSupabase, 700);
});
// === KOTAK PANDUAN NIAT & DOA ZAKAT FITRAH ===
function tampilkanPanduanDoaZakat() {
  const inputFitrahBeras = document.getElementById("fitrah-beras");
  if (!inputFitrahBeras) return;

  // Cari kontainer induk bagian C atau area sebelum tombol Lanjut
  const gridPilihan =
    inputFitrahBeras.closest(".form-grid, .grid-2, [style*='grid']") ||
    inputFitrahBeras.parentElement?.parentElement?.parentElement;
  if (!gridPilihan || !gridPilihan.parentElement) return;

  if (document.getElementById("box-panduan-doa-zakat")) return;

  const boxDoa = document.createElement("div");
  boxDoa.id = "box-panduan-doa-zakat";
  boxDoa.style.cssText =
    "margin: 14px 0; border: 1px solid #cbd5e1; border-radius: 10px; background: #f8fafc; overflow: hidden; font-size: 13px; color: #1e293b;";

  boxDoa.innerHTML = `
    <button type="button" id="btn-toggle-doa-zakat" style="width:100%; text-align:left; padding:10px 14px; background:#eff6ff; border:none; color:#1e3a8a; font-weight:600; font-size:17px; cursor:pointer; display:flex; justify-content:space-between; align-items:center;">
      <span>🤲 Panduan Niat & Doa Menunaikan Zakat Fitrah (Klik untuk buka/tutup)</span>
      <span id="ikon-toggle-doa">▼</span>
    </button>
    <div id="isi-panduan-doa-zakat" style="display:none; padding:14px; border-top:1px solid #dbeafe; line-height:1.6;">
      <div style="margin-bottom:14px; padding-bottom:12px; border-bottom:1px dashed #cbd5e1;">
        <div style="font-weight:700; color:#0f766e; margin-bottom:4px;">1. Niat Zakat Fitrah untuk Diri Sendiri</div>
        <div dir="rtl" style="font-size:18px; font-family:'Traditional Arabic','Scheherazade',serif; text-align:right; color:#0f172a; margin:6px 0; line-height:1.9;">
          نَوَيْتُ أَنْ أُخْرِجَ زَكَاةَ الْفِطْرِ عَنْ نَفْسِيْ فَرْضًا لِلّٰهِ تَعَالَى
        </div>
        <div style="font-style:italic; color:#334155; font-size:12.5px;">
          "Nawaitu an ukhrija zakaatal fithri 'an nafsii fardhan lillaahi ta'aalaa."
        </div>
        <div style="color:#475569; font-size:12px; margin-top:3px;">
          <strong>Artinya:</strong> "Aku niat mengeluarkan zakat fitrah untuk diriku sendiri, fardu karena Allah Ta'ala."
        </div>
      </div>

      <div style="margin-bottom:14px; padding-bottom:12px; border-bottom:1px dashed #cbd5e1;">
        <div style="font-weight:700; color:#0f766e; margin-bottom:4px;">2. Niat Zakat Fitrah untuk Diri Sendiri & Seluruh Keluarga</div>
        <div dir="rtl" style="font-size:18px; font-family:'Traditional Arabic','Scheherazade',serif; text-align:right; color:#0f172a; margin:6px 0; line-height:1.9;">
          نَوَيْتُ أَنْ أُخْرِجَ زَكَاةَ الْفِطْرِ عَنِّيْ وَعَنْ جَمِيْعِ مَا يَلْزَمُنِيْ نَفَقَاتُهُمْ شَرْعًا فَرْضًا لِلّٰهِ تَعَالَى
        </div>
        <div style="font-style:italic; color:#334155; font-size:12.5px;">
          "Nawaitu an ukhrija zakaatal fithri 'annii wa 'an jamii'i maa yalzamunii nafaqaatuhum syar'an fardhan lillaahi ta'aalaa."
        </div>
        <div style="color:#475569; font-size:12px; margin-top:3px;">
          <strong>Artinya:</strong> "Aku niat mengeluarkan zakat fitrah untuk diriku dan seluruh orang yang nafkahnya menjadi tanggunganku, fardu karena Allah Ta'ala."
        </div>
      </div>

      <div>
        <div style="font-weight:700; color:#1d4ed8; margin-bottom:4px;">3. Doa Penerima Zakat (Dibaca Amil / Panitia)</div>
        <div dir="rtl" style="font-size:18px; font-family:'Traditional Arabic','Scheherazade',serif; text-align:right; color:#0f172a; margin:6px 0; line-height:1.9;">
          آجَرَكَ اللّٰهُ فِيْمَا أَعْطَيْتَ وَبَارَكَ فِيْمَا أَبْقَيْتَ وَجَعَلَهُ لَكَ طَهُوْرًا
        </div>
        <div style="font-style:italic; color:#334155; font-size:12.5px;">
          "Aajarakallaahu fiimaa a'thaita, wa baaraka fiimaa abqaita, wa ja'alahu laka thahuuraa."
        </div>
        <div style="color:#475569; font-size:12px; margin-top:3px;">
          <strong>Artinya:</strong> "Semoga Allah memberikan pahala atas apa yang engkau berikan, memberkahi harta yang masih tersisa, dan menjadikannya pembersih (dosa) bagimu."
        </div>
      </div>
    </div>
  `;

  gridPilihan.parentElement.insertBefore(boxDoa, gridPilihan.nextSibling);

  const btnToggle = document.getElementById("btn-toggle-doa-zakat");
  const isiDoa = document.getElementById("isi-panduan-doa-zakat");
  const ikonToggle = document.getElementById("ikon-toggle-doa");

  btnToggle.addEventListener("click", () => {
    const terbuka = isiDoa.style.display === "block";
    isiDoa.style.display = terbuka ? "none" : "block";
    ikonToggle.textContent = terbuka ? "▼" : "▲";
  });
}

document.addEventListener("DOMContentLoaded", () => {
  setTimeout(tampilkanPanduanDoaZakat, 500);
});
// === PENGATURAN JADWAL BUKA & TUTUP ZAKAT FITRAH & FIDYAH ===
const ID_SETTING_JADWAL_FITRAH = "SETTING-JADWAL-FITRAH";
let jadwalBukaFitrah = localStorage.getItem("ziswaf_jadwal_buka_fitrah") || "";
let jadwalTutupFitrah =
  localStorage.getItem("ziswaf_jadwal_tutup_fitrah") || "";
let statusTutupManual =
  localStorage.getItem("ziswaf_tutup_manual_fitrah") === "true";

async function muatJadwalFitrahDariSupabase() {
  try {
    const { data, error } = await db
      .from("transaksi_ziswaf")
      .select("pj_nama, pj_hp, status")
      .eq("id", ID_SETTING_JADWAL_FITRAH)
      .maybeSingle();

    if (!error && data) {
      // pj_hp menyimpan waktu BUKA, pj_nama menyimpan waktu TUTUP
      if (data.pj_hp && data.pj_hp !== "-" && data.pj_hp !== "BELUM_DIATUR") {
        jadwalBukaFitrah = data.pj_hp;
        localStorage.setItem("ziswaf_jadwal_buka_fitrah", jadwalBukaFitrah);
      } else {
        jadwalBukaFitrah = "";
        localStorage.removeItem("ziswaf_jadwal_buka_fitrah");
      }

      if (data.pj_nama && data.pj_nama !== "BELUM_DIATUR") {
        jadwalTutupFitrah = data.pj_nama;
        localStorage.setItem("ziswaf_jadwal_tutup_fitrah", jadwalTutupFitrah);
      } else {
        jadwalTutupFitrah = "";
        localStorage.removeItem("ziswaf_jadwal_tutup_fitrah");
      }

      statusTutupManual = data.status === "TUTUP";
      localStorage.setItem(
        "ziswaf_tutup_manual_fitrah",
        String(statusTutupManual),
      );
    }
  } catch (e) {
    console.warn("Menggunakan jadwal lokal:", e);
  }
  terapkanStatusBukaTutupFitrah();
}

// Mengembalikan status: "BUKA" | "BELUM_BUKA" | "TUTUP_MANUAL" | "SUDAH_TUTUP"
function cekStatusJadwalFitrah() {
  if (statusTutupManual) return "TUTUP_MANUAL";
  const sekarang = Date.now();

  if (jadwalBukaFitrah) {
    const waktuBuka = new Date(jadwalBukaFitrah).getTime();
    if (!isNaN(waktuBuka) && sekarang < waktuBuka) {
      return "BELUM_BUKA";
    }
  }

  if (jadwalTutupFitrah) {
    const waktuTutup = new Date(jadwalTutupFitrah).getTime();
    if (!isNaN(waktuTutup) && sekarang >= waktuTutup) {
      return "SUDAH_TUTUP";
    }
  }

  return "BUKA";
}

async function simpanJadwalFitrahAdmin(tutupPaksa = null) {
  if (!isAdmin) return;
  const inputBuka = document.getElementById("admin-jadwal-buka-fitrah");
  const inputTutup = document.getElementById("admin-jadwal-tutup-fitrah");

  const nilaiBuka = inputBuka ? inputBuka.value : jadwalBukaFitrah;
  const nilaiTutup = inputTutup ? inputTutup.value : jadwalTutupFitrah;

  if (nilaiBuka && nilaiTutup && new Date(nilaiBuka) >= new Date(nilaiTutup)) {
    alert("Waktu Tutup harus lebih akhir daripada Waktu Buka.");
    return;
  }

  if (tutupPaksa !== null) {
    statusTutupManual = tutupPaksa;
  }
  jadwalBukaFitrah = nilaiBuka || "";
  jadwalTutupFitrah = nilaiTutup || "";

  localStorage.setItem("ziswaf_jadwal_buka_fitrah", jadwalBukaFitrah);
  localStorage.setItem("ziswaf_jadwal_tutup_fitrah", jadwalTutupFitrah);
  localStorage.setItem("ziswaf_tutup_manual_fitrah", String(statusTutupManual));
  terapkanStatusBukaTutupFitrah();

  try {
    const { error } = await db.from("transaksi_ziswaf").upsert([
      {
        id: ID_SETTING_JADWAL_FITRAH,
        tanggal: new Date().toISOString().split("T")[0],
        pj_nama: jadwalTutupFitrah || "BELUM_DIATUR",
        pj_hp: jadwalBukaFitrah || "BELUM_DIATUR",
        pj_alamat: "-",
        muzakki: [],
        beras: 0,
        fitrah_uang: 0,
        maal: 0,
        shadaqah: 0,
        fidyah: 0,
        infaq: 0,
        total_uang: 0,
        metode: "SYSTEM_SETTING",
        status: statusTutupManual ? "TUTUP" : "BUKA",
      },
    ]);

    if (error) {
      alert(
        "Tersimpan di perangkat ini, gagal sinkron server: " + error.message,
      );
    } else {
      alert(
        "Pengaturan jadwal buka & tutup Zakat Fitrah & Fidyah berhasil disimpan!",
      );
    }
  } catch (err) {
    console.error("Gagal simpan jadwal:", err);
  }
}

function terapkanStatusBukaTutupFitrah() {
  const inputBeras = document.getElementById("fitrah-beras");
  const inputFitrahUang = document.getElementById("fitrah-uang");
  const inputFidyah = document.getElementById("fidyah");
  if (!inputBeras) return;

  const gridPilihan =
    inputBeras.closest(".form-grid, .grid-2, [style*='grid']") ||
    inputBeras.parentElement?.parentElement?.parentElement;
  if (!gridPilihan || !gridPilihan.parentElement) return;

  // 1. Panel Kontrol Jadwal Khusus Admin
  let panelAdmin = document.getElementById("panel-admin-jadwal-fitrah");
  if (isAdmin) {
    if (!panelAdmin) {
      panelAdmin = document.createElement("div");
      panelAdmin.id = "panel-admin-jadwal-fitrah";
      panelAdmin.style.cssText =
        "margin-bottom:12px; padding:10px 12px; background:#f0fdfa; border:1px solid #99f6e4; border-radius:8px; font-size:12px; color:#115e59; display:flex; flex-direction:column; gap:8px;";
      gridPilihan.parentElement.insertBefore(panelAdmin, gridPilihan);
    }
    if (!panelAdmin.dataset.rendered) {
      panelAdmin.dataset.rendered = "true";
      panelAdmin.innerHTML = `
          <div style="font-weight:700;">🕒 Pengaturan Jadwal Penerimaan Zakat Fitrah & Fidyah (Admin)</div>
          <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
            <label style="display:inline-flex; align-items:center; gap:4px;">
              <span>Mulai Buka:</span>
              <input type="datetime-local" id="admin-jadwal-buka-fitrah" value="${jadwalBukaFitrah}" style="padding:4px 6px; border:1px solid #cbd5e1; border-radius:6px; font-size:12px;">
            </label>
            <label style="display:inline-flex; align-items:center; gap:4px;">
              <span>Batas Tutup:</span>
              <input type="datetime-local" id="admin-jadwal-tutup-fitrah" value="${jadwalTutupFitrah}" style="padding:4px 6px; border:1px solid #cbd5e1; border-radius:6px; font-size:12px;">
            </label>
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button type="button" onclick="simpanJadwalFitrahAdmin(false)" style="background:#0f766e; color:#fff; border:none; padding:5px 10px; border-radius:6px; font-size:11px; font-weight:600; cursor:pointer;">💾 Simpan & Aktifkan Jadwal</button>
            <button type="button" onclick="simpanJadwalFitrahAdmin(true)" style="background:#dc2626; color:#fff; border:none; padding:5px 10px; border-radius:6px; font-size:11px; font-weight:600; cursor:pointer;">🔒 Tutup Paksa Sekarang</button>
          </div>
        `;
    }
  } else if (panelAdmin) {
    panelAdmin.remove();
  }

  // 2. Cek Status & Kunci/Buka 3 Input (Beras, Fitrah Uang, Fidyah)
  const statusJadwal = cekStatusJadwalFitrah();
  const terkunci = statusJadwal !== "BUKA";

  const daftarInputTerkunci = [inputBeras, inputFitrahUang, inputFidyah].filter(
    Boolean,
  );

  daftarInputTerkunci.forEach((el) => {
    el.disabled = terkunci;
    if (terkunci) {
      el.value = el.id === "fitrah-beras" ? "" : "0";
      el.style.backgroundColor = "#f1f5f9";
      el.style.cursor = "not-allowed";
    } else {
      el.style.backgroundColor = "";
      el.style.cursor = "";
    }

    const containerKartu = el.parentElement?.parentElement || el.parentElement;
    if (containerKartu) {
      containerKartu
        .querySelectorAll("button, input[type='number']")
        .forEach((btn) => {
          if (btn !== el && !btn.textContent.includes("Ubah Tarif")) {
            btn.disabled = terkunci;
            btn.style.opacity = terkunci ? "0.5" : "1";
            btn.style.cursor = terkunci ? "not-allowed" : "pointer";
          }
        });
    }
  });

  // 3. Banner Info Status Jadwal untuk Jamaah
  let bannerJadwal = document.getElementById("banner-status-jadwal-fitrah");
  if (!bannerJadwal) {
    bannerJadwal = document.createElement("div");
    bannerJadwal.id = "banner-status-jadwal-fitrah";
    gridPilihan.parentElement.insertBefore(bannerJadwal, gridPilihan);
  }

  const formatTgl = (isoStr) =>
    new Date(isoStr).toLocaleString("id-ID", {
      dateStyle: "full",
      timeStyle: "short",
    });

  if (statusJadwal === "BELUM_BUKA") {
    bannerJadwal.style.display = "block";
    bannerJadwal.style.cssText =
      "margin-bottom:12px; padding:10px 14px; background:#fffbeb; border:1px solid #fde68a; border-radius:8px; color:#92400e; font-size:12.5px; line-height:1.5;";
    bannerJadwal.innerHTML = `
      <strong>⏳ Penerimaan Zakat Fitrah (Beras & Uang) serta Fidyah Belum Dibuka.</strong><br>
      Akan mulai dibuka pada: <strong>${formatTgl(jadwalBukaFitrah)} WIB</strong>.<br>
      Untuk <strong>Zakat Maal, Shadaqah, dan Infaq Pembangunan</strong> sudah dapat ditunaikan melalui kolom di bawah ini.
    `;
    if (typeof hitungTotal === "function") hitungTotal();
  } else if (
    statusJadwal === "TUTUP_MANUAL" ||
    statusJadwal === "SUDAH_TUTUP"
  ) {
    bannerJadwal.style.display = "block";
    bannerJadwal.style.cssText =
      "margin-bottom:12px; padding:10px 14px; background:#fef2f2; border:1px solid #fecaca; border-radius:8px; color:#991b1b; font-size:12.5px; line-height:1.5;";
    bannerJadwal.innerHTML = `
      <strong>🔒 Penerimaan Zakat Fitrah (Beras & Uang) serta Fidyah Telah Ditutup.</strong><br>
      Untuk penunaian <strong>Zakat Maal, Shadaqah, dan Infaq Pembangunan</strong> tetap dibuka dan dapat ditunaikan melalui kolom di bawah ini.
    `;
    if (typeof hitungTotal === "function") hitungTotal();
  } else if (jadwalTutupFitrah) {
    bannerJadwal.style.display = "block";
    bannerJadwal.style.cssText =
      "margin-bottom:12px; padding:8px 12px; background:#eff6ff; border:1px solid #bfdbfe; border-radius:8px; color:#1e40af; font-size:16px;";
    bannerJadwal.innerHTML = `⏳ Penerimaan <strong>Zakat Fitrah & Fidyah</strong> dibuka hingga <strong>${formatTgl(jadwalTutupFitrah)} WIB</strong>.`;
  } else {
    bannerJadwal.style.display = "none";
  }
}

document.addEventListener("DOMContentLoaded", () => {
  setTimeout(muatJadwalFitrahDariSupabase, 800);
  setInterval(terapkanStatusBukaTutupFitrah, 30000);
});
// === WIDGET HARI, TANGGAL & JAM AKTIF REAL-TIME ===
function tampilkanWidgetWaktuAktif() {
  if (document.getElementById("widget-waktu-aktif-ziswaf")) return;

  const footerEl = document.querySelector("footer");
  const mainEl = document.querySelector("main") || document.body;

  const wadah = document.createElement("div");
  wadah.id = "widget-waktu-aktif-ziswaf";
  const lebarReferensi = document.querySelector(
    ".card, .form-container, section.active",
  )?.offsetWidth;

  wadah.style.cssText = lebarReferensi
    ? `width: 100%; max-width: ${lebarReferensi}px; margin: 16px auto 8px auto; box-sizing: border-box;`
    : "width: 100%; max-width: 1100px; margin: 16px auto 8px auto; box-sizing: border-box;";

  wadah.innerHTML = `
    <div style="
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 12px 18px;
      background: linear-gradient(135deg, #0f766e 0%, #1e3a8a 100%);
      color: #ffffff;
      border-radius: 12px;
      box-shadow: 0 4px 12px rgba(15, 118, 110, 0.18);
      font-family: inherit;
    ">
      <div style="display: flex; align-items: center; gap: 10px;">
        <span style="
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 36px;
          height: 36px;
          background: rgba(255, 255, 255, 0.16);
          border-radius: 10px;
          font-size: 18px;
        ">🕌</span>
        <div>
          <div style="font-size: 11px; text-transform: uppercase; letter-spacing: 0.6px; opacity: 0.85;">
            pergunakan waktu-mu dengan amalam sholeh
          </div>
          <div id="teks-hari-tanggal-aktif" style="font-size: 14px; font-weight: 700; margin-top: 1px;">
            Memuat hari & tanggal...
          </div>
        </div>
      </div>

      <div style="
        display: inline-flex;
        align-items: center;
        gap: 8px;
        background: rgba(255, 255, 255, 0.14);
        border: 1px solid rgba(255, 255, 255, 0.25);
        padding: 7px 14px;
        border-radius: 10px;
      ">
        <span style="
          width: 8px;
          height: 8px;
          background: #4ade80;
          border-radius: 50%;
          box-shadow: 0 0 8px #4ade80;
        "></span>
        <span id="teks-jam-aktif" style="
          font-size: 15px;
          font-weight: 700;
          font-variant-numeric: tabular-nums;
          letter-spacing: 0.5px;
        ">--:--:-- WIB</span>
      </div>
    </div>
  `;

  if (footerEl && footerEl.parentElement) {
    footerEl.parentElement.insertBefore(wadah, footerEl);
  } else {
    mainEl.appendChild(wadah);
  }

  function perbaruiJamSekarang() {
    const sekarang = new Date();
    const hariTanggal = sekarang.toLocaleDateString("id-ID", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });

    const jam = String(sekarang.getHours()).padStart(2, "0");
    const menit = String(sekarang.getMinutes()).padStart(2, "0");
    const detik = String(sekarang.getSeconds()).padStart(2, "0");

    const elTgl = document.getElementById("teks-hari-tanggal-aktif");
    const elJam = document.getElementById("teks-jam-aktif");
    if (elTgl) elTgl.textContent = hariTanggal;
    if (elJam) elJam.textContent = `${jam}:${menit}:${detik} WIB`;
  }

  perbaruiJamSekarang();
  setInterval(perbaruiJamSekarang, 1000);
}

document.addEventListener("DOMContentLoaded", () => {
  setTimeout(tampilkanWidgetWaktuAktif, 400);
});
// === MODUL LAPORAN KHUSUS RAMADHAN MULTI-TAHUN (RINCIAN LENGKAP) ===
const ID_SETTING_PERIODE_RAMADHAN = "SETTING-PERIODE-RAMADHAN";
let daftarPeriodeRamadhan = JSON.parse(
  localStorage.getItem("ziswaf_periode_ramadhan") || "null",
) || [
  {
    id: "1447H",
    nama: "Ramadhan 1447 H (2026 M)",
    mulai: "2026-02-18",
    selesai: "2026-03-19",
  },
  {
    id: "1448H",
    nama: "Ramadhan 1448 H (2027 M)",
    mulai: "2027-02-08",
    selesai: "2027-03-09",
  },
];

async function muatPeriodeRamadhanDariSupabase() {
  try {
    const { data, error } = await db
      .from("transaksi_ziswaf")
      .select("pj_alamat")
      .eq("id", ID_SETTING_PERIODE_RAMADHAN)
      .maybeSingle();

    if (!error && data && data.pj_alamat && data.pj_alamat.startsWith("[")) {
      const parsed = JSON.parse(data.pj_alamat);
      if (Array.isArray(parsed) && parsed.length > 0) {
        daftarPeriodeRamadhan = parsed;
        localStorage.setItem(
          "ziswaf_periode_ramadhan",
          JSON.stringify(daftarPeriodeRamadhan),
        );
      }
    }
  } catch (e) {
    console.warn("Memakai daftar periode Ramadhan lokal:", e);
  }
  renderOpsiDropdownRamadhan();
  renderLaporanRamadhan();
}

async function simpanPeriodeRamadhanKeSupabase() {
  localStorage.setItem(
    "ziswaf_periode_ramadhan",
    JSON.stringify(daftarPeriodeRamadhan),
  );
  try {
    const { error } = await db.from("transaksi_ziswaf").upsert([
      {
        id: ID_SETTING_PERIODE_RAMADHAN,
        tanggal: new Date().toISOString().split("T")[0],
        pj_nama: "PERIODE_RAMADHAN",
        pj_hp: "-",
        pj_alamat: JSON.stringify(daftarPeriodeRamadhan),
        muzakki: [],
        beras: 0,
        fitrah_uang: 0,
        maal: 0,
        shadaqah: 0,
        fidyah: 0,
        infaq: 0,
        total_uang: 0,
        metode: "SYSTEM_SETTING",
        status: "AKTIF",
      },
    ]);
    if (error) {
      alert("Tersimpan lokal, gagal sinkron server: " + error.message);
    }
  } catch (err) {
    console.error("Gagal simpan periode Ramadhan:", err);
  }
}

function tambahPeriodeRamadhanAdmin() {
  if (!isAdmin) return;
  const nama = document.getElementById("inp-nama-ramadhan")?.value.trim();
  const mulai = document.getElementById("inp-mulai-ramadhan")?.value;
  const selesai = document.getElementById("inp-selesai-ramadhan")?.value;

  if (!nama || !mulai || !selesai) {
    alert(
      "Harap isi Label Tahun/Hijriah, Tanggal Mulai (1 Ramadhan), dan Tanggal Selesai.",
    );
    return;
  }
  if (mulai > selesai) {
    alert("Tanggal Mulai tidak boleh lebih akhir daripada Tanggal Selesai.");
    return;
  }

  const idBaru = "RMD-" + Date.now();
  daftarPeriodeRamadhan.unshift({ id: idBaru, nama, mulai, selesai });
  simpanPeriodeRamadhanKeSupabase();
  renderOpsiDropdownRamadhan(idBaru);
  renderLaporanRamadhan();

  document.getElementById("inp-nama-ramadhan").value = "";
  alert(`Periode "${nama}" berhasil ditambahkan!`);
}

function hapusPeriodeRamadhanAdmin(idPeriode) {
  if (!isAdmin) return;
  if (daftarPeriodeRamadhan.length <= 1) {
    alert("Minimal harus tersisa 1 periode Ramadhan.");
    return;
  }
  if (
    !confirm(
      "Hapus periode Ramadhan ini dari daftar filter? (Data transaksi tetap aman di database)",
    )
  ) {
    return;
  }
  daftarPeriodeRamadhan = daftarPeriodeRamadhan.filter(
    (p) => p.id !== idPeriode,
  );
  simpanPeriodeRamadhanKeSupabase();
  renderOpsiDropdownRamadhan();
  renderLaporanRamadhan();
}
function renderOpsiDropdownRamadhan() {
  const select = document.getElementById("pilih-periode-ramadhan");
  if (!select) return;

  const daftar =
    typeof daftarPeriodeRamadhan !== "undefined" &&
    Array.isArray(daftarPeriodeRamadhan) &&
    daftarPeriodeRamadhan.length > 0
      ? daftarPeriodeRamadhan
      : [
          {
            id: "ramadhan-1448",
            nama: "Ramadhan 1448 H (2027 M)",
            mulai: "2027-02-08",
            selesai: "2027-03-09",
          },
        ];

  const nilaiSebelumnya = select.value;
  select.innerHTML = daftar
    .map((p) => `<option value="${p.id}">${p.nama}</option>`)
    .join("");

  if (nilaiSebelumnya && daftar.some((p) => p.id === nilaiSebelumnya)) {
    select.value = nilaiSebelumnya;
  }
}
function bukaTabRamadhan(btn) {
  document.querySelectorAll(".tab-section").forEach((sec) => {
    sec.classList.remove("active");
    sec.style.removeProperty("display");
  });

  document.querySelectorAll(".nav-btn").forEach((b) => {
    b.classList.remove("active");
  });

  if (btn) btn.classList.add("active");
  const secRamadhan = document.getElementById("tab-ramadhan");
  if (secRamadhan) {
    secRamadhan.classList.add("active");
  }

  if (typeof renderOpsiDropdownRamadhan === "function") {
    renderOpsiDropdownRamadhan();
  }
  if (typeof renderLaporanRamadhan === "function") {
    renderLaporanRamadhan();
  }
}
function inisialisasiTabLaporanRamadhan() {
  const navContainer = document.querySelector(".nav-container");
  if (navContainer) {
    navContainer.style.display = "flex";
    navContainer.style.flexWrap = "wrap";
    navContainer.style.justifyContent = "center";
    navContainer.style.maxWidth = "100%";
    navContainer.style.gap = "8px";
  }

  const secRamadhan = document.getElementById("tab-ramadhan");
  if (!secRamadhan || secRamadhan.dataset.initialized) return;
  secRamadhan.dataset.initialized = "1";
  document.querySelectorAll(".nav-btn").forEach((navBtn) => {
    if (navBtn.id !== "btn-tab-ramadhan" && !navBtn.dataset.ramadhanReset) {
      navBtn.dataset.ramadhanReset = "1";
      navBtn.addEventListener("click", () => {
        const sR = document.getElementById("tab-ramadhan");
        if (sR) {
          sR.classList.remove("active");
          sR.style.removeProperty("display");
        }
      });
    }
  });
  secRamadhan.innerHTML = `
    <div class="card" style="padding:20px; border-radius:12px; background:#fff; box-shadow:0 2px 10px rgba(0,0,0,0.06);">
      <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:12px; margin-bottom:14px; border-bottom:2px solid #e2e8f0; padding-bottom:12px;">
        <div>
          <h2 style="margin:0; font-size:18px; color:#0f766e;">🌙 Laporan Khusus Penerimaan Bulan Ramadhan</h2>
          <p style="margin:4px 0 0 0; font-size:12.5px; color:#64748b;">Rekapitulasi per kategori, metode pembayaran (Tunai, Transfer, QRIS), dan jumlah Muzakki / Donatur.</p>
        </div>
        <div style="display:flex; flex-wrap:wrap; gap:8px; align-items:center;">
          <select id="pilih-periode-ramadhan" onchange="renderLaporanRamadhan()" style="padding:7px 10px; border:1px solid #0f766e; border-radius:8px; font-weight:600; font-size:13px; color:#0f766e; background:#f0fdfa;"></select>
          <button type="button" onclick="downloadExcelLaporanRamadhan()" style="background:#16a34a; color:#fff; border:none; padding:8px 12px; border-radius:8px; font-size:12.5px; font-weight:600; cursor:pointer;">📥 Download Excel Ramadhan</button>
        </div>
      </div>

      <div id="panel-admin-periode-ramadhan" style="display:none; margin-bottom:16px; padding:12px; background:#fffbeb; border:1px solid #fde68a; border-radius:10px; font-size:12.5px;">
        <div style="font-weight:700; color:#92400e; margin-bottom:8px;">⚙️ Kelola Periode Ramadhan Multi-Tahun (Admin)</div>
        <div style="display:flex; flex-wrap:wrap; gap:8px; align-items:flex-end;">
          <label style="display:flex; flex-direction:column; gap:3px;">
            <span>Label Tahun / Hijriah:</span>
            <input type="text" id="inp-nama-ramadhan" placeholder="Contoh: Ramadhan 1449 H (2028 M)" style="padding:5px 8px; border:1px solid #fcd34d; border-radius:6px; width:215px;">
          </label>
          <label style="display:flex; flex-direction:column; gap:3px;">
            <span>1 Ramadhan (Mulai):</span>
            <input type="date" id="inp-mulai-ramadhan" style="padding:5px 8px; border:1px solid #fcd34d; border-radius:6px;">
          </label>
          <label style="display:flex; flex-direction:column; gap:3px;">
            <span>Malam Takbiran (Selesai):</span>
            <input type="date" id="inp-selesai-ramadhan" style="padding:5px 8px; border:1px solid #fcd34d; border-radius:6px;">
          </label>
          <button type="button" onclick="tambahPeriodeRamadhanAdmin()" style="background:#d97706; color:#fff; border:none; padding:6px 12px; border-radius:6px; font-weight:600; cursor:pointer;">+ Tambah Periode</button>
          <button type="button" onclick="hapusPeriodeRamadhanAdmin(document.getElementById('pilih-periode-ramadhan').value)" style="background:#dc2626; color:#fff; border:none; padding:6px 10px; border-radius:6px; font-weight:600; cursor:pointer;">🗑️ Hapus Terpilih</button>
        </div>
      </div>

      <div id="info-rentang-ramadhan" style="margin-bottom:14px; font-size:13px; color:#334155; font-weight:600;"></div>
      <div id="ramadhan-grand-total" style="display:grid; grid-template-columns:repeat(auto-fit, minmax(260px, 1fr)); gap:14px; margin-bottom:16px;"></div>
      <div id="ramadhan-kategori-metode" style="display:grid; grid-template-columns:repeat(auto-fit, minmax(185px, 1fr)); gap:12px; margin-bottom:22px;"></div>

      <h3 style="margin:0 0 10px 0; font-size:15px; color:#1e293b;">Rincian Jumlah Muzakki / Donatur per Kategori</h3>
      <div id="ramadhan-rincian-muzakki" style="display:grid; grid-template-columns:repeat(auto-fit, minmax(185px, 1fr)); gap:12px; margin-bottom:14px;"></div>
      <div id="ramadhan-total-muzakki-box" style="margin-bottom:24px;"></div>

      <h3 style="margin:0 0 8px 0; font-size:15px; color:#1e3a8a;">📅 Rincian Penerimaan Harian Ramadhan</h3>
      <div style="overflow-x:auto; border:1px solid #e2e8f0; border-radius:8px;">
        <table style="width:100%; border-collapse:collapse; font-size:12.5px; text-align:right;">
          <thead style="background:#0f766e; color:#fff;">
            <tr>
              <th style="padding:9px 8px; text-align:center;">Hari Ke-</th>
              <th style="padding:9px 8px; text-align:left;">Tanggal</th>
              <th style="padding:9px 8px; text-align:center;">Trx / Jiwa</th>
              <th style="padding:9px 8px;">Fitrah Beras</th>
              <th style="padding:9px 8px;">Fitrah Uang</th>
              <th style="padding:9px 8px;">Zakat Maal</th>
              <th style="padding:9px 8px;">Shadaqah</th>
              <th style="padding:9px 8px;">Fidyah</th>
              <th style="padding:9px 8px;">Infaq Pemb.</th>
              <th style="padding:9px 8px; background:#a7f3d0;">Total Uang Harian</th>
            </tr>
          </thead>
          <tbody id="tbody-harian-ramadhan"></tbody>
          <tfoot id="tfoot-harian-ramadhan" style="background:#f0fdf4; font-weight:700; color:#065f46; border-top:2px solid #0f766e;"></tfoot>
        </table>
      </div>
    </div>
  `;

  renderOpsiDropdownRamadhan();
  renderLaporanRamadhan();
}
function ambilDataTerfilterRamadhan() {
  const selectEl = document.getElementById("pilih-periode-ramadhan");
  const periode =
    daftarPeriodeRamadhan.find((p) => p.id === selectEl?.value) ||
    daftarPeriodeRamadhan[0];

  const sumberData = Array.isArray(transaksiList) ? transaksiList : [];
  const dataValid = sumberData.filter((t) => {
    if (!t || !t.tanggal) return false;
    if (String(t.id || "").startsWith("SETTING-")) return false;
    const tgl = String(t.tanggal).slice(0, 10);
    return tgl >= periode.mulai && tgl <= periode.selesai;
  });

  return { periode, dataValid };
}

function renderLaporanRamadhan() {
  const panelAdmin = document.getElementById("panel-admin-periode-ramadhan");
  if (panelAdmin) {
    panelAdmin.style.display = isAdmin ? "block" : "none";
  }

  const { periode, dataValid } = ambilDataTerfilterRamadhan();
  if (!periode) return;

  const infoEl = document.getElementById("info-rentang-ramadhan");
  if (infoEl) {
    infoEl.textContent = `📆 Periode: ${periode.nama} (${periode.mulai} s.d. ${periode.selesai}) • Total ${dataValid.length} transaksi tercatat`;
  }

  const buatRincianMetode = () => ({
    total: 0,
    tunai: 0,
    transfer: 0,
    qris: 0,
  });
  const rinci = {
    grandUang: 0,
    grandBeras: 0,
    fitrahUang: buatRincianMetode(),
    maal: buatRincianMetode(),
    shadaqah: buatRincianMetode(),
    infaq: buatRincianMetode(),
    fidyah: buatRincianMetode(),
    jiwaFitrahBeras: 0,
    jiwaFitrahUang: 0,
    jiwaMaal: 0,
    donaturShadaqah: 0,
    pembayarFidyah: 0,
    donaturInfaq: 0,
    totalSemuaMuzakki: 0,
    totalMuzakkiUang: 0,
  };

  const petaHarian = {};

  dataValid.forEach((t) => {
    const tgl = String(t.tanggal).slice(0, 10);
    const jmlJiwa =
      Array.isArray(t.muzakki) && t.muzakki.length > 0 ? t.muzakki.length : 1;

    const beras = Number(t.beras) || 0;
    const fitrahUang = Number(t.fitrahUang ?? t.fitrah_uang) || 0;
    const maal = Number(t.maal) || 0;
    const shadaqah = Number(t.shadaqah) || 0;
    const fidyah = Number(t.fidyah) || 0;
    const infaq = Number(t.infaq) || 0;
    const totalUang =
      Number(t.totalUang ?? t.total_uang) ||
      fitrahUang + maal + shadaqah + fidyah + infaq;

    const metodeRaw = String(t.metode || "Tunai").toLowerCase();
    const kunciMetode = metodeRaw.includes("qris")
      ? "qris"
      : metodeRaw.includes("transfer")
        ? "transfer"
        : "tunai";

    rinci.grandUang += totalUang;
    rinci.grandBeras += beras;

    const tambahKeKategori = (obj, nominal) => {
      obj.total += nominal;
      obj[kunciMetode] += nominal;
    };

    tambahKeKategori(rinci.fitrahUang, fitrahUang);
    tambahKeKategori(rinci.maal, maal);
    tambahKeKategori(rinci.shadaqah, shadaqah);
    tambahKeKategori(rinci.infaq, infaq);
    tambahKeKategori(rinci.fidyah, fidyah);

    if (beras > 0) rinci.jiwaFitrahBeras += jmlJiwa;
    if (fitrahUang > 0) rinci.jiwaFitrahUang += jmlJiwa;
    if (maal > 0) rinci.jiwaMaal += jmlJiwa;
    if (shadaqah > 0) rinci.donaturShadaqah += jmlJiwa;
    if (fidyah > 0) rinci.pembayarFidyah += jmlJiwa;
    if (infaq > 0) rinci.donaturInfaq += jmlJiwa;

    rinci.totalSemuaMuzakki += jmlJiwa;
    if (totalUang > 0) rinci.totalMuzakkiUang += jmlJiwa;

    if (!petaHarian[tgl]) {
      petaHarian[tgl] = {
        trx: 0,
        jiwa: 0,
        beras: 0,
        fitrahUang: 0,
        maal: 0,
        shadaqah: 0,
        fidyah: 0,
        infaq: 0,
        uang: 0,
      };
    }
    petaHarian[tgl].trx += 1;
    petaHarian[tgl].jiwa += jmlJiwa;
    petaHarian[tgl].beras += beras;
    petaHarian[tgl].fitrahUang += fitrahUang;
    petaHarian[tgl].maal += maal;
    petaHarian[tgl].shadaqah += shadaqah;
    petaHarian[tgl].fidyah += fidyah;
    petaHarian[tgl].infaq += infaq;
    petaHarian[tgl].uang += totalUang;
  });

  // 1. Render 2 Kartu Grand Total (Uang Masuk & Beras)
  const grandTotalEl = document.getElementById("ramadhan-grand-total");
  if (grandTotalEl) {
    grandTotalEl.innerHTML = `
      <div style="padding:16px 18px; background:#eff6ff; border:1px solid #bfdbfe; border-top:4px solid #1d4ed8; border-radius:10px;">
        <div style="font-size:12.5px; color:#1e40af; font-weight:600;">Grand Total Uang Masuk (${periode.nama})</div>
        <div style="font-size:24px; font-weight:800; color:#1e3a8a; margin-top:6px;">${formatRupiah(rinci.grandUang)}</div>
      </div>
      <div style="padding:16px 18px; background:#fffbeb; border:1px solid #fde68a; border-top:4px solid #d97706; border-radius:10px;">
        <div style="font-size:12.5px; color:#92400e; font-weight:600;">Grand Total Zakat Fitrah (Beras)</div>
        <div style="font-size:24px; font-weight:800; color:#b45309; margin-top:6px;">${rinci.grandBeras.toFixed(1).replace(/\.0$/, "")} kg</div>
      </div>
    `;
  }

  // 2. Render 5 Kartu Elemen ZISWAF + Rincian Tunai / Transfer / QRIS
  const katMetodeEl = document.getElementById("ramadhan-kategori-metode");
  if (katMetodeEl) {
    const daftarKat = [
      { judul: "Zakat Fitrah (Uang)", data: rinci.fitrahUang },
      { judul: "Zakat Maal", data: rinci.maal },
      { judul: "Shadaqah", data: rinci.shadaqah },
      { judul: "Infaq Pembangunan", data: rinci.infaq },
      { judul: "Fidyah", data: rinci.fidyah },
    ];

    katMetodeEl.innerHTML = daftarKat
      .map(
        (item) => `
        <div style="padding:13px 14px; background:#f8fafc; border:1px solid #e2e8f0; border-top:3px solid #2563eb; border-radius:10px;">
          <div style="font-size:12px; color:#1d4ed8; font-weight:700;">${item.judul}</div>
          <div style="font-size:17px; font-weight:800; color:#0f172a; margin:5px 0 8px 0;">${formatRupiah(item.data.total)}</div>
          <div style="font-size:11.5px; color:#475569; line-height:1.55; border-top:1px dashed #cbd5e1; padding-top:6px;">
            <div>Tunai: <strong>${formatRupiah(item.data.tunai)}</strong></div>
            <div>Transfer: <strong>${formatRupiah(item.data.transfer)}</strong></div>
            <div>QRIS: <strong>${formatRupiah(item.data.qris)}</strong></div>
          </div>
        </div>
      `,
      )
      .join("");
  }

  // 3. Render Rincian Jumlah Muzakki / Donatur per Kategori
  const muzakkiGridEl = document.getElementById("ramadhan-rincian-muzakki");
  if (muzakkiGridEl) {
    const daftarMuzakkiKat = [
      {
        label: "Muzakki Zakat Fitrah (Beras)",
        jumlah: `${rinci.jiwaFitrahBeras} Orang`,
        border: "#d97706",
      },
      {
        label: "Muzakki Zakat Fitrah (Tunai)",
        jumlah: `${rinci.jiwaFitrahUang} Orang`,
        border: "#16a34a",
      },
      {
        label: "Muzakki Zakat Maal",
        jumlah: `${rinci.jiwaMaal} Orang`,
        border: "#2563eb",
      },
      {
        label: "Donatur Shadaqah",
        jumlah: `${rinci.donaturShadaqah} Donatur`,
        border: "#0d9488",
      },
      {
        label: "Pembayar Fidyah",
        jumlah: `${rinci.pembayarFidyah} Orang`,
        border: "#ca8a04",
      },
      {
        label: "Donatur Infaq Pembangunan",
        jumlah: `${rinci.donaturInfaq} Donatur`,
        border: "#4f46e5",
      },
    ];

    muzakkiGridEl.innerHTML = daftarMuzakkiKat
      .map(
        (m) => `
        <div style="padding:12px 14px; background:#f8fafc; border:1px solid #e2e8f0; border-top:3px solid ${m.border}; border-radius:10px;">
          <div style="font-size:12px; color:#475569; font-weight:600;">${m.label}</div>
          <div style="font-size:16.5px; font-weight:800; color:#0f172a; margin-top:6px;">${m.jumlah}</div>
        </div>
      `,
      )
      .join("");
  }

  // 4. Render Kartu Total Keseluruhan Muzakki / Donatur
  const totalMuzakkiBox = document.getElementById("ramadhan-total-muzakki-box");
  if (totalMuzakkiBox) {
    totalMuzakkiBox.innerHTML = `
      <div style="padding:14px 18px; background:#f0fdf4; border:1px solid #bbf7d0; border-top:4px solid #15803d; border-radius:10px;">
        <div style="font-size:12.5px; color:#166534; font-weight:700;">Total Keseluruhan Muzakki / Donatur (${periode.nama})</div>
        <div style="font-size:21px; font-weight:800; color:#14532d; margin:4px 0;">${rinci.totalSemuaMuzakki} Orang</div>
        <div style="font-size:12px; color:#166534;">
          Zakat Beras: <strong>${rinci.jiwaFitrahBeras} Orang</strong> | ZISWAF Tunai (Uang): <strong>${rinci.totalMuzakkiUang} Orang</strong>
        </div>
      </div>
    `;
  }

  // 5. Render Tabel Harian
  const tbodyEl = document.getElementById("tbody-harian-ramadhan");
  const tfootEl = document.getElementById("tfoot-harian-ramadhan");
  const tanggalUrut = Object.keys(petaHarian).sort();
  const msMulai = new Date(periode.mulai + "T00:00:00").getTime();

  if (tbodyEl) {
    if (tanggalUrut.length === 0) {
      tbodyEl.innerHTML = `<tr><td colspan="10" style="padding:18px; text-align:center; color:#64748b;">Belum ada data transaksi pada rentang tanggal ${periode.nama}.</td></tr>`;
    } else {
      tbodyEl.innerHTML = tanggalUrut
        .map((tgl) => {
          const d = petaHarian[tgl];
          const hariKe =
            Math.floor(
              (new Date(tgl + "T00:00:00").getTime() - msMulai) / 86400000,
            ) + 1;
          const tglIndo = new Date(tgl + "T00:00:00").toLocaleDateString(
            "id-ID",
            {
              weekday: "short",
              day: "numeric",
              month: "short",
              year: "numeric",
            },
          );
          return `
            <tr style="border-bottom:1px solid #e2e8f0;">
              <td style="padding:8px; text-align:center; font-weight:600; color:#0f766e;">Hari ke-${hariKe}</td>
              <td style="padding:8px; text-align:left;">${tglIndo}</td>
              <td style="padding:8px; text-align:center;">${d.trx} / ${d.jiwa}</td>
              <td style="padding:8px;">${d.beras.toFixed(1).replace(/\.0$/, "")} kg</td>
              <td style="padding:8px;">${formatRupiah(d.fitrahUang)}</td>
              <td style="padding:8px;">${formatRupiah(d.maal)}</td>
              <td style="padding:8px;">${formatRupiah(d.shadaqah)}</td>
              <td style="padding:8px;">${formatRupiah(d.fidyah)}</td>
              <td style="padding:8px;">${formatRupiah(d.infaq)}</td>
              <td style="padding:8px; font-weight:700; color:#0f766e;">${formatRupiah(d.uang)}</td>
            </tr>
          `;
        })
        .join("");
    }
  }

  if (tfootEl) {
    tfootEl.innerHTML = `
      <tr>
        <td colspan="2" style="padding:10px 8px; text-align:left;">TOTAL KESELURUHAN (${periode.nama})</td>
        <td style="padding:10px 8px; text-align:center;">${dataValid.length} / ${rinci.totalSemuaMuzakki}</td>
        <td style="padding:10px 8px;">${rinci.grandBeras.toFixed(1).replace(/\.0$/, "")} kg</td>
        <td style="padding:10px 8px;">${formatRupiah(rinci.fitrahUang.total)}</td>
        <td style="padding:10px 8px;">${formatRupiah(rinci.maal.total)}</td>
        <td style="padding:10px 8px;">${formatRupiah(rinci.shadaqah.total)}</td>
        <td style="padding:10px 8px;">${formatRupiah(rinci.fidyah.total)}</td>
        <td style="padding:10px 8px;">${formatRupiah(rinci.infaq.total)}</td>
        <td style="padding:10px 8px; font-size:13.5px;">${formatRupiah(rinci.grandUang)}</td>
      </tr>
    `;
  }

  window._ringkasanRamadhanTerakhir = { periode, rinci, petaHarian };
}

function downloadExcelLaporanRamadhan() {
  if (!window._ringkasanRamadhanTerakhir) renderLaporanRamadhan();
  const { periode, rinci, petaHarian } =
    window._ringkasanRamadhanTerakhir || {};
  if (!periode) return;

  const escapeHtml = (val) =>
    String(val ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");

  const msMulai = new Date(periode.mulai + "T00:00:00").getTime();
  const barisHarianHtml = Object.keys(petaHarian)
    .sort()
    .map((tgl) => {
      const d = petaHarian[tgl];
      const hariKe =
        Math.floor(
          (new Date(tgl + "T00:00:00").getTime() - msMulai) / 86400000,
        ) + 1;
      const sel = [
        `Hari ke-${hariKe}`,
        tgl,
        d.trx,
        d.jiwa,
        d.beras,
        d.fitrahUang,
        d.maal,
        d.shadaqah,
        d.fidyah,
        d.infaq,
        d.uang,
      ]
        .map(
          (v) =>
            `<td style="border:1px solid #cbd5e1; padding:5px 8px;">${escapeHtml(v)}</td>`,
        )
        .join("");
      return `<tr>${sel}</tr>`;
    })
    .join("");

  const htmlExcel = `
    <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
    <head><meta charset="UTF-8" /></head>
    <body>
      <h3>LAPORAN KHUSUS ZISWAF ${escapeHtml(periode.nama.toUpperCase())} - MASJID AL-FALAH GDC</h3>
      <p>Periode: ${escapeHtml(periode.mulai)} s.d. ${escapeHtml(periode.selesai)}</p>

      <h4>1. Ringkasan per Kategori & Metode Pembayaran</h4>
      <table border="1" style="border-collapse:collapse; font-family:Calibri, Arial, sans-serif; font-size:11pt;">
        <thead>
          <tr style="background-color:#0f766e; color:#ffffff; font-weight:bold;">
            <th style="padding:6px 10px;">Kategori ZISWAF</th>
            <th style="padding:6px 10px;">Tunai (Rp)</th>
            <th style="padding:6px 10px;">Transfer (Rp)</th>
            <th style="padding:6px 10px;">QRIS (Rp)</th>
            <th style="padding:6px 10px;">Total (Rp)</th>
            <th style="padding:6px 10px;">Jumlah Muzakki / Donatur</th>
          </tr>
        </thead>
        <tbody>
          <tr><td style="padding:5px 8px;">Zakat Fitrah (Beras)</td><td>-</td><td>-</td><td>-</td><td>${rinci.grandBeras} kg</td><td>${rinci.jiwaFitrahBeras} Orang</td></tr>
          <tr><td style="padding:5px 8px;">Zakat Fitrah (Uang)</td><td>${rinci.fitrahUang.tunai}</td><td>${rinci.fitrahUang.transfer}</td><td>${rinci.fitrahUang.qris}</td><td>${rinci.fitrahUang.total}</td><td>${rinci.jiwaFitrahUang} Orang</td></tr>
          <tr><td style="padding:5px 8px;">Zakat Maal</td><td>${rinci.maal.tunai}</td><td>${rinci.maal.transfer}</td><td>${rinci.maal.qris}</td><td>${rinci.maal.total}</td><td>${rinci.jiwaMaal} Orang</td></tr>
          <tr><td style="padding:5px 8px;">Shadaqah</td><td>${rinci.shadaqah.tunai}</td><td>${rinci.shadaqah.transfer}</td><td>${rinci.shadaqah.qris}</td><td>${rinci.shadaqah.total}</td><td>${rinci.donaturShadaqah} Donatur</td></tr>
          <tr><td style="padding:5px 8px;">Infaq Pembangunan</td><td>${rinci.infaq.tunai}</td><td>${rinci.infaq.transfer}</td><td>${rinci.infaq.qris}</td><td>${rinci.infaq.total}</td><td>${rinci.donaturInfaq} Donatur</td></tr>
          <tr><td style="padding:5px 8px;">Fidyah</td><td>${rinci.fidyah.tunai}</td><td>${rinci.fidyah.transfer}</td><td>${rinci.fidyah.qris}</td><td>${rinci.fidyah.total}</td><td>${rinci.pembayarFidyah} Orang</td></tr>
          <tr style="background-color:#f0fdf4; font-weight:bold;">
            <td style="padding:6px 8px;">GRAND TOTAL UANG MASUK</td>
            <td>${rinci.fitrahUang.tunai + rinci.maal.tunai + rinci.shadaqah.tunai + rinci.infaq.tunai + rinci.fidyah.tunai}</td>
            <td>${rinci.fitrahUang.transfer + rinci.maal.transfer + rinci.shadaqah.transfer + rinci.infaq.transfer + rinci.fidyah.transfer}</td>
            <td>${rinci.fitrahUang.qris + rinci.maal.qris + rinci.shadaqah.qris + rinci.infaq.qris + rinci.fidyah.qris}</td>
            <td>${rinci.grandUang}</td>
            <td>${rinci.totalSemuaMuzakki} Orang</td>
          </tr>
        </tbody>
      </table>

      <br/>
      <h4>2. Rincian Penerimaan Harian Ramadhan</h4>
      <table border="1" style="border-collapse:collapse; font-family:Calibri, Arial, sans-serif; font-size:11pt;">
        <thead>
          <tr style="background-color:#0f766e; color:#ffffff; font-weight:bold;">
            <th style="padding:6px 8px;">Hari Ke</th>
            <th style="padding:6px 8px;">Tanggal</th>
            <th style="padding:6px 8px;">Trx</th>
            <th style="padding:6px 8px;">Jiwa</th>
            <th style="padding:6px 8px;">Fitrah Beras (kg)</th>
            <th style="padding:6px 8px;">Fitrah Uang</th>
            <th style="padding:6px 8px;">Zakat Maal</th>
            <th style="padding:6px 8px;">Shadaqah</th>
            <th style="padding:6px 8px;">Fidyah</th>
            <th style="padding:6px 8px;">Infaq Pemb.</th>
            <th style="padding:6px 8px;">Total Harian</th>
          </tr>
        </thead>
        <tbody>${barisHarianHtml}</tbody>
      </table>
    </body>
    </html>
  `;

  const blob = new Blob(["\uFEFF" + htmlExcel], {
    type: "application/vnd.ms-excel;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  const namaFileAman = periode.nama.replace(/[^a-zA-Z0-9_-]/g, "_");
  link.setAttribute("href", url);
  link.setAttribute("download", `Laporan_${namaFileAman}_AlFalah_GDC.xls`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

document.addEventListener("DOMContentLoaded", () => {
  setTimeout(() => {
    inisialisasiTabLaporanRamadhan();
    muatPeriodeRamadhanDariSupabase();
  }, 900);
});
