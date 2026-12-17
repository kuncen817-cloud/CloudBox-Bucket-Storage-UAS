
// ==========================================
// CLOUDBOX - SUPABASE CONNECTION
// ==========================================

const supabaseClient = window.supabase.createClient(
    window.CLOUDBOX_CONFIG.SUPABASE_URL,
    window.CLOUDBOX_CONFIG.SUPABASE_ANON_KEY
);

// ==========================================
// DAFTAR BUCKET DAN FOLDER
// ==========================================

const buckets = [
    {
        id: "bucket-akademik",
        name: "Akademik",
        desc: "Penyimpanan data mahasiswa",
        folders: [
            "Data_Mahasiswa",
            "Data_Nilai",
            "Kartu_Rencana_Studi",
            "Transkrip_Nilai"
        ]
    },
    {
        id: "bucket-dosen",
        name: "Dosen",
        desc: "Penyimpanan data dosen",
        folders: [
            "Data_Dosen",
            "RPS",
            "Materi_Pengajaran"
        ]
    },
    {
        id: "bucket-materi",
        name: "Materi",
        desc: "Penyimpanan materi kuliah",
        folders: [
            "Materi_Kuliah",
            "Modul_Pembelajaran",
            "Presentasi"
        ]
    },
    {
        id: "bucket-administrasi",
        name: "Administrasi",
        desc: "Dokumen administrasi",
        folders: [
            "Surat_Menyurat",
            "Formulir",
            "Laporan"
        ]
    },
    {
        id: "bucket-arsip",
        name: "Arsip",
        desc: "Penyimpanan arsip akademik",
        folders: [
            "Arsip_Mahasiswa",
            "Arsip_Dosen",
            "Arsip_Kampus"
        ]
    }
];

window.cloudboxFiles = [];
let currentBucket = null;
let currentFolder = null;

// ==========================================
// MENAMPILKAN BUCKET
// ==========================================

function displayBuckets() {
    const container = document.getElementById("bucketList");

    container.innerHTML = buckets.map(bucket => `
        <div class="bucket-card"
             style="cursor:pointer"
             onclick="openBucket('${bucket.id}')">

            <h3>📁 ${bucket.name}</h3>
            <p>${bucket.desc}</p>
            <p><small>${bucket.id}</small></p>
            <small> Klik untuk membuka → </small>
        </div>
    `).join("");
}

// ==========================================
// MEMILIH FOLDER SESUAI BUCKET
// ==========================================

function updateFolderOptions(bucketId) {
    const folderSelect = document.getElementById("folderSelect");
    const selected = buckets.find(b => b.id === bucketId);

    if (!selected) return;

    folderSelect.innerHTML = selected.folders.map(folder => `
        <option value="${folder}">${folder.replaceAll("_", " ")}</option>
    `).join("");
}

// ==========================================
// MEMBUKA BUCKET
// ==========================================

async function openBucket(bucketId) {
    const bucket = buckets.find(b => b.id === bucketId);

    if (!bucket) return;

    currentBucket = bucketId;
    currentFolder = null;

    document.getElementById("bucketSelect").value = bucketId;
    updateFolderOptions(bucketId);

    await loadFiles(bucketId);

    document.getElementById("fileList").scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}

// ==========================================
// MEMBUKA FOLDER
// ==========================================

async function openFolder(bucketId, folderName) {
    currentBucket = bucketId;
    currentFolder = folderName;

    const container = document.getElementById("fileList");

    container.innerHTML = "Sedang membuka folder...";

    const { data, error } = await supabaseClient.storage
        .from(bucketId)
        .list(folderName, {
            limit: 100,
            sortBy: { column: "name", order: "asc" }
        });

    if (error) {
        container.innerHTML = `
            <p>Gagal membuka folder: ${escapeHTML(error.message)}</p>
        `;
        return;
    }

    const bucket = buckets.find(b => b.id === bucketId);

    const files = (data || [])
        .filter(item => item.id)
        .map(item => ({
            bucket: bucket.name,
            bucketId: bucketId,
            name: item.name,
            path: `${folderName}/${item.name}`
        }));

    container.innerHTML = `
        <h2>📁 ${escapeHTML(folderName)}</h2>
        <p>Bucket: ${escapeHTML(bucket.name)}</p>

        <button onclick="openBucket('${bucketId}')">
            ← Kembali ke Bucket
        </button>

        <div style="margin-top:15px">
            ${files.length ? files.map(file => `
                <div class="file-item">
                    <strong>📄 ${escapeHTML(file.name)}</strong>
                    <p>Folder: ${escapeHTML(file.path)}</p>
                    <button onclick="downloadFile(
                        '${bucketId}',
                        '${encodeURIComponent(file.path)}'
                    )">
                        Lihat File
                    </button>
                </div>
            `).join("") : "<p>Folder ini belum memiliki file.</p>"}
        </div>
    `;
}

// ==========================================
// UPLOAD FILE
// ==========================================

async function uploadFile() {
    const bucket = document.getElementById("bucketSelect").value;
    const folder = document.getElementById("folderSelect").value;
    const file = document.getElementById("fileInput").files[0];
    const status = document.getElementById("status");

    if (!file) {
        status.textContent = "Silakan pilih file terlebih dahulu.";
        return;
    }

    const allowed = /\.(pdf|docx|xlsx|jpg|jpeg)$/i;

    if (!allowed.test(file.name)) {
        status.textContent = "Format file tidak didukung.";
        return;
    }

    if (file.size > 10 * 1024 * 1024) {
        status.textContent = "Ukuran maksimal file adalah 10 MB.";
        return;
    }

    const filePath = `${folder}/${Date.now()}_${file.name}`;

    status.textContent = "Sedang mengunggah file...";

    const { data, error } = await supabaseClient.storage
        .from(bucket)
        .upload(filePath, file);

    if (error) {
        status.textContent = "Upload gagal: " + error.message;
        console.error("Upload error:", error);
        return;
    }

    status.textContent = "File berhasil diunggah!";

    document.getElementById("fileInput").value = "";

    await loadFiles(bucket);
}

// ==========================================
// MEMUAT SELURUH FILE
// ==========================================

async function loadFiles(selectedBucket = null) {
    const container = document.getElementById("fileList");

    container.innerHTML = "Sedang memuat file dari Supabase...";

    let results = [];
    let errors = [];

    const targets = selectedBucket
        ? buckets.filter(b => b.id === selectedBucket)
        : buckets;

    for (const bucket of targets) {

        // Membaca file yang ada langsung di root bucket
        const { data: rootFiles, error: rootError } =
            await supabaseClient.storage
                .from(bucket.id)
                .list("", { limit: 100 });

        if (rootError) {
            errors.push(`${bucket.name}: ${rootError.message}`);
            continue;
        }

        for (const item of (rootFiles || [])) {
            if (item.id) {
                results.push({
                    bucket: bucket.name,
                    bucketId: bucket.id,
                    name: item.name,
                    path: item.name
                });
            }
        }

        // Membaca isi setiap folder
        for (const folder of bucket.folders) {

            const { data: folderFiles, error: folderError } =
                await supabaseClient.storage
                    .from(bucket.id)
                    .list(folder, { limit: 100 });

            if (folderError) {
                console.error(
                    "Gagal membaca folder:",
                    folder,
                    folderError.message
                );
                continue;
            }

            for (const item of (folderFiles || [])) {
                if (item.id) {
                    results.push({
                        bucket: bucket.name,
                        bucketId: bucket.id,
                        name: item.name,
                        path: `${folder}/${item.name}`
                    });
                }
            }
        }
    }

    window.cloudboxFiles = results;

    if (selectedBucket) {
        renderBucketContents(selectedBucket, results, errors);
    } else {
        renderFiles(results, errors);
    }

    console.log("File ditemukan:", results);
}

// ==========================================
// MENAMPILKAN ISI BUCKET DAN FOLDER
// ==========================================

function renderBucketContents(bucketId, files, errors = []) {
    const container = document.getElementById("fileList");
    const bucket = buckets.find(b => b.id === bucketId);

    const bucketFiles = files.filter(f => f.bucketId === bucketId);

    container.innerHTML = `
        <h2>📁 Bucket ${escapeHTML(bucket.name)}</h2>

        <button onclick="loadFiles()">
            ← Lihat Semua Bucket
        </button>

        <h3 style="margin-top:20px">Daftar Folder</h3>

        <div class="bucket-grid">
            ${bucket.folders.map(folder => `
                <div class="bucket-card"
                     style="cursor:pointer"
                     onclick="openFolder('${bucketId}', '${folder}')">
                    <h3>📂 ${folder.replaceAll("_", " ")}</h3>
                    <p>Klik untuk membuka folder</p>
                </div>
            `).join("")}
        </div>

        <h3 style="margin-top:20px">Daftar File</h3>

        ${
            bucketFiles.length
            ? bucketFiles.map(file => `
                <div class="file-item">
                    <strong>📄 ${escapeHTML(file.name)}</strong>
                    <p>Lokasi: ${escapeHTML(file.path)}</p>
                    <button onclick="downloadFile(
                        '${bucketId}',
                        '${encodeURIComponent(file.path)}'
                    )">
                        Lihat File
                    </button>
                </div>
            `).join("")
            : "<p>Belum ada file yang ditemukan.</p>"
        }

        ${
            errors.length
            ? `<p>Catatan: ${errors.map(escapeHTML).join("<br>")}</p>`
            : ""
        }
    `;
}

// ==========================================
// MENAMPILKAN DAFTAR SEMUA FILE
// ==========================================

function renderFiles(files, errors = []) {
    const container = document.getElementById("fileList");

    if (!files.length) {
        container.innerHTML = `
            <h3>Daftar File</h3>
            <p>Belum ada file yang ditemukan.</p>
            ${
                errors.length
                ? `<p>${errors.map(escapeHTML).join("<br>")}</p>`
                : ""
            }
        `;
        return;
    }

    container.innerHTML = `
        <h3>Daftar File (${files.length})</h3>

        ${files.map(file => `
            <div class="file-item">
                <strong>📄 ${escapeHTML(file.name)}</strong>
                <p>Bucket: ${escapeHTML(file.bucket)}</p>
                <p>Folder: ${escapeHTML(file.path)}</p>

                <button onclick="downloadFile(
                    '${file.bucketId}',
                    '${encodeURIComponent(file.path)}'
                )">
                    Lihat File
                </button>
            </div>
        `).join("")}
    `;
}

// ==========================================
// DOWNLOAD / LIHAT FILE
// ==========================================

async function downloadFile(bucket, encodedPath) {
    const path = decodeURIComponent(encodedPath);

    const { data, error } = await supabaseClient.storage
        .from(bucket)
        .createSignedUrl(path, 60);

    if (error) {
        alert("Gagal membuka file: " + error.message);
        console.error(error);
        return;
    }

    window.open(data.signedUrl, "_blank");
}

// ==========================================
// PENCARIAN FILE
// ==========================================

function searchFiles() {
    const keyword = document.getElementById("searchInput")
        .value.toLowerCase().trim();

    if (!keyword) {
        renderFiles(window.cloudboxFiles || []);
        return;
    }

    const results = (window.cloudboxFiles || []).filter(file =>
        file.name.toLowerCase().includes(keyword)
    );

    const container = document.getElementById("fileList");

    if (!results.length) {
        container.innerHTML = `
            <h3>Hasil Pencarian</h3>
            <p>File dengan kata kunci "${escapeHTML(keyword)}" tidak ditemukan.</p>
            <button onclick="loadFiles()">Tampilkan Semua File</button>
        `;
        return;
    }

    container.innerHTML = `
        <h3>Hasil Pencarian: ${results.length} file</h3>

        ${results.map(file => `
            <div class="file-item">
                <strong>📄 ${escapeHTML(file.name)}</strong>
                <p>Bucket: ${escapeHTML(file.bucket)}</p>
                <p>Folder: ${escapeHTML(file.path)}</p>
                <button onclick="downloadFile(
                    '${file.bucketId}',
                    '${encodeURIComponent(file.path)}'
                )">
                    Lihat File
                </button>
            </div>
        `).join("")}
    `;
}

// ==========================================
// FUNGSI KEAMANAN TEKS
// ==========================================

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

// ==========================================
// EVENT SAAT BUCKET UPLOAD BERUBAH
// ==========================================

document.addEventListener("DOMContentLoaded", async () => {

    displayBuckets();

    const bucketSelect = document.getElementById("bucketSelect");

    updateFolderOptions(bucketSelect.value);

    bucketSelect.addEventListener("change", function () {
        updateFolderOptions(this.value);
    });

    // Enter pada kolom pencarian
    document.getElementById("searchInput")
        .addEventListener("keydown", function(event) {
            if (event.key === "Enter") {
                searchFiles();
            }
        });

    await loadFiles();
});
