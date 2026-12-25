import { WORDS, img } from './words.js';
import { TIMES } from './times.js';

// Từ hay gặp trong truyện và trong câu mà không nằm trong các từ có hình.
const EXTRA = Object.fromEntries(`
的 de|了 le|吗 ma|呢 ne|吧 ba|在 zài|有 yǒu|没有 méi yǒu|很 hěn|也 yě|都 dōu|和 hé|太 tài|就 jiù|还 hái|可是 kě shì|啊 ā
这 zhè|这里 zhè lǐ|那里 nà lǐ|哪里 nǎ lǐ|谁 shéi|什么 shén me|怎么 zěn me|为什么 wèi shén me|几 jǐ|它 tā|他们 tā men|人 rén
个 gè|只 zhī|本 běn|支 zhī|两 liǎng|大 dà|小 xiǎo|好 hǎo|多 duō|慢 màn|甜 tián|酸 suān|疼 téng|绿色 lǜ sè|黑色 hēi sè
叫 jiào|去 qù|来 lái|要 yào|给 gěi|带 dài|坐 zuò|穿 chuān|张开 zhāng kāi|喜欢 xǐ huan|刷牙 shuā yá|跑步 pǎo bù|唱歌 chàng gē|一起 yī qǐ
上 shàng|里 lǐ|里面 lǐ miàn|后面 hòu miàn|身上 shēn shang|今天 jīn tiān|每天 měi tiān|现在 xiàn zài|早上 zǎo shang|中午 zhōng wǔ|下午 xià wǔ|晚上 wǎn shang
小花 xiǎo huā|小龙 xiǎo lóng|杯 bēi|见 jiàn|还是 hái shì
`.trim().split(/[|\n]/).map(x => [x.slice(0, x.indexOf(' ')), x.slice(x.indexOf(' ') + 1).split(' ')]));

// Diễn viên có thân: hình đầu, màu áo, màu tay. Không có màu áo thì là thân gấu trúc.
export const CAST = {
  nam: ['👦', '#2f86c9', '#ffca28'], nữ: ['👧', '#ef8a3c', '#ffca28'], bạn: ['🧒', '#3aa679', '#ffca28'], em: ['👶', '#8fd0c0', '#ffca28'],
  embé: ['👧', '#8b6fd6', '#ffca28'], anh: ['👦', '#3aa679', '#ffca28'], mẹ: ['👩', '#8b6fd6', '#ffca28'], cô: ['👩', '#d9534a', '#ffca28'], bácsĩ: ['👨', '#ffffff', '#ffca28'], chú: ['👨', '#2f86c9', '#ffca28'],
  mèo: ['🐱', '#4fb39a', '#ffc022'], chó: ['🐶', '#d9534a', '#e0a878'], thỏ: ['🐰', '#5a9bd8', '#f1f1f1'], trúc: ['🐼'],
};
export const look = name => img(CAST[name]?.[0] ?? name);

// # tên truyện | hình | bối cảnh mở đầu (các bối cảnh nằm trong film.js)
// = giọng (a nam, c nữ) | dàn cảnh | câu, cách nhau giữa các từ | nghĩa
//   Dàn cảnh: #tên đổi bối cảnh; còn lại là diễn viên hoặc emoji kèm x (0-100), ^cao, *cỡ, ~động tác, ! người đang nói.
// ? câu chứa đáp án | câu hỏi | đáp án đúng | sai | sai
// Sửa câu thì xóa tệp tiếng của câu đó rồi chạy tools/stories.py. Thêm emoji mới thì chạy tools/pictures.mjs.
const RAW = `
# Bạn mới | 👋 | sân
= a | nam26~wave! nữ74 | 你好！你 叫 什么 名字？ | Xin chào! Bạn tên là gì?
= c | nam26 nữ74! | 我 叫 小花。你 呢？ | Mình tên là Tiểu Hoa. Còn bạn?
= a | nam26! nữ74 bạn50*.7~sway | 我 叫 小龙。他 是 谁？ | Mình tên là Tiểu Long. Cậu ấy là ai?
= c | nam26 nữ74! bạn50*.7~wave | 他 是 我 的 朋友。 | Cậu ấy là bạn của mình.
= a | nam20~jump! nữ80~jump bạn50*.9~jump | 我们 都 是 朋友！ | Chúng mình đều là bạn!
= c | nam20 nữ80~wave! bạn50*.9~wave | 谢谢 你！再见！ | Cảm ơn bạn! Tạm biệt!
? 2 | Cô bé tên là gì? | Tiểu Hoa | Tiểu Long | Tiểu Minh
? 4 | Cậu bé kia là ai? | Bạn của Tiểu Hoa | Em trai của Tiểu Hoa | Thầy giáo
? 6 | Cuối truyện, Tiểu Hoa nói gì? | Cảm ơn và tạm biệt | Xin lỗi | Xin mời

# Mấy quả táo? | 🍎 | sân
= c | nam20 nữ80! ❓50^56~bubble | 你 有 几 个 苹果？ | Bạn có mấy quả táo?
= a | nam20! nữ80 🍎9^62*.45 🍎20^64*.45 🍎31^62*.45 | 我 有 三 个 苹果。 | Mình có ba quả táo.
= c | nam20 nữ80! 🍎9^62*.45 🍎20^64*.45 🍎31^62*.45 🍎66^59*.45 🍎77^59*.45 🍎88^59*.45 🍎72^68*.45 🍎83^68*.45 | 我 有 五 个 苹果。 | Mình có năm quả táo.
= a | nam16*.9! nữ84*.9 🍎33*.45 🍎44*.45 🍎55*.45 🍎66*.45 🍎38^9*.45 🍎49^9*.45 🍎60^9*.45 🍎49^18*.45 | 我们 有 八 个 苹果！ | Chúng mình có tám quả táo!
= c | nam14*.8 nữ87*.8 🍎27*.45 🍎38*.45 🍎49*.45 🍎60*.45 🍎32^9*.45 🍎43^9*.45 🍎54^9*.45 🍎68^14*.45~shake chó68*.7~jump | 小 狗 吃 了 一 个 苹果。 | Chú chó con ăn mất một quả táo.
= a | nam20! nữ82 🍎33*.45 🍎44*.45 🍎55*.45 🍎66*.45 🍎38^9*.45 🍎49^9*.45 🍎60^9*.45 | 没关系，还 有 七 个！ | Không sao, vẫn còn bảy quả!
? 2 | Cậu bé có mấy quả táo? | Ba | Năm | Tám
? 5 | Ai ăn mất một quả? | Chú chó con | Chú mèo con | Cậu bé
? 6 | Cuối cùng còn mấy quả? | Bảy | Tám | Sáu

# Nhà mình | 🏠 | sân
= c | 🏠42*2.6 nữ80*.9~wave! | 这 是 我 的 家。 | Đây là nhà mình.
= c | #khám bácsĩ38 nữ78*.75! 🩺62^48~bubble | 我 爸爸 是 医生。 | Bố mình là bác sĩ.
= c | #lớp cô38 nữ78*.75! 📖62^48~bubble | 我 妈妈 是 老师。 | Mẹ mình là giáo viên.
= c | #lớp anh30 nữ70! 🎒50^56~bubble | 哥哥 是 学生，我 也 是 学生。 | Anh trai là học sinh, mình cũng là học sinh.
= c | #phòng nữ68! em32*.6~sway | 弟弟 很 小。 | Em trai còn bé lắm.
= c | #phố nữ78*.9! em34*.6~jump 🚓60*1.1~shake | 他 说：“我 是 警察！” | Em bảo: “Em là cảnh sát!”
? 2 | Bố làm nghề gì? | Bác sĩ | Giáo viên | Cảnh sát
? 4 | Ai là học sinh? | Anh trai và cô bé | Bố và mẹ | Em trai
? 6 | Em trai bảo mình là ai? | Cảnh sát | Bác sĩ | Học sinh

# Ai nằm trên giường? | 🐱 | phòng
= c | mèo50~sway! 🛏️74^54~bubble | 小 猫 很 累，它 想 睡觉。 | Mèo con rất mệt, nó muốn ngủ.
= c | 🛏️64*2.4 chó66^17*.62~sleep mèo20~jump! | 它 的 床 上 有 一 只 狗！ | Trên giường của nó có một chú chó!
= c | 🛏️64*2.4 thỏ66^17*.62~sleep chó20~shake! | 狗 的 床 上 有 一 只 兔子。 | Trên giường của chó có một chú thỏ.
= c | 🛏️64*2.4 trúc66^17*.62~sleep thỏ20~shake! | 兔子 的 床 上 有 一 只 熊猫！ | Trên giường của thỏ có một chú gấu trúc!
= c | trúc50~shake! | 熊猫 没有 床。 | Gấu trúc không có giường.
= c | #tối trúc50^4*1.1~sleep mèo56^30*.55~sleep | 小 猫 在 熊猫 身上 睡觉 了。 | Thế là mèo con ngủ trên người gấu trúc.
? 1 | Mèo con muốn làm gì? | Ngủ | Ăn | Chạy
? 2 | Ai nằm trên giường của mèo? | Chú chó | Chú thỏ | Gấu trúc
? 6 | Cuối cùng mèo con ngủ ở đâu? | Trên người gấu trúc | Trên giường của chó | Trên ghế

# Mua dưa hấu | 🍉 | tiệm
= a | nam20~wave! nữ80 🍉43*.8 🍋57*.55 | 你好！你 买 什么？ | Chào bạn! Bạn mua gì?
= c | nam20 nữ80! 🍉43*.8 🍋57*.55 | 我 想 买 一 个 西瓜。 | Mình muốn mua một quả dưa hấu.
= a | nam20! nữ80 🍉46^14*1.3~pulse 🍋60*.55 | 这 个 很 大，也 很 甜。 | Quả này rất to, cũng rất ngọt.
= c | nam20 nữ80! 🍉38*.7 🍋54^20*1~pulse | 这 是 什么？是 橘子 吗？ | Đây là gì? Là quả quýt à?
= a | nam20~shake! nữ80 🍉38*.7 🍋54^20*1.2~shake | 不 是，这 是 柠檬，很 酸！ | Không phải, đây là quả chanh, chua lắm!
= c | nam20 nữ78~jump! 🍉58^16*1 🍋40*.55 | 好，我 买 西瓜，不 买 柠檬。 | Vậy mình mua dưa hấu, không mua chanh.
? 3 | Quả dưa hấu thế nào? | To và ngọt | Nhỏ và chua | To nhưng chua
? 5 | Quả chanh có vị gì? | Chua | Ngọt | Cay
? 6 | Cô bé mua gì? | Dưa hấu | Quả chanh | Quả quýt

# Ăn gì đây? | 🥟 | quán
= a | nam18! nữ82 ❓50^56~bubble | 你 想 吃 什么？ | Bạn muốn ăn gì?
= c | nam18 nữ82! 🥟50^19*1~pulse | 我 想 吃 饺子。你 呢？ | Mình muốn ăn sủi cảo. Còn bạn?
= a | nam18! nữ82 🥟60^19*.8 🍜40^19*.9~pulse | 我 吃 面，我 不 喜欢 饺子。 | Mình ăn mì, mình không thích sủi cảo.
= c | nam18 nữ82! 🍜38^19*.8 🍵52^19*.8~pulse 🥟63^19*.7 | 你 喝 茶 吗？ | Bạn uống trà không?
= a | nam18~shake! nữ82 🍜38^19*.8 💧52^20*.8~pulse 🥟63^19*.7 | 不 喝，我 喝 水。 | Không, mình uống nước.
= c | nam18~jump nữ82~jump! 🍰50^19*1.2~pulse | 我们 一起 吃 蛋糕，好 吗？ | Chúng mình cùng ăn bánh ngọt nhé?
? 2 | Cô bé muốn ăn gì? | Sủi cảo | Mì | Cơm
? 5 | Cậu bé uống gì? | Nước | Trà | Sữa bò
? 6 | Cô bé rủ cùng ăn món gì? | Bánh ngọt | Sủi cảo | Mì

# Chìa khóa đâu rồi? | 🔑 | phòng
= a | nam50~shake! 🔑76^54~bubble | 我 的 钥匙 在 哪里？ | Chìa khóa của mình đâu rồi?
= c | nam22 nữ80! 🪑50*1.2 | 在 椅子 上 吗？ | Có ở trên ghế không?
= a | nam26~shake! nữ82 🪑54*1.2~shake | 不 在 椅子 上。 | Trên ghế không có.
= c | nam16 nữ86! 🛋️50*1.8 | 在 沙发 上 吗？ | Có ở trên sofa không?
= a | nam20~shake! nữ88 🛋️52*1.8~shake | 也 不 在 沙发 上。 | Trên sofa cũng không có.
= c | nam16 nữ86! chó50*.9~jump 🔑50^14*.5~jump | 你 看！钥匙 在 小 狗 嘴 里！ | Nhìn kìa! Chìa khóa trong miệng chú chó!
? 1 | Cậu bé tìm gì? | Chìa khóa | Điện thoại | Cái ô
? 5 | Hai bạn đã tìm ở đâu? | Trên ghế và sofa | Trên giường | Trong cặp sách
? 6 | Chìa khóa ở đâu? | Trong miệng chú chó | Trên sofa | Trong cái cốc

# Trong cặp có gì? | 🎒 | lớp
= c | nam22 nữ80! 🎒50*1.2~pulse | 你 的 书包 很 大！ | Cặp của bạn to thật!
= c | nam22 nữ80! 🎒50*1.1 ❓50^50~bubble | 里面 有 什么？ | Bên trong có gì thế?
= a | nam20! nữ82 🎒50*1 📕37^34*.6 📗50^40*.6 📘63^34*.6 📓50^58*.6 | 有 三 本 书 和 一 个 本子。 | Có ba quyển sách và một quyển vở.
= c | nam20 nữ82! 🎒50*1 🖊️50^50~bubble | 你 有 笔 吗？ | Bạn có bút không?
= a | nam20~shake! nữ82 🎒50*1 | 对不起，我 没有 笔。 | Xin lỗi, mình không có bút.
= a | nam16~jump! nữ86~jump 🎒50*1.3 mèo50^27*.55~jump | 啊！书包 里 有 一 只 猫！ | A! Trong cặp có một con mèo!
? 3 | Trong cặp có mấy quyển sách? | Ba | Một | Năm
? 5 | Cậu bé không có gì? | Bút | Sách | Vở
? 6 | Trong cặp còn có con gì? | Con mèo | Con chó | Con chuột

# Đau răng | 🦷 | khám
= c | bácsĩ24 nữ74~shake! 🦷50^56~bubble | 医生，我 牙 疼。 | Bác sĩ ơi, cháu đau răng.
= a | bácsĩ30! nữ72 👄52^58~bubble | 请 张开 嘴。 | Cháu há miệng ra nào.
= a | bácsĩ26! nữ74 🍬50^56~bubble | 你 喜欢 吃 糖 吗？ | Cháu có thích ăn kẹo không?
= c | bácsĩ24 nữ74~jump! 🍬46^50*.6~jump 🍬60^66*.6~jump 🍬74^68*.6~jump 🍬88^64*.6~jump | 喜欢，我 每天 都 吃 糖。 | Thích ạ, ngày nào cháu cũng ăn kẹo.
= a | bácsĩ26~shake! nữ76 🪥50^22*1.2~shake | 不 好！你 要 每天 刷牙。 | Không tốt! Cháu phải đánh răng mỗi ngày.
= c | bácsĩ24~wave nữ74~wave! | 好，谢谢 医生！ | Vâng, cháu cảm ơn bác sĩ!
? 1 | Cô bé đau ở đâu? | Răng | Tai | Chân
? 4 | Ngày nào cô bé cũng ăn gì? | Kẹo | Bánh mì | Quả táo
? 5 | Bác sĩ dặn làm gì mỗi ngày? | Đánh răng | Uống sữa | Chạy bộ

# Trời lạnh rồi | 🧣 | tuyết
= c | nam28~shake mẹ72! | 今天 很 冷。 | Hôm nay rất lạnh.
= c | nam28 mẹ72! 🎩50^56~bubble | 你 的 帽子 呢？ | Mũ của con đâu?
= a | nam28~jump! mẹ72 🎩28^47*.75~jump | 帽子 在 这里，妈妈。 | Mũ ở đây ạ, mẹ.
= c | nam28 mẹ72! 🎩28^47*.75 🧤42^56*.8~bubble 🧣62^56*.8~bubble | 手套 和 围巾 呢？ | Thế găng tay và khăn quàng đâu?
= a | nam28~jump! mẹ72 🎩28^47*.75~jump 🧣28^10*.7~jump 🧤50^20*.7~jump | 都 在 这里！ | Có cả ở đây ạ!
= c | nam28 mẹ72~shake! 🎩28^47*.75 🧣28^10*.7 👟50*.9~jump | 可是 你 没有 穿 鞋！ | Nhưng con chưa đi giày!
? 1 | Hôm nay trời thế nào? | Rất lạnh | Rất nóng | Có mưa
? 4 | Hỏi mũ xong, mẹ hỏi gì nữa? | Găng tay và khăn quàng | Kính mắt | Cái ô
? 6 | Cậu bé quên gì? | Đi giày | Đội mũ | Đeo găng tay

# Con mèo màu xanh | 🎨 | vẽ
= a | nam14*.9! nữ86*.9 🎨86^54*.6 | 你 在 画 什么？ | Bạn đang vẽ gì thế?
= c | nam14*.9 nữ86*.9! 🐱50^26*1.2~green~pulse | 我 在 画 一 只 绿色 的 猫。 | Mình đang vẽ một con mèo màu xanh lá.
= a | nam14*.9~shake! nữ86*.9 🐱50^26*1.2~green | 猫 不 是 绿色 的！ | Mèo đâu có màu xanh lá!
= c | nam14*.9 nữ86*.9! 🐱50^26*1.2~green ✏️86^54*.7~bubble | 我 没有 黑色 的 笔。 | Mình không có bút màu đen.
= a | nam14*.9! nữ86*.9 🐱50^26*1.2~green 🖊️32^18*.7~pulse | 给 你，我 有 一 支。 | Cho bạn này, mình có một cây.
= c | nam14*.9~jump nữ86*.9~jump! 🐱50^26*1.2~green 👀50^34*.5~pulse | 谢谢！现在 它 有 黑色 的 眼睛 了。 | Cảm ơn! Giờ nó có đôi mắt đen rồi.
? 2 | Con mèo trong tranh màu gì? | Xanh lá | Vàng | Trắng
? 4 | Cô bé không có bút màu gì? | Đen | Đỏ | Tím
? 6 | Cô bé vẽ thêm gì màu đen? | Đôi mắt | Cái mũi | Đôi tai

# Trăng đi đâu? | 🌙 | đêm
= a | nam30! mẹ72 ❓50^56~bubble | 妈妈，月亮 在 哪里？ | Mẹ ơi, mặt trăng đâu rồi?
= c | nam30 mẹ72! 🌙46^59*.9 ☁️56^55*1.1~drift | 月亮 在 云 后面。 | Mặt trăng ở sau đám mây.
= a | nam30! mẹ72 ⭐20^68*.4~pulse ⭐50^64*.5~pulse ⭐80^68*.4~pulse | 星星 呢？ | Thế còn các ngôi sao?
= c | nam30 mẹ72! ⭐20^68*.4 ⭐50^64*.5 ⭐80^68*.4 💤60^70*.5~pulse | 星星 都 睡觉 了。 | Các ngôi sao ngủ hết rồi.
= a | nam30! mẹ72 ☀️50^56~bubble | 太阳 也 睡觉 了 吗？ | Mặt trời cũng ngủ rồi ạ?
= c | #tối 🛏️36*2 nam38^14*.55~sleep mẹ82! | 是 的，你 也 睡觉 吧！ | Đúng rồi, con cũng ngủ đi!
? 2 | Mặt trăng ở đâu? | Sau đám mây | Trên núi | Dưới biển
? 4 | Các ngôi sao đang làm gì? | Ngủ | Hát | Cười
? 6 | Mẹ bảo cậu bé làm gì? | Đi ngủ | Đi tắm | Đi học

# Đi công viên | 🚌 | phố
= a | nam24! nữ76 🏞️50^56~bubble | 我们 怎么 去 公园？ | Chúng mình đi công viên bằng gì?
= c | nam14*.8 nữ86*.8! 🚌50*1.5~shake | 坐 公共汽车 吧。 | Đi xe buýt đi.
= a | nam14*.8~shake! nữ86*.8 🚌44*1.5~shake | 公共汽车 太 慢 了。 | Xe buýt chậm quá.
= c | nam14*.8 nữ86*.8! 🚇50*1.4 | 坐 地铁 呢？ | Thế đi tàu điện ngầm?
= a | nam14*.8~shake! nữ86*.8 🚇50*1.4~shake 👥40^40*.7 👥60^40*.7 | 地铁 里 人 太 多 了。 | Trong tàu điện ngầm đông người quá.
= c | #sân nam34~run nữ66~run! 🌻10*.7 🌻92*.7 | 公园 就 在 那里，我们 走 吧！ | Công viên ngay kia kìa, mình đi bộ thôi!
? 1 | Hai bạn muốn đi đâu? | Công viên | Sân bay | Bệnh viện
? 3 | Cậu bé chê xe buýt thế nào? | Chậm quá | Đông quá | Nóng quá
? 6 | Cuối cùng hai bạn đi bằng gì? | Đi bộ | Xe buýt | Tàu điện ngầm

# Một ngày của Tiểu Long | 🏃 | sân
= c | nam50~run 🌻14*.7 🌻88*.7 | 早上，小龙 去 公园 跑步。 | Buổi sáng, Tiểu Long ra công viên chạy bộ.
= c | #quán nam20~munch 🍜42^19*.9 🍜60^19*.9 | 中午，他 吃 了 两 碗 面。 | Buổi trưa, cậu ăn hai bát mì.
= c | #tiệm nam32~run 📖64^18*1~pulse | 下午，他 去 商店 买 书。 | Buổi chiều, cậu ra cửa hàng mua sách.
= c | #phòng nam40 📖64^18*1 | 晚上，他 想 看 书。 | Buổi tối, cậu muốn đọc sách.
= c | #phòng nam26~shake 📖8^8*.6 embé72~dance 🎤54^26*.7~shake 🎶50^62*.7~pulse | 可是 妹妹 在 唱歌。 | Nhưng em gái đang hát.
= c | #phòng nam30~dance embé70~dance 🎶50^60*.8~pulse | 他 不 看 书 了，他 去 跳舞！ | Cậu không đọc sách nữa, cậu đi nhảy múa!
? 1 | Buổi sáng Tiểu Long làm gì? | Chạy bộ | Bơi | Tắm
? 3 | Cậu mua gì ở cửa hàng? | Sách | Bút | Mì
? 5 | Ai đang hát? | Em gái | Mẹ | Bạn cùng lớp

# Chú chó bị ốm | 🐶 | sân
= c | nam28~cry nữ74! | 你 怎么 了？你 为什么 哭？ | Bạn sao thế? Sao bạn lại khóc?
= a | nam26~cry! nữ78 chó51^5*.6~sleep 🤒52^48~bubble | 我 的 小 狗 病 了。 | Chú chó con của mình bị ốm rồi.
= c | nam22 nữ80! chó51^5*.6~sleep 🏥52^56~bubble | 我们 带 它 去 看 医生 吧。 | Mình đưa nó đi khám bác sĩ nhé.
= c | #khám bácsĩ82*.9~wave chó48~jump nam16*.8~jump | 小 狗 好 了，它 很 高兴。 | Chú chó con khỏi rồi, nó rất vui.
= a | #sân nam26! nữ76 chó51*.6~sway ❤️51^54*.7~pulse | 谢谢 你！你 是 我 的 好 朋友。 | Cảm ơn bạn! Bạn là bạn tốt của mình.
= c | #sân nam22~jump nữ78~jump chó50*.75~jump ❤️50^62*.7~pulse | 他们 都 笑 了。 | Hai bạn cùng cười.
? 2 | Vì sao cậu bé khóc? | Chú chó bị ốm | Cậu bị đau răng | Cậu mất chìa khóa
? 3 | Cô bé rủ làm gì? | Đưa chó đi khám | Đi mua kẹo | Đi công viên
? 4 | Sau đó chú chó thế nào? | Khỏi ốm và vui | Vẫn còn ốm | Đi ngủ`;

const reading = { ...EXTRA, ...Object.fromEntries(WORDS.map(w => [w.zi, w.py])) };
// Trong sentences.js, từ có thể kèm nghĩa riêng: 想=muốn.
export function sentence(text) {
  return text.split(/(?<=[，。！？：”])(?=[^，。！？：”])| /).map(token => {
    const [, before, zi, vi, after] = token.match(/^(“?)([^，。！？：“”=]+)(?:=([^，。！？：”]+))?([，。！？：”]*)$/);
    if (!reading[zi]) throw new Error(`chưa có pinyin: ${zi} (${text})`);
    return { before, zi, after, vi, py: reading[zi] };
  });
}
function place(token) {
  const m = token.match(/^(\p{L}+|[^\d~!^*]+)(\d+)(?:\^(\d+))?(?:\*([\d.]+))?(?:~([\w~]+))?(!?)$/u);
  if (!m) throw new Error(`dàn cảnh sai: ${token}`);
  const [, name, x, y = 0, size = 1, act = '', talk] = m;
  return { name, x: +x, y: +y, size: +size, act: act.replaceAll('~', ' '), talk: !!talk };
}
export const STORIES = RAW.split('\n# ').slice(1).map((block, i) => {
  const [head, ...rows] = block.trim().split('\n').map(row => row.split(' | '));
  let scene = head[2];
  const lines = rows.filter(r => r[0].startsWith('=')).map(([voice, script, text, vi], j) => {
    const words = sentence(text);
    const marks = script.split(' ');
    if (marks[0][0] === '#') scene = marks.shift().slice(1);
    const id = `${i + 1}-${j + 1}`;
    return { words, vi, voice: voice.slice(2), scene, stage: marks.map(place), times: TIMES[id] ?? [], audio: `audio/truyen/${id}.mp3`, zi: text.replaceAll(' ', ''), py: words.flatMap(w => w.py) };
  });
  const asks = rows.filter(r => r[0].startsWith('?')).map(([at, question, ...answers]) => ({ line: lines[at.slice(2) - 1], question, answers }));
  return { name: head[0], img: img(head[1]), lines, asks };
});
