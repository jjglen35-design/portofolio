const form = document.getElementById("formKomentar");
const daftar = document.getElementById("daftarKomentar");

async function tampilkanKomentar() {
    try {
        const response = await fetch("api/komentar.php");
        const data = await response.json();

        daftar.replaceChildren();

        if (!response.ok) {
            throw new Error(data.pesan || "Gagal memuat komentar");
        }

        if (data.length === 0) {
            daftar.textContent = "Belum ada komentar.";
            return;
        }

        data.forEach(item => {
            const kotak = document.createElement("div");
            kotak.className = "komentar";

            const nama = document.createElement("strong");
            nama.textContent = item.nama;

            const isi = document.createElement("p");
            isi.textContent = item.isi_komentar;

            const waktu = document.createElement("small");
            waktu.textContent = item.created_at;

            kotak.append(nama, isi, waktu);
            daftar.appendChild(kotak);
        });

    } catch (error) {
        daftar.textContent = error.message;
    }
}

form.addEventListener("submit", async function(e) {
    e.preventDefault();

    const nama = document.getElementById("nama").value.trim();
    const isi = document.getElementById("isi_komentar").value.trim();

    if (!nama || !isi) {
        alert("Nama dan komentar wajib diisi!");
        return;
    }

    try {
        const response = await fetch("api/komentar.php", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                nama: nama,
                isi_komentar: isi
            })
        });

        const hasil = await response.json();

        if (!response.ok) {
            throw new Error(hasil.pesan || "Gagal mengirim komentar");
        }

        alert("Komentar berhasil dikirim!");

        form.reset();
        await tampilkanKomentar();

    } catch (error) {
        alert(error.message);
    }
});

tampilkanKomentar();