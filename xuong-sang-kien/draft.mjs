export const SCHEMA='xuong-sang-kien/v1';
export const PHAM_VI=Object.freeze({capHoc:'tieu-hoc',mon:'tin-hoc',namHoc:'2026-2027',phienBanQuyTac:'KH105-2026'});
export const LABELS=Object.freeze({canSoLieu:'[CẦN SỐ LIỆU]',chuaXacNhan:'[CHƯA XÁC NHẬN]',minhChungBoSung:'[MINH CHỨNG BỔ SUNG]'});
const {canSoLieu:S,chuaXacNhan:C,minhChungBoSung:E}=LABELS;
export const MAJOR_HEADINGS=Object.freeze(['Tên sáng kiến','Lĩnh vực áp dụng sáng kiến','Tác giả/đồng tác giả sáng kiến','Chủ đầu tư tạo ra sáng kiến','Thời điểm sáng kiến được áp dụng lần đầu','Thực trạng trước khi áp dụng sáng kiến','Nội dung sáng kiến','Tính mới của sáng kiến','Hiệu quả mang lại','Đánh giá khả năng nhân rộng sáng kiến','Những thông tin cần được bảo mật (nếu có)']);
const SUBS={
 6:['Cơ sở của giải pháp','Khó khăn, vướng mắc trong thực tế','Nguyên nhân','Số liệu ban đầu (trước khi áp dụng)','Vấn đề cần giải quyết','Nhược điểm cần khắc phục của các giải pháp đã biết'],
 7:['Các bước thực hiện sáng kiến theo trình tự thời gian','Mục đích của giải pháp','Nội dung các biện pháp','Các điều kiện cần thiết để áp dụng sáng kiến','Kết quả đạt được'],
 8:['Không trùng với giải pháp đã có tại đơn vị','Những điểm mới của giải pháp','Bảng đối chiếu với các giải pháp đã biết','Tự đánh giá mức độ mới'],
 9:['Hiệu quả về thời gian và hiệu suất công tác','Kết quả học tập / khảo sát trước và sau khi áp dụng (học sinh)','Hiệu quả đối với công tác dạy học / quản lý phòng bộ môn','Hiệu quả kinh tế và lợi ích xã hội'],
 10:['Phạm vi và thời điểm đã áp dụng','Khả năng nhân rộng','Danh sách tập thể, cá nhân đã tham gia áp dụng thử hoặc áp dụng sáng kiến','Hướng phát triển và kiến nghị']};
const ORDER=MAJOR_HEADINGS.flatMap((t,i)=>[[String(i+1),t],...(SUBS[i+1]||[]).map((n,k)=>[(i+1)+'.'+(k+1),n])]);
export const INTERVIEW_QUESTIONS=['Sáng kiến dành cho ai, thuộc lĩnh vực nào?','Trước đây việc gì khó khăn hoặc chưa hiệu quả?','Trước khi áp dụng đã đo hoặc ghi nhận được gì, lấy từ đâu?','Cách làm trước đây là gì, còn hạn chế gì?','Thầy đã làm gì? Liệt kê các biện pháp theo trình tự.','Bắt đầu áp dụng khi nào, ở đâu và trong bao lâu?','Giải pháp mới khác ở điểm nào so với cách đã biết?','Sau khi áp dụng có số đo hoặc quan sát trước–sau nào?','Đã có và còn thiếu những minh chứng nào?','Có đồng tác giả, người áp dụng thử hoặc thông tin cần bảo mật không?'].map((cauHoi,i)=>({id:i+1,cauHoi}));
export const SHORT_QUESTION_IDS=Object.freeze([2,5,6,8]);
const isObj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const txt=(x,f='')=>typeof x==='string'&&x.trim()?x.trim():typeof x==='number'&&Number.isFinite(x)?String(x):f;
const arr=x=>Array.isArray(x)?x:[];
const list=x=>arr(x).filter(y=>typeof y==='string').map(y=>y.trim()).filter(Boolean);
const label=(base,reason)=>base.slice(0,-1)+': '+reason+']';
const P=(text,nguon=String(text).includes('Mẫu dự kiến:')?'may-sinh':'tu-nhap',daDuyet=nguon==='tu-nhap')=>({loai:'doan',text,nguon,daDuyet});
const G=t=>P(t,'may-sinh',false);
const T=(soBang,tenBang,cot,hang)=>({loai:'bang',soBang,tenBang,cot,hang});
const F=(soHinh,chuThich,thieu)=>({loai:'hinh',soHinh,chuThich,anh:null,thieu});
const CHECK=[
 ['Thể thức','Đủ Mẫu 01 và 11 mục Mẫu 03 đúng thứ tự'],['Thể thức','Đúng lề, khổ A4, Times New Roman, số trang'],['Thông tin tác giả','Xác nhận tác giả, vai trò, trình độ và tỷ lệ đóng góp'],['Xác nhận','Xác nhận chủ đầu tư và ngày áp dụng lần đầu'],['Xác nhận','Rà hết văn bản máy sinh và các nhãn'],['Số liệu','Đo trước–sau cùng cách đo, có nguồn'],['Minh chứng','Có minh chứng phù hợp, ẩn danh và được phép dùng'],['Chữ ký','Đủ vị trí ký và xác nhận của đơn vị'],['Tính mới','So sánh với giải pháp đã biết, ghi nguồn'],['Bảo mật','Không lộ dữ liệu cá nhân học sinh'],['Hồ sơ nộp','Rà bản giấy/PDF theo kế hoạch trường']];
const EVIDENCE=['Kế hoạch bài dạy của tiết Tin học minh họa','Ảnh được phép sử dụng hoặc sản phẩm học tập đã ẩn danh','Bảng ghi nhận trước–sau cùng cách đo','Phiếu ý kiến đồng nghiệp đã tổng hợp','Xác nhận áp dụng thử của đơn vị (nếu có)'];
function don(a={}){
 a=isObj(a)?a:{};
 return {diaChi:txt(a.diaChi,C),dienThoai:txt(a.dienThoai,C),email:txt(a.email,C),taiLieuKemTheo:list(a.taiLieuKemTheo),noiNgayKy:txt(a.noiNgayKy)};
}
export function createDraft(input={}){
 const phongVan=INTERVIEW_QUESTIONS.map(q=>{const item=arr(input.phongVan).find(x=>x?.id===q.id),traLoi=txt(item?.traLoi);return {...q,traLoi,...(item?.mauDeXuat===true&&traLoi?{mauDeXuat:true}:{})};});
 const q=id=>phongVan[id-1].traLoi, isSample=id=>phongVan[id-1].mauDeXuat===true, ans=(id,f=C)=>isSample(id)?G(q(id)||f):P(q(id)||f);
 const ten=txt(input.deTai?.ten,C), linhVuc=txt(input.deTai?.linhVuc,'Giáo dục tiểu học – Tin học'), vanDeGiaiQuyet=txt(input.deTai?.vanDeGiaiQuyet,q(2)||label(C,'vấn đề cần giải quyết'));
 const tacGia=(arr(input.tacGia).length?input.tacGia:[{}]).map((a,i)=>({hoTen:txt(a?.hoTen,C),noiCongTac:txt(a?.noiCongTac,C),chucVu:txt(a?.chucVu,'Giáo viên Tin học'),trinhDo:txt(a?.trinhDo,C),tiLe:txt(a?.tiLe,C),dienThoaiEmail:txt(a?.dienThoaiEmail,C),
 vaiTro:a?.vaiTro==='chu-tri'||a?.vaiTro==='dong-tac-gia'?a.vaiTro:i===0?'chu-tri':'dong-tac-gia',...(isObj(a?.donMau01)?{donMau01:don(a.donMau01)}:{})}));
 const measures=[
 ['Xác định đầu việc và tiêu chí quan sát','Chọn một thao tác Tin học có thể nhìn thấy hoặc kiểm qua sản phẩm.','Mô tả tiêu chí hoàn thành và chuẩn bị phiếu ghi nhận chung.'],
 ['Chuẩn bị học liệu hoặc công cụ','Thiết kế tài liệu vừa sức học sinh tiểu học.','Chuẩn bị tệp mẫu, hướng dẫn thao tác và phương án dùng khi mất mạng nếu phù hợp.'],
 ['Tổ chức hoạt động tại lớp/phòng Tin','Tách thao tác giáo viên minh họa với thao tác học sinh thực hiện.','Mô tả thứ tự giao nhiệm vụ, theo dõi, phản hồi và sửa lỗi.'],
 ['Đối chiếu kết quả và điều chỉnh','Đánh giá theo cùng tiêu chí ở các lượt.','Ghi nguồn số liệu, điều kiện so sánh và điểm chưa kiểm chứng; không tự kết luận hiệu quả.']
 ].flatMap(([name,a,b],i)=>[G('Gợi ý biện pháp '+(i+1)+'. '+name),G('a) Ý tưởng: '+a),G('b) Cách thực hiện: '+b),P('c) Kết quả hoặc sản phẩm: '+label(C,'chỉ ghi sản phẩm đã kiểm được')),F(i+1,'Minh họa biện pháp '+(i+1),label(E,'ảnh hoặc sản phẩm đã ẩn danh')),G('d) Điều kiện áp dụng: Ghi rõ thời lượng, thiết bị và người phụ trách sau khi xác nhận.')]);
 const map={
 '1':[P(ten)],'2':[P(linhVuc),(isSample(2)&&vanDeGiaiQuyet===q(2)?G('Vấn đề sáng kiến giải quyết: '+vanDeGiaiQuyet):P('Vấn đề sáng kiến giải quyết: '+vanDeGiaiQuyet)),...(q(1)?[ans(1)]:[])],
 '3':[T(null,'',['STT','Họ và tên','Nơi công tác (hoặc nơi thường trú)','Chức vụ','Trình độ chuyên môn (*)','Tỉ lệ (%) đóng góp vào việc tạo ra sáng kiến','Điện thoại, Email'],tacGia.map((a,i)=>[String(i+1),a.hoTen,a.noiCongTac,a.chucVu,a.trinhDo,a.tiLe,a.dienThoaiEmail])),P('(*) Ghi trình độ chuyên môn cao nhất. Rà điều kiện đóng góp của đồng tác giả trước khi nộp.')],
 '4':[P(txt(input.chuDauTu,label(C,'tên và địa chỉ chủ đầu tư hoặc xác nhận không có')))],'5':[ans(6,label(C,'tháng/năm và nơi áp dụng lần đầu'))],
 '6.1':[G('Gợi ý: Đối chiếu yêu cầu cần đạt môn Tin học với nhiệm vụ trong tiết dạy; chỉ nêu văn bản và học liệu đã kiểm tra.')],
 '6.2':[ans(2)],'6.3':[G('Gợi ý: Tách hạn chế do cách tổ chức, điều kiện thiết bị và thao tác; kiểm bằng quan sát thực tế.')],
 '6.4':[...(q(3)?[ans(3)]:[]),T(1,'Số liệu thực trạng trước khi áp dụng sáng kiến',['Nội dung','Số liệu trước khi áp dụng','Cách lấy số liệu'],[['Thời gian thực hiện đầu việc',S,C],['Mức hoàn thành nhiệm vụ',S,C],['Điều kiện thiết bị sử dụng',S,C]])],
 '6.5':[isSample(2)&&vanDeGiaiQuyet===q(2)?G(vanDeGiaiQuyet):P(vanDeGiaiQuyet)],'6.6':[ans(4),T(2,'So sánh giải pháp đã biết với sáng kiến',['Giải pháp đã biết','Nhược điểm','Sáng kiến khắc phục'],[[C,C,C],[C,C,C]])],
 '7.1':[T(3,'Tiến trình thực hiện sáng kiến',['Thời gian','Công việc dự kiến hoặc đã xác nhận','Sản phẩm/minh chứng'],['Khảo sát thực trạng','Chuẩn bị giải pháp','Áp dụng thử','Đo và thu phản hồi'].map(x=>[C,x,E]))],
 '7.2':[G('Gợi ý mục tiêu: Học sinh thực hiện được nhiệm vụ Tin học; giáo viên có tiêu chí theo dõi; đồng nghiệp có thể dùng lại khi đủ điều kiện.')],
 '7.3':[...(q(5)?[ans(5)]:[]),...measures],
 '7.4':[G('Gợi ý: Ghi thiết bị, phần mềm, học liệu, phương án mất mạng và kỹ năng tối thiểu tại nơi áp dụng.')],'7.5':[ans(8,label(S,'kết quả đã quan sát hoặc đo được'))],
 '8.1':[P(label(C,'đối chiếu giải pháp đã có tại đơn vị'))],'8.2':[ans(7)],
 '8.3':[T(4,'Đối chiếu sáng kiến với các giải pháp đã biết',['Tiêu chí','Giải pháp cũ 1','Giải pháp cũ 2','Sáng kiến'],[['Quy trình thao tác',C,C,C],['Cách phản hồi và kiểm tra',C,C,C]])],
 '8.4':[G('Gợi ý: Nêu điểm mới có thể đối chiếu bằng từng bước, học liệu hoặc tiêu chí; không tự chấm thay Hội đồng.')],
 '9':[G('Bản dự kiến: chỉ kết luận về hiệu quả sau khi có số đo và nguồn đối chiếu.')],
 '9.1':[T(5,'So sánh thời gian trước và sau khi áp dụng',['Công việc','Trước','Sau','Mức thay đổi'],[['Chuẩn bị tiết Tin học',S,S,S],['Rà kết quả sau tiết học',S,S,S]])],
 '9.2':[T(6,'Kết quả học tập trước và sau khi áp dụng',['Lớp','Số học sinh','Trước','Sau','Mức thay đổi'],[[C,S,S,S,S]])],
 '9.3':[ans(9,label(E,'phiếu ý kiến đã tổng hợp'))],'9.4':[P(label(S,'chỉ nêu chi phí hoặc lợi ích đo được nếu có'))],
 '10.1':[ans(6,label(C,'phạm vi và mốc thực tế'))],'10.2':[G('Gợi ý: Thử ở một lớp; ghi rõ máy, tài liệu và cách hỗ trợ đồng nghiệp trước khi mở rộng. Đây là phương án dự kiến.')],
 '10.3':[T(null,'',['STT','Tên tập thể/cá nhân','Địa chỉ (đơn vị)','Nội dung, thời gian áp dụng','Xác nhận của đơn vị áp dụng'],[['1',C,C,C,E]])],
 '10.4':[G('Gợi ý: Nêu hạng mục cần hoàn thiện và điều kiện hỗ trợ. Không khẳng định đã nhân rộng nếu chưa có xác nhận.')],
 '11':[P(txt(input.baoMat,label(C,'nêu thông tin cần bảo mật hoặc xác nhận không có')))]};
 const p=input.phuLuc||{};
 const draft={schema:SCHEMA,phamVi:{...PHAM_VI,namHoc:txt(input.phamVi?.namHoc,PHAM_VI.namHoc)},
 deTai:{ten,tenGoiY:list(input.deTai?.tenGoiY),linhVuc,vanDeGiaiQuyet},tacGia,donMau01:don(input.donMau01),phongVan,
 banMoTa:{muc:ORDER.map(([so,tieuDe])=>({so,tieuDe,khoi:map[so]||[]}))},
 phuLuc:{danhMucHinh:list(p.danhMucHinh),maQR:list(p.maQR),phieuYKien:list(p.phieuYKien),minhChungCanBoSung:Array.isArray(p.minhChungCanBoSung)?checkEvidence(p.minhChungCanBoSung):EVIDENCE.map((noiDung,i)=>({stt:i+1,noiDung,daCo:false})),taiLieuThamKhao:list(p.taiLieuThamKhao)},
 bangKiem:CHECK.map(([nhom,muc])=>({nhom,muc,xong:false})),thongKeNhan:{},capNhatLuc:new Date().toISOString()};
 draft.thongKeNhan=countLabels(draft);return draft;
}
const RX=/\[(CẦN SỐ LIỆU|CHƯA XÁC NHẬN|MINH CHỨNG BỔ SUNG)(?::[^\]\r\n]*)?\]/giu;
export function countLabels(draft){
 const out={canSoLieu:0,chuaXacNhan:0,minhChungBoSung:0}, keys={'CẦN SỐ LIỆU':'canSoLieu','CHƯA XÁC NHẬN':'chuaXacNhan','MINH CHỨNG BỔ SUNG':'minhChungBoSung'};
 const walk=v=>{if(typeof v==='string'){for(const m of v.matchAll(RX))out[keys[m[1].toLocaleUpperCase('vi')]]++;}else if(Array.isArray(v))v.forEach(walk);else if(isObj(v))Object.values(v).forEach(walk)};
 walk([draft.deTai,draft.tacGia,draft.donMau01,draft.banMoTa,draft.phuLuc,draft.writer?.appendix]);return out;
}
const MAX=2_000_000;
const asArray=(v,field)=>{if(!Array.isArray(v)||v.length>1000)throw new TypeError('Danh sách không hợp lệ: '+field);return v};
const str=(v,field)=>{if(typeof v!=='string')throw new TypeError('Nội dung không hợp lệ: '+field);return v.replace(/\[(TÚ BỔ SUNG|NHÓM BỔ SUNG|chưa xác nhận)(?=[:\]])/gi,'[CHƯA XÁC NHẬN');};
function source(v){if(!['tu-nhap','may-sinh','dan-tu-agent'].includes(v))throw new TypeError('Nguồn đoạn văn không hợp lệ');return v}
function block(b){
 const result=cleanBlock(b);
 if(b.nguon && ['bang','hinh'].includes(b.loai)){
  result.nguon=source(b.nguon);result.daDuyet=b.daDuyet===true;
 }
 if(Number.isInteger(b.bp)&&b.bp>=1&&b.bp<=7)result.bp=b.bp;
 return result;
}
function cleanBlock(b){
 if(!isObj(b))throw new TypeError('Khối không hợp lệ');
 if(b.loai==='doan')return P(str(b.text,'đoạn'),source(b.nguon),b.daDuyet===true);
 if(b.loai==='gach-dau-dong')return {loai:b.loai,items:asArray(b.items,'gạch đầu dòng').map(v=>str(v,'gạch đầu dòng')),...(b.nguon?{nguon:source(b.nguon),daDuyet:b.daDuyet===true}:{})};
 if(b.loai==='bang'){const cols=asArray(b.cot,'cột').map(v=>str(v,'cột'));if(!cols.length||cols.length>12||b.soBang!=null&&(!Number.isInteger(b.soBang)||b.soBang<1))throw new TypeError('Khuôn bảng không hợp lệ');return T(b.soBang??null,str(b.tenBang,'tên bảng'),cols,asArray(b.hang,'hàng').map(row=>{if(asArray(row,'hàng').length!==cols.length)throw new TypeError('Số ô không khớp số cột');return row.map(v=>str(v,'ô'));}));}
 if(b.loai==='hinh'){if(!Number.isInteger(b.soHinh)||b.soHinh<1||b.anh!=null)throw new TypeError('V1 chỉ nhận chỗ giữ ảnh');return F(b.soHinh,str(b.chuThich,'chú thích'),str(b.thieu,'nhãn hình'));}
 throw new TypeError('Loại khối chưa hỗ trợ');
}
function checkEvidence(v){return asArray(v,'minh chứng').map((x,i)=>{if(!isObj(x))throw new TypeError('Minh chứng không hợp lệ');return {stt:i+1,noiDung:str(x.noiDung,'minh chứng'),daCo:x.daCo===true};});}
export function normalizeDraft(input){
 if(!isObj(input)||input.schema!==SCHEMA||!isObj(input.phamVi)||['capHoc','mon','phienBanQuyTac'].some(k=>input.phamVi[k]!==PHAM_VI[k]))throw new TypeError('Không đúng khuôn xuong-sang-kien/v1 Tin học tiểu học');
 if(JSON.stringify(input).length>MAX)throw new RangeError('Tệp bản nháp quá lớn');
 if(!isObj(input.deTai)||typeof input.deTai.ten!=='string'||!isObj(input.donMau01)||!isObj(input.phuLuc)||!asArray(input.tacGia,'tác giả').length||input.tacGia.some(x=>!isObj(x)))throw new TypeError('Thiếu đề tài, tác giả, đơn hoặc phụ lục');
 const titles=new Map(ORDER), sections=new Map();
 for(const m of asArray(input.banMoTa?.muc,'Mẫu 03')){
  if(!isObj(m)||!titles.has(m.so)||sections.has(m.so))throw new TypeError('Số mục không hợp lệ hoặc bị lặp');
  sections.set(m.so,asArray(m.khoi,'khối mục '+m.so).map(block));
 }
 for(let i=1;i<=11;i++)if(!sections.has(String(i)))throw new TypeError('Mẫu 03 thiếu mục '+i);
 const base=createDraft(input);base.banMoTa.muc=ORDER.map(([so,tieuDe])=>({so,tieuDe,khoi:sections.get(so)||[]}));
 base.bangKiem=asArray(input.bangKiem,'bảng kiểm').map(x=>{if(!isObj(x))throw new TypeError('Mục kiểm không hợp lệ');return {nhom:str(x.nhom,'nhóm'),muc:str(x.muc,'mục'),xong:x.xong===true}});
 base.capNhatLuc=typeof input.capNhatLuc==='string'&&/^\d{4}-\d{2}-\d{2}T/.test(input.capNhatLuc)?input.capNhatLuc:base.capNhatLuc;
 if(isObj(input.writer)){
  const {grade,notes,date,plan,finished,appendix}=input.writer;
  base.writer={grade:txt(grade),notes:txt(notes),date:txt(date),finished:finished===true,
    appendix:asArray(appendix||[],'phụ lục').map(block)};
  if(plan){
   const measures=asArray(plan.measures,'biện pháp').map(m=>({name:str(m.name,'tên'),idea:str(m.idea,'ý chính')}));
   if(measures.length<5||measures.length>7)throw new TypeError('Cần 5–7 biện pháp');
   base.writer.plan={approach:txt(plan.approach),measures,tables:list(plan.tables),facts:list(plan.facts)};
  }
 }
 base.thongKeNhan=countLabels(base);return base;
}
// Làm mới theo dữ liệu biểu mẫu mà không làm mất phần đã sửa trong bản nháp.
export function updateDraft(input, previous){
 const fresh=createDraft(input);
 if(!previous){
  if(Array.isArray(input?.bangKiem))fresh.bangKiem=input.bangKiem;
  return normalizeDraft(fresh);
 }
 const old=normalizeDraft(previous);
 if(old.writer)fresh.writer=old.writer;
 const bySo=d=>new Map(d.banMoTa.muc.map(m=>[m.so,m.khoi]));
 const original=bySo(createDraft(old)), edited=bySo(old);
 const signature=k=>JSON.stringify(block({...k,daDuyet:false}));
 for(const m of fresh.banMoTa.muc){
  const before=edited.get(m.so), baseline=original.get(m.so);
  // Giữ cả mục đã chỉnh: không dùng vị trí khối để ghép nhầm đoạn, bảng hoặc hình.
  if(before.length!==baseline.length||before.some((k,i)=>signature(k)!==signature(baseline[i]))){
   m.khoi=before;
   continue;
  }
  const approved=new Set(before.filter(k=>k.daDuyet===true).map(signature));
  m.khoi.forEach(k=>{if(approved.has(signature(k)))k.daDuyet=true;});
 }
 fresh.bangKiem=Array.isArray(input?.bangKiem)?input.bangKiem:old.bangKiem;
 if(input?.phuLuc==null)fresh.phuLuc=old.phuLuc;
 return normalizeDraft(fresh);
}
export const exportJson=input=>JSON.stringify(normalizeDraft(input),null,2);
export function importJson(text){if(typeof text!=='string'||text.length>MAX)throw new RangeError('Tệp JSON không hợp lệ hoặc quá lớn');return normalizeDraft(JSON.parse(text.replace(/^\uFEFF/,'')));}
export function buildWritingPrompt(input){
 const d=normalizeDraft(input);return [
 'Gợi ý bản nháp sáng kiến Tin học tiểu học theo Mẫu 01 và 11 mục Mẫu 03 KH105. Phân biệt dự kiến với việc đã làm.',
 'Không tạo số liệu, trích dẫn, xác nhận, tên học sinh hoặc minh chứng. Mục thiếu giữ [CẦN SỐ LIỆU], [CHƯA XÁC NHẬN], [MINH CHỨNG BỔ SUNG].',
 'Viết theo từng mục và giữ riêng nội dung chờ duyệt. Không yêu cầu thông tin liên hệ hay chữ ký. Rà dữ liệu cá nhân trước khi chia sẻ yêu cầu.',
 'Tên đề tài: '+d.deTai.ten,...MAJOR_HEADINGS.map((s,i)=>(i+1)+'. '+s),
 ...d.phongVan.filter(q=>q.id!==10&&q.traLoi).map(q=>q.cauHoi+' '+q.traLoi)
 ].join('\n');
}
const KEY='xuong-sang-kien/v1/ban-nhap';
export function saveLocalDraft(draft,storage=globalThis.localStorage){storage.setItem(KEY,exportJson(draft));}
export function loadLocalDraft(storage=globalThis.localStorage){const data=storage.getItem(KEY);return data==null?null:importJson(data);}
export function clearLocalDraft(storage=globalThis.localStorage){storage.removeItem(KEY);}
