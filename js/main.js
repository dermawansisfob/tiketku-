/* ===========================================================
   TiketKu â€” main.js
   Berisi logika untuk: navbar mobile, carousel, halaman detail,
   halaman login, dan toast notifikasi.
   =========================================================== */

(function () {
  "use strict";

  /* ---------- Toast helper ---------- */
  var toastEl = document.getElementById("toast");
  var toastMsgEl = document.getElementById("toastMsg");
  var toastTimer = null;

  function showToast(message) {
    if (!toastEl || !toastMsgEl) return;
    toastMsgEl.textContent = message;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove("show");
    }, 2800);
  }

  /* ---------- Floating Bottom Navbar + Pencarian ---------- */
  (function buildBottomNav() {
    var page = (window.location.pathname.split("/").pop() || "index.html").toLowerCase();
    var isIndex = page === "" || page === "index.html";

    var items = [
      { href: "index.html", icon: "fa-house", label: "Beranda", key: "beranda" },
      { href: "index.html#destinasi", icon: "fa-location-dot", label: "Destinasi", key: "destinasi" },
      { href: "index.html#kategori", icon: "fa-layer-group", label: "Kategori", key: "kategori" },
      { href: "index.html#promo", icon: "fa-tags", label: "Promo", key: "promo" },
      { href: "index.html#bantuan", icon: "fa-circle-question", label: "Bantuan", key: "bantuan" }
    ];

    var nav = document.createElement("div");
    nav.className = "bottom-nav";
    nav.setAttribute("role", "navigation");
    nav.setAttribute("aria-label", "Navigasi utama");

    var html = "";
    items.forEach(function (it) {
      var active = isIndex && it.key === "beranda" ? " active" : "";
      html += '<a class="bn-item' + active + '" href="' + it.href + '" data-key="' + it.key + '">' +
        '<i class="fa-solid ' + it.icon + '"></i><span>' + it.label + "</span></a>";
    });
    html += '<button class="bn-item bn-search" id="bnSearchBtn" aria-label="Cari tiket">' +
      '<i class="fa-solid fa-magnifying-glass"></i></button>';
    nav.innerHTML = html;
    document.body.appendChild(nav);

    var search = document.createElement("div");
    search.className = "bottom-search";
    search.innerHTML =
      '<i class="fa-solid fa-magnifying-glass"></i>' +
      '<input type="search" id="bnSearchInput" placeholder="Cari tiket, destinasi, atau acara..." autocomplete="off" />' +
      '<button class="search-close" id="bnSearchClose" aria-label="Tutup pencarian"><i class="fa-solid fa-xmark"></i></button>';
    document.body.appendChild(search);

    var searchBtn = document.getElementById("bnSearchBtn");
    var searchInput = document.getElementById("bnSearchInput");
    var searchClose = document.getElementById("bnSearchClose");

    // Smooth scroll untuk link jangkar saat berada di halaman index
    nav.querySelectorAll('a[href*="#"]').forEach(function (link) {
      link.addEventListener("click", function (e) {
        if (!isIndex) return; // biarkan berpindah halaman
        var hash = this.getAttribute("href").split("#")[1];
        var target = document.getElementById(hash);
        if (!target) return;
        e.preventDefault();
        var top = target.getBoundingClientRect().top + window.pageYOffset - 90;
        window.scrollTo({ top: top, behavior: "smooth" });
      });
    });

    /* ---- Pencarian ---- */
    var cards = Array.prototype.slice.call(document.querySelectorAll(".ticket-card"));
    var grid = document.querySelector(".ticket-grid");
    var infoEl = document.querySelector(".search-info");
    var noResEl = null;

    if (grid && !infoEl) {
      infoEl = document.createElement("p");
      infoEl.className = "search-info";
      grid.parentNode.insertBefore(infoEl, grid);
    }
    if (grid && !document.querySelector(".no-results")) {
      noResEl = document.createElement("div");
      noResEl.className = "no-results";
      noResEl.innerHTML = '<i class="fa-regular fa-face-frown"></i>' +
        "<strong>Tiket tidak ditemukan</strong><span>Coba kata kunci lain, misal: borobudur, bali, konser.</span>";
      grid.parentNode.appendChild(noResEl);
    }

    function runFilter(query) {
      if (!grid) return;
      var q = query.trim().toLowerCase();
      var shown = 0;

      cards.forEach(function (card) {
        var text = card.textContent.toLowerCase();
        var match = q === "" || text.indexOf(q) !== -1;
        card.style.display = match ? "" : "none";
        if (match) shown++;
      });

      if (infoEl) {
        if (q === "") {
          infoEl.classList.remove("show");
          infoEl.textContent = "";
        } else {
          infoEl.classList.add("show");
          infoEl.textContent = shown + ' hasil untuk "' + query.trim() + '"';
        }
      }
      if (noResEl) {
        noResEl.classList.toggle("show", shown === 0 && q !== "");
      }
    }

    function openSearch() {
      search.classList.add("open");
      setTimeout(function () { searchInput.focus(); }, 120);
    }
    function closeSearch() {
      search.classList.remove("open");
    }

    searchBtn.addEventListener("click", function () {
      if (search.classList.contains("open")) {
        closeSearch();
      } else {
        openSearch();
      }
    });
    searchClose.addEventListener("click", closeSearch);

    searchInput.addEventListener("input", function () {
      if (grid) {
        runFilter(this.value);
      }
    });

    searchInput.addEventListener("keydown", function (e) {
      if (e.key === "Enter") {
        e.preventDefault();
        if (!grid) {
          window.location.href = "index.html?q=" + encodeURIComponent(this.value);
        } else {
          runFilter(this.value);
          if (this.value.trim() !== "" && grid.scrollIntoView) {
            var top = grid.parentNode.getBoundingClientRect().top + window.pageYOffset - 90;
            window.scrollTo({ top: top, behavior: "smooth" });
          }
        }
      }
    });

    // Klik di luar untuk menutup pencarian
    document.addEventListener("click", function (e) {
      if (!search.classList.contains("open")) return;
      if (search.contains(e.target) || searchBtn.contains(e.target)) return;
      closeSearch();
    });

    // Terapkan kata kunci dari URL (?q=...) saat halaman dimuat
    var params = new URLSearchParams(window.location.search);
    var initial = params.get("q");
    if (initial) {
      if (grid) {
        runFilter(initial);
        openSearch();
        searchInput.value = initial;
      } else {
        window.location.href = "index.html?q=" + encodeURIComponent(initial);
      }
    }
  })();

  /* ============================================================
     AKUN, SESI & TRANSAKSI (disimpan di localStorage)
     ============================================================ */
  var DEFAULT_ACCOUNTS = {
    "user@tiketku.com": { password: "user123", name: "Budi Santoso", role: "user" },
    "admin@tiketku.com": { password: "admin123", name: "Administrator", role: "admin" }
  };
  window.TK_DEMO_CRED = "Akun demo â€” User: user@tiketku.com / user123  â€¢  Admin: admin@tiketku.com / admin123";

  function readJSON(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) { return fallback; }
  }
  function writeJSON(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {}
  }

  function getAccounts() {
    var reg = readJSON("tk_accounts", {});
    var all = {};
    Object.keys(DEFAULT_ACCOUNTS).forEach(function (k) { all[k] = DEFAULT_ACCOUNTS[k]; });
    Object.keys(reg).forEach(function (k) { all[k] = reg[k]; });
    return all;
  }
  function registerAccount(email, password, name) {
    var accounts = getAccounts();
    if (accounts[email]) return { ok: false, msg: "Email sudah terdaftar." };
    var reg = readJSON("tk_accounts", {});
    reg[email] = { password: password, name: name, role: "user" };
    writeJSON("tk_accounts", reg);
    return { ok: true };
  }
  function loginAccount(email, password) {
    var acc = getAccounts()[email];
    if (!acc || acc.password !== password) return null;
    return { email: email, name: acc.name, role: acc.role };
  }
  function getCurrentUser() { return readJSON("tk_currentUser", null); }
  function setCurrentUser(user) { writeJSON("tk_currentUser", user); }
  function logoutUser() { localStorage.removeItem("tk_currentUser"); }

  function ensureSeedTransactions() {
    if (readJSON("tk_transactions", null) !== null) return;
    var now = Date.now();
    var seed = [
      { trxId: "TRX-2026-1001", buyer: "Budi Santoso", email: "user@tiketku.com", ticket: "Wisata Candi Borobudur", tier: "Dewasa", date: "2026-12-20", qty: 2, unitPrice: 75000, total: 150000, method: "QRIS", status: "Lunas", createdAt: now - 86400000 * 2 },
      { trxId: "TRX-2026-1002", buyer: "Siti Aminah", email: "siti@mail.com", ticket: "Konser Musik Nusantara", tier: "VIP", date: "2026-12-25", qty: 1, unitPrice: 1500000, total: 1500000, method: "QRIS", status: "Lunas", createdAt: now - 86400000 },
      { trxId: "TRX-2026-1003", buyer: "Andi Wijaya", email: "andi@mail.com", ticket: "Tiket Kereta Eksekutif", tier: "Eksekutif", date: "2026-12-18", qty: 3, unitPrice: 420000, total: 1260000, method: "QRIS", status: "Lunas", createdAt: now - 3600000 * 5 }
    ];
    writeJSON("tk_transactions", seed);
  }
  ensureSeedTransactions();

  function nextUrl() {
    var n = new URLSearchParams(window.location.search).get("next");
    return n ? n : "index.html";
  }

  function formatDateTime(ts) {
    var d = new Date(ts);
    return d.toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" }) +
      " " + d.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
  }

  /* Tampilkan status akun pada navbar (halaman dengan tombol login) */
  function renderNavAuth() {
    var navActions = document.querySelector(".nav-actions");
    if (!navActions) return;
    if (!navActions.querySelector('a[href^="login.html"]')) return;
    var user = getCurrentUser();
    if (!user) return;

    var html = '<span class="user-chip"><i class="fa-solid fa-circle-user"></i> ' +
      user.name.split(" ")[0] + "</span>";
    if (user.role === "admin") {
      html += '<a href="admin.html" class="btn btn-ghost"><i class="fa-solid fa-gauge"></i> Dashboard</a>';
    }
    html += '<button class="btn btn-primary" id="navLogout"><i class="fa-solid fa-right-from-bracket"></i> Keluar</button>';
    navActions.innerHTML = html;

    var lo = document.getElementById("navLogout");
    if (lo) {
      lo.addEventListener("click", function () {
        logoutUser();
        showToast("Berhasil keluar.");
        setTimeout(function () { window.location.reload(); }, 700);
      });
    }
  }
  renderNavAuth();

  /* ---------- Carousel ---------- */
  var carousel = document.getElementById("carousel");
  if (carousel) {
    var track = document.getElementById("carouselTrack");
    var slides = track.querySelectorAll(".slide");
    var prevBtn = document.getElementById("prevBtn");
    var nextBtn = document.getElementById("nextBtn");
    var dotsContainer = document.getElementById("carouselDots");
    var current = 0;
    var total = slides.length;
    var autoTimer = null;

    // Buat dot indikator
    for (var i = 0; i < total; i++) {
      (function (index) {
        var dot = document.createElement("button");
        dot.className = "dot" + (index === 0 ? " active" : "");
        dot.setAttribute("aria-label", "Slide " + (index + 1));
        dot.addEventListener("click", function () {
          goTo(index);
          restartAuto();
        });
        dotsContainer.appendChild(dot);
      })(i);
    }

    function goTo(index) {
      current = (index + total) % total;
      track.style.transform = "translateX(-" + current * 100 + "%)";
      var dots = dotsContainer.querySelectorAll(".dot");
      dots.forEach(function (d, i) {
        d.classList.toggle("active", i === current);
      });
    }

    function next() { goTo(current + 1); }
    function prev() { goTo(current - 1); }

    function startAuto() {
      autoTimer = setInterval(next, 5000);
    }
    function restartAuto() {
      clearInterval(autoTimer);
      startAuto();
    }

    if (nextBtn) nextBtn.addEventListener("click", function () { next(); restartAuto(); });
    if (prevBtn) prevBtn.addEventListener("click", function () { prev(); restartAuto(); });

    // Pause saat hover
    carousel.addEventListener("mouseenter", function () { clearInterval(autoTimer); });
    carousel.addEventListener("mouseleave", startAuto);

    // Swipe support (mobile)
    var touchStartX = 0;
    carousel.addEventListener("touchstart", function (e) {
      touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });
    carousel.addEventListener("touchend", function (e) {
      var diff = e.changedTouches[0].screenX - touchStartX;
      if (Math.abs(diff) > 50) {
        diff < 0 ? next() : prev();
        restartAuto();
      }
    }, { passive: true });

    // Keyboard
    document.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { next(); restartAuto(); }
      if (e.key === "ArrowLeft") { prev(); restartAuto(); }
    });

    startAuto();
  }

  /* ---------- Format Rupiah ---------- */
  function rupiah(num) {
    return "Rp " + num.toLocaleString("id-ID");
  }

  /* ---------- Data Tiket ---------- */
  var TICKETS = {
    borobudur: {
      title: "Wisata Candi Borobudur",
      category: "Destinasi Wisata",
      location: "Magelang, Jawa Tengah",
      rating: "4.9",
      reviews: "2.3rb ulasan",
      time: "06.00 - 17.00 WIB",
      badge: "-30%",
      badgeClass: "",
      img: "images/borobudur.jpg",
      priceUnit: "per orang",
      desc: "Jelajahi kemegahan Candi Borobudur, salah satu keajaiban dunia peninggalan Dinasti Syailendra. Tiket ini mencakup akses masuk kawasan candi, pemandu wisata profesional, serta air mineral selama tur. Nikmati panorama perbukitan hijau yang memukau di sekitar candi, terutama saat pagi hari.",
      facilities: ["Tiket masuk kawasan candi", "Pemandu wisata resmi", "Air mineral 1 botol", "Akses area parkir", "Asuransi perjalanan", "Dokumentasi foto"],
      terms: ["Tiket berlaku pada tanggal yang dipilih saat pemesanan.", "Anak di bawah 3 tahun tidak dikenakan biaya.", "Pembatalan gratis hingga 24 jam sebelum kunjungan.", "Harap menunjukkan e-tiket (QR Code) saat memasuki area."],
      tiers: [{ label: "Dewasa", price: 75000 }, { label: "Anak-anak", price: 45000 }, { label: "Pelajar/Mahasiswa", price: 60000 }]
    },
    bromo: {
      title: "Open Trip Gunung Bromo",
      category: "Destinasi Wisata",
      location: "Probolinggo, Jawa Timur",
      rating: "4.8",
      reviews: "1.8rb ulasan",
      time: "00.00 - 12.00 WIB (sunrise tour)",
      badge: "Hot",
      badgeClass: "blue",
      img: "images/bromo.jpg",
      priceUnit: "per orang",
      desc: "Open trip sunrise Gunung Bromo selama satu hari penuh. Paket sudah termasuk jeep 4x4, pemandu lokal, tiket masuk Taman Nasional Bromo Tengger Semeru, masker, dan penjemputan dari hotel di area Malang/Probolinggo. Saksikan matahari terbit dari Penanjakan dengan latar lautan pasir yang eksotis.",
      facilities: ["Jeep 4x4 & driver", "Pemandu lokal", "Tiket masuk TNBTS", "Masker & syal", "Air mineral", "Penjemputan hotel"],
      terms: ["Keberangkatan dini hari pukul 00.00 WIB dari titik jemput.", "Gunakan pakaian hangat karena suhu bisa di bawah 5Â°C.", "Jadwal dapat berubah sesuai kondisi cuaca.", "Pembatalan gratis hingga 48 jam sebelum keberangkatan."],
      tiers: [{ label: "Dewasa", price: 350000 }, { label: "Anak-anak (5â€“12 th)", price: 275000 }, { label: "Pelajar/Mahasiswa", price: 315000 }]
    },
    konser: {
      title: "Konser Musik Nusantara",
      category: "Konser & Acara",
      location: "Gelora Bung Karno, Jakarta",
      rating: "4.7",
      reviews: "5.1rb ulasan",
      time: "18.00 - 23.00 WIB",
      badge: "Presale",
      badgeClass: "",
      img: "images/concert.jpg",
      priceUnit: "per tiket",
      desc: "Festival musik tahunan Nusantara menghadirkan lebih dari 20 musisi dan band ternama Indonesia dalam satu panggung. Nikmati pengalaman konser sepanjang malam dengan tata suara dan tata cahaya kelas dunia, area food truck, serta merchandise eksklusif untuk para pemegang tiket.",
      facilities: ["Akses area festival", "Merchandise eksklusif", "Area food truck", "Toilet & pos kesehatan", "Keamanan 24 jam", "Dokumentasi acara"],
      terms: ["Tiket berlaku untuk satu kali masuk sesuai jadwal acara.", "Anak di bawah 12 tahun harus didampingi orang tua.", "Tiket yang sudah dibeli tidak dapat dikembalikan.", "Dilarang membawa senjata, minuman keras, dan benda berbahaya."],
      tiers: [{ label: "Festival (Standing)", price: 500000 }, { label: "Tribun (Seating)", price: 850000 }, { label: "VIP", price: 1500000 }]
    },
    bali: {
      title: "Tiket Pesawat ke Bali",
      category: "Tiket Pesawat",
      location: "Jakarta (CGK) â†’ Denpasar (DPS)",
      rating: "4.8",
      reviews: "9.2rb ulasan",
      time: "Durasi Â±1 jam 50 menit",
      badge: "Favorit",
      badgeClass: "blue",
      img: "images/airplane.jpg",
      priceUnit: "per tiket pulang-pergi",
      desc: "Tiket penerbangan langsung pulang-pergi Jakarta (CGK) menuju Denpasar, Bali. Harga sudah termasuk bagasi 20 kg, makanan di pesawat, dan hiburan kabin. Terbang nyaman dengan armada modern dan jadwal yang fleksibel untuk liburan Anda ke Pulau Dewata.",
      facilities: ["Bagasi 20 kg", "Makanan di pesawat", "Hiburan kabin", "Pilih kursi", "Asuransi penerbangan", "Check-in online"],
      terms: ["Harga berlaku untuk tiket pulang-pergi sesuai jadwal.", "Bagasi kabin maksimal 7 kg per penumpang.", "Check-in online dibuka 48 jam sebelum keberangkatan.", "Perubahan jadwal dikenakan biaya sesuai ketentuan maskapai."],
      tiers: [{ label: "Ekonomi", price: 1250000 }, { label: "Premium Ekonomi", price: 1750000 }, { label: "Bisnis", price: 3200000 }]
    },
    kereta: {
      title: "Tiket Kereta Eksekutif",
      category: "Tiket Kereta",
      location: "Gambir (Jakarta) â†’ Yogyakarta (YK)",
      rating: "4.9",
      reviews: "3.4rb ulasan",
      time: "Durasi Â±7 jam",
      badge: "-15%",
      badgeClass: "",
      img: "images/train.jpg",
      priceUnit: "per tiket",
      desc: "Perjalanan kereta api kelas eksekutif dari Gambir, Jakarta menuju Yogyakarta. Nikmati kursi reclining yang lega, WiFi gratis di sepanjang perjalanan, colokan listrik pribadi, selimut, dan makan malam. Perjalanan nyaman sekitar 7 jam dengan pemandangan sepanjang Pulau Jawa.",
      facilities: ["Kursi reclining lega", "WiFi gratis", "Colokan listrik pribadi", "Selimut & bantal", "Makan malam", "Toilet bersih"],
      terms: ["Tiket berlaku sesuai tanggal dan jam keberangkatan.", "Tiba di stasiun minimal 30 menit sebelum keberangkatan.", "Perubahan jadwal dapat dilakukan hingga 24 jam sebelumnya.", "Tunjukkan e-tiket dan identitas saat boarding."],
      tiers: [{ label: "Eksekutif", price: 420000 }, { label: "Eksekutif Prioritas", price: 520000 }, { label: "Luxury", price: 780000 }]
    },
    hotel: {
      title: "Menginap Resort Mewah",
      category: "Hotel & Penginapan",
      location: "Ubud, Bali",
      rating: "4.9",
      reviews: "1.2rb ulasan",
      time: "Check-in 14.00 â€¢ Check-out 12.00",
      badge: "Hot",
      badgeClass: "blue",
      img: "images/hotel.jpg",
      priceUnit: "per malam",
      desc: "Menginap di resort mewah di Ubud, Bali dengan kamar deluxe yang nyaman. Fasilitas mencakup kolam renang pribadi, sarapan pagi, AC, WiFi kecepatan tinggi, akses spa, dan antar-jemput bandara. Suasana tenang dikelilingi sawah dan hutan tropis khas Ubud.",
      facilities: ["Kolam renang pribadi", "Sarapan pagi", "AC & WiFi", "Akses spa", "Antar-jemput bandara", "Layanan kamar 24 jam"],
      terms: ["Check-in pukul 14.00 dan check-out pukul 12.00.", "Harga per kamar per malam untuk 2 orang dewasa.", "Pembatalan gratis hingga 3 hari sebelum check-in.", "Antar-jemput bandara tersedia berdasarkan permintaan."],
      tiers: [{ label: "Deluxe", price: 900000 }, { label: "Suite", price: 1400000 }, { label: "Villa Pribadi", price: 2200000 }]
    },
    bus: {
      title: "Bus & Travel Antarkota",
      category: "Bus & Travel",
      location: "Terminal Pulo Gebang â†’ Bandung",
      rating: "4.6",
      reviews: "2.1rb ulasan",
      time: "Durasi Â±3 jam",
      badge: "",
      badgeClass: "",
      img: "images/bus.jpg",
      priceUnit: "per tiket",
      desc: "Layanan bus dan travel antarkota dari Terminal Pulo Gebang, Jakarta menuju Bandung. Dilengkapi AC, kursi reclining, WiFi, colokan listrik, dan selimut untuk perjalanan yang nyaman. Pilihan tepat untuk perjalanan hemat dan praktis antar kota.",
      facilities: ["AC dingin", "Kursi reclining", "WiFi gratis", "Colokan listrik", "Selimut", "Air mineral"],
      terms: ["Tiket berlaku sesuai jadwal keberangkatan yang dipilih.", "Tiba di terminal 20 menit sebelum keberangkatan.", "Bagasi maksimal 20 kg per penumpang.", "Pembatalan dikenakan biaya 20% dari harga tiket."],
      tiers: [{ label: "Ekonomi", price: 120000 }, { label: "Eksekutif", price: 180000 }, { label: "Sleeper", price: 250000 }]
    },
    bioskop: {
      title: "Tiket Bioskop XXI",
      category: "Bioskop",
      location: "Jakarta â€¢ XXI Cinema",
      rating: "4.7",
      reviews: "8.7rb ulasan",
      time: "Jadwal sesuai pilihan studio",
      badge: "",
      badgeClass: "",
      img: "images/cinema.jpg",
      priceUnit: "per tiket",
      desc: "Tiket bioskop XXI untuk menonton film terbaru di layar lebar. Nikmati kursi empuk, sistem audio Dolby Atmos, dan ruangan ber-AC. Tersedia pilihan studio reguler, IMAX, hingga Premiere dengan sofa premium dan layanan makanan.",
      facilities: ["Kursi empuk", "Audio Dolby Atmos", "Ruangan ber-AC", "Pilihan studio IMAX", "Snack & minuman", "Pesan kursi online"],
      terms: ["Tiket berlaku sesuai studio, film, dan jadwal yang dipilih.", "Kursi dapat dipilih saat pemesanan.", "Anak di bawah 13 tahun wajib didampingi orang tua.", "Tiket tidak dapat ditukar atau dikembalikan."],
      tiers: [{ label: "Reguler", price: 45000 }, { label: "IMAX", price: 90000 }, { label: "Premiere", price: 120000 }]
    }
  };

  /* ---------- Halaman Detail dinamis ---------- */
  var detailTitleEl = document.getElementById("ticketTitle");
  if (detailTitleEl) {
    var dParams = new URLSearchParams(window.location.search);
    var ticketId = (dParams.get("id") || "borobudur").toLowerCase();
    var tData = TICKETS[ticketId] || TICKETS["borobudur"];

    function setTxt(id, txt) {
      var el = document.getElementById(id);
      if (el) el.textContent = txt;
    }

    document.title = tData.title + " â€” TiketKu";

    setTxt("bcCategory", tData.category);
    setTxt("bcTitle", tData.title);

    var heroImgEl = document.getElementById("heroImg");
    if (heroImgEl) {
      heroImgEl.onerror = function () {
        this.onerror = null;
        this.src = "https://picsum.photos/seed/" + ticketId + "/1000/600";
      };
      heroImgEl.src = tData.img;
      heroImgEl.alt = tData.title;
    }
    var heroBadgeEl = document.getElementById("heroBadge");
    if (heroBadgeEl) {
      if (tData.badge) {
        heroBadgeEl.textContent = tData.badge;
        heroBadgeEl.className = "badge" + (tData.badgeClass ? " " + tData.badgeClass : "");
      } else {
        heroBadgeEl.style.display = "none";
      }
    }

    setTxt("ticketTitle", tData.title);
    setTxt("ticketLocation", tData.location);
    setTxt("ticketRating", tData.rating + " (" + tData.reviews + ")");
    setTxt("ticketTime", tData.time);
    setTxt("ticketDesc", tData.desc);
    setTxt("priceBig", rupiah(tData.tiers[0].price));
    setTxt("priceSub", tData.priceUnit + " â€¢ harga sudah termasuk pajak");

    var facListEl = document.getElementById("ticketFacilities");
    if (facListEl) {
      facListEl.innerHTML = tData.facilities.map(function (f) {
        return '<li><i class="fa-solid fa-circle-check"></i> ' + f + "</li>";
      }).join("");
    }

    var termsEl = document.getElementById("ticketTerms");
    if (termsEl) {
      termsEl.innerHTML = tData.terms.map(function (x) {
        return "<p>â€¢ " + x + "</p>";
      }).join("");
    }

    var categorySel = document.getElementById("category");
    if (categorySel) {
      categorySel.innerHTML = tData.tiers.map(function (tr) {
        return '<option value="' + tr.price + '">' + tr.label + " â€” " + rupiah(tr.price) + "</option>";
      }).join("");
    }
  }

  /* ---------- Halaman Detail: booking ---------- */
  var bookingForm = document.getElementById("bookingForm");
  if (bookingForm) {
    var qtyValue = document.getElementById("qtyValue");
    var qtyPlus = document.getElementById("qtyPlus");
    var qtyMinus = document.getElementById("qtyMinus");
    var category = document.getElementById("category");
    var totalPriceEl = document.getElementById("totalPrice");
    var priceBigEl = document.getElementById("priceBig");
    var dateInput = document.getElementById("date");
    var qty = 1;

    // set tanggal minimum = hari ini
    if (dateInput) {
      var today = new Date().toISOString().split("T")[0];
      dateInput.min = today;
      dateInput.value = today;
    }

    function updateTotal() {
      var unit = parseInt(category.value, 10) || 0;
      var total = unit * qty;
      totalPriceEl.textContent = rupiah(total);
      priceBigEl.textContent = rupiah(unit);
      qtyValue.textContent = qty;
    }

    qtyPlus.addEventListener("click", function () {
      if (qty < 20) { qty++; updateTotal(); }
    });
    qtyMinus.addEventListener("click", function () {
      if (qty > 1) { qty--; updateTotal(); }
    });
    category.addEventListener("change", updateTotal);

    updateTotal();

    bookingForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var unit = parseInt(category.value, 10) || 0;
      var total = unit * qty;

      var idParams = new URLSearchParams(window.location.search);
      var tid = (idParams.get("id") || "borobudur").toLowerCase();
      var t = TICKETS[tid] || TICKETS["borobudur"];
      var tierLabel = "";
      if (category.options[category.selectedIndex]) {
        tierLabel = category.options[category.selectedIndex].text.split(" â€” ")[0];
      }

      var order = {
        ticketId: tid,
        ticket: t.title,
        image: t.img,
        date: dateInput.value,
        qty: qty,
        tier: tierLabel,
        unitPrice: unit,
        total: total,
        priceUnit: t.priceUnit
      };
      writeJSON("tk_pendingOrder", order);

      showToast("Pesanan dibuat! Total " + rupiah(total) + ". Lanjut ke pembayaran...");

      setTimeout(function () {
        if (getCurrentUser()) {
          window.location.href = "checkout.html";
        } else {
          window.location.href = "login.html?next=checkout.html";
        }
      }, 1000);
    });
  }

  /* ---------- Halaman Login: toggle masuk/daftar ---------- */
  var loginForm = document.getElementById("loginForm");
  if (loginForm) {
    var authTitle = document.getElementById("authTitle");
    var authSubtitle = document.getElementById("authSubtitle");
    var nameField = document.getElementById("nameField");
    var switchMode = document.getElementById("switchMode");
    var switchText = document.getElementById("switchText");
    var submitBtn = document.getElementById("submitBtn");
    var isRegister = false;

    switchMode.addEventListener("click", function (e) {
      e.preventDefault();
      isRegister = !isRegister;

      if (isRegister) {
        authTitle.textContent = "Buat Akun Baru";
        authSubtitle.textContent = "Daftar gratis dan nikmati promo eksklusif";
        nameField.style.display = "block";
        document.getElementById("name").required = true;
        submitBtn.innerHTML = '<i class="fa-solid fa-user-plus"></i> Daftar';
        switchText.textContent = "Sudah punya akun?";
        switchMode.textContent = "Masuk di sini";
      } else {
        authTitle.textContent = "Selamat Datang Kembali";
        authSubtitle.textContent = "Masuk untuk melanjutkan pemesanan tiketmu";
        nameField.style.display = "none";
        document.getElementById("name").required = false;
        submitBtn.innerHTML = '<i class="fa-solid fa-right-to-bracket"></i> Masuk';
        switchText.textContent = "Belum punya akun?";
        switchMode.textContent = "Daftar sekarang";
      }
    });

    loginForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var email = document.getElementById("email").value.trim().toLowerCase();
      var password = document.getElementById("password").value;

      if (isRegister) {
        var fullName = document.getElementById("name").value.trim();
        if (!fullName) {
          showToast("Nama lengkap wajib diisi.");
          return;
        }
        var res = registerAccount(email, password, fullName);
        if (!res.ok) {
          showToast(res.msg);
          return;
        }
        setCurrentUser(loginAccount(email, password));
        showToast("Pendaftaran berhasil! Mengalihkan...");
        setTimeout(function () { window.location.href = nextUrl(); }, 1200);
      } else {
        var acc = loginAccount(email, password);
        if (!acc) {
          showToast("Email atau password salah. Cek akun demo di bawah.");
          return;
        }
        setCurrentUser(acc);
        showToast("Login berhasil sebagai " + acc.name + "!");
        var dest = acc.role === "admin" ? "admin.html" : nextUrl();
        setTimeout(function () { window.location.href = dest; }, 1200);
      }
    });
  }

  /* ============================================================
     HALAMAN CHECKOUT + PEMBAYARAN QRIS (contoh/simulasi)
     ============================================================ */
  var checkoutRoot = document.getElementById("checkoutRoot");
  if (checkoutRoot) {
    var coOrder = readJSON("tk_pendingOrder", null);
    var coUser = getCurrentUser();
    var coPayment = document.getElementById("coPayment");
    var coEmpty = document.getElementById("coEmpty");
    var coSuccess = document.getElementById("coSuccess");

    if (!coUser) {
      window.location.replace("login.html?next=checkout.html");
    } else if (!coOrder) {
      if (coPayment) coPayment.style.display = "none";
      if (coEmpty) coEmpty.style.display = "block";
    } else {
      if (coEmpty) coEmpty.style.display = "none";
      if (coPayment) coPayment.style.display = "block";

      var setT = function (id, val) {
        var el = document.getElementById(id);
        if (el) el.textContent = val;
      };
      setT("coTitle", coOrder.ticket);
      setT("coTier", coOrder.tier);
      setT("coDate", coOrder.date);
      setT("coQty", coOrder.qty + " tiket");
      setT("coUnit", rupiah(coOrder.unitPrice));
      setT("coTotal", rupiah(coOrder.total));
      setT("coBuyer", coUser.name + " (" + coUser.email + ")");

      var coImg = document.getElementById("coImage");
      if (coImg) {
        coImg.onerror = function () { this.onerror = null; this.src = "https://picsum.photos/seed/" + coOrder.ticketId + "/400/300"; };
        coImg.src = coOrder.image;
        coImg.alt = coOrder.ticket;
      }

      var trxId = "TRX-" + new Date().getFullYear() + "-" + String(Date.now()).slice(-6);
      var qrData = "QRIS-CONTOH|TIKETKU|" + trxId + "|" + coOrder.ticket + "|" + coOrder.total;
      var qrisImg = document.getElementById("qrisImg");
      if (qrisImg) {
        qrisImg.src = "https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=" + encodeURIComponent(qrData);
        qrisImg.alt = "QRIS Contoh - " + trxId;
      }

      var payBtn = document.getElementById("payBtn");
      if (payBtn) {
        payBtn.addEventListener("click", function () {
          var trx = {
            trxId: trxId,
            buyer: coUser.name,
            email: coUser.email,
            ticket: coOrder.ticket,
            tier: coOrder.tier,
            date: coOrder.date,
            qty: coOrder.qty,
            unitPrice: coOrder.unitPrice,
            total: coOrder.total,
            method: "QRIS",
            status: "Lunas",
            createdAt: Date.now()
          };
          var list = readJSON("tk_transactions", []) || [];
          list.unshift(trx);
          writeJSON("tk_transactions", list);
          localStorage.removeItem("tk_pendingOrder");

          if (coPayment) coPayment.style.display = "none";
          if (coSuccess) coSuccess.style.display = "block";
          setT("coTrxId", trxId);
          setT("coSuccessTotal", rupiah(trx.total));
          setT("coSuccessTicket", trx.ticket + " â€¢ " + trx.qty + " tiket");
          showToast("Pembayaran berhasil! Tiket Anda terbit.");
          window.scrollTo({ top: 0, behavior: "smooth" });
        });
      }
    }
  }

  /* ============================================================
     HALAMAN ADMIN: Dashboard transaksi pembelian
     ============================================================ */
  var adminRoot = document.getElementById("adminRoot");
  if (adminRoot) {
    var adminUser = getCurrentUser();
    if (!adminUser) {
      window.location.replace("login.html?next=admin.html");
    } else if (adminUser.role !== "admin") {
      window.location.replace("index.html");
    } else {
      var adminUserLabel = document.getElementById("adminUser");
      if (adminUserLabel) adminUserLabel.textContent = adminUser.name;

      var adminLogout = document.getElementById("adminLogout");
      if (adminLogout) {
        adminLogout.addEventListener("click", function () {
          logoutUser();
          showToast("Berhasil keluar.");
          setTimeout(function () { window.location.href = "login.html"; }, 700);
        });
      }

      var trxList = readJSON("tk_transactions", []) || [];
      var tbody = document.getElementById("adminTableBody");
      var emptyRow = document.getElementById("adminEmpty");

      var revenue = 0;
      var ticketsSold = 0;
      var buyers = {};
      trxList.forEach(function (t) {
        revenue += t.total || 0;
        ticketsSold += t.qty || 0;
        buyers[t.email] = true;
      });

      var setStat = function (id, val) {
        var el = document.getElementById(id);
        if (el) el.textContent = val;
      };
      setStat("statTrx", trxList.length);
      setStat("statRevenue", rupiah(revenue));
      setStat("statTickets", ticketsSold);
      setStat("statBuyers", Object.keys(buyers).length);

      if (tbody) {
        if (trxList.length === 0) {
          if (emptyRow) emptyRow.style.display = "table-row";
        } else {
          tbody.innerHTML = trxList.map(function (t, i) {
            return "<tr>" +
              "<td>" + (i + 1) + "</td>" +
              '<td><code class="trx-code">' + t.trxId + "</code></td>" +
              "<td><strong>" + t.buyer + "</strong><br><small>" + t.email + "</small></td>" +
              "<td>" + t.ticket + "<br><small>" + t.tier + "</small></td>" +
              "<td>" + t.date + "</td>" +
              '<td class="ta-center">' + t.qty + "</td>" +
              '<td class="ta-right">' + rupiah(t.total) + "</td>" +
              "<td>" + t.method + "</td>" +
              '<td><span class="status-badge ' + (t.status === "Lunas" ? "paid" : "pending") + '">' + t.status + "</span></td>" +
              "<td><small>" + formatDateTime(t.createdAt) + "</small></td>" +
              "</tr>";
          }).join("");
        }
      }
    }
  }

  /* ---------- Smooth anchor scroll offset untuk navbar ---------- */
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener("click", function (e) {
      var id = this.getAttribute("href");
      if (id === "#" || id.length < 2) return;
      var target = document.querySelector(id);
      if (target) {
        e.preventDefault();
        var offset = 84;
        var top = target.getBoundingClientRect().top + window.pageYOffset - offset;
        window.scrollTo({ top: top, behavior: "smooth" });
      }
    });
  });
})();
