import {CONFIG} from './config.js';

/**
 * Bakım-onarım cihaz teslim tutanağı (A4 PDF).
 * Tarayıcı Canvas API'si ile Türkçe metinler çizilir; PDF yerelde üretilir.
 * Üçüncü taraf servis, CDN, PDF kütüphanesi veya veri kaydı kullanılmaz.
 * İsimler/imza bilgileri GitHub'a ya da tarayıcı depolamasına gönderilmez.
 */
export const HANDOVER_STATUSES = Object.freeze(['Tamir Edildi', 'Teslim Edildi']);
export const isHandoverEligible = ticket => Boolean(ticket && HANDOVER_STATUSES.includes(ticket.status));
export function handoverReference(ticket, date='') {
  const number = String(ticket?.id || 'KAYITSIZ').replace(/[^a-zA-Z0-9-]/g,'').slice(0,36);
  const safeDate = /^\d{4}-\d{2}-\d{2}$/.test(date) ? date.replaceAll('-','') : 'TARIHSIZ';
  return `${number}-TT-${safeDate}`;
}
export function validateHandover(ticket, form) {
  if(!isHandoverEligible(ticket)) throw new Error('Tutanak yalnızca “Tamir Edildi” veya “Teslim Edildi” durumundaki cihazlar için hazırlanabilir.');
  if(!/^\d{4}-\d{2}-\d{2}$/.test(form.handoverDate||'') || !Number.isFinite(Date.parse(form.handoverDate)) || new Date(form.handoverDate).toISOString().slice(0,10)!==form.handoverDate) throw new Error('Geçerli teslim tarihi girin.');
  if(!/^(Başarılı|Kısmi|Test yapılamadı)$/.test(form.testResult||'')) throw new Error('Test sonucunu seçin.');
  if(!String(form.operations||'').trim()) throw new Error('Gerçekleştirilen bakım veya onarım işlemlerini yazın.');
  const max = {operations:3500, parts:900, accessories:900, remarks:1800, deliveredBy:100, receivedBy:100, receiverUnit:120};
  for(const [key,limit] of Object.entries(max)) if(String(form[key]||'').length>limit) throw new Error('Tutanak alanı çok uzun: '+key);
  return true;
}
const PAGE_W=794, PAGE_H=1123, SCALE=2.5, EDGE=62, BODY_BOTTOM=1045;
const C={blue:'#174b94',navy:'#16324d',gold:'#f0a21a',ink:'#25394c',muted:'#5f7182',line:'#dce4eb',pale:'#f5f8fb'};
const FONT='"Segoe UI", Arial, "Noto Sans", sans-serif';
const clean=t=>String(t??'').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,'').normalize('NFC');
const humanDate=s=>/^\d{4}-\d{2}-\d{2}$/.test(s||'')?`${s.slice(8,10)}.${s.slice(5,7)}.${s.slice(0,4)}`:shortDate(s);
const shortDate=s=>{const d=new Date(s||'');return Number.isFinite(d.getTime())?new Intl.DateTimeFormat('tr-TR',{day:'2-digit',month:'2-digit',year:'numeric'}).format(d):'—';};
function pdfDate(){const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;}

function wrap(ctx,text,maxWidth){
  const lines=[];
  const paras=clean(text).replace(/\r/g,'').split('\n');
  for(const para of paras){
    if(!para.trim()){lines.push('');continue;}
    let line='';
    for(const word of para.split(/\s+/).filter(Boolean)){
      const candidate=line?`${line} ${word}`:word;
      if(ctx.measureText(candidate).width<=maxWidth){line=candidate;continue;}
      if(line){lines.push(line);line='';}
      if(ctx.measureText(word).width<=maxWidth){line=word;continue;}
      let part='';
      for(const char of word){
        if(part && ctx.measureText(part+char).width>maxWidth){lines.push(part);part=char;}else part+=char;
      }
      line=part;
    }
    if(line)lines.push(line);
  }
  return lines;
}
function font(ctx,size=13,bold=false){ctx.font=`${bold?'700':'400'} ${size}px ${FONT}`;}
class CanvasReport {
  constructor(ticket, form, emblem, sample=false){this.ticket=ticket;this.form=form;this.emblem=emblem;this.sample=sample;this.pages=[];this.newPage();}
  newPage(){
    const canvas=document.createElement('canvas');canvas.width=Math.round(PAGE_W*SCALE);canvas.height=Math.round(PAGE_H*SCALE);
    const ctx=canvas.getContext('2d',{alpha:false});if(!ctx)throw new Error('PDF çizim alanı başlatılamadı.');
    ctx.scale(SCALE,SCALE);ctx.fillStyle='#fff';ctx.fillRect(0,0,PAGE_W,PAGE_H);
    this.canvas=canvas;this.ctx=ctx;this.pages.push(canvas);this.y=179;
    ctx.fillStyle=C.blue;ctx.fillRect(0,0,PAGE_W,11);ctx.fillStyle=C.gold;ctx.fillRect(0,11,PAGE_W,4);
    if(this.emblem){const ratio=this.emblem.naturalWidth/this.emblem.naturalHeight; const w=77*Math.min(ratio,1),h=w/ratio;ctx.drawImage(this.emblem,EDGE+(77-w)/2,27+(90-h)/2,w,h);}
    ctx.fillStyle=C.muted;font(ctx,12,true);ctx.textAlign='center';ctx.fillText('TAPU VE KADASTRO GENEL MÜDÜRLÜĞÜ',455,45);
    ctx.fillStyle=C.navy;font(ctx,15,true);ctx.fillText(`${CONFIG.regionCode} (${CONFIG.regionCity}) BÖLGE MÜDÜRLÜĞÜ`,455,70);
    ctx.fillStyle=C.muted;font(ctx,11,false);ctx.fillText('BİLİŞİM DESTEK VE BAKIM-ONARIM',455,92);
    if(this.sample){ctx.fillStyle='#b52d3b';font(ctx,10,true);ctx.fillText('ÖRNEK VERİ – GERÇEK TESLİM İÇİN KULLANMAYIN',PAGE_W/2,114);}
    ctx.fillStyle=C.blue;ctx.fillRect(EDGE,124,PAGE_W-EDGE*2,1.3);
    font(ctx,19,true);ctx.fillStyle=C.navy;ctx.fillText('BAKIM-ONARIM VE CİHAZ TESLİM TUTANAĞI',PAGE_W/2,152);
    font(ctx,11);ctx.fillStyle=C.muted;
    ctx.fillText(`Belge No: ${handoverReference(this.ticket,this.form.handoverDate)}`,PAGE_W/2,176);
    ctx.textAlign='left';
  }
  room(height){if(this.y+height>BODY_BOTTOM){this.newPage();this.y=179;}}
  heading(text){this.room(37);const c=this.ctx;c.fillStyle='#eaf1fa';c.fillRect(EDGE,this.y,PAGE_W-2*EDGE,25);c.fillStyle=C.blue;font(c,12,true);c.fillText(clean(text),EDGE+11,this.y+17);this.y+=30;}
  grid(items){const gutter=12, col=(PAGE_W-EDGE*2-gutter)/2;
    for(let i=0;i<items.length;i+=2){
      const c=this.ctx;
      const row=items.slice(i,i+2);
      const rendered=row.map(([lab,val])=>{font(c,12,false);return {lab,lines:wrap(c,clean(val||'—'),col-20)};});
      const maxLines=Math.max(...rendered.map(v=>v.lines.length));const h=Math.max(40,23+maxLines*16);
      this.room(h+6);
      const rowCtx=this.ctx;
      row.forEach((_,j)=>{
        const x=EDGE+j*(col+gutter),d=rendered[j];
        rowCtx.fillStyle=C.pale;rowCtx.fillRect(x,this.y,col,h);
        rowCtx.strokeStyle=C.line;rowCtx.lineWidth=.7;rowCtx.strokeRect(x+.5,this.y+.5,col-1,h-1);
        rowCtx.fillStyle=C.muted;font(rowCtx,10,true);rowCtx.fillText(clean(d.lab).toUpperCase(),x+10,this.y+13);
        rowCtx.fillStyle=C.ink;font(rowCtx,12,false);
        d.lines.forEach((line,k)=>rowCtx.fillText(line,x+10,this.y+30+k*16));
      });
      this.y+=h+6;
    }
  }
  paragraph(text,opts={}){
    const fontSize=opts.fontSize||12.5,lineHeight=opts.lineHeight||17;
    font(this.ctx,fontSize,false);const lines=wrap(this.ctx,clean(text||'—'),PAGE_W-EDGE*2-24);
    const group=opts.shaded!==false;
    let index=0;
    while(index<lines.length){
      if(this.y+lineHeight+18>BODY_BOTTOM)this.newPage();
      const c=this.ctx;
      const free=BODY_BOTTOM-this.y-15;const take=Math.max(1,Math.floor(free/lineHeight));
      const excerpt=lines.slice(index,index+take);
      const h=excerpt.length*lineHeight+12;
      if(group){c.fillStyle=C.pale;c.fillRect(EDGE,this.y,PAGE_W-EDGE*2,h);c.strokeStyle=C.line;c.lineWidth=.65;c.strokeRect(EDGE+.5,this.y+.5,PAGE_W-EDGE*2-1,h-1);}
      c.fillStyle=C.ink;font(c,fontSize);
      excerpt.forEach((line,k)=>c.fillText(line,EDGE+12,this.y+16+k*lineHeight));
      this.y+=h+7;index+=excerpt.length;
    }
  }
  signatures(){
    this.room(113);const c=this.ctx;
    const gap=15, w=(PAGE_W-EDGE*2-gap)/2;
    for(const [i,title,person] of [[0,'TESLİM EDEN',this.form.deliveredBy],[1,'TESLİM ALAN',this.form.receivedBy]]){
      const x=EDGE+i*(w+gap);c.fillStyle='#eaf1fa';c.fillRect(x,this.y,w,27);c.fillStyle=C.navy;font(c,12,true);c.fillText(title,x+10,this.y+18);
      c.strokeStyle=C.line;c.strokeRect(x+.5,this.y+.5,w-1,112);
      c.fillStyle=C.ink;font(c,12,false);
      const name=clean(person||'................................................');
      const lines=wrap(c,name,w-25).slice(0,2);lines.forEach((ln,k)=>c.fillText(ln,x+12,this.y+46+k*18));
      c.fillStyle=C.muted;font(c,10);c.fillText('Adı Soyadı',x+12,this.y+72);
      c.fillText('İmza:',x+12,this.y+99);
    }
    this.y+=120;
  }
  async finish(){
    const jpgs=[];
    for(let n=0;n<this.pages.length;n++){
      const cv=this.pages[n],c=cv.getContext('2d');
      c.fillStyle=C.line;c.fillRect(EDGE,1065,PAGE_W-EDGE*2,1);
      c.fillStyle=C.muted;font(c,9);
      c.textAlign='left';c.fillText(this.sample?'Örnek kayıt – resmî işlem amacıyla kullanmayın.':'İmzasız çıktı tek başına fiilî teslimin kanıtı değildir.',EDGE,1085);
      c.textAlign='right';c.fillText(`Sayfa ${n+1} / ${this.pages.length}`,PAGE_W-EDGE,1085);
      c.textAlign='left';
      const blob=await new Promise((resolve,reject)=>cv.toBlob(b=>b?resolve(b):reject(new Error('PDF sayfası oluşturulamadı.')),'image/jpeg',0.91));
      jpgs.push(new Uint8Array(await blob.arrayBuffer()));
      cv.width=1;cv.height=1;
    }
    return new Blob([writePdf(jpgs)],{type:'application/pdf'});
  }
  draw(){const t=this.ticket,f=this.form;
    this.heading('1. CİHAZ VE ARIZA BİLGİLERİ');
    this.grid([
      ['Takip Numarası',t.id],['İşlem Durumu',t.status],
      ['Talep Eden Birim',t.unit],['Cihaz Türü',t.category],
      ['Marka / Model',[t.brand,t.model].filter(Boolean).join(' / ')],['Demirbaş / Envanter No',t.inventoryNo],
      ['Arıza Açılış Tarihi',shortDate(t.openedAt)],['Bakım Kapanış Tarihi',shortDate(t.closedAt||t.updatedAt)],
      ['Arıza Konusu',t.subject],['Görevli Teknik Birim',t.assignee||'Belirtilmedi']
    ]);
    this.heading('2. YAPILAN BAKIM-ONARIM İŞLEMLERİ');this.paragraph(f.operations);
    this.heading('3. PARÇA VE AKSESUAR BİLGİLERİ');
    this.grid([
      ['Değişen / Kullanılan Parça',f.parts||'Belirtilmedi'],
      ['Teslim Edilen Aksesuarlar',f.accessories||'Belirtilmedi']
    ]);
    this.heading('4. TEST VE TESLİM BİLGİLERİ');
    this.grid([
      ['Test Sonucu',f.testResult],['Teslim Tarihi',humanDate(f.handoverDate)],
      ['Teslim Eden',f.deliveredBy||'İmza sırasında doldurulacak'],['Teslim Alan',f.receivedBy||'İmza sırasında doldurulacak'],
      ['Teslim Alan Birim',f.receiverUnit||t.unit],['Belge Numarası',handoverReference(t,f.handoverDate)]
    ]);
    if(clean(f.remarks).trim()){
      this.heading('5. EK AÇIKLAMALAR');this.paragraph(f.remarks);
    }
    this.heading('TESLİM BEYANI');
    this.paragraph('Yukarıda belirtilen cihaz, bakım-onarım işlemleri ve kontrol sonuçlarıyla birlikte teslim edilmek üzere hazırlanmıştır. Fiilî teslim, aşağıdaki imzalarla teyit edilir.',{fontSize:12,shaded:false});
    this.signatures();
  }}

// JPEG sayfalar /Image XObject olarak standart A4 PDF içerisine yerleştirilir.
// Tüm işleme istemci cihazında gerçekleşir; PDF dış servise gönderilmez.
function writePdf(jpgs){
  const encoder=new TextEncoder(); const bytes=[]; const offsets=[0];let total=0;
  const append=x=>{const chunk=typeof x==='string'?encoder.encode(x):x;bytes.push(chunk);total+=chunk.length;};
  const objects=[null];const reserve=()=>objects.push(null)-1;
  const catalog=reserve(),pages=reserve();
  const pageRefs=[];
  for(const jpg of jpgs){
    const image=reserve(),content=reserve(),page=reserve();pageRefs.push(page);
    objects[image]=[`<< /Type /XObject /Subtype /Image /Width ${Math.round(PAGE_W*SCALE)} /Height ${Math.round(PAGE_H*SCALE)} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpg.length} >>\nstream\n`,jpg,'\nendstream'];
    const cmd='q\n595.28 0 0 841.89 0 0 cm\n/Im0 Do\nQ\n';
    objects[content]=[`<< /Length ${encoder.encode(cmd).length} >>\nstream\n${cmd}endstream`];
    objects[page]=[`<< /Type /Page /Parent ${pages} 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << /Im0 ${image} 0 R >> >> /Contents ${content} 0 R >>`];
  }
  objects[pages]=[`<< /Type /Pages /Count ${pageRefs.length} /Kids [${pageRefs.map(n=>`${n} 0 R`).join(' ')}] >>`];
  objects[catalog]=[`<< /Type /Catalog /Pages ${pages} 0 R >>`];
  append('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
  for(let i=1;i<objects.length;i++){
    offsets[i]=total;append(`${i} 0 obj\n`);for(const part of objects[i])append(part);append('\nendobj\n');
  }
  const xref=total;
  append(`xref\n0 ${objects.length}\n0000000000 65535 f \n`);
  for(let i=1;i<objects.length;i++)append(`${String(offsets[i]).padStart(10,'0')} 00000 n \n`);
  append(`trailer\n<< /Size ${objects.length} /Root ${catalog} 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  const result=new Uint8Array(total);let pos=0;for(const part of bytes){result.set(part,pos);pos+=part.length;}return result;
}
export async function createHandoverPdf(ticket,form,emblem,options={}){
  validateHandover(ticket,form);
  const img=new Image();img.src=emblem||'./assets/amblemi.webp';
  try{await img.decode();}catch{throw new Error('Kurumsal logo yüklenemedi. Uygulamayı internet bağlantısıyla yeniden açın.');}
  const report=new CanvasReport(ticket,form,img,Boolean(options.sample));report.draw();return report.finish();
}
export function defaultHandoverDate(){return pdfDate();}
