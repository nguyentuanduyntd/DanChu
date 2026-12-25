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

# Hỏi thăm
+ 呢 | Câu_kể ai 呢 | 呢 để hỏi lại “còn … thì sao?”, khỏi phải nhắc lại cả câu.
我 很 好=khỏe，你 呢？ | Tôi rất khỏe, còn bạn? | 吗 不
我 是 越南 人，他 呢？ | Tôi là người Việt Nam, còn anh ấy? | 你 吗
爸爸 在 家，妈妈 呢？ | Bố ở nhà, còn mẹ thì sao? | 哥哥 吗
我 喝 茶，你们 呢？ | Tôi uống trà, còn các bạn? | 吃 吗
这 个 很 贵，那 个 呢？ | Cái này rất đắt, còn cái kia? | 便宜 吗
+ 谁 và 哪 | 谁 làm_gì / 哪 个 | Từ để hỏi đứng đúng chỗ của câu trả lời, không phải đảo lên đầu câu.
他 是 谁？ | Anh ấy là ai? | 什么 哪
谁 会 开车？ | Ai biết lái xe? | 什么 骑
你 喜欢 哪 个 颜色？ | Bạn thích màu nào? | 谁 不
你 要 哪 本 书？ | Bạn muốn quyển sách nào? | 谁 个
谁 是 你们 的 老师？ | Ai là giáo viên của các bạn? | 哪 什么 | 你们 的 老师 是 谁
& Gặp lại bạn cũ | 🤝 | phố | nữ | c | Trên phố, bạn gặp lại Tiểu Hoa sau một thời gian dài.
< 你好！你 好=khỏe 吗？ | Xin chào! Bạn có khỏe không?
> 我 很 好=khỏe，你 呢？ | Mình rất khỏe, còn bạn? | 我 很 饿，吃 吧。 | 她 是 谁？
< 我 也 很 好=khỏe。你 做 什么 工作？ | Mình cũng rất khỏe. Bạn làm nghề gì?
> 我 是 工程师，在 公司 上班。 | Mình là kỹ sư, làm ở công ty. | 公司 离 这里 很 近。 | 我 喜欢 喝 汤。
< 你 现在 住 在 哪里？ | Bây giờ bạn sống ở đâu?
> 我 住 在 北京。 | Mình sống ở Bắc Kinh. | 北京 很 冷。 | 我 去 洗澡。
< 我们 一起 吃 晚饭 吧！ | Chúng mình cùng ăn tối nhé!
> 好=được，你 想=muốn 吃 什么？ | Được, bạn muốn ăn gì? | 不，我 是 医生。 | 早上 很 安静。

# Tuổi và sinh nhật
+ 岁 | Ai số 岁 / Ai 几 岁 | Nói tuổi thì không cần 是. Hỏi tuổi trẻ nhỏ thì dùng 几 岁.
我 今年 二 十 岁。 | Năm nay tôi hai mươi tuổi. | 两 年 | 今年 我 二 十 岁
你 女儿 几 岁？ | Con gái bạn mấy tuổi? | 儿子 年
弟弟 比 我 小=kém 三 岁。 | Em trai kém tôi ba tuổi. | 大 很
爷爷 八 十 岁 了。 | Ông nội tám mươi tuổi rồi. | 奶奶 年
我 的 孩子=con 五 岁 了。 | Con tôi năm tuổi rồi. | 四 年
+ 月 và 号 | Số 月 số 号 / 星期 số | Tháng nói trước, ngày nói sau. Thứ thì lệch một so với tiếng Việt: 星期 五 là thứ sáu.
今天 十 月 一 号=ngày。 | Hôm nay là ngày một tháng mười. | 年 二
我 的 生日 是 五 月 八 号=ngày。 | Sinh nhật tôi là ngày tám tháng năm. | 年 岁
明天 星期=thứ 几？ | Ngày mai là thứ mấy? | 什么 号
今天 星期=thứ 五=sáu。 | Hôm nay là thứ sáu. | 六 号
考试=kỳ_thi 是 几 月 几 号=ngày？ | Kỳ thi là ngày mấy tháng mấy? | 什么 年
& Tiệc sinh nhật | 🎂 | phòng | nữ | c | Hôm nay sinh nhật bạn. Tiểu Hoa mang quà tới.
< 生日 快乐！这 是 给 你 的 礼物。 | Chúc mừng sinh nhật! Đây là quà cho bạn.
> 谢谢，我 很 喜欢！ | Cảm ơn, mình rất thích! | 对不起，我 没有 票。 | 不客气，明年 见！
< 你 今年 几 岁 了？ | Năm nay bạn mấy tuổi rồi?
> 我 今年 十 岁 了。 | Năm nay mình mười tuổi rồi. | 今年 是 新年。 | 我 有 十 块 钱。
< 蛋糕 真 漂亮！ | Bánh đẹp thật!
> 我 妈妈 做 的=(đấy)，请=mời 吃！ | Mẹ mình làm đấy, mời bạn ăn! | 我 妈妈 在 公司。 | 蛋糕 在 学校 学习。
< 真 好吃！ | Ngon thật!
> 你 再=thêm 吃 一点 吧。 | Bạn ăn thêm một chút đi. | 你 快 去 洗澡 吧。 | 这 个 太 脏 了。

# Trường học
+ 每 | Ai 每 天 都 làm_gì / 每 个 ai 都 làm_gì | 每 là “mỗi”. Sau nó thường có 都 đứng trước động từ.
我 每 天=ngày 都 学习 汉语。 | Ngày nào tôi cũng học tiếng Trung. | 也 年 | 每 天 我 都 学习 汉语
他 每 天=ngày 早上 都 跑步。 | Sáng nào anh ấy cũng chạy bộ. | 晚上 也 | 每 天 早上 他 都 跑步
每 个=(đếm) 学生 都 有 书包。 | Học sinh nào cũng có cặp sách. | 本 也
我们 每 年 都 去 旅游。 | Năm nào chúng tôi cũng đi du lịch. | 月 也 | 每 年 我们 都 去 旅游
每 个=(đếm) 人 都 喜欢 她。 | Ai cũng thích cô ấy. | 也 谁
+ 一下 | Làm_gì 一下 | 一下 sau động từ là “một chút, một lát”, nghe nhẹ nhàng và lịch sự hơn.
请=xin 等 一下。 | Xin đợi một lát. | 一点 来
我 看=xem 一下 你 的 书。 | Tôi xem sách của bạn một chút. | 一点 本
请=xin 问 一下，学校 在 哪里？ | Cho hỏi một chút, trường học ở đâu? | 一点 什么
你 来 一下。 | Bạn đến đây một lát. | 去 一点
我们=chúng_ta 休息 一下 吧。 | Chúng ta nghỉ một chút đi. | 一点 开始
& Trong lớp học | 🏫 | lớp | cô | c | Cô giáo đang dạy chữ mới và hỏi bạn.
< 你=em 懂 了 吗？ | Em hiểu chưa?
> 老师，这 个=(đếm) 字 怎么=thế_nào 读？ | Thưa cô, chữ này đọc thế nào ạ? | 老师，我 的 尺子 很 长。 | 我 喜欢 红 的 铅笔。
< 这 个=(đếm) 字 读 龙。 | Chữ này đọc là “lóng”.
> 是 什么 意思？ | Nghĩa là gì ạ? | 是 谁 的 鞋？ | 有 几 个 人？
< 是 一 个=(đếm) 动物。你=em 会 写 吗？ | Là một con vật. Em biết viết không?
> 我=em 不 会，请=nhờ 老师=cô 教 我=em。 | Em không biết, nhờ cô dạy em ạ. | 我 会 做 饺子。 | 动物 没有 作业。
< 好=được，你=em 看=nhìn 我=cô 写。 | Được, em nhìn cô viết nhé.
> 谢谢 老师=cô，我=em 懂 了。 | Cảm ơn cô, em hiểu rồi. | 谢谢 老师，我 吃 饱 了。 | 老师 的 头发 很 长。

# Gọi điện
+ 给 | Ai 给 ai đồ_gì / Ai 给 ai làm_gì | 给 là “cho”. Làm gì cho ai thì 给 cùng người đó đứng trước động từ.
我 给 妈妈 打电话。 | Tôi gọi điện cho mẹ. | 说话 爸爸
他 给=đưa 我 一 本 书。 | Anh ấy đưa tôi một quyển sách. | 个 拿
请=xin 给 我 一 杯=cốc 水。 | Cho tôi xin một cốc nước. | 本 茶
奶奶 给 我 做 饺子。 | Bà nội làm sủi cảo cho tôi. | 吃 爷爷
我 没有=không 给 他 打电话。 | Tôi không gọi điện cho anh ấy. | 你 说话
+ 让 và 告诉 | Ai 让 ai làm_gì / Ai 告诉 ai điều_gì | 让 là “bảo ai làm gì”, 告诉 là “nói cho ai biết”.
妈妈 让=bảo 我 洗 碗。 | Mẹ bảo tôi rửa bát. | 告诉 吃
老师 让=bảo 我们 写=làm 作业。 | Giáo viên bảo chúng tôi làm bài tập về nhà. | 告诉 读
请=xin 告诉 我 你 的 名字。 | Xin cho tôi biết tên bạn. | 让 说
医生 让=bảo 他 多 喝 水。 | Bác sĩ bảo anh ấy uống nhiều nước. | 告诉 酒
别 告诉 爸爸。 | Đừng nói cho bố biết. | 让 妈妈
& Bạn gọi điện tới | 📞 | phòng | nam | a | Điện thoại reo. Một người bạn gọi cho bạn.
< 喂，你好！你 在=đang 做 什么？ | A lô, xin chào! Bạn đang làm gì đấy?
> 我 在=đang 看=xem 电视。 | Mình đang xem ti vi. | 我 是 北京 人。 | 电话 在 桌子 上。
< 你 想=muốn 去 游泳 吗？ | Bạn có muốn đi bơi không?
> 想=muốn，但是 我 要=phải 写=làm 作业。 | Muốn, nhưng mình phải làm bài tập về nhà. | 想，我 的 手 很 小。 | 不，游泳 不 是 水果。
< 你 什么=nào 时候 能 写=làm 完=xong？ | Khi nào bạn làm xong được?
> 下午 四 点。 | Bốn giờ chiều. | 四 个 苹果。 | 下午 很 热。
< 好=được，我 四 点 给 你 打电话。 | Được, bốn giờ mình gọi cho bạn.
> 好=được，我 等 你 的 电话。 | Được, mình đợi điện thoại của bạn. | 好，我 买 你 的 手机。 | 不 是，我 的 狗 饿 了。

# Thời tiết
+ 快 | 快 chuyện_gì 了 | 快 … 了 là “sắp … rồi”.
快=sắp 下雨 了。 | Sắp mưa rồi. | 慢 不
电影 快=sắp 开始 了。 | Phim sắp bắt đầu rồi. | 慢 完
新年 快=sắp 到 了。 | Sắp đến năm mới rồi. | 去 过
我 快=sắp 到 家 了。 | Tôi sắp về đến nhà rồi. | 从 去
她 快=sắp 结婚 了。 | Cô ấy sắp kết hôn rồi. | 慢 毕业
+ 可能 và 会 | Khi_nào 会 thế_nào / Ai 可能 làm_gì | 会 còn có nghĩa “sẽ”, dùng khi đoán trước. 可能 là “có lẽ”.
明天 会=sẽ 下雨。 | Ngày mai trời sẽ mưa. | 昨天 了
他 可能 不 来 了=nữa。 | Có lẽ anh ấy không đến nữa. | 去 要
今天 会=sẽ 很 冷 吗？ | Hôm nay trời sẽ rất lạnh à? | 热 了
她 可能 在 学校。 | Có lẽ cô ấy ở trường. | 吗 去
下午 可能 会=sẽ 刮风。 | Buổi chiều có lẽ trời sẽ nổi gió. | 上午 下雪
& Trời sắp mưa | ☔ | phố | nữ | c | Bạn và Tiểu Hoa đang đi trên phố thì mây đen kéo tới.
< 快=sắp 下雨 了，你 有 雨伞 吗？ | Sắp mưa rồi, bạn có ô không?
> 没有，我 忘记 拿=mang 了。 | Không có, mình quên mang rồi. | 没有，我 没有 妹妹。 | 有，我 有 两 个 鸡蛋。
< 我们=chúng_mình 去 哪里 等 一下？ | Chúng mình đi đâu đợi một lát?
> 前面 有 一 个 超市。 | Phía trước có một siêu thị. | 我 的 裤子 很 长。 | 超市 会 唱歌。
< 明天 天气 怎么样？ | Ngày mai thời tiết thế nào?
> 明天 是 晴=nắng 天=trời。 | Ngày mai trời nắng. | 明天 我 八 岁。 | 天气 比 我 高。
< 太 好=tốt 了=(kèm_太)！我们=chúng_mình 去 爬山 吧。 | Tốt quá! Chúng mình đi leo núi đi.
> 好=được，明天 早上 见=gặp！ | Được, sáng mai gặp! | 好，昨天 晚上 见！ | 山 在 我 的 包 里。

# Trong nhà
+ 里 và 上 | Chỗ_nào 里 有 gì / Chỗ_nào 上 有 gì | Nơi chốn đứng đầu, rồi tới 有, rồi tới đồ vật: ở đâu có cái gì.
电冰箱 里 有 牛奶。 | Trong tủ lạnh có sữa bò. | 上 在
房间 里 有 两 个 窗户。 | Trong phòng có hai cái cửa sổ. | 二 在
桌子 上 有 什么？ | Trên bàn có cái gì? | 在 里
沙发 上 有 两 本 书。 | Trên ghế sofa có hai quyển sách. | 在 个
钱包 里 没有 钱。 | Trong ví không có tiền. | 在 上
+ 着 | Làm_gì 着 | 着 sau động từ tả trạng thái đang giữ nguyên: đang mở, đang ngồi, đang mặc.
门 还 开=mở 着。 | Cửa vẫn đang mở. | 关 了
灯 开=bật 着，他 在 家。 | Đèn đang bật, anh ấy ở nhà. | 关 有
他 坐 着 看=đọc 书。 | Anh ấy ngồi đọc sách. | 站 了
她 穿 着 红 裙子。 | Cô ấy đang mặc váy đỏ. | 裤子 了
老师 站 着 说话。 | Giáo viên đứng nói chuyện. | 坐 过
& Tìm chìa khóa | 🔑 | phòng | mẹ | c | Bạn sắp ra khỏi nhà mà không thấy chìa khóa đâu.
< 你=con 在=đang 找 什么？ | Con đang tìm gì thế?
> 我=con 在=đang 找 钥匙。 | Con đang tìm chìa khóa. | 我 在 等 飞机。 | 你 的 钥匙 是 新 的。
< 桌子 上 有 吗？ | Trên bàn có không?
> 没有，桌子 上 只 有 书。 | Không có, trên bàn chỉ có sách. | 没有，桌子 不 会 跑。 | 有，有 三 个 老师。
< 是 不 是 在 包 里？ | Có phải ở trong túi không?
> 我=con 看=xem 一下。对，在 包 里！ | Để con xem. Đúng rồi, ở trong túi! | 我 洗 一下。包 很 贵。 | 不，包 在 北京 上班。
< 太 好=tốt 了=(kèm_太)！快 去 吧。 | Tốt quá! Đi nhanh đi con.
> 妈妈，再见！ | Tạm biệt mẹ! | 妈妈，生日 快乐！ | 妈妈，你 是 谁？

# Nấu ăn
+ 用 | Ai 用 đồ_gì làm_gì | 用 là “dùng”. Dùng cái gì thì nói trước, làm gì thì nói sau.
我们 用 筷子=đũa 吃 面。 | Chúng tôi dùng đũa ăn mì. | 刀 喝
我 用 手机 照相。 | Tôi chụp ảnh bằng điện thoại di động. | 坐 电脑
她 用 牛奶 做 蛋糕。 | Cô ấy dùng sữa bò làm bánh ngọt. | 水 吃
可以 用 铅笔 写 吗？ | Viết bằng bút chì có được không? | 纸 读
我 不 会 用 这 个 锅。 | Tôi không biết dùng cái nồi này. | 碗 那
+ 完 | Làm_gì 完 了 / 没有 làm_gì 完 | 完 sau động từ là làm xong, làm hết. Chưa xong thì thêm 没有 phía trước và bỏ 了.
我 吃 完=xong 了。 | Tôi ăn xong rồi. | 喝 过
你 写=làm 完=xong 作业 了 吗？ | Bạn làm xong bài tập về nhà chưa? | 过 读 | 你 作业 写 完 了 吗 / 作业 你 写 完 了 吗 / 你 写 完 了 作业 吗
牛奶 喝 完=hết 了。 | Sữa bò uống hết rồi. | 吃 没有
这 本 书 我 看=đọc 完=xong 了。 | Quyển sách này tôi đọc xong rồi. | 个 过 | 我 看 完 这 本 书 了 / 我 看 完 了 这 本 书
他 还 没有=chưa 做 完=xong。 | Anh ấy vẫn chưa làm xong. | 了 也
& Nấu ăn cùng mẹ | 🍳 | phòng | mẹ | c | Mẹ đang nấu bữa tối, bạn vào giúp.
< 你=con 能 帮助 我=mẹ 吗？ | Con giúp mẹ được không?
> 可以=được，我=con 做 什么？ | Được ạ, con làm gì? | 可以，你 坐 飞机。 | 我 的 朋友 是 画家。
< 你=con 洗 一下 白菜 和 土豆。 | Con rửa cải thảo và khoai tây nhé.
> 洗 完=xong 了，还 要=cần 做 什么？ | Rửa xong rồi, còn cần làm gì nữa ạ? | 白菜 会 跳舞。 | 我 昨天 很 忙。
< 拿 一 个 碗 给 我=mẹ。 | Lấy cho mẹ một cái bát.
> 给 你=mẹ。今天 吃 什么？ | Của mẹ đây. Hôm nay ăn gì ạ? | 碗 里 有 老虎。 | 我 不 认识 碗。
< 吃 饺子，喝 鸡蛋 汤。 | Ăn sủi cảo, uống canh trứng.
> 太 好=tốt 了=(kèm_太)！我=con 最 喜欢 饺子。 | Tuyệt quá! Con thích sủi cảo nhất. | 太 远 了！我 坐 出租车。 | 饺子 是 我 的 同学。

# Sở thích
+ 喜欢 | Ai 喜欢 cái_gì / Ai 喜欢 làm_gì | 喜欢 đứng ngay trước thứ mình thích hoặc việc mình thích làm.
我 喜欢 听 音乐。 | Tôi thích nghe nhạc. | 看 想
你 喜欢 什么=nào 运动=môn_thể_thao？ | Bạn thích môn thể thao nào? | 哪里 谁
她 不 喜欢 吃 肉。 | Cô ấy không thích ăn thịt. | 喝 没有
爸爸 最 喜欢 钓鱼。 | Bố thích câu cá nhất. | 爬山 不
你 为什么 喜欢 猫？ | Vì sao bạn thích mèo? | 什么 狗 | 为什么 你 喜欢 猫
+ 一起 | Ai 和 ai 一起 làm_gì | 和 … 一起 là “cùng với …”. Cả cụm đứng trước động từ.
我 和 朋友 一起 跑步。 | Tôi chạy bộ cùng bạn bè. | 都 也 | 朋友 和 我 一起 跑步
我们=chúng_ta 一起 去 吧！ | Chúng ta cùng đi nhé! | 不 吗
你 想=muốn 和 我 一起 看=xem 电影 吗？ | Bạn có muốn xem phim cùng tôi không? | 呢 听
爸爸 和 妈妈 一起 做=nấu 晚饭。 | Bố và mẹ cùng nhau nấu bữa tối. | 吃 都 | 妈妈 和 爸爸 一起 做 晚饭
他 和 狗 一起 玩。 | Anh ấy chơi cùng con chó. | 猫 都 | 狗 和 他 一起 玩
& Rủ chơi thể thao | 🏸 | sân | nam | a | Một người bạn rủ bạn đi chơi thể thao.
< 你 喜欢 什么=nào 运动=môn_thể_thao？ | Bạn thích môn thể thao nào?
> 我 喜欢 羽毛球。 | Mình thích cầu lông. | 我 喜欢 牛肉。 | 运动 在 银行。
< 我 也 喜欢！你 每 天=ngày 都 玩 吗？ | Mình cũng thích! Ngày nào bạn cũng chơi à?
> 不，我 星期=thứ 六=bảy 玩。 | Không, thứ bảy mình chơi. | 不，我 每 天 都 刷牙。 | 对，我 没有 手。
< 明天 是 星期=thứ 六=bảy，一起 玩 吧！ | Mai là thứ bảy, cùng chơi nhé!
> 太 好=tốt 了=(kèm_太)！在 哪里 玩？ | Tốt quá! Chơi ở đâu? | 太 难 了！我 不 懂 数学。 | 明天 是 一 个 苹果。
< 在 学校 旁边 的 公园。 | Ở công viên bên cạnh trường.
> 好=được，我 三 点 到。 | Được, ba giờ mình đến. | 好，我 有 三 个 妹妹。 | 公园 三 岁 了。

# Ở công ty
+ 已经 | Ai 已经 làm_gì 了 / Ai 还 没有 làm_gì | 已经 … 了 là “đã … rồi”. 还 没有 là “vẫn chưa”.
他 已经 下班 了。 | Anh ấy đã tan làm rồi. | 没有 还
我 已经 买 票 了。 | Tôi đã mua vé rồi. | 还 卖 | 我 已经 买 了 票 / 票 我 已经 买 了
她 还 没有=chưa 起床。 | Cô ấy vẫn chưa thức dậy. | 已经 了
火车 已经 走=đi 了。 | Tàu hỏa đã đi rồi. | 来 还
你 还 没有=chưa 睡觉 吗？ | Bạn vẫn chưa ngủ à? | 已经 了
+ 觉得 | Ai 觉得 thế_nào | 觉得 là “thấy, cảm thấy”, dùng để nói ý kiến hay cảm giác của mình.
我 觉得=thấy 汉语 很 容易。 | Tôi thấy tiếng Trung rất dễ. | 看见 难
你 觉得=thấy 怎么样？ | Bạn thấy thế nào? | 怎么 看见
我 觉得=thấy 这 个 工作 太 累 了=(kèm_太)。 | Tôi thấy công việc này mệt quá. | 看见 忙
他 觉得=thấy 身体=người 不 舒服=khỏe。 | Anh ấy thấy trong người không khỏe. | 看见 没有
我 不 觉得=thấy 累。 | Tôi không thấy mệt. | 看见 没有
& Ở công ty | 💼 | phòng | chú | a | Quản lý tới bàn làm việc của bạn.
< 你 的 工作 做 完=xong 了 吗？ | Việc của bạn làm xong chưa?
> 还 没有=chưa，五 点 能 做 完=xong。 | Vẫn chưa, năm giờ thì làm xong được. | 没有，我 没有 头发。 | 做 完 了，我 是 猴子。
< 你 觉得=thấy 难 吗？ | Bạn thấy khó không?
> 不 难，但是 很 多。 | Không khó, nhưng rất nhiều. | 不 甜，但是 很 酸。 | 不 远，但是 很 黑。
< 好=được，你 休息 一下 吧。 | Được, bạn nghỉ một lát đi.
> 谢谢 经理，我 想=muốn 喝 咖啡。 | Cảm ơn quản lý, tôi muốn uống cà phê. | 经理，你 的 鞋 很 小。 | 谢谢，我 不 认识 经理。
< 我 也 想=muốn 喝，一起 去 吧。 | Tôi cũng muốn uống, cùng đi nào.
> 好=vâng，我 去 拿 杯子。 | Vâng, để tôi đi lấy cốc. | 好，我 去 骑 马。 | 咖啡 是 蓝 的。

# Mua vé
+ 还是 | A 还是 B | 还是 là “hay là”, dùng trong câu hỏi chọn một trong hai. Đừng thêm 吗 ở cuối.
你 喝 茶 还是=hay 咖啡？ | Bạn uống trà hay cà phê? | 和 吗 | 你 喝 咖啡 还是 茶
你 坐=đi 火车 还是=hay 飞机？ | Bạn đi tàu hỏa hay máy bay? | 和 吗 | 你 坐 飞机 还是 火车
他 是 老师 还是=hay 学生？ | Anh ấy là giáo viên hay học sinh? | 也 吗 | 他 是 学生 还是 老师
今天 去 还是=hay 明天 去？ | Hôm nay đi hay ngày mai đi? | 昨天 吗 | 明天 去 还是 今天 去
你 要 大 的=cái 还是=hay 小 的=cái？ | Bạn muốn cái to hay cái nhỏ? | 和 吗 | 你 要 小 的 还是 大 的
+ 小时 và 分钟 | Làm_gì số 个 小时 / Làm_gì số 分钟 | Làm trong bao lâu thì nói sau động từ, khác với mốc giờ luôn đứng trước động từ.
我 学 了=đã 两 个=(đếm) 小时。 | Tôi đã học hai tiếng đồng hồ. | 点 二
坐=đi 飞机 要=mất 三 个=(đếm) 小时。 | Đi máy bay mất ba tiếng đồng hồ. | 点 从
我 等 了=đã 十 分钟。 | Tôi đã đợi mười phút. | 点 小时
她 每 天=ngày 工作=làm_việc 八 个=(đếm) 小时。 | Mỗi ngày cô ấy làm việc tám tiếng đồng hồ. | 点 年 | 每 天 她 工作 八 个 小时
请=xin 休息 五 分钟。 | Xin nghỉ năm phút. | 点 小时
& Mua vé tàu | 🎫 | tiệm | cô | c | Bạn tới quầy vé để mua vé tàu.
< 你好！你 去 哪里？ | Xin chào! Bạn đi đâu?
> 我 要 去 北京。 | Tôi muốn đi Bắc Kinh. | 我 的 老师 很 忙。 | 北京 有 很 多 人。
< 你 要 上午 的 票 还是=hay 下午 的=(vé)？ | Bạn muốn vé buổi sáng hay buổi chiều?
> 上午 九 点 的=(vé)，谢谢。 | Vé chín giờ sáng, cảm ơn. | 上午 的 天气 很 好。 | 九 个 苹果，谢谢。
< 好=được，两 百 块。 | Được, hai trăm đồng.
> 要=phải 坐=đi 几 个=(đếm) 小时？ | Phải đi mấy tiếng? | 要 喝 几 杯 水？ | 你 有 几 个 孩子？
< 五 个=(đếm) 小时。 | Năm tiếng.
> 好=được，给 你 钱。 | Được, gửi bạn tiền. | 好，给 你 香蕉。 | 五 个 太 甜 了。

# Đổi đồ
+ 只 | Ai 只 làm_gì | 只 là “chỉ”, đứng ngay trước động từ.
我 只 有 十 块 钱。 | Tôi chỉ có mười đồng. | 都 没有
她 只 喝 水。 | Cô ấy chỉ uống nước. | 都 吃
我 只 想=muốn 睡觉。 | Tôi chỉ muốn ngủ. | 也 起床
他 只 会 说 英语。 | Anh ấy chỉ biết nói tiếng Anh. | 都 汉语
我们 只 买 蔬菜，不 买 肉。 | Chúng tôi chỉ mua rau củ, không mua thịt. | 都 卖 | 我们 不 买 肉 只 买 蔬菜
+ 再 | 再 làm_gì / 再 làm_gì 一 次 | 再 là “lại, thêm nữa”, đứng trước động từ, nói về việc chưa xảy ra.
请=xin 再 说 一 次。 | Xin nói lại một lần nữa. | 也 个
我 想=muốn 再=thêm 吃 一 个。 | Tôi muốn ăn thêm một cái nữa. | 也 次
你 明天 再 来 吧。 | Ngày mai bạn lại đến nhé. | 昨天 也 | 明天 你 再 来 吧
再=thêm 等 五 分钟。 | Đợi thêm năm phút nữa. | 点 也
我们=chúng_ta 再 看=xem 一 次 吧。 | Chúng ta xem lại một lần nữa đi. | 也 个
& Đổi giày | 👟 | tiệm | cô | c | Đôi giày bạn mua hôm qua hơi nhỏ. Bạn mang tới đổi.
< 你好！有 什么 事情 吗？ | Xin chào! Có việc gì không?
> 我 的 鞋 太 小 了=(kèm_太)，可以 换 吗？ | Giày của tôi nhỏ quá, đổi được không? | 我 的 狗 不 会 跑。 | 我 要 一 碗 饺子。
< 可以=được，你 要 大 一点 的=(đôi) 吗？ | Được, bạn cần đôi to hơn một chút à?
> 对，我 穿=đi 四 十 二 号=cỡ。 | Đúng rồi, tôi đi cỡ bốn mươi hai. | 对，我 四 十 二 岁。 | 不，我 喜欢 下雪。
< 给 你，你 穿=đi 一下。 | Của bạn đây, bạn đi thử xem.
> 很 舒服，我 要=lấy 这 个。 | Rất dễ chịu, tôi lấy đôi này. | 很 好吃，我 要 两 碗。 | 很 难，我 不 懂。
< 好=được，欢迎 再 来！ | Được, lần sau lại tới nhé!
> 谢谢，再见！ | Cảm ơn, tạm biệt! | 祝贺 你 结婚！ | 请 进，坐 吧！

# Động vật
+ 一样 | A 和 B 一样 thế_nào | 和 … 一样 là “giống như …”. Thêm tính từ vào cuối thì thành “… bằng nhau”.
我 和 哥哥 一样=bằng_nhau 高。 | Tôi và anh trai cao bằng nhau. | 比 很 | 哥哥 和 我 一样 高
这 两 本 书 一样 吗？ | Hai quyển sách này có giống nhau không? | 二 和
今天 和 昨天 一样=bằng_nhau 冷。 | Hôm nay lạnh như hôm qua. | 比 热 | 昨天 和 今天 一样 冷
他们 的 衣服 不 一样。 | Quần áo của họ không giống nhau. | 没有 和
姐姐 和 妈妈 一样=bằng_nhau 漂亮。 | Chị gái đẹp như mẹ. | 比 很 | 妈妈 和 姐姐 一样 漂亮
+ 没有 (so sánh) | A 没有 B thế_nào | 没有 còn dùng để so sánh kém: A 没有 B 高 là “A không cao bằng B”.
我 没有=không_bằng 哥哥 高。 | Tôi không cao bằng anh trai. | 比 不
猫 没有=không_bằng 狗 大。 | Mèo không to bằng chó. | 比 小
火车 没有=không_bằng 飞机 快。 | Tàu hỏa không nhanh bằng máy bay. | 慢 不
今天 没有=không_bằng 昨天 冷。 | Hôm nay không lạnh bằng hôm qua. | 比 明天
地铁 没有=không_bằng 出租车 贵。 | Tàu điện ngầm không đắt bằng taxi. | 比 便宜
& Ở sở thú | 🐼 | sân | embé | c | Bạn dẫn em gái đi sở thú.
< 你 看=nhìn！那 是 什么 动物？ | Nhìn kìa! Kia là con vật gì?
> 那 是 熊猫。 | Kia là gấu trúc. | 那 是 我 的 帽子。 | 动物 不 会 上网。
< 它 在=đang 吃 什么？ | Nó đang ăn gì?
> 它 在=đang 吃 竹子。 | Nó đang ăn tre. | 它 在 看 报纸。 | 竹子 很 聪明。
< 熊猫 和 老虎 一样=bằng_nhau 大 吗？ | Gấu trúc to bằng hổ à?
> 不，熊猫 没有=không_bằng 老虎 大。 | Không, gấu trúc không to bằng hổ. | 不，熊猫 没有 钱包。 | 对，老虎 是 蔬菜。
< 我=em 想=muốn 看=xem 猴子！ | Em muốn xem khỉ!
> 好=được，猴子 在 前面。 | Được, khỉ ở phía trước. | 好，猴子 在 书包 里。 | 我 没有 看 过 太阳。

# Đón khách
+ 进 và 出 | Đi 来 / Đi 去 | 来 là lại gần người nói, 去 là ra xa: 进 来 là “vào đây”, 出 去 là “ra ngoài”.
请=xin_mời 进 来=đây。 | Xin mời vào đây. | 出 从
他 出 去 了。 | Anh ấy đi ra ngoài rồi. | 进 来
妈妈 回=về 来=đây 了。 | Mẹ về rồi. | 出 进
你 什么=nào 时候 回=về 来=đây？ | Khi nào bạn về đây? | 几 进 | 什么 时候 你 回 来
我们=chúng_ta 上=lên 去 吧。 | Chúng ta đi lên đi. | 下 来
+ 时候 | Chuyện_gì 的 时候 chuyện_gì | … 的 时候 là “khi …”. Nó đứng cuối vế, còn “khi” của tiếng Việt đứng đầu vế.
我 睡觉 的 时候=khi，他 在=đang 看=đọc 书。 | Khi tôi ngủ, anh ấy đang đọc sách. | 吗 起床
吃 早饭 的 时候=khi，别 说话。 | Khi ăn sáng thì đừng nói chuyện. | 喝 呢
下雨 的 时候=khi，我 不 出 去。 | Khi trời mưa tôi không ra ngoài. | 下雪 呢 | 我 下雨 的 时候 不 出 去
小 的 时候=khi，我 很 害怕 狗。 | Khi còn nhỏ tôi rất sợ chó. | 大 猫 | 我 小 的 时候 很 害怕 狗
开车 的 时候=khi，不 可以 打电话。 | Khi lái xe không được gọi điện. | 骑 呢
& Khách tới nhà | 🚪 | phòng | nữ | c | Có tiếng gõ cửa. Tiểu Hoa tới nhà bạn chơi.
< 你好！我 可以 进 来=đây 吗？ | Xin chào! Mình vào được không?
> 欢迎，请=mời 进！ | Chào mừng, mời vào! | 欢迎，请 出 去！ | 谢谢，我 很 饱。
< 你 的 家 真 干净！ | Nhà bạn sạch thật!
> 谢谢，请=mời 坐。你 喝 什么？ | Cảm ơn, mời ngồi. Bạn uống gì? | 对不起，我 没有 书包。 | 家 里 有 沙漠。
< 有 牛奶 吗？ | Có sữa bò không?
> 有，请=xin 等 一下。 | Có, xin đợi một lát. | 有，牛 在 山 上。 | 没有，我 没有 耳朵。
< 谢谢 你！ | Cảm ơn bạn!
> 不客气，喝 吧。 | Đừng khách sáo, uống đi. | 没关系，你 错 了。 | 对不起，我 不 冷。

# Học tiếng Trung
+ 知道 | Ai 知道 điều_gì | 知道 là biết một thông tin, 会 là biết làm một việc, 认识 là quen một người.
我 不 知道 他 的 名字。 | Tôi không biết tên của anh ấy. | 会 认识
你 知道 他 住 在 哪里 吗？ | Bạn có biết anh ấy sống ở đâu không? | 会 什么
我 知道 怎么=thế_nào 走=đi。 | Tôi biết đi thế nào. | 认识 什么
谁 知道 这 个=(đếm) 字 的 意思？ | Ai biết ý nghĩa của chữ này? | 会 认识
妈妈 不 知道 我 病 了。 | Mẹ không biết tôi ốm rồi. | 会 药
+ 为什么 | Ai 为什么 làm_gì / 因为 lý_do | 为什么 là “vì sao”, đứng trước động từ. Câu trả lời bắt đầu bằng 因为.
你 为什么 学 汉语？ | Vì sao bạn học tiếng Trung? | 因为 什么 | 为什么 你 学 汉语
她 为什么 哭？ | Vì sao cô ấy khóc? | 因为 笑 | 为什么 她 哭
你 为什么 没有=không 来？ | Vì sao bạn không đến? | 因为 什么 | 为什么 你 没有 来
因为 我 生病 了。 | Vì tôi bị ốm rồi. | 为什么 所以
他 为什么 不 高兴？ | Vì sao anh ấy không vui? | 因为 难过 | 为什么 他 不 高兴
& Bạn cùng lớp | 📚 | lớp | nữ | c | Trong lớp tiếng Trung, bạn cùng lớp hỏi chuyện bạn.
< 你 为什么 学 汉语？ | Vì sao bạn học tiếng Trung?
> 因为 我 想=muốn 去 中国 工作=làm_việc。 | Vì mình muốn đi Trung Quốc làm việc. | 因为 我 的 鞋 很 脏。 | 因为 今天 没有 太阳。
< 你 学 几 年 了？ | Bạn học mấy năm rồi?
> 我 学 一 年 了。 | Mình học một năm rồi. | 我 有 一 个 锅。 | 今年 我 不 哭。
< 你 觉得=thấy 汉语 难 吗？ | Bạn thấy tiếng Trung khó không?
> 写 字 很 难，说话 不 难。 | Viết chữ rất khó, nói chuyện không khó. | 汉语 在 桌子 上。 | 我 觉得 水 很 贵。
< 你 说 得 很 好=hay！ | Bạn nói rất hay!
> 谢谢，我 每 天=ngày 都 练习。 | Cảm ơn, ngày nào mình cũng luyện tập. | 谢谢，我 每 天 都 洗澡。 | 对不起，我 不 说 了。

# Kế hoạch
+ 准备 và 希望 | Ai 准备 làm_gì / Ai 希望 điều_gì | 准备 là “chuẩn bị”, còn có nghĩa “định làm”. 希望 là “hy vọng, mong”.
我 准备=định 明年 去 中国。 | Tôi định năm sau đi Trung Quốc. | 去年 开始 | 我 明年 准备 去 中国 / 明年 我 准备 去 中国
我 希望=mong 明天 不 下雨。 | Tôi mong ngày mai không mưa. | 准备 昨天
你 准备=định 买 什么？ | Bạn định mua cái gì? | 卖 谁
她 希望=mong 孩子=con 快乐。 | Cô ấy mong con vui vẻ. | 准备 难过
大家 都 准备 好=xong 了 吗？ | Mọi người đều chuẩn bị xong chưa? | 希望 坏
+ 次 | Làm_gì số 次 / 第一 次 làm_gì | 次 là “lần”, đứng sau động từ. Riêng 第一 次 “lần đầu tiên” đứng trước động từ.
我 去=đến 过 两 次 北京。 | Tôi đã từng đến Bắc Kinh hai lần. | 二 个 | 我 去 过 北京 两 次 / 北京 我 去 过 两 次
这 是 我 第一 次 坐=đi 飞机。 | Đây là lần đầu tiên tôi đi máy bay. | 一 个
请=xin 读 三 次。 | Xin đọc ba lần. | 个 写
药 一 天=ngày 吃=uống 两 次。 | Thuốc một ngày uống hai lần. | 二 个 | 一 天 吃 两 次 药
这 个=(đếm) 电影 我 看=xem 过 一 次。 | Phim này tôi đã từng xem một lần. | 本 第一 | 我 看 过 一 次 这 个 电影
& Kế hoạch năm mới | 🎆 | phòng | anh | a | Sắp tới năm mới, một người bạn hỏi chuyện bạn.
< 新年 你 准备=định 去 哪里？ | Năm mới bạn định đi đâu?
> 我 准备=định 回 家。 | Mình định về nhà. | 我 准备 洗 袜子。 | 新年 是 红 的。
< 你 怎么=thế_nào 回 去？ | Bạn về bằng cách nào?
> 坐=đi 火车，我 已经 买 票 了。 | Đi tàu hỏa, mình đã mua vé rồi. | 坐 椅子，我 已经 累 了。 | 我 用 筷子 吃。
< 要=mất 几 个=(đếm) 小时？ | Mất mấy tiếng?
> 八 个=(đếm) 小时，很 远。 | Tám tiếng, rất xa. | 八 块 钱，很 便宜。 | 八 点 我 起床。
< 新年 快乐！ | Chúc mừng năm mới!
> 新年 快乐！明年 见=gặp！ | Chúc mừng năm mới! Năm sau gặp nhé! | 生日 快乐！你 几 岁？ | 新年 很 辣！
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
