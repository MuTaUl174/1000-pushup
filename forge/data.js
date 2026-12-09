'use strict';
const CATEGORY=[
['spor','Spor','Kuvvet ve hareket','barbell'],
['ses','Ses','Nefes, rezonans ve anlatım','mic'],
['bakim','Kişisel bakım','Cilt, saç ve ağız bakımı','sun'],
['durus','Duruş','Denge ve beden dili','figure'],
['karakter','Karakter','İletişim ve disiplin','compass'],
['toparlanma','Toparlanma','Uyku, su ve beslenme','moon']
];
const PHASES=['Temel oluştur','Düzeni kur','Kademeli ilerle','Alışkanlığı kalıcılaştır'];
// [ad, kaslar, amaç, teknik, kolay, ileri, hata, güvenlik, hareket]
const MOVES={
push:['Şınav','Göğüs, arka kol, ön omuz','İtiş gücünü ve gövde kontrolünü geliştirir.','Eller omuzdan biraz açık. Baş, kalça ve topuk aynı çizgide. Dirsekleri yaklaşık 30–45° açarak göğsü indir. Nefes verip zemini it.','Duvar veya sabit tezgâh şınavı.','Kontrollü üç saniye iniş.','Beli düşürmek, dirsekleri yana açmak.','Bilekte ağrı varsa duvarı dene. Kaygan yüzey kullanma.','push'],
squat:['Squat','Ön bacak, kalça, gövde','Oturup kalkma kuvvetini destekler.','Ayaklar omuz genişliğinde. Kalçanı geriye ve aşağı al. Dizlerin ayak uçlarınla aynı yönü izlesin. Ayak bütün tabanıyla basarken ayağa kalk.','Sabit bir sandalyeye kontrollü otur-kalk.','Dipte kısa durakla.','Topukları kaldırmak, dizleri içe kaçırmak.','Ağrısız derinlikte kal. Sandalye sallanmamalı.','squat'],
row:['Bantla kürek çekişi','Sırt, arka omuz, ön kol','Çekiş gücüyle omuz kontrolünü çalıştırır.','Bandın ortasına ayakkabıyla bas. Kalçadan hafif öne eğil, sırtını doğal pozisyonda tut. Dirseklerini kalçana çek, sonra yavaşça geri bırak.','Hafif bant veya yüzüstü W çekişi.','Tekniği koruyorsan daha güçlü bant.','Omuzları kulaklara çekmek veya gövdeyi sallamak.','Yıpranmış bant kullanma. Bandı yüzüne doğru germekten kaçın.','row'],
dead:['Dead bug','Karın ve derin gövde kasları','Kol ve bacağı hareket ettirirken gövdeyi dengeler.','Sırtüstü yat, dizler ve kollar yukarıda. Nefes verirken zıt kol-bacağı uzat. Bel boşluğun büyümeden dön ve taraf değiştir.','Sadece topuk dokundur.','Uzanışı artır, hareketi yavaşlat.','Beli yaylandırmak ve nefesi tutmak.','Boyun rahat olsun; bel ağrısı olursa hareketi kısalt.','dead'],
lunge:['Geri hamle','Ön bacak, kalça, denge','Tek taraflı kuvvet ve dengeyi destekler.','Bir ayağı geriye al. İki dizi rahatça bük. Ön ayağın tabanından itip başa dön. Taraf değiştir.','Sabit tezgâhtan destek al ve kısa in.','İnişi üç saniyeye yay.','Dizi içe düşürmek ya da öne yığılmak.','Denge öncelikli. Diz ağrısında sandalyeye otur-kalk seç.','lunge'],
bridge:['Kalça köprüsü','Kalça, arka bacak','Kalça ile uzanma hareketini kontrollü yükler.','Sırtüstü, dizler bükülü, ayaklar yerde. Nefes verip pelvisini kaldır. Omuz-diz çizgisine gelince dur ve yavaşça in.','Kısa hareket aralığı.','Üstte iki saniye bekle.','Kalça yerine beli aşırı bükmek.','Boynuna yük bindirme, ayağın zeminde kaymasın.','bridge'],
pike:['Pike şınavı','Ön omuz, arka kol','Omuz ağırlıklı itişi geliştirir.','Kalçayı yukarı al, ters V oluştur. Dirsekleri hafif içerde tutarak başı ellerin önüne doğru kontrollü indir. Ellerle zemini it.','Sabit tezgâhta eğimli pike veya duvar şınavı.','İnişi yavaşlat; baş zemine değmesin.','Başına dayanmak veya belden çökmek.','Omuz ya da bilek ağrısında normal eğimli şınava dön.','pike'],
plank:['Ön kol plankı','Karın, kalça, omuz kuşağı','Gövdenin sabit kalmasını çalıştırır.','Dirsekleri omuz altına koy. Ayak uçlarından destek al. Baş, sırt ve kalçayı hizala. Nefesi rahat sürdür.','Dizleri yere al.','Her sette en fazla beş saniye ekle.','Kalçanın düşmesi, nefes tutmak.','Bel ağrısında süreyi kısalt veya dead bug seç.','plank'],
walk:['Rahat yürüyüş','Bacaklar ve dolaşım','Kuvvet antrenmanı aralarında aktif toparlanma sağlar.','Kısa, düz bir rota seç. Konuşabilecek kadar rahat tempoyla yürü. İniş çıkışları zorunlu kılma.','Ev içinde beş dakika hareket.','Uygunsa süreyi 20 dakikaya çıkar.','Dinlenme gününü performans testine çevirmek.','Baş dönmesi, göğüs ağrısı veya olağandışı nefes darlığında dur.','walk']
};
const A=['push','squat','row','dead'],B=['pike','lunge','bridge','plank'],C=['push','row','lunge','bridge'];
const TRAIN=[A,null,B,null,C,null,null,A,null,B,null,C,null,null,A,null,B,null,C,null,null,A,null,B,null,C,null,null,A,null];

// [ad, hedef, uygulama, süre]
const VOICES=[
['Nefes ve ses eşleşmesi','Cümleyi nefes sıkmadan bitirmek.','Ayakların yerde otur. Kollar gevşek. Rahatça nefes alırken alt kaburgaların hareketini gözle. Nefesi 3–4 saniye sessiz “sss” ile bırak. Sonra kısa bir cümle söyle; nefes doldurmaya çalışma.',3],
['Rahat mırıldanma','Yumuşak ses başlangıcı ve rezonans.','Rahat konuşma tonunda, dudaklar hafif kapalı “mmm” de. İki saniye ses ver, birkaç saniye ara ver. Beş tekrar sonra “mmm, merhaba” gibi kısa bir geçiş yap.',4],
['Net heceler','Sesi yükseltmeden anlaşılır olmak.','Çeneyi sıkmadan “pa-ta-ka, ba-da-ga” dizilerini yavaşça söyle. Ardından bir cümleyi üç kez net ama abartısız oku.',4],
['Dudak titreşimi','Baskı kurmadan sesi başlatmak.','Dudakları gevşek bırak. Hava ile 1–2 saniye hafif titreştir. Kolaysa rahat bir ses ekle. Olmuyorsa zorlamadan mırıldanmaya dön.',3],
['Pipetle rahat ses','Hafif bir sesle kontrollü hava akışı.','Temiz, normal genişlikte bir pipetten dışarı doğru konuşma perdene yakın hafif “uuu” sesi ver. 3 saniye ses, 5 saniye dinlenme; beş kez yap. Pipetsiz yumuşak “mmm” alternatif.',4],
['Duraklarla okuma','Noktalama ve nefes yerini fark etmek.','Üç kısa cümle seç. Virgülde kısa, noktada bir vuruş dur. Tek nefese sığdırmak için son kelimeleri sıkıştırma. İkinci okumayı kayda alabilirsin.',5],
['Rahat projeksiyon','Bağırmadan biraz daha uzağa ulaşmak.','İki metre ileride bir dinleyici hayal et. “Bugün planım şu” cümlesini net ünsüzlerle söyle. Boğazını kasma; anlaşılmıyorsa hızını azalt, sesini zorlama.',4],
['30 saniyelik anlatım','Topluluk önünde düzenli konuşmak.','Bir fikri “konu, örnek, sonuç” sırasıyla anlat. İlk denemeni dinle. Yalnızca bir şeyi değiştir: tempo, durak ya da netlik.',5],
['Aynı metinle kıyas','Gelişimi doğal ses ve anlaşılırlıkla karşılaştırmak.','Başlangıç kaydındaki cümleleri aynı uzaklıktan oku: “Bugün bir adım attım. Bir sonraki adımımı biliyorum.” Kısılma, acele ve duyulabilirliği kıyasla; perdeyi düşürmeye çalışma.',4],
['Ana fikri vurgula','Ses yüksekliğinden önce vurgu ve ritmi kullanmak.','“Bunu bugün bitireceğim” cümlesini her tekrarda farklı bir kelimeyi öne alarak söyle. Vurguyu bağırmadan, kısa durak ve süreyle kur.',4]
];
const VOICE_DAYS=[0,1,2,3,4,5,8,1,6,2,4,5,7,8,6,3,9,4,7,5,8,6,9,2,4,7,5,9,0,8];
const POSTURE=[
['Wall slide ve gevşeme','Duvara yaslan veya bir adım öne geç. Dirsekleri 90° civarında bük. Omuzları kulaklara çekmeden kolları ağrısız aralıkta yukarı kaydır. 2×6. Ardından boynu kasmadan 5 yavaş nefes al.'],
['Chin tuck ve göğüs esnetme','Çeneyi aşağı ezmeden kafayı hafif geriye çek, 2 saniye tut, 6 tekrar. Sabit kapı eşiğinde kolu omuz hizasının altında tutarak göğsü hafifçe esnet. 2×20 sn/yan.'],
['Kürek kemiği kontrolü','Eller duvarda. Dirsekler düzken göğsü hafifçe duvara yaklaştır ve duvarı it. 2×8. Boynu gevşek tut.'],
['Rahat göz teması ve jest','Konuşurken doğal aralıklarla göz teması kur. Her cümleye jest ekleme; bir fikri tek, açık avuç hareketiyle vurgula. Bunu 60 saniye aynada veya güvenli bir konuşmada dene.'],
['Dengeli yürüyüş','Beş dakika rahat yürü. Adımı zorla uzatma; kolların doğal salınsın. Bakışın önde, çene rahat. Sonunda omuzlarını kaldırmadan üç yavaş nefes al.'],
['Gövde ve masa molası','60 saniye kalkıp hareket et. Ardından 2×6 topuk dokundurma dead bug. Sırtın rahat kalsın. Gün içinde uzun süre aynı pozisyonda kalmamaya çalış.'],
['Akış ve kontrol','6 wall slide, 6 hafif chin tuck, 20 sn/yan göğüs esnetme ve 2 dk rahat yürüyüş. Sonunda bir dakika rahat dik oturuşu dene; omuzları geri kilitleme.']
];
const COMM=[
'Bugün bir işin son tarihini tek, net bir cümleyle teyit et.',
'Bir konuşmada sözü kesmeden dinle, sonra duyduğunu bir cümlede geri söyle.',
'Yapabileceğin küçük bir söz ver ve aynı gün tut.',
'Kararını “Benim tercihim … çünkü …” kalıbıyla sakin ifade et.',
'Yapamayacağın bir isteğe “Bugün alamam, yarın konuşabiliriz” gibi net sınır koy.',
'Stres anında dur, üç rahat nefes al ve sonraki somut adımı seç.',
'Bugünün tek önemli işini yaz ve rahatsız edilmeden 10 dakika ayır.',
'Bir konuyu güçlendirmek için bir kez açık soru sor: “Bunu nasıl anladın?”',
'Birinden yardım isterken isteği, gerekçeyi ve zamanı bir cümlede belirt.',
'İstemediğin bir teklifi özür zinciri kurmadan kibarca reddet.',
'İyi yaptığı bir işi birine somut ayrıntıyla söyle.',
'Gereksiz onay istediğin bir anı not et ve kendi karar ölçütünü yaz.',
'Bir anlaşmazlıkta önce ortak hedefi söyle, sonra önerini sun.',
'Bir işi tamamlayamadıysan bahane yerine durum ve yeni tarih bildir.',
'Zor bir konuşmanın girişini yazarak 30 saniye prova et.',
'Bir plan değişince kontrolündeki iki adımı yaz.',
'Bir sınırı kurarken kişiyi değil davranışı tarif et.',
'Biri eleştirince savunmaya geçmeden bir örnek iste.',
'Gergin bir cümleyi daha yavaş ve düşük baskıyla yeniden söyle.',
'Bir işi başka güne kaydırmadan önce bitirmenin en küçük adımını yap.',
'Bugün bir işi beklenti olmadan kolaylaştır; sonunda notunu al.',
'Karar vermek için üç seçenek yerine en iyi iki seçeneği karşılaştır.',
'Zor bir duyguyu adlandır, ardından nasıl davranacağını seç.',
'Bir talep için kendi yanıt zamanını net ver.',
'Bir konuşmada görüşün değiştiyse bunu açıkça söyle.',
'Yarınki hazırlıktan beş dakikayı bugün bitir.',
'Araya girdiysen dur ve “Devam et, seni dinliyorum” de.',
'Önümüzdeki haftanın tekrarlanabilir üç alışkanlığını seç.',
'Bir konuda daha az açıklama yaparak net cevap verme pratiği yap.',
'En çok işe yarayan üç davranışı yaz; birine gelecek hafta için gün belirle.'
];
const Q1=[
'İlk tekrar, başlamamakla başlamak arasındaki farktır.','Hareketi kontrol et, sayıyı sonra artır.','Yerine oturan teknik, hızlı bir tekrardan daha değerlidir.','Yorgunsan tempoyu azalt; ritmi bütünüyle bırakma.','Gücün bir kısmı ne zaman duracağını bilmektir.','Bugün yaptığın küçük iş, yarınki işin başlangıcıdır.','Dinlenme, çalışmanın karşıtı değil parçasıdır.','Aynı saati bulamazsan aynı alışkanlığa başka bir saat aç.','Son iki tekrar da ilk ikisi kadar temiz olsun.','Başlamak için enerjinin zirvesini bekleme.','Süreyi değil, yapabildiğin işi dürüstçe kaydet.','Antrenman senin hızına uymalı, sen antrenmanın hızına değil.','İlerleme bazen daha fazla değil, daha kontrollü yapmaktır.','Kendini bugünkü verinle tanı, dünkü beklentinle değil.','Düzenli bir küçük yük, ara sıra gelen kahramanlıktan iyidir.','Gücünü artırmak için her seferinde sınırını aşman gerekmez.','Dinç günün yükünü, yorgun günün yüküyle karıştırma.','Kontrollü bir iniş, acele bir yükselişten daha çok şey öğretir.','Toparlanmayı programa yaz; tesadüfe bırakma.','Bir sonraki iyi tekrar, biten kötü tekrardan daha önemlidir.','Kuvvet, aynı işi giderek daha sakin yapabilmektir.','Zor günün başarı ölçüsü daha küçük olabilir.','Teknik dağılıyorsa ilerlemek için bir adım geri dön.','Bir günün eksiği, bir haftanın emeğini silmez.','Sakince başla, gerçekten yaptığın kadarını kaydet.','Yoğun bir günde beş dakika bile planı canlı tutar.','Sonucu kovalamadan süreci düzgün tamamla.','Güçlenme, sayının yanı sıra yükün nasıl hissettirdiğinde de görünür.','Bırakmakla dinlenmeyi birbirine karıştırma.','Bitirdiğin otuz günü, tekrar edebileceğin bir düzene çevir.'
];
const Q2=[
'Netlik, sertlik gerektirmez.','Küçük bir sözü tutmak, büyük bir vaat vermekten güçlüdür.','Duruşun dik olabilir; fikrin yine de değişebilir.','Kendine güvenmenin bir yolu, bilmediğini söyleyebilmektir.','Dinlemek, cevap sırası beklemek değildir.','Bir sınırı sakin kurabildiğinde bağırmana gerek kalmaz.','Hata yaptığında adını koy; sonra düzelt.','Zamanına saygı, evet kadar hayır demeyi de içerir.','Kararlılık her şeye yetişmek değil, neyi seçeceğini bilmektir.','Bir cümleyi sadeleştirmek bazen bütün konuşmayı değiştirir.','Sessizlik, acele verilen cevaptan daha yararlı olabilir.','Kendini ispatlaman gerekmeyen yerde daha rahat konuşursun.','Sözünün değerini, gerçekleştirdiğin işler belirler.','Duygunu fark etmek, ona teslim olmak değildir.','Dikkatli bir soru, iddialı bir cevaptan fazla yol açar.','Kendi payına düşeni al; herkesin yükünü değil.','İyi bir özür kısa, somut ve davranışla desteklidir.','Bir anlaşmazlıkta sakin kalmak, geri çekilmek değildir.','Bir planın gücü, bozulduğunda ne yaptığında ortaya çıkar.','Yanıtın kısa olabilir; saygınlığın kelime sayısına bağlı değil.','Başkasının takdiri iyi gelir, yönünü tek başına belirlemez.','Küçük bir karar ver, sonucundan öğren, sonra devam et.','Zor bir duyguya net bir isim bulmak bir başlangıçtır.','Anlatmak istediğini önce kendin bir cümlede kur.','Kendini küçültmeden başkasına yer açabilirsin.','Saygı, gerilim yükseldiğinde de gösterilebildiğinde değerlidir.','Verdiğin karar kusursuz olmak zorunda değil; sahiplenilebilir olsun.','İyileşen bir alışkanlığı abartmadan fark et.','Yarınki kendine daha az sürtüşme bırak.','Devam edeceğin şeyi seçmek de bir bitiriş becerisidir.'
];
const SOURCES={
spor:[['DSÖ: Fiziksel aktivite rehberi','https://www.who.int/publications/i/item/9789240015128/','Güçlü kanıt: kademeli hareket ve haftalık kuvvet çalışması. FORGE setleri kişiye göre uyarlanabilen örneklerdir.']],
ses:[['NIDCD: Ses sağlığını koruma','https://www.nidcd.nih.gov/health/taking-care-your-voice','Genel ses sağlığı; kısık veya yorgun sesi zorlamama.'],['ASHA: Ses egzersizleri ve klinik bağlam','https://www.asha.org/practice-portal/clinical-topics/voice-disorders/','Yarı kapalı ses yolu egzersizleri kullanılır; kalıcı ses kalınlaşması vaat edilmez.']],
bakim:[['AAD: Güneş koruyucu kullanımı','https://www.aad.org/public/everyday-care/sun-protection/shade-clothing/sunscreen/how-to-apply-sunscreen','Geniş spektrumlu SPF 30+ önerisi.'],['AAO: Mewing hakkındaki değerlendirme','https://aaoinfo.org/whats-trending/is-mewing-bad-for-you/','Yüzü yeniden şekillendirme iddiası için güvenilir kanıt yok; çene zorlaması önerilmez.']],
durus:[['DSÖ: Hareket et ve oturma süresini azalt','https://www.who.int/europe/news-room/fact-sheets/item/physical-activity','Hareketin yararı desteklenir; tek bir kusursuz duruş veya kesin görünüş değişikliği vaadi yoktur.']],
karakter:[['DSÖ: Stresle baş etme kılavuzu','https://www.who.int/publications/i/item/9789240003927','Stresi fark etme ve değerlere uygun eylem; iletişim görevleri günlük pratiğe yöneliktir.']],
toparlanma:[['CDC: Uyku ve yetişkinlerin uyku süresi','https://www.cdc.gov/sleep/about/index.html','18–60 yaş için en az 7 saat. 7–9 saat hedefini vardiyaya göre planla.'],['NIH ODS: Egzersiz ve beslenme','https://ods.od.nih.gov/factsheets/ExerciseAndAthleticPerformance-HealthProfessional/','Aktif yetişkinlerde protein ihtiyacı değişir; takviye zorunlu değildir.']]
};

