/* Printable, editable OOXML. Uses only browser-native TextEncoder and typed arrays. */
const W='http://schemas.openxmlformats.org/wordprocessingml/2006/main';
const R='http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const PKG='http://schemas.openxmlformats.org/package/2006/relationships';
const DECL='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
const FONT='Times New Roman';
const U='[CHƯA XÁC NHẬN]', E='[MINH CHỨNG BỔ SUNG]';
const HOLD=/(\[(?:CẦN SỐ LIỆU|CHƯA XÁC NHẬN|MINH CHỨNG BỔ SUNG)(?:\s*:[^\]\r\n]*)?\])/giu;
const str=v=>v==null||typeof v==='object'?'':String(v);
const val=(v,f=U)=>str(v).trim()||f;
const list=v=>Array.isArray(v)?v:[];
const x=v=>str(v).replace(/[^\u0009\u000a\u000d\u0020-\ud7ff\ue000-\ufffd\u{10000}-\u{10ffff}]/gu,'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'})[c]);
function run(text,o={}){
 const {size,bold,italic,red,hi}=o;
 const props=(bold?'<w:b/>':'')+(italic?'<w:i/>':'')+(red?'<w:color w:val="C00000"/>':'')+(size?'<w:sz w:val="'+size+'"/><w:szCs w:val="'+size+'"/>':'')+(hi?'<w:highlight w:val="yellow"/>':'');
 const parts=x(text).split(/\r\n|\r|\n/).map(p=>'<w:t xml:space="preserve">'+p+'</w:t>').join('<w:br/>');
 return '<w:r>'+ (props?'<w:rPr>'+props+'</w:rPr>':'')+parts+'</w:r>';
}
const runs=(text,o)=>str(text).split(HOLD).map((t,i)=>run(t,i%2?{...o,red:true,hi:true}:o)).join('');
function para(text,o={}){
 const {align,indent=o.kind==='body'?567:0,keep=o.kind==='head',before,after,breakBefore}=o;
 let props=(keep?'<w:keepNext/>':'')+(breakBefore?'<w:pageBreakBefore/>':'');
 if(before!=null||after!=null)props+='<w:spacing'+(before!=null?' w:before="'+before+'"':'')+(after!=null?' w:after="'+after+'"':'')+'/>';
 props+='<w:ind w:firstLine="'+indent+'"/>'+(align?'<w:jc w:val="'+align+'"/>':'');
 return '<w:p><w:pPr>'+props+'</w:pPr>'+(Array.isArray(text)?text.map(([t,fmt])=>runs(t,{...o,...fmt})).join(''):runs(text,o))+'</w:p>';
}
function centered(t,o={}){return para(t,{align:'center',...o})}
function title(t,o={}){return para(t,{kind:'head',bold:true,before:120,...o})}
const body=(t,o={})=>para(t,{kind:'body',...o});
const right=(t,o={})=>para(t,{align:'right',...o});
const bullets=(a,o={})=>a.map(t=>para('- '+t,o)).join('');
const authorsCols=['Số TT','Họ và tên','Nơi công tác (hoặc nơi thường trú)','Chức vụ','Trình độ chuyên môn (*)','Tỉ lệ (%) đóng góp vào việc tạo ra sáng kiến','Điện thoại, Email'];
function table(cols,rows,o={}){
 const n=cols.length||rows[0]?.length||1;
 const widths=o.widths||Array.from({length:n},(_,i)=>Math.floor(9072/n)+(i===n-1?9072%n:0));
 const lines=o.borderless?'':('<w:tblBorders>'+['top','left','bottom','right','insideH','insideV'].map(k=>'<w:'+k+' w:val="single" w:sz="4" w:color="000000"/>').join('')+'</w:tblBorders>');
 const cell=(t,i,h)=>'<w:tc><w:tcPr><w:tcW w:w="'+widths[i]+'" w:type="dxa"/>'+((h||o.evidence)?'<w:shd w:val="clear" w:fill="'+(h?'D9E2F3':'FFF2CC')+'"/>':'')+'<w:vAlign w:val="center"/></w:tcPr>'+para(t,{size:o.size||24,bold:h,red:o.red,align:(h||o.center)?'center':'left',after:40})+'</w:tc>';
 const row=(a,h)=>'<w:tr><w:trPr><w:cantSplit/>'+(h?'<w:tblHeader/>':'')+'</w:trPr>'+widths.map((_,i)=>cell(a[i]??'',i,h)).join('')+'</w:tr>';
 return '<w:tbl><w:tblPr><w:tblW w:w="9072" w:type="dxa"/>'+lines+'<w:tblLayout w:type="fixed"/><w:tblCellMar><w:top w:w="80" w:type="dxa"/><w:left w:w="80" w:type="dxa"/><w:bottom w:w="80" w:type="dxa"/><w:right w:w="80" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>'+widths.map(v=>'<w:gridCol w:w="'+v+'"/>').join('')+'</w:tblGrid>'+(cols.length?row(cols,true):'')+rows.map(a=>row(a,false)).join('')+'</w:tbl>';
}
const slot=t=>table([],[[val(t,E)]],{evidence:true});
const caption=t=>centered(t,{size:26,bold:true,keep:true,before:100});
const fmt=Object.freeze({school:'Trường Tiểu học Huỳnh Ngọc Huệ',ward:'UBND phường Thanh Khê'});
function republic(){return centered('CỘNG HOÀ XÃ HỘI CHỦ NGHĨA VIỆT NAM',{bold:true,size:26,keep:true})+centered('Độc lập - Tự do - Hạnh phúc',{bold:true,keep:true})+centered('───────────────',{size:20,keep:true});}
function cover(d,authors){
 const school=d.writer?val(authors[0]?.noiCongTac):fmt.school;
 return centered(fmt.ward.toUpperCase(),{keep:true})+centered(school.toUpperCase(),{bold:true,keep:true})+
 centered('SÁNG KIẾN',{size:56,bold:true,before:1200,after:480,keep:true})+
 centered('ĐỀ TÀI: '+val(d.deTai?.ten).toLocaleUpperCase('vi'),{size:32,bold:true,after:480})+
 para([['Tác giả: ',{bold:true}],[authors.map(a=>val(a.hoTen)).join('; ')]],{indent:1417})+
 para([['Giảng dạy bộ môn: ',{bold:true}],[d.writer?val(d.deTai.linhVuc):'Tin học']],{indent:1417})+
 para([['Đơn vị: ',{bold:true}],[school]],{indent:1417})+
 centered('NĂM HỌC '+val(d.phamVi?.namHoc).replace(/^(\d{4})-(\d{4})$/,'$1 - $2'),{bold:true,before:650});
}
function form01(d,a,j,authors){
 const primary=authors.findIndex(person=>person.vaiTro==="chu-tri");
 const own={...(j===(primary<0?0:primary)?d.donMau01??{}:{}),...(a.donMau01??{})};
 const choose=(key)=>val(a[key],val(own[key]));
 const year=val(d.phamVi?.namHoc);
 const attachments=[
 'Bản mô tả hiệu quả áp dụng, khả năng nhân rộng của sáng kiến (Mẫu số 03).',
 'Quyết định công nhận sáng kiến hoặc Giấy chứng nhận của cơ sở nơi sáng kiến được công nhận.',
 'Văn bản chấp thuận của cơ quan có thẩm quyền (nếu có).',
 'Các tài liệu liên quan khác (nếu có).'
 ];
 const supplied=list(own.taiLieuKemTheo).map(t=>val(t));
 const hasEvidenceLabel=supplied.some(t=>/\[MINH CHỨNG BỔ SUNG(?:\s*:[^\]\r\n]*)?\]/iu.test(t));
 return right('Mẫu số 01: Đối với cá nhân',{size:26,bold:true,italic:true,keep:true,breakBefore:true})+republic()+
 centered('ĐƠN YÊU CẦU CÔNG NHẬN SÁNG KIẾN NĂM HỌC '+year,{size:30,bold:true,before:160,keep:true})+
 centered('Kính gửi: '+fmt.ward,{bold:true,after:160})+
 para('1. Tôi tên là: '+val(a.hoTen))+para('2. Địa chỉ: '+choose('diaChi'))+
 para('3. Điện thoại: '+choose('dienThoai')+'     Email: '+choose('email'))+
 body('Là '+(authors.length>1?'đồng tác giả':'tác giả')+' của sáng kiến: '+val(d.deTai?.ten))+
 body('Tôi làm đơn này đề nghị UBND phường Thanh Khê xét công nhận tác dụng, ảnh hưởng của sáng kiến nêu trên.')+
 title('4. Các tài liệu kèm theo')+bullets(attachments)+
 bullets(supplied)+(hasEvidenceLabel?'':slot(E))+
 right(val(a.noiNgayKy,val(own.noiNgayKy,'Thanh Khê, ngày … tháng … năm 20…')),{italic:true,before:150})+
 (authors.length>1?table([],[[ 'Đồng tác giả đồng ý nộp đơn và cùng ký xác nhận\n(Kí và ghi rõ họ tên)\n\n\n','Người nộp đơn\n(Kí và ghi rõ họ tên)\n\n\n']],{borderless:true,center:true,size:28}):
 centered('Người nộp đơn\n(Kí và ghi rõ họ tên)\n\n\n',{bold:true,before:100}));
}
function block(b){
 if(!b||typeof b!=='object')return '';
 const pending=['may-sinh','dan-tu-agent'].includes(b.nguon)&&b.daDuyet!==true;
 if(b.loai==='doan'){
   const t=val(b.text);
   if(/^\[MINH CHỨNG BỔ SUNG(?:\s*:[^\]]*)?\]$/iu.test(t))return slot(t);
   return body(t.split('**').map((part,i)=>[part,{bold:i%2===1}]),{red:pending});
 }
 if(b.loai==='gach-dau-dong')return bullets(list(b.items).map(t=>val(typeof t==='object'?t?.text:t)),{red:pending});
 if(b.loai==='bang'){
  const cols=list(b.cot), h=list(b.hang).map(list);
  const label=Number.isInteger(b.soBang)?'Bảng '+b.soBang+'. '+val(b.tenBang):str(b.tenBang).trim();
  return (label?caption(label):'')+table(cols,h,{red:pending});
 }
 if(b.loai==='hinh')return slot(val(b.thieu,E))+centered('Hình '+val(b.soHinh)+'. '+val(b.chuThich),{red:pending,size:26,italic:true});
 return '';
}
function description(d,authors){
 let out=right('Mẫu số 03',{size:26,bold:true,italic:true,keep:true,breakBefore:true})+republic()+
 centered('BẢN MÔ TẢ',{size:30,bold:true,before:180,keep:true})+
 centered('HIỆU QUẢ ÁP DỤNG, KHẢ NĂNG NHÂN RỘNG\nCỦA SÁNG\u00a0KIẾN TRONG PHƯỜNG THANH KHÊ',{size:30,bold:true,after:180,keep:true});
 for(const s of list(d.banMoTa?.muc)){
  const k=str(s.so);
  out+=title(k+'. '+val(s.tieuDe),{italic:k.includes('.')});
  if(k==='3'){
    const rs=authors.map((a,i)=>[i+1,val(a.hoTen),val(a.noiCongTac),val(a.chucVu),val(a.trinhDo),val(a.tiLe),val(a.dienThoaiEmail)]);
    out+=table(authorsCols,rs,{size:22,widths:[620,1360,1620,1050,1220,1580,1622]});
    out+=para('(*) Ghi trình độ chuyên môn cao nhất.',{italic:true,size:26});
    continue;
  }
  out+=list(s.khoi).map(block).join('');
 }
 out+=body('Tôi (chúng tôi) xin cam đoan mọi thông tin nêu là trung thực, đúng sự thật và hoàn toàn chịu trách nhiệm trước pháp luật.',{before:160});
 return out+title('MỤC XÁC NHẬN NỘP ĐƠN',{align:'center',size:30})+
 table([],[[ 'Xác nhận của đơn vị nơi công tác\n(Ký tên, đóng dấu)\n\n\n','Tác giả (chủ trì)\n(Ký và ghi rõ họ tên)\n\n\n'+(authors.length>1?'\nĐồng tác giả\n(Ký và ghi rõ họ tên)\n\n':'')]],{borderless:true,center:true,size:28});
}
function appendix(d){
 const p=d.phuLuc??{};
 const alt=t=>typeof t==='object'?val(t?.chuThich??t?.noiDung??t?.url??t?.text):val(t);
 const refs=list(p.taiLieuThamKhao).map(alt), imgs=list(p.danhMucHinh).map(alt), links=list(p.maQR).map(alt), evidence=list(p.minhChungCanBoSung), opinion=list(p.phieuYKien).map(alt);
 return centered('PHỤ LỤC',{size:30,bold:true,breakBefore:true,keep:true})+
 list(d.writer?.appendix).map(block).join('')+
 title('Danh mục hình ảnh')+(imgs.length?bullets(imgs):slot(E))+
 (links.length?title('Mã QR / Đường dẫn sản phẩm')+bullets(links):'')+
 title('Mẫu phiếu ý kiến')+(opinion.length?bullets(opinion):para('Gợi ý phiếu (chưa thu thập): phạm vi áp dụng thử; điểm dễ dùng; vướng mắc; đề xuất điều chỉnh.',{red:true})+slot(E))+
 title('Danh mục minh chứng cần bổ sung')+
 table(['STT','Minh chứng','Đã có'],evidence.length?evidence.map((e,i)=>[val(e?.stt,i+1),val(e?.noiDung,E),e?.daCo===true?'Có':'Chưa']):[[1,E,'Chưa']],{widths:[950,6822,1300]})+
 title('Tài liệu tham khảo')+(refs.length?bullets(refs):body(U));
}
const styles=DECL+'<w:styles xmlns:w="'+W+'"><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="'+FONT+'" w:hAnsi="'+FONT+'" w:eastAsia="'+FONT+'" w:cs="'+FONT+'"/><w:color w:val="000000"/><w:sz w:val="28"/><w:szCs w:val="28"/><w:lang w:val="vi-VN"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:before="0" w:after="60" w:line="288" w:lineRule="auto"/><w:jc w:val="both"/></w:pPr></w:pPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style></w:styles>';
const footer=DECL+'<w:ftr xmlns:w="'+W+'"><w:p><w:pPr><w:jc w:val="center"/></w:pPr><w:fldSimple w:instr=" PAGE ">'+run('1',{size:24})+'</w:fldSimple></w:p></w:ftr>';
const typeHeader=DECL+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>';
const type=(name,t)=>'<Override PartName="/word/'+name+'.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.'+t+'+xml"/>';
const types=typeHeader+type('document','document.main')+type('styles','styles')+type('footer1','footer')+'</Types>';
const rels=entries=>DECL+'<Relationships xmlns="'+PKG+'">'+entries.map(([id,k,target])=>'<Relationship Id="'+id+'" Type="'+R+'/'+k+'" Target="'+target+'"/>').join('')+'</Relationships>';

const enc=new TextEncoder();
const CRC=Uint32Array.from({length:256},(_,i)=>{for(let j=0;j<8;j++)i=i&1?0xedb88320^(i>>>1):i>>>1;return i>>>0});
function crc(s){let c=0xffffffff;for(const b of s)c=(c>>>8)^CRC[(c^b)&255];return (c^0xffffffff)>>>0}
function zipStore(files){
 const items=Object.entries(files).map(([n,s])=>[enc.encode(n),enc.encode(s)]);
 let local=0, dir=0;
 for(const [n,d] of items){local+=30+n.length+d.length;dir+=46+n.length;}
 if(local+dir>64*1024*1024)throw RangeError('Bản Word vượt giới hạn 64 MB.');
 const u=new Uint8Array(local+dir+22), v=new DataView(u.buffer);
 const u16=(p,x)=>v.setUint16(p,x,true),u32=(p,x)=>v.setUint32(p,x,true);
 let a=0,b=local;
 for(const [n,d] of items){
  const c=crc(d);
  u32(a,0x04034b50);u16(a+4,20);u16(a+6,2048);u16(a+12,33);u32(a+14,c);
  u32(a+18,d.length);u32(a+22,d.length);u16(a+26,n.length);
  u.set(n,a+30);u.set(d,a+30+n.length);
  u32(b,0x02014b50);u16(b+4,20);u16(b+6,20);u16(b+8,2048);u16(b+14,33);u32(b+16,c);
  u32(b+20,d.length);u32(b+24,d.length);u16(b+28,n.length);u32(b+42,a);u.set(n,b+46);
  a+=30+n.length+d.length;b+=46+n.length;
 }
 u32(b,0x06054b50);u16(b+8,items.length);u16(b+10,items.length);u32(b+12,dir);u32(b+16,local);
 return u;
}

export const DOCX_MIME='application/vnd.openxmlformats-officedocument.wordprocessingml.document';
export function buildDocx(d){
 if(d?.schema!=='xuong-sang-kien/v1')throw TypeError('Bản nháp không đúng chuẩn xuong-sang-kien/v1.');
 const authors=list(d.tacGia).filter(a=>a&&typeof a==='object');
 if(!authors.length)authors.push({});
 const sect='<w:sectPr><w:footerReference w:type="default" r:id="rId2"/><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1701" w:header="720" w:footer="720" w:gutter="0"/></w:sectPr>';
 const doc=DECL+'<w:document xmlns:w="'+W+'" xmlns:r="'+R+'"><w:body>'+cover(d,authors)+authors.map((a,i)=>form01(d,a,i,authors)).join('')+description(d,authors)+appendix(d)+sect+'</w:body></w:document>';
 return zipStore({'[Content_Types].xml':types,'_rels/.rels':rels([['rId1','officeDocument','word/document.xml']]),'word/document.xml':doc,'word/styles.xml':styles,'word/footer1.xml':footer,'word/_rels/document.xml.rels':rels([['rId1','styles','styles.xml'],['rId2','footer','footer1.xml']])});
}
export function docxBlob(d){return new Blob([buildDocx(d)],{type:DOCX_MIME})}
