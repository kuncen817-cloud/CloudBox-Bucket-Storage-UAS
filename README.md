# CloudBox — Bucket Storage UAS Cloud Computing

Aplikasi web pengelolaan object storage untuk dokumen akademik, menggunakan Supabase Storage sebagai cloud backend dan Vercel sebagai hosting frontend.

## Fitur
- Membuat dan menghapus bucket.
- Lima bucket standar sesuai instruksi UAS.
- Membuat folder di dalam bucket.
- Upload multi-file dengan tombol atau drag-and-drop.
- Pencarian file berdasarkan nama pada folder aktif.
- Hapus file dan folder.
- UI responsif.

## Struktur folder yang disarankan
| Bucket | Folder |
|---|---|
| bucket-akademik | Data_Mahasiswa, Data_Nilai, Kartu_Rencana_Studi, Transkrip_Nilai |
| bucket-dosen | Data_Dosen, RPS, Materi_Pengajaran |
| bucket-materi | Materi_Kuliah, Modul, Presentasi |
| bucket-administrasi | Surat_Menyurat, Keuangan, Formulir |
| bucket-arsip | Arsip_Akademik, Arsip_Tahun_Ajaran, Dokumen_Lulusan |

## A. Membuat backend cloud Supabase
1. Buka https://supabase.com/ lalu daftar/login.
2. Buat project baru, beri nama `cloudbox-uas`; simpan database password dengan aman.
3. Setelah project aktif, buka **Project Settings > API**.
4. Salin **Project URL** dan **anon/public key**.
5. Buka `config.js`, ganti nilai `SUPABASE_URL` dan `SUPABASE_ANON_KEY`.
6. Buka **SQL Editor > New query**, salin isi `supabase-setup.sql`, lalu klik Run.
7. Kebijakan SQL tersebut mengizinkan akses publik untuk kebutuhan demo/UAS. Jangan gunakan kebijakan terbuka ini untuk dokumen pribadi/produksi.

## B. Menjalankan di komputer
1. Ekstrak ZIP.
2. Buka folder `bucket-storage-uas` di VS Code.
3. Pastikan `config.js` sudah diisi.
4. Jalankan dengan ekstensi **Live Server** di VS Code (klik kanan `index.html` > Open with Live Server).
5. Status di kanan atas harus berubah menjadi **Terhubung ke cloud**.

## C. Membuat lima bucket
Di aplikasi, klik **Buat bucket** dan buat satu per satu:
- `bucket-akademik`
- `bucket-dosen`
- `bucket-materi`
- `bucket-administrasi`
- `bucket-arsip`

Deskripsi dapat diisi sesuai fungsi pada lembar soal. Pastikan kelima bucket berstatus public. Jika aplikasi membuat bucket, opsi public sudah diaktifkan otomatis.

## D. Membuat folder
Pilih bucket, klik **Folder baru**, buat folder sesuai tabel README. Folder disimpan sebagai object penanda `.keep` di cloud storage.

## E. Upload minimal 3 file per bucket
Siapkan minimal 15 dokumen milik sendiri dengan format PDF, DOCX, XLSX, atau JPG. Pilih folder yang sesuai, lalu klik **Unggah file** atau seret file ke area upload. Maksimum ukuran tiap file 50 MB. Tunggu notifikasi berhasil.

## F. Menguji pencarian
Pilih bucket dan folder tempat dokumen diunggah. Ketik sebagian nama dokumen pada kotak pencarian. Pastikan hanya file dengan nama yang cocok yang ditampilkan. Kosongkan kolom untuk menampilkan semua file lagi.

## G. Deploy ke Vercel
1. Buat akun https://vercel.com/ dan login dengan GitHub.
2. Buat repository GitHub baru, misalnya `cloudbox-bucket-storage`.
3. Upload seluruh isi folder project ini ke repository (pastikan `index.html`, `app.js`, `style.css`, `config.js` berada di root).
4. Di Vercel pilih **Add New > Project**, import repository tersebut.
5. Framework Preset pilih **Other**, Build Command dan Output Directory dikosongkan, lalu Deploy.
6. Setelah selesai, buka domain `*.vercel.app` yang diberikan Vercel. Uji fitur dari domain publik.
7. Pastikan URL Supabase dan anon key pada `config.js` sudah benar. Jangan pernah memasukkan `service_role` key ke frontend.

## H. Bukti pengujian untuk laporan
Ambil screenshot nyata dari:
1. Dashboard aplikasi setelah berhasil terhubung.
2. Sidebar yang menampilkan lima bucket.
3. Isi folder pada setiap bucket.
4. Minimal tiga file pada masing-masing bucket (total minimal 15 file).
5. Hasil pencarian nama file.
6. Pengujian upload drag-and-drop.
7. Website yang dibuka melalui domain publik Vercel.

## Catatan keamanan dan batasan
Ini merupakan prototipe UAS dengan akses operasi publik sesuai kebutuhan demonstrasi. Siapa pun yang mengetahui URL dapat mengunggah atau menghapus objek pada bucket yang diizinkan. Jangan unggah data mahasiswa/dosen asli atau dokumen rahasia. Untuk penggunaan nyata, tambahkan Supabase Auth, role admin, validasi server-side, pembatasan ukuran/jenis file, audit log, dan policy RLS yang lebih ketat.
