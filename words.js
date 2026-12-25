// Mỗi dòng: chữ | pinyin (cách nhau giữa các âm tiết) | nghĩa | ảnh. Số từ mỗi chủ đề chia hết cho 5.
const RAW = `
# Chào hỏi 👋
你好 | nǐ hǎo | xin chào | 🙋
我 | wǒ | tôi | 🧑
你 | nǐ | bạn | 🫵
谢谢 | xiè xie | cảm ơn | 🙏
再见 | zài jiàn | tạm biệt | 👋
他 | tā | anh ấy | 👨
她 | tā | cô ấy | 👩
我们 | wǒ men | chúng tôi | 👥
是 | shì | là, đúng | ✅
不 | bù | không | ❌
请 | qǐng | xin mời | 🫴
对不起 | duì bu qǐ | xin lỗi | 🙇
没关系 | méi guān xi | không sao | 👌
名字 | míng zi | tên | 📛
朋友 | péng you | bạn bè | 🤝
您 | nín | ông, bà (kính trọng) | 🧓
你们 | nǐ men | các bạn | 🧑‍🤝‍🧑
他们 | tā men | họ, bọn họ | 👫
大家 | dà jiā | mọi người | 🙌
喂 | wèi | a lô | 📞
叫 | jiào | tên là, gọi | 📣
姓 | xìng | họ (Nguyễn, Trần…) | 🪪
认识 | rèn shi | quen biết | 🤗
欢迎 | huān yíng | chào mừng | 🎉
不客气 | bù kè qi | đừng khách sáo | 😊
先生 | xiān sheng | ông, anh (gọi lịch sự) | 🤵
小姐 | xiǎo jiě | cô (gọi lịch sự) | 👱‍♀️
客人 | kè rén | khách | 🛎️
微笑 | wēi xiào | mỉm cười | 🙂
祝贺 | zhù hè | chúc mừng | 🎊
# Số đếm 🔢
一 | yī | một | 1️⃣
二 | èr | hai | 2️⃣
三 | sān | ba | 3️⃣
四 | sì | bốn | 4️⃣
五 | wǔ | năm | 5️⃣
六 | liù | sáu | 6️⃣
七 | qī | bảy | 7️⃣
八 | bā | tám | 8️⃣
九 | jiǔ | chín | 9️⃣
十 | shí | mười | 🔟
零 | líng | số không | 0️⃣
百 | bǎi | trăm | 💯
千 | qiān | nghìn | 💵
万 | wàn | mười nghìn | 💰
两 | liǎng | hai (cái, người) | ✌️
个 | gè | cái, người | ☝️
本 | běn | quyển | 📕
件 | jiàn | chiếc (áo) | 👔
岁 | suì | tuổi | 🎂
号 | hào | số, ngày | #️⃣
第一 | dì yī | thứ nhất | 🥇
次 | cì | lần | 🔁
半 | bàn | một nửa | 🌓
每 | měi | mỗi | 🔂
些 | xiē | vài, những | 🤏
# Hỏi và đáp ❓
这 | zhè | này, đây | 👇
那 | nà | kia, đó | 👉
什么 | shén me | cái gì | ❓
谁 | shéi | ai | 🕵️
哪里 | nǎ lǐ | ở đâu | 📍
有 | yǒu | có | 🙆
没有 | méi yǒu | không có | 🙅
在 | zài | ở | 🏠
的 | de | của | 🔗
吗 | ma | … không? (cuối câu hỏi) | ⁉️
呢 | ne | còn … thì sao? | 💬
很 | hěn | rất | 💪
也 | yě | cũng | ☝️
都 | dōu | đều | 👐
和 | hé | và | ➕
几 | jǐ | mấy | 🧮
多少 | duō shao | bao nhiêu | 🔢
怎么 | zěn me | làm sao | 🤷
怎么样 | zěn me yàng | thế nào | 🌡️
为什么 | wèi shén me | vì sao | 🤔
哪 | nǎ | nào | 🔀
对 | duì | đúng rồi | ⭕
了 | le | rồi | ✔️
吧 | ba | nhé, đi | 🙏
会 | huì | biết (làm), sẽ | 💡
# Gia đình 🏠
爸爸 | bà ba | bố | 👨
妈妈 | mā ma | mẹ | 👩
哥哥 | gē ge | anh trai | 👱‍♂️
姐姐 | jiě jie | chị gái | 👱‍♀️
家 | jiā | nhà | 🏠
弟弟 | dì di | em trai | 👦
妹妹 | mèi mei | em gái | 👧
爷爷 | yé ye | ông nội | 👴
奶奶 | nǎi nai | bà nội | 👵
孩子 | hái zi | trẻ con | 👶
老师 | lǎo shī | giáo viên | 🧑‍🏫
学生 | xué sheng | học sinh | 🧑‍🎓
医生 | yī shēng | bác sĩ | 🧑‍⚕️
警察 | jǐng chá | cảnh sát | 👮
工人 | gōng rén | công nhân | 👷
儿子 | ér zi | con trai | 👨‍👦
女儿 | nǚ ér | con gái | 👩‍👧
丈夫 | zhàng fu | chồng | 🤵
妻子 | qī zi | vợ | 👰
邻居 | lín jū | hàng xóm | 🏘️
叔叔 | shū shu | chú | 🧔
阿姨 | ā yí | cô, dì | 👩‍🦱
男 | nán | nam | 🚹
女 | nǚ | nữ | 🚺
人 | rén | người | 🧍
# Nghề nghiệp 💼
工作 | gōng zuò | công việc | 💼
公司 | gōng sī | công ty | 🏢
司机 | sī jī | tài xế | 🚖
服务员 | fú wù yuán | người phục vụ | 💁
护士 | hù shi | y tá | 💉
农民 | nóng mín | nông dân | 🧑‍🌾
厨师 | chú shī | đầu bếp | 🧑‍🍳
画家 | huà jiā | họa sĩ | 🧑‍🎨
演员 | yǎn yuán | diễn viên | 🎭
律师 | lǜ shī | luật sư | 🧑‍⚖️
科学家 | kē xué jiā | nhà khoa học | 🧑‍🔬
记者 | jì zhě | nhà báo | 🎙️
经理 | jīng lǐ | quản lý, giám đốc | 🧑‍💼
作家 | zuò jiā | nhà văn | ✍️
工程师 | gōng chéng shī | kỹ sư | 🧑‍🔧
# Con vật 🐼
猫 | māo | con mèo | 🐱
狗 | gǒu | con chó | 🐶
鱼 | yú | con cá | 🐟
鸟 | niǎo | con chim | 🐦
熊猫 | xióng māo | gấu trúc | 🐼
马 | mǎ | con ngựa | 🐴
牛 | niú | con bò | 🐮
羊 | yáng | con cừu | 🐑
猪 | zhū | con lợn | 🐷
鸡 | jī | con gà | 🐔
鸭子 | yā zi | con vịt | 🦆
兔子 | tù zi | con thỏ | 🐰
老虎 | lǎo hǔ | con hổ | 🐯
猴子 | hóu zi | con khỉ | 🐵
象 | xiàng | con voi | 🐘
狮子 | shī zi | sư tử | 🦁
蛇 | shé | con rắn | 🐍
老鼠 | lǎo shǔ | con chuột | 🐭
青蛙 | qīng wā | con ếch | 🐸
龙 | lóng | con rồng | 🐲
动物 | dòng wù | động vật | 🐾
熊 | xióng | con gấu | 🐻
蜜蜂 | mì fēng | con ong | 🐝
蝴蝶 | hú dié | con bướm | 🦋
蚂蚁 | mǎ yǐ | con kiến | 🐜
狼 | láng | chó sói | 🐺
狐狸 | hú li | con cáo | 🦊
鸽子 | gē zi | bồ câu | 🕊️
龟 | guī | con rùa | 🐢
虾 | xiā | con tôm | 🦐
孔雀 | kǒng què | con công | 🦚
骆驼 | luò tuo | lạc đà | 🐫
蚊子 | wén zi | con muỗi | 🦟
鹿 | lù | con hươu | 🦌
鹰 | yīng | đại bàng | 🦅
# Trái cây, rau 🍎
苹果 | píng guǒ | quả táo | 🍎
香蕉 | xiāng jiāo | quả chuối | 🍌
西瓜 | xī guā | dưa hấu | 🍉
葡萄 | pú tao | quả nho | 🍇
橘子 | jú zi | quả quýt | 🍊
梨 | lí | quả lê | 🍐
桃 | táo | quả đào | 🍑
蘑菇 | mó gu | nấm | 🍄
柠檬 | níng méng | quả chanh | 🍋
辣椒 | là jiāo | quả ớt | 🌶️
西红柿 | xī hóng shì | cà chua | 🍅
黄瓜 | huáng guā | dưa chuột | 🥒
白菜 | bái cài | cải thảo | 🥬
土豆 | tǔ dòu | khoai tây | 🥔
玉米 | yù mǐ | ngô | 🌽
水果 | shuǐ guǒ | trái cây | 🧺
蔬菜 | shū cài | rau củ | 🥦
草莓 | cǎo méi | dâu tây | 🍓
菠萝 | bō luó | quả dứa | 🍍
栗子 | lì zi | hạt dẻ | 🌰
蒜 | suàn | tỏi | 🧄
胡萝卜 | hú luó bo | cà rốt | 🥕
葱 | cōng | hành | 🧅
茄子 | qié zi | cà tím | 🍆
花生 | huā shēng | lạc | 🥜
# Ăn uống 🍜
水 | shuǐ | nước | 💧
米饭 | mǐ fàn | cơm | 🍚
面 | miàn | mì | 🍜
茶 | chá | trà | 🍵
鸡蛋 | jī dàn | trứng gà | 🥚
面包 | miàn bāo | bánh mì | 🍞
牛奶 | niú nǎi | sữa bò | 🥛
咖啡 | kā fēi | cà phê | ☕
肉 | ròu | thịt | 🥩
糖 | táng | kẹo, đường | 🍬
饺子 | jiǎo zi | sủi cảo | 🥟
汤 | tāng | canh | 🍲
菜 | cài | món ăn, rau | 🥗
啤酒 | pí jiǔ | bia | 🍺
蛋糕 | dàn gāo | bánh ngọt | 🍰
盐 | yán | muối | 🧂
饼干 | bǐng gān | bánh quy | 🍪
酒 | jiǔ | rượu | 🍷
饮料 | yǐn liào | đồ uống | 🧃
香肠 | xiāng cháng | xúc xích | 🌭
面条 | miàn tiáo | mì sợi | 🍝
羊肉 | yáng ròu | thịt cừu | 🍖
牛肉 | niú ròu | thịt bò | 🐂
快餐 | kuài cān | đồ ăn nhanh | 🍔
冰淇淋 | bīng qí lín | kem | 🍦
罐头 | guàn tou | đồ hộp | 🥫
蜂蜜 | fēng mì | mật ong | 🍯
黄油 | huáng yóu | bơ | 🧈
点心 | diǎn xin | bánh ăn nhẹ | 🥮
汽水 | qì shuǐ | nước ngọt có ga | 🥤
# Bữa ăn, mùi vị 🍽️
早饭 | zǎo fàn | bữa sáng | 🥞
午饭 | wǔ fàn | bữa trưa | 🍱
晚饭 | wǎn fàn | bữa tối | 🍛
饭店 | fàn diàn | nhà hàng | 🍽️
菜单 | cài dān | thực đơn | 📜
煮 | zhǔ | nấu, luộc | 🍳
好吃 | hǎo chī | ngon | 😋
饿 | è | đói | 🤤
饱 | bǎo | no | 😌
渴 | kě | khát | 🥵
甜 | tián | ngọt | 🍭
酸 | suān | chua | 🍋
苦 | kǔ | đắng | 😖
辣 | là | cay | 🌶️
咸 | xián | mặn | 🧂
# Ngày và giờ 📅
今天 | jīn tiān | hôm nay | 📅
明天 | míng tiān | ngày mai | ⏭️
昨天 | zuó tiān | hôm qua | ⏮️
现在 | xiàn zài | bây giờ | ⏱️
时间 | shí jiān | thời gian | ⏳
早上 | zǎo shang | sáng sớm | 🌅
上午 | shàng wǔ | buổi sáng | 🌤️
中午 | zhōng wǔ | buổi trưa | ☀️
下午 | xià wǔ | buổi chiều | 🌇
晚上 | wǎn shang | buổi tối | 🌙
点 | diǎn | giờ (mấy giờ) | 🕐
分钟 | fēn zhōng | phút | ⏲️
小时 | xiǎo shí | tiếng đồng hồ | ⏰
时候 | shí hou | lúc, khi | 🕰️
星期 | xīng qī | tuần, thứ | 🗓️
日 | rì | ngày | 🌞
月 | yuè | tháng | 🌕
年 | nián | năm | 🎆
今年 | jīn nián | năm nay | 🔛
去年 | qù nián | năm ngoái | 🔙
明年 | míng nián | năm sau | 🔜
生日 | shēng rì | sinh nhật | 🎂
新年 | xīn nián | năm mới | 🎊
春节 | chūn jié | Tết | 🧧
圣诞节 | shèng dàn jié | Giáng sinh | 🎄
# Trong nhà 🛋️
门 | mén | cửa | 🚪
床 | chuáng | giường | 🛏️
椅子 | yǐ zi | ghế | 🪑
灯 | dēng | đèn | 💡
窗户 | chuāng hu | cửa sổ | 🪟
电视 | diàn shì | ti vi | 📺
电脑 | diàn nǎo | máy tính | 💻
钟 | zhōng | đồng hồ | ⏰
电话 | diàn huà | điện thoại | ☎️
沙发 | shā fā | ghế sofa | 🛋️
杯子 | bēi zi | cái cốc | 🥤
碗 | wǎn | cái bát | 🥣
筷子 | kuài zi | đôi đũa | 🥢
刀 | dāo | con dao | 🔪
勺子 | sháo zi | cái thìa | 🥄
钥匙 | yào shi | chìa khóa | 🔑
镜子 | jìng zi | gương | 🪞
雨伞 | yǔ sǎn | cái ô | ☂️
肥皂 | féi zào | xà phòng | 🧼
牙刷 | yá shuā | bàn chải đánh răng | 🪥
桌子 | zhuō zi | cái bàn | ban
房间 | fáng jiān | căn phòng | phong
厨房 | chú fáng | nhà bếp | 🍳
厕所 | cè suǒ | nhà vệ sinh | 🚽
楼 | lóu | tòa nhà, tầng | 🏢
电冰箱 | diàn bīng xiāng | tủ lạnh | tu-lanh
洗衣机 | xǐ yī jī | máy giặt | may-giat
叉子 | chā zi | cái nĩa | 🍴
锅 | guō | cái nồi | 🍲
蜡烛 | là zhú | nến | 🕯️
# Đồ dùng 📱
手机 | shǒu jī | điện thoại di động | 📱
照片 | zhào piàn | tấm ảnh | 🌄
照相机 | zhào xiàng jī | máy ảnh | 📷
报纸 | bào zhǐ | tờ báo | 📰
信 | xìn | lá thư | ✉️
包 | bāo | cái túi | 👜
钱包 | qián bāo | cái ví | 👛
箱子 | xiāng zi | va li, thùng | 🧳
药 | yào | thuốc | 💊
灯笼 | dēng long | đèn lồng | 🏮
电池 | diàn chí | pin | 🔋
收音机 | shōu yīn jī | đài radio | 📻
锁 | suǒ | ổ khóa | 🔒
瓶子 | píng zi | cái chai | 🍾
垃圾 | lā jī | rác | 🗑️
玩具 | wán jù | đồ chơi | 🧸
气球 | qì qiú | bóng bay | 🎈
指南针 | zhǐ nán zhēn | la bàn | 🧭
斧子 | fǔ zi | cái rìu | 🪓
日记 | rì jì | nhật ký | 📔
# Trường học 🎒
书 | shū | sách | 📖
笔 | bǐ | bút | 🖊️
本子 | běn zi | quyển vở | 📓
学校 | xué xiào | trường học | 🏫
书包 | shū bāo | cặp sách | 🎒
铅笔 | qiān bǐ | bút chì | ✏️
纸 | zhǐ | giấy | 📄
尺子 | chǐ zi | thước kẻ | 📏
剪刀 | jiǎn dāo | cái kéo | ✂️
地图 | dì tú | bản đồ | 🗺️
学习 | xué xí | học tập | 📚
教室 | jiào shì | lớp học | 🧑‍🏫
同学 | tóng xué | bạn học | 🧑‍🎓
课 | kè | tiết học | 🔔
字 | zì | chữ | 🔤
汉语 | hàn yǔ | tiếng Trung | 🀄
英语 | yīng yǔ | tiếng Anh | 🔠
数学 | shù xué | môn toán | ➗
考试 | kǎo shì | thi, kiểm tra | 📝
作业 | zuò yè | bài tập về nhà | 🏠
问 | wèn | hỏi | 🙋
回答 | huí dá | trả lời | 💬
问题 | wèn tí | câu hỏi, vấn đề | ❓
题 | tí | đề bài | 📋
词典 | cí diǎn | từ điển | 📕
读 | dú | đọc | 🗣️
懂 | dǒng | hiểu | 💡
意思 | yì si | ý nghĩa | 💭
练习 | liàn xí | luyện tập | 🔁
毕业 | bì yè | tốt nghiệp | 🎓
# Cơ thể 👀
手 | shǒu | bàn tay | ✋
眼睛 | yǎn jing | mắt | 👀
嘴 | zuǐ | miệng | 👄
耳朵 | ěr duo | tai | 👂
鼻子 | bí zi | mũi | 👃
脚 | jiǎo | bàn chân | 🦶
腿 | tuǐ | chân | 🦵
牙 | yá | răng | 🦷
舌头 | shé tou | lưỡi | 👅
心 | xīn | trái tim | ❤️
头 | tóu | đầu | 👤
头发 | tóu fa | tóc | 💇
脸 | liǎn | mặt | 🙂
身体 | shēn tǐ | cơ thể | 🧍
肚子 | dù zi | bụng | 🫃
手指 | shǒu zhǐ | ngón tay | ☝️
胳膊 | gē bo | cánh tay | 💪
骨头 | gǔ tou | xương | 🦴
血 | xuè | máu | 🩸
胡子 | hú zi | râu | 🧔
# Quần áo 👕
衣服 | yī fu | quần áo | 👕
裤子 | kù zi | quần | 👖
鞋 | xié | giày | 👟
帽子 | mào zi | mũ | 🎩
裙子 | qún zi | váy | 👗
袜子 | wà zi | tất | 🧦
手套 | shǒu tào | găng tay | 🧤
眼镜 | yǎn jìng | kính mắt | 👓
手表 | shǒu biǎo | đồng hồ đeo tay | ⌚
围巾 | wéi jīn | khăn quàng | 🧣
穿 | chuān | mặc, đi (giày) | 🥻
衬衫 | chèn shān | áo sơ mi | 👔
大衣 | dà yī | áo khoác | 🧥
靴子 | xuē zi | giày bốt | 👢
西服 | xī fú | âu phục | 🤵
提包 | tí bāo | túi xách | 👜
背心 | bèi xīn | áo ba lỗ | 🎽
钻石 | zuàn shí | kim cương | 💎
项链 | xiàng liàn | dây chuyền | 📿
扇子 | shàn zi | cái quạt | 🪭
# Màu sắc 🎨
红 | hóng | đỏ | 🔴
黄 | huáng | vàng | 🟡
蓝 | lán | xanh dương | 🔵
绿 | lǜ | xanh lá | 🟢
白 | bái | trắng | ⚪
黑 | hēi | đen | ⚫
紫 | zǐ | tím | 🟣
棕色 | zōng sè | màu nâu | 🟤
颜色 | yán sè | màu sắc | 🎨
画 | huà | bức tranh | 🖼️
灰 | huī | xám | 🩶
银 | yín | bạc | 🥈
金 | jīn | vàng kim | 🏅
圆 | yuán | tròn | ⭕
方 | fāng | vuông | 🔲
# Vị trí 🧭
上 | shàng | trên | tren
下 | xià | dưới | duoi
里 | lǐ | bên trong | trong
外 | wài | bên ngoài | ngoai
左边 | zuǒ bian | bên trái | ⬅️
右边 | yòu bian | bên phải | ➡️
前面 | qián miàn | phía trước | truoc
后面 | hòu miàn | phía sau | sau
旁边 | páng biān | bên cạnh | canh
中间 | zhōng jiān | ở giữa | giua
这里 | zhè lǐ | ở đây | 📍
那里 | nà lǐ | ở đằng kia | 👉
远 | yuǎn | xa | 🔭
近 | jìn | gần | 🔍
进 | jìn | vào | 🚪
出 | chū | ra | 🏃
东 | dōng | hướng đông | dong
南 | nán | hướng nam | nam
西 | xī | hướng tây | tay
北 | běi | hướng bắc | bac
# Nơi chốn 🏙️
地方 | dì fang | nơi, chỗ | 📌
国家 | guó jiā | đất nước | 🏳️
中国 | zhōng guó | Trung Quốc | trung-quoc
越南 | yuè nán | Việt Nam | viet-nam
北京 | běi jīng | Bắc Kinh | 🏯
城市 | chéng shì | thành phố | 🏙️
农村 | nóng cūn | nông thôn | 🏡
路 | lù | con đường | 🛣️
桥 | qiáo | cây cầu | 🌉
超市 | chāo shì | siêu thị | 🛒
宾馆 | bīn guǎn | khách sạn | 🏨
图书馆 | tú shū guǎn | thư viện | 📚
电影院 | diàn yǐng yuàn | rạp phim | 🎦
动物园 | dòng wù yuán | sở thú | 🦓
博物馆 | bó wù guǎn | bảo tàng | 🏛️
邮局 | yóu jú | bưu điện | 🏤
工厂 | gōng chǎng | nhà máy | 🏭
教堂 | jiào táng | nhà thờ | ⛪
体育场 | tǐ yù chǎng | sân vận động | 🏟️
世界 | shì jiè | thế giới | 🌍
# Đi lại 🚲
汽车 | qì chē | ô tô | 🚗
自行车 | zì xíng chē | xe đạp | 🚲
飞机 | fēi jī | máy bay | ✈️
火车 | huǒ chē | tàu hỏa | 🚆
船 | chuán | thuyền | 🚢
公共汽车 | gōng gòng qì chē | xe buýt | 🚌
出租车 | chū zū chē | taxi | 🚕
摩托车 | mó tuō chē | xe máy | 🏍️
卡车 | kǎ chē | xe tải | 🚚
地铁 | dì tiě | tàu điện ngầm | 🚇
医院 | yī yuàn | bệnh viện | 🏥
商店 | shāng diàn | cửa hàng | 🏪
银行 | yín háng | ngân hàng | 🏦
机场 | jī chǎng | sân bay | 🛫
公园 | gōng yuán | công viên | 🏞️
票 | piào | vé | 🎫
开车 | kāi chē | lái xe | 🚘
骑 | qí | cưỡi, đi (xe đạp) | 🏇
火车站 | huǒ chē zhàn | ga tàu | 🚉
行李 | xíng li | hành lý | 🧳
护照 | hù zhào | hộ chiếu | 🛂
帆船 | fān chuán | thuyền buồm | ⛵
拖拉机 | tuō lā jī | máy kéo | 🚜
火箭 | huǒ jiàn | tên lửa | 🚀
停 | tíng | dừng, đỗ | 🛑
# Mua sắm 🛍️
钱 | qián | tiền | 💵
块 | kuài | đồng (tiền) | 💴
卖 | mài | bán | 🏪
贵 | guì | đắt | 💎
便宜 | pián yi | rẻ | 🏷️
东西 | dōng xi | đồ, thứ | 📦
礼物 | lǐ wù | quà | 🎁
送 | sòng | tặng, đưa | 💝
换 | huàn | đổi | 🔄
市场 | shì chǎng | chợ | 🧺
# Thiên nhiên ☀️
太阳 | tài yáng | mặt trời | ☀️
月亮 | yuè liang | mặt trăng | 🌙
山 | shān | núi | ⛰️
花 | huā | hoa | 🌻
树 | shù | cây | 🌳
雨 | yǔ | mưa | 🌧️
雪 | xuě | tuyết | ❄️
风 | fēng | gió | 🌬️
云 | yún | mây | ☁️
星星 | xīng xing | ngôi sao | ⭐
海 | hǎi | biển | 🌊
火 | huǒ | lửa | 🔥
草 | cǎo | cỏ | 🌿
叶子 | yè zi | lá cây | 🍃
石头 | shí tou | hòn đá | 🪨
天 | tiān | trời, ngày | 🌤️
地球 | dì qiú | trái đất | 🌏
河 | hé | sông | 🏞️
森林 | sēn lín | rừng | 🌲
沙漠 | shā mò | sa mạc | 🏜️
岛 | dǎo | đảo | 🏝️
冰 | bīng | băng, đá lạnh | 🧊
竹子 | zhú zi | cây tre | 🎋
火山 | huǒ shān | núi lửa | 🌋
玫瑰 | méi gui | hoa hồng | 🌹
# Thời tiết 🌦️
天气 | tiān qì | thời tiết | 🌦️
晴 | qíng | trời nắng | ☀️
阴 | yīn | âm u | ☁️
下雨 | xià yǔ | trời mưa | 🌧️
下雪 | xià xuě | tuyết rơi | 🌨️
刮风 | guā fēng | gió thổi | 💨
雾 | wù | sương mù | 🌫️
闪电 | shǎn diàn | tia chớp | ⚡
彩虹 | cǎi hóng | cầu vồng | 🌈
台风 | tái fēng | bão | 🌀
春天 | chūn tiān | mùa xuân | 🌸
夏天 | xià tiān | mùa hè | 🏖️
秋天 | qiū tiān | mùa thu | 🍁
冬天 | dōng tiān | mùa đông | ⛄
暖和 | nuǎn huo | ấm áp | 🧣
# Hành động 🏃
吃 | chī | ăn | 😋
喝 | hē | uống | 🥤
看 | kàn | nhìn, xem | 👀
听 | tīng | nghe | 🎧
说 | shuō | nói | 🗣️
走 | zǒu | đi bộ | 🚶
跑 | pǎo | chạy | 🏃
买 | mǎi | mua | 🛒
写 | xiě | viết | ✍️
睡觉 | shuì jiào | ngủ | 😴
唱 | chàng | hát | 🎤
跳舞 | tiào wǔ | nhảy múa | 💃
游泳 | yóu yǒng | bơi | 🏊
洗澡 | xǐ zǎo | tắm | 🛀
想 | xiǎng | nghĩ, muốn | 🤔
来 | lái | đến, tới | 🫴
去 | qù | đi | 🛫
坐 | zuò | ngồi | 🪑
站 | zhàn | đứng | 🧍
开 | kāi | mở | 🔓
关 | guān | đóng, tắt | 🔒
拿 | ná | cầm, lấy | ✊
给 | gěi | cho, đưa | 🎁
找 | zhǎo | tìm | 🔍
等 | děng | đợi | ⏳
看见 | kàn jiàn | nhìn thấy | 👁️
说话 | shuō huà | nói chuyện | 💬
打电话 | dǎ diàn huà | gọi điện | 📞
飞 | fēi | bay | 🦅
爬 | pá | leo, bò | 🧗
# Sinh hoạt ⏰
起床 | qǐ chuáng | thức dậy | ⏰
刷牙 | shuā yá | đánh răng | 🪥
洗 | xǐ | rửa, giặt | 🫧
上班 | shàng bān | đi làm | 🏢
下班 | xià bān | tan làm | 🌆
回 | huí | về, quay lại | 🏡
住 | zhù | ở, sống | 🏘️
做 | zuò | làm | 🛠️
打扫 | dǎ sǎo | quét dọn | 🧹
休息 | xiū xi | nghỉ ngơi | 🛋️
上网 | shàng wǎng | lên mạng | 🌐
看病 | kàn bìng | khám bệnh | 🩺
结婚 | jié hūn | kết hôn | 💒
事情 | shì qing | việc, chuyện | 📋
吸烟 | xī yān | hút thuốc | 🚬
# Vui chơi ⚽
运动 | yùn dòng | vận động, thể thao | 🤸
足球 | zú qiú | bóng đá | ⚽
篮球 | lán qiú | bóng rổ | 🏀
乒乓球 | pīng pāng qiú | bóng bàn | 🏓
羽毛球 | yǔ máo qiú | cầu lông | 🏸
跑步 | pǎo bù | chạy bộ | 🏃
玩 | wán | chơi | 🎮
唱歌 | chàng gē | ca hát | 🎤
音乐 | yīn yuè | âm nhạc | 🎵
电影 | diàn yǐng | phim | 🎬
旅游 | lǚ yóu | du lịch | 🗺️
照相 | zhào xiàng | chụp ảnh | 📸
爬山 | pá shān | leo núi | 🧗
钓鱼 | diào yú | câu cá | 🎣
比赛 | bǐ sài | thi đấu | 🏆
网球 | wǎng qiú | quần vợt | 🎾
排球 | pái qiú | bóng chuyền | 🏐
滑冰 | huá bīng | trượt băng | ⛸️
滑雪 | huá xuě | trượt tuyết | ⛷️
钢琴 | gāng qín | đàn piano | 🎹
# Cảm giác 😊
高兴 | gāo xìng | vui | 😊
累 | lèi | mệt | 😩
热 | rè | nóng | 🥵
冷 | lěng | lạnh | 🥶
爱 | ài | yêu | 😍
笑 | xiào | cười | 😄
哭 | kū | khóc | 😭
生气 | shēng qì | tức giận | 😠
难过 | nán guò | buồn | 😢
病 | bìng | ốm | 🤒
喜欢 | xǐ huan | thích | 🥰
快乐 | kuài lè | vui vẻ | 🥳
舒服 | shū fu | dễ chịu | 😌
希望 | xī wàng | hy vọng | 🤞
忙 | máng | bận | 😵
害怕 | hài pà | sợ | 😨
担心 | dān xīn | lo lắng | 😟
着急 | zháo jí | sốt ruột | 😰
吃惊 | chī jīng | ngạc nhiên | 😲
害羞 | hài xiū | xấu hổ | 😳
疼 | téng | đau | 🤕
生病 | shēng bìng | bị ốm | 😷
感冒 | gǎn mào | cảm cúm | 🤧
无聊 | wú liáo | chán | 🥱
讨厌 | tǎo yàn | ghét | 😒
# Tính chất 🐘
大 | dà | to | 🐘
小 | xiǎo | nhỏ | 🐜
多 | duō | nhiều | nhieu
少 | shǎo | ít | it
高 | gāo | cao | 🦒
矮 | ǎi | thấp, lùn | 🐧
长 | cháng | dài | 🐍
短 | duǎn | ngắn | 🩳
快 | kuài | nhanh | 🐎
慢 | màn | chậm | 🐌
新 | xīn | mới | 🆕
旧 | jiù | cũ | 🏚️
好 | hǎo | tốt | 👍
坏 | huài | hỏng, xấu | 👎
错 | cuò | sai | ❌
重 | zhòng | nặng | 🪨
轻 | qīng | nhẹ | 🪶
难 | nán | khó | 🤯
容易 | róng yì | dễ | 👌
漂亮 | piào liang | đẹp | 🌹
干净 | gān jìng | sạch | ✨
脏 | zāng | bẩn | 🐖
聪明 | cōng ming | thông minh | 🧠
安静 | ān jìng | yên tĩnh | 🤫
危险 | wēi xiǎn | nguy hiểm | ⚠️
# Động từ hay dùng 🔧
要 | yào | muốn, cần | 🙋
能 | néng | có thể | 💪
可以 | kě yǐ | được phép | 🆗
知道 | zhī dào | biết | 💡
觉得 | jué de | cảm thấy | 💭
告诉 | gào su | nói cho biết | 📢
帮助 | bāng zhù | giúp đỡ | 🆘
介绍 | jiè shào | giới thiệu | 🤝
准备 | zhǔn bèi | chuẩn bị | 🎒
开始 | kāi shǐ | bắt đầu | ▶️
完 | wán | xong, hết | 🏁
让 | ràng | để, bảo (ai) | 👉
用 | yòng | dùng | 🔧
忘记 | wàng jì | quên | 🫥
同意 | tóng yì | đồng ý | 👍
见面 | jiàn miàn | gặp mặt | 👋
选择 | xuǎn zé | lựa chọn | ☑️
发现 | fā xiàn | phát hiện | 🔍
学 | xué | học | 📖
教 | jiāo | dạy | 🧑‍🏫
# Từ nhỏ hay gặp 🧩
太 | tài | quá | 🔥
最 | zuì | nhất | 👑
真 | zhēn | thật là | 💯
非常 | fēi cháng | vô cùng | 🚀
再 | zài | lại, nữa | 🔁
还 | hái | vẫn, còn | 🔋
就 | jiù | thì, ngay | ⚡
别 | bié | đừng | 🚫
已经 | yǐ jīng | đã | ☑️
正在 | zhèng zài | đang | ⏳
从 | cóng | từ (đâu) | 🛫
到 | dào | đến | 🛬
离 | lí | cách (xa, gần) | ↔️
往 | wǎng | về phía | 🧭
比 | bǐ | so với, hơn | ⚖️
因为 | yīn wèi | bởi vì | 💬
所以 | suǒ yǐ | cho nên | ➡️
虽然 | suī rán | tuy | 🌦️
但是 | dàn shì | nhưng | ↩️
如果 | rú guǒ | nếu | 🔮
一起 | yī qǐ | cùng nhau | 👭
一点 | yī diǎn | một chút | 🤏
一下 | yī xià | một lát | ⏱️
一样 | yī yàng | giống nhau | 👯
过 | guò | đã từng | 👣
可能 | kě néng | có lẽ | 🎲
只 | zhǐ | chỉ | ☝️
它 | tā | nó (con vật) | 🐾
着 | zhe | đang (kéo dài) | 🕯️
得 | de | đến mức | 🏅
`;

export const AVATARS = [...'🐼🐯🐰🐵🐶🐱🦊🐨🐸🐧🦁🐲'];
export const UI = [...'🐢🔥❤😭'];
// Tên chữ thường là hình tự vẽ trong tools/pictures.mjs, cho những thứ không có emoji.
export const img = emoji => (/^[a-z]/.test(emoji) ? `img/${emoji}.svg` : `img/${[...emoji].filter(c => c !== '\ufe0f').map(c => c.codePointAt(0).toString(16)).join('-')}.svg`);

export const TOPICS = RAW.trim().split(/^# /m).slice(1).map(block => {
  const [head, ...rows] = block.trim().split('\n');
  const cut = head.lastIndexOf(' ');
  return {
    name: head.slice(0, cut), img: img(head.slice(cut + 1)),
    words: rows.map(row => {
      const [zi, py, vi, emoji] = row.split(' | ');
      return { zi, py: py.split(' '), vi, img: img(emoji) };
    }),
  };
});
export const WORDS = TOPICS.flatMap(t => t.words);
