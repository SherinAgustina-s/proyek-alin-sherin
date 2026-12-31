let tabAktif = 'mebt';

const infoFitur = {
  mebt: { judul: 'Reduksi Matriks', desc: 'Mengubah matriks menjadi bentuk MEBT dalam pecahan.' },
  det: { judul: 'Determinan Matriks', desc: 'Menghitung determinan melalui OBE segitiga atas sesuai aturan tanda.' },
  inv: { judul: 'Invers Matriks', desc: 'Mencari invers matriks dengan metode [A | I] -> [I | A⁻¹] dalam pecahan.' },
  spl: { judul: 'Sistem Persamaan Linear (SPL)', desc: 'Menentukan solusi SPL hingga 4 persamaan dan 5 variabel.' }
};

// Navigasi menu
function bukaFitur(fitur) {
  tabAktif = fitur;
  document.getElementById('menu-screen').style.display = 'none';
  document.getElementById('workspace-screen').style.display = 'block';
  document.getElementById('fitur-judul').textContent = infoFitur[fitur].judul;
  document.getElementById('fitur-desc').textContent = infoFitur[fitur].desc;
  document.getElementById('result-box').style.display = 'none';
  aturDropdownUkuran();
  bangunGrid();
}

function kembaliKeMenu() {
  document.getElementById('workspace-screen').style.display = 'none';
  document.getElementById('menu-screen').style.display = 'block';
  document.getElementById('result-box').style.display = 'none';
}

// Pengaturan ukuran dropdown per fitur (dropdown banyak baris dan kolomnya)
function aturDropdownUkuran() {
  let rSel = document.getElementById('rows');
  let cSel = document.getElementById('cols');
  let cLabel = document.getElementById('cols-label');
  rSel.innerHTML = '';
  cSel.innerHTML = '';

  if (tabAktif === 'det' || tabAktif === 'inv') {
    cLabel.textContent = 'Ukuran (n×n):';
    rSel.style.display = 'none';
    for (let i = 2; i <= 5; i++) cSel.add(new Option(i + ' × ' + i, i));
    cSel.value = 3;
  } else if (tabAktif === 'spl') {
    rSel.style.display = 'inline-block';
    cLabel.textContent = 'Variabel:';
    for (let i = 2; i <= 4; i++) rSel.add(new Option(i + ' Persamaan', i));
    for (let i = 2; i <= 5; i++) cSel.add(new Option(i + ' Variabel', i));
    rSel.value = 3;
    cSel.value = 3;
  } else {
    rSel.style.display = 'inline-block';
    cLabel.textContent = 'Kolom:';
    for (let i = 2; i <= 5; i++) rSel.add(new Option(i, i));
    for (let i = 2; i <= 5; i++) cSel.add(new Option(i, i));
    rSel.value = 3;
    cSel.value = 4;
  }
}

// Pembuatan grid input & pembacaan isinya
function bangunGrid() {
  let rows = (tabAktif === 'det' || tabAktif === 'inv')
    ? parseInt(document.getElementById('cols').value)
    : parseInt(document.getElementById('rows').value);
  let cols = parseInt(document.getElementById('cols').value);
  let totalCols = (tabAktif === 'spl') ? cols + 1 : cols;

  let html = '<table class="matrix-input">';
  if (tabAktif === 'spl') {
    html += '<tr>';
    for (let j = 0; j < cols; j++) html += '<th style="font-size:12px;">x' + (j + 1) + '</th>';
    html += '<th style="font-size:12px;">b</th></tr>';
  }
  for (let i = 0; i < rows; i++) {
    html += '<tr>';
    for (let j = 0; j < totalCols; j++) {
      let cls = (tabAktif === 'spl' && j === cols) ? 'class="aug-divider"' : '';
      html += '<td ' + cls + '><input type="text" id="cell-' + i + '-' + j + '" value=""></td>';
    }
    html += '</tr>';
  }
  html += '</table>';
  document.getElementById('matrix-container').innerHTML = html;
}

function bacaInputPecahan() {
  let rows = (tabAktif === 'det' || tabAktif === 'inv')
    ? parseInt(document.getElementById('cols').value)
    : parseInt(document.getElementById('rows').value);
  let cols = parseInt(document.getElementById('cols').value);
  let totalCols = (tabAktif === 'spl') ? cols + 1 : cols;

  let M = [];
  for (let i = 0; i < rows; i++) {
    let baris = [];
    for (let j = 0; j < totalCols; j++) {
      let p = ubahKePecahan(document.getElementById('cell-' + i + '-' + j).value);
      if (!p) return null;
      baris.push(p);
    }
    M.push(baris);
  }
  return M;
}

function tampilkanPesan(html, isError = false) {
  let box = document.getElementById('result-box');
  box.className = isError ? 'result-box error' : 'result-box';
  box.innerHTML = html;
  box.style.display = 'block';
}

// Membantu cetak matriks biasa & matriks gabungan
function cetakMatriksPecahan(M) {
  let lebarKolom = Array.from({ length: M[0].length }, (_, j) =>
    Math.max(1, ...M.map(baris => teksPecahan(baris[j]).length))
  );
  return M.map((baris, idx) => {
    let kiri = M.length === 1 ? '[' : (idx === 0 ? '⎡' : (idx === M.length - 1 ? '⎣' : '⎢'));
    let kanan = M.length === 1 ? ']' : (idx === 0 ? '⎤' : (idx === M.length - 1 ? '⎦' : '⎥'));
    let isi = baris.map((p, j) => teksPecahan(p).padStart(lebarKolom[j], ' ')).join('  ');
    return kiri + ' ' + isi + ' ' + kanan;
  }).join('\n');
}

function cetakMatriksGabungan(M, n) {
  let lebarKolom = Array.from({ length: M[0].length }, (_, j) =>
    Math.max(1, ...M.map(baris => teksPecahan(baris[j]).length))
  );
  return M.map((baris, idx) => {
    let kiri = M.length === 1 ? '[' : (idx === 0 ? '⎡' : (idx === M.length - 1 ? '⎣' : '⎢'));
    let kanan = M.length === 1 ? ']' : (idx === 0 ? '⎤' : (idx === M.length - 1 ? '⎦' : '⎥'));
    let kiriStr = baris.slice(0, n).map((p, j) => teksPecahan(p).padStart(lebarKolom[j], ' ')).join('  ');
    let kananStr = baris.slice(n).map((p, j) => teksPecahan(p).padStart(lebarKolom[n + j], ' ')).join('  ');
    return kiri + ' ' + kiriStr + ' | ' + kananStr + ' ' + kanan;
  }).join('\n');
}

function cetakMatriksAugmented(M, jmlVar) { return cetakMatriksGabungan(M, jmlVar); }

// Menampilkan langkah OBE 
function renderRiwayatMEBT(awal, riwayat) {
  let steps = [
    '<div class="obe-step"><div class="obe-header"><span class="obe-op">Awal</span></div><pre class="obe-matrix">' + cetakMatriksPecahan(awal) + '</pre></div>',
    ...riwayat.map(l => '<div class="obe-step"><div class="obe-header"><span class="obe-op">' + l.operasi + '</span></div><pre class="obe-matrix">' + cetakMatriksPecahan(l.matriks) + '</pre></div>')
  ];
  return '<div class="obe-list">' + steps.join('') + '</div>';
}

function renderRiwayatDet(awal, hasil) {
  let steps = [
    '<div class="obe-step"><div class="obe-header"><span class="obe-op">Matriks Awal</span></div><pre class="obe-matrix">' + cetakMatriksPecahan(awal) + '</pre></div>',
    ...hasil.riwayat.map(l => {
      let badgeClass = 'det-badge' + (l.ubahTanda ? ' det-badge-sign' : l.kaliSkalar ? ' det-badge-scale' : l.nol ? ' det-badge-zero' : '');
      return '<div class="obe-step"><div class="obe-header"><span class="obe-op">' + l.operasi + '</span><span class="' + badgeClass + '">' + l.efek + '</span></div><pre class="obe-matrix">' + cetakMatriksPecahan(l.matriks) + '</pre></div>';
    })
  ];
  return '<div class="obe-list">' + steps.join('') + '</div>';
}

function renderRiwayatInvers(awalGabungan, riwayat, n) {
  let steps = [
    '<div class="obe-step"><div class="obe-header"><span class="obe-op">Awal [A | I]</span></div><pre class="obe-matrix">' + cetakMatriksGabungan(awalGabungan, n) + '</pre></div>',
    ...riwayat.map(l => '<div class="obe-step"><div class="obe-header"><span class="obe-op">' + l.operasi + '</span></div><pre class="obe-matrix">' + cetakMatriksGabungan(l.matriks, n) + '</pre></div>')
  ];
  return '<div class="obe-list">' + steps.join('') + '</div>';
}

function renderRiwayatSPL(awalAugmented, riwayat, jmlVar) {
  let steps = [
    '<div class="obe-step"><div class="obe-header"><span class="obe-op">Awal [A | b]</span></div><pre class="obe-matrix">' + cetakMatriksAugmented(awalAugmented, jmlVar) + '</pre></div>',
    ...riwayat.map(l => '<div class="obe-step"><div class="obe-header"><span class="obe-op">' + l.operasi + '</span></div><pre class="obe-matrix">' + cetakMatriksAugmented(l.matriks, jmlVar) + '</pre></div>')
  ];
  return '<div class="obe-list">' + steps.join('') + '</div>';
}

// Eksekusi perhitungan sesuai fitur yang aktif
function hitung() {
  let M = bacaInputPecahan();
  if (!M) {
    tampilkanPesan('<b>Error:</b> Pastikan semua sel diisi angka atau pecahan valid (contoh: <code>1/2</code>, <code>-3</code>).', true);
    return;
  }

  if (tabAktif === 'mebt') {
    let hasil = hitungMEBT(M);
    tampilkanPesan(
      '<b>Langkah Reduksi Matriks:</b><br>' + renderRiwayatMEBT(M, hasil.riwayat) +
      '<br><b>Hasil Akhir MEBT:</b><br><pre class="obe-matrix">' + cetakMatriksPecahan(hasil.matriks) + '</pre>'
    );
  } else if (tabAktif === 'det') {
    let hasil = hitungDeterminan(M);
    let semuaFaktor = hasil.listKoreksi.concat(hasil.diagonal);
    let deretStr = hasil.diagonal.length > 0 ? semuaFaktor.map(p => '(' + teksPecahan(p) + ')').join(' × ') : '0';

    let rumusAkhir =
      '<div class="det-summary">' +
        '<div><b>Aturan</b></div>' +
        '<div class="aturan-list">' +
          '<div class="aturan-item"><span class="det-badge det-badge-sign">1</span> Tukar dua baris : det(B) = -det(A), maka dikali (-1)</div>' +
          '<div class="aturan-item"><span class="det-badge det-badge-scale">2</span> Kali satu baris dengan skalar tak nol : det(B) = k.det(A), catatan saat menghitung det(A) = 1/k det(B), maka dikali 1/k</div>' +
          '<div class="aturan-item"><span class="det-badge">3</span> Tambah kelipatan suatu baris ke baris lainnya : det(B) = det(A), maka tidak berubah</div>' +
        '</div>' +
        '<div><b>Rumus:</b> det(A) = ' + deretStr + ' = <span class="det-final">' + teksPecahan(hasil.det) + '</span></div>' +
      '</div>';

    tampilkanPesan('<b>Langkah OBE Determinan:</b><br>' + renderRiwayatDet(M, hasil) + rumusAkhir);
  } else if (tabAktif === 'inv') {
    let n = M.length;
    let res = hitungInvers(M);
    if (!res.punyaInvers) {
      tampilkanPesan('<b>Tidak Memiliki Invers:</b> Matriks bersifat singular.', true);
    } else {
      tampilkanPesan(
        '<b>Langkah OBE Invers [A | I] → [I | A⁻¹] :</b><br>' + renderRiwayatInvers(res.awalGabungan, res.riwayat, n) +
        '<br><b>Hasil Invers Matriks (A⁻¹):</b><br><pre class="obe-matrix">' + cetakMatriksPecahan(res.invers) + '</pre>'
      );
    }
  } else if (tabAktif === 'spl') {
    let jmlVar = parseInt(document.getElementById('cols').value);
    let res = hitungSPL(M, jmlVar);
    let isError = res.tipe === 'tidak_punya_solusi';
    let label = res.tipe === 'solusi_tunggal' ? 'Solusi Tunggal'
      : res.tipe === 'tak_hingga_banyak_solusi' ? 'Tak Hingga Banyak Solusi'
      : 'Tidak Punya Solusi';
    let badgeClass = 'det-badge ' + (res.tipe === 'solusi_tunggal' ? 'det-pos' : res.tipe === 'tak_hingga_banyak_solusi' ? 'det-badge-zero' : 'det-badge-sign');

    let bagianSolusi =
      '<div class="det-summary">' +
        '<div><b>Klasifikasi:</b> <span class="' + badgeClass + '"><b>' + label + '</b></span></div>' +
        (isError ? '' : '<pre class="obe-matrix">' + res.solusi.join('\n') + '</pre>') +
      '</div>';

    tampilkanPesan(
      '<b>Langkah OBE SPL:</b><br>' + renderRiwayatSPL(res.awalAugmented, res.riwayat, jmlVar) +
      '<br><b>Bentuk Akhir MEBT [A | b]:</b><br><pre class="obe-matrix">' + cetakMatriksAugmented(res.mebt, jmlVar) + '</pre>' +
      bagianSolusi,
      isError
    );
  }
}

// Contoh soal cepat & reset
function isiContoh() {
  let data = [];
  if (tabAktif === 'mebt') {
    document.getElementById('rows').value = 3;
    document.getElementById('cols').value = 4;
    bangunGrid();
    data = [[1, 2, -1, -4], [2, 3, -1, -11], [-2, 0, -3, 22]];
  } else if (tabAktif === 'det') {
    document.getElementById('cols').value = 3;
    bangunGrid();
    data = [[2, -3, 1], [2, 0, -1], [1, 4, 5]];
  } else if (tabAktif === 'inv') {
    document.getElementById('cols').value = 3;
    bangunGrid();
    data = [[1, 2, 3], [0, 1, 4], [5, 6, 0]];
  } else if (tabAktif === 'spl') {
    document.getElementById('rows').value = 3;
    document.getElementById('cols').value = 3;
    bangunGrid();
    data = [[1, 1, 1, 6], [2, -1, 1, 3], [1, 2, -1, 2]];
  }
  data.forEach((baris, i) => baris.forEach((val, j) => {
    document.getElementById('cell-' + i + '-' + j).value = val;
  }));
}

function resetGrid() {
  document.querySelectorAll('.matrix-input input').forEach(inp => inp.value = '');
  document.getElementById('result-box').style.display = 'none';
}
