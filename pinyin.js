// # tên bài
// phần đang học | âm mẫu | cách đọc
// ? các âm dễ nhầm với nhau, máy đọc một âm trong đó
const RAW = `
# Bốn thanh điệu
Thanh 1 | mā | Cao và ngang, giữ đều hơi.
Thanh 2 | má | Đi từ giữa lên cao, như hỏi lại “Hả?”.
Thanh 3 | mǎ | Hạ xuống thấp rồi mới lên, gần dấu hỏi.
Thanh 4 | mà | Rơi mạnh và dứt khoát, như ra lệnh “Đi!”.
? mā má mǎ mà
? bā bá bǎ bà
? yī yí yǐ yì
? tāng táng tǎng tàng
? shī shí shǐ shì
? hāo háo hǎo hào
# Nguyên âm đơn
a | mā | Như “a”, miệng mở to.
o | bō | Tròn môi, gần “ua”.
e | hē | Gần “ưa”, môi không tròn. Không đọc là “e”.
i | bǐ | Như “i”.
u | shū | Như “u”.
ü | lǜ | Môi tròn như “u”, lưỡi đặt như “i”, gần “uy”.
? hē hā hū
? kē kā kū
? bō bā bī
? lù lǜ lì
? jú jí zhú
? dé dú dá dí
# b p m f, d t n l
b | bā | Không bật hơi, gần “p” nhẹ.
p | pà | Như b nhưng bật hơi mạnh. Không đọc là “ph”.
m | mā | Như “m”.
f | fēi | Như “ph”.
d | dà | Không bật hơi, gần “t”. Không đọc là “đ”.
t | tā | Bật hơi, gần “th”.
n | nǐ | Như “n”.
l | lái | Như “l”.
? bù pù mù fù
? bǐ pǐ mǐ nǐ
? dā tā lā fā
? dì tì nì lì
? dù tù nù lù
? bān pān fān tān
# g k h, j q x
g | gē | Không bật hơi, gần “c”.
k | kàn | Như g nhưng bật hơi mạnh. Không đọc là “kh”.
h | hǎo | Gần “kh” nhẹ.
j | jiā | Môi dẹt, gần “ch”.
q | qī | Như j nhưng bật hơi mạnh.
x | xiè | Môi dẹt, gần “x”.
? gē kē hē
? gǔ kǔ hǔ
? gǎi kǎi hǎi
? jī qī xī
? jiàn qiàn xiàn
? jú qú xú
# zh ch sh r, z c s
zh | zhī | Cong lưỡi, gần “tr”.
ch | chī | Như zh nhưng bật hơi.
sh | shū | Cong lưỡi, gần “s” nặng.
r | rén | Cong lưỡi, gần “r” nhẹ, không rung.
z | zì | Lưỡi thẳng, như “ch” và “x” ghép lại.
c | cài | Như z nhưng bật hơi mạnh.
s | sān | Như “x”.
? zhī chī shī
? zī cī sī
? zhì zì jì
? shān sān xiān
? zhǎo zǎo cǎo sǎo
? rì rè shì sì
# Vần ghép
ai | lái | Như “ai”.
ei | bēi | Gần “ây”.
ao | māo | Như “ao”.
ou | gǒu | Gần “âu”.
ie | xiè | Gần “iê”.
üe | xué | Gần “uê”, tròn môi. Sau j q x viết là ue.
uo | duō | Gần “ua”.
iu | jiǔ | Gần “iêu”.
ui | shuǐ | Gần “uây”.
? bāi bēi bāo
? gǎi gěi gǎo gǒu
? xiè xià xuè
? duō dōu duī
? jiǔ jiǎo jiě
? guì guài guò
# Vần mũi n, ng
an | sān | Như “an”.
ang | táng | Như “ang”.
en | mén | Gần “ân”.
eng | lěng | Gần “âng”.
in | xīn | Như “in”.
ing | tīng | Gần “inh”.
ong | hóng | Gần “ung”.
ian | tiān | Đọc là “iên”, không phải “i-an”.
uan | chuán | Gần “oan”.
? shān shāng shēn shēng
? mén méng máng
? jīn jīng jiān jiāng
? xiān xiāng xīng
? chuán chuáng chóng
? fēn fēng fān fāng
`;

export const PINYIN = RAW.trim().split(/^# /m).slice(1).map(block => {
  const [name, ...rows] = block.trim().split('\n');
  return {
    name,
    items: rows.filter(r => r[0] !== '?').map(r => {
      const [part, py, note] = r.split(' | ');
      return { part, py, note };
    }),
    drills: rows.filter(r => r[0] === '?').map(r => r.slice(2).split(' ')),
  };
});

const TONES = ['\u0304', '\u0301', '\u030c', '\u0300'];
// "lǜ" -> { base: 'lv', tone: 4 }; không dấu là thanh nhẹ, tone 5.
export function split(py) {
  const parts = py.normalize('NFD');
  const tone = TONES.findIndex(t => parts.includes(t)) + 1 || 5;
  return { tone, base: parts.replace(new RegExp(`[${TONES.join('')}]`, 'g'), '').replace('u\u0308', 'v') };
}
const code = py => { const { base, tone } = split(py); return base + tone; };
// Từ nằm ở audio/tu, âm rời (không có chữ Hán) ở audio/am.
export const audio = ({ zi, py }) => `audio/${zi ? 'tu' : 'am'}/${py.map(code).join('')}.mp3`;

// Viết liền như từ điển; âm sau bắt đầu bằng a, o, e thì có dấu nháy.
export const joined = py => py.map((s, i) => (i && /^[aoe]/.test(split(s).base) ? `'${s}` : s)).join('');
// Hai thanh 3 đứng liền nhau thì âm đầu đọc thành thanh 2: nǐ hǎo -> ní hǎo. Không có thì trả về rỗng.
export function spoken(py) {
  const heard = py.map((s, i) => (split(s).tone === 3 && py[i + 1] && split(py[i + 1]).tone === 3 ? s.normalize('NFD').replace(TONES[2], TONES[1]).normalize('NFC') : s));
  return heard.some((s, i) => s !== py[i]) ? heard : null;
}
