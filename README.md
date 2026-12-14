# Pembukuan Tahu Bakso Crown

Aplikasi web satu halaman untuk mencatat pelanggan, order, dan produksi harian. Kalender dapat digunakan untuk melihat catatan tanpa akses pemilik; perubahan data memerlukan ID pemilik 32 digit.

## Menjalankan aplikasi

1. Pasang dependensi dengan `npm install`.
2. Buat file `.env.local` di root project:

   ```env
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=your-supabase-publishable-key
   ```

3. Jalankan isi `supabase/schema.sql` melalui Supabase SQL Editor.
4. Di SQL Editor, daftarkan ID pemilik dengan mengganti nilai contoh berikut menggunakan ID 32 digit:

   ```sql
   insert into public.bookkeeping_access (id, owner_id)
   values (1, 'GANTI_DENGAN_32_DIGIT_ID')
   on conflict (id) do update set owner_id = excluded.owner_id;
   ```

5. Jalankan `npm run dev`. Buka aplikasi biasa untuk mode baca, atau tambahkan `?id=ID_PEMILIK_32_DIGIT` pada URL untuk akses CRUD.

Jalankan `npm run build` untuk membuat versi produksi. PWA dapat dipasang melalui browser yang mendukung instalasi aplikasi.

## Akses data

Tabel pembukuan hanya mengizinkan pembacaan publik. Operasi tambah, ubah, dan hapus dilakukan melalui RPC yang memvalidasi ID di database; ID pemilik tidak disimpan di bundle aplikasi.
