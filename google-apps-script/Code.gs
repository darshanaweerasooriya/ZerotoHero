/**
 * ICT registration receiver  (Google Apps Script – free, runs inside your Google account)
 *
 * What it does
 *   1. Receives the registration from the website.
 *   2. Checks it again (never trust the browser).
 *   3. Adds a row to the "Registrations" tab of THIS spreadsheet.
 *   4. Looks up the WhatsApp group link for that grade in the "Groups" tab
 *      and sends it back to the website.
 *
 * Setup is in docs/SETUP.md. Run setup() once, then Deploy -> New deployment -> Web app.
 */

const CONFIG = {
  registrationsTab: 'Registrations',
  groupsTab: 'Groups',
  timezone: 'Asia/Colombo',
  // Put your email here if you want a message for every new registration. Leave '' to skip.
  notifyEmail: '',
};

const HEADERS = [
  'Registered at', 'Programme', 'Grade', 'Student name', 'City', 'Student phone',
  'Parent phone', 'Email', 'School', 'Source', 'Notes',
];

const PROGRAMMES = {
  al: { label: 'A/L ICT', grades: [2029, 2028, 2027] },
  ol: { label: 'O/L ICT', grades: [6, 7, 8, 9, 10, 11] },
};

/* ---------------------------------------------------------------------------
 * Run this ONCE from the editor (select "setup" and press Run).
 * It creates the two tabs with the right headings.
 * ------------------------------------------------------------------------- */
function setup() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();

  let reg = ss.getSheetByName(CONFIG.registrationsTab);
  if (!reg) reg = ss.insertSheet(CONFIG.registrationsTab);
  if (reg.getLastRow() === 0) {
    reg.appendRow(HEADERS);
    reg.setFrozenRows(1);
    reg.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold').setBackground('#14213d').setFontColor('#ffffff');
  }
  // Plain-text format keeps the leading 0 in phone numbers and stops anything typed
  // as "=..." from running as a formula.
  reg.getRange(2, 1, reg.getMaxRows() - 1, HEADERS.length).setNumberFormat('@');

  let groups = ss.getSheetByName(CONFIG.groupsTab);
  if (!groups) groups = ss.insertSheet(CONFIG.groupsTab);
  if (groups.getLastRow() === 0) {
    groups.appendRow(['Key', 'WhatsApp group link (paste it in column B)']);
    groups.getRange(1, 1, 1, 2).setFontWeight('bold').setBackground('#14213d').setFontColor('#ffffff');
    groups.setColumnWidth(1, 120);
    groups.setColumnWidth(2, 460);
  }
  // Add any missing rows. Existing rows and links are never changed.
  const have = groups.getDataRange().getValues().map(function (r) { return String(r[0]).trim(); });
  Object.keys(PROGRAMMES).forEach(function (p) {
    PROGRAMMES[p].grades.forEach(function (g) {
      if (have.indexOf(p + '-' + g) === -1) groups.appendRow([p + '-' + g, '']);
    });
  });
}

/* ---------------------------------------------------------------------------
 * The website sends its POST request here.
 * ------------------------------------------------------------------------- */
function doPost(e) {
  const lock = LockService.getScriptLock();
  let locked = false;
  try {
    locked = lock.tryLock(20000);
    if (!locked) return reply({ ok: false, error: 'busy' });

    const data = JSON.parse((e && e.postData && e.postData.contents) || '{}');

    // "Already registered?" page: student + parent number -> their group link(s).
    if (data.action === 'lookup') return reply(lookup(data));

    // Hidden "website" field is only ever filled by bots: pretend it worked, store nothing.
    if (data.website) return reply({ ok: true, link: null });

    const checked = validate(data);
    if (checked.error) return reply({ ok: false, error: checked.error });
    const v = checked.value;

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName(CONFIG.registrationsTab);
    if (!sheet) return reply({ ok: false, error: 'setup-missing' });

    // Same phone + same programme again? Don't add a second row, show what is already on record.
    const existing = findDuplicate(sheet, v.programme, v.phone);
    if (existing !== null) {
      return reply({ ok: true, grade: existing, link: groupLinkFor(ss, v.programme, existing), duplicate: true });
    }
    const link = groupLinkFor(ss, v.programme, v.grade);

    const row = [
      Utilities.formatDate(new Date(), CONFIG.timezone, 'yyyy-MM-dd HH:mm:ss'),
      PROGRAMMES[v.programme].label, String(v.grade), v.name, v.city, v.phone,
      v.parentPhone, v.email, v.school, v.source, '',
    ];
    const target = sheet.getRange(sheet.getLastRow() + 1, 1, 1, row.length);
    target.setNumberFormat('@');
    target.setValues([row]);

    notify(v);
    return reply({ ok: true, link: link, duplicate: false });
  } catch (err) {
    console.error(err);
    return reply({ ok: false, error: 'server' });
  } finally {
    if (locked) lock.releaseLock();
  }
}

/** Opening the web app URL in a browser shows this – handy to check the deployment. */
function doGet() {
  return reply({ ok: true, service: 'ict-register' });
}

/* ------------------------------ helpers ---------------------------------- */

function reply(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function text(value, max) {
  return String(value == null ? '' : value).replace(/\s+/g, ' ').trim().slice(0, max);
}

function normalizePhone(raw) {
  let s = String(raw || '').replace(/[\s\-().]/g, '');
  if (s.indexOf('+94') === 0) s = '0' + s.slice(3);
  else if (s.indexOf('0094') === 0) s = '0' + s.slice(4);
  else if (/^94\d{9}$/.test(s)) s = '0' + s.slice(2);
  else if (/^[1-9]\d{8}$/.test(s)) s = '0' + s;
  return /^0[1-9]\d{8}$/.test(s) ? s : null;
}

function validate(d) {
  const programme = PROGRAMMES[d.programme] ? d.programme : null;
  if (!programme) return { error: 'programme' };

  const grade = Number(d.grade);
  if (PROGRAMMES[programme].grades.indexOf(grade) === -1) return { error: 'grade' };

  const name = text(d.name, 60);
  const city = text(d.city, 60);
  const school = text(d.school, 80);
  const email = text(d.email, 80);
  const phone = normalizePhone(d.phone);
  const parentPhone = normalizePhone(d.parentPhone);

  if (name.length < 3) return { error: 'name' };
  if (city.length < 2) return { error: 'city' };
  if (school.length < 3) return { error: 'school' };
  if (!phone) return { error: 'phone' };
  if (!parentPhone) return { error: 'parentPhone' };
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return { error: 'email' };

  return {
    value: {
      programme: programme, grade: grade, name: name, city: city, school: school,
      phone: phone, parentPhone: parentPhone, email: email,
      source: text(d.source, 40),
    },
  };
}

/** Programme of a stored row, including rows written by the old site. */
function programmeOf(label, grade) {
  if (label === PROGRAMMES.al.label) return 'al';
  if (label === PROGRAMMES.ol.label || label === 'Free O/L seminar') return 'ol';
  if (label === 'Regular classes') return Number(grade) >= 12 ? 'al' : 'ol';
  return null;
}

/** New group key first, then the old keys, so earlier students keep their link. */
function groupLinkFor(ss, programme, grade) {
  return findGroupLink(ss, programme + '-' + grade) ||
    findGroupLink(ss, 'classes-' + grade) ||
    (programme === 'ol' && grade === 11 ? findGroupLink(ss, 'seminar-11') : null);
}

/**
 * Not a real login – there are no passwords. A student proves they are registered by giving BOTH
 * their own phone number and a parent's number exactly as registered. We only return the
 * programme, grade and group link – never names or other details.
 */
function lookup(d) {
  const phone = normalizePhone(d.phone);
  const parentPhone = normalizePhone(d.parentPhone);
  if (!phone || !parentPhone) return { ok: false, error: 'phone' };

  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(CONFIG.registrationsTab);
  if (!sheet) return { ok: false, error: 'setup-missing' };

  const items = [];
  const last = sheet.getLastRow();
  if (last >= 2) {
    // columns B..G = programme, grade, name, city, student phone, parent phone
    const rows = sheet.getRange(2, 2, last - 1, 6).getValues();
    rows.forEach(function (r) {
      const key = programmeOf(String(r[0]), r[1]);
      if (key && String(r[4]) === phone && String(r[5]) === parentPhone) {
        const grade = Number(r[1]);
        const seen = items.some(function (i) { return i.programme === key && i.grade === grade; });
        if (!seen) items.push({ programme: key, grade: grade, link: groupLinkFor(ss, key, grade) });
      }
    });
  }
  return { ok: true, items: items };
}

/** Returns the year/grade already registered for this phone, or null. */
function findDuplicate(sheet, programme, phone) {
  const last = sheet.getLastRow();
  if (last < 2) return null;
  // columns B (programme) .. F (student phone)
  const rows = sheet.getRange(2, 2, last - 1, 5).getValues();
  for (let i = 0; i < rows.length; i++) {
    const label = String(rows[i][0]);
    // a past free-seminar sign-up is not a class registration
    if (label === 'Free O/L seminar' || String(rows[i][4]) !== phone) continue;
    if (programmeOf(label, rows[i][1]) === programme) return Number(rows[i][1]);
  }
  return null;
}

function findGroupLink(ss, key) {
  const sheet = ss.getSheetByName(CONFIG.groupsTab);
  if (!sheet || sheet.getLastRow() < 2) return null;
  const rows = sheet.getRange(2, 1, sheet.getLastRow() - 1, 2).getValues();
  for (let i = 0; i < rows.length; i++) {
    if (String(rows[i][0]).trim() === key) {
      const link = String(rows[i][1]).trim();
      return /^https:\/\/chat\.whatsapp\.com\//.test(link) ? link : null;
    }
  }
  return null;
}

function notify(v) {
  if (!CONFIG.notifyEmail) return;
  try {
    MailApp.sendEmail(
      CONFIG.notifyEmail,
      'New registration: ' + v.name + ' (' + PROGRAMMES[v.programme].label + ' ' + v.grade + ')',
      PROGRAMMES[v.programme].label + '\n' + (v.programme === 'al' ? 'Exam year ' : 'Grade ') + v.grade + '\n' + v.name + '\n' + v.school + ', ' + v.city +
        '\nStudent: ' + v.phone + '\nParent: ' + v.parentPhone + (v.email ? '\nEmail: ' + v.email : '') +
        (v.source ? '\nSource: ' + v.source : '')
    );
  } catch (err) {
    console.error('email failed', err);
  }
}
