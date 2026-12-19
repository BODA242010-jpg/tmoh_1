(() => {
  "use strict";
  const STORAGE_KEY = "tmoh_teacher_groups_demo_v1";
  const $ = (id) => document.getElementById(id);
  const load = () => {
    try {
      const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{"groups":[],"studentMemberships":[]}');
      return {
        groups: Array.isArray(data.groups) ? data.groups : [],
        studentMemberships: Array.isArray(data.studentMemberships) ? data.studentMemberships : []
      };
    } catch (_) { return { groups: [], studentMemberships: [] }; }
  };
  let state = load();
  const save = () => localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  const makeCode = () => {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let code = "";
    do {
      code = Array.from({length:6}, () => chars[Math.floor(Math.random()*chars.length)]).join("");
    } while (state.groups.some(g => g.code === code));
    return code;
  };
  const safe = (value) => String(value).replace(/[&<>"']/g, c => ({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
  }[c]));
  const dateLabel = (iso) => {
    try { return new Date(iso).toLocaleDateString("ar-EG"); } catch (_) { return ""; }
  };

  function renderTeacher() {
    $("groupCount").textContent = `${state.groups.length} مجموعة`;
    $("teacherEmpty").classList.toggle("hidden", state.groups.length > 0);
    $("groupsList").innerHTML = state.groups.map(group => {
      const members = group.members || [];
      return `<article class="group-card">
        <div class="group-top">
          <div><div class="group-title">${safe(group.name)}</div>
          <div class="group-sub">المدرس: ${safe(group.teacher)} · تاريخ الإنشاء: ${dateLabel(group.createdAt)}</div></div>
          <span class="group-code">${safe(group.code)}</span>
        </div>
        <div class="group-actions">
          <button class="small-btn" data-copy="${safe(group.code)}">نسخ الكود</button>
          <button class="small-btn" data-rotate="${safe(group.id)}">تجديد الكود</button>
          <button class="small-btn danger" data-delete="${safe(group.id)}">حذف المجموعة</button>
        </div>
        <div class="member-list">الطلاب المنضمون (${members.length}): ${members.length ? members.map(m => safe(m.name)).join("، ") : "لا يوجد طلاب حتى الآن"}</div>
      </article>`;
    }).join("");
  }

  function renderStudent() {
    const memberships = state.studentMemberships;
    $("studentEmpty").classList.toggle("hidden", memberships.length > 0);
    $("studentGroups").innerHTML = memberships.map(item => {
      const group = state.groups.find(g => g.id === item.groupId);
      if (!group) return "";
      return `<article class="group-card"><div class="group-title">${safe(group.name)}</div>
        <div class="group-sub">المدرس: ${safe(group.teacher)} · انضممت باسم: ${safe(item.studentName)}</div>
      </article>`;
    }).join("");
  }
  function render() { renderTeacher(); renderStudent(); }

  document.querySelectorAll(".mode-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".mode-btn").forEach(b => b.classList.toggle("active", b === btn));
      $("teacherPanel").classList.toggle("hidden", btn.dataset.mode !== "teacher");
      $("studentPanel").classList.toggle("hidden", btn.dataset.mode !== "student");
    });
  });

  $("createGroupForm").addEventListener("submit", event => {
    event.preventDefault();
    const teacher = $("teacherName").value.trim();
    const name = $("groupName").value.trim();
    if (!teacher || !name) return;
    state.groups.unshift({
      id: (crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`),
      teacher, name, code: makeCode(), createdAt: new Date().toISOString(), members: []
    });
    save(); render();
    $("groupName").value = "";
  });

  $("joinGroupForm").addEventListener("submit", event => {
    event.preventDefault();
    const studentName = $("studentName").value.trim();
    const code = $("joinCode").value.trim().toUpperCase();
    const message = $("joinMessage");
    const group = state.groups.find(g => g.code === code);
    if (!studentName || !code) return;
    if (!group) {
      message.textContent = "الكود غير موجود على هذا الجهاز. تأكد من الكود.";
      message.classList.add("error"); return;
    }
    const already = (group.members || []).some(m => m.name.toLowerCase() === studentName.toLowerCase());
    if (!already) group.members.push({ name: studentName, joinedAt: new Date().toISOString() });
    const exists = state.studentMemberships.some(m => m.groupId === group.id && m.studentName.toLowerCase() === studentName.toLowerCase());
    if (!exists) state.studentMemberships.push({ groupId: group.id, studentName });
    save(); render();
    message.classList.remove("error");
    message.textContent = `تم تسجيل انضمامك تجريبيًا إلى مجموعة ${group.name}.`;
    $("joinCode").value = "";
  });

  $("groupsList").addEventListener("click", async event => {
    const button = event.target.closest("button");
    if (!button) return;
    if (button.dataset.copy) {
      try {
        await navigator.clipboard.writeText(button.dataset.copy);
        button.textContent = "تم النسخ ✓";
      } catch (_) { button.textContent = button.dataset.copy; }
    }
    if (button.dataset.rotate) {
      const group = state.groups.find(g => g.id === button.dataset.rotate);
      if (group && confirm("تجديد الكود؟ الكود القديم سيتوقف عن العمل.")) {
        group.code = makeCode(); save(); render();
      }
    }
    if (button.dataset.delete) {
      const group = state.groups.find(g => g.id === button.dataset.delete);
      if (group && confirm(`حذف مجموعة "${group.name}" من بيانات هذا المتصفح؟`)) {
        state.groups = state.groups.filter(g => g.id !== group.id);
        state.studentMemberships = state.studentMemberships.filter(m => m.groupId !== group.id);
        save(); render();
      }
    }
  });

  $("year").textContent = new Date().getFullYear();
  render();
})();