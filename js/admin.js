import { auth, db } from './firebase.js';
import {
  onAuthStateChanged, signInWithEmailAndPassword, signOut, setPersistence, browserLocalPersistence
} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js';
import {
  collection, addDoc, doc, getDoc, getDocs, deleteDoc, query, orderBy, serverTimestamp
} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
import { driveUrlToDirect, formatDateISO } from './utils.js';

const el = (q)=>document.querySelector(q);
const show = (q)=> el(q).style.display='block';
const hide = (q)=> el(q).style.display='none';

const authed = el('#authed'); const notAuthed = el('#notAuthed');
const roleBadge = el('#roleBadge'); const emailBadge = el('#emailBadge');

setPersistence(auth, browserLocalPersistence);
onAuthStateChanged(auth, async (user)=>{
  if(user){
    const userDoc = await getDoc(doc(db,'users',user.uid));
    const role = userDoc.exists()? (userDoc.data().role || 'viewer') : 'viewer';
    emailBadge.textContent = user.email||'(tanpa email)'; roleBadge.textContent = role;
    hide('#notAuthed'); show('#authed'); setupRoleUI(role); await renderAll();
  }else{ show('#notAuthed'); hide('#authed'); }
});
el('#loginForm')?.addEventListener('submit', async (e)=>{
  e.preventDefault();
  try{ await signInWithEmailAndPassword(auth, e.target.email.value.trim(), e.target.password.value); }
  catch(err){ alert('Login gagal: '+err.message); }
});
el('#btnLogout')?.addEventListener('click', ()=> signOut(auth));

function setupRoleUI(role){
  document.querySelectorAll('[data-roles]').forEach(sec=>{
    const allowed = sec.getAttribute('data-roles').split(',').map(s=>s.trim());
    sec.style.display = allowed.includes(role) || role==='super_admin' ? 'block' : 'none';
  });
}

// helpers
const getValues = (form)=> Object.fromEntries(new FormData(form).entries());
const clear = (form)=> form.reset();

// BERITA
const beritaForm = el('#formBerita'); const beritaTable = el('#tableBerita tbody');
beritaForm?.addEventListener('submit', async (e)=>{
  e.preventDefault(); const v = getValues(beritaForm);
  try{
    await addDoc(collection(db,'berita'),{
      judul:v.judul, ringkasan:v.ringkasan, linkDokumen:v.linkDokumen||'',
      tanggal: v.tanggal? new Date(v.tanggal) : new Date(), createdAt: serverTimestamp()
    }); clear(beritaForm); await renderBerita();
  }catch(err){ alert('Gagal menyimpan berita: '+err.message); }
});
async function renderBerita(){
  const snap = await getDocs(query(collection(db,'berita'), orderBy('tanggal','desc')));
  beritaTable.innerHTML='';
  snap.forEach(d=>{
    const b=d.data(); const tr=document.createElement('tr');
    tr.innerHTML=`
      <td>${b.judul||'-'}</td>
      <td>${formatDateISO(b.tanggal?.toDate? b.tanggal.toDate(): b.tanggal)}</td>
      <td>${b.ringkasan||''}</td>
      <td>${b.linkDokumen? `<a href="${b.linkDokumen}" target="_blank">Buka</a>` : '-'}</td>
      <td><button data-id="${d.id}" class="btn small btn-del-berita">Hapus</button></td>`;
    beritaTable.appendChild(tr);
  });
  beritaTable.querySelectorAll('.btn-del-berita').forEach(btn=>{
    btn.addEventListener('click', async ()=>{
      if(confirm('Hapus berita ini?')){ await deleteDoc(doc(db,'berita',btn.getAttribute('data-id'))); await renderBerita(); }
    });
  });
}

// PROGRAM
const programForm = el('#formProgram'); const programTable = el('#tableProgram tbody');
programForm?.addEventListener('submit', async (e)=>{
  e.preventDefault(); const v = getValues(programForm);
  try{
    await addDoc(collection(db,'program'),{ urutan:Number(v.urutan||0), judul:v.judul, deskripsi:v.deskripsi||'', createdAt:serverTimestamp() });
    clear(programForm); await renderProgram();
  }catch(err){ alert('Gagal: '+err.message); }
});
async function renderProgram(){
  const snap = await getDocs(query(collection(db,'program'), orderBy('urutan','asc')));
  programTable.innerHTML='';
  snap.forEach(d=>{
    const p=d.data(); const tr=document.createElement('tr');
    tr.innerHTML=`<td>${p.urutan??0}</td><td>${p.judul||'-'}</td><td>${p.deskripsi||''}</td>
    <td><button data-id="${d.id}" class="btn small btn-del-program">Hapus</button></td>`;
    programTable.appendChild(tr);
  });
  programTable.querySelectorAll('.btn-del-program').forEach(btn=>{
    btn.addEventListener('click', async ()=>{
      if(confirm('Hapus program ini?')){ await deleteDoc(doc(db,'program',btn.getAttribute('data-id'))); await renderProgram(); }
    });
  });
}

// STRUKTUR
const strukturForm = el('#formStruktur'); const strukturTable = el('#tableStruktur tbody');
strukturForm?.addEventListener('submit', async (e)=>{
  e.preventDefault(); const v = getValues(strukturForm);
  try{
    await addDoc(collection(db,'struktur'),{ urutan:Number(v.urutan||0), jabatan:v.jabatan, nama:v.nama, foto:v.foto||'', createdAt:serverTimestamp() });
    clear(strukturForm); await renderStruktur();
  }catch(err){ alert('Gagal: '+err.message); }
});
async function renderStruktur(){
  const snap = await getDocs(query(collection(db,'struktur'), orderBy('urutan','asc')));
  strukturTable.innerHTML='';
  snap.forEach(d=>{
    const s=d.data(); const tr=document.createElement('tr');
    tr.innerHTML=`<td>${s.urutan??0}</td><td>${s.jabatan||'-'}</td><td>${s.nama||'-'}</td>
    <td>${s.foto? `<a href="${driveUrlToDirect(s.foto)}" target="_blank">Lihat Foto</a>`:'-'}</td>
    <td><button data-id="${d.id}" class="btn small btn-del-struktur">Hapus</button></td>`;
    strukturTable.appendChild(tr);
  });
  strukturTable.querySelectorAll('.btn-del-struktur').forEach(btn=>{
    btn.addEventListener('click', async ()=>{
      if(confirm('Hapus data ini?')){ await deleteDoc(doc(db,'struktur',btn.getAttribute('data-id'))); await renderStruktur(); }
    });
  });
}

// GALERI
const galeriForm = el('#formGaleri'); const galeriTable = el('#tableGaleri tbody');
galeriForm?.addEventListener('submit', async (e)=>{
  e.preventDefault(); const v = getValues(galeriForm);
  try{
    await addDoc(collection(db,'galeri'),{ caption:v.caption||'', gambar:v.gambar||'', createdAt:serverTimestamp() });
    clear(galeriForm); await renderGaleri();
  }catch(err){ alert('Gagal: '+err.message); }
});
async function renderGaleri(){
  const snap = await getDocs(query(collection(db,'galeri'), orderBy('createdAt','desc')));
  galeriTable.innerHTML='';
  snap.forEach(d=>{
    const g=d.data(); const tr=document.createElement('tr');
    tr.innerHTML=`<td>${g.caption||'-'}</td><td>${g.gambar? `<a href="${driveUrlToDirect(g.gambar)}" target="_blank">Lihat</a>`:'-'}</td>
    <td><button data-id="${d.id}" class="btn small btn-del-galeri">Hapus</button></td>`;
    galeriTable.appendChild(tr);
  });
  galeriTable.querySelectorAll('.btn-del-galeri').forEach(btn=>{
    btn.addEventListener('click', async ()=>{
      if(confirm('Hapus gambar ini?')){ await deleteDoc(doc(db,'galeri',btn.getAttribute('data-id'))); await renderGaleri(); }
    });
  });
}

async function renderAll(){ await Promise.all([renderBerita(), renderProgram(), renderStruktur(), renderGaleri()]); }
