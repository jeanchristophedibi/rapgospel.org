// Données publiques de rapgospel.org, relevées le 27 décembre 2026.
// titre | artiste | sortie | secondes | projet | invités | YouTube | Spotify | adresse dans l'app | mot de l'artiste
const RAW = `CONSECRATION|divine-troupe|2026-12-21|171||||||divine-troupe-consecration|Mis à part pour Christ, on le chante pour que les jeunes chrétiens n'aient pas honte d'affirmer leur foi en Jésus.
ENDURER|davies|2026-12-20|159||Lynn||27dIm5HGHNVsQQ8xu4x3Yh||endurer-davies|
ZLAN TOR MIN GBI|ld|2026-11-12|183|zlan-tor-min-gbi|||0AMyhDfkk75x9ERRahcb3e||zlan-tor-min-gbi-ld|
DIS MOI|ld|2026-11-12|153|zlan-tor-min-gbi|Iron le rappeur||1JfO1mfphn9oox1VkTHxfa||dis-moi-ld|
Happier|lynn|2026-10-23|173|||J59R-BWBhmM|7HYXvNQHbbHDCM2OuBUl23||happier-lynn|
ARRÊTE|ld|2026-11-12|175|zlan-tor-min-gbi|||3bvIZmf4YnNkt6xT2FYEtM||arrete-ld|
FLY|ld|2026-11-12|139|zlan-tor-min-gbi|Fega||5JsNonnKWp9F67wyF0pfQB||fly-ld|
FORCEMENT|emmanuel-king|2026-10-20|123|||YCR13TVZ370|5eYUtTeyPgvVjby0scz7On||forcement-emmanuel-king|
YAFOY|ld|2026-11-12|157|zlan-tor-min-gbi|Maryline Amazing||4Z07QFcXTsUNm5aHtWmMHM||yafoy-ld|
LOUANGE TRAP 1 #VENEZVOIR|ld|2026-11-12|150|zlan-tor-min-gbi|||1oPBCaF5CPtBXSoLCtYUYn||louange-trap-1-venezvoir-ld|
Tout ça|davies|2026-10-20|161|||GAp4ulwlZIA|6z23OO0qteeS2f9l3c648E||tout-ca-davies|
N DË|ld|2026-11-12|167|zlan-tor-min-gbi|||1ElPbqWqq58YyBXENT4CJC||n-de-ld|
Sauveur du monde|doxa-music|2026-10-09|197|||4ZrRT6YeHo8|1AUwtWITFgOBbLfuzL2CJI||sauveur-du-monde-doxa-music|
1|othaka|2026-10-02|189||Hupomeno|xKbVh9hriqw|1bFnlK94To9FcaxLIMuDCF||1-othaka|
Encore une fois|sonikaa|2026-10-01|166|||P8LpVSxNaHc|5QrUMmxu8DVboV02EjGyXi||encore-une-fois-sonika|
LOCOMOTIVE|divine-troupe|2026-09-22|118|||Dq4lJXIfSWo|37kpIRUXV2yniYo94cf5aT||locomotive-divine-troupe|Juste un freestyle.
A l'école de Dieu|yann-faiths|2026-07-30|131||777Mmusic|-48u4PDJXBs|1unXyDHes0n2y6EllYbheb||a-lecole-de-dieu-yann-faiths|
JEHOVAH|sonikaa|2026-07-26|221||||4ZQVoC07VF5CdwH1tVXcev||jehovah-sonika|
Foi en l'avenir|divine-troupe|2026-07-06|84|||vVoxuJpyc4s|6GT4ACSfOD1oF4Jj7ust26||foi-en-lavenir-divine-troupe|Garder foi en Dieu.
Dieu du haut des cieux|yann-faiths|2026-06-30|157|||N2afOS673SY|43cMWFHI0Z1OSHR5nVX09a||dieu-du-haut-des-cieux-yann-faiths|C'est un titre dans lequel je rends gloire à Dieu, en témoignant que sans lui je ne suis rien.
OTHADOS|othaka|2026-05-29|245|clouds-first-step||-anQFperay4|2Kgal6WihcGIYVNeAxcOK7||othados-othaka|
2 MINUTES|othaka|2026-05-29|151|clouds-first-step||129AYNk32mM|0OZcdqhyarN4m1xwp6OQXm||2-minutes-othaka|
Montre toi|lynn|2026-05-29|149|||hMpph39SQfc|1TurnrJrfEDwZmsQQkff9t||montre-toi-lynn|
INTERN|othaka|2026-05-29|205|clouds-first-step||A6smo8Y4dkU|3J22ay1s5sQoxainmZ0UJN||intern-othaka|
CROISSANCE|othaka|2026-05-29|212|clouds-first-step||KmWFXXAXYSI|3jcKoZi12eFGHPsTtWgCdK||croissance-othaka|
RABBI|sonikaa|2026-05-20|139|||TJmM-Bmx6x4|5hDgBy9lKR2vHE9gH1Lrp5||rabbi-sonika|
B-FLY|othaka|2026-05-29|86|clouds-first-step||hUzJQ7DdQ-k|0BqpaOuson8R4ruwTcdG1X||b-fly-othaka|
ANITCHÉ JESUS|emmanuel-king|2026-05-17|166||||7AMp2v6Vq2m437AvDyJw9r||anitche-jesus-emmanuel-king|
2 Minutes|othaka|2026-01-18|151|||129AYNk32mM|1GbmcnBzIaMoINz4n1poyn||2-minutes-othaka-2|
EXCELLENCE|divine-troupe|2025-11-10|151||||2SNaIwex7WkW5HRCDpEp6H||excellence-divine-troupe|
C'EST FINI|ld|2025-10-24|149|neos||bz8cTCPi6gY|34vwWnhjH25jXMZxDsOWRz||cest-fini-ld|
BESOIN DE TOI|ld|2025-10-24|185|neos|Sonikaa|NwFWeFBAwkY|1kAclW5lJqn7Uyi0Y0ADV3||besoin-de-toi-ld|
Just God|othaka|2025-10-15|183|||griJStEaLxI|38VycKai1W7c6duzTAvfhS||just-god-othaka|
GNAN|ld|2025-10-24|164|neos||duwpsqvK-dw|4pUtQ1qJCofkHfS4eMFdwR||gnan-ld|
MIEUX QUE LES|ld|2025-10-24|177|neos|||4p9IwwkHQ0mJGjFjiut0sp||mieux-que-les-ld|
Janeiro|yann-faiths|2025-10-04|168|||7QJG89YG5bY|0bkOXyNihZmcwzxnXFM8fC||janeiro-yann-faiths|À travers ce titre, je montre mes ambitions dans l'évangélisation : prêcher partout dans le monde entier, sans barrière.
21:10|sonikaa|2025-09-12|202|||LTN8iAI7yhM|4r3KYX2XeJWRSkkwFwlLpK||2110-sonika|
Appel à l'aide|lynn|2025-09-10|166|||q_HxoxJ8qcw|20q0Z4zL7OAqUwQLMjwwPn||appel-a-laide-lynn|
Real love|davies|2025-08-19|135|real-love||kD7U872PrBY|3QezLihBS270umLimfp7f5||real-love-davies|
Mon coeur|davies|2025-08-19|230|real-love|Sonikaa|12Y0L7qY018|7dWgRs4P47UjqB7H00XFjo||mon-coeur-davies|
Pas d'autres plans|yann-faiths|2025-08-16|163|||LmMY1aWPdz0|0UGlWvhONiI08Dv7TPiaUV||pas-dautres-plans-yann-faiths|À travers ce titre, j'ai mis en lumière ma dépendance à Dieu.
Riche en christ|davies|2025-08-19|158|real-love|STARK2|sloH9gobOF0|6xPN8bnxOwcyrF6MNUDboY||riche-en-christ-davies|
HigH|davies|2025-08-19|150|real-love||7yUe_-GYKIU|55VHGw2Ou8Xc6gCGZfA10z||high-davies-55vhgw|
Oh Éternel|yann-faiths|2025-06-08|136|||Gcx6Cat0wYE|68deVBfTglWDwDbKtGi7Bk||oh-eternel-yann-faiths|J'ai rendu gloire à Dieu, tout en lui disant que je suis disponible pour aller là où il veut m'envoyer.
Pour Dieu|davies|2025-08-19|155|real-love|LD, L D M||6YRwnru4K6YVprYiCPwZgg||pour-dieu-davies|
Frerrot|davies|2025-08-19|163|real-love|GOLDEN 2KSI|gySPxHWMgro|5i1QRUrfcbR01XwFxHcdL4||frerrot-davies|
Insouciance|yann-faiths|2025-05-28|158|||kxZihx3cyoU|0vRlEew03hTqG0vBnQJA8i||insouciance-yann-faiths|
Ma lettre|davies|2025-08-19|127|real-love||EK90jUKxRPw|6XlGRSe6Ptw1wvktloCPXf||ma-lettre-davies|
Gnan|ld|2025-03-31|164|||duwpsqvK-dw|0hsG0g2jczlvGHTyScz2MQ||gnan-ld-0hsg0g|
y'a un temp|davies|2024-12-21|133|||Ig69m9UleTY|3FMLagdtN6NAnd7cUnCU6l||ya-un-temp-davies|
Gigaté|yann-faiths|2024-10-12|184||Trent Deux|d5LvOY7z4bo|1ue8NZ1uRsKpBsS5wlvFgx||gigate-yann-faiths|
Ride (version acoustique)|davies|2024-06-01|165|||SfYAPzFAxpQ|26zHquiCyAyBhLhxNK5wkg||ride-acoustic-version-davies|
Interlude 1|yann-faiths|2024-04-28|114|||oJkhePDPwwU|2EVV1qa5PKODvMBsuHGkJY||interlude-1-yann-faiths|
Ride|davies|2024-02-18|207|||8SfYiSaxzb8|7FafGJo3kkvfNnnYVAnYU1||ride-davies|
High|davies|2023-12-23|150|||7yUe_-GYKIU|411czFzmAhoNceXPxdu5rl||high-davies|
C'KDO ÇA|emmanuel-king|||||j27qJ6GSCBI|||emmanuel-king-ckdo-ca|
Jesus dis moi si c'est mal|davies|2023-10-28|176|||6bIJcd1ppm8|7DgDwfLtCyJFHlpNdxAU7A||jesus-dis-moi-si-cest-mal-davies|
Freestyle|davies|2022-12-17|119|||zSCS_UUEIi8|28jKMag4Oznf7r50y4tYmC||freestyle-davies|
PLUS DE TOI|emmanuel-king||||D_A|s15Zd6ywbBo|||emmanuel-king-plus-de-toi-x-d-a|
Shine|davies|2022-10-15|152|||f1jvm9zppjs|5gFIihyMoPBs7C0MD3AzX3||shine-davies|
God's Love|davies|2022-08-19|192|||lfOIeNz733s|37OgnjGZDL9o185PP8y87o||gods-love-davies|
TAPAPEUR (intro)|emmanuel-king|||||oP0n1RAeLzE|||emmanuel-king-tapapeur-intro|
EVERYDAY|emmanuel-king|||||Sau33ScZMNY|||emmanuel-king-everyday|
GO|emmanuel-king|||||J7roRQS8nA4|||emmanuel-king-go|
DE LUI|emmanuel-king|||||EbHcbLvGTYs|||emmanuel-king-de-lui|
CROQUETTES|emmanuel-king||||Thony|7fBoXCHZwp8|||emmanuel-king-croquettes-x-thony|
ABOGAHIS|emmanuel-king|||||lLI9raGCqwU|||emmanuel-king-abogahis|
Pour toi aussi|emmanuel-king|||||h0Z7bnRcJhU|||emmanuel-king-pour-toi-aussi|`;
const ARTISTS = [
  { id: "ld", name: "LD", city: "Abidjan", photo: "ld", o: "42% 30%", links: { YouTube: "https://www.youtube.com/@LD.officiel" } },
  { id: "sonikaa", name: "Sonikaa", city: "Abidjan", photo: "sonikaa", o: "45% 20%", bio: ["Rap gospel depuis Abidjan. Trois singles en 2026, « Encore une fois », « JEHOVAH » et « RABBI », après « 21:10 » en 2025."], links: {} },
  { id: "davies", name: "Davies", city: "Abidjan", photo: "davies", o: "46% 20%", links: { YouTube: "https://www.youtube.com/@davies_off3807" } },
  { id: "doxa-music", name: "Doxa Music", photo: "doxa-music", own: true, bio: ["Je suis un jeune artiste chrétien évoluant dans l'univers du rap gospel. Passionné de musique et profondément attaché à ma foi, je fais de mon art un moyen d'exprimer mon amour pour Dieu, de partager l'Évangile et de transmettre des messages porteurs d'espoir et d'inspiration.", "La voix du Saint-Esprit m'a emmené à faire de la musique gospel.", "À travers mon rap, j'ambitionne de toucher les cœurs, d'impacter les générations et de faire résonner un message : celui d'une jeunesse qui assume sa foi."], links: { Spotify: "https://open.spotify.com/artist/520ZKs5vZN4HIOUu86VQ4y" } },
  { id: "lynn", name: "Lynn", city: "Abidjan", photo: "lynn", o: "50% 60%", links: { Spotify: "https://open.spotify.com/artist/7eEuYqROzx1cdehhJIyEdo", YouTube: "https://www.youtube.com/channel/UC9fl-Io-oJT1cqXTLRq4ujA" } },
  { id: "yann-faiths", name: "yann faith's", city: "San Pedro", photo: "yann-faiths", own: true, bio: ["Artiste passionné de musique, basé dans la ville de San Pedro, en Côte d'Ivoire, j'ai commencé mon parcours dans le gospel en 2025. À travers mes textes et mes mélodies, ma mission est de glorifier Jésus-Christ, partager ma foi et toucher les cœurs. Mon talent est au service de Dieu."], links: { Spotify: "https://open.spotify.com/artist/5fdFwKfUvhWZtrt4b27vPC", YouTube: "https://www.youtube.com/@yannfaiths_off", TikTok: "https://www.tiktok.com/@yann.faiths_off", Instagram: "https://www.instagram.com/yann.faiths_off" } },
  { id: "divine-troupe", name: "Divine Troupe", city: "Abidjan", photo: "divine-troupe", o: "47% 40%", own: true, members: ["Sam_jo", "Keyja", "Tsadok"], bio: ["On vient de Koumassi et on fait de la musique depuis plus de deux ans.", "On a grandi dans la foi et on a décidé d'utiliser notre talent pour mettre en avant notre foi.", "Édifier, gagner des âmes, louer Jésus."], links: { Spotify: "https://open.spotify.com/artist/1A5ROz8JFbsJCK6URKu5YX", YouTube: "https://youtube.com/@divinetroupe_as91", "Apple Music": "https://music.apple.com/ci/artist/divine-troupe/1838363798", TikTok: "https://www.tiktok.com/@divine.troupe1", Instagram: "https://www.instagram.com/divine_troupe" } },
  { id: "othaka", name: "Othaka", city: "Abidjan", photo: "othaka", o: "12% 0%", links: { Spotify: "https://open.spotify.com/artist/3YT1N0FUdyk5knRgvrLb0q", YouTube: "https://www.youtube.com/@othinielandre246", TikTok: "https://www.tiktok.com/@othaka__", Instagram: "https://www.instagram.com/othaka__" } },
  { id: "emmanuel-king", name: "Emmanuel King", city: "Abidjan", links: {} },
];
const PROJECTS = [
  { id: "zlan-tor-min-gbi", name: "ZLAN TOR MIN GBI", artist: "ld", kind: "Album", date: "2026-11-12", app: "zlan-tor-min-gbi-ld", order: ["zlan-tor-min-gbi-ld", "dis-moi-ld", "arrete-ld", "fly-ld", "yafoy-ld", "louange-trap-1-venezvoir-ld", "n-de-ld"] },
  { id: "clouds-first-step", name: "CLOUDS: FIRST STEP", artist: "othaka", kind: "EP", date: "2026-05-29", app: "clouds-first-step-othaka", order: ["b-fly-othaka", "2-minutes-othaka", "intern-othaka", "croissance-othaka", "othados-othaka"] },
  { id: "neos", name: "NEOS", artist: "ld", kind: "EP", date: "2025-10-24", app: "neos-ld", order: ["cest-fini-ld", "besoin-de-toi-ld", "gnan-ld", "mieux-que-les-ld"] },
  { id: "real-love", name: "Real love", artist: "davies", kind: "Album", date: "2025-08-19", app: "real-love-davies", order: ["real-love-davies", "mon-coeur-davies", "riche-en-christ-davies", "high-davies-55vhgw", "pour-dieu-davies", "frerrot-davies", "ma-lettre-davies"] },
];
