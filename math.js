// Program ini khusus menggunakan pecahan
// FPB untuk menyederhanakan pecahan
function fpb(a, b) {
  if (a < 0) a = -a;
  if (b < 0) b = -b;
  while (b !== 0) {
    let sisa = a % b;
    a = b;
    b = sisa;
  }
  return a || 1;
}

// Membuat bentuk pecahan yang sudah disederhanakan
function buatPecahan(atas, bawah = 1) {
  if (bawah < 0) {
    atas = -atas;
    bawah = -bawah;
  }
  if (atas === 0) return { atas: 0, bawah: 1 };
  let pembagi = fpb(atas, bawah);
  return { atas: atas / pembagi, bawah: bawah / pembagi };
}

// Mengubah inputan user menjadi pecahan
function ubahKePecahan(teks) {
  teks = String(teks).trim();
  if (teks === '') return buatPecahan(0, 1);

  if (teks.includes('/')) {
    let bagian = teks.split('/');
    if (bagian.length !== 2) return null;
    let atas = Number(bagian[0].trim());
    let bawah = Number(bagian[1].trim());
    if (!Number.isFinite(atas) || !Number.isFinite(bawah) || bawah === 0) return null;
    if (Number.isInteger(atas) && Number.isInteger(bawah)) return buatPecahan(atas, bawah);
    return ubahKePecahan(atas / bawah);
  }

  let angka = Number(teks);
  if (!Number.isFinite(angka)) return null;
  if (Number.isInteger(angka)) return buatPecahan(angka, 1);

  let str = angka.toString();
  if (str.includes('e') || str.includes('E')) {
    angka = Number(angka.toFixed(9));
    str = angka.toString();
  }
  let desimal = str.split('.')[1] || '';
  let penyebut = Math.pow(10, desimal.length);
  return buatPecahan(Math.round(angka * penyebut), penyebut);
}

// Operasi aritmetika pecahan
function tambahPecahan(a, b) {
  return buatPecahan(a.atas * b.bawah + b.atas * a.bawah, a.bawah * b.bawah);
}

function kaliPecahan(a, b) {
  return buatPecahan(a.atas * b.atas, a.bawah * b.bawah);
}

function bagiPecahan(a, b) {
  return buatPecahan(a.atas * b.bawah, a.bawah * b.atas);
}

function negatifPecahan(a) {
  return buatPecahan(-a.atas, a.bawah);
}

function nilaiAbsolutPecahan(a) {
  return Math.abs(a.atas) / a.bawah;
}

function adalahNol(a) { return a.atas === 0; }
function adalahSatu(a) { return a.atas === 1 && a.bawah === 1; }

function teksPecahan(a) {
  if (a.atas === 0) return '0';
  if (a.bawah === 1) return String(a.atas);
  return a.atas + '/' + a.bawah;
}

// Salinan dalam agar riwayat OBE tidak saling tertimpa
function salinMatriksPecahan(M) {
  return M.map(baris => baris.map(p => buatPecahan(p.atas, p.bawah)));
}

// Format label operasi baris
function formatOperasiKaliBaris(k, b) {
  if (k.atas === 1 && k.bawah === 1) return 'b' + (b + 1);
  if (k.atas === -1 && k.bawah === 1) return '-b' + (b + 1);
  return teksPecahan(k) + ' b' + (b + 1);
}

function formatOperasiTambahBaris(k, bPivot, bTarget) {
  let faktorStr = (k.atas === 1 && k.bawah === 1) ? '1'
    : (k.atas === -1 && k.bawah === 1) ? '-1'
    : teksPecahan(k);
  return faktorStr + '×b' + (bPivot + 1) + ' + b' + (bTarget + 1);
}

// Fitur 1: MEBT (Gauss-Jordan)
function hitungMEBT(matriksAsli) {
  let M = salinMatriksPecahan(matriksAsli);
  let jmlBaris = M.length;
  let jmlKolom = M[0].length;
  let riwayat = [];
  let b = 0;

  for (let k = 0; k < jmlKolom && b < jmlBaris; k++) {
    let pivot = b;
    for (let i = b + 1; i < jmlBaris; i++) {
      if (nilaiAbsolutPecahan(M[i][k]) > nilaiAbsolutPecahan(M[pivot][k])) pivot = i;
    }
    if (adalahNol(M[pivot][k])) continue;

    if (pivot !== b) {
      [M[b], M[pivot]] = [M[pivot], M[b]];
      riwayat.push({ matriks: salinMatriksPecahan(M), operasi: 'b' + (b + 1) + ' <-> b' + (pivot + 1) });
    }

    let nilaiPivot = M[b][k];
    if (!adalahSatu(nilaiPivot)) {
      let pengali = buatPecahan(nilaiPivot.bawah, nilaiPivot.atas);
      for (let j = k; j < jmlKolom; j++) M[b][j] = bagiPecahan(M[b][j], nilaiPivot);
      riwayat.push({ matriks: salinMatriksPecahan(M), operasi: formatOperasiKaliBaris(pengali, b) });
    }

    for (let i = 0; i < jmlBaris; i++) {
      if (i !== b && !adalahNol(M[i][k])) {
        let kBaris = negatifPecahan(M[i][k]);
        for (let j = k; j < jmlKolom; j++) {
          M[i][j] = tambahPecahan(M[i][j], kaliPecahan(kBaris, M[b][j]));
        }
        riwayat.push({ matriks: salinMatriksPecahan(M), operasi: formatOperasiTambahBaris(kBaris, b, i) });
      }
    }
    b++;
  }

  return { matriks: M, riwayat: riwayat };
}

// Fitur 2: Determinan lewat OBE segitiga atas
function hitungDeterminan(matriksAsli) {
  let M = salinMatriksPecahan(matriksAsli);
  let n = M.length;
  let jmlTukar = 0;
  let faktorKoreksi = buatPecahan(1, 1);
  let listKoreksi = [];
  let riwayat = [];

  for (let i = 0; i < n; i++) {
    let pivot = i;
    for (let k = i + 1; k < n; k++) {
      if (nilaiAbsolutPecahan(M[k][i]) > nilaiAbsolutPecahan(M[pivot][i])) pivot = k;
    }

    if (adalahNol(M[pivot][i])) {
      riwayat.push({
        matriks: salinMatriksPecahan(M),
        operasi: 'Entri diagonal utama di b' + (i + 1) + ' = 0',
        efek: 'Ada nol di diagonal utama → det(A) = 0',
        ubahTanda: false, kaliSkalar: false, nol: true
      });
      return {
        det: buatPecahan(0, 1), segitiga: M, jmlTukar,
        faktorKoreksi, listKoreksi, riwayat, diagonal: []
      };
    }

    // Aturan 1: Tukar baris
    if (pivot !== i) {
      [M[i], M[pivot]] = [M[pivot], M[i]];
      jmlTukar++;
      faktorKoreksi = kaliPecahan(faktorKoreksi, buatPecahan(-1, 1));
      listKoreksi.push(buatPecahan(-1, 1));
      riwayat.push({
        matriks: salinMatriksPecahan(M),
        operasi: 'b' + (i + 1) + ' <-> b' + (pivot + 1),
        efek: 'aturan 1 → dikali (-1)',
        ubahTanda: true, kaliSkalar: false, nol: false
      });
    }

    // Aturan 2: Kali baris dengan skalar tak nol
    let nilaiPivot = M[i][i];
    if (!adalahSatu(nilaiPivot)) {
      let kSkalar = buatPecahan(nilaiPivot.bawah, nilaiPivot.atas);
      for (let j = i; j < n; j++) M[i][j] = kaliPecahan(M[i][j], kSkalar);
      faktorKoreksi = kaliPecahan(faktorKoreksi, nilaiPivot);
      listKoreksi.push(nilaiPivot);
      riwayat.push({
        matriks: salinMatriksPecahan(M),
        operasi: formatOperasiKaliBaris(kSkalar, i),
        efek: 'aturan 2 → dikali (' + teksPecahan(nilaiPivot) + ')',
        ubahTanda: false, kaliSkalar: true, nol: false
      });
    }

    // Aturan 3: Tambah kelipatan suatu baris ke baris lainnya
    for (let k = i + 1; k < n; k++) {
      if (!adalahNol(M[k][i])) {
        let kBaris = negatifPecahan(bagiPecahan(M[k][i], M[i][i]));
        for (let j = i; j < n; j++) {
          M[k][j] = tambahPecahan(M[k][j], kaliPecahan(kBaris, M[i][j]));
        }
        riwayat.push({
          matriks: salinMatriksPecahan(M),
          operasi: formatOperasiTambahBaris(kBaris, i, k),
          efek: 'aturan 3 → (tidak berubah)',
          ubahTanda: false, kaliSkalar: false, nol: false
        });
      }
    }
  }

  let diagonal = [];
  let det = faktorKoreksi;
  for (let i = 0; i < n; i++) {
    diagonal.push(M[i][i]);
    det = kaliPecahan(det, M[i][i]);
  }

  return { det, segitiga: M, jmlTukar, faktorKoreksi, listKoreksi, diagonal, riwayat };
}

// Fitur 3: Invers matriks dengan OBE [A | I] -> [I | A^-1]
function hitungInvers(matriksAsli) {
  let M = salinMatriksPecahan(matriksAsli);
  let n = M.length;
  if (adalahNol(hitungDeterminan(M).det)) {
    return { punyaInvers: false, riwayat: [], awalGabungan: [] };
  }

  let gabungan = [];
  for (let i = 0; i < n; i++) {
    let barisGabungan = [];
    for (let j = 0; j < n; j++) {
      barisGabungan.push(buatPecahan(M[i][j].atas, M[i][j].bawah));
    }
    for (let j = 0; j < n; j++) {
      barisGabungan.push(buatPecahan(i === j ? 1 : 0, 1));
    }
    gabungan.push(barisGabungan);
  }

  let awalGabungan = salinMatriksPecahan(gabungan);
  let riwayat = [];
  let b = 0;

  for (let k = 0; k < n && b < n; k++) {
    let pivot = b;
    for (let i = b + 1; i < n; i++) {
      if (nilaiAbsolutPecahan(gabungan[i][k]) > nilaiAbsolutPecahan(gabungan[pivot][k])) {
        pivot = i;
      }
    }
    if (adalahNol(gabungan[pivot][k])) continue;

    if (pivot !== b) {
      let temp = gabungan[b];
      gabungan[b] = gabungan[pivot];
      gabungan[pivot] = temp;
      riwayat.push({
        matriks: salinMatriksPecahan(gabungan),
        operasi: 'b' + (b + 1) + ' <-> b' + (pivot + 1)
      });
    }

    let nilaiPivot = gabungan[b][k];
    if (!adalahSatu(nilaiPivot)) {
      let pengali = buatPecahan(nilaiPivot.bawah, nilaiPivot.atas);
      for (let j = k; j < 2 * n; j++) {
        gabungan[b][j] = bagiPecahan(gabungan[b][j], nilaiPivot);
      }
      riwayat.push({
        matriks: salinMatriksPecahan(gabungan),
        operasi: formatOperasiKaliBaris(pengali, b)
      });
    }

    for (let i = 0; i < n; i++) {
      if (i !== b && !adalahNol(gabungan[i][k])) {
        let kBaris = negatifPecahan(gabungan[i][k]);
        for (let j = k; j < 2 * n; j++) {
          gabungan[i][j] = tambahPecahan(gabungan[i][j], kaliPecahan(kBaris, gabungan[b][j]));
        }
        riwayat.push({
          matriks: salinMatriksPecahan(gabungan),
          operasi: formatOperasiTambahBaris(kBaris, b, i)
        });
      }
    }
    b++;
  }

  let invers = [];
  for (let i = 0; i < n; i++) {
    let barisInvers = [];
    for (let j = n; j < 2 * n; j++) {
      barisInvers.push(buatPecahan(gabungan[i][j].atas, gabungan[i][j].bawah));
    }
    invers.push(barisInvers);
  }

  return {
    punyaInvers: true,
    invers: invers,
    awalGabungan: awalGabungan,
    riwayat: riwayat
  };
}


// Fitur 4: SPL dengan OBE [A | b] + klasifikasi solusinya
function hitungSPL(augmentedAsli, jmlVar) {
  let M = salinMatriksPecahan(augmentedAsli);
  let jmlBaris = M.length;
  let totalKolom = jmlVar + 1;
  let awalAugmented = salinMatriksPecahan(M);
  let riwayat = [];
  let b = 0;

  for (let k = 0; k < jmlVar && b < jmlBaris; k++) {
    let pivot = b;
    for (let i = b + 1; i < jmlBaris; i++) {
      if (nilaiAbsolutPecahan(M[i][k]) > nilaiAbsolutPecahan(M[pivot][k])) pivot = i;
    }
    if (adalahNol(M[pivot][k])) continue;

    if (pivot !== b) {
      [M[b], M[pivot]] = [M[pivot], M[b]];
      riwayat.push({ matriks: salinMatriksPecahan(M), operasi: 'b' + (b + 1) + ' <-> b' + (pivot + 1) });
    }

    let nilaiPivot = M[b][k];
    if (!adalahSatu(nilaiPivot)) {
      let pengali = buatPecahan(nilaiPivot.bawah, nilaiPivot.atas);
      for (let j = k; j < totalKolom; j++) M[b][j] = bagiPecahan(M[b][j], nilaiPivot);
      riwayat.push({ matriks: salinMatriksPecahan(M), operasi: formatOperasiKaliBaris(pengali, b) });
    }

    for (let i = 0; i < jmlBaris; i++) {
      if (i !== b && !adalahNol(M[i][k])) {
        let kBaris = negatifPecahan(M[i][k]);
        for (let j = k; j < totalKolom; j++) {
          M[i][j] = tambahPecahan(M[i][j], kaliPecahan(kBaris, M[b][j]));
        }
        riwayat.push({ matriks: salinMatriksPecahan(M), operasi: formatOperasiTambahBaris(kBaris, b, i) });
      }
    }
    b++;
  }

  // Cek baris kontradiksi [0 ... 0 | c] dengan c != 0
  for (let i = 0; i < jmlBaris; i++) {
    let semuaNol = true;
    for (let j = 0; j < jmlVar; j++) if (!adalahNol(M[i][j])) semuaNol = false;
    if (semuaNol && !adalahNol(M[i][jmlVar])) {
      return { tipe: 'tidak_punya_solusi', mebt: M, awalAugmented, riwayat, solusi: [] };
    }
  }

  // Pisahkan kolom pivot dan variabel bebas
  let kolomPivot = [];
  let barisDariPivot = {};
  for (let i = 0; i < jmlBaris; i++) {
    for (let j = 0; j < jmlVar; j++) {
      if (!adalahNol(M[i][j])) {
        kolomPivot.push(j);
        barisDariPivot[j] = i;
        break;
      }
    }
  }

  let variabelBebas = [];
  for (let j = 0; j < jmlVar; j++) if (!kolomPivot.includes(j)) variabelBebas.push(j);

  if (variabelBebas.length === 0) {
    let solusi = Array.from({ length: jmlVar }, (_, j) => 'x' + (j + 1) + ' = ' + teksPecahan(M[barisDariPivot[j]][jmlVar]));
    return { tipe: 'solusi_tunggal', mebt: M, awalAugmented, riwayat, solusi };
  }

  let huruf = ['t', 's', 'r', 'p', 'q'];
  let peta = {};
  variabelBebas.forEach((colIdx, idx) => { peta[colIdx] = huruf[idx] || ('t' + (idx + 1)); });

  let solusi = [];
  for (let j = 0; j < jmlVar; j++) {
    if (variabelBebas.includes(j)) {
      solusi.push('x' + (j + 1) + ' = ' + peta[j] + ' (variabel bebas)');
    } else {
      let barisPivot = barisDariPivot[j];
      let ruasKanan = teksPecahan(M[barisPivot][jmlVar]);
      for (let f of variabelBebas) {
        let koef = negatifPecahan(M[barisPivot][f]);
        if (!adalahNol(koef)) {
          let tanda = koef.atas < 0 ? ' - ' : ' + ';
          let absKoef = buatPecahan(Math.abs(koef.atas), koef.bawah);
          let angkaStr = adalahSatu(absKoef) ? '' : teksPecahan(absKoef);
          ruasKanan += tanda + angkaStr + peta[f];
        }
      }
      solusi.push('x' + (j + 1) + ' = ' + ruasKanan);
    }
  }

  return { tipe: 'tak_hingga_banyak_solusi', mebt: M, awalAugmented, riwayat, solusi };
}
