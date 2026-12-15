# Aplikasi Pembukuan Sederhana Berbasis Web untuk Supplier Tahu Bakso Crown

Christian Mulyawan Wijaya  
christian.wijaya@student.matanauniversity.ac.id  
Abstract — aaaaaaa

# Pendahuluan

Manajemen bisnis tahu bakso Crown masih dilakukan secara manual. Dalam arti, manajemen menggunakan dua alat utama yaitu aplikasi *chat* whatsapp dan perkataan lisan baik tatap muka maupun telefon.  
Menerima order dari pelanggan biasanya langsung ke pemilik, tetapi beberapa pelanggan terhubung lewat pegawai. Isu arahan produksi yang dikomunikasikan lewat chat pada pagi hari kadang di rubah pada siang hari melalui telepon.  
Akhirnya, pemilik harus mengandalkan ingatan untuk melacak kondisi bisnis. Pembukuan menjadi sekedar pengingat dan bukan *source of truth*. Informalitas ini terkadang menyebabkan kesalahan pada produksi maupun penerimaan order.  
Maka dari itu, proyek pengembangan aplikasi ini bertujuan menjadi solusi ranah kecil yang mengatasi satu masalah spesifik dalam bisnis ini, yaitu masalah informalitas pencatatan order dan produksi.

# Analisis Kebutuhan

Berdasarkan wawancara dengan mitra, yaitu pemilik bisnis tahu bakso Crown, demikian rumusan masalah yang relevan dengan pembukuan:

1. Pembukuan order tidak tercatat secara formal  
   1. Penerimaan order melalui whatsapp, baik lewat pemilik maupun pegawai.  
   2. Laporan dari pegawai ke pemilik secara lisan atau chat whatsapp.  
   3. Karena mengandalkan ingatan, kadang terjadi kesalahan produksi lebih/kurang.  
2. Pembukuan masih analog  
   1. Order yang diterima hari itu ditulis ke dalam 1 lembar buku catatan sederhana.  
   2. Status order tidak dicatat pada buku, pemilik mengandalkan ingatan untuk melacak status order.  
   3. Buku catatan order di tinggal di meja kerja. Setelah menerima order via whatsapp, pemilik mengandalkan ingatan untuk jangan lupa mencatat ke buku.  
   4. Invoice mengandalkan ingatan pemilik.  
      1. Tagihan sering mengikuti situasi kondisi distributor.

Selain itu, mitra menyampaikan beberapa ketentuan penting untuk aplikasi yang akan dibangun:

* Solusi harus non-intrusive  
  * Tidak merubah style manajemen yang ada, yaitu manajemen lisan dan chat.  
  * Dapat di akses dengan cepat dari smartphone.  
* Solusi harus simple  
  * Tidak ada fitur lain selain yang berkaitan dengan bisnis.

## Kebutuhan Fungsional

Dari hasil wawancara, dapat dirumuskan kebutuhan fungsional sebagai berikut:

1. CRUD informasi suatu order.  
2. CRUD informasi produksi suatu hari  
3. Layout berbasis kalender  
4. PWA langsung di layar home smartphone  
5. Otentikasi sederhana berdasarkan id integer  
   1. Otentikasi berhasil: aplikasi full CRUD  
   2. Otentikasi gagal: aplikasi hanya view

## Kebutuhan Non-Fungsional

* UI minimalis dengan warna terang.  
* UX sederhana: Hanya 1 halaman utama, menggunakan modals untuk interaksi user.

## Rancangan Database

Aplikasi menggunakan database relational dengan tabel-tabel sebagai berikut:

| Pelanggan |  |
| :---- | :---- |
| id-pelanggan (PK) | id |
| nama | teks |
| Order |  |
| id-order (PK) | id |
| id-pelanggan (FK) | id |
| tanggal-order | tanggal |
| jumlah-produk | numerik |
| tipe-produk | boolean |
| status-order | boolean |
| Produksi |  |
| id-produksi (PK) | id |
| tanggal-produksi | tanggal |
| jumlah-produksi | numerik |
| tipe-produksi | boolean |
| status-produksi | boolean |

## Rancangan Antarmuka

# Hasil

## Antarmuka

# Lampiran

1. Lembar Identifikasi Kebutuhan Sistem ([https\://docs.google.com/document/d/1wuSG0dTDIhlAI5fGFIv0G4GUndXCb8UMt\_rYIwRwTmY/edit?usp=sharing](https://docs.google.com/document/d/1wuSG0dTDIhlAI5fGFIv0G4GUndXCb8UMt_rYIwRwTmY/edit?usp=sharing))  
2. Source code ([https\://github.com/christianwijaya-alt/aplikasi-keuangan](https://github.com/christianwijaya-alt/aplikasi-keuangan))  
3. Website aplikasi ([https\://aplikasi-keuangan-two-beta.vercel.app/](https://aplikasi-keuangan-two-beta.vercel.app/))

