// ===== jQuery + AJAX + Kelola Agenda Kampus (tambah / edit / hapus) =====
$(function () {
  const KEY = "kalenderKampus"; // kunci localStorage
  let dataKalender = [];
  let kategoriAktif = "semua";

  // ---------- Helper ----------
  function esc(teks) {
    return $("<div>")
      .text(teks == null ? "" : teks)
      .html(); // cegah injeksi HTML
  }
  function tgl(iso) {
    const b = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "Mei",
      "Jun",
      "Jul",
      "Agu",
      "Sep",
      "Okt",
      "Nov",
      "Des",
    ];
    const p = iso.split("-");
    return parseInt(p[2], 10) + " " + b[parseInt(p[1], 10) - 1] + " " + p[0];
  }
  function simpan() {
    localStorage.setItem(KEY, JSON.stringify(dataKalender));
  }
  function urutkan() {
    dataKalender.sort(function (a, b) {
      return a.mulai.localeCompare(b.mulai);
    });
  }
  function bacaTersimpan() {
    try {
      return JSON.parse(localStorage.getItem(KEY));
    } catch (e) {
      return null;
    }
  }

  // ---------- AJAX: ambil data awal dari JSON ----------
  function muatData(reset) {
    $("#ajaxMsg")
      .stop(true, true)
      .show()
      .removeClass("ok bad")
      .addClass("info")
      .text("Memuat data...");
    $.get("data/kalender.json")
      .done(function (res) {
        if (reset) localStorage.removeItem(KEY);
        const tersimpan = bacaTersimpan();
        dataKalender = tersimpan && tersimpan.length ? tersimpan : res;
        urutkan();
        $("#ajaxMsg")
          .removeClass("info bad")
          .addClass("ok")
          .text(
            "Berhasil memuat " +
              dataKalender.length +
              " agenda akademik" +
              (tersimpan && !reset ? " (termasuk perubahan Anda)." : "."),
          )
          .delay(2500)
          .fadeOut(400);
        perbarui();
      })
      .fail(function () {
        $("#ajaxMsg")
          .removeClass("info ok")
          .addClass("bad")
          .html(
            "Gagal memuat data. Jalankan lewat server (Live Server / GitHub Pages), bukan file://",
          );
      });
  }
  muatData(false);

  function perbarui() {
    $("#statTotal").text(dataKalender.length);
    tampilkan();
  }

  // ---------- Tampilkan kartu ----------
  function tampilkan() {
    const kata = $("#search").val().toLowerCase();
    $("#cards").empty();
    let jumlah = 0;
    $.each(dataKalender, function (i, a) {
      if (kategoriAktif !== "semua" && a.kategori !== kategoriAktif)
        return true; // continue
      if (a.judul.toLowerCase().indexOf(kata) === -1) return true;
      const rentang =
        tgl(a.mulai) + (a.selesai !== a.mulai ? " – " + tgl(a.selesai) : "");
      $("#cards").append(
        '<div class="card ' +
          esc(a.kategori) +
          '" data-id="' +
          a.id +
          '">' +
          '<span class="badge">' +
          esc(a.kategori) +
          "</span>" +
          "<h3>" +
          esc(a.judul) +
          "</h3>" +
          '<p class="tgl">🗓 ' +
          rentang +
          "</p>" +
          '<button class="btn-detail">Detail</button>' +
          '<p class="detail">' +
          esc(a.keterangan || "Tidak ada keterangan.") +
          "</p>" +
          '<div class="card-actions">' +
          '<button class="btn-edit">✏️ Edit</button>' +
          '<button class="btn-hapus">🗑 Hapus</button>' +
          "</div></div>",
      );
      jumlah++;
    });
    if (jumlah === 0) $("#cards").html("<p>Agenda tidak ditemukan.</p>");
    $("#cards .card").hide().fadeIn(300);
  }

  // ---------- Filter, cari, detail, hover (fitur lama) ----------
  $("#filters").on("click", ".chip", function () {
    $(".chip").removeClass("active");
    $(this).addClass("active");
    kategoriAktif = $(this).data("kat");
    tampilkan();
  });
  $("#search").keyup(tampilkan);

  $("#cards").on("click", ".btn-detail", function () {
    const $d = $(this).next(".detail");
    $d.slideToggle(200);
    $(this).text($d.is(":visible") ? "Detail" : "Tutup");
  });
  $("#cards")
    .on("mouseenter", ".card", function () {
      $(this).addClass("hover");
    })
    .on("mouseleave", ".card", function () {
      $(this).removeClass("hover");
    });

  // ---------- Modal tambah / edit ----------
  function bukaModal(judulModal) {
    $("#modalTitle").text(judulModal);
    $("#kErrors").empty();
    $("#modal").attr("aria-hidden", "false").fadeIn(200);
    $("#kJudul").focus();
  }
  function tutupModal() {
    $("#modal").attr("aria-hidden", "true").fadeOut(150);
  }

  // Tambah
  $("#btnTambah").click(function () {
    $("#kampusForm")[0].reset();
    $("#kId").val("");
    bukaModal("Tambah Agenda Kampus");
  });

  // Edit (elemen dinamis -> .on)
  $("#cards").on("click", ".btn-edit", function () {
    const id = Number($(this).closest(".card").data("id"));
    const a = dataKalender.find(function (x) {
      return x.id === id;
    });
    if (!a) return;
    $("#kId").val(a.id);
    $("#kJudul").val(a.judul);
    $("#kKategori").val(a.kategori);
    $("#kMulai").val(a.mulai);
    $("#kSelesai").val(a.selesai);
    $("#kKet").val(a.keterangan);
    bukaModal("Edit Agenda Kampus");
  });

  // Tutup modal: tombol batal, klik latar gelap, tombol Esc
  $("#btnBatal").click(tutupModal);
  $("#modal").click(function (e) {
    if (e.target === this) tutupModal();
  });
  $(document).keydown(function (e) {
    if (e.key === "Escape") tutupModal();
  });

  // Auto-isi tanggal selesai agar tidak lebih awal dari tanggal mulai
  $("#kMulai").change(function () {
    if (!$("#kSelesai").val() || $("#kSelesai").val() < $(this).val()) {
      $("#kSelesai").val($(this).val());
    }
  });

  // Simpan (tambah / edit) dengan validasi
  $("#kampusForm").on("submit", function (e) {
    e.preventDefault();
    const d = {
      id: $("#kId").val(),
      judul: $.trim($("#kJudul").val()),
      kategori: $("#kKategori").val(),
      mulai: $("#kMulai").val(),
      selesai: $("#kSelesai").val(),
      keterangan: $.trim($("#kKet").val()),
    };
    const err = [];
    if (d.judul === "") err.push("Judul agenda wajib diisi.");
    else if (d.judul.length < 3) err.push("Judul agenda minimal 3 karakter.");
    if (d.kategori === "") err.push("Kategori wajib dipilih.");
    if (d.mulai === "") err.push("Tanggal mulai wajib diisi.");
    if (d.selesai === "") err.push("Tanggal selesai wajib diisi.");
    if (d.mulai && d.selesai && d.selesai < d.mulai)
      err.push("Tanggal selesai tidak boleh lebih awal dari tanggal mulai.");

    $("#kErrors").empty();
    if (err.length > 0) {
      $.each(err, function (i, m) {
        $("#kErrors").append("<li>" + m + "</li>");
      });
      showToast("Data belum valid, periksa kembali.", true);
      return;
    }

    if (d.id === "") {
      // TAMBAH: id baru = id terbesar + 1
      let maks = 0;
      $.each(dataKalender, function (i, a) {
        if (a.id > maks) maks = a.id;
      });
      dataKalender.push({
        id: maks + 1,
        judul: d.judul,
        kategori: d.kategori,
        mulai: d.mulai,
        selesai: d.selesai,
        keterangan: d.keterangan,
      });
      showToast('Agenda "' + d.judul + '" berhasil ditambahkan!');
    } else {
      // EDIT: cari berdasarkan id lalu perbarui
      $.each(dataKalender, function (i, a) {
        if (a.id === Number(d.id)) {
          a.judul = d.judul;
          a.kategori = d.kategori;
          a.mulai = d.mulai;
          a.selesai = d.selesai;
          a.keterangan = d.keterangan;
          return false; // break
        }
      });
      showToast('Agenda "' + d.judul + '" berhasil diperbarui!');
    }
    urutkan();
    simpan();
    tutupModal();
    perbarui();
  });

  // ---------- Hapus ----------
  $("#cards").on("click", ".btn-hapus", function () {
    const $card = $(this).closest(".card");
    const id = Number($card.data("id"));
    const a = dataKalender.find(function (x) {
      return x.id === id;
    });
    if (!a || !confirm('Hapus agenda "' + a.judul + '"?')) return;
    dataKalender = dataKalender.filter(function (x) {
      return x.id !== id;
    });
    simpan();
    $card.fadeOut(250, function () {
      $(this).remove();
      perbarui();
    });
    showToast("Agenda dihapus.");
  });

  // ---------- Reset ke data awal (AJAX ulang) ----------
  $("#btnReset").click(function () {
    if (
      !confirm(
        "Kembalikan semua agenda ke data awal? Perubahan Anda akan hilang.",
      )
    )
      return;
    muatData(true);
    showToast("Data dikembalikan ke kondisi awal.");
  });

  // ---------- Menu mobile & efek form ----------
  $("#menuBtn").click(function () {
    $("#mainNav").slideToggle(200);
  });
  $("#mainNav a").click(function () {
    if ($(window).width() <= 768) $("#mainNav").slideUp(150);
  });
  $(
    "#agendaForm input, #agendaForm select, #agendaForm textarea, #kampusForm input, #kampusForm select, #kampusForm textarea",
  )
    .focus(function () {
      $(this).css("border-color", "#1e4fa3");
    })
    .blur(function () {
      $(this).css("border-color", "");
      if ($(this).is("#nama, #judul, #kJudul"))
        $(this).val($.trim($(this).val()));
    });
});
