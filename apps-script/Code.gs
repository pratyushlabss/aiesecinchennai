/**
 * Recruitment registrations: website backend.
 * Attach to one Google Sheet (Extensions > Apps Script), then run setup once.
 */

const VERSION = 3;
const TAB = 'Registrations';
const SENDER_NAME = 'Recruitment team';   // shown on the emails
const ID_PREFIX = 'CHN271-';
const FEE = 350;
const TIME_ZONE = 'Asia/Kolkata';
const MAX_FAILED_LOOKUPS = 5;        // per email or number
const LOOKUP_WINDOW_SECONDS = 900;   // 15 minutes
// New registrations stop here (same time as the website). Payment details can still be sent after it.
const CLOSES_AT = new Date('2027-01-31T23:59:00+05:30');

const HEADERS = [
  'Registration ID', 'Status', 'Approved', 'Selected', 'Full name', 'Email', 'WhatsApp (+91)',
  'College or institution', 'Date of birth', 'Team', 'Shared by',
  'Area of expertise', 'UPI transaction ID', 'Amount paid (₹)',
  'Txn ID also used by', 'Registered at', 'Payment sent at',
  'Status changed at', 'Team notes', 'Agreed to be contacted', 'Private link key',
  'ID emailed at'
];

// Column numbers, starting at 1.
const COL = {
  ID: 1, STATUS: 2, APPROVED: 3, SELECTED: 4, NAME: 5, EMAIL: 6, PHONE: 7,
  COLLEGE: 8, DOB: 9, TEAM: 10, SHARED_BY: 11, EXPERTISE: 12, TXN: 13, AMOUNT: 14,
  TXN_ALSO: 15, REGISTERED_AT: 16, PAYMENT_AT: 17, STATUS_AT: 18, NOTES: 19,
  CONSENT: 20, TOKEN: 21, ID_EMAILED_AT: 22
};

const STATUS = {
  NOT_PAID: 'Not paid', CHECKING: 'Checking', VERIFIED: 'Verified', REJECTED: 'Rejected'
};

const APPROVED = ['Yes', 'No'];
const SELECTED = ['Selected', 'Not selected'];

const TEAMS = [
  'Outgoing Global Exchanges', 'Incoming Global Exchanges',
  'Business Development', 'Marketing', 'Not sure yet'
];

// Names the website may use for each field. Capitals, spaces, - and _ are ignored.
const FIELDS = {
  name: ['fullName', 'name'],
  email: ['email', 'emailAddress'],
  phone: ['whatsapp', 'whatsappNumber', 'phone', 'phoneNumber', 'mobile'],
  college: ['college', 'institution', 'collegeOrInstitution', 'collegeName'],
  dob: ['dob', 'dateOfBirth', 'birthDate'],
  team: ['team', 'preferredTeam'],
  sharedBy: ['sharedBy', 'referredBy', 'referral', 'referrer'],
  expertise: ['expertise', 'areaOfExpertise', 'skills'],
  consent: ['consent', 'agree', 'agreed', 'agreedToBeContacted', 'contactConsent'],
  id: ['id', 'registrationId', 'regId'],
  token: ['token', 'key', 'linkKey', 'privateLinkKey'],
  txn: ['transactionId', 'txnId', 'upiTransactionId', 'upiTxnId', 'utr', 'txn'],
  amount: ['amount', 'amountPaid']
};


/* ---------- Web requests ---------- */

function doGet() {
  return json_({ ok: true, data: {
    message: 'Registration service is running.',
    version: VERSION,
    sheetReady: isReady_()
  } });
}

function doPost(e) {
  try {
    const body = readBody_(e);
    const actions = {
      register: register_, resume: resume_, status: status_, payment: payment_
    };
    const action = String(body.action || '');
    if (!Object.prototype.hasOwnProperty.call(actions, action)) fail_('Unknown request.');
    return json_({ ok: true, data: actions[action](body) });
  } catch (err) {
    if (err && err.userMessage) return json_({ ok: false, error: err.userMessage });
    console.error(err && err.stack ? err.stack : err);
    return json_({ ok: false, error: 'Something went wrong. Please try again in a minute.' });
  }
}

function register_(body) {
  if (new Date() > CLOSES_AT) fail_('Registrations are closed.');
  const name = text_(body, 'name', 100);
  if ((name.match(/\p{L}/gu) || []).length < 2) fail_('Enter your full name.');
  const email = email_(body);
  const phone = phone_(body);
  const college = text_(body, 'college', 150);
  if (!college) fail_('Enter your college or institution.');
  const dob = dateOfBirth_(body);
  const team = TEAMS.find(function (t) { return key_(t) === key_(field_(body, 'team')); });
  if (!team) fail_('Choose a team from the list.');
  const sharedBy = text_(body, 'sharedBy', 100) || 'None';
  const expertise = text_(body, 'expertise', 300);
  if (['true', 'yes', 'on', '1'].indexOf(String(field_(body, 'consent')).toLowerCase()) < 0) {
    fail_('Please agree to be contacted before registering.');
  }

  const saved = withLock_(function () {
    const sheet = sheet_();
    const rows = rows_(sheet);
    const taken = rows.some(function (r) {
      return emailOf_(r) === email || phoneOf_(r) === phone;
    });
    if (taken) {
      fail_('This email or WhatsApp number is already registered. Use "Continue your payment" instead.');
    }

    // The last number is also remembered, so deleting a row never frees its ID.
    const properties = PropertiesService.getScriptProperties();
    const highest = rows.reduce(function (max, r) {
      const id = String(r[COL.ID - 1]);
      const n = id.indexOf(ID_PREFIX) === 0 ? Number(id.slice(ID_PREFIX.length)) : 0;
      return n > max ? n : max;
    }, Number(properties.getProperty('lastNumber')) || 0);

    const row = new Array(HEADERS.length).fill('');
    const set = function (col, value) { row[col - 1] = value; };
    set(COL.ID, ID_PREFIX + String(highest + 1).padStart(4, '0'));
    set(COL.STATUS, STATUS.NOT_PAID);
    set(COL.NAME, name);
    set(COL.EMAIL, email);
    set(COL.PHONE, phone);
    set(COL.COLLEGE, college);
    set(COL.DOB, dob);
    set(COL.TEAM, team);
    set(COL.SHARED_BY, sharedBy);
    set(COL.EXPERTISE, expertise);
    set(COL.REGISTERED_AT, new Date());
    set(COL.CONSENT, 'Yes');
    set(COL.TOKEN, Utilities.getUuid().replace(/-/g, ''));

    const rowNumber = sheet.getLastRow() + 1;
    if (rowNumber > sheet.getMaxRows()) sheet.insertRowsAfter(sheet.getMaxRows(), 200);
    const range = sheet.getRange(rowNumber, 1, 1, HEADERS.length);
    range.setNumberFormats([formats_()]);
    range.setValues([row.map(safeCell_)]);
    properties.setProperty('lastNumber', String(highest + 1));
    return row;
  });

  // The registration is already saved, so an email problem must not undo it.
  try {
    emailId_(saved);
  } catch (err) {
    console.error('ID email not sent for ' + saved[COL.ID - 1] + ': ' + err);
  }
  return publicView_(saved);
}

/** Emails one person their registration ID and records when it was sent. */
function emailId_(row) {
  const id = String(row[COL.ID - 1]);
  // Letters only, so nobody can use the name field to send links to strangers.
  const firstName = String(row[COL.NAME - 1]).split(' ')[0]
    .replace(/[^\p{L}\p{M}]/gu, '').slice(0, 30);
  MailApp.sendEmail({
    to: emailOf_(row),
    name: SENDER_NAME,
    subject: 'Your registration ID: ' + id,
    body: [
      'Hello ' + (firstName || 'there') + ',',
      '',
      'Thank you for registering. Your registration ID is:',
      '',
      id,
      '',
      'Please keep it safe and mention it whenever you contact us.',
      '',
      'If you have not paid yet, choose "Continue your payment" on our website and enter the ' +
        'email and WhatsApp number you registered with.',
      '',
      'If you did not register, please reply to this email and let us know.',
      '',
      SENDER_NAME
    ].join('\n')
  });
  withLock_(function () {
    const sheet = sheet_();
    const index = rows_(sheet).findIndex(function (r) { return String(r[COL.ID - 1]) === id; });
    if (index >= 0) sheet.getRange(index + 2, COL.ID_EMAILED_AT).setValue(new Date());
  });
}

function resume_(body) {
  const email = email_(body);
  const phone = phone_(body);

  // Slows down anyone guessing the other half of someone's details.
  const cache = CacheService.getScriptCache();
  const keys = ['resume:' + email, 'resume:' + phone].map(hash_);
  const failures = keys.map(function (k) { return Number(cache.get(k)) || 0; });
  if (Math.max.apply(null, failures) >= MAX_FAILED_LOOKUPS) {
    fail_('Too many attempts. Please try again in 15 minutes.');
  }

  const row = rows_(sheet_()).find(function (r) {
    return emailOf_(r) === email && phoneOf_(r) === phone;
  });
  if (!row) {
    keys.forEach(function (k, i) {
      cache.put(k, String(failures[i] + 1), LOOKUP_WINDOW_SECONDS);
    });
    fail_('No registration matches that email and WhatsApp number.');
  }
  return publicView_(row);
}

function status_(body) {
  const rows = rows_(sheet_());
  return publicView_(rows[findByKey_(rows, body)]);
}

function payment_(body) {
  const txn = String(field_(body, 'txn')).replace(/\s/g, '');
  if (!/^\d{12}$/.test(txn)) fail_('The UPI transaction ID must be exactly 12 digits.');
  const amount = Number(String(field_(body, 'amount')).replace(/[₹,\s]/g, ''));
  if (amount !== FEE) fail_('The amount must be ₹' + FEE + '.');

  return withLock_(function () {
    const sheet = sheet_();
    const rows = rows_(sheet);
    const index = findByKey_(rows, body);
    const row = rows[index];
    const current = row[COL.STATUS - 1];

    if (current === STATUS.VERIFIED) return publicView_(row);
    if (current === STATUS.CHECKING) {
      if (String(row[COL.TXN - 1]) === txn) return publicView_(row);
      fail_('Your payment is already being checked. Please contact the team to change the transaction ID.');
    }

    const now = new Date();
    const rowNumber = index + 2;
    const save = function (col, value) {
      row[col - 1] = value;
      sheet.getRange(rowNumber, col).setValue(value);
    };
    sheet.getRange(rowNumber, COL.TXN).setNumberFormat('@');
    save(COL.TXN, txn);
    save(COL.AMOUNT, amount);
    save(COL.PAYMENT_AT, now);
    save(COL.STATUS, STATUS.CHECKING);
    save(COL.STATUS_AT, now);
    flagSharedTxnIds_(sheet, rows);
    return publicView_(row);
  });
}

/** Lists, on every row, the other registrations using the same transaction ID. */
function flagSharedTxnIds_(sheet, rows) {
  const users = {};
  rows.forEach(function (r) {
    const txn = String(r[COL.TXN - 1]);
    if (txn) (users[txn] = users[txn] || []).push(String(r[COL.ID - 1]));
  });
  rows.forEach(function (r, i) {
    const others = (users[String(r[COL.TXN - 1])] || [])
      .filter(function (id) { return id !== String(r[COL.ID - 1]); })
      .join(', ');
    if (others !== String(r[COL.TXN_ALSO - 1])) {
      sheet.getRange(i + 2, COL.TXN_ALSO).setValue(others);
    }
  });
}


/* ---------- Sheet events and menu ---------- */

function onOpen() {
  SpreadsheetApp.getUi().createMenu('Recruitments')
    .addItem('Show payments to check', 'showPaymentsToCheck')
    .addItem('Show everyone', 'showEveryone')
    .addSeparator()
    .addItem('Send missing ID emails', 'sendMissingIds')
    .addSeparator()
    .addItem('Repair sheet layout', 'setup')
    .addToUi();
}

/** Stamps "Status changed at" when the team changes Status. */
function onEdit(e) {
  const range = e && e.range;
  if (!range || range.getSheet().getName() !== TAB) return;
  if (range.getColumn() > COL.STATUS || range.getLastColumn() < COL.STATUS) return;
  const first = Math.max(range.getRow(), 2);
  const last = Math.min(range.getLastRow(), range.getSheet().getLastRow());
  if (last < first) return;
  range.getSheet().getRange(first, COL.STATUS_AT, last - first + 1, 1).setValue(new Date());
}

/** Emails everyone who has no "ID emailed at" time, up to today's Gmail limit. */
function sendMissingIds() {
  const waiting = rows_(sheet_()).filter(function (r) {
    return r[COL.ID - 1] && r[COL.EMAIL - 1] && !r[COL.ID_EMAILED_AT - 1];
  });
  let sent = 0;
  waiting.slice(0, MailApp.getRemainingDailyQuota()).forEach(function (r) {
    try {
      emailId_(r);
      sent++;
    } catch (err) {
      console.error('ID email not sent for ' + r[COL.ID - 1] + ': ' + err);
    }
  });
  SpreadsheetApp.getActiveSpreadsheet()
    .toast(sent + ' sent, ' + (waiting.length - sent) + ' still waiting.', 'ID emails');
}

function showPaymentsToCheck() {
  const sheet = sheet_();
  const filter = sheet.getFilter() ||
    sheet.getRange(1, 1, sheet.getMaxRows(), HEADERS.length).createFilter();
  filter.setColumnFilterCriteria(COL.STATUS,
    SpreadsheetApp.newFilterCriteria().whenTextEqualTo(STATUS.CHECKING).build());
}

function showEveryone() {
  const filter = sheet_().getFilter();
  if (filter) filter.remove();
}


/* ---------- One-time setup (safe to run again) ---------- */

function setup() {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  book.setSpreadsheetTimeZone(TIME_ZONE);

  let sheet = book.getSheetByName(TAB);
  if (!sheet) {
    const first = book.getSheets()[0];
    sheet = first.getLastRow() === 0 ? first.setName(TAB) : book.insertSheet(TAB);
  }
  if (sheet.getMaxColumns() < HEADERS.length) {
    sheet.insertColumnsAfter(sheet.getMaxColumns(), HEADERS.length - sheet.getMaxColumns());
  }

  // Version 1 had no Approved, Selected or ID emailed at columns: add them, keeping the data.
  const added = ['Approved', 'Selected', 'ID emailed at'];
  const oldHeaders = HEADERS.filter(function (h) { return added.indexOf(h) < 0; });
  const current = sheet.getRange(1, 1, 1, oldHeaders.length).getValues()[0];
  if (current.join('|') === oldHeaders.join('|')) sheet.insertColumnsAfter(COL.STATUS, 2);

  const header = sheet.getRange(1, 1, 1, HEADERS.length);
  const existing = header.getValues()[0];
  const different = existing.some(function (h, i) { return h !== '' && h !== HEADERS[i]; });
  if (different) {
    throw new Error('Row 1 of "' + TAB + '" has different headers. Nothing was changed. ' +
      'Rename that tab, then run setup again.');
  }

  const dataRows = sheet.getMaxRows() - 1;
  header.setValues([HEADERS]).setFontWeight('bold').setFontColor('#ffffff')
    .setBackground('#1f4e79').setWrap(true).setVerticalAlignment('middle');
  [COL.STATUS, COL.APPROVED, COL.SELECTED, COL.NOTES].forEach(function (c) {
    sheet.getRange(1, c).setBackground('#b45f06');   // orange: filled in by the team
  });
  sheet.setFrozenRows(1);

  formats_().forEach(function (format, i) {
    sheet.getRange(2, i + 1, dataRows, 1).setNumberFormat(format);
  });
  const widths = [130, 100, 100, 120, 180, 220, 120, 200, 110, 200, 140, 200, 150, 100, 170, 150, 150, 150, 240, 120, 260, 150];
  widths.forEach(function (w, i) { sheet.setColumnWidth(i + 1, w); });

  const grey = '#e8eaed', yellow = '#fff2cc', green = '#d9ead3', red = '#f4cccc';
  const dropdowns = [
    [COL.STATUS, [STATUS.NOT_PAID, STATUS.CHECKING, STATUS.VERIFIED, STATUS.REJECTED],
      [grey, yellow, green, red]],
    [COL.APPROVED, APPROVED, [green, red]],
    [COL.SELECTED, SELECTED, [green, red]]
  ];
  const rules = [];
  dropdowns.forEach(function (d) {
    const range = sheet.getRange(2, d[0], dataRows, 1);
    range.setDataValidation(SpreadsheetApp.newDataValidation()
      .requireValueInList(d[1], true).setAllowInvalid(false).build());
    d[1].forEach(function (value, i) {
      rules.push(SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo(value)
        .setBackground(d[2][i]).setRanges([range]).build());
    });
  });
  sheet.setConditionalFormatRules(rules);
  sheet.getRange(2, COL.TXN_ALSO, dataRows, 1).setFontColor('#cc0000').setFontWeight('bold');

  // Warn before anyone edits the columns that the website fills in.
  const label = 'Filled in by the website';
  sheet.getProtections(SpreadsheetApp.ProtectionType.RANGE).forEach(function (p) {
    if (p.getDescription() === label) p.remove();
  });
  [[COL.ID, COL.ID], [COL.NAME, COL.STATUS_AT], [COL.CONSENT, COL.ID_EMAILED_AT]].forEach(function (c) {
    sheet.getRange(1, c[0], sheet.getMaxRows(), c[1] - c[0] + 1)
      .protect().setDescription(label).setWarningOnly(true);
  });

  sheet.hideColumns(COL.TOKEN);
  book.toast('The Registrations tab is ready.', 'Setup finished');
}


/* ---------- Helpers ---------- */

function readBody_(e) {
  if (!e) fail_('Empty request.');
  let raw = e.parameter || {};
  if (e.postData && e.postData.contents) {
    try { raw = JSON.parse(e.postData.contents); } catch (ignored) { /* form data */ }
  }
  if (!raw || typeof raw !== 'object') fail_('Invalid request.');
  // Accept fields beside "action" or nested one level down in "data" or "payload".
  const nested = [raw.data, raw.payload].find(function (v) { return v && typeof v === 'object'; });
  const body = {};
  [raw, nested || {}].forEach(function (source) {
    Object.keys(source).forEach(function (k) { body[key_(k)] = source[k]; });
  });
  return body;
}

function key_(value) {
  return String(value).toLowerCase().replace(/[^a-z0-9]/g, '');
}

function field_(body, name) {
  const found = FIELDS[name].map(key_).find(function (k) {
    return body[k] !== undefined && body[k] !== null;
  });
  return found ? body[found] : '';
}

function text_(body, name, maxLength) {
  const value = String(field_(body, name)).replace(/\s+/g, ' ').trim();
  if (value.length > maxLength) fail_('One of your answers is too long.');
  return value;
}

function email_(body) {
  const email = text_(body, 'email', 254).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) fail_('Enter a valid email address.');
  return email;
}

function phone_(body) {
  let digits = String(field_(body, 'phone')).replace(/\D/g, '');
  if (digits.length === 12 && digits.indexOf('91') === 0) digits = digits.slice(2);
  if (digits.length === 11 && digits.charAt(0) === '0') digits = digits.slice(1);
  if (!/^[6-9]\d{9}$/.test(digits)) fail_('Enter a valid 10-digit WhatsApp number.');
  return digits;
}

function dateOfBirth_(body) {
  const value = text_(body, 'dob', 30);
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  const date = m && new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  const real = date && date.toISOString().slice(0, 10) === value;
  if (!real || +m[1] < 1900 || date > new Date()) fail_('Enter a valid date of birth.');
  return value;
}

function sheet_() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(TAB);
  if (!sheet) throw new Error('The "' + TAB + '" tab is missing. Run setup first.');
  return sheet;
}

function isReady_() {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = book && book.getSheetByName(TAB);
  if (!sheet || sheet.getMaxColumns() < HEADERS.length) return false;
  return sheet.getRange(1, 1, 1, HEADERS.length).getValues()[0].join('|') === HEADERS.join('|');
}

function rows_(sheet) {
  const count = sheet.getLastRow() - 1;
  return count > 0 ? sheet.getRange(2, 1, count, HEADERS.length).getValues() : [];
}

function findByKey_(rows, body) {
  const id = String(field_(body, 'id')).trim();
  const token = String(field_(body, 'token')).trim();
  const index = id && token ? rows.findIndex(function (r) {
    return String(r[COL.ID - 1]) === id && String(r[COL.TOKEN - 1]) === token;
  }) : -1;
  if (index < 0) fail_('This link is not valid. Use "Continue your payment" to find your registration.');
  return index;
}

function emailOf_(row) { return String(row[COL.EMAIL - 1]).trim().toLowerCase(); }
function phoneOf_(row) { return String(row[COL.PHONE - 1]).trim(); }

/** The only details that ever leave the sheet. */
function publicView_(row) {
  return {
    id: String(row[COL.ID - 1]),
    token: String(row[COL.TOKEN - 1]),
    firstName: String(row[COL.NAME - 1]).split(' ')[0],
    status: key_(row[COL.STATUS - 1]) === 'notpaid' || !row[COL.STATUS - 1]
      ? 'not_paid' : key_(row[COL.STATUS - 1])
  };
}

function formats_() {
  const formats = new Array(HEADERS.length).fill('@');
  [COL.STATUS, COL.APPROVED, COL.SELECTED].forEach(function (c) { formats[c - 1] = 'General'; });
  formats[COL.AMOUNT - 1] = '0';
  [COL.REGISTERED_AT, COL.PAYMENT_AT, COL.STATUS_AT, COL.ID_EMAILED_AT].forEach(function (c) {
    formats[c - 1] = 'dd mmm yyyy, hh:mm';
  });
  return formats;
}

/** Stops typed text such as =IMPORTXML(...) from running as a formula. */
function safeCell_(value) {
  return typeof value === 'string' && /^[=+\-@']/.test(value) ? "'" + value : value;
}

function hash_(value) {
  return Utilities.base64Encode(
    Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, value));
}

function withLock_(work) {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) fail_('The site is busy. Please try again in a moment.');
  try {
    const result = work();
    SpreadsheetApp.flush();
    return result;
  } finally {
    lock.releaseLock();
  }
}

function fail_(message) {
  const err = new Error(message);
  err.userMessage = message;
  throw err;
}

function json_(value) {
  return ContentService.createTextOutput(JSON.stringify(value))
    .setMimeType(ContentService.MimeType.JSON);
}
