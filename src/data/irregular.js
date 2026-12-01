// Grupy oboczności i nieregularności. Czasownik może należeć do kilku grup.
// Przynależność liczona jest automatycznie z danych czasownika.

const isIrr = (v) => Boolean(v.irr)
const bare = (v) => v.inf.replace(/se$/, '')
const FULL = ['ser', 'ir', 'estar', 'haber', 'dar', 'ver', 'saber', 'caber']

export const GROUPS = [
  {
    id: 'e-ie',
    tense: 'presente',
    model: 'pensar',
    pl: { title: 'e → ie', desc: 'W akcentowanej sylabie tematu „e” zmienia się w „ie”. Zmiana zachodzi w presente we wszystkich osobach poza nosotros i vosotros (tzw. „buciki”). W indefinido czasowniki na -ir zmieniają „e” w „i” w 3. osobie (sintió, sintieron).' },
    es: { title: 'e → ie', desc: 'La «e» de la raíz tónica diptonga en «ie» en presente, excepto en nosotros y vosotros. Los verbos en -ir cambian «e» → «i» en la 3.ª persona del indefinido (sintió, sintieron).' },
    match: (v) => v.irr?.stem === 'e>ie',
  },
  {
    id: 'o-ue',
    tense: 'presente',
    model: 'poder',
    pl: { title: 'o → ue', desc: 'Akcentowane „o” w temacie zmienia się w „ue” (puedo, vuelves, duermen), poza nosotros i vosotros. Dormir i morir mają w indefinido „u” w 3. osobie (durmió, murieron).' },
    es: { title: 'o → ue', desc: 'La «o» tónica de la raíz diptonga en «ue» (puedo, vuelves, duermen), excepto en nosotros y vosotros. Dormir y morir cambian «o» → «u» en la 3.ª persona del indefinido (durmió, murieron).' },
    match: (v) => v.irr?.stem === 'o>ue',
  },
  {
    id: 'u-ue',
    tense: 'presente',
    model: 'jugar',
    pl: { title: 'u → ue', desc: 'Jedyny ważny czasownik tej grupy to jugar: juego, juegas, juega, jugamos, jugáis, juegan.' },
    es: { title: 'u → ue', desc: 'El único verbo frecuente es jugar: juego, juegas, juega, jugamos, jugáis, juegan.' },
    match: (v) => v.irr?.stem === 'u>ue',
  },
  {
    id: 'e-i',
    tense: 'presente',
    model: 'pedir',
    pl: { title: 'e → i', desc: 'Tylko czasowniki na -ir. „e” zmienia się w „i” w presente (pido, sirves), poza nosotros i vosotros. Ta sama zmiana jest w 3. osobie indefinido (pidió, pidieron) i w gerundio (pidiendo).' },
    es: { title: 'e → i', desc: 'Solo verbos en -ir. La «e» pasa a «i» en presente (pido, sirves) excepto nosotros y vosotros, en la 3.ª persona del indefinido (pidió, pidieron) y en el gerundio (pidiendo).' },
    match: (v) => v.irr?.stem === 'e>i',
  },
  {
    id: 'go',
    tense: 'presente',
    model: 'tener',
    pl: { title: '-go w 1. osobie (yo)', desc: 'Tylko forma „yo” w presente kończy się na -go (tengo, hago, pongo, salgo, digo, traigo). Pozostałe osoby są regularne albo mają dodatkowo oboczność (tienes, dices).' },
    es: { title: '-go en la 1.ª persona', desc: 'Solo la forma «yo» del presente termina en -go (tengo, hago, pongo, salgo, digo, traigo). El resto es regular o tiene además cambio vocálico (tienes, dices).' },
    match: (v) => isIrr(v) && /go$/.test(v.conj.presente[0].split(' ').pop()) && (v.irr.yo || v.irr.pres),
  },
  {
    id: 'zc',
    tense: 'presente',
    model: 'conocer',
    pl: { title: '-zco (czasowniki na -cer, -cir)', desc: 'Jeśli przed -cer/-cir stoi samogłoska, forma „yo” kończy się na -zco (conozco, parezco, conduzco). Czasowniki na -ducir mają też nieregularne indefinido: conduje, tradujo.' },
    es: { title: '-zco (verbos en -cer, -cir)', desc: 'Si delante de -cer/-cir hay vocal, la forma «yo» termina en -zco (conozco, parezco, conduzco). Los verbos en -ducir tienen también indefinido irregular: conduje, tradujo.' },
    match: (v) => /zco$/.test(v.conj.presente[0]),
  },
  {
    id: 'uir',
    tense: 'presente',
    model: 'construir',
    pl: { title: '-uir → y', desc: 'Czasowniki na -uir dostają „y” przed końcówką (construyo, construyes, construyen). W indefinido: construyó, construyeron.' },
    es: { title: '-uir → y', desc: 'Los verbos en -uir añaden «y» (construyo, construyes, construyen). En indefinido: construyó, construyeron.' },
    match: (v) => /[^gq]uir$/.test(bare(v)),
  },
  {
    id: 'gj',
    tense: 'presente',
    model: 'elegir',
    pl: { title: 'g → j, gu → g (pisownia)', desc: 'Zmiana pisowni w formie „yo”, żeby zachować wymowę: elijo, cojo, dirijo (-ger/-gir), sigo, consigo (-guir).' },
    es: { title: 'g → j, gu → g (ortografía)', desc: 'Cambio ortográfico en «yo» para mantener el sonido: elijo, cojo, dirijo (-ger/-gir), sigo, consigo (-guir).' },
    match: (v) => /(ger|gir|guir)$/.test(bare(v)),
  },
  {
    id: 'strong',
    tense: 'indefinido',
    model: 'tener',
    pl: { title: 'Nieregularne indefinido (tematy mocne)', desc: 'Nowy temat i końcówki bez akcentu: -e, -iste, -o, -imos, -isteis, -ieron. Tematy: tuv- (tener), estuv- (estar), pud- (poder), pus- (poner), sup- (saber), quis- (querer), vin- (venir), hic-/hiz- (hacer). Tematy na -j mają -eron: dijeron, trajeron, condujeron.' },
    es: { title: 'Indefinido irregular (pretéritos fuertes)', desc: 'Raíz nueva y terminaciones sin tilde: -e, -iste, -o, -imos, -isteis, -ieron. Raíces: tuv-, estuv-, pud-, pus-, sup-, quis-, vin-, hic-/hiz-. Las raíces en -j llevan -eron: dijeron, trajeron, condujeron.' },
    match: (v) => Boolean(v.irr?.pretStem || v.irr?.pret),
  },
  {
    id: 'ortho',
    tense: 'indefinido',
    model: 'buscar',
    pl: { title: '-car, -gar, -zar (pisownia w indefinido)', desc: 'Tylko forma „yo” w indefinido zmienia pisownię: busqué, llegué, empecé. Wymowa zostaje ta sama. Ta sama zmiana występuje w subjuntivo (busque, llegue, empiece).' },
    es: { title: '-car, -gar, -zar (ortografía en indefinido)', desc: 'Solo la forma «yo» del indefinido cambia la ortografía: busqué, llegué, empecé. Igual en subjuntivo (busque, llegue, empiece).' },
    match: (v) => /(car|gar|zar)$/.test(bare(v)),
  },
  {
    id: 'y-pret',
    tense: 'indefinido',
    model: 'leer',
    pl: { title: 'i → y w indefinido (leer, creer, caer)', desc: 'Gdy temat kończy się samogłoską, w 3. osobie pojawia się „y”: leyó, leyeron, creyó, cayeron. Gerundio: leyendo. Inne formy mają akcent: leíste, leímos.' },
    es: { title: 'i → y en indefinido (leer, creer, caer)', desc: 'Cuando la raíz termina en vocal, la 3.ª persona lleva «y»: leyó, leyeron, creyó, cayeron. Gerundio: leyendo. Las demás llevan tilde: leíste, leímos.' },
    match: (v) => /[aeo](er|ír)$/.test(bare(v)) || /[^gq]uir$/.test(bare(v)),
  },
  {
    id: 'imperf',
    tense: 'imperfecto',
    model: 'ser',
    pl: { title: 'Nieregularne imperfecto (tylko 3!)', desc: 'W pretérito imperfecto są tylko trzy nieregularne czasowniki: ser (era), ir (iba) i ver (veía). Wszystkie pozostałe są regularne: -aba dla -ar, -ía dla -er/-ir.' },
    es: { title: 'Imperfecto irregular (¡solo 3!)', desc: 'En el pretérito imperfecto solo hay tres verbos irregulares: ser (era), ir (iba) y ver (veía). Todos los demás son regulares: -aba (-ar), -ía (-er/-ir).' },
    match: (v) => Boolean(v.irr?.imperf),
  },
  {
    id: 'part',
    tense: 'perfecto',
    model: 'hacer',
    pl: { title: 'Nieregularne participio (perfecto)', desc: 'Pretérito perfecto = haber (he, has, ha, hemos, habéis, han) + participio. Nieregularne imiesłowy: hecho, dicho, visto, puesto, escrito, abierto, vuelto, muerto, roto, descubierto.' },
    es: { title: 'Participio irregular (perfecto)', desc: 'Pretérito perfecto = haber (he, has, ha, hemos, habéis, han) + participio. Participios irregulares: hecho, dicho, visto, puesto, escrito, abierto, vuelto, muerto, roto, descubierto.' },
    match: (v) => Boolean(v.irr?.part),
  },
  {
    id: 'stress',
    tense: 'presente',
    model: 'enviar',
    pl: { title: 'Akcent na i/u (enviar, continuar)', desc: 'W „bucikach” presente akcent pada na „i” lub „u”, więc trzeba je zaznaczyć: envío, envías, envían, continúo.' },
    es: { title: 'Tilde en i/u (enviar, continuar)', desc: 'En las formas tónicas del presente el acento cae en «i» o «u» y se marca: envío, envías, envían, continúo.' },
    match: (v) => Boolean(v.irr?.stress),
  },
  {
    id: 'full',
    tense: 'presente',
    model: 'ser',
    pl: { title: 'Całkowicie nieregularne', desc: 'Najważniejsze czasowniki, których odmiany trzeba nauczyć się na pamięć: ser, ir, estar, haber, dar, ver, saber. Uwaga: ser i ir mają identyczne indefinido (fui, fuiste, fue…).' },
    es: { title: 'Totalmente irregulares', desc: 'Los verbos más importantes, que hay que aprender de memoria: ser, ir, estar, haber, dar, ver, saber. Ojo: ser e ir comparten el indefinido (fui, fuiste, fue…).' },
    match: (v) => FULL.includes(v.inf),
  },
]

// Cztery czasy z zastosowaniem (zakładka „Czasy”)
export const TENSE_GUIDE = [
  {
    id: 'presente',
    level: 'A1',
    pl: {
      name: 'Presente de indicativo (czas teraźniejszy)',
      form: 'temat + -o, -as/-es, -a/-e, -amos/-emos/-imos, -áis/-éis/-ís, -an/-en',
      use: ['to, co dzieje się teraz lub zwykle (nawyki)', 'prawdy ogólne', 'bliska przyszłość, gdy jest już ustalona („mañana voy al médico”)'],
      markers: 'siempre, normalmente, cada día, a menudo, hoy, ahora',
    },
    es: {
      name: 'Presente de indicativo',
      form: 'raíz + -o, -as/-es, -a/-e, -amos/-emos/-imos, -áis/-éis/-ís, -an/-en',
      use: ['acciones actuales o habituales', 'verdades generales', 'futuro próximo planificado («mañana voy al médico»)'],
      markers: 'siempre, normalmente, cada día, a menudo, hoy, ahora',
    },
    ex: [['Normalmente desayuno a las ocho.', 'Zwykle jem śniadanie o ósmej.'], ['El agua hierve a cien grados.', 'Woda wrze w stu stopniach.']],
  },
  {
    id: 'perfecto',
    level: 'A2',
    pl: {
      name: 'Pretérito perfecto (przeszły złożony)',
      form: 'haber (he, has, ha, hemos, habéis, han) + participio (-ado / -ido)',
      use: ['przeszłość w okresie, który jeszcze trwa (dziś, w tym tygodniu, w tym roku)', 'doświadczenia życiowe bez podania czasu („¿Has estado en Perú?”)', 'coś, co właśnie się wydarzyło'],
      markers: 'hoy, esta mañana, esta semana, este año, ya, todavía no, alguna vez, nunca',
    },
    es: {
      name: 'Pretérito perfecto compuesto',
      form: 'haber (he, has, ha, hemos, habéis, han) + participio (-ado / -ido)',
      use: ['pasado en un periodo que no ha terminado (hoy, esta semana, este año)', 'experiencias sin fecha («¿Has estado en Perú?»)', 'acciones recién terminadas'],
      markers: 'hoy, esta mañana, esta semana, este año, ya, todavía no, alguna vez, nunca',
    },
    ex: [['Hoy he trabajado mucho.', 'Dziś dużo pracowałam.'], ['¿Has probado alguna vez el gazpacho?', 'Próbowałeś kiedyś gazpacho?']],
  },
  {
    id: 'indefinido',
    level: 'A2',
    pl: {
      name: 'Pretérito indefinido (przeszły prosty)',
      form: '-ar: -é, -aste, -ó, -amos, -asteis, -aron · -er/-ir: -í, -iste, -ió, -imos, -isteis, -ieron',
      use: ['zakończone czynności w zamkniętym czasie przeszłym (wczoraj, w 2010)', 'kolejne wydarzenia w opowiadaniu („llegué, cené y me acosté”)', 'czynność, która „przerywa” tło w imperfecto'],
      markers: 'ayer, anoche, el lunes pasado, la semana pasada, en 2010, hace dos años, de repente',
    },
    es: {
      name: 'Pretérito indefinido',
      form: '-ar: -é, -aste, -ó, -amos, -asteis, -aron · -er/-ir: -í, -iste, -ió, -imos, -isteis, -ieron',
      use: ['acciones terminadas en un tiempo pasado cerrado (ayer, en 2010)', 'acciones sucesivas en un relato («llegué, cené y me acosté»)', 'acción que interrumpe una situación en imperfecto'],
      markers: 'ayer, anoche, el lunes pasado, la semana pasada, en 2010, hace dos años, de repente',
    },
    ex: [['Ayer fuimos al cine.', 'Wczoraj poszliśmy do kina.'], ['En 2019 viví en Valencia.', 'W 2019 roku mieszkałam w Walencji.']],
  },
  {
    id: 'imperfecto',
    level: 'A2',
    pl: {
      name: 'Pretérito imperfecto (przeszły niedokonany)',
      form: '-ar: -aba, -abas, -aba, -ábamos, -abais, -aban · -er/-ir: -ía, -ías, -ía, -íamos, -íais, -ían',
      use: ['opisy w przeszłości (jak było, jak ktoś wyglądał)', 'przeszłe nawyki („de niña iba al pueblo”)', 'tło wydarzeń: co się działo, gdy coś się stało'],
      markers: 'antes, de niño/a, siempre, todos los días, a menudo, mientras, cuando era pequeño',
    },
    es: {
      name: 'Pretérito imperfecto',
      form: '-ar: -aba, -abas, -aba, -ábamos, -abais, -aban · -er/-ir: -ía, -ías, -ía, -íamos, -íais, -ían',
      use: ['descripciones en el pasado', 'hábitos pasados («de niña iba al pueblo»)', 'el fondo de una acción: lo que pasaba cuando ocurrió algo'],
      markers: 'antes, de niño/a, siempre, todos los días, a menudo, mientras, cuando era pequeño',
    },
    ex: [['De pequeña vivía en Gdańsk.', 'Kiedy byłam mała, mieszkałam w Gdańsku.'], ['Llovía cuando salimos de casa.', 'Padało, kiedy wyszliśmy z domu.']],
  },
]

export const CONTRAST = {
  pl: {
    title: 'Indefinido czy imperfecto?',
    points: [
      'Indefinido to „zdjęcie”: zamknięte wydarzenie. Imperfecto to „film w tle”: opis, sytuacja, nawyk.',
      'W jednym zdaniu często są oba czasy: tło w imperfecto, przerywające wydarzenie w indefinido.',
      'Perfecto zamiast indefinido stosujemy, gdy okres czasu jeszcze trwa („hoy”, „este año”). W Ameryce Łacińskiej i części Hiszpanii częściej używa się indefinido.',
    ],
    ex: [['Leía un libro cuando sonó el teléfono.', 'Czytałam książkę, kiedy zadzwonił telefon.'], ['Era un día bonito y fuimos a la playa.', 'Był ładny dzień i pojechaliśmy na plażę.']],
  },
  es: {
    title: '¿Indefinido o imperfecto?',
    points: [
      'El indefinido es una «foto»: un hecho cerrado. El imperfecto es la «película de fondo»: descripción, situación, hábito.',
      'A menudo aparecen juntos: el fondo en imperfecto y la acción que interrumpe en indefinido.',
      'Usamos el perfecto en vez del indefinido cuando el periodo no ha terminado («hoy», «este año»). En Latinoamérica y partes de España se prefiere el indefinido.',
    ],
    ex: [['Leía un libro cuando sonó el teléfono.', 'Czytałam książkę, kiedy zadzwonił telefon.'], ['Era un día bonito y fuimos a la playa.', 'Był ładny dzień i pojechaliśmy na plażę.']],
  },
}
