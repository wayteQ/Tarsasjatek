// Birodalomépítő: a lapok adatai. Soronként: kulcs|név|ár|fajta|bónusz|rövid leírás a lapra|teljes leírás (ha bővebb)
// Ár: a végén P = bájital is kell hozzá. Fajta: k kincs, g győzelmi, x átok, a akció, t támadás, v védekezés, d tartós, p díj.
// Bónusz: l lap, a akció, v vásárlás, p pénz, j pontjelző (kijátszáskor magától jár), g győzelmi pont a végén.
(function(root){
const SETS={
alap:['Alapjáték',`
pince|Pince|2|a|a1|Dobj el lapokat, húzz annyit|Eldobsz a kezedből annyi lapot, amennyit akarsz, és ugyanannyit húzol.
kapolna|Kápolna|2|a||Selejtezz max. 4 lapot|Legfeljebb 4 lapot végleg kiselejtezel a kezedből.
varkok|Várárok|2|av|l2|Kézben véd a támadástól|Amíg a kezedben van, mások támadása magától lepereg rólad.
falu|Falu|3|a|l1 a2|
favago|Favágó|3|a|v1 p2|
muhely|Műhely|3|a||Végy egy lapot, ára max. 4|Elveszel egy legfeljebb 4 árú lapot a készletből.
kancellar|Kancellár|3|a|p2|Paklid eldobhatod|Ha akarod, az egész húzópaklidat a dobott lapjaid közé teszed.
hirnok|Hírnök|3|a|l1 a1|Egy dobott lapod a pakli tetejére|Ha akarod, egy dobott lapodat a húzópaklid tetejére teszed.
kereskedo|Kereskedő|3|a|l1 a1|Az első ezüst +1 pénzt ér|Ha ebben a körben ezüstöt játszol ki, az első után +1 pénz.
huberes|Hűbéres|3|a|p2|Dobd el a felső lapod; ha akció, kijátszhatod|Eldobod a húzópaklid felső lapját. Ha akció, ingyen kijátszhatod.
kovacs|Kovácsműhely|4|a|l3|
atepites|Átépítés|4|a||Selejtezz egyet, végy max. 2-vel drágábbat|Kiselejtezel egy lapot a kezedből, és elveszel egy legfeljebb 2-vel drágábbat.
uzsoras|Uzsorás|4|a||Selejtezz egy rezet: +3 pénz|Ha kiselejtezel egy rezet a kezedből: +3 pénz.
tronterem|Trónterem|4|a||Egy akciód kétszer játszod ki|Kiválasztasz egy akciót a kezedből, és kétszer játszod ki.
orvvadasz|Orvvadász|4|a|l1 a1 p1|Üres paklinként dobj el egyet|Eldobsz annyi lapot, ahány pakli elfogyott a készletből.
lakoma|Lakoma|4|a||Selejtezd ezt, végy egy max. 5 árút|Kiselejtezed ezt a lapot, és elveszel egy legfeljebb 5 árút.
liget|Liget|4|g||10 laponként 1 pont|A végén minden teljes 10 lapod után 1 győzelmi pont.
polgarorseg|Polgárőrség|4|at|p2|A többiek 3 lapig dobnak|A többiek 3 lapig eldobnak a kezükből.
hivatalnok|Hivatalnok|4|at||Ezüst a paklidra; a többiek lapot tesznek vissza|Kapsz egy ezüstöt a húzópaklid tetejére. A többiek egy győzelmi lapot a kezükből a paklijuk tetejére tesznek.
kem|Kém|4|at|l1 a1|Mindenki felső lapja: marad vagy eldobja|Mindenki felfedi a felső lapját, téged is beleértve. Te döntöd el, melyik marad és melyiket dobják el.
tolvaj|Tolvaj|4|at||Lopj a többiek kincseiből|A többiek felfedik 2 felső lapjukat. Mindenkitől kiselejtezel egy kincset, és ezekből bármennyit elvehetsz.
laboratorium|Laboratórium|5|a|l2 a1|
piac|Piac|5|a|l1 a1 v1 p1|
fesztival|Fesztivál|5|a|a2 v1 p2|
tanacsterem|Tanácsterem|5|a|l4 v1|A többiek is húznak egyet|A többiek is húznak egy lapot.
konyvtar|Könyvtár|5|a||Húzz 7 lapig|Addig húzol, amíg 7 lap lesz a kezedben. A felhúzott akciókat félreteheted.
banya|Bánya|5|a||Cserélj egy kincset 3-mal drágábbra|Kiselejtezel egy kincset a kezedből, és egy legfeljebb 3-mal drágább kincset a kezedbe veszel.
orszem|Őrszem|5|a|l1 a1|Rendezd a 2 felső lapod|Megnézed a 2 felső lapodat: mindegyiket kiselejtezed, eldobod vagy visszateszed.
boszorkany|Boszorkány|5|at|l2|A többiek átkot kapnak|A többiek kapnak egy-egy átkot.
bandita|Bandita|5|at||Kapsz egy aranyat; a többiek kincset vesztenek|Kapsz egy aranyat. A többiek felfedik 2 felső lapjukat, és kiselejteznek közülük egy rézen kívüli kincset.
kalandor|Kalandor|6|a||Keress 2 kincset a paklidból|Addig fedsz fel lapokat, amíg 2 kincset találsz. Ezeket a kezedbe veszed, a többit eldobod.
kezmuves|Kézműves|6|a||Végy kézbe egy max. 5 árút, tégy vissza egyet|Egy legfeljebb 5 árú lapot a kezedbe veszel, majd egy lapot a kezedből a húzópaklid tetejére teszel.`],
intrika:['Intrika',`
udvar|Várudvar|2|a|l3|Egy lapot a pakli tetejére|Egy lapot a kezedből a húzópaklid tetejére teszel.
zsoldos|Zsoldos|2|a||Kettőt: +1 lap, akció, vásárlás, pénz|Két különbözőt választasz: +1 lap, +1 akció, +1 vásárlás, +1 pénz.
kamra|Titkos kamra|2|av||Eldobott laponként +1 pénz|Bármennyi lapot eldobsz, mindegyikért +1 pénz. Védekezés: támadáskor húzhatsz 2 lapot, majd 2 lapot visszateszel a paklid tetejére.
diszterem|Díszterem|3|ag|l1 a1 g1|
alarc|Álarcosbál|3|a|l2|Mindenki átad egy lapot balra; selejtezhetsz|Mindenki átad egy lapot a kezéből a bal oldali szomszédjának. Utána kiselejtezhetsz egy lapot a kezedből.
nyomor|Szegénynegyed|3|a|a2|Ha nincs akciód: +2 lap|Ha nincs akció a kezedben: +2 lap.
asztalnok|Asztalnok|3|a||+2 lap, vagy +2 pénz, vagy selejtezz 2-t|Egyet választasz: +2 lap, vagy +2 pénz, vagy kiselejtezel 2 lapot a kezedből.
szelhamos|Szélhámos|3|at|p2|Felső lapjukat ugyanannyiba kerülőre cseréled|A többiek kiselejtezik a felső lapjukat, és egy általad választott, ugyanolyan árú lapot kapnak.
kivan|Kívánságok kútja|3|a|l1 a1|Találd ki a felső lapod: a tiéd|Megnevezel egy lapot, majd felfeded a paklid tetejét. Ha eltaláltad, a kezedbe veszed.
baro|Báró|4|a|v1|Birtokot eldobva +4 pénz|Ha eldobsz egy birtokot: +4 pénz. Ha nem, kapsz egy birtokot.
hid|Híd|4|a|v1 p1|Minden lap 1-gyel olcsóbb|Ebben a körben minden lap 1 pénzzel olcsóbb.
osszeesk|Összeesküvés|4|a|p2|A 3. akciódtól +1 lap, +1 akció|Ha ebben a körben ez legalább a harmadik kijátszott akciód: +1 lap, +1 akció.
rezmuves|Rézműves|4|a||A réz +1 pénzt ér|Ebben a körben minden réz 1 pénzzel többet ér.
vaskoho|Vaskohó|4|a||Végy egy max. 4 árút, fajtája bónuszt ad|Elveszel egy legfeljebb 4 árú lapot. Ha akció: +1 akció, ha kincs: +1 pénz, ha győzelmi: +1 lap.
banyaszfalu|Bányászfalu|4|a|l1 a2|Selejtezheted: +2 pénz|Ha rögtön kiselejtezed: +2 pénz.
felderito|Felderítő|4|a|a1|4 felső lapból a győzelmik kézbe|Felfeded a 4 felső lapodat. A győzelmi lapokat a kezedbe veszed, a többit tetszőleges sorrendben visszateszed.
herceg|Herceg|5|g||Minden hercegség 1 pont|A végén minden hercegséged után 1 győzelmi pont.
kegyenc|Kegyenc|5|at|a1|+2 pénz, vagy új kéz: 4 lap|Választasz: +2 pénz, vagy eldobod a kezedet és húzol 4 lapot. Ekkor az is így tesz, akinek legalább 5 lapja van.
szabotor|Szabotőr|5|at||Tönkretesz egy min. 3 árú lapot|A többiek addig fednek fel lapokat, amíg egy legalább 3 árút találnak. Azt kiselejtezik, és elvehetnek egy legalább 2-vel olcsóbbat.
hoher|Hóhér|5|at|l3|A többiek: 2 lapot dobnak vagy átok kézbe|A többiek választanak: eldobnak 2 lapot, vagy egy átkot vesznek a kezükbe.
keresall|Kereskedőállomás|5|a||Selejtezz 2-t, kapsz kézbe egy ezüstöt|Kiselejtezel 2 lapot a kezedből, és egy ezüstöt veszel a kezedbe.
behodol|Behódolás|5|a||Bal szomszéd 2 lapja ad bónuszt|A bal szomszédod felfedi és eldobja 2 felső lapját. Különböző lapokként: akció: +2 akció, kincs: +2 pénz, győzelmi: +2 lap.
fejleszt|Fejlesztés|5|a|l1 a1|Selejtezz egyet, kapsz 1-gyel drágábbat|Kiselejtezel egy lapot a kezedből, és elveszel egy pontosan 1-gyel drágábbat.
harem|Hárem|6|kg|p2 g2|
nemes|Nemesség|6|ag|g2|+3 lap vagy +2 akció|Választasz: +3 lap vagy +2 akció.`],
tenger:['Tengerpart',`
embargo|Embargó|2|a|p2|Selejtezd; egy pakli vevője átkot kap|Kiselejtezed ezt, és megjelölsz egy paklit. Aki ezután onnan vesz, jelölésenként egy átkot is kap.
kikoto|Kikötő|2|ad|l1 a1|Egy lapod a köv. körre félreteszed|Félreteszel egy lapot a kezedből, a következő köröd elején visszakapod.
vilagito|Világítótorony|2|ad|a1 p1|Köv. kör: +1 pénz. Addig véd|A következő köröd elején is +1 pénz. Addig a támadások nem hatnak rád.
bennszulott|Bennszülött falu|2|a|a2|Gyűjts lapot, vagy vedd fel mind|Választasz: a felső lapodat félreteszed a faluba, vagy a faluban lévő összes lapodat a kezedbe veszed.
gyongy|Gyöngyhalász|2|a|l1 a1|Az alsó lapod felülre teheted|Megnézed a paklid legalsó lapját, és ha akarod, a tetejére teszed.
nagykovet|Nagykövet|3|at||Adj vissza max. 2 lapot; a többiek kapnak egyet|Megmutatsz egy lapot, és legfeljebb 2 ilyet visszateszel a készletbe. A többiek kapnak egyet belőle.
halaszfalu|Halászfalu|3|ad|a2 p1|Köv. kör: +1 akció, +1 pénz|A következő köröd elején: +1 akció, +1 pénz.
kilato|Kilátó|3|a|a1|3 felső lapból: selejt, dobás, vissza|Megnézed a 3 felső lapodat: egyet kiselejtezel, egyet eldobsz, egyet visszateszel.
csempeszek|Csempészek|3|a||Jobb szomszéd előző lapjából egy, ára max. 6|Elveszel egy olyan, legfeljebb 6 árú lapot, amilyet a jobb szomszédod az előző körében szerzett.
vamraktar|Vámraktár|3|a|l3 a1|Dobj el 3 lapot|Eldobsz 3 lapot.
karavan|Karaván|4|ad|l1 a1|Köv. kör: +1 lap|A következő köröd elején: +1 lap.
zsebtolvaj|Zsebtolvaj|4|at|p2|A többiek eldobnak egy rezet|A többiek eldobnak egy rezet a kezükből.
sziget|Sziget|4|ag|g2|Ezt és egy lapod félreteszed a végéig|Ezt és még egy lapot a kezedből félreteszel a játék végéig. A pontjaik számítanak.
navigator|Navigátor|4|a|p2|5 felső lap: eldobod vagy rendezed|Megnézed az 5 felső lapodat: mindet eldobod, vagy tetszőleges sorrendben visszateszed.
kalozhajo|Kalózhajó|4|at||Kincset süllyesztesz, vagy jelzőnként +1 pénz|Választasz: a többiek 2 felső lapjából egy-egy kincset kiselejtezel, és ha sikerült, kapsz egy jelzőt; vagy +1 pénz minden jelződ után.
roncs|Roncsmentő|4|a|v1|Selejtezz egyet: annyi pénz, amennyi az ára|Kiselejtezel egy lapot a kezedből, és annyi pénzt kapsz, amennyi az ára.
tengeri|Tengeri banya|4|at||A többiek felső lapja helyett átok|A többiek eldobják a felső lapjukat, és egy átkot tesznek a paklijuk tetejére.
terkep|Kincses térkép|4|a||2 térkép selejtezve: 4 arany a paklidra|Kiselejtezed ezt és még egy kincses térképet a kezedből. Ha megvolt mindkettő, 4 aranyat teszel a paklid tetejére.
bazar|Bazár|5|a|l1 a2 p1|
felfedezo|Felfedező|5|a||Ezüst kézbe; tartománnyal arany|Egy ezüstöt veszel a kezedbe. Ha van tartomány a kezedben, helyette aranyat.
szellem|Szellemhajó|5|at|l2|A többiek 3 lapig visszatesznek|Akinek legalább 4 lapja van, a kezéből a paklija tetejére tesz lapokat, amíg 3 marad.
kereskhajo|Kereskedőhajó|5|ad|p2|Köv. kör: +2 pénz|A következő köröd elején: +2 pénz.
helyorseg|Helyőrség|5|ad||Még egy kör, 3 lappal|Ezután még egy köröd jön, de csak 3 lappal kezded. Egymás után legfeljebb két köröd lehet.
taktikus|Taktikus|5|ad||Dobd el a kezed; köv. kör: +5 lap, akció, vásárlás|Eldobod a kezedet. Ha volt benne lap, a következő köröd elején: +5 lap, +1 akció, +1 vásárlás.
kincstar|Kincstár|5|a|l1 a1 p1|Paklidra tehető|Ha ebben a körben nem vettél győzelmi lapot, a kör végén a paklid tetejére teheted.
rakpart|Rakpart|5|ad|l2 v1|Köv. kör: +2 lap, +1 vásárlás|A következő köröd elején: +2 lap, +1 vásárlás.`],
alkimia:['Alkímia',`
atvalt|Átváltoztatás|0P|a||Selejtezz, és cserébe új lapot kapsz|Kiselejtezel egy lapot a kezedből. Ha akció: kapsz egy hercegséget, ha kincs: egy átváltoztatást, ha győzelmi: egy aranyat.
szolo|Szőlőskert|0P|g||3 akciónként 1 pont|A végén minden teljes 3 akciólapod után 1 győzelmi pont.
fuves|Gyógyfüves|2|a|v1 p1|Kör végén egy kincs a paklidra|A kör végén egy kijátszott kincsedet a paklid tetejére teheted.
patikus|Patikus|2P|a|l1 a1|4 felső lapból réz és bájital kézbe|Felfeded a 4 felső lapodat. A rezeket és bájitalokat a kezedbe veszed, a többit tetszőleges sorrendben visszateszed.
jovolato|Jövőlátó|2P|at|a1|Mint a kém, majd húzz az első nem akcióig|Mindenki felfedi a felső lapját, te döntöd el, marad-e. Utána addig húzol, amíg nem akciót találsz, és mindet a kezedbe veszed.
egyetem|Egyetem|2P|a|a2|Végy egy max. 5 árú akciót|Elvehetsz egy legfeljebb 5 árú akciólapot.
alkimista|Alkimista|3P|a|l2 a1|Bájitallal visszakerülhet a paklidra|Ha van kijátszott bájitalod, a kör végén a paklid tetejére teheted.
familiaris|Familiáris|3P|at|l1 a1|A többiek átkot kapnak|A többiek kapnak egy-egy átkot.
bolcsek|Bölcsek köve|3P|k||5 laponként 1 pénz|Annyi pénzt ér, ahányszor 5 lap van összesen a húzópaklidban és a dobott lapjaid között.
golem|Gólem|4P|a||Keress 2 akciót, játszd ki őket|Addig fedsz fel lapokat, amíg 2 gólemen kívüli akciót találsz. A többit eldobod, ezeket kijátszod.
tanonc|Varázslótanonc|5|a|a1|Selejtezz: annyi lap, amennyi az ára|Kiselejtezel egy lapot a kezedből. Annyi lapot húzol, amennyi az ára, és még kettőt, ha bájital is kellett hozzá.
babona|Megbabonázás|6P|a||Bal szomszéd plusz körét te játszod|A bal szomszédodnak lesz egy plusz köre, amelyben te döntesz helyette. Amit szerezne, a tiéd. Amit kiselejtezne, a kör végén visszakapja.`],
virag:['Virágzás',`
kolcson|Kölcsön|3|k|p1|Első kincsed a pakliból: dobás vagy selejt|Addig fedsz fel lapokat, amíg kincset találsz. Azt eldobod vagy kiselejtezed, a többit eldobod.
utvonal|Kereskedelmi út|3|a|v1|Jelzőnként +1 pénz; selejtezz egyet|+1 pénz minden olyan győzelmi pakli után, amelyből már szereztek lapot. Utána kiselejtezel egy lapot a kezedből.
ortorony|Őrtorony|3|av||Húzz 6 lapig. Szerzett lap: selejt vagy paklira|Addig húzol, amíg 6 lap lesz a kezedben. Védekezés: ha a kezedben van, a szerzett lapjaidat kiselejtezheted vagy a paklid tetejére teheted.
puspok|Püspök|4|a|p1 j1|Selejtezz: fele ára pontjelző|Kiselejtezel egy lapot a kezedből, és az ára felének megfelelő pontjelzőt kapsz, lefelé kerekítve. A többiek is kiselejtezhetnek egy lapot.
emlekmu|Emlékmű|4|a|p2 j1|
kofejto|Kőfejtő|4|k|p1|Az akciók 2-vel olcsóbbak|Amíg ki van játszva, az akciólapok 2 pénzzel olcsóbbak.
talizman|Talizmán|4|k|p1|Max. 4 árú vételnél kapsz még egyet|Amíg ki van játszva, ha legfeljebb 4 árú, nem győzelmi lapot veszel, kapsz még egyet belőle.
munkas|Munkásfalu|4|a|l1 a2 v1|
varos|Város|5|a|l1 a2|1 üres pakli: +1 lap; 2: +1 pénz, +1 vásárlás|Ha van elfogyott pakli a készletben: +1 lap. Ha legalább kettő: +1 pénz és +1 vásárlás is.
csempeszaru|Csempészáru|5|k|p3 v1|Bal szomszéd megtilt egy lapot|A bal szomszédod megnevez egy lapot, azt ebben a körben nem veheted meg.
adohiv|Adóhivatal|5|a||Dobott rezeidet kézbe veheted|A dobott lapjaid közül annyi rezet veszel a kezedbe, amennyit akarsz.
penzverde|Pénzverde|5|a||Másolj egy kincset. Vételkor kincseid selejt|Megmutatsz egy kincset a kezedből, és kapsz belőle még egyet. Ha megveszed ezt a lapot, az összes kijátszott kincsedet kiselejtezed.
sarlatan|Sarlatán|5|at|p2|A többiek átkot dobnak, vagy átkot és rezet kapnak|A többiek eldobhatnak egy átkot. Aki nem teszi, kap egy átkot és egy rezet.
csocselek|Csőcselék|5|at|l3|A többiek 3 felső lapjából akció, kincs eldobva|A többiek felfedik 3 felső lapjukat. Az akciókat és kincseket eldobják, a többit visszateszik.
pecset|Királyi pecsét|5|k|p2|Szerzett lapjaid a pakli tetejére tehetők|Amíg ki van játszva, a szerzett lapjaidat a paklid tetejére teheted.
lomtar|Lomtár|5|a|l2|Eldobott laponként +1 pénz|Bármennyi lapot eldobsz, mindegyikért +1 pénz. A többiek eldobhatnak 2 lapot, hogy húzzanak egyet.
kaland|Kaland|5|k|p1|Kijátssza a következő kincsed a pakliból|Addig fedsz fel lapokat, amíg kincset találsz. Azt rögtön kijátszod, a többit eldobod.
haramiak|Haramiák|6|at|v1 p2|A többiek 3 lapig dobnak; vételért pont|A többiek 3 lapig eldobnak a kezükből. Amíg ki van játszva, minden vásárlásodért 1 pontjelzőt kapsz.
vasar|Nagyvásár|6|a|l1 a1 v1 p2|Réz mellett nem vehető|Nem veheted meg, ha ebben a körben rezet játszottál ki.
vagyon|Vagyon|6|k|p2|Győzelmi lap vételekor egy arany is jár|Amíg ki van játszva, minden vásárolt győzelmi laphoz egy aranyat is kapsz.
bank|Bank|7|k||Kijátszott kincsenként 1 pénz|Annyi pénzt ér, ahány kincsed van kijátszva, magát is beleértve.
terjeszk|Terjeszkedés|7|a||Selejtezz egyet, végy max. 3-mal drágábbat|Kiselejtezel egy lapot a kezedből, és elveszel egy legfeljebb 3-mal drágábbat.
kovacsol|Kardműves|7|a||Selejtezz többet, végy egyet az összárukért|Bármennyi lapot kiselejtezel a kezedből, és elveszel egyet, amelynek az ára pontosan az összegük.
kiralyi|Királyi udvar|7|a||Egy akciód háromszor játszod ki|Kiválaszthatsz egy akciót a kezedből, és háromszor játszod ki.
vandor|Vándorkereskedő|8|a|l1 a1 p1|Akciónként 2-vel olcsóbb|A vásárlás alatt minden kijátszott akciód után 2 pénzzel olcsóbb.`],
boseg:['Bőségszaru',`
tanya|Tanya|2|a|l1 a1|Eldobhatsz: +1 akció; még egyet: +1 vásárlás|Eldobhatsz egy lapot: +1 akció. Eldobhatsz még egyet: +1 vásárlás.
josno|Jövendőmondó|3|at|p2|A többiek paklijára pont vagy átok|A többiek addig fednek fel lapokat, amíg győzelmi lapot vagy átkot találnak. Az a pakli tetejére kerül, a többit eldobják.
menazs|Állatsereglet|3|a|a1|Ha minden lapod más: +3 lap, különben +1|Ha nincs két egyforma lap a kezedben: +3 lap. Különben +1 lap.
gazdfalu|Gazdafalu|4|a|a2|Keress egy akciót vagy kincset kézbe|Addig fedsz fel lapokat, amíg akciót vagy kincset találsz. Azt a kezedbe veszed, a többit eldobod.
lokeresk|Lókereskedők|4|av|v1 p3|Dobj el 2 lapot|Eldobsz 2 lapot. Védekezés: támadáskor félreteheted a kezedből, a következő köröd elején visszakapod, és +1 lap.
ujraepit|Újraépítés|4|a||Kétszer: selejtezz, kapsz 1-gyel drágábbat|Kétszer egymás után: kiselejtezel egy lapot a kezedből, és elveszel egy pontosan 1-gyel drágábbat.
torna|Torna|4|a|a1|Dobj el tartományt egy díjért|Ha eldobsz egy tartományt, kapsz a paklid tetejére egy díjlapot vagy egy hercegséget. Ha senki más nem mutat tartományt: +1 lap, +1 pénz.
ifju|Ifjú boszorkány|4|at|l2|Dobj el 2-t; a többiek átkot kapnak|Eldobsz 2 lapot. A többiek átkot kapnak, kivéve, akinek a kezében van az ellenszer: a készlet megjelölt, tizenegyedik lapja.
aratas|Aratás|5|a||4 felső lap: fajtánként +1 pénz|Felfeded és eldobod a 4 felső lapodat, minden különböző lapért +1 pénz.
szaru|Bőségszaru|5|k||Végy egyet: ára max. kijátszott fajtáid száma|Elveszel egy lapot, amelynek az ára legfeljebb annyi, ahány különböző lapod van kijátszva. Ha az győzelmi lap, ezt kiselejtezed.
vadaszat|Vadászat|5|a|l1 a1|Keress olyan lapot, ami nincs a kezedben|Addig fedsz fel lapokat, amíg olyat találsz, ami nincs a kezedben. Azt a kezedbe veszed, a többit eldobod.
bolond|Udvari bolond|5|at|p2|Felső lapjuk: átkot adsz, vagy másolatot|A többiek eldobják a felső lapjukat. Ha győzelmi: átkot kapnak. Ha más: te döntöd el, hogy ők vagy te kaptok belőle még egyet.
vasarter|Vásártér|6|g||5 különböző laponként 2 pont|A végén minden 5 különböző nevű lapod után 2 győzelmi pont.`]};
const EXTRA=`
rez|Réz|0|k|p1|
ezust|Ezüst|3|k|p2|
arany|Arany|6|k|p3|
platina|Platina|9|k|p5|
bajital|Bájital|4|k||Alkímiás lapokhoz kell|Nem pénzt ad, hanem bájitalt. Ez kell azokhoz a lapokhoz, amelyek árában bájital is van.
birtok|Birtok|2|g|g1|
hercegseg|Hercegség|5|g|g3|
tartomany|Tartomány|8|g|g6|
gyarmat|Gyarmat|11|g|g10|
atok|Átok|0|x|g-1|
erszeny|Aranyerszény|0|ap|a1|Arany a paklid tetejére|Kapsz egy aranyat a paklid tetejére.
diadem|Diadém|0|kp|p2|Megmaradt akciónként +1 pénz|Minden fel nem használt akciód után +1 pénz.
kovetok|Követők|0|atp|l2|A többiek átkot kapnak, 3 lapig dobnak|Kapsz egy birtokot. A többiek kapnak egy átkot, és 3 lapig eldobnak a kezükből.
hercegno|Hercegnő|0|ap|v1|Minden lap 2-vel olcsóbb|Amíg ki van játszva, minden lap 2 pénzzel olcsóbb.
paripa|Megbízható paripa|0|ap||Kettőt: +2 lap, akció, pénz, vagy 4 ezüst|Két különbözőt választasz: +2 lap, +2 akció, +2 pénz, vagy kapsz 4 ezüstöt és a húzópaklidat eldobod.`;
const C={},LIST={};
const load=(t,set)=>t.trim().split('\n').map(l=>{const [k,n,p,f,b,s,d]=l.split('|');C[k]={n,c:parseInt(p),pot:p.endsWith('P')?1:0,f,b:b?b.split(' ').map(x=>[x[0],+x.slice(1)]):[],s:s||'',d:d||s||'',set};return k});
load(EXTRA,'');for(const k in SETS)LIST[k]=load(SETS[k][1],k);
const W={l:'lap',a:'akció',v:'vásárlás',p:'pénz',j:'pontjelző'};
// Teljes leírás a bónuszokkal együtt, olvasható mondatként
for(const k in C){const c=C[k],o=c.b.filter(x=>x[0]!=='g'),g=c.b.find(x=>x[0]==='g');
  c.d=[c.f.includes('k')&&o.length?o.map(([t,n])=>t==='p'?`${n} pénzt ér`:`+${n} ${W[t]}`).join(', ')+'.':o.length?o.map(([t,n])=>`+${n} ${W[t]}`).join(', ')+'.':'',g?`${g[1]<0?'−'+-g[1]:g[1]} győzelmi pontot ér a végén.`:'',c.d].filter(Boolean).join(' ')}
const KITS={kezdo:['Kezdő','pince piac polgarorseg banya varkok atepites kovacs falu favago muhely'],penz:['Pénzhalmozás','kalandor hivatalnok kancellar kapolna lakoma laboratorium piac banya uzsoras tronterem'],inter:['Interakció','hivatalnok kancellar tanacsterem fesztival konyvtar polgarorseg varkok kem tolvaj falu'],
 tanc:['Győztes tánc','hid herceg diszterem harem vaskoho alarc nemes zsoldos felderito fejleszt'],nyilt:['Nyílt tenger','bazar karavan embargo felfedezo kikoto sziget kilato kalozhajo csempeszek rakpart'],tiltott:['Tiltott tudás','tanonc familiaris babona egyetem pince tanacsterem liget laboratorium tolvaj tronterem'],
 gazdag:['Gazdagság','bank adohiv terjeszk haramiak emlekmu csocselek pecset kaland ortorony munkas'],vad:['Vadászidény','aratas szaru vadaszat menazs torna pince fesztival polgarorseg uzsoras kovacs']};
for(const k in KITS)KITS[k][1]=KITS[k][1].split(' ');
root.Lapok={C,LIST,KITS,SETN:Object.fromEntries(Object.entries(SETS).map(([k,v])=>[k,v[0]])),PRIZES:['erszeny','diadem','kovetok','hercegno','paripa']};
})(typeof window==='undefined'?globalThis:window);
