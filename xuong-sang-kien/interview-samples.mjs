import {chooseTopic} from './topic-bank.mjs';
/* Mẫu theo nội dung đề tài. Chỉ là phương án dự kiến (không tự xác nhận kết quả). */
export const INTERVIEW_SAMPLE_MARK='Mẫu dự kiến: ';
const INTERVIEW_SAMPLE_METRICS={
 python:['mức đúng của chương trình theo từng nhóm Test/Subtest','lỗi đọc dữ liệu, điều kiện biên và kiểu dữ liệu','thời gian soạn, rà đề và chấm thử'],
 scratch:['sự kiện, trạng thái ban đầu và hành vi kết thúc','khả năng giải thích, thử và sửa dự án Scratch','thời gian xử lý lỗi hoặc số ca kiểm đạt'],
 logic:['khả năng đọc ràng buộc, biểu diễn và lập luận','mức đếm đủ trường hợp, kiểm đáp án, tìm phản ví dụ','thời gian giải và mức tự hoàn thành nhiệm vụ'],
 safety:['khả năng nhận ra dấu hiệu rủi ro và dừng hành động','cách lý giải quyết định an toàn và tìm trợ giúp','mức vận dụng khi tình huống thay đổi'],
 ai:['mức nhận biết nội dung AI chưa kiểm chứng','khả năng kiểm nguồn và điều chỉnh học liệu','thời gian rà soát, số lỗi cần sửa'],
 games:['mức tham gia và hoàn thành nhiệm vụ học tập','khả năng giải thích lựa chọn trong trò chơi','kết quả câu kiểm tra ngắn sau hoạt động'],
 spreadsheet:['mức nhập dữ liệu, công thức và đọc bảng','khả năng truy nguyên lỗi tham chiếu hoặc tính toán','thời gian hoàn thành sản phẩm bảng tính'],
 text:['mức tổ chức bố cục và trình bày văn bản','khả năng tạo, chỉnh sửa và lưu sản phẩm số','mức tự hoàn thành nhiệm vụ trình bày'],
 offline:['khả năng mở học liệu và làm bài khi mất mạng','tình trạng máy, lưu tệp và phục hồi sản phẩm','thời gian chuẩn bị, ghi nhận và xử lý sự cố'],
 assessment:['số nhiệm vụ thực hành có tiêu chí rõ','khả năng tự giải thích, tìm và sửa lỗi','thời gian phản hồi, mức nhất quán đánh giá'],
 inclusion:['mức hoàn thành từng nhiệm vụ phân hóa','mức hỗ trợ cần thiết và khả năng tự thao tác','sự tiến bộ theo tiêu chí chung trước và sau'],
 resources:['mức phù hợp học liệu với mục tiêu tiết học','khả năng mở, dùng và sửa học liệu','thời gian chuẩn bị, khả năng dùng lại'],
 foundation:['mức sử dụng bàn phím, chuột và quản lý tệp','khả năng nhận biết và tự sửa lỗi thao tác','thời gian thực hiện nhiệm vụ thao tác máy']
};
export function lowerSampleStart(t){return t?t.charAt(0).toLocaleLowerCase('vi')+t.slice(1):t;}
export function sampleContext(title){
 const p=chooseTopic(String(title||''));
 const subject=p?lowerSampleStart(p.title):(String(title||'').trim()||'nhiệm vụ Tin học tiểu học');
 const measures=p?p.measures.map(m=>m.name):['xác định nhiệm vụ phù hợp','thiết kế học liệu và tổ chức thực hành','quan sát, phản hồi và điều chỉnh'];
 const m=INTERVIEW_SAMPLE_METRICS[p?.id]||['mức hoàn thành nhiệm vụ thực hành','khả năng giải thích, tự sửa lỗi','thời gian thực hiện và mức hỗ trợ'];
 return {p,subject,measures,m};
}
export function interviewSamples(title,id){
 const {p,subject,measures,m}=sampleContext(title);
 const option={
  1:[
   'Đối tượng dự kiến: học sinh tiểu học phù hợp với hoạt động '+subject+'. [CHƯA XÁC NHẬN: lớp, số học sinh và phạm vi áp dụng].',
   'Đối tượng dự kiến: giáo viên Tin học tổ chức hoạt động '+subject+'; học sinh tham gia thực hành theo nhiệm vụ. [CHƯA XÁC NHẬN: đơn vị và đối tượng thực tế].',
   'Có thể áp dụng cho nhóm học sinh cần củng cố hoặc luyện tập theo nội dung '+subject+'. [CHƯA XÁC NHẬN: nhóm, lớp và nơi thực hiện].'
  ],
  2:[
   'Vấn đề cần khảo sát là khó theo dõi '+m[0]+', vì vậy cần nhiệm vụ rõ tiêu chí và phản hồi phù hợp. [CHƯA XÁC NHẬN: mức độ khó khăn thực tế].',
   'Cần kiểm tra liệu '+m[1]+' có còn gây vướng mắc trong dạy học hay không; từ đó lựa chọn biện pháp khắc phục. [CHƯA XÁC NHẬN: quan sát ban đầu].',
   'Cần xem xét '+m[2]+' để xác định khâu còn tốn công. [CHƯA XÁC NHẬN: thực trạng tại đơn vị].'
  ],
  3:[
   'Dự kiến khảo sát bằng bài thực hành và phiếu quan sát '+m[0]+'. [CẦN SỐ LIỆU: kết quả trước khi áp dụng].',
   'Dự kiến lập nhật ký về '+m[2]+' và lưu điều kiện thực hiện. [CẦN SỐ LIỆU: thời gian/giá trị đo thực tế].',
   'Dự kiến thu sản phẩm học tập ẩn danh và phân loại '+m[1]+'. [CẦN SỐ LIỆU: số sản phẩm, loại lỗi và nguồn đo].'
  ],
  4:[
   'Cần đối chiếu cách làm hiện có với phương án '+measures[0]+'. [CHƯA XÁC NHẬN: tên, hạn chế của giải pháp đang áp dụng].',
   'Dự kiến khảo sát quy trình chuẩn bị học liệu, tổ chức thực hành và phản hồi để xác định điểm cần cải tiến liên quan '+subject+'. [CHƯA XÁC NHẬN: quy trình cũ thực tế].',
   'Cần so sánh các công cụ hoặc cách dạy từng dùng theo cùng tiêu chí '+m[0]+'. [CHƯA XÁC NHẬN: công cụ và hạn chế thực tế].'
  ],
  5:[
   'Biện pháp đề xuất: '+measures.map((x,i)=>(i+1)+') '+x).join('; ')+'. [CHƯA XÁC NHẬN: biện pháp đã thực hiện].',
   'Dự kiến '+lowerSampleStart(measures[0])+', tiếp theo '+lowerSampleStart(measures[1])+', sau đó thử trong nhiệm vụ phù hợp và ghi nhận kết quả theo '+m[0]+'. [CHƯA XÁC NHẬN: tiến trình thực tế].',
   'Dự kiến tổ chức một hoạt động minh họa '+subject+', phân hóa nhiệm vụ, cho học sinh tự kiểm sản phẩm, phản hồi theo '+m[1]+', rồi điều chỉnh học liệu. [CHƯA XÁC NHẬN: hoạt động đã diễn ra].'
  ],
  6:[
   'Dự kiến thử với một nhóm học sinh phù hợp trong hoạt động '+subject+'. [CHƯA XÁC NHẬN: ngày bắt đầu, địa điểm, thời lượng].',
   'Dự kiến triển khai theo các giai đoạn: khảo sát, thiết kế, dùng thử, đối chiếu và điều chỉnh. [CHƯA XÁC NHẬN: mốc thực tế từng giai đoạn].',
   'Thời điểm, đơn vị và phạm vi áp dụng chưa được ghi nhận. [CHƯA XÁC NHẬN: bổ sung ngày, nơi và thời gian đã áp dụng nếu có].'
  ],
  7:[
   'Điểm mới đề xuất là kết hợp '+lowerSampleStart(measures[0])+' với '+lowerSampleStart(measures[1])+' trong một quy trình. [CHƯA XÁC NHẬN: kết quả đối chiếu cách làm đã có].',
   'Dự kiến dùng '+m[0]+' để chọn hoạt động củng cố theo lỗi hoặc mức hỗ trợ, thay vì chỉ dựa vào kết quả cuối. [CHƯA XÁC NHẬN: tính mới tại đơn vị].',
   'Cần đối chiếu học liệu, cách tổ chức '+subject+' và tiêu chí phản hồi với giải pháp đã biết trước khi kết luận tính mới. [CHƯA XÁC NHẬN: đối chiếu thực tế].'
  ],
  8:[
   'Dự kiến so sánh '+m[0]+' trước và sau bằng nhiệm vụ tương đương. [CẦN SỐ LIỆU: giá trị trước, sau và mẫu số].',
   'Có thể ghi nhận thay đổi về '+m[2]+' bằng cùng cách đo ở hai lượt. [CẦN SỐ LIỆU: thời gian và kết quả thực tế].',
   'Chưa có dữ liệu để kết luận hiệu quả. Dự kiến đối chiếu '+m[1]+' và ghi rõ điều kiện học tập. [CẦN SỐ LIỆU: kết quả đã xác minh].'
  ],
  9:[
   'Minh chứng dự kiến: kế hoạch hoạt động '+subject+', học liệu/bài mẫu và sản phẩm thực hành đã ẩn danh. [MINH CHỨNG BỔ SUNG: tệp hoặc ảnh thật được phép sử dụng].',
   'Minh chứng dự kiến: phiếu quan sát '+m[0]+', bảng đối chiếu trước–sau và cách đo. [MINH CHỨNG BỔ SUNG: phiếu và số liệu đã thu].',
   'Minh chứng dự kiến: biên bản dùng thử, ảnh minh họa giao diện không chứa dữ liệu riêng và ý kiến đồng nghiệp. [MINH CHỨNG BỔ SUNG: tài liệu đã xác nhận].'
  ],
  10:[
   'Đề xuất chuyển giao học liệu và tiêu chí '+subject+' cho đồng nghiệp có điều kiện sử dụng phù hợp. [CHƯA XÁC NHẬN: tác giả, đơn vị/người áp dụng thử].',
   'Dữ liệu học sinh dự kiến được ẩn danh khi đưa vào hồ sơ; chỉ dùng minh chứng được phép. [CHƯA XÁC NHẬN: danh mục bảo mật và tác giả thực tế].',
   'Dự kiến đóng gói hướng dẫn sử dụng và nhiệm vụ mẫu '+subject+' để đồng nghiệp dùng thử. [CHƯA XÁC NHẬN: người tham gia, đồng tác giả hoặc thông tin bảo mật].'
  ]
 };
 return (option[id]||[]).map(t=>INTERVIEW_SAMPLE_MARK+t);
}
export function sectionSamples(title,number){
 const {p,subject,measures,m}=sampleContext(title);
 const map={
 '4':[
   INTERVIEW_SAMPLE_MARK+'[CHƯA XÁC NHẬN: tên, địa chỉ chủ đầu tư tạo ra sáng kiến, nếu có]. Không tự xác định chủ đầu tư từ tên đề tài.',
   INTERVIEW_SAMPLE_MARK+'Cần rà thông tin về nguồn lực, tổ chức/cá nhân đầu tư tạo ra sáng kiến. [CHƯA XÁC NHẬN: thông tin chủ đầu tư hoặc xác nhận không có].'
 ],
 '5':interviewSamples(title,6),
 '6.1':[
   INTERVIEW_SAMPLE_MARK+(p?.basis||('Tổ chức '+subject+' cần gắn mục tiêu học tập, nhiệm vụ thực hành và tiêu chí quan sát.')),
   INTERVIEW_SAMPLE_MARK+'Cơ sở của giải pháp là sử dụng hoạt động vừa sức, sản phẩm có thể kiểm tra và phản hồi dựa trên tiêu chí '+m[0]+'. [CHƯA XÁC NHẬN: tài liệu, căn cứ chuyên môn đã đối chiếu].'
 ],
 '6.2':interviewSamples(title,2),'6.3':interviewSamples(title,2).map((t,i)=>i===0?INTERVIEW_SAMPLE_MARK+'Nguyên nhân cần khảo sát: điều kiện tổ chức nhiệm vụ, mức hiểu yêu cầu và phản hồi liên quan '+m[1]+'. [CHƯA XÁC NHẬN: nguyên nhân thực tế].':t),
 '6.4':interviewSamples(title,3),'6.5':interviewSamples(title,2),'6.6':interviewSamples(title,4),
 '7.1':interviewSamples(title,6),'7.2':[
   INTERVIEW_SAMPLE_MARK+(p?.goal||('Mục tiêu là giúp học sinh thực hiện '+subject+' và tự kiểm được sản phẩm.')),
   INTERVIEW_SAMPLE_MARK+'Mục tiêu đề xuất: làm rõ tiêu chí '+m[0]+', tạo cơ hội thực hành và hỗ trợ sửa lỗi; đánh giá lại sau khi áp dụng.'
 ],'7.3':interviewSamples(title,5),'7.4':[
   INTERVIEW_SAMPLE_MARK+'Điều kiện cần có: học liệu phù hợp '+subject+', thiết bị/tệp mẫu, thời gian thực hành và tiêu chí đánh giá. [CHƯA XÁC NHẬN: nguồn lực hiện có].',
   INTERVIEW_SAMPLE_MARK+'Dự kiến kiểm thử học liệu trên máy đại diện trước khi tổ chức; chuẩn bị phương án thay thế khi mất mạng. [CHƯA XÁC NHẬN: điều kiện thực tế].'
 ],'7.5':interviewSamples(title,8),'8.1':interviewSamples(title,7),'8.2':interviewSamples(title,7),'8.3':interviewSamples(title,4),'8.4':interviewSamples(title,7),
 '9.1':interviewSamples(title,8),'9.2':interviewSamples(title,8),'9.3':interviewSamples(title,9),'9.4':interviewSamples(title,8),
 '10.1':interviewSamples(title,6),'10.2':interviewSamples(title,10),'10.3':interviewSamples(title,10),'10.4':interviewSamples(title,10),'11':[
   interviewSamples(title,10)[1],
   INTERVIEW_SAMPLE_MARK+'Dự kiến chỉ đưa học liệu và sản phẩm đã ẩn danh vào hồ sơ; không công khai khóa truy cập, dữ liệu chấm chưa công bố hoặc nội dung nhận diện. [CHƯA XÁC NHẬN: phạm vi thông tin bảo mật thực tế].'
 ]
 };
 return map[number]||[];
}

export function quickAppend(previous,next){
 const a=String(previous||'');const b=String(next||'').trim();
 if(!b||a.includes(b))return a;
 return a.trim()?a+'\n'+b:b;
}
