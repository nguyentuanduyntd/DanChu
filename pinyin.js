// # tên bài
// phần đang học | âm mẫu | cách đọc
// ? các âm dễ nhầm với nhau, máy đọc một âm trong đó
// Nhiều âm tiết thì nối bằng _ và phải là một từ có trong words.js, để dùng chung giọng đọc.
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
# zhi chi shi ri, zi ci si, er
zhi | zhǐ | Chữ i ở đây không đọc là “i”. Đọc zh rồi kéo dài hơi, gần “trư”.
chi | chī | Đọc ch rồi kéo dài hơi.
shi | shì | Đọc sh rồi kéo dài hơi, gần “sư”.
ri | rì | Đọc r rồi kéo dài hơi.
zi | zì | Lưỡi thẳng, gần “chư”.
ci | cì | Như zi nhưng bật hơi mạnh.
si | sì | Gần “xư”.
er | èr | Đọc “ơ” rồi cong lưỡi lên.
? zhī jī zī
? chī qī cī
? shí xí sí
? shì sì xì
? èr è rè
? rì lì rù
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
# Vần có i đứng trước
ia | jiā | Đọc liền từ “i” sang “a”.
iao | xiǎo | Đọc liền từ “i” sang “ao”.
iang | liǎng | Đọc liền từ “i” sang “ang”.
iong | xióng | Đọc liền từ “i” sang “ung”.
? jiā jiāo jiē jiū
? xià xiào xiè
? qiáng qióng qíng
? xiāng xiōng xīng
? liǎng liǎn lěng
? niǎo niǎn nǎo
# Vần có u đứng trước
ua | huā | Gần “oa”.
uai | kuài | Gần “oai”.
uang | huáng | Gần “oang”.
un | chūn | Gần “uân”.
? guā guō gāo
? kuài kuì kuò
? huáng huán hóng
? chūn chuān chōng
? shuāng shuān shāng
? dūn dōng duān
# Vần có ü
nü lü | nǚ | Sau n và l phải viết đủ hai chấm.
ju qu xu | qù | Sau j, q, x bỏ hai chấm nhưng vẫn đọc là ü.
üan | xuǎn | Gần “uyên”.
ün | qún | Gần “uyn”.
? nǚ nǔ nǐ
? lǜ lù lì
? qún quán qióng
? jūn juān jīn
? xuān xiān xuē
? qù qì chù
# Viết với y
yi | yī | Vần i đứng một mình viết là yi.
ya | yá | Vần ia viết là ya.
ye | yě | Vần ie viết là ye.
yao | yào | Vần iao viết là yao.
you | yǒu | Vần iu viết là you.
yan | yān | Vần ian viết là yan, đọc “iên”.
yang | yáng | Vần iang viết là yang.
yin | yīn | Vần in viết là yin.
ying | yīng | Vần ing viết là ying.
yong | yǒng | Vần iong viết là yong.
yu | yú | Vần ü viết là yu, bỏ hai chấm nhưng vẫn đọc là ü.
yue | yuè | Vần üe viết là yue.
yuan | yuán | Vần üan viết là yuan.
yun | yún | Vần ün viết là yun.
? yá yé yáo yóu
? yān yāng yīn yīng
? yú yí yóu
? yuè yè yào
? yuán yán yún
? yǒng yǒu yǔn
# Viết với w
wu | wǔ | Vần u đứng một mình viết là wu.
wa | wà | Vần ua viết là wa.
wo | wǒ | Vần uo viết là wo.
wai | wài | Vần uai viết là wai.
wei | wèi | Vần ui viết là wei.
wan | wǎn | Vần uan viết là wan.
wen | wèn | Vần un viết là wen.
wang | wǎng | Vần uang viết là wang.
weng | wēng | Vần ueng chỉ có ở weng, gần “uâng”.
? wā wō wū
? wài wèi wà
? wǎn wǎng wěn
? wēn wēng wāng
? wú yú wéi
? wàn wèn wàng
# Bật hơi hay không
p | pǎo | Cặp với b. Để tay trước miệng, phải thấy hơi phả ra.
t | tīng | Cặp với d, hơi phả ra mạnh.
k | kāi | Cặp với g, hơi phả ra mạnh.
q | qián | Cặp với j, hơi phả ra mạnh.
ch | chū | Cặp với zh, hơi phả ra mạnh.
c | cǎo | Cặp với z, hơi phả ra mạnh.
? bǎo pǎo
? dīng tīng
? gāi kāi
? jiǎn qiǎn
? zhū chū
? zǎo cǎo
# Cong lưỡi hay thẳng lưỡi
zh | zhōng | Cặp với z. Đầu lưỡi cong lên vòm miệng.
ch | chá | Cặp với c, đầu lưỡi cong lên.
sh | shǎo | Cặp với s, đầu lưỡi cong lên.
z | zuò | Đầu lưỡi thẳng, chạm sau răng.
c | cì | Đầu lưỡi thẳng, bật hơi.
s | sòng | Đầu lưỡi thẳng, gần “x”.
? zhōng zōng
? chūn cūn
? shǎo sǎo
? shù sù
? zhàn zàn
? chā cā
# j q x hay zh ch sh
j | jiào | Môi dẹt như cười, lưỡi không cong.
q | qiáo | Môi dẹt, bật hơi.
x | xiàng | Môi dẹt, hơi xì ra nhẹ.
zh | zhào | Môi không dẹt, lưỡi cong.
ch | chéng | Môi không dẹt, lưỡi cong, bật hơi.
sh | shàng | Môi không dẹt, lưỡi cong.
? jiāo zhāo
? qiáo cháo
? xiǎo shǎo
? jì zhì
? qíng chéng
? xiàng shàng
# Thanh nhẹ
1 + nhẹ | mā_ma | Âm sau đọc nhẹ, ngắn, rơi xuống thấp.
2 + nhẹ | yé_ye | Âm sau đọc nhẹ và ngắn.
3 + nhẹ | nǎi_nai | Âm đầu hạ thấp, âm sau nhẹ và hơi cao lên.
4 + nhẹ | bà_ba | Âm đầu rơi mạnh, âm sau nhẹ và rất thấp.
Đuôi zi | běn_zi | Chữ zi cuối tên đồ vật luôn đọc nhẹ.
Đuôi men | wǒ_men | Chữ men, nghĩa là “chúng, các”, luôn đọc nhẹ.
? mā_ma yé_ye nǎi_nai bà_ba
? gē_ge dì_di jiě_jie mèi_mei
? zhuō_zi hái_zi yǐ_zi mào_zi
? bēi_zi běn_zi bí_zi kù_zi
? tā_men nǐ_men wǒ_men
? dōng_xi péng_you xǐ_huan yì_si
# Hai thanh 3 đi liền
3 + 3 | nǐ_hǎo | Âm đầu đổi sang thanh 2: đọc là ní hǎo, viết vẫn là nǐ hǎo.
3 + 3 | shuǐ_guǒ | Đọc là shuí guǒ.
3 + 3 | kě_yǐ | Đọc là ké yǐ.
3 + 1 | lǎo_shī | Trước thanh khác, thanh 3 chỉ hạ thấp, không lên lại.
3 + 2 | lǚ_yóu | Âm đầu chỉ hạ thấp rồi sang thanh 2.
3 + 4 | mǐ_fàn | Âm đầu chỉ hạ thấp rồi sang thanh 4.
? nǐ_hǎo shuǐ_guǒ kě_yǐ
? yǔ_sǎn xǐ_zǎo shǒu_biǎo
? lǎo_hǔ lǎo_shī lǎo_shǔ
? xiǎo_jiě xiǎo_shí
? shǒu_zhǐ shǒu_jī shǒu_tào
? mǐ_fàn mǎ_yǐ
# yī và bù đổi thanh
yí | yī_yàng | Trước thanh 4, yī đọc thành yí. Viết vẫn là yī.
yí | yī_xià | Đọc là yí xià.
yì | yī_qǐ | Trước thanh 1, 2, 3, yī đọc thành yì.
yì | yī_diǎn | Đọc là yì diǎn.
yī | dì_yī | Khi đếm hoặc nói thứ tự, yī giữ nguyên.
bú | bù_kè_qi | Trước thanh 4, bù đọc thành bú. Trước thanh khác giữ nguyên bù.
? yī_yàng yī_xià yī_qǐ yī_diǎn
? yī_qǐ yǐ_zi yī_fu
? dì_yī dì_tiě dì_tú
? yī_shēng yī_yuàn yī_yàng
? bù_kè_qi duì_bu_qǐ méi_guān_xi
# Ghép thanh 1 và 2
1 + 1 | fēi_jī | Hai âm cùng cao và ngang.
1 + 2 | gōng_yuán | Cao ngang, rồi từ giữa đi lên.
1 + 3 | qiān_bǐ | Cao ngang, rồi hạ thấp và lên.
1 + 4 | gōng_zuò | Cao ngang, rồi rơi mạnh.
2 + 1 | míng_tiān | Đi lên, rồi giữ cao ngang.
2 + 2 | xué_xí | Hai lần đi lên.
2 + 3 | píng_guǒ | Đi lên, rồi hạ thấp và lên.
2 + 4 | xué_xiào | Đi lên, rồi rơi mạnh.
? fēi_jī gōng_yuán qiān_bǐ gōng_zuò
? jīn_tiān míng_tiān zuó_tiān
? gōng_rén gōng_sī gōng_zuò
? niú_nǎi píng_guǒ xué_xí
? xué_xiào xué_xí xué_sheng
? tóng_xué tóng_yì
# Ghép thanh 3 và 4
3 + 1 | huǒ_chē | Hạ thấp, rồi cao ngang.
3 + 2 | cǎo_méi | Hạ thấp, rồi đi lên.
3 + 3 | yǔ_sǎn | Đọc là yú sǎn.
3 + 4 | kǎo_shì | Hạ thấp, rồi rơi mạnh.
4 + 1 | miàn_bāo | Rơi mạnh, rồi cao ngang.
4 + 2 | dì_tú | Rơi mạnh, rồi đi lên.
4 + 3 | diàn_yǐng | Rơi mạnh, rồi hạ thấp và lên.
4 + 4 | diàn_shì | Hai lần rơi mạnh.
? diàn_shì diàn_nǎo diàn_huà diàn_yǐng
? huǒ_chē qì_chē kǎ_chē
? shàng_wǔ xià_wǔ zhōng_wǔ
? dì_tú dì_tiě dì_qiú
? kāi_shǐ kǎo_shì
? qù_nián jīn_nián míng_nián
`;

export const PINYIN = RAW.trim().split(/^# /m).slice(1).map(block => {
  const [name, ...rows] = block.trim().split('\n');
  return {
    name,
    items: rows.filter(r => r[0] !== '?').map(r => {
      const [part, py, note] = r.split(' | ');
      return { part, py: py.split('_'), note };
    }),
    drills: rows.filter(r => r[0] === '?').map(r => r.slice(2).split(' ').map(py => py.split('_'))),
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
// Từ nằm ở audio/tu, âm rời ở audio/am. Bài pinyin có nhiều âm tiết thì mượn giọng của từ.
export const audio = ({ zi, py }) => `audio/${zi || py.length > 1 ? 'tu' : 'am'}/${py.map(code).join('')}.mp3`;

// Viết liền như từ điển; âm sau bắt đầu bằng a, o, e thì có dấu nháy.
export const joined = py => py.map((s, i) => (i && /^[aoe]/.test(split(s).base) ? `'${s}` : s)).join('');
const retone = (s, tone) => s.normalize('NFD').replace(new RegExp(`[${TONES.join('')}]`), TONES[tone - 1]).normalize('NFC');
// Cách đọc khi nói, khác chữ viết: nǐ hǎo -> ní hǎo, 不客气 bù -> bú, 一样 yī -> yí, 一起 yī -> yì. Không đổi thì trả về rỗng.
export function spoken({ zi = '', py }) {
  const heard = py.map((s, i) => {
    const next = py[i + 1] && split(py[i + 1]).tone;
    if (!next) return s;
    if (split(s).tone === 3 && next === 3) return retone(s, 2);
    if (zi[i] === '不' && next === 4) return retone(s, 2);
    if (zi[i] === '一') return retone(s, next === 4 ? 2 : 4);
    return s;
  });
  return heard.some((s, i) => s !== py[i]) ? heard : null;
}
