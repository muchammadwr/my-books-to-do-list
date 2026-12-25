# myFolio

**myFolio** adalah aplikasi **Book Habit Tracker** dan **Catatan Keuangan Personal** berbasis web yang dibangun dengan **React**, **TypeScript**, **Tailwind CSS v4**, dan **shadcn/ui**. Seluruh data tersimpan secara lokal di browser (`localStorage`).

## Fitur Utama

- **Login Berbasis Role** (`Pembaca`, `Keuangan`, `Admin`) dengan navigasi & dashboard otomatis sesuai hak akses.
- **Financial Tracker:** Overview saldo, pemasukan, pengeluaran, *savings rate*, daftar transaksi (CRUD + filter/search), dan target anggaran (*budgets*) bulanan per kategori.
- **Books & Reading Tracker:** Manajemen buku (*All Books*, *Reading Now*, *Want to Read*, *Completed*), tracker halaman, *reading timer*, ringkasan/takeaways/quotes dengan autosave, serta catatan per chapter.
- **Sidebar Collapsible:** Navigasi kiri yang bisa diluaskan/diciutkan di desktop dan slide-over drawer di mobile.
- **Dark / Light Mode** & **Export / Import Backup JSON** (mencakup buku, transaksi, dan budget).

## Akun Sampel (Uji Coba)

Gunakan akun di bawah ini untuk mencoba masing-masing tampilan dashboard (tersedia juga tombol **Masuk** 1-klik di halaman login):

| Role | Email | Password | Akses Dashboard |
| :--- | :--- | :--- | :--- |
| **Pembaca** | `reader@myfolio.app` | `reader123` | Hanya menu & dashboard **Books** (sudah berisi contoh buku) |
| **Keuangan** | `finance@myfolio.app` | `finance123` | Hanya menu & dashboard **Financial** (sudah berisi contoh transaksi & budget) |
| **Admin** | `admin@myfolio.app` | `admin123` | **Financial** dan **Books** sekaligus (keduanya berisi data contoh) |

## Menjalankan Proyek Secara Lokal

```bash
npm install
npm run dev
```

*(Di Windows PowerShell dengan restriction `npm.ps1`, gunakan `npm.cmd install` dan `npm.cmd run dev`.)*

Untuk build produksi:

```bash
npm run build
```
