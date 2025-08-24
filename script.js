// ====== ذخیره/لود عمومی
const $app = document.getElementById('app');

const state = {
  students: JSON.parse(localStorage.getItem('students')) || [],           // [{id,name,grade,username,password,nationalId,birthDate,photo}]
  grades: JSON.parse(localStorage.getItem('grades')) || {},              // { sid: [{id,lesson,score}] }
  news: JSON.parse(localStorage.getItem('news')) || [],                  // [string]
  electionActive: JSON.parse(localStorage.getItem('electionActive')) || false,
  candidates: JSON.parse(localStorage.getItem('candidates')) || [],      // [{id,name,bio}]
  votes: JSON.parse(localStorage.getItem('votes')) || {}                 // { sid: [cid,cid,cid] }
};
function save(){
  localStorage.setItem('students', JSON.stringify(state.students));
  localStorage.setItem('grades', JSON.stringify(state.grades));
  localStorage.setItem('news', JSON.stringify(state.news));
  localStorage.setItem('electionActive', JSON.stringify(state.electionActive));
  localStorage.setItem('candidates', JSON.stringify(state.candidates));
  localStorage.setItem('votes', JSON.stringify(state.votes));
}

// ====== کمک‌تابع‌ها
function uid(){ return Date.now()+Math.floor(Math.random()*10000); }
function byId(id){ return document.getElementById(id); }
function toNum(x){ const n=parseFloat(x); return isNaN(n)?0:n; }
function avg(arr){ if(!arr.length) return 0; const s=arr.reduce((a,b)=>a+toNum(b.score||0),0); return Math.round((s/arr.length)*100)/100; }
function readFileAsDataURL(file){
  return new Promise((resolve,reject)=>{
    const fr = new FileReader();
    fr.onload = ()=> resolve(fr.result);
    fr.onerror = reject;
    fr.readAsDataURL(file);
  });
}

// ====== صفحه ورود
function viewLogin(){
  $app.innerHTML = `
  <div class="login-wrap" dir="rtl">
    <div class="login-card">
      <div class="login-head">
        <h1>ورود به سامانه مدرسه شهید بهشتی ۲ زاهدان</h1>
      </div>
      <div class="login-body">
        <div class="mb-2">
          <label class="form-label">نقش</label>
          <select id="role" class="form-select">
            <option value="admin">مدیر</option>
            <option value="student">دانش‌آموز</option>
          </select>
        </div>
        <div class="mb-2">
          <input id="u" class="form-control" placeholder="نام کاربری">
        </div>
        <div class="mb-3">
          <input id="p" type="password" class="form-control" placeholder="رمز عبور">
        </div>
        <button class="btn btn-primary w-100 mb-2" onclick="login()">ورود</button>
        <div class="form-note">برای ورود مدیر از <b>modir / beheshti2</b> استفاده کنید.</div>
      </div>
    </div>
  </div>`;
}
viewLogin();

function login(){
  const role = byId('role').value;
  const u = byId('u').value.trim();
  const p = byId('p').value.trim();
  if(role==='admin'){
    if(u==='modir' && p==='beheshti2') return viewAdmin();
    return alert('نام کاربری یا رمز مدیر اشتباه است');
  }
  // دانش‌آموز
  const stu = state.students.find(s=>s.username===u && s.password===p);
  if(!stu) return alert('دانش‌آموز یافت نشد');
  viewStudent(stu.id);
}
function logout(){ viewLogin(); }

// ====== پنل مدیر
function viewAdmin(){
  $app.innerHTML = `
  <div class="dashboard" dir="rtl">
    <aside class="sidebar">
      <h4>پنل مدیر</h4>
      <button class="sb-btn" onclick="adminSection('students')">مدیریت دانش‌آموزان</button>
      <button class="sb-btn" onclick="adminSection('grades')">مدیریت نمرات</button>
      <button class="sb-btn" onclick="adminSection('news')">اطلاعیه‌ها</button>
      <button class="sb-btn" onclick="adminSection('election')">انتخابات</button>
      <hr class="text-white opacity-50">
      <button class="sb-btn" onclick="logout()">خروج</button>
    </aside>
    <main class="main" id="admin-main">
      <div class="card">یک بخش را از سمت راست انتخاب کنید.</div>
    </main>
  </div>`;
}

// ---- بخش‌های مدیر
function adminSection(name){
  const main = byId('admin-main');

  if(name==='students'){
    const rows = state.students.map(s=>`
      <tr>
        <td>
          <div class="d-flex align-items-center gap-2">
            <img src="${s.photo||'https://dummyimage.com/80x80/e9ecef/495057&text=%F0%9F%91%A3'}" class="avatar">
            <div>
              <div class="fw-bold">${s.name||'-'}</div>
              <div class="small text-muted">${s.username||''}</div>
            </div>
          </div>
        </td>
        <td>${s.grade||'-'}</td>
        <td>${s.nationalId||'-'}</td>
        <td>${s.birthDate||'-'}</td>
        <td class="text-end">
          <button class="btn btn-sm btn-outline-primary me-1" onclick="editStudent(${s.id})">ویرایش</button>
          <button class="btn btn-sm btn-outline-secondary me-1" onclick="openStudentGrades(${s.id})">نمرات</button>
          <button class="btn btn-sm btn-outline-danger" onclick="removeStudent(${s.id})">حذف</button>
        </td>
      </tr>`).join('') || `<tr><td colspan="5" class="text-center text-muted">هیچ دانش‌آموزی ثبت نشده است.</td></tr>`;

    main.innerHTML = `
      <div class="card">
        <h5>افزودن دانش‌آموز</h5>
        <div class="row g-2 align-items-end">
          <div class="col-md-3"><input id="s_name" class="form-control" placeholder="نام و نام خانوادگی"></div>
          <div class="col-md-2"><input id="s_grade" class="form-control" placeholder="پایه/کلاس"></div>
          <div class="col-md-2"><input id="s_nid" class="form-control" placeholder="کد ملی"></div>
          <div class="col-md-2"><input id="s_birth" class="form-control" placeholder="تاریخ تولد (مثلاً 1386/01/15)"></div>
          <div class="col-md-2"><input id="s_user" class="form-control" placeholder="نام کاربری"></div>
          <div class="col-md-1"><input id="s_pass" class="form-control" placeholder="رمز"></div>
          <div class="col-md-4"><input id="s_photo" type="file" accept="image/*" class="form-control"></div>
          <div class="col-md-2"><button class="btn btn-primary w-100" onclick="addStudent()">افزودن</button></div>
        </div>
      </div>
      <div class="card">
        <div class="d-flex align-items-center mb-3">
          <h5 class="m-0">لیست دانش‌آموزان</h5>
          <input id="s_search" class="form-control ms-auto search-input" placeholder="جستجو نام/کدملی/کلاس/نام‌کاربری" oninput="filterStudents()">
        </div>
        <div class="table-responsive">
          <table class="table table-striped">
            <thead><tr><th>نام</th><th>پایه</th><th>کد ملی</th><th>تولد</th><th></th></tr></thead>
            <tbody id="students_tbody">${rows}</tbody>
          </table>
        </div>
      </div>`;
  }

  if(name==='grades'){
    const list = state.students.map(s=>`
      <tr data-key="${(s.name||'')+(s.username||'')+(s.grade||'')}">
        <td>
          <div class="d-flex align-items-center gap-2">
            <img src="${s.photo||'https://dummyimage.com/80x80/e9ecef/495057&text=%F0%9F%91%A3'}" class="avatar">
            <div>
              <div class="fw-bold">${s.name}</div>
              <div class="small text-muted">${s.username} • ${s.grade||''}</div>
            </div>
          </div>
        </td>
        <td class="text-end"><button class="btn btn-sm btn-outline-primary" onclick="manageGrades(${s.id})">مدیریت نمرات</button></td>
      </tr>`).join('') || `<tr><td colspan="2" class="text-center text-muted">دانش‌آموزی موجود نیست.</td></tr>`;

    main.innerHTML = `
      <div class="card">
        <div class="d-flex align-items-center">
          <h5 class="m-0">مدیریت نمرات</h5>
          <input id="g_search" class="form-control ms-auto search-input" placeholder="جستجوی دانش‌آموز" oninput="filterGradesStudents()">
        </div>
      </div>
      <div class="card">
        <div class="table-responsive">
          <table class="table">
            <thead><tr><th>دانش‌آموز</th><th class="text-end"></th></tr></thead>
            <tbody id="grade_students_tbody">${list}</tbody>
          </table>
        </div>
      </div>
      <div id="grades_detail"></div>`;
  }

  if(name==='news'){
    const items = state.news.map((n,i)=>`
      <li class="list-group-item d-flex justify-content-between align-items-center">
        <span>${n}</span>
        <button class="btn btn-sm btn-outline-danger" onclick="delNews(${i})">حذف</button>
      </li>`).join('');
    main.innerHTML = `
      <div class="card">
        <h5>اطلاعیه‌ها</h5>
        <div class="input-group mb-3">
          <input id="news_txt" class="form-control" placeholder="متن اطلاعیه">
          <button class="btn btn-primary" onclick="addNews()">افزودن</button>
        </div>
        <ul class="list-group">${items || '<li class="list-group-item text-muted">اطلاعیه‌ای نیست.</li>'}</ul>
      </div>`;
  }

  if(name==='election'){
    const candCards = state.candidates.map((c,i)=>`
      <div class="col-md-6">
        <div class="card">
          <div class="d-flex justify-content-between align-items-center">
            <div><b>${c.name}</b><div class="small text-muted">${c.bio||''}</div></div>
            <button class="btn btn-sm btn-outline-danger" onclick="delCandidate(${i})">حذف</button>
          </div>
        </div>
      </div>`).join('');
    // شمارش آرا
    const counts = {};
    Object.values(state.votes).forEach(arr => (arr||[]).forEach(cid => counts[cid]=(counts[cid]||0)+1 ));
    const results = state.candidates.map(c=>`<div class="me-2 my-1 badge bg-secondary">${c.name}: ${counts[c.id]||0} رأی</div>`).join('');
    const left = 10 - state.candidates.length;

    main.innerHTML = `
      <div class="card">
        <h5>انتخابات</h5>
        <div class="form-check form-switch mb-3">
          <input class="form-check-input" type="checkbox" id="el_sw" ${state.electionActive?'checked':''} onchange="toggleElection()">
          <label class="form-check-label" for="el_sw">انتخابات فعال باشد</label>
        </div>
        <div class="row g-2 align-items-end">
          <div class="col-md-4"><input id="c_name" class="form-control" placeholder="نام کاندیدا"></div>
          <div class="col-md-6"><input id="c_bio" class="form-control" placeholder="معرفی کوتاه"></div>
          <div class="col-md-2"><button class="btn btn-primary w-100" onclick="addCandidate()">افزودن</button></div>
          <div class="col-12 small text-muted">حداکثر ۱۰ کاندید — باقی‌مانده: ${left}</div>
        </div>
      </div>
      <div class="row">${candCards || ''}</div>
      <div class="card">
        <h6>نتایج فعلی</h6>
        ${results || '<div class="text-muted">هنوز رأیی ثبت نشده.</div>'}
      </div>`;
  }
}

// ---- توابع بخش دانش‌آموزان
async function addStudent(){
  const name = byId('s_name').value.trim();
  const grade = byId('s_grade').value.trim();
  const nationalId = byId('s_nid').value.trim();
  const birthDate = byId('s_birth').value.trim(); // شمسی دستی
  const username = byId('s_user').value.trim();
  const password = byId('s_pass').value.trim();
  const photoFile = byId('s_photo').files[0];
  if(!name || !username || !password) return alert('نام، نام‌کاربری و رمز الزامی است');
  let photo = null;
  if(photoFile) photo = await readFileAsDataURL(photoFile);
  const s = {id: uid(), name, grade, username, password, nationalId, birthDate, photo};
  state.students.push(s);
  save();
  adminSection('students');
}

function removeStudent(id){
  if(!confirm('حذف دانش‌آموز؟')) return;
  state.students = state.students.filter(s=>s.id!==id);
  delete state.grades[id];
  delete state.votes[id];
  save();
  adminSection('students');
}

function filterStudents(){
  const q = (byId('s_search').value||'').toLowerCase();
  byId('students_tbody').querySelectorAll('tr').forEach(tr=>{
    tr.style.display = tr.innerText.toLowerCase().includes(q) ? '' : 'none';
  });
}

function openStudentGrades(id){
  adminSection('grades');
  setTimeout(()=> manageGrades(id), 0);
}

function editStudent(id){
  const s = state.students.find(x=>x.id===id);
  if(!s) return;
  const form = document.createElement('div');
  form.className = 'card';
  form.innerHTML = `
    <h5>ویرایش پروفایل: ${s.name}</h5>
    <div class="row g-2 align-items-end">
      <div class="col-md-3"><input id="e_name" class="form-control" value="${s.name||''}" placeholder="نام و نام خانوادگی"></div>
      <div class="col-md-2"><input id="e_grade" class="form-control" value="${s.grade||''}" placeholder="پایه/کلاس"></div>
      <div class="col-md-2"><input id="e_nid" class="form-control" value="${s.nationalId||''}" placeholder="کد ملی"></div>
      <div class="col-md-2"><input id="e_birth" class="form-control" value="${s.birthDate||''}" placeholder="تاریخ تولد (شمسی)"></div>
      <div class="col-md-2"><input id="e_user" class="form-control" value="${s.username||''}" placeholder="نام کاربری"></div>
      <div class="col-md-1"><input id="e_pass" class="form-control" value="${s.password||''}" placeholder="رمز"></div>
      <div class="col-md-4"><input id="e_photo" type="file" accept="image/*" class="form-control"></div>
      <div class="col-md-2"><button class="btn btn-primary w-100" id="e_save">ذخیره</button></div>
      <div class="col-md-2"><button class="btn btn-outline-secondary w-100" id="e_cancel">بستن</button></div>
    </div>`;
  const main = byId('admin-main');
  main.prepend(form);
  byId('e_cancel').onclick = ()=> form.remove();
  byId('e_save').onclick = async ()=>{
    s.name = byId('e_name').value.trim();
    s.grade = byId('e_grade').value.trim();
    s.nationalId = byId('e_nid').value.trim();
    s.birthDate = byId('e_birth').value.trim();
    s.username = byId('e_user').value.trim();
    s.password = byId('e_pass').value.trim();
    const f = byId('e_photo').files[0];
    if(f) s.photo = await readFileAsDataURL(f);
    save();
    alert('ذخیره شد');
    adminSection('students');
  };
}

// ---- نمرات
function filterGradesStudents(){
  const q = (byId('g_search').value||'').toLowerCase();
  byId('grade_students_tbody').querySelectorAll('tr').forEach(tr=>{
    tr.style.display = tr.innerText.toLowerCase().includes(q) ? '' : 'none';
  });
}

function manageGrades(sid){
  const s = state.students.find(x=>x.id===sid);
  const arr = state.grades[sid] || [];
  const rows = arr.map((g,i)=>`
    <tr>
      <td>${g.lesson}</td>
      <td style="max-width:140px">
        <input type="number" step="0.25" min="0" max="20" value="${g.score}" class="form-control form-control-sm" 
               onchange="editGrade(${sid}, ${i}, this.value)">
      </td>
      <td class="text-end"><button class="btn btn-sm btn-outline-danger" onclick="delGrade(${sid}, ${i})">حذف</button></td>
    </tr>`).join('') || `<tr><td colspan="3" class="text-muted">نمره‌ای ثبت نشده.</td></tr>`;
  const avgVal = avg(arr);

  byId('grades_detail').innerHTML = `
    <div class="card">
      <div class="d-flex align-items-center">
        <h5 class="m-0">نمرات: ${s.name}</h5>
        <span class="badge bg-success ms-2">معدل: ${avgVal}</span>
      </div>
      <div class="row g-2 align-items-end mt-2 mb-3">
        <div class="col-md-5"><input id="g_lesson" class="form-control" placeholder="نام درس"></div>
        <div class="col-md-2"><input id="g_score" type="number" min="0" max="20" step="0.25" class="form-control" placeholder="نمره"></div>
        <div class="col-md-2"><button class="btn btn-primary w-100" onclick="addGrade(${sid})">افزودن</button></div>
      </div>
      <div class="table-responsive">
        <table class="table">
          <thead><tr><th>درس</th><th>نمره</th><th class="text-end"></th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    </div>`;
}
function addGrade(sid){
  const lesson = byId('g_lesson').value.trim();
  const score = parseFloat(byId('g_score').value);
  if(!lesson || isNaN(score)) return alert('نام درس و نمره را کامل کنید');
  if(!state.grades[sid]) state.grades[sid] = [];
  state.grades[sid].push({id:uid(), lesson, score});
  save();
  manageGrades(sid);
}
function editGrade(sid, idx, val){
  state.grades[sid][idx].score = toNum(val);
  save();
  manageGrades(sid);
}
function delGrade(sid, idx){
  if(!confirm('حذف نمره؟')) return;
  state.grades[sid].splice(idx,1);
  save();
  manageGrades(sid);
}

// ---- اطلاعیه‌ها
function addNews(){
  const t = byId('news_txt').value.trim();
  if(!t) return;
  state.news.push(t);
  save();
  adminSection('news');
}
function delNews(i){
  state.news.splice(i,1);
  save();
  adminSection('news');
}

// ---- انتخابات
function toggleElection(){
  state.electionActive = byId('el_sw').checked;
  save();
}
function addCandidate(){
  if(state.candidates.length>=10) return alert('حداکثر ۱۰ کاندید مجاز است');
  const name = byId('c_name').value.trim();
  const bio = byId('c_bio').value.trim();
  if(!name) return alert('نام کاندید الزامی است');
  state.candidates.push({id:uid(), name, bio});
  save();
  adminSection('election');
}
function delCandidate(i){
  state.candidates.splice(i,1);
  save();
  adminSection('election');
}

// ====== پنل دانش‌آموز
function viewStudent(id){
  const s = state.students.find(x=>x.id===id);
  const myGrades = state.grades[id] || [];
  const myAvg = avg(myGrades);
  const newsList = state.news.map(n=>`<li class="list-group-item">${n}</li>`).join('') || '<li class="list-group-item text-muted">اطلاعیه‌ای نیست.</li>';

  // انتخابات
  let electionBlock = `<div class="text-muted">انتخابات فعال نیست.</div>`;
  if(state.electionActive){
    const voted = state.votes[id] || [];
    electionBlock = `
      <div class="row g-2">
        ${state.candidates.map(c=>{
          const checked = voted.includes(c.id) ? 'checked' : '';
          const disabled = voted.length>=3 && !voted.includes(c.id) ? 'disabled' : '';
          return `<div class="col-md-6">
            <div class="form-check border rounded p-2">
              <input class="form-check-input" type="checkbox" id="cand_${c.id}" ${checked} ${disabled} onchange="toggleVote(${id},${c.id})">
              <label class="form-check-label" for="cand_${c.id}"><b>${c.name}</b><div class="small text-muted">${c.bio||''}</div></label>
            </div>
          </div>`;
        }).join('')}
      </div>
      <div class="small text-muted mt-2">حداکثر ۳ رأی مجاز است. (${(state.votes[id]||[]).length}/3 انتخاب شده)</div>`;
  }

  $app.innerHTML = `
  <div class="dashboard" dir="rtl">
    <aside class="sidebar">
      <h4>پنل دانش‌آموز</h4>
      <button class="sb-btn" onclick="studentTab('profile',${id})">پروفایل</button>
      <button class="sb-btn" onclick="studentTab('grades',${id})">کارنامه</button>
      <button class="sb-btn" onclick="studentTab('news',${id})">اطلاعیه‌ها</button>
      <button class="sb-btn" onclick="studentTab('election',${id})">انتخابات</button>
      <hr class="text-white opacity-50">
      <button class="sb-btn" onclick="logout()">خروج</button>
    </aside>
    <main class="main" id="student-main">
      <div class="card">
        <div class="d-flex align-items-center gap-3">
          <img class="profile-img" src="${s.photo||'https://dummyimage.com/120x120/e9ecef/495057&text=%F0%9F%91%A3'}">
          <div>
            <h5 class="m-0">${s.name||'-'}</h5>
            <div class="small text-muted">${s.grade||'-'} • کدملی: ${s.nationalId||'-'} • تولد: ${s.birthDate||'-'}</div>
            <div class="small"><span class="badge bg-success">معدل: ${myAvg}</span></div>
          </div>
        </div>
      </div>
      <div class="card">
        <h6>کارنامه</h6>
        <div class="table-responsive">
          <table class="table">
            <thead><tr><th>درس</th><th>نمره</th></tr></thead>
            <tbody>${myGrades.map(g=>`<tr><td>${g.lesson}</td><td>${g.score}</td></tr>`).join('') || '<tr><td colspan="2" class="text-muted">هنوز نمره‌ای ثبت نشده.</td></tr>'}</tbody>
            <tfoot><tr><td class="fw-bold">معدل</td><td class="fw-bold">${myAvg}</td></tr></tfoot>
          </table>
        </div>
      </div>
      <div class="card">
        <h6>اطلاعیه‌ها</h6>
        <ul class="list-group">${newsList}</ul>
      </div>
      <div class="card">
        <h6>انتخابات شورای دانش‌آموزی</h6>
        ${electionBlock}
      </div>
    </main>
  </div>`;
}

function studentTab(tab, id){
  // برای ساده‌سازی، کل صفحه دانش‌آموز یکجا رندر شده؛ همین کافی است.
  viewStudent(id);
}

function toggleVote(sid, cid){
  let arr = state.votes[sid] || [];
  if(arr.includes(cid)){
    arr = arr.filter(x=>x!==cid);
  }else{
    if(arr.length>=3) return alert('حداکثر ۳ رأی مجاز است');
    arr.push(cid);
  }
  state.votes[sid] = arr;
  save();
  viewStudent(sid);
}

// ====== مدیریت نمرات از صفحه مدیر (نمایش جزئیات)
function renderGradesTable(sid){
  manageGrades(sid);
}
