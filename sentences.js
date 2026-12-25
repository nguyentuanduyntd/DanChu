import { WORDS, img } from './words.js';
import { sentence } from './stories.js';
import { split } from './pinyin.js';

// # tên phần
// + tên bài | mẫu câu | giải thích
//     Mẫu câu: chữ Hán là ô đậm, chữ Việt là chỗ điền (dấu _ là dấu cách), dấu / là sang mẫu khác.
//   câu, cách nhau giữa các từ | nghĩa | từ thừa để đánh lạc hướng | các cách xếp khác cũng đúng, ngăn bằng /
// & tên hội thoại | hình | bối cảnh (trong film.js) | nhân vật (trong stories.js) | giọng nhân vật (a nam, c nữ) | tình huống
// < câu nhân vật nói | nghĩa
// > câu người học đáp | nghĩa | câu sai | câu sai
// Nghĩa từng từ lấy trong words.js; từ mang nghĩa khác trong câu thì viết từ=nghĩa.
// Sửa hay thêm câu xong thì chạy tools/font.py và tools/stories.py.
const RAW = `
# Làm quen
+ 是 | Ai 是 ai / Ai 不 是 ai | 是 nghĩa là “là”. Muốn nói “không phải” thì thêm 不 phía trước.
我 是 学生。 | Tôi là học sinh. | 老师 不
他 是 医生。 | Anh ấy là bác sĩ. | 我 学生
我 不 是 老师。 | Tôi không phải giáo viên. | 医生 他
她 是 我 朋友。 | Cô ấy là bạn tôi. | 你 不
我们 是 越南 人。 | Chúng tôi là người Việt Nam. | 中国 不
+ 吗 | Câu_kể 吗 | Thêm 吗 vào cuối câu kể là thành câu hỏi. Các từ khác giữ nguyên chỗ.
你 好=khỏe 吗？ | Bạn có khỏe không? | 是 不
你 是 学生 吗？ | Bạn có phải học sinh không? | 老师 不
他 是 中国 人 吗？ | Anh ấy có phải người Trung Quốc không? | 越南 你
你 喝 茶 吗？ | Bạn có uống trà không? | 水 吃
你 认识 她 吗？ | Bạn có quen cô ấy không? | 是 我
& Gặp bạn mới | 👋 | sân | nam | a | Ở công viên, một bạn người Trung Quốc tới bắt chuyện với bạn.
< 你好！你 叫 什么 名字？ | Xin chào! Bạn tên là gì?
> 我 叫 小龙=Tiểu_Long。 | Mình tên là Tiểu Long. | 我 很 累。 | 他 是 医生。
< 你 是 中国 人 吗？ | Bạn là người Trung Quốc à?
> 不 是，我 是 越南 人。 | Không phải, mình là người Việt Nam. | 我 不 喝 茶。 | 对，他 是 老师。
< 你 是 学生 吗？ | Bạn là học sinh à?
> 对，我 是 学生。 | Đúng rồi, mình là học sinh. | 对不起，我 不 吃。 | 她 是 老师。
< 认识 你 很 高兴！ | Rất vui được quen bạn!
> 我 也 很 高兴！ | Mình cũng rất vui! | 我 很 生气！ | 你 不 是 学生。

# Gia đình
+ 有 | Ai 有 ai / Ai 没有 ai | 有 nghĩa là “có”. Không có thì nói 没有, đừng nói 不有.
我 有 哥哥。 | Tôi có anh trai. | 没有 姐姐
他 有 两 个=đứa 孩子=con。 | Anh ấy có hai đứa con. | 二 没有
我 没有 妹妹。 | Tôi không có em gái. | 有 弟弟
你 有 狗 吗？ | Bạn có chó không? | 猫 是
我 家 有 五 个=(đếm) 人。 | Nhà tôi có năm người. | 四 没有
+ 的 | Ai 的 đồ_gì | 的 nghĩa là “của” nhưng ngược với tiếng Việt: người đứng trước, đồ đứng sau. Với người thân thì bỏ 的 cũng được.
这 是 我 的 书。 | Đây là sách của tôi. | 那 你
那 是 谁 的 手机？ | Kia là điện thoại của ai? | 这 什么
这 不 是 我 的 包。 | Đây không phải túi của tôi. | 那 书
他 的 爸爸 是 司机。 | Bố của anh ấy là tài xế. | 妈妈 医生 | 他 爸爸 是 司机
老师 的 猫 很 小。 | Con mèo của giáo viên rất nhỏ. | 狗 大
& Xem ảnh gia đình | 🖼️ | phòng | nữ | c | Tiểu Hoa tới nhà chơi và xem ảnh gia đình bạn.
< 这 是 谁？ | Đây là ai?
> 这 是 我 妈妈。 | Đây là mẹ mình. | 这 是 我 的 手机。 | 我 去 学校。
< 她 做 什么 工作？ | Cô ấy làm nghề gì?
> 她 是 护士。 | Mẹ mình là y tá. | 她 在 家。 | 她 很 高。
< 你 家 有 几 个=(đếm) 人？ | Nhà bạn có mấy người?
> 我 家 有 四 个=(đếm) 人。 | Nhà mình có bốn người. | 我 有 四 本 书。 | 现在 四 点。
< 你 有 弟弟 吗？ | Bạn có em trai không?
> 没有，我 有 一 个=người 姐姐。 | Không có, mình có một chị gái. | 有，这 是 我 的 狗。 | 我 的 弟弟 是 猫。

# Mua sắm
+ 个 và 本 | Số 个 đồ_vật / Số 本 sách | Đếm đồ vật phải có từ chỉ loại ở giữa, như “quyển”, “chiếc” trong tiếng Việt. Không biết dùng từ nào thì cứ dùng 个.
我 买 三 个=quả 苹果。 | Tôi mua ba quả táo. | 本 四
桌子 上 有 一 本 书。 | Trên bàn có một quyển sách. | 件 下
这 件 衣服=áo 很 漂亮。 | Chiếc áo này rất đẹp. | 本 那
他 有 两 个=cái 箱子=va_li。 | Anh ấy có hai cái va li. | 二 本
我 要 一 杯=cốc 水。 | Tôi muốn một cốc nước. | 本 茶
+ 多少 và 太 | Đồ_vật 多少 钱 / 太 đắt 了 | Hỏi giá thì nói 多少 钱. Chê quá đắt, quá to thì kẹp tính từ vào giữa 太 và 了.
这 个 多少 钱？ | Cái này bao nhiêu tiền? | 那 什么
苹果 五 块 钱。 | Táo năm đồng. | 个 十
太 贵 了=(kèm_太)！ | Đắt quá! | 便宜 不
那 件 大衣 太 大 了=(kèm_太)。 | Chiếc áo khoác kia to quá. | 小 这
便宜 一点 吧。 | Rẻ một chút đi. | 贵 太
& Mua áo | 👕 | tiệm | cô | c | Bạn vào cửa hàng và thấy một chiếc áo đẹp.
< 你好！你 想=muốn 买 什么？ | Xin chào! Bạn muốn mua gì?
> 我 想=muốn 买 一 件 衣服=áo。 | Tôi muốn mua một chiếc áo. | 我 想 喝 水。 | 衣服 很 干净。
< 这 件 怎么样？ | Chiếc này thế nào?
> 很 漂亮！多少 钱？ | Đẹp lắm! Bao nhiêu tiền? | 很 好吃！谢谢！ | 现在 几 点？
< 一 百 块。 | Một trăm đồng.
> 太 贵 了，便宜 一点 吧。 | Đắt quá, rẻ một chút đi. | 太 热 了，开 窗户 吧。 | 我 有 一 百 本 书。
< 好=được，八 十 块。 | Được, tám mươi đồng.
> 好=được，我 买 这 件。 | Được, tôi mua chiếc này. | 你 八 十 岁。 | 我 不 认识 你。

# Ăn uống
+ 想 và 要 | Ai 想 làm_gì / Ai 要 món_gì | 想 là “muốn làm”, nói nhẹ nhàng. 要 là “muốn lấy”, dùng khi gọi món hay mua đồ.
我 想=muốn 喝 咖啡。 | Tôi muốn uống cà phê. | 茶 吃
你 想=muốn 吃 什么？ | Bạn muốn ăn gì? | 喝 谁
我 要 一 碗=bát 面。 | Tôi muốn một bát mì. | 本 米饭
我 不 想=muốn 去。 | Tôi không muốn đi. | 来 吃
他 要 两 个=quả 鸡蛋。 | Anh ấy muốn hai quả trứng gà. | 二 本
+ 也 và 都 | Ai 也 làm_gì / Ai 都 làm_gì | 也 là “cũng”, 都 là “đều”. Cả hai luôn đứng ngay trước động từ, tính từ hoặc 不.
我 也 是 学生。 | Tôi cũng là học sinh. | 都 老师
我们 都 喜欢 中国 菜。 | Chúng tôi đều thích món ăn Trung Quốc. | 也 茶
爸爸 和 妈妈 都 很 忙。 | Bố và mẹ đều rất bận. | 也 累 | 妈妈 和 爸爸 都 很 忙
我 也 要 一 杯=cốc 茶。 | Tôi cũng muốn một cốc trà. | 都 水
他们 都 不 吃 辣。 | Họ đều không ăn cay. | 喝 也
& Gọi món | 🍜 | quán | cô | c | Bạn vào quán ăn. Cô phục vụ mang thực đơn tới.
< 你好！你 想=muốn 吃 什么？ | Xin chào! Bạn muốn ăn gì?
> 我 要 一 碗=bát 牛肉 面。 | Cho tôi một bát mì bò. | 我 要 一 本 词典。 | 我 不 认识 你。
< 你 喝 什么？ | Bạn uống gì?
> 我 喝 茶，谢谢。 | Tôi uống trà, cảm ơn. | 我 不 会 游泳。 | 我 吃 面包，谢谢。
< 好吃 吗？ | Ngon không?
> 非常 好吃！ | Ngon lắm! | 非常 聪明！ | 我 很 高。
< 你 还 要 什么？ | Bạn còn muốn gì nữa?
> 不 要 了=nữa，多少 钱？ | Không cần nữa, bao nhiêu tiền? | 我 要 起床 了。 | 你 要 去 哪里？

# Giờ giấc
+ 今天 và 明天 | Ai 明天 làm_gì / 明天 ai làm_gì | Thời gian luôn đứng trước động từ, không đứng cuối câu như tiếng Việt.
我 明天 去=đến 学校。 | Ngày mai tôi đến trường. | 昨天 来 | 明天 我 去 学校
今天 我 很 忙。 | Hôm nay tôi rất bận. | 明天 累 | 我 今天 很 忙
爸爸 早上=buổi_sáng 喝 咖啡。 | Buổi sáng bố uống cà phê. | 晚上 茶 | 早上 爸爸 喝 咖啡
我们 晚上 看=xem 电视。 | Buổi tối chúng tôi xem ti vi. | 早上 电影 | 晚上 我们 看 电视
你 什么=nào 时候 来？ | Khi nào bạn đến? | 哪里 去 | 什么 时候 你 来
+ 点 | Số 点 / Số 点 半 | Giờ là 点, rưỡi là 半. Hỏi mấy giờ thì nói 几 点.
现在 几 点？ | Bây giờ là mấy giờ? | 什么 今天
现在 八 点 半=rưỡi。 | Bây giờ là tám giờ rưỡi. | 九 几
我 七 点 起床。 | Tôi thức dậy lúc bảy giờ. | 八 睡觉 | 七 点 我 起床
你 几 点 下班？ | Bạn tan làm lúc mấy giờ? | 上班 什么 | 几 点 你 下班
电影 六 点 开始。 | Phim bắt đầu lúc sáu giờ. | 几 完 | 六 点 电影 开始
& Hẹn xem phim | 🎬 | sân | nữ | c | Tiểu Hoa rủ bạn đi xem phim.
< 你 明天 有 时间 吗？ | Ngày mai bạn có thời gian không?
> 有，我 明天 休息。 | Có, mai mình được nghỉ. | 有，我 有 一 个 弟弟。 | 昨天 很 热。
< 我们 一起 看=xem 电影 吧！ | Chúng mình cùng đi xem phim nhé!
> 好=được，几 点 见面？ | Được, mấy giờ gặp nhau? | 好，你 几 岁？ | 不 是，我 是 学生。
< 下午 三 点，怎么样？ | Ba giờ chiều, thế nào?
> 可以=được，在 哪里 见面？ | Được, gặp nhau ở đâu? | 可以，你 叫 什么？ | 三 个 太 多 了。
< 在 电影院 前面。 | Ở phía trước rạp phim.
> 好=được，明天 见=gặp！ | Được, mai gặp nhé! | 好，昨天 见！ | 电影院 是 老师。

# Hỏi đường
+ 在 | Ai 在 chỗ_nào / Ai 在 chỗ_nào làm_gì | 在 nghĩa là “ở”. Các từ như 里 (trong), 旁边 (bên cạnh) đứng sau đồ vật, ngược với tiếng Việt.
妈妈 在 家。 | Mẹ ở nhà. | 去 爸爸
厕所 在 哪里？ | Nhà vệ sinh ở đâu? | 什么 有
手机 在 包 里。 | Điện thoại ở trong túi. | 上 有
银行 在 超市 旁边。 | Ngân hàng ở bên cạnh siêu thị. | 前面 医院
他 在 图书馆 看=đọc 书。 | Anh ấy đọc sách ở thư viện. | 去 学校
+ 从, 到, 往 | 从 chỗ_đi 到 chỗ_đến / 往 hướng_nào 走 / A 离 B 远 | 从 là “từ”, 到 là “đến”, 往 là “về phía”, 离 là “cách”.
从 我 家 到 学校 很 近。 | Từ nhà tôi đến trường rất gần. | 往 远
往 前面 走=đi。 | Đi về phía trước. | 后面 到
我 家 离 公司 很 远。 | Nhà tôi cách công ty rất xa. | 从 近
到 银行 往 右边 走=đi。 | Đến ngân hàng thì đi về bên phải. | 左边 从
火车站 离 这里 远 吗？ | Ga tàu cách đây có xa không? | 近 到 | 这里 离 火车站 远 吗
& Hỏi đường | 🧭 | phố | anh | a | Bạn đứng trên phố và cần tìm ga tàu.
< 你好！你 要 去 哪里？ | Xin chào! Bạn muốn đi đâu?
> 请=xin 问，火车站 在 哪里？ | Xin hỏi, ga tàu ở đâu? | 请 坐，喝 茶 吧。 | 你 会 唱歌 吗？
< 往 前面 走=đi，在 银行 旁边。 | Đi về phía trước, ở bên cạnh ngân hàng.
> 离 这里 远 吗？ | Cách đây có xa không? | 苹果 贵 吗？ | 你 有 妹妹 吗？
< 不 远，走=đi_bộ 十 分钟。 | Không xa, đi bộ mười phút.
> 可以 坐=đi 公共汽车 吗？ | Đi xe buýt được không? | 可以 吃 早饭 吗？ | 十 分钟 太 贵 了。
< 可以=được，在 那里 等。 | Được, đợi ở đằng kia.
> 谢谢 你！再见！ | Cảm ơn bạn! Tạm biệt! | 生日 快乐！ | 对不起！我 不 吃！

# Đi lại
+ 怎么 và 坐 | 怎么 làm_gì / 坐 xe_gì 去 chỗ_nào | 怎么 đứng trước động từ để hỏi cách làm. Nói đi bằng xe gì trước, đi đâu nói sau.
我 坐=đi 地铁 上班。 | Tôi đi làm bằng tàu điện ngầm. | 骑 下班
去 机场 怎么=thế_nào 走=đi？ | Đi ra sân bay thế nào? | 什么 火车站
他 骑=đạp 自行车 去=đến 学校。 | Anh ấy đi xe đạp đến trường. | 坐 来
我们 坐=đi 飞机 去=đến 北京。 | Chúng tôi đi máy bay đến Bắc Kinh. | 骑 船
这 个=(đếm) 字 怎么=thế_nào 读？ | Chữ này đọc thế nào? | 什么 写
+ 会 và 可以 | Ai 会 làm_gì / Ai 能 làm_gì / Ai 可以 làm_gì | 会 là biết làm vì đã học, 能 là làm được, 可以 là được phép.
我 会 说 汉语。 | Tôi biết nói tiếng Trung. | 英语 看
你 会 开车 吗？ | Bạn có biết lái xe không? | 什么 游泳
这里 可以 照相 吗？ | Ở đây có được chụp ảnh không? | 那里 吸烟
我 今天 不 能 去。 | Hôm nay tôi không thể đi. | 来 明天 | 今天 我 不 能 去
这里 不 可以 吸烟。 | Ở đây không được hút thuốc. | 那里 吃
& Đi taxi | 🚕 | phố | chú | a | Bạn lên taxi để ra sân bay.
< 你好！你 去 哪里？ | Xin chào! Bạn đi đâu?
> 我 去 机场。 | Tôi ra sân bay. | 我 是 护士。 | 我 很 高兴。
< 你 的 飞机 几 点 飞？ | Máy bay của bạn mấy giờ bay?
> 上午 十 点。 | Mười giờ sáng. | 十 块 钱。 | 上午 很 冷。
< 现在 九 点 了！ | Bây giờ chín giờ rồi!
> 请=xin 快 一点！ | Xin nhanh một chút! | 请 慢 一点！ | 请 喝 水！
< 到=tới 了，五 十 块。 | Tới rồi, năm mươi đồng.
> 给 你 钱，谢谢！ | Gửi bạn tiền, cảm ơn! | 你 五 十 岁！ | 我 不 会 开车。

# So sánh
+ 很 | Cái_gì 很 thế_nào / Cái_gì 真 thế_nào / Ai 最 thế_nào | Trước tính từ dùng 很, không dùng 是. Khen mạnh hơn thì dùng 真, 非常, 最.
今天 很 冷。 | Hôm nay rất lạnh. | 是 热
汉语 不 难。 | Tiếng Trung không khó. | 是 容易
这 个 菜 真 好吃！ | Món này ngon thật! | 那 是
弟弟 最 聪明。 | Em trai thông minh nhất. | 妹妹 是
她 非常 漂亮。 | Cô ấy vô cùng xinh đẹp. | 是 高
+ 比 | A 比 B thế_nào | So sánh thì đặt 比 vào giữa hai bên, tính từ đứng cuối. Không thêm 很.
哥哥 比 我 高。 | Anh trai cao hơn tôi. | 很 矮
今天 比 昨天 热。 | Hôm nay nóng hơn hôm qua. | 明天 冷
飞机 比 火车 快。 | Máy bay nhanh hơn tàu hỏa. | 慢 很
这 件 比 那 件 便宜。 | Chiếc này rẻ hơn chiếc kia. | 贵 很
我 比 妹妹 大=lớn 两 岁。 | Tôi lớn hơn em gái hai tuổi. | 小 二
& Chọn quà sinh nhật | 🎁 | tiệm | cô | c | Ngày mai bạn của bạn sinh nhật. Bạn đi chọn quà.
< 你 想=muốn 买 什么 礼物？ | Bạn muốn mua quà gì?
> 我 想=muốn 买 一 个 包。 | Tôi muốn mua một cái túi. | 我 想 睡觉。 | 今天 比 昨天 冷。
< 你 喜欢 大 的=cái 还是=hay 小 的=cái？ | Bạn thích cái to hay cái nhỏ?
> 我 喜欢 小 的=cái。 | Tôi thích cái nhỏ. | 我 喜欢 夏天。 | 我 不 喜欢 上班。
< 红 的=cái 比 黑 的=cái 便宜。 | Cái đỏ rẻ hơn cái đen.
> 我 要 红 的=cái。 | Tôi lấy cái đỏ. | 我 要 一 碗 汤。 | 他 比 我 高。
< 这 个 真 漂亮！ | Cái này đẹp thật!
> 对，我 朋友 会=sẽ 喜欢。 | Đúng rồi, bạn tôi sẽ thích. | 对，我 朋友 生病 了。 | 不，我 不 会 开车。

# Sức khỏe
+ 了 | Ai mua 了 cái_gì / Câu_kể 了 | 了 sau động từ là việc đã xong, 了 cuối câu là có điều mới thay đổi. Chưa làm thì dùng 没有 và bỏ 了.
我 买 了=đã 三 本 书。 | Tôi đã mua ba quyển sách. | 个 卖
他 吃=uống 药 了。 | Anh ấy uống thuốc rồi. | 喝 没有 | 他 吃 了 药
我 感冒 了。 | Tôi bị cảm rồi. | 没有 病
现在 下雨 了。 | Bây giờ mưa rồi. | 下雪 没有
我 没有=chưa 吃 早饭。 | Tôi chưa ăn sáng. | 了 午饭
+ 正在 và 别 | Ai 正在 làm_gì / 别 làm_gì | 正在 là “đang”, 别 là “đừng”. Cả hai đứng trước động từ.
妈妈 正在 做=nấu 晚饭。 | Mẹ đang nấu bữa tối. | 别 吃
我 正在 学习 汉语。 | Tôi đang học tiếng Trung. | 英语 已经
别 在 这里 说话。 | Đừng nói chuyện ở đây. | 那里 正在
他 正在 打电话。 | Anh ấy đang gọi điện. | 别 说话
别 担心，我 很 好=khỏe。 | Đừng lo, tôi rất khỏe. | 正在 忙
& Khám bệnh | 🩺 | khám | bácsĩ | a | Bạn thấy không khỏe nên đi khám.
< 你 怎么=sao 了？ | Bạn bị sao thế?
> 我 头 很 疼。 | Tôi đau đầu lắm. | 我 会 游泳。 | 我 很 高兴。
< 从 什么 时候 开始？ | Bắt đầu từ khi nào?
> 从 昨天 晚上 开始。 | Từ tối hôm qua. | 从 我 家 到 公司。 | 我 明年 毕业。
< 你 感冒 了，吃=uống 药 吧。 | Bạn bị cảm rồi, uống thuốc nhé.
> 好=vâng，一 天=ngày 吃=uống 几 次？ | Vâng, một ngày uống mấy lần? | 好，我 吃 苹果。 | 药 比 我 高。
< 三 次。多 喝 水，别 喝 酒。 | Ba lần. Uống nhiều nước, đừng uống rượu.
> 知道 了，谢谢 医生！ | Tôi biết rồi, cảm ơn bác sĩ! | 不客气，老师！ | 对不起，我 不 饿。

# Du lịch
+ 过 và 得 | Ai đi 过 đâu / Ai chạy 得 thế_nào | 过 sau động từ là “đã từng”. 得 sau động từ để tả làm việc đó ra sao.
我 去=đến 过 中国。 | Tôi đã từng đến Trung Quốc. | 得 来
你 吃 过 饺子 吗？ | Bạn đã từng ăn sủi cảo chưa? | 喝 得
我 没有=chưa 见=thấy 过 雪。 | Tôi chưa từng thấy tuyết. | 雨 得
他 跑 得 很 快。 | Anh ấy chạy rất nhanh. | 过 慢
你 说 得 很 好=hay。 | Bạn nói rất hay. | 过 不
+ 因为, 虽然, 如果 | 因为 … 所以 … / 虽然 … 但是 … / 如果 … 就 … | Mỗi cặp nối hai vế câu: vì … nên …, tuy … nhưng …, nếu … thì …
因为 下雨，所以 我 没有=không 去。 | Vì trời mưa nên tôi không đi. | 但是 虽然 | 因为 下雨 我 没有 去
虽然 很 累，但是 我 很 高兴。 | Tuy rất mệt nhưng tôi rất vui. | 所以 因为 | 虽然 我 很 累 但是 很 高兴 / 我 虽然 很 累 但是 很 高兴
如果 下雨，我 就 不 去。 | Nếu trời mưa thì tôi không đi. | 因为 也 | 如果 下雨 我 不 去
我 喜欢 夏天，因为 可以 游泳。 | Tôi thích mùa hè vì có thể bơi. | 冬天 如果 | 因为 可以 游泳 我 喜欢 夏天
虽然 汉语 很 难，但是 我 喜欢。 | Tuy tiếng Trung rất khó nhưng tôi thích. | 如果 容易 | 汉语 虽然 很 难 但是 我 喜欢
& Nhận phòng khách sạn | 🏨 | phòng | cô | c | Bạn tới khách sạn và muốn thuê phòng.
< 欢迎！你 要=cần 房间 吗？ | Chào mừng! Bạn cần phòng à?
> 对，我 要=cần 一 个=(đếm) 房间。 | Đúng rồi, tôi cần một phòng. | 对，我 要 一 个 西瓜。 | 不 对，他 很 忙。
< 你 住 几 天=ngày？ | Bạn ở mấy ngày?
> 我 住 两 天=ngày。 | Tôi ở hai ngày. | 我 住 在 越南。 | 现在 两 点。
< 请=xin 给 我 看=xem 护照。 | Cho tôi xem hộ chiếu.
> 这 是 我 的 护照。 | Đây là hộ chiếu của tôi. | 这 是 我 的 猫。 | 我 没有 去 过 学校。
< 你 的 房间 在 五 楼=tầng。 | Phòng của bạn ở tầng năm.
> 好=vâng，几 点 吃 早饭？ | Vâng, mấy giờ ăn sáng? | 好，你 几 岁？ | 五 个 太 少 了。
`;

const VI = Object.fromEntries(WORDS.map(w => [w.zi, w.vi.split(/[,(]/)[0].trim()]));
// Tên tệp là âm đọc kèm giọng, nên hai câu đọc y hệt nhau dùng chung một tệp.
function line(text, vi, voice) {
  const words = sentence(text).map(w => ({ ...w, vi: w.vi?.replaceAll('_', ' ') ?? VI[w.zi] }));
  const py = words.flatMap(w => w.py);
  const sounds = words.map(w => w.py.map(s => split(s).base + split(s).tone).join('')).join('-');
  return { words, vi, voice, py, zi: words.map(w => w.before + w.zi + w.after).join(''), audio: `audio/cau/${sounds}-${voice}.mp3` };
}
const order = words => words.map(w => w.zi).join(' ');
const splitSlash = text => text?.split(' / ') ?? [];

export const UNITS = RAW.split('\n# ').slice(1).map(block => {
  const [name, ...lessons] = block.trim().split(/\n(?=[+&] )/);
  return {
    name,
    lessons: lessons.map(part => {
      const [head, ...rows] = part.slice(2).split('\n').map(row => row.split(' | '));
      if (part[0] === '+') return {
        name: head[0], patterns: splitSlash(head[1]).map(p => p.split(' ').map(x => x.replaceAll('_', ' '))), note: head[2],
        lines: rows.map(([text, vi, extra, other], i) => {
          const own = line(text, vi, 'ca'[i % 2]);
          return { ...own, extra: sentence(extra), orders: [order(own.words), ...splitSlash(other)] };
        }),
      };
      const [title, icon, scene, cast, voice, intro] = head;
      return {
        name: title, img: img(icon), scene, cast, intro,
        lines: rows.map(([text, vi, ...wrong]) => {
          const mine = text[0] === '>';
          const says = mine ? 'ac'.replace(voice, '') : voice;
          const own = line(text.slice(2), vi, says);
          return { ...own, mine, orders: [order(own.words)], wrong: wrong.map(w => line(w, '', says)) };
        }),
      };
    }),
  };
});
export const LESSONS = UNITS.flatMap(u => u.lessons);
