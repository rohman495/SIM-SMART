
// ======================================
// SIM SMART - JAVASCRIPT
// Sistem Informasi Manajemen SIM
// ======================================

const STORAGE_KEY = "simSmartApplicants";
const HISTORY_KEY = "simSmartHistory";

let applicants = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
let histories = JSON.parse(localStorage.getItem(HISTORY_KEY)) || [];

let currentResult = null;

// SIMPAN DATA
function saveData() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(applicants));
    localStorage.setItem(HISTORY_KEY, JSON.stringify(histories));
}

// NOTIFIKASI
function toast(message) {
    const el = document.getElementById("toast");
    el.textContent = message;
    el.classList.add("show");

    setTimeout(() => {
        el.classList.remove("show");
    }, 2500);
}

// NAVIGASI
function showPage(page) {
    document.querySelectorAll(".page").forEach(item => {
        item.classList.remove("active");
    });

    document.querySelectorAll(".nav-item").forEach(item => {
        item.classList.remove("active");
    });

    document.getElementById(page).classList.add("active");

    const activeButton = document.querySelector(
        `.nav-item[data-page="${page}"]`
    );

    if (activeButton) {
        activeButton.classList.add("active");
    }

    const titles = {
        dashboard: "Dashboard",
        pemohon: "Data Pemohon",
        pendaftaran: "Pendaftaran",
        pemeriksaan: "Pemeriksaan Logika",
        tilang: "Riwayat Tilang",
        hasil: "Hasil Keputusan",
        riwayat: "Riwayat Pemeriksaan"
    };

    document.getElementById("pageTitle").textContent =
        titles[page] || "SIM SMART";

    document.getElementById("sidebar").classList.remove("open");

    if (page === "dashboard") renderDashboard();
    if (page === "pemohon") renderApplicants();
    if (page === "pemeriksaan") renderApplicantOptions();
    if (page === "tilang") renderTilang();
    if (page === "hasil") renderResults();
    if (page === "riwayat") renderHistory();
}

document.querySelectorAll(".nav-item").forEach(button => {
    button.addEventListener("click", () => {
        showPage(button.dataset.page);
    });
});

document.getElementById("menuToggle").addEventListener("click", () => {
    document.getElementById("sidebar").classList.toggle("open");
});

// TANGGAL OTOMATIS
document.getElementById("tanggal").value =
    new Date().toISOString().split("T")[0];

// FORM RIWAYAT TILANG
const pernahTilang = document.getElementById("pernahTilang");

pernahTilang.addEventListener("change", function () {
    const show = this.value === "ya";

    document.getElementById("jenisPelanggaranField").hidden = !show;
    document.getElementById("tanggalTilangField").hidden = !show;
    document.getElementById("statusTilangField").hidden = !show;

    document.getElementById("jenisPelanggaran").required = show;
    document.getElementById("tanggalTilang").required = show;
    document.getElementById("statusTilang").required = show;
});

// TAMBAH DATA PEMOHON
document.getElementById("registrationForm")
.addEventListener("submit", function (event) {

    event.preventDefault();

    const id = document.getElementById("nama").dataset.editId;

    const tilang = pernahTilang.value;

    const applicant = {
        id: id || Date.now().toString(),

        nama: document.getElementById("nama").value.trim(),
        umur: Number(document.getElementById("umur").value),
        gender: document.getElementById("gender").value,
        jenisSIM: document.getElementById("jenisSIM").value,
        tanggal: document.getElementById("tanggal").value,

        usia: document.getElementById("usia").value === "ya",
        administrasi: document.getElementById("administrasi").value === "ya",
        kesehatan: document.getElementById("kesehatan").value === "ya",
        ujian: document.getElementById("ujian").value === "ya",

        pernahTilang: tilang,

        jenisPelanggaran:
            tilang === "ya"
            ? document.getElementById("jenisPelanggaran").value.trim()
            : "-",

        tanggalTilang:
            tilang === "ya"
            ? document.getElementById("tanggalTilang").value
            : "-",

        statusTilang:
            tilang === "ya"
            ? document.getElementById("statusTilang").value
            : "-"
    };

    if (!applicant.nama) {
        toast("Nama pemohon wajib diisi.");
        return;
    }

    if (!applicant.umur || applicant.umur < 1) {
        toast("Umur tidak valid.");
        return;
    }

    const index = applicants.findIndex(item => item.id === id);

    if (index >= 0) {
        applicants[index] = {
            ...applicant,
            hasil: applicants[index].hasil || null
        };

        toast("Data pemohon berhasil diperbarui!");
    } else {
        applicants.push({
            ...applicant,
            hasil: null
        });

        toast("Data pemohon berhasil ditambahkan!");
    }

    saveData();

    this.reset();

    delete document.getElementById("nama").dataset.editId;

    document.getElementById("tanggal").value =
        new Date().toISOString().split("T")[0];

    document.getElementById("jenisPelanggaranField").hidden = true;
    document.getElementById("tanggalTilangField").hidden = true;
    document.getElementById("statusTilangField").hidden = true;

    document.getElementById("jenisPelanggaran").required = false;
    document.getElementById("tanggalTilang").required = false;
    document.getElementById("statusTilang").required = false;

    showPage("pemohon");
});

// STATUS
function getStatus(item) {
    if (!item.hasil) return "Belum diperiksa";

    return item.hasil.lolos
        ? "Memenuhi kondisi"
        : "Belum memenuhi";
}

function statusBadge(status) {
    let type = "neutral";

    if (status === "Memenuhi kondisi") type = "success";
    if (status === "Belum memenuhi") type = "danger";
    if (status === "Belum diperiksa") type = "pending";

    return `<span class="status ${type}">${status}</span>`;
}

// DASHBOARD
function renderDashboard() {

    document.getElementById("totalPemohon").textContent =
        applicants.length;

    document.getElementById("totalLolos").textContent =
        applicants.filter(a => a.hasil?.lolos).length;

    document.getElementById("totalBelum").textContent =
        applicants.filter(a => a.hasil && !a.hasil.lolos).length;

    document.getElementById("totalTilang").textContent =
        applicants.filter(a => a.pernahTilang === "ya").length;

    const tbody = document.getElementById("dashboardTable");

    const latest = [...applicants].reverse().slice(0, 5);

    if (!latest.length) {
        tbody.innerHTML = `
            <tr><td colspan="3" class="empty">
            Belum ada data pemohon.
            </td></tr>`;
        return;
    }

    tbody.innerHTML = latest.map(a => `
        <tr>
            <td>${escapeHTML(a.nama)}</td>
            <td>${escapeHTML(a.jenisSIM)}</td>
            <td>${statusBadge(getStatus(a))}</td>
        </tr>
    `).join("");
}

// DATA PEMOHON
function renderApplicants() {

    const search = document.getElementById("searchPemohon")
        .value.toLowerCase();

    const tbody = document.getElementById("applicantTable");

    const filtered = applicants.filter(a =>
        a.nama.toLowerCase().includes(search)
    );

    if (!filtered.length) {
        tbody.innerHTML = `
            <tr><td colspan="6" class="empty">
            Data tidak ditemukan.
            </td></tr>`;
        return;
    }

    tbody.innerHTML = filtered.map(a => `
        <tr>
            <td>${escapeHTML(a.nama)}</td>
            <td>${a.umur}</td>
            <td>${escapeHTML(a.jenisSIM)}</td>
            <td>${a.pernahTilang === "ya" ? "Pernah" :
                 a.pernahTilang === "tidak" ? "Tidak" : "Belum diketahui"}</td>
            <td>${statusBadge(getStatus(a))}</td>
            <td>
                <button class="action-btn"
                onclick="editApplicant('${a.id}')">Edit</button>

                <button class="action-btn delete"
                onclick="deleteApplicant('${a.id}')">Hapus</button>
            </td>
        </tr>
    `).join("");
}

// EDIT DATA
function editApplicant(id) {

    const a = applicants.find(item => item.id === id);

    if (!a) return;

    showPage("pendaftaran");

    const set = (field, value) => {
        document.getElementById(field).value = value;
    };

    set("nama", a.nama);
    set("umur", a.umur);
    set("gender", a.gender);
    set("jenisSIM", a.jenisSIM);
    set("tanggal", a.tanggal);

    set("usia", a.usia ? "ya" : "tidak");
    set("administrasi", a.administrasi ? "ya" : "tidak");
    set("kesehatan", a.kesehatan ? "ya" : "tidak");
    set("ujian", a.ujian ? "ya" : "tidak");

    set("pernahTilang", a.pernahTilang);

    pernahTilang.dispatchEvent(new Event("change"));

    if (a.pernahTilang === "ya") {
        set("jenisPelanggaran", a.jenisPelanggaran);
        set("tanggalTilang", a.tanggalTilang);
        set("statusTilang", a.statusTilang);
    }

    document.getElementById("nama").dataset.editId = id;

    toast("Silakan ubah data pemohon.");
}

// HAPUS DATA
function deleteApplicant(id) {

    const confirmDelete = confirm(
        "Yakin ingin menghapus data pemohon ini?"
    );

    if (!confirmDelete) return;

    applicants = applicants.filter(a => a.id !== id);

    saveData();

    renderApplicants();
    renderDashboard();

    toast("Data berhasil dihapus.");
}

// PILIH PEMOHON
function renderApplicantOptions() {

    const select = document.getElementById("pilihPemohon");

    select.innerHTML = `<option value="">Pilih pemohon</option>`;

    applicants.forEach(a => {

        const option = document.createElement("option");

        option.value = a.id;
        option.textContent = a.nama + " - " + a.jenisSIM;

        select.appendChild(option);
    });
}

// PEMERIKSAAN LOGIKA
function checkApplicant() {

    const id = document.getElementById("pilihPemohon").value;

    if (!id) {
        toast("Silakan pilih pemohon terlebih dahulu.");
        return;
    }

    const a = applicants.find(item => item.id === id);

    if (!a) return;

    // PROPOSISI
    const P = a.usia;
    const Q = a.administrasi;
    const R = a.kesehatan;
    const S = a.ujian;

    // RUMUS LOGIKA
    const result = P && Q && R && S;

    const details = [
        {symbol: "P", name: "Persyaratan usia", value: P},
        {symbol: "Q", name: "Administrasi lengkap", value: Q},
        {symbol: "R", name: "Persyaratan kesehatan", value: R},
        {symbol: "S", name: "Persyaratan ujian", value: S}
    ];

    const reasons = details
        .filter(item => !item.value)
        .map(item => item.name);

    a.hasil = {
        lolos: result,
        waktu: new Date().toLocaleString("id-ID"),
        proposisi: {P, Q, R, S}
    };

    histories.push({
        id: Date.now().toString(),
        nama: a.nama,
        jenisSIM: a.jenisSIM,
        waktu: a.hasil.waktu,
        lolos: result,
        details: details
    });

    saveData();

    currentResult = a.hasil;

    const resultBox = document.getElementById("logicResult");

    resultBox.hidden = false;

    resultBox.innerHTML = `
        <h3>Hasil Evaluasi Logika</h3>

        <p>Nama Pemohon: <strong>${escapeHTML(a.nama)}</strong></p>

        <p>Jenis SIM: <strong>${escapeHTML(a.jenisSIM)}</strong></p>

        ${details.map(item => `
            <p>
                ${item.symbol} - ${item.name}:
                <strong style="color:${item.value ? '#35d7a0' : '#ff8791'}">
                ${item.value ? 'BENAR (1)' : 'SALAH (0)'}
                </strong>
            </p>
        `).join("")}

        <div class="formula">
            K = P ∧ Q ∧ R ∧ S
        </div>

        <div class="decision"
        style="background:${result ? '#123d34' : '#47252e'};
        color:${result ? '#42d9a5' : '#ff8791'}">

            ${result
                ? "✓ Memenuhi Seluruh Kondisi Simulasi"
                : "✕ Belum Memenuhi Seluruh Kondisi Simulasi"}
        </div>

        <p>
            <strong>Penjelasan:</strong>
            ${result
                ? "Seluruh proposisi bernilai benar. Pemohon memenuhi seluruh kondisi yang diuji dalam simulasi."
                : "Terdapat kondisi yang belum terpenuhi: " +
                  reasons.join(", ") + "."}
        </p>

        <p>
            <strong>Riwayat tilang:</strong>
            ${a.pernahTilang === "ya"
                ? "Pernah ditilang. Status: " +
                  (a.statusTilang === "selesai" ? "Selesai" :
                   a.statusTilang === "belum" ? "Belum selesai" :
                   "Belum diketahui")
                : a.pernahTilang === "tidak"
                ? "Tidak pernah ditilang."
                : "Belum diketahui."}
        </p>

        <small>
            Riwayat tilang tidak dimasukkan sebagai faktor
            penggugur dalam rumus keputusan.
            Hasil ini hanya simulasi akademik.
        </small>
    `;

    toast("Pemeriksaan berhasil dilakukan!");

    renderDashboard();
}

// RIWAYAT TILANG
function renderTilang() {

    const pernah = applicants.filter(a =>
        a.pernahTilang === "ya"
    );

    const selesai = pernah.filter(a =>
        a.statusTilang === "selesai"
    );

    const belum = pernah.filter(a =>
        a.statusTilang === "belum"
    );

    document.getElementById("pernahCount").textContent =
        pernah.length;

    document.getElementById("selesaiCount").textContent =
        selesai.length;

    document.getElementById("belumCount").textContent =
        belum.length;

    const tbody = document.getElementById("tilangTable");

    if (!pernah.length) {
        tbody.innerHTML = `
            <tr><td colspan="4" class="empty">
            Belum ada riwayat tilang.
            </td></tr>`;
        return;
    }

    tbody.innerHTML = pernah.map(a => {

        const status =
            a.statusTilang === "selesai"
                ? "Selesai"
                : a.statusTilang === "belum"
                ? "Belum selesai"
                : "Belum diketahui";

        return `
            <tr>
                <td>${escapeHTML(a.nama)}</td>
                <td>${escapeHTML(a.jenisPelanggaran)}</td>
                <td>${escapeHTML(a.tanggalTilang)}</td>
                <td>
                    ${statusBadge(
                        status === "Selesai"
                        ? "Memenuhi kondisi"
                        : status === "Belum selesai"
                        ? "Belum memenuhi"
                        : "Belum diperiksa"
                    )}
                </td>
            </tr>
        `;
    }).join("");
}

// HASIL KEPUTUSAN
function renderResults() {

    const tbody = document.getElementById("resultTable");

    const checked = applicants.filter(a => a.hasil);

    if (!checked.length) {
        tbody.innerHTML = `
            <tr><td colspan="4" class="empty">
            Belum ada hasil pemeriksaan.
            </td></tr>`;
        return;
    }

    tbody.innerHTML = checked.map(a => `
        <tr>
            <td>${escapeHTML(a.nama)}</td>
            <td>${escapeHTML(a.jenisSIM)}</td>
            <td>
                ${statusBadge(
                    a.hasil.lolos
                    ? "Memenuhi kondisi"
                    : "Belum memenuhi"
                )}
            </td>
            <td>
                ${a.hasil.lolos
                ? "Seluruh proposisi benar."
                : "Terdapat proposisi bernilai salah."}
            </td>
        </tr>
    `).join("");
}

// RIWAYAT PEMERIKSAAN
function renderHistory() {

    const tbody = document.getElementById("historyTable");

    if (!histories.length) {
        tbody.innerHTML = `
            <tr><td colspan="4" class="empty">
            Belum ada riwayat pemeriksaan.
            </td></tr>`;
        return;
    }

    tbody.innerHTML = [...histories].reverse().map(h => `
        <tr>
            <td>${escapeHTML(h.nama)}</td>
            <td>${escapeHTML(h.waktu)}</td>
            <td>
                ${statusBadge(
                    h.lolos
                    ? "Memenuhi kondisi"
                    : "Belum memenuhi"
                )}
            </td>
            <td>
                ${h.details.map(d =>
                    d.symbol + ":" + (d.value ? "1" : "0")
                ).join(" | ")}
            </td>
        </tr>
    `).join("");
}

// PENGAMAN TAMPILAN TEKS
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

// UPDATE SEMUA TAMPILAN
function refreshApp() {
    renderDashboard();
    renderApplicants();
    renderApplicantOptions();
    renderTilang();
    renderResults();
    renderHistory();
}

// JALANKAN APLIKASI
refreshApp();
