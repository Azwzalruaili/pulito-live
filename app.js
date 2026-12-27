const defaults = {
  serverName: "بوليتو ليف",
  inviteUrl: "https://discord.gg/mr9",
  welcomeMessage: "مرحباً بك في مجتمع بوليتو ليف — نأمل أن تستمتع بوقتك معنا.",
  members: 1284,
  online: 342
};

const stored = JSON.parse(localStorage.getItem("pulitoSettings") || "{}");
let settings = { ...defaults, ...stored };

const viewTitles = {
  overview: "نظرة عامة",
  members: "الأعضاء",
  management: "الإدارة والرتب",
  activity: "النشاط",
  events: "الفعاليات",
  rules: "القوانين",
  settings: "الإعدادات"
};

let sampleMembers = JSON.parse(localStorage.getItem("pulitoMembers") || "null") || [
  ["س", "سعود", "سعوديات", "#7557c9", "نشط الآن"],
  ["ن", "نورة", "مبدعة", "#5e8ddf", "نشط الآن"],
  ["ف", "فهد", "عضو نشط", "#c06ba2", "منذ ٣ دقائق"],
  ["ل", "لمى", "عضوة جديدة", "#57a78b", "منذ ١٠ دقائق"],
  ["ر", "ريان", "عضو نشط", "#d18a54", "منذ ٢٥ دقيقة"]
];
let editingMemberIndex = -1;
const defaultRules = [
  { number: "1", text: "احترام الجميع وعدم السب أو إهانة أي شخص مهما كانت الظروف، ولو بطريقة غير مباشرة." },
  { number: "2", text: "عدم وضع الروابط أو نشر روابط تحتوي على دعوات لسيرفرات أخرى." },
  { number: "3", text: "عدم التدخل في شؤون الآخرين أو تحويل الحوارات إلى خصومات شخصية." },
  { number: "4", text: "عدم الخوض في الأمور الدينية أو السياسية أو التطرق إليها بأي شكل من الأشكال." },
  { number: "5", text: "تعدد الحسابات غير مسموح به. امتلاك أكثر من حساب ديسكورد في السيرفر يؤدي إلى حظر نهائي." },
  { number: "7", text: "يمنع السخرية والاستهزاء من الآخرين. قد يُمنع المخالف من الكتابة في جميع المحادثات، وقد يصل الأمر عند التكرار إلى التحذير." },
  { number: "تنبيه", text: "يمنع الاستفسار في المحادثة العامة. للاستفسارات والأسئلة، توجه إلى الدعم الفني؛ مخالفة ذلك قد تؤدي إلى كتم الصوت (ميوت)." }
];
let rules = JSON.parse(localStorage.getItem("pulitoRules") || "null") || defaultRules;
let staff = JSON.parse(localStorage.getItem("pulitoStaff") || "[]");
let editingStaffIndex = -1;
const staffRoles = ["أونر (Owner)", "إدارة عليا", "إدارة", "مشرف", "دعم فني"];

const content = document.getElementById("content");
const pageTitle = document.getElementById("pageTitle");

function statCard(title, value, change, icon) {
  return `<article class="stat-card">
    <div class="stat-head"><span>${title}</span><span class="stat-icon">${icon}</span></div>
    <div><span class="stat-value">${value}</span><span class="stat-change">${change}</span></div>
  </article>`;
}

function overviewView() {
  const chartValues = [44, 62, 51, 76, 58, 88, 72, 94, 68, 82, 55, 78];
  const bars = chartValues.map((v, i) => `<div class="bar-wrap"><div class="bar ${i === 7 ? "active" : ""}" style="height:${v}%"></div><span>${i === 0 ? "٠١" : i === 3 ? "٠٤" : i === 7 ? "٠٨" : i === 11 ? "١٢" : ""}</span></div>`).join("");
  content.innerHTML = `
    <div class="stats-grid">
      ${statCard("إجمالي الأعضاء", settings.members.toLocaleString("ar-SA"), "↑ ٢١٪", "♙")}
      ${statCard("الأعضاء المتصلون", settings.online.toLocaleString("ar-SA"), "↑ ٨٪", "●")}
      ${statCard("الرسائل اليوم", "٤٬٥٨٢", "↑ ١٢٪", "≡")}
      ${statCard("القضايا المفتوحة", "١٢", "↓ ٤٪", "!")}
    </div>
    <div class="dashboard-grid">
      <section class="panel">
        <div class="panel-head"><h2>نشاط المجتمع</h2><button class="text-button" data-action="activity">عرض الكل</button></div>
        <div class="chart">${bars}</div>
      </section>
      <section class="panel">
        <div class="panel-head"><h2>أعضاء المجتمع ورتبهم</h2><button class="text-button" data-action="members">إدارة الأعضاء</button></div>
        <div class="members-list">${sampleMembers.slice(0, 5).map(m => `
          <div class="member-row">
            <div class="member-avatar" style="background:${escapeHTML(m[3])}">${escapeHTML(m[0])}</div>
            <div class="member-info"><strong>${escapeHTML(m[1])}</strong><small>${escapeHTML(m[2])}</small></div>
          </div>`).join("")}</div>
      </section>
    </div>
    <section class="panel staff-preview">
      <div class="panel-head"><h2>أونر وإدارة السيرفر</h2><button class="text-button" data-action="management">إدارة الأسماء والرتب</button></div>
      ${staff.length ? `<div class="staff-grid">${staff.map(staffCard).join("")}</div>` : `<div class="staff-grid">
        ${["أونر (Owner)", "إدارة عليا"].map(role => `<button class="staff-card staff-placeholder" data-quick-staff="${escapeHTML(role)}"><span class="staff-avatar">+</span><span class="staff-info"><strong>إضافة ${escapeHTML(role)}</strong><span>اضغط لإضافة الاسم والرتبة</span></span></button>`).join("")}
      </div><div class="empty-hint">الأسماء التي تضيفها ستظهر هنا تلقائيًا.</div>`}
    </section>
    <section class="panel rules-preview">
      <div class="panel-head"><h2>قوانين المجتمع</h2><button class="text-button" data-action="rules">عرض القوانين</button></div>
      <div class="rule-list">${rules.slice(0, 3).map(rule => `<div class="rule-item"><span class="rule-number">${escapeHTML(rule.number)}</span><div>${escapeHTML(rule.text)}</div></div>`).join("")}</div>
    </section>
  `;
}

function membersView() {
  content.innerHTML = `
    <section class="panel table-panel">
      <div class="panel-head"><h2>الأعضاء وأسماؤهم ورتبهم</h2><button class="primary-button" id="addMember">إضافة عضو</button></div>
      <form id="memberEditor" class="member-editor" hidden>
        <div class="field"><label for="memberName">اسم العضو</label><input class="form-input" id="memberName" maxlength="40" required></div>
        <div class="field"><label for="memberRole">الرتبة</label><input class="form-input" id="memberRole" maxlength="40" required></div>
        <div class="form-actions"><button class="primary-button" type="submit">حفظ العضو</button><button class="secondary-button" type="button" id="cancelMember">إلغاء</button></div>
      </form>
      <div class="toolbar"><input class="search-input" id="memberSearch" placeholder="ابحث عن عضو..."><select class="form-select" style="max-width:180px" id="roleFilter"><option value="">كل الرتب</option>${[...new Set(sampleMembers.map(member => member[2]))].map(role => `<option>${escapeHTML(role)}</option>`).join("")}</select></div>
      <div class="table-wrap"><table>
        <thead><tr><th>العضو</th><th>الرتبة</th><th>آخر ظهور</th><th>الحالة</th><th>إجراءات</th></tr></thead>
        <tbody id="memberRows">${sampleMembers.map((m, i) => memberRow(m, i)).join("")}</tbody>
      </table></div>
    </section>
  `;
  document.getElementById("memberSearch").addEventListener("input", filterMembers);
  document.getElementById("roleFilter").addEventListener("change", filterMembers);
  const editor = document.getElementById("memberEditor");
  document.getElementById("addMember").addEventListener("click", () => {
    editingMemberIndex = -1;
    editor.reset();
    editor.hidden = false;
    document.getElementById("memberName").focus();
  });
  document.getElementById("cancelMember").addEventListener("click", () => { editor.hidden = true; });
  editor.addEventListener("submit", event => {
    event.preventDefault();
    const name = document.getElementById("memberName").value.trim();
    const role = document.getElementById("memberRole").value.trim();
    const wasAdding = editingMemberIndex < 0;
    if (wasAdding) {
      const colors = ["#7557c9", "#5e8ddf", "#c06ba2", "#57a78b", "#d18a54"];
      sampleMembers.push([name.charAt(0), name, role, colors[sampleMembers.length % colors.length], "أضيف الآن"]);
    } else {
      sampleMembers[editingMemberIndex][0] = name.charAt(0);
      sampleMembers[editingMemberIndex][1] = name;
      sampleMembers[editingMemberIndex][2] = role;
    }
    localStorage.setItem("pulitoMembers", JSON.stringify(sampleMembers));
    render("members");
    toast(wasAdding ? "تمت إضافة العضو" : "تم تحديث بيانات العضو");
  });
}

function staffCard(person) {
  return `<article class="staff-card">
    <div class="staff-avatar">${escapeHTML(person.name.charAt(0))}</div>
    <div class="staff-info"><strong>${escapeHTML(person.name)}</strong><span>${escapeHTML(person.role)}</span></div>
  </article>`;
}

function managementView() {
  content.innerHTML = `<section class="panel">
    <div class="panel-head"><div><h2>أونر وإدارة السيرفر</h2><p class="panel-subtitle">أضف أسماء الإدارة واختر رتبة كل شخص؛ ستظهر هذه القائمة في الواجهة الرئيسية.</p></div><button class="primary-button" id="addStaff">إضافة إداري</button></div>
    <form id="staffEditor" class="staff-editor" hidden>
      <div class="field"><label for="staffName">الاسم</label><input class="form-input" id="staffName" maxlength="40" placeholder="اكتب الاسم الظاهر" required></div>
      <div class="field"><label for="staffRole">الرتبة</label><select class="form-select" id="staffRole">${staffRoles.map(role => `<option>${escapeHTML(role)}</option>`).join("")}</select></div>
      <div class="form-actions"><button class="primary-button" type="submit">حفظ</button><button class="secondary-button" type="button" id="cancelStaff">إلغاء</button></div>
    </form>
    ${staff.length ? `<div class="staff-grid management-grid">${staff.map((person, index) => `<article class="staff-card staff-card-manage">
      <div class="staff-avatar">${escapeHTML(person.name.charAt(0))}</div>
      <div class="staff-info"><strong>${escapeHTML(person.name)}</strong><span>${escapeHTML(person.role)}</span></div>
      <div class="row-actions"><button class="mini-button" title="تعديل" data-staff-action="edit" data-index="${index}">✎</button><button class="mini-button" title="حذف" data-staff-action="delete" data-index="${index}">×</button></div>
    </article>`).join("")}</div>` : `<div class="empty-state">ما أضفت أسماء للإدارة إلى الآن. اضغط «إضافة إداري» وأضف الأونر أو الإدارة العليا.</div>`}
  </section>`;

  const editor = document.getElementById("staffEditor");
  document.getElementById("addStaff").addEventListener("click", () => {
    editingStaffIndex = -1;
    editor.reset();
    editor.hidden = false;
    document.getElementById("staffName").focus();
  });
  document.getElementById("cancelStaff").addEventListener("click", () => { editor.hidden = true; });
  editor.addEventListener("submit", event => {
    event.preventDefault();
    const person = {
      name: document.getElementById("staffName").value.trim(),
      role: document.getElementById("staffRole").value
    };
    const isNew = editingStaffIndex < 0;
    if (isNew) staff.push(person);
    else staff[editingStaffIndex] = person;
    localStorage.setItem("pulitoStaff", JSON.stringify(staff));
    render("management");
    toast(isNew ? "تمت إضافة الإداري" : "تم تحديث بيانات الإداري");
  });
}

function memberRow(m, i) {
  return `<tr data-index="${i}" data-name="${escapeHTML(m[1])}" data-role="${escapeHTML(m[2])}"><td><div class="member-row"><div class="member-avatar" style="background:${escapeHTML(m[3])}">${escapeHTML(m[0])}</div><div class="member-info"><strong>${escapeHTML(m[1])}</strong></div></div></td><td><span class="role-tag">${escapeHTML(m[2])}</span></td><td>${escapeHTML(m[4])}</td><td><span class="member-status" style="display:inline-block"></span></td><td><div class="row-actions"><button class="mini-button" title="تعديل" data-member-action="edit">✎</button><button class="mini-button" title="حذف من القائمة" data-member-action="delete">×</button></div></td></tr>`;
}

function filterMembers() {
  const q = document.getElementById("memberSearch").value.trim();
  const role = document.getElementById("roleFilter").value;
  document.querySelectorAll("#memberRows tr").forEach(row => {
    const matchesName = row.dataset.name.includes(q);
    const matchesRole = !role || row.dataset.role === role;
    row.style.display = matchesName && matchesRole ? "" : "none";
  });
}

function activityView() {
  content.innerHTML = `<section class="panel"><div class="panel-head"><h2>آخر النشاطات</h2></div><div class="rule-list">
    ${[
      ["↗", "انضمام ٢٤ عضواً جديداً", "خلال الساعات الأربع الماضية"],
      ["≡", "تم نشر رسالة في قناة التصاميم", "قبل ١٥ دقيقة"],
      ["◇", "تم إنشاء فعالية جديدة", "قبل ساعة واحدة"],
      ["⚙", "تم تعديل إعداد الترحيب", "قبل ٣ ساعات"]
    ].map((r, i) => `<div class="rule-item"><span class="rule-number">${r[0]}</span><div><strong>${r[1]}</strong><br><small style="color:var(--muted)">${r[2]}</small></div></div>`).join("")}
  </div></section>`;
}

function eventsView() {
  content.innerHTML = `<section class="panel"><div class="panel-head"><h2>الفعاليات القادمة</h2><button class="primary-button" id="newEvent">إضافة فعالية</button></div><div class="event-grid">
    ${[
      ["٢٠ ديسمبر", "مسابقة المجتمع", "مسابقة إبداعية تجمع أعضاء المجتمع بجوائز مميزة."],
      ["٢٤ ديسمبر", "جلسة صوتية", "لقاء أسبوعي لعرض الأخبار ومناقشة الأفكار."],
      ["٢٨ ديسمبر", "جلسة برمجية", "ورشة صغيرة لتعلم مهارات وعمل المشاريع."]
    ].map(e => `<article class="event-card"><span class="date">${e[0]}</span><h3>${e[1]}</h3><p>${e[2]}</p></article>`).join("")}
  </div></section>`;
  document.getElementById("newEvent").addEventListener("click", () => toast("تم تجهيز فعالية جديدة"));
}

function rulesView() {
  content.innerHTML = `<section class="panel"><div class="panel-head"><h2>قوانين المجتمع</h2><button class="primary-button" id="editRules">تعديل القوانين</button></div><div id="rulesContent" class="rule-list">${rules.map(rule => `<div class="rule-item"><span class="rule-number">${escapeHTML(rule.number)}</span><div><strong>${escapeHTML(rule.text)}</strong></div></div>`).join("")}</div></section>`;
  document.getElementById("editRules").addEventListener("click", () => {
    const rulesContent = document.getElementById("rulesContent");
    rulesContent.innerHTML = `<form id="rulesForm"><div class="field"><label for="rulesText">عدّل نص كل قانون في سطر مستقل (احتفظ بترقيمه مثل [1] أو [7])</label><textarea class="form-textarea rules-editor" id="rulesText">${escapeHTML(rules.map(rule => `[${rule.number}] ${rule.text}`).join("\n"))}</textarea></div><div class="form-actions"><button class="primary-button" type="submit">حفظ القوانين</button><button class="secondary-button" id="cancelRules" type="button">إلغاء</button></div></form>`;
    document.getElementById("rulesForm").addEventListener("submit", event => {
      event.preventDefault();
      rules = document.getElementById("rulesText").value.split("\n").map(line => line.trim()).filter(Boolean).map((line, index) => {
        const match = line.match(/^\[([^\]]+)\]\s*(.*)$/);
        return { number: match ? match[1] : String(index + 1), text: match ? match[2] : line };
      });
      localStorage.setItem("pulitoRules", JSON.stringify(rules));
      rulesView();
      toast("تم حفظ القوانين");
    });
    document.getElementById("cancelRules").addEventListener("click", rulesView);
  });
}

function settingsView() {
  content.innerHTML = `<section class="panel"><div class="panel-head"><h2>إعدادات السيرفر</h2></div>
    <form id="settingsForm" class="form-grid">
      <div class="field"><label for="serverName">اسم السيرفر</label><input class="form-input" id="serverName" value="${escapeHTML(settings.serverName)}" required></div>
      <div class="field"><label for="inviteUrl">رابط دعوة ديسكورد</label><input class="form-input" id="inviteUrl" value="${escapeHTML(settings.inviteUrl)}" dir="ltr"></div>
      <div class="field"><label for="members">عدد الأعضاء</label><input class="form-input" id="members" type="number" min="0" value="${settings.members}"></div>
      <div class="field"><label for="online">الأعضاء المتصلون</label><input class="form-input" id="online" type="number" min="0" value="${settings.online}"></div>
      <div class="field full"><label for="welcomeMessage">رسالة الترحيب</label><textarea class="form-textarea" id="welcomeMessage">${escapeHTML(settings.welcomeMessage)}</textarea></div>
      <div class="form-actions field full"><button class="primary-button" type="submit">حفظ التغييرات</button><button class="secondary-button" type="button" id="resetSettings">استعادة الافتراضي</button></div>
    </form>
  </section>`;
  document.getElementById("settingsForm").addEventListener("submit", event => {
    event.preventDefault();
    settings = {
      serverName: document.getElementById("serverName").value.trim(),
      inviteUrl: document.getElementById("inviteUrl").value.trim(),
      welcomeMessage: document.getElementById("welcomeMessage").value.trim(),
      members: Number(document.getElementById("members").value),
      online: Number(document.getElementById("online").value)
    };
    localStorage.setItem("pulitoSettings", JSON.stringify(settings));
    toast("تم حفظ التغييرات بنجاح");
  });
  document.getElementById("resetSettings").addEventListener("click", () => {
    localStorage.removeItem("pulitoSettings");
    settings = { ...defaults };
    settingsView();
    toast("تمت استعادة الإعدادات الافتراضية");
  });
}

function render(view) {
  document.querySelectorAll(".nav-item").forEach(item => item.classList.toggle("active", item.dataset.view === view));
  pageTitle.textContent = viewTitles[view];
  document.querySelector(".brand strong").textContent = settings.serverName;
  const renderers = { overview: overviewView, members: membersView, management: managementView, activity: activityView, events: eventsView, rules: rulesView, settings: settingsView };
  renderers[view]();
  const inviteLink = document.getElementById("discordInviteLink");
  inviteLink.href = isValidInvite(settings.inviteUrl) ? settings.inviteUrl : defaults.inviteUrl;
  document.getElementById("sidebar").classList.remove("open");
}

function toast(message) {
  const el = document.getElementById("toast");
  el.textContent = message;
  el.classList.add("show");
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => el.classList.remove("show"), 2400);
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);
}

function isValidInvite(value) {
  return /^https:\/\/(discord\.gg|discord\.com\/invite)\/[A-Za-z0-9-]+\/?$/.test(value);
}

document.querySelectorAll(".nav-item").forEach(item => item.addEventListener("click", () => render(item.dataset.view)));
document.getElementById("menuButton").addEventListener("click", () => document.getElementById("sidebar").classList.toggle("open"));
content.addEventListener("click", event => {
  const action = event.target.closest("[data-action]");
  if (action) render(action.dataset.action);
  const quickStaff = event.target.closest("[data-quick-staff]");
  if (quickStaff) {
    render("management");
    editingStaffIndex = -1;
    document.getElementById("staffEditor").hidden = false;
    document.getElementById("staffRole").value = quickStaff.dataset.quickStaff;
    document.getElementById("staffName").focus();
  }
  const memberAction = event.target.closest("[data-member-action]");
  if (memberAction) {
    const memberIndex = Number(memberAction.closest("tr").dataset.index);
    if (memberAction.dataset.memberAction === "edit") {
      editingMemberIndex = memberIndex;
      document.getElementById("memberName").value = sampleMembers[memberIndex][1];
      document.getElementById("memberRole").value = sampleMembers[memberIndex][2];
      document.getElementById("memberEditor").hidden = false;
      document.getElementById("memberName").focus();
    } else {
      sampleMembers.splice(memberIndex, 1);
      localStorage.setItem("pulitoMembers", JSON.stringify(sampleMembers));
      render("members");
      toast("تم حذف العضو من القائمة");
    }
  }
  const staffAction = event.target.closest("[data-staff-action]");
  if (!staffAction) return;
  const staffIndex = Number(staffAction.dataset.index);
  if (staffAction.dataset.staffAction === "edit") {
    editingStaffIndex = staffIndex;
    document.getElementById("staffName").value = staff[staffIndex].name;
    document.getElementById("staffRole").value = staff[staffIndex].role;
    document.getElementById("staffEditor").hidden = false;
    document.getElementById("staffName").focus();
  } else {
    staff.splice(staffIndex, 1);
    localStorage.setItem("pulitoStaff", JSON.stringify(staff));
    render("management");
    toast("تم حذف الإداري");
  }
});

render("overview");
