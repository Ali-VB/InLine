import { Book } from '../types';

export const PHILOSOPHY_BOOKS: Book[] = [
  {
    id: 'kant-critique-pure-reason',
    titleEn: 'Critique of Pure Reason',
    titleFa: 'سنجش خرد ناب (نقد عقل محض)',
    authorEn: 'Immanuel Kant',
    authorFa: 'ایمانوئل کانت',
    era: 'Enlightenment / German Idealism (1781/1787)',
    originalLanguage: 'German',
    descriptionEn: 'The monumental investigation into the limits, scope, and synthetic a priori foundations of human metaphysical and scientific knowledge.',
    descriptionFa: 'اثر سترگ کانت در تبیین مرزهای معرفت بشری، رد مابعدالطبیعه دگماتیک سنتی و اثبات احکام تالیفی پیشینی در ریاضیات و فیزیک.',
    chapters: [
      {
        id: 'cpr-transcendental-aesthetic',
        chapterNumber: 1,
        titleEn: 'Transcendental Aesthetic: Section I & II — On Space',
        titleFa: 'حسیت استعلایی: بخش اول و دوم — در باب مکان',
        summaryEn: 'Kant demonstrates that space is not an empirical concept derived from outer experience, nor an objective container, but the subjective a priori form of outer sensibility.',
        summaryFa: 'کانت اثبات می‌کند که مکان نه مفهومی تجربی برآمده از دنیای بیرون، بلکه صورت شهود حسی پیشینی ذهن انسان برای ساماندهی به نمودهای بیرونی است.',
        pages: [
          {
            pageNumber: 1,
            paragraphs: [
              {
                id: 'kant-p1',
                paragraphNumber: 1,
                englishText: 'In whatever manner and by whatever means a mode of knowledge may relate to objects, intuition is that through which it is in immediate relation to them, and from which all thought gains its directedness. But an intuition takes place only in so far as the object is given to us; and this again is only possible, to man at least, in so far as the mind is affected in a certain way.',
                scholarlyFa: 'به هر شیوه و با هر وسیله‌ای که معرفتی با متعلقات خویش پیوند یابد، «شهود» آن محملی است که معرفت از طریق آن با متعلقات در ارتباط مستقیم و بی‌واسطه قرار می‌گیرد، و سرچشمه‌ای است که همه اندیشه‌ها جهت‌مندی خود را از آن کسب می‌کنند. اما شهود تنها تا آنجا رخ می‌دهد که متعلق به ما داده شود؛ و این نیز، دست‌کم برای انسان، تنها تا آن اندازه ممکن است که ذهن به گونه‌ای معین متأثر گردد.',
                literalFa: 'به هر شیوه‌ای و با هر وسیله‌ای [که] یک حالت شناخت ممکن است با ابژه‌ها مرتبط شود، شهود آن [چیزی] است که از طریق آن در رابطه بی‌واسطه با آنها است، و از آن [است که] تمام اندیشه جهت‌مندی‌اش را به دست می‌آورد. اما یک شهود اتفاق می‌افتد فقط تا آنجا که ابژه به ما داده شده باشد؛ و این مجدداً ممکن است، دست‌کم برای انسان، فقط تا آنجا که ذهن به شیوه‌ای معین متأثر شده باشد.',
                keyTerms: ['intuition', 'understanding', 'sensibility'],
                coreIdeaEn: 'Human thinking depends entirely on receptive sensible intuition, which requires the mind to be affected by given objects.',
                coreIdeaFa: 'تفکر انسان اساساً متکی به شهود حسی پذیرنده است که نیازمند تأثر ذهن از ابژه‌های داده‌شده است.',
                argumentReconstruction: {
                  argumentTitle: 'The Necessity of Receptive Intuition for Human Cognition',
                  premises: [
                    {
                      label: 'P1',
                      textEn: 'All human cognition requires an immediate relation to objects if thought is to have semantic content.',
                      textFa: 'تمام شناخت‌های انسانی برای آنکه دارای محتوای معنادار باشند مستلزم ارتباطی بی‌واسطه با متعلقات (ابژه‌ها) هستند.',
                    },
                    {
                      label: 'P2',
                      textEn: 'Intuition is the singular cognitive faculty that provides this immediate presentation.',
                      textFa: 'شهود تنها قوه شناختی است که این عرضه بی‌واسطه متعلق را فراهم می‌آورد.',
                    },
                    {
                      label: 'P3',
                      textEn: 'For humans, intuition is exclusively receptive, meaning objects can only be given when the mind is affected.',
                      textFa: 'برای انسان، شهود منحصراً پذیرنده (انفعالی) است، بدین معنا که ابژه‌ها تنها زمانی داده می‌شوند که ذهن متأثر گردد.',
                    },
                  ],
                  hiddenAssumptions: [
                    {
                      textEn: 'Humans do not possess an "intellectual intuition" (intellektuelle Anschauung) capable of creating its objects through thought alone.',
                      textFa: 'انسان فاقد «شهود عقلانی» است؛ یعنی نمی‌تواند صرفاً با اندیشیدن، متعلقات را در عالم واقع خلق یا بلافاصله ادراک کند.',
                    },
                  ],
                  conclusion: {
                    textEn: 'Therefore, all human thinking without sensible intuition is empty of real cognitive reference.',
                    textFa: 'بنابراین، تمام تفکرات انسان بدون شهود حسی پذیرنده، تهی از هرگونه ارجاع معرفتی واقعی خواهند بود.',
                  },
                  argumentType: 'Transcendental Foundational Argument',
                  validityNotes: 'Valid deductive structure grounded on Kant’s dual faculty theory of mind (Sensibility vs. Understanding).',
                  historicalDebate: {
                    counterPhilosopher: 'Gottfried Wilhelm Leibniz',
                    counterTradition: 'Rationalist Monadology',
                    counterThesisEn: 'Leibniz maintained that sensory perception is merely a confused form of intellectual cognition, denying that sensibility is an autonomous, irreducible cognitive faculty.',
                    counterThesisFa: 'لایبنیتس معتقد بود که ادراک حسی صرفاً شکل مخدوش و ناواضحی از شناخت عقلانی است و رد می‌کرد که حس یک قوه مستقل و تحویل‌ناپذیر در برابر عقل باشد.',
                  },
                },
                sentences: [
                  {
                    id: 'kant-p1-s1',
                    english: 'In whatever manner and by whatever means a mode of knowledge may relate to objects, intuition is that through which it is in immediate relation to them, and from which all thought gains its directedness.',
                    scholarlyFa: 'به هر شیوه و با هر وسیله‌ای که معرفتی با متعلقات خویش پیوند یابد، «شهود» آن محملی است که معرفت از طریق آن با متعلقات در ارتباط مستقیم و بی‌واسطه قرار می‌گیرد، و سرچشمه‌ای است که همه اندیشه‌ها جهت‌مندی خود را از آن کسب می‌کنند.',
                    literalFa: 'به هر شیوه‌ای و با هر وسیله‌ای که یک حالت شناخت ممکن است با ابژه‌ها مرتبط شود، شهود آن است که از طریق آن در رابطه بی‌واسطه با آنها است، و از آن تمام تفکر جهت‌مندی‌اش را به دست می‌آورد.',
                    grammarBreakdown: {
                      mainClause: 'intuition is that through which it is in immediate relation to them',
                      subordinateClauses: [
                        'In whatever manner and by whatever means a mode of knowledge may relate to objects (Adverbial concessive clause)',
                        'from which all thought gains its directedness (Relative clause defining intuition)',
                      ],
                      syntacticSubject: 'intuition',
                      syntacticVerb: 'is',
                      corePropositionEn: 'Intuition provides the immediate grounding for all thought.',
                      corePropositionFa: 'شهود پایه و ارتباط بی‌واسطه هرگونه اندیشه‌ای با اشیاء است.',
                    },
                  },
                  {
                    id: 'kant-p1-s2',
                    english: 'But an intuition takes place only in so far as the object is given to us; and this again is only possible, to man at least, in so far as the mind is affected in a certain way.',
                    scholarlyFa: 'اما شهود تنها تا آنجا رخ می‌دهد که متعلق به ما داده شود؛ و این نیز، دست‌کم برای انسان، تنها تا آن اندازه ممکن است که ذهن به گونه‌ای معین متأثر گردد.',
                    literalFa: 'اما یک شهود اتفاق می‌افتد فقط تا آنجا که ابژه به ما داده شده باشد؛ و این دوباره ممکن است، دست‌کم برای انسان، فقط تا آنجا که ذهن به شیوه‌ای معین متأثر شود.',
                    grammarBreakdown: {
                      mainClause: 'an intuition takes place... and this again is only possible',
                      subordinateClauses: [
                        'only in so far as the object is given to us (Conditional restriction)',
                        'in so far as the mind is affected in a certain way (Psychological-epistemic condition)',
                      ],
                      syntacticSubject: 'an intuition / this',
                      syntacticVerb: 'takes place / is possible',
                      corePropositionEn: 'Human intuition is receptive and requires sensory affection.',
                      corePropositionFa: 'شهود انسانی انفعالی است و به تحریک حسی ذهن وابسته است.',
                    },
                  },
                ],
              },
              {
                id: 'kant-p2',
                paragraphNumber: 2,
                englishText: 'The capacity for receiving representations through the mode in which we are affected by objects, is entitled sensibility. Objects are given to us by means of sensibility, and it alone yields us intuitions; they are thought through the understanding, and from the understanding arise concepts. But all thought must, directly or indirectly, by way of certain characters, relate ultimately to intuitions, and therefore, with us, to sensibility, because in no other way can an object be given to us.',
                scholarlyFa: 'قابلیت ذهن برای دریافت نمودها از طریق کیفیتی که ما از متعلقات متأثر می‌شویم، «حسیّت» نام دارد. اشیاء به وساطت حسیت به ما عرضه می‌گردند و تنها حسیت است که شهودها را به دست می‌دهد؛ اشیاء به مدد «فاهمه» اندیشیده می‌شوند و از فاهمه است که مفاهیم سر برمی‌آورند. اما تمام اندیشه‌ها، چه بی‌واسطه و چه باواسطه، از طریق علائمی معین، در نهایت باید با شهودها پیوند یابند، و از این‌رو، در ساختار وجودی ما، با حسیت؛ چرا که به هیچ شیوه دیگری نمی‌توان متعلقی را به ما عرضه داشت.',
                literalFa: 'گنجایش دریافت بازنمودها از طریق شیوه‌ای که در آن ما توسط ابژه‌ها متأثر می‌شویم، حسیت نامیده می‌شود. ابژه‌ها به وسیله حسیت به ما داده می‌شوند، و آن به تنهایی شهودها را برای ما حاصل می‌کند؛ آنها از طریق فاهمه اندیشیده می‌شوند، و از فاهمه مفاهیم برمی‌خیزند. اما تمام فکر باید، مستقیم یا غیرمستقیم، از طریق نشانه‌هایی معین، در نهایت به شهودها مربوط شود، و بنابراین، در نزد ما، به حسیت، زیرا به هیچ روش دیگری نمی‌تواند یک ابژه به ما داده شود.',
                keyTerms: ['sensibility', 'understanding', 'a priori'],
                coreIdeaEn: 'Sensibility gives objects through intuition; understanding thinks objects through concepts. All cognition requires both.',
                coreIdeaFa: 'حسیت متعلقات را در قالب شهود عرضه می‌دارد، و فاهمه به مدد مفاهیم به آنها می‌اندیشد؛ شناخت واقعی به هر دو نیاز دارد.',
                sentences: [
                  {
                    id: 'kant-p2-s1',
                    english: 'The capacity for receiving representations through the mode in which we are affected by objects, is entitled sensibility.',
                    scholarlyFa: 'قابلیت ذهن برای دریافت نمودها از طریق کیفیتی که ما از متعلقات متأثر می‌شویم، «حسیّت» نام دارد.',
                    literalFa: 'گنجایش دریافت بازنمودها از طریق شیوه‌ای که در آن ما توسط ابژه‌ها متأثر می‌شویم، حسیت نامیده می‌شود.',
                  },
                  {
                    id: 'kant-p2-s2',
                    english: 'Objects are given to us by means of sensibility, and it alone yields us intuitions; they are thought through the understanding, and from the understanding arise concepts.',
                    scholarlyFa: 'اشیاء به وساطت حسیت به ما عرضه می‌گردند و تنها حسیت است که شهودها را به دست می‌دهد؛ اشیاء به مدد «فاهمه» اندیشیده می‌شوند و از فاهمه است که مفاهیم سر برمی‌آورند.',
                    literalFa: 'ابژه‌ها به وسیله حسیت به ما داده می‌شوند، و آن به تنهایی شهودها را به بار می‌آورد؛ آنها از طریق فاهمه اندیشیده می‌شوند، و از فاهمه مفاهیم برمی‌خیزند.',
                  },
                ],
              },
            ],
          },
          {
            pageNumber: 2,
            paragraphs: [
              {
                id: 'kant-p3',
                paragraphNumber: 3,
                englishText: 'Space is not an empirical concept which has been derived from outer experiences. For in order that certain sensations be referred to something outside me, and similarly in order that I may represent them as outside and alongside one another, and accordingly as in different places, the representation of space must already be their foundation. Consequently, the representation of space cannot be borrowed through experience from relations of outer appearance.',
                scholarlyFa: 'مکان مفهومی تجربی نیست که از تجارب بیرونی انتزاع شده باشد. چه، برای آنکه پاره‌ای از احساس‌ها به چیزی بیرون از من ارجاع داده شوند، و به همین سان برای آنکه بتوانم آنها را بیرون و در کنار یکدیگر، و در نتیجه در جایگاه‌های متفاوتی بازنمایی کنم، بازنمود مکان باید از پیش بنیان و زمینه آنها باشد. در نتیجه، بازنمود مکان را نمی‌توان از طریق تجربه و از روابط پدیدارهای بیرونی به وام گرفت.',
                literalFa: 'مکان یک مفهوم تجربی نیست که از تجربه‌های بیرونی اخذ شده باشد. چرا که برای آنکه احساس‌های معینی به چیزی بیرون از من ارجاع داده شوند، و به طور مشابه برای آنکه بتوانم آنها را به عنوان خارج از و در کنار یکدیگر بازنمایی کنم، و بر این اساس در مکان‌های متفاوت، بازنمود مکان باید قبلاً بنیان آنها باشد. در نتیجه، بازنمود مکان نمی‌تواند از طریق تجربه از روابط نمود بیرونی به عاریت گرفته شود.',
                keyTerms: ['a priori', 'transcendental', 'phenomenon'],
                coreIdeaEn: 'Space cannot be derived from spatial experience, because experiencing things as spatial already presupposes the a priori representation of space.',
                coreIdeaFa: 'مکان نمی‌تواند از تجربه به دست آید؛ زیرا تجربه هر شیء بیرونی از پیش نیازمند وجود پیشینی صورت مکان در ذهن است.',
                argumentReconstruction: {
                  argumentTitle: 'First Transcendental Exposition: Space is an A Priori Representation',
                  premises: [
                    {
                      label: 'P1',
                      textEn: 'To experience objects as distinct, outside oneself, and adjacent to one another requires spatial relations.',
                      textFa: 'برای تجربه اشیاء به صورت متمایز، بیرون از خود، و در مجاورت یکدیگر، روابط مکانی ضرورت دارد.',
                    },
                    {
                      label: 'P2',
                      textEn: 'If spatial relations are required to have outer experiences in the first place, then space cannot be derived from those experiences.',
                      textFa: 'اگر روابط مکانی شرط مقدماتی وقوع هرگونه تجربه بیرونی باشند، پس مکان نمی‌تواند از دل همان تجارب استخراج شود.',
                    },
                  ],
                  hiddenAssumptions: [
                    {
                      textEn: 'A cognitive condition that makes an experience possible cannot be the inductive product of that very experience.',
                      textFa: 'شرط بنیادینی که امکانیت یک تجربه را می‌سازد، نمی‌تواند معلول یا برآیند استقرایی همان تجربه باشد.',
                    },
                  ],
                  conclusion: {
                    textEn: 'Space is an a priori representation, not an empirical concept.',
                    textFa: 'مکان یک صورت بازنمودی پیشینی است، نه یک مفهوم پسینی تجربی.',
                  },
                  argumentType: 'Transcendental Presupposition Argument',
                  validityNotes: 'Logically valid circularity-refutation argument directed against British empiricism.',
                  historicalDebate: {
                    counterPhilosopher: 'John Locke',
                    counterTradition: 'British Empiricism (Tabula Rasa)',
                    counterThesisEn: 'Locke argued that space is an empirical idea abstracted by sight and touch through perceiving distances between solid bodies.',
                    counterThesisFa: 'جان لاک معتقد بود که ایده مکان مفهومی تجربی است که ذهن لوح سپید به وسیله بینایی و بساوایی از طریق فاصله میان اجسام مادی انتزاع می‌کند.',
                  },
                },
                sentences: [
                  {
                    id: 'kant-p3-s1',
                    english: 'Space is not an empirical concept which has been derived from outer experiences.',
                    scholarlyFa: 'مکان مفهومی تجربی نیست که از تجارب بیرونی انتزاع شده باشد.',
                    literalFa: 'مکان یک مفهوم تجربی نیست که از تجربه‌های بیرونی اخذ شده باشد.',
                  },
                  {
                    id: 'kant-p3-s2',
                    english: 'For in order that certain sensations be referred to something outside me, the representation of space must already be their foundation.',
                    scholarlyFa: 'چه، برای آنکه پاره‌ای از احساس‌ها به چیزی بیرون از من ارجاع داده شوند، بازنمود مکان باید از پیش بنیان و زمینه آنها باشد.',
                    literalFa: 'چرا که برای آنکه احساس‌های معینی به چیزی بیرون از من ارجاع داده شوند، بازنمود مکان باید قبلاً بنیان آنها باشد.',
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'descartes-meditations',
    titleEn: 'Meditations on First Philosophy',
    titleFa: 'تأملات در فلسفه اولی',
    authorEn: 'René Descartes',
    authorFa: 'رنه دکارت',
    era: 'Early Modern Rationalism (1641)',
    originalLanguage: 'Latin',
    descriptionEn: 'The foundational text of modern epistemology and metaphysics, constructing an indubitable foundation of knowledge through methodological skepticism and the Cogito.',
    descriptionFa: 'اثر بنیادین معرفت‌شناسی مدرن که با بهره‌گیری از شک دستوری، توهم حواس، و فرضیه شیطان فریبکار، شالوده انکارناپذیر تفکر و وجود (کوژیتو) را پی می‌ریزد.',
    chapters: [
      {
        id: 'descartes-meditation-1-2',
        chapterNumber: 1,
        titleEn: 'Meditation I & II: The Method of Doubt and the Cogito',
        titleFa: 'تأمل اول و دوم: روش شک دستوری و کشف کوژیتو',
        summaryEn: 'Descartes demolishes all former sensory beliefs through radical doubt, arriving at the first unshakeable certainty: I think, therefore I exist.',
        summaryFa: 'دکارت تمام عقاید پیشین مبتنی بر حواس را به بوته شک افراطی می‌سپارد و به نخستین حقیقت خلل‌ناپذیر می‌رسد: من می‌اندیشم، پس هستم.',
        pages: [
          {
            pageNumber: 1,
            paragraphs: [
              {
                id: 'descartes-p1',
                paragraphNumber: 1,
                englishText: 'Several years have now elapsed since I first became aware that I had accepted, even from my youth, many false opinions for true, and that consequently what I afterwards based on such principles was highly doubtful; and from that time I was convinced of the necessity of undertaking once in my life to rid myself of all the opinions I had adopted, and of commencing anew the work of building from the foundation.',
                scholarlyFa: 'اکنون سالیانی چند سپری شده است از آن زمان که نخستین بار دریافتم که از ایام جوانی خویش، چه بسیار آراء باطل را به جای حقایق مسلم پذیرفته بودم، و در نتیجه، آنچه پس از آن بر چنان پایه‌هایی بنا نهاده بودم تا چه پایه سست و مشکوک بود؛ و از آن هنگام بر این باور استوار شدم که ضروری است یک بار در سراسر عمر، خویشتن را از جمیع باورهایی که تا آن روز فراگرفته بودم رها سازم، و کار پی‌ریزی بنای دانش را از بن و بنیاد از نو آغاز کنم.',
                literalFa: 'چندین سال اکنون سپری شده‌اند از وقتی که من برای اولین بار آگاه شدم که من پذیرفته بودم، حتی از جوانیم، بسیاری عقاید غلط را به عنوان درست، و این که در نتیجه آنچه بعداً بر چنان اصولی بنا نهادم بسیار شک‌پذیر بود؛ و از آن زمان من قانع شدم به ضرورت اقدام یک بار در زندگیم به خلاص کردن خودم از همه عقایدی که پذیرفته بودم، و آغازیدن مجدد کار ساختن از بنیاد.',
                keyTerms: ['a priori'],
                coreIdeaEn: 'To establish enduring scientific certainty, one must systematically raze all inherited opinions and rebuild from an indubitable foundation.',
                coreIdeaFa: 'برای دستیابی به یقینی پایدار، باید تمام باورهای مشکوک پیشین را کنار نهاد و بنای شناخت را از بنیانی بی‌خلل از نو آغاز کرد.',
                sentences: [
                  {
                    id: 'descartes-p1-s1',
                    english: 'Several years have now elapsed since I first became aware that I had accepted many false opinions for true.',
                    scholarlyFa: 'اکنون سالیانی چند سپری شده است از آن زمان که دریافتم چه بسیار آراء باطل را به جای حقایق مسلم پذیرفته بودم.',
                    literalFa: 'چندین سال اکنون سپری شده‌اند از وقتی که من آگاه شدم که بسیاری عقاید غلط را به جای درست پذیرفته بودم.',
                  },
                ],
              },
              {
                id: 'descartes-p2',
                paragraphNumber: 2,
                englishText: 'I will suppose, then, not that Deity, who is sovereignly good and the fountain of truth, but that some malicious demon of utmost power and cunning has employed all his energies in order to deceive me. I shall think that the sky, the air, the earth, colors, figures, sounds, and all external things are merely the delusions of dreams, through which this evil genius has laid traps for my credulity.',
                scholarlyFa: 'بنابراین، چنین فرض خواهم کرد که نه خداوند، که خیر مطلق و سرچشمه سرشار حقیقت است، بلکه اهریمنی فریبکار و شریر با نهایت قدرت و مکر تمام توان خویش را به کار بسته است تا مرا بفریبد. چنین خواهم پنداشت که آسمان، هوا، زمین، رنگ‌ها، اشکال، اصوات و جملگی اشیاء بیرونی چیزی جز اوهام و فریب‌های خواب‌گونه نیستند که آن دیو خبیث به مدد آنها برای زودباوری من دام گسترده است.',
                literalFa: 'من فرض خواهم کرد، پس، نه این که خداوند، که به طور برتر نیک است و چشمه حقیقت، بلکه این که شیطانی بدخواه با نهایت قدرت و مکر تمام انرژی‌هایش را به کار گرفته است تا مرا فریب دهد. من چنین فکر خواهم کرد که آسمان، هوا، زمین، رنگ‌ها، شکل‌ها، صداها و همه چیزهای خارجی صرفاً اوهام رویاها هستند، که از طریق آنها این نبوغ شرور برای زودباوری من تله گذاشته است.',
                keyTerms: ['cogito ergo sum', 'res cogitans'],
                coreIdeaEn: 'The Evil Demon hypothesis pushes methodological doubt to its absolute radical limit, making even mathematical and external reality question-worthy.',
                coreIdeaFa: 'فرضیه اهریمن فریبکار شک دستوری را به غایی‌ترین حد ممکن می‌رساند تا حتی بدیهیات ریاضی و جهان مادی مورد تشکیک قرار گیرند.',
                argumentReconstruction: {
                  argumentTitle: 'The Malicious Demon Thought Experiment',
                  premises: [
                    {
                      label: 'P1',
                      textEn: 'An omnipotent malicious deceiver could manipulate all my sensory experiences and mathematical intuitions.',
                      textFa: 'یک فریبکار قادر و بدخواه می‌تواند تمام ادراکات حسی و حتی شهودهای ریاضی مرا دستکاری کند.',
                    },
                    {
                      label: 'P2',
                      textEn: 'I have no decisive logical proof from within subjective experience alone that such a deceiver does not exist.',
                      textFa: 'من صرفاً بر اساس ادراکات درونی دلیلی قاطع ندارم که چنین فریبکاری وجود ندارد.',
                    },
                  ],
                  hiddenAssumptions: [
                    {
                      textEn: 'Whatever admits of even the slightest conceivable doubt cannot serve as the foundation of metaphysics.',
                      textFa: 'هرآنچه کوچکترین شک متصوری بر آن روا باشد، نمی‌تواند شالوده فلسفه و علم قرار گیرد.',
                    },
                  ],
                  conclusion: {
                    textEn: 'Therefore, all beliefs concerning the physical world and mathematics must be suspended.',
                    textFa: 'بنابراین، تصدیق تمام باورها راجع به جهان فیزیکی و اصول ریاضی باید به تعلیق درآید.',
                  },
                  argumentType: 'Methodological Radical Skepticism',
                  validityNotes: 'A heuristic thought experiment rather than an ontological claim.',
                  historicalDebate: {
                    counterPhilosopher: 'Charles Sanders Peirce',
                    counterTradition: 'American Pragmatism',
                    counterThesisEn: 'Peirce objected that paper Cartesian doubt is psychologically impossible and intellectually dishonest; we cannot doubt in philosophy what we cannot doubt in our hearts.',
                    counterThesisFa: 'پیرس استدلال کرد که شک دکارتی صرفاً یک «شک صوری روی کاغذ» است؛ انسان نمی‌تواند در فلسفه به چیزی شک کند که در واقعیت قلبی هرگز بدان شک نکرده است.',
                  },
                },
                sentences: [
                  {
                    id: 'descartes-p2-s1',
                    english: 'I will suppose that some malicious demon of utmost power and cunning has employed all his energies in order to deceive me.',
                    scholarlyFa: 'چنین فرض خواهم کرد که اهریمنی فریبکار و شریر با نهایت قدرت و مکر تمام توان خویش را به کار بسته است تا مرا بفریبد.',
                    literalFa: 'من فرض خواهم کرد که شیطانی بدخواه با نهایت قدرت و مکر تمام انرژی‌هایش را به کار بسته تا مرا فریب دهد.',
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'plato-republic',
    titleEn: 'The Republic: Book VII',
    titleFa: 'جمهور: کتاب هفتم (تمثیل غار)',
    authorEn: 'Plato',
    authorFa: 'افلاطون',
    era: 'Classical Greek Philosophy (~375 BC)',
    originalLanguage: 'Ancient Greek',
    descriptionEn: 'The legendary Allegory of the Cave, illustrating human epistemic ascent from sensory illusions and shadows to the contemplation of the Good and the intelligible Forms.',
    descriptionFa: 'تمثیل شگفت‌انگیز غار افلاطون، بازنمایی سفر معرفتی انسان از تاریکی اوهام حسی و سایه‌ها به سوی خورشید حقیقت و قلمرو مثل عقلانی.',
    chapters: [
      {
        id: 'plato-allegory-cave',
        chapterNumber: 1,
        titleEn: 'The Allegory of the Cave (514a–517c)',
        titleFa: 'تمثیل غار: از سایه‌ها تا خورشید مثال خیر',
        summaryEn: 'Socrates describes prisoners shackled inside a subterranean cavern, mistaking projected shadows for reality until one prisoner escapes into the sunlight.',
        summaryFa: 'سقراط انسان‌های دربندی را تصویر می‌کند که در قعر غاری تاریک به زنجیر کشیده شده‌اند و سایه‌های روی دیوار را عین حقیقت می‌پندارند، تا آنکه یکی رهایی می‌یابد.',
        pages: [
          {
            pageNumber: 1,
            paragraphs: [
              {
                id: 'plato-p1',
                paragraphNumber: 1,
                englishText: 'And now, I said, let me show in a figure how far our nature is enlightened or unenlightened: Behold! human beings living in a underground den, which has a mouth open towards the light and reaching all along the den; here they have been from their childhood, and have their legs and necks chained so that they cannot move, and can only see before them, being prevented by the chains from turning round their heads.',
                scholarlyFa: 'سقراط گفت: و اکنون بگذار با تمثیلی نشان دهم که سرشت ما از حیث دانایی و نادانی در چه پایه‌ای است: مجسم کن انسان‌هایی را که در غاری زیرزمینی به سر می‌برند که دهانه آن رو به روشنایی گشوده است؛ آنان از کودکی در آنجا زیسته‌اند و پاها و گردن‌هایشان چنان در بند کشیده شده که یارای جنبیدن ندارند و تنها می‌توانند پیش روی خویش را بنگرند، زیرا زنجیرها مانع از آن است که سر به جانب دیگر بگردانند.',
                literalFa: 'و اکنون، من گفتم، بگذار من نشان دهم در یک صورت [تمثیلی] چه اندازه سرشت ما روشن یا ناروشن است: بنگر! موجودات انسانی زندگی‌کننده در یک غار زیرزمینی، که دارد دهانه‌ای باز به سوی نور؛ اینجا آنها بوده‌اند از کودکیشان، و دارند پاها و گردن‌هایشان زنجیرشده به طوری که نمی‌توانند حرکت کنند، و فقط می‌توانند ببینند پیش رویشان را.',
                keyTerms: ['eidos'],
                coreIdeaEn: 'Unenlightened humans are prisoners of sensory perception, mistaking superficial shadows for fundamental reality.',
                coreIdeaFa: 'انسان‌های ناآگاه اسیر توهمات حسی هستند و سایه‌های اعتباری را حقیقت اصیل می‌پندارند.',
                sentences: [
                  {
                    id: 'plato-p1-s1',
                    english: 'Behold! human beings living in an underground den, which has a mouth open towards the light.',
                    scholarlyFa: 'مجسم کن انسان‌هایی را که در غاری زیرزمینی به سر می‌برند که دهانه آن رو به روشنایی گشوده است.',
                    literalFa: 'بنگر! موجودات انسانی در غاری زیرزمینی زندگی می‌کنند، که دهانه‌ای باز به سوی نور دارد.',
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'aristotle-nicomachean-ethics',
    titleEn: 'Nicomachean Ethics',
    titleFa: 'اخلاق نیکوماخوس',
    authorEn: 'Aristotle',
    authorFa: 'ارسطو',
    era: 'Classical Greek Philosophy (~350 BC)',
    originalLanguage: 'Ancient Greek',
    descriptionEn: 'The teleological foundation of virtue ethics: examining human action, the Ergon (function) of mankind, and Eudaimonia as the ultimate end.',
    descriptionFa: 'بررسی غایت‌شناختی اخلاق فضیلت، کارکرد ویژه انسان (ارگون)، و سعادت به مثابه کمال شکوفایی عقلانی در طول زندگی.',
    chapters: [
      {
        id: 'aristotle-book-1',
        chapterNumber: 1,
        titleEn: 'Book I: The Good, Teleology, and Human Function',
        titleFa: 'کتاب اول: خیر اعلا، غایت‌شناسی، و کارکرد انسان',
        summaryEn: 'Every craft and investigation aims at some good. The highest good must be chosen for its own sake: Eudaimonia.',
        summaryFa: 'هر هنر و دانشی به سوی خیری رهسپار است؛ غایت نهایی که به خاطر خود انتخاب می‌شود، سعادت و بهروزی است.',
        pages: [
          {
            pageNumber: 1,
            paragraphs: [
              {
                id: 'aristotle-p1',
                paragraphNumber: 1,
                englishText: 'Every art and every inquiry, and similarly every action and pursuit, is thought to aim at some good; and for this reason the good has rightly been declared to be that at which all things aim. But a certain difference is found among ends; some are activities, others are products apart from the activities that produce them.',
                scholarlyFa: 'چنین پنداشته می‌شود که هر پیشه و هر پژوهشی، و به همین سان هر کنش و انتخابی، معطوف به خیری است؛ و از این روست که فرزانگان بحق «خیر» را آن غایتی دانسته‌اند که همگان آهنگ آن دارند. اما میان غایات تفاوت‌هایی آشکار به چشم می‌خورد؛ برخی غایات خود کنش و فعالیت‌اند، و برخی دیگر آثاری جدا از کنش پدیدآورنده خویش هستند.',
                literalFa: 'هر هنر و هر تحقیق، و به طور مشابه هر عمل و پیگیری، فکر می‌شود که هدف می‌گیرد خیری را؛ و به این دلیل خیر به درستی اعلام شده است که آن چیزی باشد که همه چیزها قصدش را دارند. اما تفاوتی معین یافته می‌شود در میان غایات؛ برخی فعالیت‌ها هستند، دیگران محصولاتی جدا از فعالیت‌هایی هستند که آنها را تولید می‌کنند.',
                keyTerms: ['telos', 'eudaimonia'],
                coreIdeaEn: 'All purposeful human actions are inherently teleological, directed toward the realization of some perceived good.',
                coreIdeaFa: 'تمامی افعال هدفمند انسانی ذاتاً غایت‌شناسانه هستند و برای نیل به خیری معین انجام می‌گیرند.',
                sentences: [
                  {
                    id: 'aristotle-p1-s1',
                    english: 'Every art and every inquiry is thought to aim at some good.',
                    scholarlyFa: 'چنین پنداشته می‌شود که هر پیشه و هر پژوهشی معطوف به خیری است.',
                    literalFa: 'هر هنر و هر تحقیقی فکر می‌شود که هدفی خیری را در نظر دارد.',
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
  },
];
