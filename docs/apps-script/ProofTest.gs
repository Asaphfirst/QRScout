// Milestone 1B, step 0: proof only. Not the real script.
//
// What it does: when it receives a message with the right passcode, it adds
// one row (the time and a short note) to a tab called ProofTest. It never
// reads or deletes anything and never touches the Raw tab.
//
// The passcode is NOT in this file. It is kept in the script's private
// settings (Project Settings, Script properties, name: PASSCODE).

function doPost(e) {
  var expected = PropertiesService.getScriptProperties().getProperty('PASSCODE');
  if (!expected) {
    return reply_({ status: 'error', reason: 'no passcode set in script properties' });
  }

  var body;
  try {
    body = JSON.parse(e.postData.contents);
  } catch (err) {
    return reply_({ status: 'error', reason: 'message is not valid JSON' });
  }

  if (!body || body.passcode !== expected) {
    return reply_({ status: 'error', reason: 'wrong passcode' });
  }

  // Only one write at a time, so two phones cannot overwrite each other.
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName('ProofTest') || ss.insertSheet('ProofTest');
    sheet.appendRow([new Date(), String(body.note || '').slice(0, 100)]);
    return reply_({ status: 'ok' });
  } finally {
    lock.releaseLock();
  }
}

// Opening the web address in a browser shows this, so you can see it is running.
function doGet() {
  return reply_({ status: 'ok', note: 'proof script is running' });
}

function reply_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON,
  );
}
