$(function () {
  const KEY = "pendaftarHIMA";
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  // Aturan validasi tiap field
  const rules = {
    nama:   v => v === "" ? "Nama lengkap wajib diisi." : v.length < 3 ? "Nama minimal 3 karakter." : "",
    nim:    v => v === "" ? "NIM wajib diisi." : !/^\d{8,12}$/.test(v) ? "NIM berupa 8–12 digit angka." : "",
    email:  v => v === "" ? "Email wajib diisi." : !emailRegex.test(v) ? "Format email tidak valid (contoh: nama@mail.com)." : "",
    prodi:  v => v === "" ? "Pilih program studi." : "",
    alasan: v => v === "" ? "Alasan bergabung wajib diisi." : v.length < 20 ? "Alasan minimal 20 karakter." : ""
  };

  function validasi($el) {
    const id = $el.attr("id"), pesan = rules[id]($el.val().trim());
    $el.toggleClass("is-invalid", !!pesan).toggleClass("is-valid", !pesan)
       .siblings(".error").text(pesan);
    return !pesan;
  }

  const $fields = $("#nama, #nim, #email, #prodi, #alasan");

  // focus & blur: efek visual
  $fields.on("focus", function () { $(this).addClass("is-focus"); })
         .on("blur", function () { $(this).removeClass("is-focus"); validasi($(this)); });

  // keyup: validasi real-time setelah field pernah disentuh
  $fields.on("keyup change", function () {
    if ($(this).hasClass("is-invalid") || $(this).hasClass("is-valid")) validasi($(this));
  });

  // keydown: NIM hanya menerima angka
  $("#nim").on("keydown", function (e) {
    const izin = ["Backspace","Delete","Tab","ArrowLeft","ArrowRight","Home","End"];
    if (!izin.includes(e.key) && !/^\d$/.test(e.key) && !e.ctrlKey && !e.metaKey) e.preventDefault();
  });

  // click: menu mobile
  $("#navToggle").on("click", () => $("#navMenu").toggleClass("open"));
  $("#navMenu").on("click", "a", () => $("#navMenu").removeClass("open")); // delegasi event

  function ambilData() { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } }

  function tampilkanTabel() {
    const data = ambilData(), $tb = $("#tabelPendaftar").empty();
    $("#jumlah").text(data.length);
    if (!data.length) return $tb.append('<tr><td colspan="5" class="muted">Belum ada pendaftar.</td></tr>');
    data.forEach((d, i) => $("<tr>").append(
      [i + 1, d.nama, d.nim, d.email, d.prodi].map(x => $("<td>").text(x))
    ).appendTo($tb));
  }

  function toast(pesan, warna) {
    $("#toast").text(pesan).css("background", warna).addClass("show");
    setTimeout(() => $("#toast").removeClass("show"), 3000);
  }

  // submit: proses pendaftaran
  $("#formDaftar").on("submit", function (e) {
    e.preventDefault();
    let valid = true;
    $fields.each(function () { if (!validasi($(this))) valid = false; });
    if (!valid) { $(".is-invalid").first().trigger("focus"); return toast("Periksa kembali data yang belum sesuai.", "#e5484d"); }

    const data = ambilData(), nim = $("#nim").val().trim();
    if (data.some(d => d.nim === nim)) {
      $("#nim").addClass("is-invalid").siblings(".error").text("NIM ini sudah terdaftar.");
      return toast("NIM sudah terdaftar.", "#e5484d");
    }
    data.push({ nama: $("#nama").val().trim(), nim, email: $("#email").val().trim(),
                prodi: $("#prodi").val(), alasan: $("#alasan").val().trim(), waktu: new Date().toISOString() });
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch {}
    toast("Pendaftaran berhasil! Selamat bergabung, " + $("#nama").val().trim() + ".", "#2e9e5b");
    this.reset();
    $fields.removeClass("is-valid is-invalid");
    tampilkanTabel();
  });

  tampilkanTabel();
});
