const state = { siswa: [], guru: [], berita: [], profil: {} };
const PAGE_SIZE = 10;
let currentPage = 1;

async function apiGet(action) {
  if (!API_URL || API_URL.includes('PASTE_GOOGLE_APPS_SCRIPT')) return null;
  const res = await fetch(`${API_URL}?action=${action}`);
  return res.json();
}

async function apiPost(payload) {
  if (!API_URL || API_URL.includes('PASTE_GOOGLE_APPS_SCRIPT')) {
    alert('Isi dulu API_URL pada file config.js');
    return { success: false };
  }
  const res = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(payload)
  });
  return res.json();
}

async function loadAllData() {
  try {
   const [dashboard, siswa, guru, berita, profil] = await Promise.all([
  apiGet('dashboard'),
  apiGet('siswa'),
  apiGet('guru'),
  apiGet('berita'),
  apiGet('profil')
]);

console.log("dashboard =", dashboard);
console.log("siswa =", siswa);
console.log("guru =", guru);
console.log("berita =", berita);
console.log("profil =", profil);

state.siswa = siswa?.data || [];
state.guru = guru?.data || [];
state.berita = berita?.data || [];
state.profil = profil?.data || {};
console.log("state.siswa =", state.siswa);

    
    renderProfil();
    initKelasFilter();
    renderSiswa();
    renderGuru();
	renderStatistik();
	renderBerita();
  
  } catch (err) {
    console.error(err);
alert(err.message);
  }
}

function renderProfil() {
  const p = state.profil || {};

  document.getElementById('profilContent').innerHTML = `
    <div><strong>Nama Madrasah</strong><p>${p.nama_madrasah || '-'}</p></div>
    <div><strong>Nama Lengkap</strong><p>${p.nama_lengkap || '-'}</p></div>

    <div><strong>NSM</strong><p>${p.nsm || '-'}</p></div>
    <div><strong>NPSN</strong><p>${p.npsn || '-'}</p></div>

    <div><strong>Status</strong><p>${p.status || '-'}</p></div>
    <div><strong>Akreditasi</strong><p>${p.akreditasi || '-'}</p></div>

    <div><strong>Kepala Madrasah</strong><p>${p.kepala_madrasah || '-'}</p></div>
    <div><strong>Operator</strong><p>${p.operator || '-'}</p></div>

    <div><strong>Telepon</strong><p>${p.telepon || '-'}</p></div>
    <div><strong>WhatsApp</strong><p>${p.whatsapp || '-'}</p></div>

    <div><strong>Email</strong><p>${p.email || '-'}</p></div>
    <div><strong>Website</strong><p>${p.website || '-'}</p></div>

    <div class="full"><strong>Alamat</strong><p>${p.alamat || '-'}</p></div>

    <div><strong>Desa</strong><p>${p.desa || '-'}</p></div>
    <div><strong>Kecamatan</strong><p>${p.kecamatan || '-'}</p></div>

    <div><strong>Kabupaten</strong><p>${p.kabupaten || '-'}</p></div>
    <div><strong>Provinsi</strong><p>${p.provinsi || '-'}</p></div>

    <div><strong>Kode Pos</strong><p>${p.kode_pos || '-'}</p></div>
    <div><strong>Tahun Berdiri</strong><p>${p.tahun_berdiri || '-'}</p></div>

    <div><strong>Jumlah Siswa</strong><p>${p.jumlah_siswa || '-'}</p></div>
    <div><strong>Jumlah Guru</strong><p>${p.jumlah_guru || '-'}</p></div>

    <div><strong>Jumlah Tendik</strong><p>${p.jumlah_tendik || '-'}</p></div>
    <div><strong>Jumlah Rombel</strong><p>${p.jumlah_rombel || '-'}</p></div>

    <div class="full">
      <strong>Visi</strong>
      <p>${p.visi || '-'}</p>
    </div>

    <div class="full">
      <strong>Misi</strong>
      <p>${(p.misi || '').replace(/;/g,'<br>')}</p>
    </div>

    <div class="full">
      <strong>Sejarah</strong>
      <p>${p.sejarah || '-'}</p>
    </div>

    <div class="full">
      <strong>Fasilitas</strong>
      <p>${(p.fasilitas || '').replace(/;/g,' • ')}</p>
    </div>

    <div class="full">
      <strong>Ekstrakurikuler</strong>
      <p>${(p.ekstrakurikuler || '').replace(/;/g,' • ')}</p>
    </div>
  `;
}
let slide=0;

function nextProfil(){

    const track=document.getElementById("profilTrack");

    slide++;

    if(slide>4) slide=0;

    track.style.transform=`translateX(-${slide*100}%)`;

}

function prevProfil(){

    const track=document.getElementById("profilTrack");

    slide--;

    if(slide<0) slide=4;

    track.style.transform=`translateX(-${slide*100}%)`;

}

document.querySelector(".next").onclick=nextProfil;

document.querySelector(".prev").onclick=prevProfil;

function initKelasFilter() {
    const kelas = [...new Set(state.siswa.map(x => x.kelas).filter(Boolean))].sort();

    const select = document.getElementById("filterKelas");
    if (!select) return;

    select.innerHTML =
        '<option value="">Semua Kelas</option>' +
        kelas.map(k => `<option value="${k}">${k}</option>`).join("");
}
  function renderSiswa(page = currentPage) {

  currentPage = page;

  const q = (document.getElementById("searchSiswa")?.value || "")
.toLowerCase();
  const kelas = document.getElementById("filterKelas")?.value || "";

  const rows = state.siswa.filter(s => {

    const hit = [s.nisn, s.nama, s.kelas]
      .join(' ')
      .toLowerCase()
      .includes(q);

    const hitKelas = !kelas || s.kelas === kelas;

    return hit && hitKelas;

  });

  const totalPage = Math.ceil(rows.length / PAGE_SIZE);

  if(currentPage > totalPage && totalPage>0){
      currentPage = totalPage;
  }

  const start = (currentPage - 1) * PAGE_SIZE;
  const end = start + PAGE_SIZE;

  const pageRows = rows.slice(start,end);

  document.getElementById("siswaTable").innerHTML =
  pageRows.length
    ? pageRows.map(s => `
      <tr>
        <td>${s.nisn || '-'}</td>
        <td>${s.nama || '-'}</td>
        <td>${s.jk || '-'}</td>
        <td>${s.kelas || '-'}</td>
        <td>${s.nama_ortu || '-'}</td>
        <td><span class="status-badge">${s.status || '-'}</span></td>
      </tr>
    `).join('')
    : '<tr><td colspan="6">Tidak ada data.</td></tr>';

renderPagination(totalPage);
}  

  function renderPagination(totalPage){

    let html='';

    html += `
    <button ${currentPage==1?'disabled':''}
      onclick="renderSiswa(Math.max(${currentPage-1},1))">
      ◀ Sebelumnya
    </button>`;

    for(let i=1;i<=totalPage;i++){

        if(
            i==1 ||
            i==totalPage ||
            (i>=currentPage-2 && i<=currentPage+2)
        ){

            html += `
            <button
                class="${i==currentPage?'active-page':''}"
                onclick="renderSiswa(${i})">
                ${i}
            </button>`;
        }
    }

    html += `
    <button ${currentPage==totalPage?'disabled':''}
      onclick="renderSiswa(Math.min(${currentPage+1}, ${totalPage}))">
      Berikutnya ▶
    </button>`;

    document.getElementById("paginationSiswa").innerHTML = html;

}

function renderGuru() {
  const q = (document.getElementById("searchGuru")?.value || "")
.toLowerCase();
  const rows = state.guru.filter(g => [g.nip, g.nama, g.jabatan, g.mapel].join(' ').toLowerCase().includes(q));
  document.getElementById('guruTable').innerHTML = rows.length ? rows.map(g => `
    <tr>
      <td>${g.pegid || '-'}</td>
      <td>${g.nuptk || '-'}</td>
      <td>${g.npk || '-'}</td>
      <td>${g.nrg || '-'}</td>
	  <td>${g.nip || '-'}</td>
      <td>${g.nama || '-'}</td>
      <td>${g.jabatan || '-'}</td>
      <td>${g.mapel || '-'}</td>
      <td>${g.no_hp || g.email || '-'}</td>
      <td><span class="status-badge">${g.status || '-'}</span></td>
    </tr>`).join('') : '<tr><td colspan="6" class="muted">Belum ada data guru</td></tr>';
}
let chartRombel = null;

function renderStatistik(){

    document.getElementById("jmlSiswa").textContent = state.siswa.length;
    document.getElementById("jmlGuru").textContent = state.guru.length;

    const rombel = {};

    state.siswa.forEach(s=>{
        const kelas = s.kelas || "-";
        rombel[kelas] = (rombel[kelas] || 0) + 1;
    });

    document.getElementById("jmlRombel").textContent =
        Object.keys(rombel).length;

    document.getElementById("jmlL").textContent =
        state.siswa.filter(s=>s.jk==="L").length;

    document.getElementById("jmlP").textContent =
        state.siswa.filter(s=>s.jk==="P").length;

    // ======== TABEL ========

    let html = `
    <table>
        <tr>
            <th>Rombel</th>
            <th>Jumlah</th>
        </tr>`;

    Object.keys(rombel).sort().forEach(k=>{

        html += `
        <tr>
            <td>${k}</td>
            <td>${rombel[k]} siswa</td>
        </tr>`;

    });

    html += "</table>";

    document.getElementById("rombelStat").innerHTML = html;

    // ======== GRAFIK ========

    if(typeof Chart==="undefined") return;

    const canvas = document.getElementById("chartRombel");

    if(!canvas) return;

    if(chartRombel){
        chartRombel.destroy();
    }

    chartRombel = new Chart(canvas,{
        type:"bar",

        data:{
            labels:Object.keys(rombel).sort(),
            datasets:[{
                label:"Jumlah Siswa",
                data:Object.keys(rombel).sort().map(k=>rombel[k]),
                backgroundColor:"#198754",
                borderRadius:8
            }]
        },

        options:{
            responsive:true,
            maintainAspectRatio:false,

            plugins:{
                legend:{
                    display:false
                }
            },

            scales:{
                y:{
                    beginAtZero:true,
                    ticks:{
                        stepSize:5
                    }
                }
            }
        }

    });

}


function renderBerita() {

    const wrap = document.getElementById("beritaList");

    if(!wrap) return;

    wrap.innerHTML = state.berita.length
        ? state.berita.map(b=>`
        <article class="news-card">

            <span class="chip">${b.kategori || "Informasi"}</span>

            <h4>${b.judul || "-"}</h4>

            <p>${b.ringkasan || b.isi || "-"}</p>

            <small>
                ${b.tanggal || ""}
            </small>

        </article>
        `).join("")
        : "<div class='card'>Belum ada berita.</div>";

}

document.getElementById('formSiswa').addEventListener('submit', async (e) => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(e.target).entries());
  const res = await apiPost({ action: 'submitSiswa', payload: data });
  alert(res?.message || 'Permintaan dikirim');
  e.target.reset();
  loadAllData();
});

document.getElementById('formGuru').addEventListener('submit', async (e) => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(e.target).entries());
  const res = await apiPost({ action: 'submitGuru', payload: data });
  alert(res?.message || 'Permintaan dikirim');
  e.target.reset();
  loadAllData();
});

loadAllData();
