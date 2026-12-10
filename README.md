# TiketKu

Website pemesanan tiket (perjalanan & hiburan) berbasis HTML, CSS, dan JavaScript murni.

## Fitur

- Navbar mengambang di bawah dengan menu berikon + fitur pencarian
- Carousel banner beranda
- Kategori tiket: kereta, pesawat, bus, hotel, konser, bioskop
- Halaman detail tiket dinamis sesuai judul
- Login / Daftar dengan akun demo
- Checkout dengan pembayaran QRIS (contoh/simulasi)
- Dashboard admin untuk melihat transaksi pembelian

## Akun Demo

- User: `user@tiketku.com` / `user123`
- Admin: `admin@tiketku.com` / `admin123`

## Menjalankan

Disarankan memakai local server agar `localStorage` (login & transaksi) berjalan stabil:

```bash
python -m http.server 8000
```

Lalu buka `http://localhost:8000`.

## Struktur

- `index.html` — beranda
- `detail.html` — detail tiket
- `login.html` — login / daftar
- `checkout.html` — pembayaran QRIS
- `admin.html` — dashboard admin
- `css/style.css` — gaya
- `js/main.js` — logika aplikasi
- `images/` — gambar tiket
