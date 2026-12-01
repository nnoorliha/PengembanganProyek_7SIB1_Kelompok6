# PPDB API Contract

Isi alamat API publik di `ppdb-api-config.js`:

```js
window.PPDB_API_CONFIG = {
    apiBaseUrl: 'https://alwashliyah.wonder-kid.site'
};
```

Ini **URL API**, bukan connection string PostgreSQL. Browser tidak boleh pernah menerima
kredensial database.

Implementasi API: repo `~/apps/ppdb-api` (service `ppdb-api` di 127.0.0.1:3025 + `ppdb-postgres`).
Saat ini dipasang satu domain dengan halaman ini — nginx melayani `alwashliyah.wonder-kid.site/api/`
lewat reverse proxy, jadi tidak ada isu CORS. Halaman ini terdaftar juga di `CORS_ORIGINS` kalau
nanti API dipindah ke domain sendiri.

## Endpoint publik

### Buat pendaftaran

`POST /api/registrations`

Tipe request: `multipart/form-data`.

Field teks memakai nama camelCase dari form, termasuk `nik`, `nisn`, `fullName`, `birthPlace`,
`birthDate`, `gender`, `religion`, `phone`, `email`, `address`, `province`, `city`, `district`,
`village`, `postalCode`, `fatherName`, `fatherJob`, `fatherPhone`, `motherName`, `motherJob`,
`motherPhone`, `guardianName`, `guardianRelation`, `guardianPhone`, `guardianJob`, `academicYear`,
`major`, `path`, `wave`, `previousSchool`, `graduationYear`, dan `schoolAddress`. Field teks yang
dikosongkan dianggap tidak diisi (field opsional aman dibiarkan kosong).

Field unggahan: `kk`, `akta`, `ijazah`, `foto`, dan `prestasi` — JPG/PNG/PDF, maksimal 5 MB per
berkas. `kk`, `akta`, `ijazah`, dan `foto` wajib diunggah; `prestasi` opsional. Berkas disimpan di volume privat milik API dan **tidak pernah bisa diakses publik**;
pengambilan hanya lewat endpoint admin ber-JWT.

Balasan HTTP 201:

```json
{
  "message": "Pendaftaran berhasil. Simpan nomor registrasi Anda.",
  "data": {
    "id": "uuid",
    "registration_number": "REG-AW-2027-0001",
    "regNumber": "REG-AW-2027-0001",
    "fullName": "Ahmad Fauzi",
    "major": "IPA",
    "status": "pending",
    "createdAt": "2027-10-02T10:00:00.000Z",
    "documents": { "kk": true, "akta": true, "ijazah": true, "foto": true, "prestasi": false }
  }
}
```

Kode error yang perlu ditangani: `422` data tidak valid (`details[{field,message}]`), `413` berkas
lebih dari 5 MB, `422 unsupported_file` jenis berkas tidak didukung, `403 origin_not_allowed`.

### Cek status pendaftaran

`GET /api/registrations/status/:registrationNumber?birthDate=YYYY-MM-DD`

Balasan HTTP 200 dengan `{ "data": { ... } }`. `birthDate` dikirim halaman; kalau tidak cocok →
HTTP 404 (pesan sama dengan nomor tidak ditemukan, supaya nomor registrasi tidak bisa
dienumerasi). Bila `birthDate` tidak dikirim sama sekali, data tetap dilayani (kompatibilitas).

## Endpoint admin

`POST /api/admin/login` menerima `{ "username": "...", "password": "..." }` dan mengembalikan
`{ "data": { "token": "jwt" } }`.

Sisa route admin butuh header `Authorization: Bearer <token>`:

- `GET /api/admin/registrations` → `{ "data": [], "meta": { page, limit, total, total_pages } }`,
  tiap baris memuat flag `has_kk`, `has_akta`, `has_ijazah`, `has_foto`, `has_prestasi`.
- `GET /api/admin/registrations/:id` → `{ "data": { ... } }`.
- `GET /api/admin/registrations/:id/documents/:field` → berkas mentah
  (`field` = `kk` | `akta` | `ijazah` | `foto` | `prestasi`).
- `PATCH /api/admin/registrations/:id/status` menerima
  `{ "status": "pending|verified|accepted|rejected" }`.
- `DELETE /api/admin/registrations/:id` — **belum diimplementasikan** di API.

## Aturan deployment

- PostgreSQL tetap privat (loopback VPS / jaringan Docker); hanya API HTTPS yang dibuka lewat
  reverse proxy.
- `CORS_ORIGINS` dibatasi ke domain website PPDB (origin di luar daftar → 403).
- URL database, `JWT_SECRET`, dan password admin disimpan di environment variable backend.
- Dokumen pendaftaran disimpan di luar web root, hanya lewat endpoint admin ber-JWT.
