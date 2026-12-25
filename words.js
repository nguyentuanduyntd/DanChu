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
`;

export const AVATARS = [...'🐼🐯🐰🐵🐶🐱🦊🐨🐸🐧🦁🐲'];
export const UI = [...'🐢🔥❤😭'];
export const img = emoji => `img/${[...emoji].filter(c => c !== '\ufe0f').map(c => c.codePointAt(0).toString(16)).join('-')}.svg`;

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
