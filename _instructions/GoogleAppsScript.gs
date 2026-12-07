/** X.Global enquiry receiver. Deploy as a Web App, execute as the owner.
 * The requested spreadsheet is preconfigured. Run setup once, then deploy.
 * Optional Script properties: SPREADSHEET_ID, MANAGER_EMAIL.
 * Optional: TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID (never in public site files).
 */
const SHEET_NAME = 'Заявки X.Global';
const DEFAULT_SPREADSHEET_ID = '1nw7v9YTeyMEgM8HmEDv8LjjZRDGe0hn9L0cjO1X7q9E';
const CONSENT_VERSION = '2026-11-25';
const HEADERS = ['ID','Получено','ФИО','Контакт','Канал','Цели','Другие цели','Предметы','Другие предметы','Форматы','Другой формат','Преподаватели','Программа','Язык сайта','Страница','Согласие','Версия согласия','Email-уведомление','Telegram-уведомление'];

function jsonResponse_(value) {
  return ContentService.createTextOutput(JSON.stringify(value)).setMimeType(ContentService.MimeType.JSON);
}
function settings_() {
  const p=PropertiesService.getScriptProperties().getProperties();
  p.SPREADSHEET_ID = p.SPREADSHEET_ID || DEFAULT_SPREADSHEET_ID;
  return p;
}
function getSheet_(settings) {
  const book=SpreadsheetApp.openById(settings.SPREADSHEET_ID);
  let sheet=book.getSheetByName(SHEET_NAME);
  if(!sheet) sheet=book.insertSheet(SHEET_NAME);
  if(sheet.getLastRow()===0) {sheet.appendRow(HEADERS);sheet.setFrozenRows(1);sheet.getRange(1,1,1,HEADERS.length).setFontWeight('bold');}
  else if(sheet.getRange(1,1,1,HEADERS.length).getValues()[0].some((value,index)=>value!==HEADERS[index])) throw new Error('Unexpected sheet headers');
  return sheet;
}
function text_(v,max) {if(typeof v!=='string')return '';return v.trim().slice(0,max);}
function list_(v) {return Array.isArray(v)?v.slice(0,20).map(x=>text_(x,200)).filter(Boolean):[];}
// Sheets must not interpret user text as formulas.
function cell_(v) {const s=String(v ?? '');return /^[\s]*[=+@\-]/.test(s)?"'"+s:s;}
function validate_(raw) {
  const p={requestId:text_(raw.requestId,100),fullName:text_(raw.fullName,160),contact:text_(raw.contact,200),channel:text_(raw.channel,50),goals:list_(raw.goals),subjects:list_(raw.subjects),formats:list_(raw.formats),teachers:list_(raw.teachers),consent:raw.consent===true,consentVersion:text_(raw.consentVersion,40),program:text_(raw.program,50),language:raw.language==='en'?'en':'ru',sourcePage:text_(raw.sourcePage,300),goalsOther:text_(raw.goalsOther,500),subjectsOther:text_(raw.subjectsOther,500),formatsOther:text_(raw.formatsOther,500)};
  if(!/^[a-zA-Z0-9-]{10,100}$/.test(p.requestId) || !p.fullName || !p.contact || !['WhatsApp','Telegram','Instagram','ВКонтакте','MAX','phone'].includes(p.channel) || !p.goals.length || !p.subjects.length || !p.consent || p.consentVersion!==CONSENT_VERSION)throw new Error('Invalid enquiry');
  for(const name of ['goals','subjects','formats'])if(p[name].includes('Другое')&&!p[name+'Other'])throw new Error('Other requires a description');
  return p;
}
function doPost(e) {
  const lock=LockService.getScriptLock();
  let locked=false;
  try {
    const body=e&&e.postData&&e.postData.contents;
    if(!body || body.length>16000) return jsonResponse_({ok:false,error:'invalid_request'});
    const raw=JSON.parse(body);
    if(raw.website) return jsonResponse_({ok:false,error:'invalid_request'});
    const p=validate_(raw),settings=settings_();
    locked=lock.tryLock(12000);
    if(!locked)return jsonResponse_({ok:false,error:'busy'});
    const sheet=getSheet_(settings);
    // A retry after a lost response must not add another row or resend delivered notifications.
    if(sheet.getLastRow()>1) {
      const prior=sheet.getRange(2,1,sheet.getLastRow()-1,1).createTextFinder(p.requestId).matchEntireCell(true).findNext();
      if(prior)return jsonResponse_({ok:true,requestId:p.requestId,duplicate:true});
    }
    const rateKey=Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,p.contact.toLowerCase()));
    const cache=CacheService.getScriptCache();
    if(Number(cache.get(rateKey)||0)>=5)return jsonResponse_({ok:false,error:'rate_limit'});
    const tgEnabled=!!(settings.TELEGRAM_BOT_TOKEN&&settings.TELEGRAM_CHAT_ID);
    const row=[p.requestId,new Date(),p.fullName,p.contact,p.channel,p.goals.join('; '),p.goalsOther,p.subjects.join('; '),p.subjectsOther,p.formats.join('; '),p.formatsOther,p.teachers.join('; '),p.program,p.language,p.sourcePage,'Да',p.consentVersion,settings.MANAGER_EMAIL?'Pending':'Disabled',tgEnabled?'Pending':'Disabled'];
    sheet.appendRow(row.map((v,i)=>i===1?v:cell_(v)));
    SpreadsheetApp.flush();
    cache.put(rateKey,String(Number(cache.get(rateKey)||0)+1),3600);
    const rowNumber=sheet.getLastRow();
    // Data is durable before notifications are attempted.
    notifyRow_(sheet,rowNumber,settings);
    return jsonResponse_({ok:true,requestId:p.requestId});
  } catch(error) {
    // Never log submitted personal data or echo it to the browser.
    console.error('X.Global receiver error: '+error.name);
    return jsonResponse_({ok:false,error:'request_failed'});
  } finally {if(locked)lock.releaseLock();}
}
function message_(row) {
  return ['Новая заявка X.Global','ID: '+row[0],'ФИО: '+row[2],'Контакт: '+row[3],'Связь: '+row[4],'Цели: '+row[5],row[6]?'Другие цели: '+row[6]:'','Предметы: '+row[7],row[8]?'Другие предметы: '+row[8]:'','Форматы: '+row[9],row[10]?'Другой формат: '+row[10]:'','Преподаватели: '+(row[11]||'помочь выбрать'),'Программа: '+(row[12]||'не выбрана')].filter(Boolean).join('\n');
}
function notifyRow_(sheet,rowNumber,settings) {
  const row=sheet.getRange(rowNumber,1,1,HEADERS.length).getValues()[0];
  const message=message_(row);
  if(settings.MANAGER_EMAIL&&row[17]!=='Sent') {
    try {MailApp.sendEmail({to:settings.MANAGER_EMAIL,subject:'Новая заявка X.Global · '+row[0],body:message+'\n\nТаблица: https://docs.google.com/spreadsheets/d/'+settings.SPREADSHEET_ID});sheet.getRange(rowNumber,18).setValue('Sent');}
    catch {sheet.getRange(rowNumber,18).setValue('Error — retry scheduled');}
  }
  if(settings.TELEGRAM_BOT_TOKEN&&settings.TELEGRAM_CHAT_ID&&row[18]!=='Sent') {
    try {
      const r=UrlFetchApp.fetch('https://api.telegram.org/bot'+settings.TELEGRAM_BOT_TOKEN+'/sendMessage',{method:'post',contentType:'application/json',payload:JSON.stringify({chat_id:settings.TELEGRAM_CHAT_ID,text:message.slice(0,3800)}),muteHttpExceptions:true});
      if(r.getResponseCode()!==200 || JSON.parse(r.getContentText()).ok!==true)throw new Error('Telegram delivery failed');
      sheet.getRange(rowNumber,19).setValue('Sent');
    }catch {sheet.getRange(rowNumber,19).setValue('Error — retry scheduled');}
  }
}
function retryNotifications() {
  const lock=LockService.getScriptLock();if(!lock.tryLock(1000))return;
  try {
    const settings=settings_(),sheet=getSheet_(settings);if(sheet.getLastRow()<2)return;
    const rows=sheet.getRange(2,1,sheet.getLastRow()-1,HEADERS.length).getValues();
    let count=0;
    rows.forEach((row,index)=>{if(count>=20)return;if((settings.MANAGER_EMAIL&&row[17]!=='Sent')||(settings.TELEGRAM_BOT_TOKEN&&settings.TELEGRAM_CHAT_ID&&row[18]!=='Sent')){notifyRow_(sheet,index+2,settings);count++;}});
  }finally{lock.releaseLock();}
}
// Run manually once to authorize the script and install notification retries.
function setup() {
  const settings=settings_();getSheet_(settings);
  if((settings.MANAGER_EMAIL || (settings.TELEGRAM_BOT_TOKEN&&settings.TELEGRAM_CHAT_ID))&&!ScriptApp.getProjectTriggers().some(t=>t.getHandlerFunction()==='retryNotifications'))ScriptApp.newTrigger('retryNotifications').timeBased().everyMinutes(10).create();
}
function doGet() {return jsonResponse_({service:'X.Global enquiries',ok:true});}
