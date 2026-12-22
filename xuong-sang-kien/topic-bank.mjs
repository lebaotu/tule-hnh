// Ngân hàng nội dung tham khảo SKKN Tin học tiểu học; không xác nhận việc đã áp dụng hoặc số liệu.
export const TOPICS = Object.freeze([
  {
    "id": "python",
    "keywords": [
      "bảng a",
      "python",
      "tin học trẻ bảng a",
      "pyodide",
      "test/subtest",
      "chấm lập trình",
      "lập trình văn bản"
    ],
    "title": "Bồi dưỡng lập trình Python và kiểm thử chương trình",
    "basis": "Giải một bài toán bằng Python đòi hỏi người học diễn đạt được dữ liệu vào, kết quả ra và các bước biến đổi, thay vì chỉ ghi nhớ cú pháp. Học sinh tiểu học có thể tiếp cận thông qua bài toán gần gũi với số học, quy luật, đếm và tình huống giả lập. Việc phối hợp đề bài rõ ràng, ví dụ cụ thể và phản hồi từ nhiều ca kiểm thử giúp hình thành thói quen dự đoán, chạy thử, tìm nguyên nhân, sửa chương trình. Đây cũng là nền tảng thích hợp khi tổ chức bồi dưỡng Tin học trẻ Bảng A.",
    "problem": "Một vấn đề cần giải quyết khi bồi dưỡng là cân đối giữa số lượng bài luyện tập và khả năng chuẩn bị học liệu của giáo viên. Học sinh có thể viết chương trình cho đúng ví dụ nhưng chưa xét các trường hợp biên; ngược lại, phản hồi chỉ nêu sai mà không chỉ rõ dạng lỗi sẽ khó giúp các em tiến bộ. Cần xác định thực trạng này từ bài làm và thời gian soạn, chấm bài tại đơn vị.",
    "causes": "Những nguyên nhân cần khảo sát gồm sự chênh lệch kinh nghiệm của học sinh, độ khó đề chưa được phân tầng, chưa có bộ ca kiểm thử độc lập và điều kiện truy cập mạng không ổn định. Phản hồi quá chậm hoặc quá tổng quát cũng có thể làm đứt mạch thử và sửa. Giáo viên cần phân biệt lỗi hiểu đề, lỗi thuật toán và lỗi cú pháp trước khi chọn hỗ trợ.",
    "goal": "Giải pháp hướng tới hình thành quy trình giải bài toán có thể lặp lại: đọc đề, xác định dữ liệu, mô tả thuật toán bằng lời, viết chương trình, tự kiểm và hoàn thiện. Giáo viên có thể chọn nhiệm vụ đúng mức, tạo đề có cấu trúc nhất quán và phản hồi dựa trên kết quả thực hiện thay vì chỉ đếm số câu. Hệ thống bài tập và ca kiểm thử được tổ chức để hỗ trợ cả luyện tập lẫn bồi dưỡng nâng cao.",
    "measures": [
      {
        "name": "Xây dựng ngân hàng bài tập phân tầng theo năng lực",
        "idea": "Tổ chức các bài Python theo cơ chế tư duy và độ khó thay vì đổi số hoặc đổi tên ở những bài tương tự. Mỗi bài cần phát biểu ngắn gọn, ràng buộc phù hợp lứa tuổi, dữ liệu mẫu và lời giải thích kết quả.",
        "implementation": "Chia tiến trình từ nhập xuất, biểu thức, rẽ nhánh đến lặp, xử lý chuỗi và các bài phối hợp. Bài cơ bản tập trung một ý; bài khá có thêm một điều kiện; bài nâng cao đòi hỏi chọn cách giải hoặc xử lý trường hợp biên. Giáo viên đối chiếu lời giải mẫu với bộ dữ liệu gồm ví dụ, giá trị nhỏ nhất, giá trị lớn nhất theo giới hạn và trường hợp đặc biệt. Khi hai bài có cùng cơ chế giải, ưu tiên bài có ngữ cảnh rõ hơn.\n\nVí dụ minh họa, với bài tính tổng số bút theo các hộp, học sinh cần chỉ ra dữ liệu nào được đọc và phép tính nào được thực hiện. Ở mức vận dụng có thể thêm điều kiện khi một hộp chưa đầy hoặc yêu cầu lựa chọn cách phân chia. Với bài lặp, một tình huống đếm số phần tử thỏa điều kiện có thể dùng để phân biệt biến đếm với biến cộng dồn. Yêu cầu học sinh dự đoán kết quả cho bộ dữ liệu nhỏ, sau đó giải thích lý do biến thay đổi ở mỗi lượt. Cách thiết kế này giúp giáo viên phát hiện bài có cách giải lặp lại dù đổi hình thức.\n\nỞ khâu duyệt ngân hàng, từng đề cần được một người đọc độc lập về ngôn ngữ và một lượt kiểm kỹ thuật. Đề có nguyên tắc “nhỏ nhất” cần thử trường hợp sát đáp án; đề về chia hết cần rà trường hợp bằng không nếu miền giá trị cho phép. Kết quả đúng phải có duy nhất cách hiểu theo ràng buộc. Nếu có nhiều lời giải hợp lệ, chương trình chấm không được mặc định yêu cầu đúng một công thức. Cần lưu một bản đề đã duyệt để những lần sửa tiếp không làm mất ca kiểm thử của phiên trước.\n\nĐối với chủ đề Bảng A, quy mô của kho chỉ là thông tin về học liệu; số bài đã tạo không chứng minh số học sinh hiểu bài. Mỗi nhóm bài phải có mục tiêu luyện tập và lựa chọn cụ thể dựa trên lỗi học sinh. Khi bổ sung kho, ưu tiên cơ chế tư duy mới, chất lượng ví dụ, lời giải thích và giới hạn tính toán phù hợp hơn việc tăng nhanh số đầu đề.",
        "product": "Danh mục đề phân loại, bài mẫu, lời giải tham khảo, bộ kiểm thử và bảng kiểm chất lượng từng đề.",
        "conditions": "Có trình chạy Python và một nguồn bài tập đã rà; giáo viên xác định mức phù hợp từng nhóm, không dùng nội dung nâng cao vượt quá khả năng học sinh."
      },
      {
        "name": "Tích hợp soạn đề và phòng luyện tập",
        "idea": "Sử dụng cùng một cấu trúc bài toán cho khâu chuẩn bị đề và khâu làm bài. Tách thông tin công khai của đề khỏi dữ liệu chấm để giáo viên có thể giao bài mà không đưa lời giải hoặc ca kiểm kín cho học sinh.",
        "implementation": "Giáo viên chọn nội dung, độ khó và thời lượng, kiểm bản đề rồi phát tệp hoặc mã phòng nếu môi trường hỗ trợ. Học sinh đọc đề, dự đoán đầu ra, viết chương trình và chạy ca ví dụ trước khi lưu tệp bài làm. Với phòng máy không có Internet, chuẩn bị gói chạy cục bộ; trên một số máy, thử mở đề, chạy chương trình, lưu bài và chuyển tệp về máy giáo viên trước buổi học.\n\nVí dụ một buổi luyện có thể bắt đầu bằng bài đọc và dự đoán đầu ra, tiếp theo là bài viết chương trình ngắn, cuối buổi là bài tương đương cần tự kiểm. Giáo viên chiếu một ví dụ về đọc dữ liệu; học sinh diễn đạt bằng ngôn ngữ của mình, viết biểu thức hoặc vòng lặp, so đầu ra với dự đoán. Với nhóm chưa thực hiện độc lập, có thể phát tệp khởi đầu hoặc thẻ thao tác. Nhóm đã thành thạo làm ca có thêm ràng buộc. Không bắt buộc cả hai nhóm sử dụng cùng số dòng mã.\n\nỞ bước thử offline, giáo viên lấy cùng một tệp đề chạy trên máy đại diện, ngắt mạng trước khi mở trang, kiểm xem tài nguyên cục bộ có đủ hay không và chạy bài mẫu. Việc lưu tệp bài nộp phải có dấu hiệu rõ để người học biết tệp đã được tạo, đồng thời người nhận cần kiểm mở lại. Khi thiết bị thiếu trình chạy, nên chuẩn bị gói tương thích hoặc hoạt động dự đoán, mô tả cách giải trên giấy cho đến khi có máy, thay vì quy lỗi thiết bị thành lỗi kiến thức.\n\nKhi giao đề chính thức, cần phân biệt ca được cung cấp để học sinh tự thử và ca kín dùng để đánh giá. Bộ công cụ không thay thế quyết định giáo viên về thời lượng, độ khó và điều kiện được phép sử dụng trợ giúp. Đề phải được giữ nguyên theo phiên bản đã phát. Bảng đối chiếu người nhận và tệp bài nộp được đặt ở máy có quyền truy cập; tránh công khai mã định danh hoặc nội dung bài làm của học sinh.",
        "product": "Đề sử dụng được trên giấy hoặc máy, gói phòng luyện tập, tệp bài làm và hướng dẫn ngắn cho học sinh.",
        "conditions": "Máy tính có môi trường chạy tương thích, giáo viên kiểm quyền truy cập và sao lưu dữ liệu. Không yêu cầu học sinh đưa thông tin cá nhân lên dịch vụ công khai."
      },
      {
        "name": "Kiểm thử và phản hồi theo nhóm lỗi",
        "idea": "Chấm bằng nhiều ca kiểm thử và nhóm ca có trọng số khi phù hợp. Không đồng nhất việc chạy đúng ví dụ với việc giải đúng mọi dữ liệu hợp lệ.",
        "implementation": "Phân nhóm ca đơn giản, ca biên và ca phối hợp điều kiện. Khi đánh giá luyện tập, phân tích chương trình không chạy, sai kiểu dữ liệu, sai điều kiện, sai vòng lặp hoặc sai trường hợp đặc biệt. Yêu cầu học sinh chọn một ca không đạt, viết dự đoán rồi giải thích kết quả thực tế. Giáo viên có thể tổng hợp số ca đúng và loại lỗi, nhưng không dùng điểm tự động thay cho xem xét giải pháp nếu đề có yêu cầu khác.\n\nMột ví dụ kiểm thử là chương trình tính số đồ vật còn lại sau khi chia nhóm. Giá trị thông thường kiểm phép chia và phần dư; trường hợp số đồ vật nhỏ hơn kích thước nhóm kiểm chương trình có xử lý trường hợp không đủ nhóm hay không; số chia phải thuộc miền hợp lệ như đề đã quy định. Nếu kết quả sai, cần đối chiếu chạy thật và phép tính độc lập. Không thêm ca dữ liệu ngoài ràng buộc rồi trừ điểm học sinh.\n\nHệ thống phản hồi luyện tập có thể trình bày kết quả mong đợi và thực tế ở ca ví dụ. Học sinh giải thích sự khác nhau trước khi sửa, chẳng hạn biến tổng được đặt lại ở mỗi vòng lặp hoặc bỏ quên trường hợp phần dư bằng không. Một thay đổi có mục đích được thử lại với ca cũ và một ca mới. Giáo viên phân biệt việc học sinh tự sửa nhờ hiểu lỗi với việc chỉ thay mã bằng lời giải mẫu. Bản chương trình sau khi sửa nên lưu riêng để minh chứng quá trình.\n\nĐối với nhiệm vụ đánh giá có Test/Subtest, trước lúc sử dụng cần xác định sự liên hệ giữa nhóm kiểm và phần kiến thức tương ứng, cũng như cách quy điểm nếu nhóm có nhiều ca. Kết quả đáng ngờ, không chạy được hoặc thiếu điều kiện xác minh cần được rà lại chứ không tự động quyết định mức điểm theo giả thiết. Giáo viên có thể lưu thông tin mã đề, phiên bản bộ kiểm, trạng thái chạy và nhận xét ngắn để có căn cứ khi giải thích kết quả.",
        "product": "Bảng kết quả Test/Subtest, phiếu sửa lỗi, danh sách tình huống cần luyện bổ sung và các bài có giải thích.",
        "conditions": "Ca kiểm thử phải đúng đề, tránh tiết lộ dữ liệu kiểm kín trong phiên thi. Kiểm runtime thực tế và lưu phiên bản đề trước khi chấm chính thức."
      },
      {
        "name": "Tổ chức đánh giá trước và sau theo nhiệm vụ tương đương",
        "idea": "Đánh giá sự tiến bộ bằng nhiệm vụ có cùng yêu cầu tư duy, không lặp nguyên đề và không coi số lượng bài trên hệ thống là bằng chứng học tập.",
        "implementation": "Chọn một nhiệm vụ ban đầu và nhiệm vụ đối chiếu tương đương theo nhóm kỹ năng. Ghi theo tiêu chí hiểu dữ liệu vào ra, mô tả cách giải, chạy đúng ca ví dụ và sửa lỗi biên; ghi riêng thời gian giáo viên soạn đề, kiểm bài nếu muốn đánh giá hiệu quả công cụ. Phân tích những trường hợp không cải thiện để điều chỉnh ngân hàng và cách giao bài.\n\nVí dụ một nhiệm vụ đầu có thể yêu cầu duyệt dãy số và đếm phần tử đáp ứng điều kiện. Nhiệm vụ đối chiếu sẽ thay đổi ngữ cảnh và cách biểu diễn dữ liệu nhưng vẫn yêu cầu biến đếm cập nhật đúng. Không dùng nguyên xi dữ liệu mẫu của bài đã luyện. Khi chấm, các tiêu chí cần đo gồm hiểu điều kiện, xác định thao tác lặp, kiểm kết quả và giải thích trường hợp đặc biệt. Nếu học sinh chỉ làm được khi có hướng dẫn, ghi mức trợ giúp thay vì quy thành làm độc lập.\n\nĐể đánh giá tác dụng đối với giáo viên, có thể lập nhật ký bắt đầu từ lúc chuẩn bị một đề đến khi đối chiếu xong kết quả bài làm; chia bước soạn, kiểm đề, giao và thu tệp, kiểm thử và nhận xét. So sánh những đề tương đương về số nhiệm vụ và mức độ phức tạp, giữ thông tin về lỗi thiết bị hoặc thời gian gián đoạn để tránh quy lợi ích cho công cụ sai nguyên nhân. Không dùng thời gian ước tính làm số liệu báo cáo.\n\nViệc tổng hợp cần chỉ ra điểm còn hạn chế. Chẳng hạn, nếu bài kiểm thử chạy được nhưng học sinh không giải thích được thuật toán, cần bổ sung phần mô tả bằng lời hoặc sơ đồ. Nếu bài làm tốt mà công cụ gây chậm vì cấu hình máy, ưu tiên sửa quy trình hoặc dùng gói chạy nhẹ. Những bài có dữ liệu chưa thu được giữ trạng thái chưa xác nhận và được bổ sung sau khi có minh chứng.",
        "product": "Phiếu đối chiếu trước–sau, thời gian thao tác, sản phẩm ẩn danh và bản điều chỉnh nội dung theo lỗi thực tế.",
        "conditions": "Có tiêu chí thống nhất và điều kiện thực hiện tương đương, không lấy kết quả thi của nhóm này so trực tiếp với nhóm khác."
      },
      {
        "name": "Chuẩn hóa học liệu, phiên bản và quy trình bàn giao",
        "idea": "Một sáng kiến ứng dụng công nghệ cần có khả năng duy trì và sử dụng lại sau khi người xây dựng không trực tiếp vận hành. Cần tách kho đề, giao diện, môi trường chạy và quy trình chấm nhằm tránh một cập nhật thẩm mỹ làm thay đổi nội dung hoặc kết quả đánh giá.",
        "implementation": "Mỗi gói phát hành cần có danh mục phiên bản, hướng dẫn người soạn, hướng dẫn người làm và ít nhất một ca thử có kết quả đã biết. Khi bổ sung đề mới, kiểm lại các trường hợp cú pháp, dữ liệu vào ra và ca biên; khi thay giao diện, chạy lại luồng mở đề, viết chương trình, kiểm thử, xuất tệp. Tách bản dự phòng với bản đang phát hành để khôi phục nếu có lỗi.\n\nTrong điều kiện phòng học, tiêu chí tương thích cần gồm khả năng mở tài nguyên khi không có kết nối, độ rõ của giao diện trên máy cấu hình thực tế và phương thức thu bài. Chạy thử trên máy đại diện của đơn vị thay vì suy ra từ kết quả trên máy cá nhân. Tài liệu bàn giao mô tả chính xác cách mở gói, nơi lưu sản phẩm, dấu hiệu thành công và cách giải quyết lỗi thường gặp. Trường hợp chưa kiểm được trên thiết bị thật ghi rõ để không nhầm với khả năng đã xác minh.\n\nĐể bảo vệ học liệu, chỉ sao lưu nội dung và nguồn phù hợp quyền cấp phép; dữ liệu bài làm của học sinh được lưu theo quy trình đơn vị, không nhúng vào trang công khai. Khi đồng nghiệp thử một gói bài, yêu cầu họ tự mở tệp theo hướng dẫn rồi ghi trở ngại, cách khắc phục và phần chưa hiểu. Sửa hướng dẫn hoặc gói theo phản hồi, giữ nhật ký thay đổi và chọn đúng phiên bản đã thử để dùng trong tiết.",
        "product": "Bộ hướng dẫn cho giáo viên và học sinh, gói đề có phiên bản, phiếu rà tương thích và nhật ký bàn giao.",
        "conditions": "Giáo viên có quyền truy cập máy và tài nguyên cần thiết; chỉ chia sẻ tệp được phép và tiến hành kiểm định trên thiết bị thực trước triển khai rộng."
      }
    ],
    "novelty": "Giá trị đề xuất nằm ở sự liên thông giữa đề phân tầng, phòng làm bài, ca kiểm thử và vòng phản hồi sửa lỗi. Khác với cách chỉ tập hợp đề hoặc chỉ chấm đầu ra, quy trình gắn nội dung luyện tập với bằng chứng học sinh hiểu bài, đồng thời có thể triển khai theo điều kiện máy có mạng hoặc không mạng. Mức độ khác biệt tại trường phải được đối chiếu với công cụ đang sử dụng.",
    "effects": "Hiệu quả dự kiến thể hiện ở việc học sinh có thêm cơ hội thực hành có mục tiêu, biết phân tích ca không đạt, giáo viên thuận lợi hơn khi chuẩn bị và rà bài. Các chỉ báo phù hợp là tỉ lệ nhiệm vụ hoàn thành theo tiêu chí, số lỗi được tự sửa và thời gian thực tế cho một đề, một lượt kiểm bài; chưa thể kết luận mức tăng hoặc giảm khi chưa ghi số đo.",
    "scaling": "Có thể triển khai từ một nhóm bồi dưỡng, lưu ngân hàng, cấu trúc đề và bộ kiểm thử theo phiên bản rồi bàn giao cho giáo viên khác. Cần thử gói offline ở phòng Tin, ghi cấu hình tối thiểu và hướng dẫn chấm; chỉ mở rộng khi các nhiệm vụ và phản hồi phù hợp với từng khối học sinh."
  },
  {
    "id": "scratch",
    "keywords": [
      "scratch",
      "bảng d1",
      "lập trình khối",
      "kéo thả",
      "kịch bản",
      "nhân vật"
    ],
    "title": "Phát triển tư duy lập trình trực quan bằng Scratch",
    "basis": "Lập trình khối giúp người học quan sát trực tiếp quan hệ giữa lệnh và hành vi của nhân vật. Chuyển động, sự kiện, điều kiện và vòng lặp có thể gắn với câu chuyện, trò chơi hoặc mô phỏng gần gũi; vì vậy việc thiết kế nhiệm vụ nên hướng từ dự đoán hành vi đến tạo và sửa sản phẩm.",
    "problem": "Khi học theo thao tác mẫu, một số sản phẩm có thể có nhiều khối lệnh nhưng không chạy đúng yêu cầu; học sinh khó tìm lỗi khi nhiều nhân vật cùng hoạt động. Cần xem bài làm thực tế để xác định học sinh đang vướng ở kịch bản, sự kiện, điều kiện hay cách phối hợp.",
    "causes": "Cần khảo sát khả năng đọc yêu cầu, hiểu tọa độ, phân biệt thông điệp và thời điểm kích hoạt, điều kiện kiểm tra khi chạm vật thể. Đề bài thiếu tiêu chí hành vi cuối cùng cũng có thể khiến học sinh tập trung trang trí mà bỏ mục tiêu lập trình.",
    "goal": "Học sinh biết chia kịch bản thành các hành vi, lựa chọn lệnh, thử từng chức năng và giải thích sản phẩm. Giáo viên đánh giá theo kết quả chạy đúng và tiêu chí rõ, không hạn chế nhân vật hay cách dùng lệnh hợp lý khi đề không bắt buộc.",
    "measures": [
      {
        "name": "Tách kịch bản thành hành vi có thể quan sát",
        "idea": "Mỗi kịch bản yêu cầu một điểm bắt đầu, một chuỗi hành động và điều kiện kết thúc. Học sinh vẽ sơ đồ đơn giản trước khi ghép lệnh.",
        "implementation": "Cho học sinh mô tả ai làm gì khi sự kiện xảy ra, điều kiện nào làm thay đổi hành động. Dùng câu chuyện nhân vật di chuyển hoặc thu thập vật phẩm, thử từng phần bằng cờ xanh và sự kiện cần thiết. Chỉ sau khi hành vi đúng mới chỉnh hình nền và âm thanh.",
        "product": "Sơ đồ kịch bản, phiếu dự đoán hành vi và dự án chạy được từng phần.",
        "conditions": "Có Scratch chạy offline hoặc môi trường phù hợp, bộ hình minh họa được phép dùng."
      },
      {
        "name": "Luyện tập tăng dần và tự sửa lỗi",
        "idea": "Tạo nhiệm vụ từ sửa một lỗi đến phối hợp hai nhân vật và trạng thái trò chơi.",
        "implementation": "Cung cấp bản dự án ngắn chứa lỗi đặt vòng lặp, điều kiện chạm hoặc thông điệp. Học sinh dự đoán, quan sát và chỉ đổi một nhóm lệnh mỗi lần. Sau đó chuyển sang nhiệm vụ mới cùng nguyên lý, chẳng hạn phải dừng đúng khi chạm đích và thông báo nhân vật thắng nếu kịch bản yêu cầu.",
        "product": "Bản dự án trước–sau, phiếu ghi lỗi và giải thích cách sửa.",
        "conditions": "Thời lượng đủ cho học sinh thử, có bản dự án gốc để khôi phục."
      },
      {
        "name": "Chấm theo hành vi và tiêu chí có minh chứng",
        "idea": "Coi sản phẩm khi chạy là căn cứ chính; khối lệnh có mặt không bảo đảm đạt mục tiêu.",
        "implementation": "Lập phiếu chấm cho từng yêu cầu: trạng thái ban đầu, hành động chính, biến đếm, điều kiện thắng hoặc kết thúc. Thử cả sự kiện khởi chạy được cho phép như phím cách nếu đề không giới hạn, ghi tình huống cần chạy lại. Đối với tiêu chí chưa xảy ra, không suy đoán đã đạt chỉ vì thấy lệnh tương ứng.",
        "product": "Phiếu chấm theo trường hợp thử, dự án minh họa đã ẩn danh và nhận xét sửa lỗi.",
        "conditions": "Thống nhất quy tắc chấm trước khi sử dụng; phân biệt lỗi thực thi với lỗi chưa được xác minh."
      },
      {
        "name": "Thiết kế bài luyện chuyển giao theo ngữ cảnh",
        "idea": "Mỗi bài chuyển giao thay đổi tình huống nhưng giữ nguyên mục tiêu lập trình.",
        "implementation": "Từ một dự án nhân vật đi qua chướng ngại, chuyển sang câu chuyện thu gom vật phẩm hoặc đua đến đích. Học sinh tự chọn cách khởi chạy, xác định sự kiện và trạng thái cần đặt lại. Thử trường hợp nhân vật chưa đến đích, chạm nhầm đối tượng, hai nhân vật cùng gần đích; giáo viên trao đổi cách điều kiện được kiểm tra.",
        "product": "Bộ nhiệm vụ chuyển giao, nhật ký thử và tiêu chí dừng đúng.",
        "conditions": "Các bài có cùng yêu cầu tư duy nhưng không lặp nguyên kịch bản; mức độ phù hợp từng lớp."
      }
    ],
    "novelty": "Kịch bản, luyện sửa lỗi và đánh giá hành vi được gắn thành một quy trình nhất quán, tạo không gian cho nhiều cách lập trình hợp lệ. Điểm khác biệt so với cách chấm theo số lệnh cần kiểm chứng qua bài làm thật.",
    "effects": "Dự kiến học sinh giải thích rõ hơn cách lệnh điều khiển nhân vật và tự sửa được lỗi. Cần ghi tỉ lệ hành vi đạt, số lần sửa có căn cứ và tiêu chí kết thúc đúng trước và sau.",
    "scaling": "Bàn giao bộ dự án ngắn, phiếu thao tác, tiêu chí và bản Scratch offline; mở rộng theo từng khối với số nhân vật và điều kiện phù hợp."
  },
  {
    "id": "logic",
    "keywords": [
      "bảng m1",
      "toán logic",
      "logic",
      "tư duy logic",
      "suy luận",
      "tư duy thuật toán",
      "quy luật",
      "tư duy tính toán",
      "toán tư duy"
    ],
    "title": "Phát triển tư duy logic và giải quyết vấn đề",
    "basis": "Tư duy tính toán ở tiểu học phát triển khi học sinh biểu diễn được dữ kiện, tìm quy luật, chia nhỏ tình huống và kiểm tra lời giải. Bài toán không nhất thiết dùng máy tính; hoạt động thao tác trên sơ đồ, hình và bảng giúp người học giải thích thay vì chỉ chọn đáp án.",
    "problem": "Cần khắc phục cách luyện tập thiên về thay số hoặc đoán đáp án. Những câu có cùng dạng giải lặp nhiều lần có thể tạo cảm giác thành thạo nhưng chưa cho thấy khả năng nhận ra cách làm trong tình huống mới.",
    "causes": "Cần rà mức độ phong phú của bài tập, mức yêu cầu giải thích, sự cân đối giữa biểu diễn trực quan và tính toán, cùng những sai lầm do bỏ sót trường hợp hoặc hiểu từ khóa chưa đúng.",
    "goal": "Tạo hệ thống nhiệm vụ buộc học sinh có căn cứ cho lời giải, biết chọn sơ đồ, liệt kê, thử phản ví dụ và tự kiểm tính hợp lý. Giáo viên phân tầng theo số bước suy luận chứ không đơn thuần tăng số lớn.",
    "measures": [
      {
        "name": "Phân loại bài theo cơ chế suy luận",
        "idea": "Tập hợp các dạng cần cách nghĩ khác nhau như sắp xếp, điều kiện ràng buộc, quy luật hình và đếm trường hợp.",
        "implementation": "Mỗi cơ chế có một câu mẫu và câu chuyển ngữ cảnh khác biệt. Rà bài bằng cách giải thực sự để loại câu đổi số, đổi tên. Độ khó tăng từ một dẫn kiện đến phối hợp dẫn kiện hoặc cần chứng minh không còn trường hợp.",
        "product": "Ma trận dạng bài, câu hỏi phân tầng và lời giải chi tiết từng bước.",
        "conditions": "Ngôn ngữ vừa sức tiểu học, tránh công thức chưa học."
      },
      {
        "name": "Dùng biểu diễn trực quan để kiểm tra giả thiết",
        "idea": "Giúp học sinh chuyển câu chữ thành sơ đồ, vật thật hoặc bảng.",
        "implementation": "Cho học sinh khoanh dữ kiện, đánh dấu các trường hợp đã thử rồi so sánh hai cách giải. Trong bài ít nhất hoặc luôn đúng, yêu cầu giải thích vì sao trường hợp ít hơn hoặc ngoại lệ không thỏa. Bài hình học dùng lưới, cắt ghép hoặc hình minh họa trước khi viết kết luận.",
        "product": "Phiếu biểu diễn, lời giải có lập luận, danh sách lỗi suy luận phổ biến.",
        "conditions": "Có giấy nháp và hình minh họa rõ khi dùng máy chiếu hoặc in giấy."
      },
      {
        "name": "Tạo đề kiểm tra cân đối và đối chiếu tiến bộ",
        "idea": "Đo nhiều kiểu suy luận bằng nhiệm vụ tương đương trước–sau.",
        "implementation": "Lập ma trận chủ đề và độ khó, chọn câu hỏi khác nhau về cách giải. Giáo viên ghi nhận đáp án cùng chất lượng giải thích, dùng kết quả để xếp nhóm cần luyện. Tránh dùng lại nguyên câu đã tập làm bằng chứng khả năng chuyển tình huống.",
        "product": "Đề, đáp án giải thích, bảng đối chiếu từng kỹ năng.",
        "conditions": "Tiêu chí được thống nhất, thời lượng vừa sức và tránh đánh đố câu chữ."
      },
      {
        "name": "Tổ chức thảo luận và giải thích chiến lược",
        "idea": "Một đáp án đúng vẫn cần lập luận để đánh giá năng lực suy luận.",
        "implementation": "Trong một bài xếp lịch, mỗi nhóm ghi điều kiện và thử các vị trí khả thi, sau đó giải thích vì sao loại trường hợp. Với bài đếm, yêu cầu nhóm dùng bảng và nhóm khác dùng hình; đối chiếu chỗ đếm lặp. Giáo viên ghi câu hỏi giúp học sinh chuyển từ thử ngẫu nhiên sang lập kế hoạch.",
        "product": "Bản giải thích hai cách, phiếu nhóm và bảng lỗi lập luận.",
        "conditions": "Cho thời gian suy nghĩ cá nhân trước khi thảo luận, tránh lấy tốc độ thay kiến thức."
      }
    ],
    "novelty": "Kết hợp ngân hàng theo cơ chế suy luận với mô hình biểu diễn và minh chứng giải thích, hướng tới năng lực giải quyết vấn đề thay cho số lượng câu đã làm.",
    "effects": "Cần theo dõi tỉ lệ giải đúng có giải thích, số trường hợp bị bỏ sót và khả năng chọn sơ đồ phù hợp; chưa ghi mức cải thiện nếu chưa thu phiếu đối chiếu.",
    "scaling": "Có thể tái sử dụng ma trận chủ đề và phiếu biểu diễn khi bồi dưỡng các nhóm khác, giữ quy tắc không lặp cơ chế và giới hạn độ khó theo lứa tuổi."
  },
  {
    "id": "safety",
    "keywords": [
      "an toàn số",
      "công dân số",
      "an toàn mạng",
      "bảo mật",
      "lừa đảo",
      "mật khẩu",
      "quyền riêng tư",
      "internet an toàn",
      "ứng xử số"
    ],
    "title": "Bồi dưỡng kỹ năng an toàn và ứng xử trên môi trường số",
    "basis": "Hoạt động trên môi trường số đòi hỏi người học biết bảo vệ dữ liệu cá nhân, nhận diện nội dung đáng ngờ và giao tiếp tôn trọng. Với lứa tuổi tiểu học, nguyên tắc trừu tượng cần chuyển thành lựa chọn cụ thể trong tình huống và biết tìm người lớn hỗ trợ.",
    "problem": "Học sinh có thể thuộc các lời nhắc an toàn nhưng chưa biết hành động khi gặp đường dẫn lạ, lời đề nghị cung cấp thông tin, nội dung làm các em khó chịu hoặc mâu thuẫn trong giao tiếp trực tuyến. Cần rà qua tình huống giả định để tránh thu dữ liệu cá nhân thật.",
    "causes": "Những nguyên nhân có thể gồm nhận diện dấu hiệu rủi ro chưa rõ, nhóm học sinh có mức trải nghiệm khác nhau và việc nhắc quy tắc thiếu thực hành. Cần xác nhận thông qua câu trả lời và quan sát hoạt động giả định.",
    "goal": "Học sinh lựa chọn được cách dừng, suy xét, bảo vệ thông tin và báo cho người lớn tin cậy; biết kiểm chứng trước khi chia sẻ và tôn trọng người khác. Giáo viên có bộ tình huống có thể đánh giá bằng hành vi và giải thích.",
    "measures": [
      {
        "name": "Xây dựng tình huống số gần gũi",
        "idea": "Dùng ảnh, câu chuyện và hội thoại giả định để học sinh nhận diện dấu hiệu, không đưa tới trang nguy hiểm thật.",
        "implementation": "Đặt câu hỏi về lời nhắn xin mật khẩu, phần thưởng không rõ nguồn hoặc ảnh bạn bè chưa được đồng ý chia sẻ. Học sinh chọn hành động, giải thích hậu quả và nghe phản hồi. Giáo viên làm rõ việc không nhấn liên kết, không cung cấp thông tin, lưu ý báo người lớn.",
        "product": "Bộ thẻ tình huống có đáp án giải thích và phiếu nhận diện dấu hiệu.",
        "conditions": "Tình huống ẩn danh, không thu mật khẩu hay thông tin gia đình thật."
      },
      {
        "name": "Thực hành quy trình kiểm chứng và ứng xử",
        "idea": "Biến nguyên tắc thành vài bước dễ nhớ và thực hành được.",
        "implementation": "Nhóm học sinh đọc nguồn giả định, tìm tên người gửi, mục đích và dấu hiệu đáng ngờ; phân biệt kiểm chứng với chuyển tiếp. Đóng vai người gửi và người nhận trong tình huống giao tiếp thiếu lịch sự, tập diễn đạt từ chối và nhờ người lớn trợ giúp.",
        "product": "Thẻ quy trình, kịch bản đóng vai và bài tập lựa chọn hành động.",
        "conditions": "Giáo viên điều phối, không để học sinh công khai sự cố riêng trước lớp."
      },
      {
        "name": "Theo dõi sự chuyển giao kỹ năng",
        "idea": "Đánh giá bằng tình huống mới chứ không chỉ hỏi thuộc lòng quy tắc.",
        "implementation": "Dùng cặp tình huống trước và sau tương đương, ghi học sinh có nhận diện rủi ro, chọn hành động an toàn và nêu lý do hay không. Với câu trả lời chưa phù hợp, cho thử tình huống khác và sửa hiểu lầm; trao đổi với phụ huynh bằng hướng dẫn chung nếu cần.",
        "product": "Phiếu tiêu chí, kết quả ẩn danh và nội dung nhắc lại.",
        "conditions": "Không ghi thông tin nhạy cảm; quy trình thông báo sự cố của trường cần được xác nhận."
      },
      {
        "name": "Phối hợp hướng dẫn giữa lớp và gia đình",
        "idea": "Quy tắc an toàn cần được áp dụng nhất quán ngoài giờ học.",
        "implementation": "Biên soạn thẻ nhắc ngắn về thông tin riêng tư, quyền chia sẻ và cách báo người lớn. Tổ chức hoạt động giả định về tài khoản hoặc thiết bị dùng chung, yêu cầu học sinh xác định người lớn tin cậy. Với sự cố thật, giáo viên thực hiện theo quy trình trường đã xác nhận và trao đổi riêng.",
        "product": "Thẻ hướng dẫn gia đình và bộ tình huống củng cố.",
        "conditions": "Không yêu cầu phụ huynh cung cấp ảnh màn hình tài khoản hoặc mật khẩu."
      }
    ],
    "novelty": "Chuyển từ nhắc quy tắc sang thực hành lựa chọn, giải thích và tìm trợ giúp trong tình huống mới. Sản phẩm có thể dạy cả trên máy chiếu, không buộc học sinh dùng thiết bị cá nhân.",
    "effects": "Chỉ báo dự kiến là nhận diện dấu hiệu, hành động an toàn và lý do phù hợp; chưa kết luận số vụ việc giảm nếu không có số liệu đáng tin cậy.",
    "scaling": "Bàn giao bộ thẻ tình huống và hướng dẫn thảo luận cho giáo viên; rà tình huống định kỳ theo trải nghiệm thực tế mà không lưu dữ liệu cá nhân."
  },
  {
    "id": "ai",
    "keywords": [
      "trí tuệ nhân tạo",
      "chatgpt",
      "ai tạo sinh",
      "ứng dụng ai",
      "công cụ ai",
      "gemini",
      "prompt"
    ],
    "title": "Sử dụng trí tuệ nhân tạo có kiểm chứng trong dạy học",
    "basis": "Công cụ trí tuệ nhân tạo có thể trợ giúp giáo viên đề xuất ví dụ, câu hỏi và phương án diễn đạt, nhưng kết quả sinh tự động không bảo đảm chính xác. Học sinh tiểu học cần được hình thành thói quen kiểm chứng, phân biệt sản phẩm của mình với nội dung hỗ trợ và bảo vệ thông tin cá nhân.",
    "problem": "Cần xử lý khả năng học liệu sinh tự động sai, quá khó, thiếu nguồn hoặc được dùng thay cho suy nghĩ của người học. Việc sử dụng công cụ không có quy trình rà khiến giáo viên khó xác định bản nào đã được kiểm.",
    "causes": "Cần khảo sát cách lựa chọn câu hỏi, nguồn đối chiếu, phương thức tổ chức và khả năng phân biệt thông tin chắc chắn với đề xuất của hệ thống. Hạn chế kết nối hoặc khác biệt tài khoản cũng ảnh hưởng triển khai.",
    "goal": "Thiết lập quy trình giáo viên chuẩn bị học liệu bằng AI, kiểm nội dung, tổ chức hoạt động và đánh giá năng lực thật. Khi minh họa AI cho học sinh, yêu cầu các em nhận biết rằng câu trả lời vẫn cần đối chiếu.",
    "measures": [
      {
        "name": "Thiết kế yêu cầu sinh học liệu gắn mục tiêu",
        "idea": "Giáo viên mô tả mục tiêu, trình độ, thời lượng và dạng sản phẩm mong muốn thay vì yêu cầu tạo chung chung.",
        "implementation": "Dùng yêu cầu rõ để xây phương án hoạt động, ví dụ và câu hỏi. Không đưa thông tin học sinh, bài kiểm tra kín hoặc dữ liệu cá nhân lên dịch vụ. Tách nội dung để xem xét, mô phỏng thử đáp án và sửa từ ngữ trước khi dùng.",
        "product": "Bộ yêu cầu mẫu, bản học liệu gốc và bản đã duyệt.",
        "conditions": "Có công cụ được đơn vị cho phép; giáo viên chịu trách nhiệm về nội dung cuối."
      },
      {
        "name": "Xây dựng vòng kiểm chứng và phản hồi",
        "idea": "Mỗi học liệu cần kiểm độ đúng, độ khó, nguồn và khả năng thực hiện.",
        "implementation": "Đối chiếu với học liệu môn học, tính lại bài có số liệu, chạy thử chương trình nếu có, loại nội dung bịa nguồn. Dùng lớp minh họa cách tìm lỗi trong câu trả lời máy và viết lại bằng hiểu biết của học sinh; không đánh giá dựa trên nội dung sao chép.",
        "product": "Phiếu kiểm học liệu, ví dụ có chú thích và bài tập kiểm chứng.",
        "conditions": "Mọi dẫn chứng cần nguồn xác nhận; nội dung sinh tự động được rà trước khi chiếu."
      },
      {
        "name": "Đánh giá giá trị hỗ trợ không thay năng lực học sinh",
        "idea": "Tách lợi ích chuẩn bị của giáo viên khỏi kết quả học tập.",
        "implementation": "Ghi thời lượng chuẩn bị và sửa học liệu trong các nhiệm vụ tương đương, đồng thời đánh giá bài làm độc lập của học sinh theo cùng tiêu chí. Nếu AI làm tăng khối lượng kiểm tra hoặc gây hiểu nhầm, chỉnh yêu cầu hoặc bỏ nội dung đó.",
        "product": "Bảng thời gian trước–sau, phiếu đánh giá ẩn danh và danh mục lỗi.",
        "conditions": "Không xem số câu trả lời AI hay thời gian sử dụng là minh chứng chất lượng."
      },
      {
        "name": "Duy trì kho học liệu đã duyệt",
        "idea": "Giảm nguy cơ lặp lại nội dung lỗi bằng quản lý phiên bản.",
        "implementation": "Lưu riêng câu yêu cầu, kết quả ban đầu và học liệu đã đối chiếu; ghi công cụ, thời điểm, nội dung chỉnh sửa. Khi tái sử dụng, kiểm tra điều kiện hiện tại, nguồn, dạng bài và thiết bị; không lấy phiên bản máy sinh chưa duyệt làm nội dung chính thức.",
        "product": "Danh mục học liệu đã duyệt và nhật ký kiểm chứng.",
        "conditions": "Chỉ lưu thông tin cần thiết, không lưu lịch sử chứa thông tin học sinh."
      }
    ],
    "novelty": "Quy trình đưa AI vào vai trò hỗ trợ tạo học liệu có kiểm soát, giữ quyền quyết định và kiểm chứng ở giáo viên, đồng thời đánh giá bằng nhiệm vụ học tập độc lập.",
    "effects": "Dự kiến cải thiện khả năng chuẩn bị và đa dạng học liệu; cần ghi thời gian thực, tỷ lệ nội dung phải sửa và kết quả bài học, không tự suy ra lợi ích.",
    "scaling": "Chia sẻ mẫu yêu cầu, phiếu rà và học liệu đã duyệt, chuẩn bị bản tải offline nếu không có mạng; khi công cụ đổi cần kiểm lại hành vi và quyền truy cập."
  },
  {
    "id": "games",
    "keywords": [
      "trò chơi",
      "game",
      "gamification",
      "sân chơi",
      "đố vui",
      "học qua chơi",
      "trò chơi hóa"
    ],
    "title": "Tổ chức học tập thông qua trò chơi trực quan",
    "basis": "Trò chơi có thể tăng cơ hội tham gia khi mỗi lượt chơi gắn với mục tiêu kiến thức và phản hồi. Hoạt động hiệu quả cần giúp học sinh giải thích lựa chọn, sửa hiểu sai và vận dụng sau trò chơi, thay vì chỉ tính điểm thắng thua.",
    "problem": "Cần khắc phục việc trò chơi chiếm thời gian, khó đảm bảo mọi học sinh tham gia hoặc câu hỏi chỉ luyện nhớ. Điều kiện phòng học và số thiết bị cũng có thể hạn chế mô hình từng học sinh dùng điện thoại.",
    "causes": "Cần khảo sát mối liên hệ giữa câu hỏi với mục tiêu tiết dạy, thời gian chuyển lượt, mức tham gia của nhóm và cơ hội giải thích đáp án. Thiếu kiểm tra ngắn sau chơi có thể làm giáo viên khó đo hiệu quả.",
    "goal": "Thiết kế trò chơi ngắn, trực quan, giáo viên điều khiển qua máy chiếu, học sinh trao đổi và phản hồi theo lượt. Mỗi hoạt động kết thúc bằng vận dụng hoặc câu kiểm tra gắn mục tiêu.",
    "measures": [
      {
        "name": "Chọn nội dung và hình thức gắn yêu cầu học",
        "idea": "Mỗi câu hoặc lượt chơi nhằm giải quyết một điểm kiến thức cụ thể.",
        "implementation": "Xây ma trận mục tiêu, chọn câu hỏi dự đoán, nhận diện hoặc giải thích thao tác. Viết phản hồi lý do đúng/sai, tránh dùng thời gian và điểm số thay tiêu chí hiểu bài. Thiết kế lượt ngắn, chữ lớn và không phụ thuộc điện thoại cá nhân.",
        "product": "Kịch bản trò chơi, bộ câu hỏi, đáp án có giải thích.",
        "conditions": "Có bản trình chiếu hoặc gói offline; giáo viên kiểm lỗi trước tiết."
      },
      {
        "name": "Tổ chức tương tác lớp học công bằng",
        "idea": "Giáo viên điều phối để nhiều em có cơ hội nêu ý kiến.",
        "implementation": "Chia lớp theo nhóm, cho thời gian suy nghĩ trước khi biểu quyết, đổi người giải thích ở các lượt. Sau đáp án, hỏi vì sao phương án khác chưa phù hợp. Khi thời gian ít, giảm số câu nhưng vẫn giữ lượt phản hồi.",
        "product": "Phiếu điều phối, bản ghi các tình huống sai cần nhắc lại.",
        "conditions": "Không công khai xếp hạng cá nhân gây áp lực; dùng thiết bị giáo viên nếu thiếu máy."
      },
      {
        "name": "Kiểm tra vận dụng sau trò chơi",
        "idea": "Đo hiểu bài bằng nhiệm vụ riêng, không chỉ dựa điểm trò chơi.",
        "implementation": "Cuối hoạt động, cho một hoặc hai câu ngắn tương đương mục tiêu; nếu nhiều em chọn sai, dùng ví dụ khác để giải thích lại. Ghi nhận thời gian và kết quả để chỉnh độ khó hoặc luật chơi ở tiết sau.",
        "product": "Phiếu cuối tiết và bảng phân tích ngắn.",
        "conditions": "Cùng tiêu chí khi so sánh kết quả trước–sau; không công bố số liệu chưa thu."
      },
      {
        "name": "Thiết kế luật chơi thích ứng thời lượng và thiết bị",
        "idea": "Luật chơi cần phục vụ lớp học và không phụ thuộc cơ chế thưởng phức tạp.",
        "implementation": "Tạo bản điều phối với số lượt có thể thay đổi, nút quay lại, điều khiển âm thanh và dừng giữa chừng. Giáo viên thử trên máy chiếu, chuẩn bị thẻ giấy tương ứng nếu trình duyệt không chạy. Khi câu hỏi khó, tăng thời gian suy nghĩ thay vì bỏ phản hồi.",
        "product": "Gói trò chơi có chế độ rút gọn và phương án giấy.",
        "conditions": "Kiểm độ đọc trên máy chiếu và điều kiện máy lớp."
      }
    ],
    "novelty": "Trò chơi được thiết kế như một công cụ dạy học có vòng phản hồi và kiểm tra vận dụng, phù hợp tổ chức trên máy chiếu thay cho phụ thuộc thiết bị cá nhân.",
    "effects": "Dự kiến tăng cơ hội trao đổi và phát hiện hiểu sai; cần quan sát mức tham gia và kết quả nhiệm vụ sau chơi.",
    "scaling": "Bàn giao kịch bản, câu hỏi và quy tắc đổi lượt để giáo viên chỉnh theo bài học, giữ gói offline phù hợp thiết bị."
  },
  {
    "id": "spreadsheet",
    "keywords": [
      "bảng tính",
      "excel",
      "spreadsheet",
      "công thức",
      "số liệu bảng",
      "tính toán bảng"
    ],
    "title": "Nâng cao kỹ năng bảng tính qua nhiệm vụ thực tế",
    "basis": "Bảng tính giúp học sinh tổ chức dữ liệu theo hàng, cột, tính toán và kiểm tra mối liên hệ giữa các ô. Tình huống gần gũi như thống kê đồ dùng hoặc số lượng sách có thể giúp phân biệt dữ liệu gốc, phép tính và kết quả.",
    "problem": "Học sinh có thể nhập đúng giá trị nhưng chưa hiểu tham chiếu ô, kéo công thức hoặc kiểm tra tổng khi dữ liệu thay đổi. Cần đánh giá thao tác và kết quả trên bảng nhỏ thay vì yêu cầu thuộc tên lệnh.",
    "causes": "Cần rà khả năng xác định vùng dữ liệu, hiểu địa chỉ ô, phân biệt nhập số với công thức, và thói quen rà lại bảng sau chỉnh sửa.",
    "goal": "Học sinh tạo bảng rõ ràng, lựa chọn công thức vừa sức, kiểm kết quả khi chỉnh dữ liệu và trình bày thông tin dễ đọc.",
    "measures": [
      {
        "name": "Dùng tình huống dữ liệu nhỏ",
        "idea": "Mỗi bảng có câu hỏi thực tế và một cấu trúc vừa sức.",
        "implementation": "Cho học sinh lập bảng theo hàng và cột, nhập dữ liệu giả định không có thông tin riêng tư. Hỏi ô nào cần dùng cho phép tính và vì sao, rồi so sánh với tính tay một vài giá trị.",
        "product": "Bảng dữ liệu mẫu và phiếu xác định ô.",
        "conditions": "Có phần mềm bảng tính phổ biến, ví dụ không phụ thuộc dịch vụ trực tuyến."
      },
      {
        "name": "Luyện công thức và sửa lỗi",
        "idea": "Hiểu công thức qua thay đổi dữ liệu thay vì sao chép một kết quả.",
        "implementation": "Yêu cầu nhập công thức đơn giản, dự đoán kết quả khi đổi giá trị, tìm lỗi sai vùng và sai tham chiếu. Học sinh tự xác minh một tổng nhỏ, điều chỉnh rồi giải thích sự khác biệt.",
        "product": "Bảng có công thức và phiếu sửa lỗi.",
        "conditions": "Chỉ dùng hàm phù hợp bài học, chuẩn bị tệp gốc để khôi phục."
      },
      {
        "name": "Đánh giá qua sản phẩm và trình bày",
        "idea": "Chấm bảng theo tính chính xác, cách tổ chức và khả năng cập nhật.",
        "implementation": "Giao nhiệm vụ tương đương với dữ liệu mới. Kiểm tiêu đề cột, công thức, kết quả sau đổi dữ liệu và lựa chọn định dạng hoặc biểu đồ khi thích hợp. Nhận xét điểm cần chỉnh và cho làm lại.",
        "product": "Bảng sản phẩm, tiêu chí chấm và sản phẩm đối chiếu.",
        "conditions": "Các nhiệm vụ có độ khó tương đương; không sử dụng số liệu cá nhân nhạy cảm."
      },
      {
        "name": "Ứng dụng bảng tính vào tình huống thay đổi dữ liệu",
        "idea": "Nhiệm vụ cần kiểm khả năng cập nhật, không chỉ một kết quả tĩnh.",
        "implementation": "Tạo bảng số lượng sách theo nhóm với dữ liệu giả định; cho học sinh chỉnh một dòng, dự đoán tổng thay đổi và đối chiếu công thức. Bài mở rộng yêu cầu xác định dòng thiếu hoặc tính nhầm, ghi rõ bước kiểm; bài cơ bản dùng bảng nhỏ có hình định vị ô.",
        "product": "Tệp bảng tính động, bảng dự đoán và phiếu tự kiểm.",
        "conditions": "Chọn dữ liệu giả định trong phạm vi số học đã học."
      }
    ],
    "novelty": "Học sinh dùng bảng tính như mô hình dữ liệu có thể cập nhật và kiểm chứng, không chỉ biến một bảng mẫu thành hình thức đẹp.",
    "effects": "Cần đo số công thức hoạt động đúng, khả năng xác định vùng và kết quả sau đổi dữ liệu; không tự ghi số cải thiện.",
    "scaling": "Chia sẻ tệp mẫu trống, phiếu nhiệm vụ và tiêu chí; điều chỉnh công thức và số hàng theo khối học."
  },
  {
    "id": "text",
    "keywords": [
      "soạn thảo",
      "văn bản",
      "word",
      "trình chiếu",
      "powerpoint",
      "slide",
      "bài trình chiếu"
    ],
    "title": "Rèn kỹ năng tạo sản phẩm số có bố cục",
    "basis": "Soạn thảo và trình chiếu hỗ trợ học sinh diễn đạt thông tin có cấu trúc. Năng lực không chỉ là bấm đúng nút mà gồm lựa chọn nội dung, sắp xếp, định dạng hợp lý, lưu và kiểm tra sản phẩm.",
    "problem": "Học sinh có thể sao chép nội dung dài, sử dụng màu và kiểu chữ chưa phù hợp hoặc quên lưu đúng vị trí. Cần quan sát sản phẩm để phân biệt lỗi thao tác với lỗi tổ chức thông tin.",
    "causes": "Cần xem học sinh đã hiểu yêu cầu người đọc chưa, biết chọn kiểu tiêu đề, đoạn văn, hình minh họa và cách đặt tên tệp chưa. Nếu hoạt động làm theo mẫu quá cứng, khả năng tự xây sản phẩm mới có thể hạn chế.",
    "goal": "Học sinh tạo được tài liệu hoặc bài trình chiếu ngắn, thông tin rõ, hình phù hợp, bố cục nhất quán và lưu đúng định dạng; giáo viên đánh giá bằng sản phẩm thực tế.",
    "measures": [
      {
        "name": "Dạy thiết kế nội dung trước thao tác",
        "idea": "Viết dàn nội dung ngắn và chọn cấu trúc trước khi mở công cụ.",
        "implementation": "Cho học sinh xác định thông tin chính, thứ tự trình bày và người đọc. So hai sản phẩm minh họa để nhận biết chữ dễ đọc, khoảng cách và hình có liên quan. Sau đó thiết kế sản phẩm từ nội dung tự viết hoặc tài nguyên được phép.",
        "product": "Phiếu bố cục và sản phẩm mẫu có chú thích.",
        "conditions": "Tài nguyên hình ảnh có quyền sử dụng, nội dung không lộ thông tin cá nhân."
      },
      {
        "name": "Tạo nhiệm vụ thực hành theo mức",
        "idea": "Tăng dần từ chỉnh một đoạn đến xây tài liệu hoặc bài trình chiếu hoàn chỉnh.",
        "implementation": "Học sinh định dạng tiêu đề, đoạn, ảnh, kiểm kích thước và lề hoặc khuôn slide. Thực hành lưu tên tệp đúng quy tắc và mở lại; đổi nội dung để kiểm khả năng thao tác độc lập thay vì chép mẫu.",
        "product": "Tệp sản phẩm và phiếu tự kiểm trước nộp.",
        "conditions": "Máy có phần mềm tương thích; lưu cả bản làm việc khi cần."
      },
      {
        "name": "Phản hồi theo tiêu chí người đọc",
        "idea": "Mỗi nhận xét chỉ rõ tác động của lựa chọn trình bày.",
        "implementation": "Đánh giá thông tin đầy đủ, thứ tự logic, độ dễ đọc, hình phù hợp và khả năng mở tệp. Cho học sinh chỉnh một điểm sau nhận xét rồi giải thích lựa chọn. Ghi kết quả theo tiêu chí để điều chỉnh bài sau.",
        "product": "Phiếu đánh giá, phiên bản trước và sau chỉnh sửa.",
        "conditions": "Không yêu cầu hiệu ứng phức tạp vượt thời lượng và cấu hình phòng máy."
      },
      {
        "name": "Chuẩn hóa vòng lưu, trao đổi và chỉnh sửa tệp",
        "idea": "Quản lý tệp là một phần của nhiệm vụ sản phẩm số.",
        "implementation": "Yêu cầu học sinh lưu bản nháp theo quy tắc đơn giản, mở lại kiểm nội dung và lưu bản sửa. Khi nhận góp ý, chỉ đổi các điểm có lý do liên quan người đọc. Giáo viên rà đường dẫn, bản cuối và khả năng mở trên phần mềm phòng máy.",
        "product": "Bộ tệp mẫu, bản nháp và bản hoàn thiện, phiếu giao nộp.",
        "conditions": "Không yêu cầu gửi qua mạng nếu thiết bị không có kết nối."
      }
    ],
    "novelty": "Kết hợp thiết kế thông tin, kỹ năng thao tác và tự kiểm tệp trong một nhiệm vụ thực tế, hướng người học tới khả năng tạo sản phẩm độc lập.",
    "effects": "Cần đánh giá độ rõ nội dung, số tiêu chí trình bày đạt và khả năng lưu mở đúng tệp, không suy từ số hiệu ứng trang trí.",
    "scaling": "Bàn giao mẫu, phiếu tiêu chí và tài nguyên được phép; cập nhật hướng dẫn theo phần mềm của phòng máy."
  },
  {
    "id": "offline",
    "keywords": [
      "phòng tin",
      "phòng máy",
      "offline",
      "không internet",
      "quản lý máy",
      "quản lí máy",
      "sổ tay phòng",
      "học ngoại tuyến",
      "thiết bị phòng"
    ],
    "title": "Tổ chức dạy học và quản lý phòng Tin thiếu kết nối",
    "basis": "Tiết thực hành cần thiết bị ổn định, học liệu sẵn có và quy trình lưu bài rõ. Trong môi trường thiếu Internet, thiết kế offline ngay từ đầu giúp giảm phụ thuộc vào đăng nhập, tải tài nguyên và dịch vụ bên ngoài.",
    "problem": "Các thao tác mở bài, phục hồi tệp, tìm tài nguyên hoặc xử lý máy lỗi có thể tiêu tốn thời gian học. Cần ghi nhận nguyên nhân và thời gian thực tế trong phòng Tin, thay vì quy tất cả gián đoạn cho mạng.",
    "causes": "Cần khảo sát cấu hình và phần mềm trên máy, quyền ghi tệp, vị trí lưu, ổn định nguồn điện và khả năng chuẩn bị gói bài. Sự thiếu nhất quán khi đặt tên hoặc thu bài cũng có thể gây thất lạc.",
    "goal": "Chuẩn hóa quy trình chuẩn bị, học thực hành, thu bài và phục hồi khi có lỗi, bảo đảm học liệu sử dụng được cả khi ngắt mạng và không yêu cầu học sinh mang thiết bị cá nhân.",
    "measures": [
      {
        "name": "Kiểm kê điều kiện tối thiểu và tạo gói bài offline",
        "idea": "Dạy học dựa vào điều kiện thiết bị thực có, không giả định các máy đồng nhất.",
        "implementation": "Lập bảng phần mềm, phiên bản và nhóm máy. Tạo gói bài gồm tệp nội dung, hình ảnh, hướng dẫn ngắn; chạy thử trên ít nhất một nhóm máy cấu hình điển hình trước tiết. Nếu có trình chạy trên trình duyệt, thử ngắt mạng và kiểm đường dẫn nội bộ.",
        "product": "Danh mục máy, gói bài cục bộ và phiếu kiểm chạy thử.",
        "conditions": "Giáo viên có quyền chuẩn bị tài nguyên, sao lưu trước khi thay đổi phần mềm."
      },
      {
        "name": "Chuẩn hóa mở, lưu và thu bài",
        "idea": "Quy tắc đơn giản giúp học sinh dành thời gian cho nhiệm vụ chính.",
        "implementation": "Dùng tên tệp theo lớp và mã bài, thư mục đúng vị trí; minh họa mở tệp, lưu bản làm và kiểm mở lại. Giáo viên thu tệp theo phương thức được phép và kiểm danh sách nhận; với bài thiếu, ghi nhận riêng thay vì tự quy điểm.",
        "product": "Sơ đồ quy trình, thư mục mẫu, bảng giao nhận bài.",
        "conditions": "Không phát tán bài hoặc thông tin học sinh; phương thức chuyển tệp do giáo viên quản lý."
      },
      {
        "name": "Theo dõi lỗi và cải tiến quy trình",
        "idea": "Ghi ngắn loại lỗi, máy và công đoạn bị ảnh hưởng, tránh xử lý lặp lại.",
        "implementation": "Xây phiếu lỗi gồm tình huống, dấu hiệu, phương án an toàn và thời gian khắc phục. Sau vài lượt áp dụng được xác nhận, phân tích lỗi thường gặp để cải tiến gói bài, bố trí dự phòng hoặc hướng dẫn cho đồng nghiệp. Đo thời gian vào bài, thu bài và thời gian gián đoạn trên các tiết tương đương.",
        "product": "Sổ lỗi ẩn danh, phiên bản quy trình và bảng thời gian.",
        "conditions": "Không ghi mật khẩu vào sổ; thay đổi cấu hình chỉ do người được phân quyền thực hiện."
      },
      {
        "name": "Chuẩn bị tình huống dự phòng khi thiết bị lỗi",
        "idea": "Tiết dạy cần có phương án tiếp tục nhiệm vụ khi máy không hoạt động.",
        "implementation": "Xác định nhóm lỗi thường gặp bằng lần thử trên máy thực tế, chuẩn bị tệp sao lưu và nhiệm vụ giấy tương đương. Khi gặp máy lỗi, giáo viên xác định công đoạn bị gián đoạn, cho học sinh tiếp tục nhiệm vụ bằng máy dự phòng hoặc mô tả thuật toán trên giấy, rồi chuyển lại khi có điều kiện.",
        "product": "Kịch bản dự phòng, phiếu lỗi và bài thực hành tương đương.",
        "conditions": "Không tự ý sửa thiết bị hoặc bỏ qua quyền truy cập; báo người phụ trách khi cần."
      }
    ],
    "novelty": "Đặt tính sẵn sàng offline, quản lý phiên bản và thu bài có kiểm chứng thành một quy trình đồng bộ, thay vì xử lý từng sự cố sau khi phát sinh.",
    "effects": "Dự kiến giảm gián đoạn và thất lạc bài; cần ghi số lượt mở thành công, lỗi và thời gian thực tế đối chiếu, chưa tự kết luận tiết kiệm.",
    "scaling": "Bàn giao danh mục phần mềm, gói bài, hướng dẫn và phiếu lỗi, thử tương thích máy tại lớp khác trước khi mở rộng."
  },
  {
    "id": "assessment",
    "keywords": [
      "đánh giá",
      "kiểm tra",
      "chấm bài",
      "nhận xét",
      "kiểm định",
      "ngân hàng câu hỏi",
      "soạn đề",
      "phản hồi",
      "rubric"
    ],
    "title": "Đổi mới kiểm tra đánh giá năng lực thực hành Tin học",
    "basis": "Đánh giá năng lực thực hành cần căn cứ sản phẩm học sinh tạo được và cách giải thích thao tác. Tiêu chí rõ, nhiệm vụ phù hợp và phản hồi có thể dùng để sửa bài giúp kết quả đánh giá phục vụ học tập.",
    "problem": "Nếu chỉ nhìn thấy thao tác hoặc lệnh mà chưa kiểm sản phẩm chạy đúng, điểm có thể chưa phản ánh yêu cầu. Đề kiểm tra thiếu ma trận hoặc nhiệm vụ không tương đương cũng làm đối chiếu kết quả khó tin cậy.",
    "causes": "Cần rà độ rõ của đề, tiêu chí dùng chung, cách xử lý trường hợp bài chưa chạy được và lưu minh chứng. Khác biệt môi trường máy hoặc thời điểm kiểm cũng cần được ghi nhận.",
    "goal": "Tạo quy trình thiết kế nhiệm vụ, chấm theo tiêu chí có minh chứng, phản hồi và chấm lại khi cần, bảo đảm quyền đánh giá cuối thuộc giáo viên.",
    "measures": [
      {
        "name": "Xây ma trận yêu cầu và tiêu chí",
        "idea": "Mỗi tiêu chí gắn với một hành vi hoặc sản phẩm có thể quan sát.",
        "implementation": "Chọn yêu cầu cần đạt, phân mức nhiệm vụ cơ bản và vận dụng, viết mô tả mức đạt rõ. Tạo đề tương đương và kiểm bằng bài mẫu trước khi dùng; nếu yêu cầu có nhiều cách thực hiện hợp lệ, không tự giới hạn vào một cách.",
        "product": "Ma trận, đề, đáp án và phiếu tiêu chí.",
        "conditions": "Giáo viên đối chiếu mục tiêu bài học và thời lượng thử."
      },
      {
        "name": "Chấm bằng kết quả chạy hoặc tệp sản phẩm",
        "idea": "Phân biệt tiêu chí đã xác minh, chưa đạt và cần chạy lại.",
        "implementation": "Mở tệp đúng phiên bản, thử luồng cơ bản rồi các trường hợp đặc biệt phù hợp đề. Ghi ngắn căn cứ cộng hoặc trừ điểm. Bài chưa thu được hoặc chưa xác minh được ghi riêng; không tự thay thành điểm 0. Rà những bài có kết quả mâu thuẫn trước tổng hợp.",
        "product": "Phiếu điểm theo tiêu chí, nhật ký thử và bản nhận xét.",
        "conditions": "Cùng điều kiện kiểm; dữ liệu học sinh chỉ cho người được phép."
      },
      {
        "name": "Phản hồi và điều chỉnh đề sau khi chấm",
        "idea": "Dùng kết quả để nhận biết nhóm kỹ năng cần luyện, không chỉ xếp thứ hạng.",
        "implementation": "Tổng hợp lỗi theo tiêu chí thay cho chỉ xem điểm tổng, chọn nhóm bài cần hướng dẫn lại. Sau sửa đề hoặc dạy bổ sung, dùng nhiệm vụ tương đương để đánh giá; lưu phiên bản đề, tiêu chí và quyết định điều chỉnh.",
        "product": "Bảng tổng hợp lỗi, kế hoạch bổ sung và phiên bản đề mới.",
        "conditions": "Công bố kết quả theo quy định đơn vị; đối chiếu công bằng và không tự đặt tiêu chí mới sau thi."
      },
      {
        "name": "Rà chéo bài ở tiêu chí khó và thống nhất kết luận",
        "idea": "Tiêu chí phải được áp dụng nhất quán, không dựa cách chấm tùy cảm nhận.",
        "implementation": "Chọn bài có cùng mức điểm nhưng cách thực hiện khác, bài đứng ở ngưỡng đạt và bài chưa xác minh. Rà độc lập theo tiêu chí, đối chiếu lý do chênh lệch, ghi quyết định có căn cứ. Nếu phải làm rõ tiêu chí, dùng quy tắc thống nhất với các bài còn lại.",
        "product": "Biên bản rà ca khó, tiêu chí giải thích và danh sách bài cần thử lại.",
        "conditions": "Chỉ sử dụng minh chứng được phép, không công bố thông tin cá nhân."
      }
    ],
    "novelty": "Liên kết ma trận, khả năng thực thi và bằng chứng chấm từng tiêu chí, giúp việc rà điểm có thể giải thích và dùng cho điều chỉnh dạy học.",
    "effects": "Cần đo độ nhất quán các lượt chấm, thời gian chấm và kết quả sửa bài; không kết luận chính xác tuyệt đối chỉ từ tự động hóa.",
    "scaling": "Chia sẻ ma trận, đề mẫu và quy trình xử lý ca chưa xác minh; thử chấm chéo một số mẫu trước khi dùng rộng."
  },
  {
    "id": "inclusion",
    "keywords": [
      "phân hóa",
      "cá thể hóa",
      "học sinh yếu",
      "học sinh chậm",
      "hỗ trợ học sinh",
      "học sinh khó khăn",
      "hòa nhập",
      "khuyết tật",
      "năng lực khác nhau"
    ],
    "title": "Phân hóa nhiệm vụ thực hành theo nhu cầu học sinh",
    "basis": "Học sinh có thể tiếp cận cùng mục tiêu với nhịp và mức hỗ trợ khác nhau. Việc phân hóa nhiệm vụ cần giữ chuẩn mục tiêu, thay đổi độ phức tạp hoặc cách biểu diễn, để mọi học sinh đều có cơ hội hoàn thành bước phù hợp và tiến thêm.",
    "problem": "Trong một tiết học có nhiều mức kinh nghiệm, học sinh chưa quen thao tác có thể mất thời gian còn học sinh thành thạo thiếu thử thách. Cần rà bài làm và quan sát thay vì gắn nhãn năng lực cố định.",
    "causes": "Có thể do mức trải nghiệm máy khác nhau, hướng dẫn chưa rõ, thiết bị hoặc khả năng đọc yêu cầu; cần xác định bằng nhiệm vụ ngắn và trao đổi phù hợp từng trường hợp.",
    "goal": "Bảo đảm học sinh có lối vào nhiệm vụ vừa sức, nhận hỗ trợ đúng giai đoạn và dần thực hiện độc lập; giáo viên theo dõi tiến bộ cá nhân bằng tiêu chí chung.",
    "measures": [
      {
        "name": "Chẩn đoán ngắn và phân tầng nhiệm vụ",
        "idea": "Phân nhóm hỗ trợ linh hoạt theo thao tác đang cần học, không gắn nhãn cá nhân.",
        "implementation": "Giao nhiệm vụ đầu giờ ngắn. Dựa vào kết quả, chuẩn bị bản có hình chỉ dẫn hoặc tệp khởi đầu, nhiệm vụ chuẩn và phần mở rộng yêu cầu giải thích. Học sinh có thể chuyển mức sau khi hoàn thành bước cần thiết.",
        "product": "Phiếu nhiệm vụ ba mức và ghi nhận nhu cầu hỗ trợ.",
        "conditions": "Bảo đảm mọi mức cùng hướng tới mục tiêu cốt lõi; không công khai nhóm yếu."
      },
      {
        "name": "Thiết kế trợ giúp giảm dần",
        "idea": "Hướng dẫn theo từng bước rồi giảm gợi ý khi học sinh tự làm được.",
        "implementation": "Giáo viên minh họa thao tác chính, đặt câu hỏi gợi mở thay làm thay. Học sinh có thể dùng thẻ thao tác, bạn hỗ trợ giải thích hoặc thử lại trên tệp mẫu. Khi đã đạt, chuyển sang nhiệm vụ tương đương không có hướng dẫn chi tiết.",
        "product": "Thẻ trợ giúp, bản bài làm và ghi chú mức hỗ trợ.",
        "conditions": "Không để học sinh khá thực hiện thay bạn; hỗ trợ thích ứng theo điều kiện cá nhân được xác nhận."
      },
      {
        "name": "Theo dõi tiến bộ theo mục tiêu chung",
        "idea": "So sánh học sinh với khả năng thực hiện ban đầu của chính mình.",
        "implementation": "Ghi tiêu chí làm được độc lập, làm được với gợi ý hoặc còn cần hướng dẫn. Đối chiếu nhiệm vụ mới cùng yêu cầu, chọn điểm cần hỗ trợ ở buổi sau. Chỉ tổng hợp dữ liệu đã ẩn danh cho báo cáo.",
        "product": "Bảng tiến bộ và nhiệm vụ điều chỉnh.",
        "conditions": "Bảo mật thông tin cá nhân, không kết luận y khoa hoặc khả năng lâu dài từ một bài tập."
      },
      {
        "name": "Thiết kế vật liệu tiếp cận và phương án thay thế",
        "idea": "Sự linh hoạt về trình bày có thể giúp học sinh tiếp cận mục tiêu.",
        "implementation": "Dùng chữ đủ lớn, hình có chú thích, hướng dẫn ngắn theo thứ tự, hạn chế chuyển động không cần thiết. Kiểm thao tác bằng bàn phím nếu phù hợp và chuẩn bị bản giấy. Chọn cách đánh giá tương đương yêu cầu cốt lõi khi việc tiếp cận thiết bị là trở ngại.",
        "product": "Học liệu có chỉ dẫn rõ, phương án thay thế và phiếu kiểm.",
        "conditions": "Điều chỉnh theo nhu cầu được xác nhận, không suy đoán hoặc công bố tình trạng cá nhân."
      }
    ],
    "novelty": "Nhiệm vụ phân tầng, trợ giúp giảm dần và đánh giá tiến bộ cùng tiêu chí tạo cơ hội học độc lập, thay vì chia học sinh thành nhóm cố định.",
    "effects": "Dự kiến tăng tỷ lệ hoàn thành và giảm mức trợ giúp cần thiết; phải ghi kết quả thực tế trước–sau và điều kiện hỗ trợ.",
    "scaling": "Chuẩn bị mẫu thẻ trợ giúp, nhiệm vụ chuẩn/mở rộng để giáo viên điều chỉnh cho từng tiết."
  },
  {
    "id": "resources",
    "keywords": [
      "học liệu số",
      "học liệu",
      "tài nguyên số",
      "thư viện số",
      "video",
      "bài giảng điện tử",
      "đa phương tiện",
      "website dạy học",
      "ứng dụng web",
      "chuyển đổi số"
    ],
    "title": "Xây dựng học liệu số hỗ trợ tiết Tin học",
    "basis": "Học liệu số có thể trực quan hóa thao tác và tạo cơ hội thực hành lặp lại. Chất lượng phụ thuộc vào mối liên hệ mục tiêu, nhiệm vụ, hướng dẫn, khả năng tiếp cận và phản hồi chứ không chỉ số lượng tệp.",
    "problem": "Học liệu rải rác, nhiều phiên bản hoặc chỉ dùng được khi có mạng có thể làm mất thời gian chuẩn bị và khó tái sử dụng. Cần khảo sát cách giáo viên tìm, mở và điều chỉnh tài nguyên ở đơn vị.",
    "causes": "Có thể do thiếu cấu trúc chung, chưa phân biệt tài nguyên đã duyệt, đường dẫn phụ thuộc mạng và tài liệu hướng dẫn chưa phù hợp thời lượng. Cần kiểm bằng thử sử dụng trong điều kiện thực tế.",
    "goal": "Tạo bộ tài nguyên có cấu trúc theo mục tiêu bài học, hoạt động, nhiệm vụ và kiểm tra ngắn; dễ tìm, dễ chỉnh, dùng được khi thiếu mạng và phù hợp màn hình nhỏ.",
    "measures": [
      {
        "name": "Chuẩn hóa cấu trúc học liệu",
        "idea": "Mỗi tài nguyên phục vụ một nhiệm vụ học tập rõ và có bản hướng dẫn.",
        "implementation": "Lập danh mục theo khối, chủ đề và mục tiêu; mỗi gói gồm minh họa thao tác, nhiệm vụ, đáp án hoặc tiêu chí, ghi phiên bản và quyền sử dụng. Loại bỏ nội dung dư thừa và liên kết không ổn định.",
        "product": "Danh mục tài nguyên, khuôn học liệu và gói mẫu.",
        "conditions": "Có quyền sử dụng hình, âm thanh và nội dung; chuẩn bị bản phù hợp máy phòng Tin."
      },
      {
        "name": "Thiết kế trải nghiệm học trực quan",
        "idea": "Học liệu dẫn đến hành động cụ thể thay vì chỉ đọc hoặc xem.",
        "implementation": "Chia hướng dẫn thành đoạn ngắn, đưa hình đúng điểm thao tác, yêu cầu học sinh dự đoán và thực hành. Có phương án sử dụng qua máy chiếu hoặc tệp offline nếu mạng yếu. Kiểm chữ, nút và nội dung trên thiết bị dự kiến.",
        "product": "Bài minh họa có nhiệm vụ, gói offline và phiếu kiểm khả năng mở.",
        "conditions": "Tránh hiệu ứng cản trở học tập, có phương án tắt khi máy yếu."
      },
      {
        "name": "Đo hiệu quả và duy trì phiên bản",
        "idea": "Cập nhật học liệu theo phản hồi và kết quả học tập.",
        "implementation": "Đo thời gian tìm và chuẩn bị, ghi lỗi mở tài nguyên; dùng câu hỏi ngắn hoặc sản phẩm để đánh giá mục tiêu. Khi chỉnh, lưu bản cũ và ghi ngày, người sửa, mục đích; xác định bản được dùng trong tiết.",
        "product": "Bảng phản hồi, nhật ký phiên bản và bản học liệu đã rà.",
        "conditions": "Không tự nhận hiệu quả chỉ dựa trên số lượt mở hoặc lượt tải."
      },
      {
        "name": "Tổ chức chia sẻ và bảo trì học liệu",
        "idea": "Học liệu dùng lại được cần có trách nhiệm kiểm tra và cập nhật.",
        "implementation": "Tạo gói tài nguyên đặt tên theo bài, ghi phiên bản, hướng dẫn mở và tiêu chí. Thử giao một gói cho đồng nghiệp đọc hướng dẫn và mở trên máy tương thích; thu phản hồi về điểm khó tìm, lỗi đường dẫn và nội dung khó thay. Sửa phiên bản mới và giữ bản trước.",
        "product": "Gói bàn giao có hướng dẫn, mẫu và lịch sử thay đổi.",
        "conditions": "Chỉ đưa học liệu được phép chia sẻ; không nhúng dữ liệu học sinh."
      }
    ],
    "novelty": "Tài nguyên được tổ chức theo chu trình từ mục tiêu đến thao tác, đánh giá và cập nhật, có phương án offline; đáp ứng nhu cầu tái sử dụng hơn tập hợp đường dẫn đơn lẻ.",
    "effects": "Cần ghi thời gian chuẩn bị, tỉ lệ mở thành công và kết quả vận dụng đúng mục tiêu; chưa có kết quả thì chỉ nêu kỳ vọng.",
    "scaling": "Đóng gói tài nguyên và hướng dẫn cùng cấu trúc thư mục, bàn giao mẫu và quy tắc phiên bản cho đồng nghiệp thử trước mở rộng."
  },
  {
    "id": "foundation",
    "keywords": [
      "bàn phím",
      "gõ phím",
      "gõ 10 ngón",
      "chuột",
      "thao tác máy tính",
      "tệp và thư mục",
      "quản lý tệp",
      "quản lí tệp",
      "kỹ năng tin học",
      "kĩ năng tin học",
      "làm quen máy tính"
    ],
    "title": "Rèn kỹ năng thao tác máy tính nền tảng",
    "basis": "Kỹ năng thao tác chuột, bàn phím, mở ứng dụng và lưu tệp là nền tảng để học sinh thực hiện nhiệm vụ số. Tập luyện hiệu quả cần kết hợp thao tác đúng, mục tiêu nhỏ, phản hồi và chuyển sang nhiệm vụ thực tế.",
    "problem": "Một số học sinh có thể chưa chủ động thao tác, thao tác sai làm tốn thời gian thực hành hoặc không biết vị trí tệp đã lưu. Cần quan sát nhiệm vụ cụ thể để biết kỹ năng nào thực sự cần củng cố.",
    "causes": "Cần khảo sát chênh lệch trải nghiệm thiết bị, cách giáo viên hướng dẫn, độ dài nhiệm vụ và cơ hội thực hành độc lập. Lỗi phần cứng cũng cần được tách khỏi lỗi thao tác.",
    "goal": "Học sinh thực hiện được thao tác cơ bản đúng trình tự, tự kiểm và sửa lỗi, vận dụng để tạo, lưu và mở lại tệp trong các bài Tin học.",
    "measures": [
      {
        "name": "Rèn thao tác qua nhiệm vụ ngắn",
        "idea": "Tập trung mỗi lượt vào một kỹ năng cần thiết rồi ghép thành chuỗi.",
        "implementation": "Dùng nhiệm vụ chọn đối tượng, kéo thả, gõ từ ngắn, định vị tệp và lưu đúng nơi tùy mục tiêu. Giáo viên minh họa chậm và nêu dấu hiệu thực hiện đúng; học sinh làm lại trên dữ liệu khác.",
        "product": "Thẻ thao tác, nhiệm vụ ngắn và tệp mẫu.",
        "conditions": "Bố trí thiết bị hoạt động tốt; thời lượng tập không gây mỏi."
      },
      {
        "name": "Tạo phản hồi và hỗ trợ phù hợp",
        "idea": "Phát hiện lỗi cụ thể thay vì thúc ép tốc độ.",
        "implementation": "Quan sát thao tác, ghi lỗi như chưa chọn đúng vùng hoặc chưa kiểm tên tệp. Dùng hình và câu hỏi gợi mở; cho đổi lượt hỗ trợ nếu phù hợp, rồi thử lại độc lập.",
        "product": "Phiếu quan sát và bản hướng dẫn đơn giản.",
        "conditions": "Không dùng tốc độ gõ làm tiêu chí duy nhất; cho phương án hỗ trợ khi cần."
      },
      {
        "name": "Đưa thao tác vào sản phẩm học tập",
        "idea": "Kiểm khả năng chuyển kỹ năng vào nhiệm vụ thực tế.",
        "implementation": "Cho học sinh tạo một tệp đơn giản, lưu theo tên đã quy ước, mở lại và sửa. Kiểm từng bước theo tiêu chí, ghi số lần trợ giúp và điểm còn vướng. Dùng nhiệm vụ tương đương ở lượt sau để đối chiếu.",
        "product": "Tệp sản phẩm, phiếu tiến bộ và nhiệm vụ điều chỉnh.",
        "conditions": "Tệp không chứa dữ liệu riêng; giáo viên quản lý nơi lưu và thu bài."
      },
      {
        "name": "Củng cố tư thế và quy tắc sử dụng máy",
        "idea": "Thao tác chính xác đi cùng việc sử dụng thiết bị hợp lý.",
        "implementation": "Minh họa vị trí tay trên chuột và bàn phím, tư thế ngồi thoải mái, cách nghỉ giữa hoạt động. Khi học sinh gặp lỗi, yêu cầu dừng và hỏi thay vì nhấn liên tục hoặc tự tháo thiết bị. Tích hợp thẻ quy tắc vào đầu buổi rồi kiểm việc thực hiện trong nhiệm vụ nhỏ.",
        "product": "Thẻ quy tắc, phiếu quan sát và nhiệm vụ thực hành.",
        "conditions": "Dùng chỉ dẫn phù hợp lứa tuổi và hướng dẫn an toàn của đơn vị."
      }
    ],
    "novelty": "Kết nối luyện thao tác nhỏ với sản phẩm có thể mở và sửa, dùng phản hồi theo lỗi cụ thể thay vì chỉ luyện lặp hoặc tính tốc độ.",
    "effects": "Cần đối chiếu thao tác thành công, mức hỗ trợ cần và thời gian ở nhiệm vụ tương đương, không tự đặt số cải thiện.",
    "scaling": "Chia sẻ thẻ thao tác và tệp mẫu theo từng mức, điều chỉnh theo hệ điều hành, bàn phím và chuột thực tế."
  }
]);
export const normalizeTopicText = value => String(value ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/[^a-z0-9]+/g,' ').trim();
export function chooseTopic(title) {
 const normalized = ' '+normalizeTopicText(title)+' ';
 // Từ chỉ công cụ/chủ đề chuyên biệt có ưu tiên hơn cách dạy chung.
 const strong = { python:['python','bang a','pyodide','test subtest'],scratch:['scratch','bang d1'],logic:['bang m1','tu duy logic','toan logic'],ai:['tri tue nhan tao','ai','chatgpt','gemini'],safety:['an toan so','cong dan so','an toan mang'],spreadsheet:['bang tinh','excel'],text:['soan thao','powerpoint','trinh chieu'],foundation:['go phim','ban phim','go 10 ngon'] }; 
 let best=null, max=0;
 for(const topic of TOPICS){const priority=(strong[topic.id]||[]).some(k=>normalized.includes(' '+k+' '))?100:0;const score=priority+topic.keywords.reduce((sum,keyword)=>{const k=normalizeTopicText(keyword);return normalized.includes(' '+k+' ')?sum+(k.includes(' ')?k.length+10:3):sum;},0); if(score>max){max=score;best=topic;}}
 return best;
}
