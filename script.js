const form = document.getElementById('contactForm');
const qrcodeEl = document.getElementById('qrcode');
const downloadVcf = document.getElementById('downloadVcf');
const clearBtn = document.getElementById('clearBtn');
let qr = null;

function escapeVCard(s){
  if(!s) return '';
  return s.replace(/\\/g,'\\\\')
          .replace(/\n/g,'\\n')
          .replace(/;/g,'\\;')
          .replace(/,/g,'\\,');
}

function buildVCard(data){
  const lines = [];
  lines.push('BEGIN:VCARD');
  lines.push('VERSION:3.0');

  if(data.fn) lines.push('FN:' + escapeVCard(data.fn));

  const names = (data.fn||'').trim().split(/\s+/);
  if(names.length>0){
    const family = names.pop() || '';
    const given = names.join(' ') || '';
    lines.push('N:' + escapeVCard(family) + ';' + escapeVCard(given) + ';;;');
  }

  if(data.org) lines.push('ORG:' + escapeVCard(data.org));
  if(data.title) lines.push('TITLE:' + escapeVCard(data.title));
  if(data.tel) lines.push('TEL;TYPE=CELL:' + escapeVCard(data.tel));
  if(data.email) lines.push('EMAIL;TYPE=INTERNET:' + escapeVCard(data.email));
  if(data.adr) lines.push('ADR;TYPE=HOME:;;' + escapeVCard(data.adr) + ';;;;');
  if(data.url) lines.push('URL:' + escapeVCard(data.url));
  if(data.note) lines.push('NOTE:' + escapeVCard(data.note));

  lines.push('END:VCARD');
  return lines.join('\r\n');
}

function generateQRCode(text){
  qrcodeEl.innerHTML = '';
  qr = new QRCode(qrcodeEl, {
    text: text,
    width: 256,
    height: 256,
    correctLevel: QRCode.CorrectLevel.M
  });
}

function makeVcfDownload(text){
  const blob = new Blob([text], {type:'text/vcard;charset=utf-8'});
  const url = URL.createObjectURL(blob);
  downloadVcf.href = url;
  downloadVcf.style.display = 'inline-block';
}

form.addEventListener('submit', e =>{
  e.preventDefault();
  const data = {
    fn: document.getElementById('fn').value.trim(),
    org: document.getElementById('org').value.trim(),
    title: document.getElementById('title').value.trim(),
    tel: document.getElementById('tel').value.trim(),
    email: document.getElementById('email').value.trim(),
    adr: document.getElementById('adr').value.trim(),
    url: document.getElementById('url').value.trim(),
    note: document.getElementById('note').value.trim(),
  };

  if(!data.fn){
    alert('Por favor ingresa al menos el nombre completo.');
    return;
  }

  const vcard = buildVCard(data);

  generateQRCode(vcard);
  makeVcfDownload(vcard);
});

clearBtn.addEventListener('click', ()=>{
  form.reset();
  qrcodeEl.innerHTML = '';
  downloadVcf.style.display = 'none';
});