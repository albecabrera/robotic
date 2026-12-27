export type FamilyLanguage = "de" | "en" | "tr" | "ar" | "es"

interface Section {
  title: string
  text?: string
  points?: string[]
  link?: { label: string; href: string }
}

export interface FamilyPage {
  code: FamilyLanguage
  /** Name of the language in that language. */
  name: string
  dir: "ltr" | "rtl"
  /**
   * Set to true once a fluent speaker has checked the text. Until then the
   * page says that the German version counts.
   */
  reviewed: boolean
  title: string
  lead: string
  /** Label of the language list. */
  choose: string
  notice: string
  germanPages: string
  sections: Section[]
}

const MAIL = "mailto:cabrera@esg-bonn.de"

/** Same facts in every language; they come from faq.ts and the curriculum. */
export const familyPages: FamilyPage[] = [
  {
    code: "de",
    name: "Einfaches Deutsch",
    dir: "ltr",
    reviewed: true,
    title: "Informatik: das Wichtigste für Familien",
    lead: "In einfachen Sätzen. Diese Seite gibt es in fünf Sprachen.",
    choose: "Sprache",
    notice: "",
    germanPages: "",
    sections: [
      {
        title: "Was lernt mein Kind?",
        points: [
          "Klasse 5 und 6: Daten schützen, erste Programme, Verschlüsselung, künstliche Intelligenz.",
          "Klasse 7 und 8: Wie Computer arbeiten, Daten, Verschlüsselung, Algorithmen und Automaten. Informatik ist hier ein Wahlfach.",
          "Klasse 9 und 10: Eigene Webseiten, Programmieren mit Python, Datenbanken, künstliche Intelligenz.",
        ],
        link: { label: "Lehrpläne ansehen", href: "/lehrplaene/" },
      },
      {
        title: "Wie kann ich zu Hause helfen?",
        points: [
          "Fragen Sie: Was hast du heute gebaut? Zeig es mir!",
          "Sie müssen nicht programmieren können. Zuhören hilft schon.",
          "10 bis 15 Minuten üben sind besser als einmal sehr lange.",
          "Fehler sind normal. Alle machen beim Programmieren Fehler.",
        ],
        link: { label: "Mit den Lernpfaden üben", href: "/lernpfade/" },
      },
      {
        title: "Was braucht mein Kind?",
        text: "Für die Übungen auf dieser Webseite muss man nichts kaufen und nichts installieren. Sie laufen im Browser, auch auf dem Tablet.",
        link: { label: "Übungen öffnen", href: "/ueben/" },
      },
      {
        title: "Wie gibt es Noten?",
        text: "In Klasse 9 und 10 zählt vor allem, was Ihr Kind macht: zum Beispiel eine Webseite, ein Programm, ein Poster oder ein Vortrag.",
      },
      {
        title: "Welche Daten speichert diese Seite?",
        text: "Der Fortschritt und die Programme Ihres Kindes bleiben auf dem eigenen Gerät. Es gibt keine Anmeldung. Videos öffnen sich auf YouTube.",
      },
      {
        title: "Haben Sie Fragen?",
        text: "Schreiben Sie Herrn Cabrera eine E-Mail an cabrera@esg-bonn.de.",
        link: { label: "E-Mail schreiben", href: MAIL },
      },
    ],
  },
  {
    code: "en",
    name: "English",
    dir: "ltr",
    reviewed: false,
    title: "Computer science: what families need to know",
    lead: "The most important information, in simple words.",
    choose: "Language",
    notice: "This translation has not been checked by a fluent speaker yet. If something is unclear, the German version counts.",
    germanPages: "The linked pages are in German.",
    sections: [
      {
        title: "What does my child learn?",
        points: [
          "Years 5 and 6: protecting data, first programs, encryption, artificial intelligence.",
          "Years 7 and 8: how computers work, data, encryption, algorithms and automata. Computer science is an elective here.",
          "Years 9 and 10: building websites, programming in Python, databases, artificial intelligence.",
        ],
        link: { label: "See the curriculum", href: "/lehrplaene/" },
      },
      {
        title: "How can I help at home?",
        points: [
          "Ask: What did you build today? Show me!",
          "You do not need to know how to program. Listening already helps.",
          "Practising for 10 to 15 minutes at a time is better than one very long session.",
          "Mistakes are normal. Everyone makes mistakes when programming.",
        ],
        link: { label: "Practise with the learning paths", href: "/lernpfade/" },
      },
      {
        title: "What does my child need?",
        text: "For the exercises on this website, you do not need to buy or install anything. They run in the browser, also on a tablet.",
        link: { label: "Open the exercises", href: "/ueben/" },
      },
      {
        title: "How is the work graded?",
        text: "In years 9 and 10, what counts most is what your child makes: for example a website, a program, a poster or a presentation.",
      },
      {
        title: "What data does this website store?",
        text: "Your child's progress and programs stay on their own device. There is no login. Videos open on YouTube.",
      },
      {
        title: "Do you have questions?",
        text: "Write an email to Mr Cabrera: cabrera@esg-bonn.de.",
        link: { label: "Write an email", href: MAIL },
      },
    ],
  },
  {
    code: "tr",
    name: "Türkçe",
    dir: "ltr",
    reviewed: false,
    title: "Bilişim dersi: aileler için en önemli bilgiler",
    lead: "En önemli bilgiler, basit cümlelerle.",
    choose: "Dil",
    notice: "Bu çeviri henüz Türkçeyi iyi bilen biri tarafından kontrol edilmedi. Belirsiz bir şey varsa Almanca metin geçerlidir.",
    germanPages: "Bağlantı verilen sayfalar Almancadır.",
    sections: [
      {
        title: "Çocuğum ne öğreniyor?",
        points: [
          "5. ve 6. sınıf: verileri korumak, ilk programlar, şifreleme, yapay zekâ.",
          "7. ve 8. sınıf: bilgisayarlar nasıl çalışır, veriler, şifreleme, algoritmalar ve otomatlar. Bilişim burada seçmeli derstir.",
          "9. ve 10. sınıf: kendi web sitesini yapmak, Python ile programlama, veritabanları, yapay zekâ.",
        ],
        link: { label: "Ders planlarını görün", href: "/lehrplaene/" },
      },
      {
        title: "Evde nasıl yardımcı olabilirim?",
        points: [
          "Sorun: Bugün ne yaptın? Bana göster!",
          "Programlama bilmeniz gerekmez. Dinlemek bile yardımcı olur.",
          "Her seferinde 10–15 dakika çalışmak, bir kerede çok uzun çalışmaktan daha iyidir.",
          "Hata yapmak normaldir. Programlarken herkes hata yapar.",
        ],
        link: { label: "Adım adım alıştırma yapın", href: "/lernpfade/" },
      },
      {
        title: "Çocuğumun neye ihtiyacı var?",
        text: "Bu sitedeki alıştırmalar için hiçbir şey satın almanız veya yüklemeniz gerekmez. Alıştırmalar tarayıcıda çalışır, tablette de.",
        link: { label: "Alıştırmaları açın", href: "/ueben/" },
      },
      {
        title: "Notlar nasıl veriliyor?",
        text: "9. ve 10. sınıfta en çok çocuğunuzun ortaya koyduğu çalışmalar önemlidir: örneğin bir web sitesi, bir program, bir poster veya bir sunum.",
      },
      {
        title: "Bu site hangi verileri kaydediyor?",
        text: "Çocuğunuzun ilerlemesi ve programları kendi cihazında kalır. Üyelik veya giriş yoktur. Videolar YouTube'da açılır.",
      },
      {
        title: "Sorularınız mı var?",
        text: "Öğretmen Cabrera'ya e-posta yazın: cabrera@esg-bonn.de.",
        link: { label: "E-posta yazın", href: MAIL },
      },
    ],
  },
  {
    code: "ar",
    name: "العربية",
    dir: "rtl",
    reviewed: false,
    title: "مادة المعلوماتية: أهم المعلومات للعائلات",
    lead: "أهم المعلومات بجمل بسيطة.",
    choose: "اللغة",
    notice: "لم يراجع هذه الترجمة بعد شخص يتقن اللغة العربية. إذا كان هناك شيء غير واضح، فالنص الألماني هو المعتمد.",
    germanPages: "الصفحات المرتبطة باللغة الألمانية.",
    sections: [
      {
        title: "ماذا يتعلم طفلي؟",
        points: [
          "الصفان 5 و6: حماية البيانات، البرامج الأولى، التشفير، الذكاء الاصطناعي.",
          "الصفان 7 و8: كيف تعمل الحواسيب، البيانات، التشفير، الخوارزميات والآلات ذاتية التشغيل. المعلوماتية هنا مادة اختيارية.",
          "الصفان 9 و10: إنشاء مواقع إلكترونية، البرمجة بلغة بايثون، قواعد البيانات، الذكاء الاصطناعي.",
        ],
        link: { label: "عرض الخطط الدراسية", href: "/lehrplaene/" },
      },
      {
        title: "كيف يمكنني المساعدة في البيت؟",
        points: [
          "اسألوا: ماذا صنعت اليوم؟ أرني!",
          "لا تحتاجون إلى معرفة البرمجة. مجرد الاستماع يساعد.",
          "التدرّب من 10 إلى 15 دقيقة في كل مرة أفضل من جلسة واحدة طويلة جدًا.",
          "الأخطاء أمر طبيعي. الجميع يخطئون عند البرمجة.",
        ],
        link: { label: "التدرّب خطوة بخطوة", href: "/lernpfade/" },
      },
      {
        title: "ماذا يحتاج طفلي؟",
        text: "لا حاجة إلى شراء أو تثبيت أي شيء من أجل التمارين في هذا الموقع. فهي تعمل في المتصفح، وأيضًا على الجهاز اللوحي.",
        link: { label: "فتح التمارين", href: "/ueben/" },
      },
      {
        title: "كيف تُعطى الدرجات؟",
        text: "في الصفين 9 و10 أهم شيء هو ما ينجزه طفلكم: مثلًا موقع إلكتروني أو برنامج أو ملصق أو عرض تقديمي.",
      },
      {
        title: "ما البيانات التي يحفظها هذا الموقع؟",
        text: "يبقى تقدّم طفلكم وبرامجه على جهازه الخاص. لا يوجد تسجيل دخول. تُفتح مقاطع الفيديو على يوتيوب.",
      },
      {
        title: "هل لديكم أسئلة؟",
        text: "اكتبوا رسالة إلكترونية إلى السيد كابريرا: cabrera@esg-bonn.de",
        link: { label: "كتابة رسالة إلكترونية", href: MAIL },
      },
    ],
  },
  {
    code: "es",
    name: "Español",
    dir: "ltr",
    reviewed: false,
    title: "Informática: lo más importante para las familias",
    lead: "La información esencial, con frases sencillas.",
    choose: "Idioma",
    notice: "Una persona que domine el idioma todavía no ha revisado esta traducción. Si algo no queda claro, vale la versión en alemán.",
    germanPages: "Las páginas enlazadas están en alemán.",
    sections: [
      {
        title: "¿Qué aprende mi hijo o hija?",
        points: [
          "Cursos 5 y 6: proteger los datos, primeros programas, cifrado, inteligencia artificial.",
          "Cursos 7 y 8: cómo funcionan los ordenadores, datos, cifrado, algoritmos y autómatas. Aquí la informática es una asignatura optativa.",
          "Cursos 9 y 10: crear páginas web, programar en Python, bases de datos, inteligencia artificial.",
        ],
        link: { label: "Ver los planes de estudio", href: "/lehrplaene/" },
      },
      {
        title: "¿Cómo puedo ayudar en casa?",
        points: [
          "Pregunte: ¿Qué has creado hoy? ¡Enséñamelo!",
          "No hace falta saber programar. Escuchar ya ayuda.",
          "Practicar de 10 a 15 minutos cada vez es mejor que una sola sesión muy larga.",
          "Los errores son normales. Todo el mundo se equivoca al programar.",
        ],
        link: { label: "Practicar paso a paso", href: "/lernpfade/" },
      },
      {
        title: "¿Qué necesita mi hijo o hija?",
        text: "Para los ejercicios de esta página no hay que comprar ni instalar nada. Funcionan en el navegador, también en una tableta.",
        link: { label: "Abrir los ejercicios", href: "/ueben/" },
      },
      {
        title: "¿Cómo se ponen las notas?",
        text: "En los cursos 9 y 10 cuenta sobre todo lo que su hijo o hija crea: por ejemplo, una página web, un programa, un póster o una presentación.",
      },
      {
        title: "¿Qué datos guarda esta página?",
        text: "El progreso y los programas de su hijo o hija se quedan en su propio dispositivo. No hay que registrarse. Los vídeos se abren en YouTube.",
      },
      {
        title: "¿Tiene preguntas?",
        text: "Escriba un correo al señor Cabrera: cabrera@esg-bonn.de.",
        link: { label: "Escribir un correo", href: MAIL },
      },
    ],
  },
]

export const familyPath = (code: FamilyLanguage) => (code === "de" ? "/familien/" : `/familien/${code}/`)
