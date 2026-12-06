import { ParagraphKeyTerm, PhilosophicalTerm } from '../types';

export const PHILOSOPHICAL_GLOSSARY: PhilosophicalTerm[] = [
  {
    term: 'a priori',
    aliases: ['a-priori'],
    standardPersian: 'پیشینی / مقدم بر تجربه',
    alternativePersian: ['ماقبل تجربی', 'شناخت فطری', 'پیشین'],
    originLanguage: 'Latin (a priori - "from what is before")',
    rootEtymology: 'From Latin "a" (from/away) + "priori" (former/preceding). In scholastic logic, reasoning from cause to effect; in Kantian philosophy, knowledge completely independent of all sensory experience.',
    philosophicalDefinition: 'Knowledge or justification that is independent of sensory experience. Characterized in Kant by strict universality and necessity.',
    philosophicalDefinitionFa: 'شناختی که کاملاً مستقل از هرگونه تجربه حسی حاصل می‌شود و به تعبیر کانت واجد دو ویژگی بنیادین است: «ضرورت مطلق» و «کلیّت تام». ریاضیات و اصول بنیادین فهم از دیدگاه کانت نمونه‌های معرفت پیشینی هستند.',
    authorAssociation: 'Immanuel Kant / René Descartes / Rationalism',
    iranianTranslators: [
      { translator: 'داریوش آشوری', translation: 'پیشینی', note: 'در فرهنگ اصطلاحات فلسفی و علوم انسانی' },
      { translator: 'کریم مجتهدی', translation: 'پیشینی / ماقبل‌تجربی', note: 'در شرح فلسفه نقادی کانت' },
      { translator: 'منوچهر بزرگمهر', translation: 'پیشین', note: 'در ترجمه آثار کانت و فلاسفه تجربی' },
    ],
    commonPitfall: 'Non-native readers often confuse "a priori" with "innate ideas" or "before in time". In modern philosophy it is an epistemological status (independence from experiential justification), not a psychological or chronological timeline.',
  },
  {
    term: 'a posteriori',
    aliases: ['a-posteriori'],
    standardPersian: 'پسینی / متأخر بر تجربه',
    alternativePersian: ['مابعد تجربی', 'تجربی', 'پسین'],
    originLanguage: 'Latin (a posteriori - "from what comes after")',
    rootEtymology: 'From Latin "a" + "posteriori" (subsequent/latter). Empirically grounded knowledge derived from sensory observation.',
    philosophicalDefinition: 'Knowledge or propositions derived from or justified by empirical sensory evidence and observation.',
    philosophicalDefinitionFa: 'شناختی که بر پایه ادراک حسی و تجربه عینی آزموده و حاصل می‌گردد. این گزاره‌ها ممکن‌الصدق‌اند و فاقد ضرورت پیشینی ریاضی هستند.',
    authorAssociation: 'David Hume / John Locke / Immanuel Kant',
    iranianTranslators: [
      { translator: 'داریوش آشوری', translation: 'پسینی', note: 'در تقابل با پیشینی' },
      { translator: 'عزت‌الله فولادوند', translation: 'مبتنی بر تجربه / پسینی', note: 'در ترجمه فلسفه کانت' },
    ],
    commonPitfall: 'Confusing empirical contingency with lack of truth. A posteriori facts can be true, but their negation is not inherently contradictory.',
  },
  {
    term: 'synthetic a priori',
    aliases: ['synthetic a-priori'],
    standardPersian: 'تألیفی پیشینی',
    alternativePersian: ['ترکیبی پیشینی', 'احکام تألیفی ماقبل‌تجربی'],
    originLanguage: 'Kant (synthetische Urteile a priori)',
    rootEtymology: 'Combines "synthetic" (joining concepts not contained in each other) with "a priori" (known independently of experience).',
    philosophicalDefinition: 'Kant’s revolutionary category of judgments that both expand knowledge beyond mere conceptual analysis (synthetic) and hold with strict universal necessity independent of experience (a priori), such as mathematics and metaphysics.',
    philosophicalDefinitionFa: 'دستاورد انقلابی کانت در معرفت‌شناسی: احکامی که هم بر دامنه دانش ما می‌افزایند و محمول در موضوع مندرج نیست (تألیفی)، و هم از ضرورت و کلیت مطلق مستقل از تجربه برخوردارند (پیشینی).',
    authorAssociation: 'Immanuel Kant',
    iranianTranslators: [
      { translator: 'کریم مجتهدی', translation: 'احکام تألیفی پیشینی', note: 'پرسش محوری نقد عقل محض' },
      { translator: 'ادیب‌سلطانی', translation: 'همنهادین پیشینی', note: 'در سنجش خرد ناب' },
    ],
    commonPitfall: 'Prior to Kant, Hume assumed every necessary truth had to be analytic ("relations of ideas") and every informative truth had to be empirical ("matters of fact").',
  },
  {
    term: 'transcendental',
    standardPersian: 'استعلایی / ترانسندنتال',
    alternativePersian: ['فرارونده', 'متعالی', 'پیش‌شرطی'],
    originLanguage: 'Latin (transcendere - "to climb across / climb beyond")',
    rootEtymology: 'From "trans-" (across) + "scandere" (to climb). In Kant, not what transcends all experience (which is "transcendent" / ماورایی), but the conditions of the possibility of experience itself.',
    philosophicalDefinition: 'Concerned not with objects themselves, but with our mode of knowing objects in so far as this is possible a priori (Kant). The inquiry into the necessary cognitive conditions for experience.',
    philosophicalDefinitionFa: 'کانت در نقد عقل محض تصریح می‌کند: «من هر معرفتی را که نه به ابژه‌ها، بلکه به شیوه شناخت ما از ابژه‌ها، تا آنجا که پیشینی ممکن است، بپردازد، استعلایی می‌نامم». این واژه نباید با «ماورایی / Transcendent» که فراتر از هرگونه تجربه ممکن است، خلط شود.',
    authorAssociation: 'Immanuel Kant / Edmund Husserl',
    iranianTranslators: [
      { translator: 'میرشمس‌الدین ادیب‌سلطانی', translation: 'ترافرازنده', note: 'در ترجمه مشهور سنجش خرد ناب' },
      { translator: 'کریم مجتهدی', translation: 'استعلایی', note: 'اصطلاح رایج در آکادمی‌های فلسفه ایران' },
      { translator: 'داریوش آشوری', translation: 'استعلایی / فرارونده', note: 'در فرهنگ علوم انسانی' },
    ],
    commonPitfall: 'Crucial distinction: "Transcendental" (استعلایی) investigates how human cognition makes experience possible, whereas "Transcendent" (متعالی / ماورایی) refers to speculative things beyond human sensory boundaries (e.g., God, soul, infinity).',
  },
  {
    term: 'transcendent',
    contextualOnly: true,
    standardPersian: 'متعالی / ماورایی',
    alternativePersian: ['فرازنده', 'فراتجربی', 'برتر از تجربه'],
    originLanguage: 'Latin (transcendens - "going beyond")',
    rootEtymology: 'From "transcendere" (to climb over/beyond). In Kantian metaphysics, principles or entities that claim to lie completely outside the boundaries of all possible sensory experience.',
    philosophicalDefinition: 'Lying beyond the limits of possible human experience or the physical world; in Kant, an illegitimate speculative leap beyond the bounds of sense, contrasted sharply with "transcendental".',
    philosophicalDefinitionFa: 'آنچه فراسوی مرزهای هرگونه تجربه ممکن بشری قرار می‌گیرد. در فلسفه کانت، استفاده «متعالی» از عقل به معنای عبور ناموجه از حدود تجربه و افتادن در اوهام مابعدالطبیعی است.',
    authorAssociation: 'Immanuel Kant / Scholasticism',
    iranianTranslators: [
      { translator: 'داریوش آشوری', translation: 'متعالی / فرارونده', note: 'در تمایز با استعلایی (Transcendental)' },
      { translator: 'کریم مجتهدی', translation: 'ماورایی / متعالی', note: 'در نقد متافیزیک سنتی' },
    ],
    commonPitfall: 'Do not confuse "transcendent" (beyond experience) with "transcendental" (a priori conditions of experience).',
  },
  {
    term: 'intuition',
    aliases: ['intuitions'],
    contextualOnly: true,
    standardPersian: 'شهود (حسی)',
    alternativePersian: ['دریافت بی‌واسطه', 'انشاوئونگ (Anschauung)'],
    originLanguage: 'Latin (intueri - "to look at / gaze upon") / German (Anschauung)',
    rootEtymology: 'From "in-" (into) + "tueri" (look, watch). In Kant, the German term "Anschauung" denotes the direct, immediate singular presentation of an object to our sensibility.',
    philosophicalDefinition: 'The immediate cognitive relation to an individual object. In Kantian philosophy, human intuition is exclusively sensible (receptive), occurring within space and time, never purely intellectual.',
    philosophicalDefinitionFa: 'در فلسفه کانت «شهود» (ترجمه آلمانی Anschauung) به معنای عرفانی یا الهامی کلمه نیست! بلکه تماس بی‌واسطه و مستقیم قوه حس با داده‌های پدیداری است که در ظرف مکان و زمان صورت می‌پذیرد.',
    authorAssociation: 'Immanuel Kant / René Descartes / Henri Bergson',
    iranianTranslators: [
      { translator: 'کریم مجتهدی', translation: 'شهود حسی', note: 'تأکید بر غیرعرفانی بودن کاربرد کانتی' },
      { translator: 'منوچهر بزرگمهر', translation: 'شهود', note: 'در ترجمه فلسفه کانت' },
      { translator: 'ادیب‌سلطانی', translation: 'دیدار / نگرش', note: 'برگردان تحت‌اللفظی Anschauung' },
    ],
    commonPitfall: 'Never translate intuition here as "mystical insight" or "gut feeling". In epistemological philosophy, intuition is sensory immediacy.',
  },
  {
    term: 'sensibility',
    aliases: ['sensibilities'],
    contextualOnly: true,
    standardPersian: 'حس / حسیّت',
    alternativePersian: ['قوه حاسه', 'پذیرندگی حسی', 'Sinnlichkeit'],
    originLanguage: 'Latin (sensibilis) / German (Sinnlichkeit)',
    rootEtymology: 'From "sensus" (feeling, perception). The human cognitive faculty that receives representations passively when affected by objects.',
    philosophicalDefinition: 'The receptive capacity of the mind to acquire representations through the manner in which it is affected by objects.',
    philosophicalDefinitionFa: 'قوه انفعالی و پذیرنده ذهن که از طریق تأثر از اشیاء، نمودها و داده‌های حسی خام را در قالب صورت‌های پیشینی مکان و زمان دریافت می‌دارد.',
    authorAssociation: 'Immanuel Kant',
    iranianTranslators: [
      { translator: 'عزت‌الله فولادوند', translation: 'حس / حسیت', note: 'در ترجمه فلسفه کانت' },
      { translator: 'کریم مجتهدی', translation: 'حسیت (Sinnlichkeit)', note: 'قوه انفعالی ذهن' },
    ],
  },
  {
    term: 'understanding',
    aliases: ['understandings'],
    contextualOnly: true,
    standardPersian: 'فاهمه',
    alternativePersian: ['قوه درک', 'قوه شناخت', 'Verstand'],
    originLanguage: 'German (Verstand) / Latin (intellectus)',
    rootEtymology: 'From Germanic root meaning "standing between / comprehending". The active, spontaneous faculty that synthesizes sensory intuitions under categories.',
    philosophicalDefinition: 'The spontaneous cognitive faculty of concepts, judgments, and rules. Kant famously wrote: "Thoughts without content are empty, intuitions without concepts are blind."',
    philosophicalDefinitionFa: 'قوه فعال و سازنده ذهن که وظیفه تفکر و اعمال مقولات دوازده‌گانه بر شهودهای حسی را بر عهده دارد. کانت می‌نویسد: «شهودها بدون مفاهیم نابینا، و مفاهیم بدون شهودها تهی هستند».',
    authorAssociation: 'Immanuel Kant / John Locke',
    iranianTranslators: [
      { translator: 'کریم مجتهدی', translation: 'فاهمه', note: 'ترجمه استاندارد ریشه‌دار در فلسفه اسلامی' },
      { translator: 'داریوش آشوری', translation: 'فهم / فاهمه', note: 'در واژگان فلسفی' },
    ],
  },
  {
    term: 'representation',
    aliases: ['representations', 'vorstellung'],
    contextualOnly: true,
    standardPersian: 'بازنمود / تصور',
    alternativePersian: ['تمثل ذهنی', 'عرضه ذهنی', 'Vorstellung'],
    originLanguage: 'German (Vorstellung) / Latin (repraesentatio)',
    rootEtymology: 'From Latin "re-" + "praesentare" (to place before). In Kant, the broadest genus term for any mental content—sensations, intuitions, appearances, or concepts.',
    philosophicalDefinition: 'A general term for any mental state or cognitive content that stands before the mind and refers to an object or state of affairs.',
    philosophicalDefinitionFa: 'در فلسفه مدرن و به‌ویژه نزد کانت (Vorstellung)، عام‌ترین اصطلاح برای هرگونه داده یا حالت ذهنی است که در برابر آگاهی قرار می‌گیرد؛ اعم از احساس، شهود، پدیدار یا مفهوم.',
    authorAssociation: 'Immanuel Kant / Arthur Schopenhauer / Early Modern Philosophy',
    iranianTranslators: [
      { translator: 'ادیب‌سلطانی', translation: 'انگاشت / بازنمود', note: 'معادل Vorstellung در نقد عقل محض' },
      { translator: 'داریوش آشوری', translation: 'بازنمایی / بازنمود', note: 'در فرهنگ علوم انسانی' },
    ],
    commonPitfall: 'In Kant, a "representation" is not necessarily a pictorial copy of an external object; it covers both raw intuitions and abstract concepts.',
  },
  {
    term: 'empirical',
    aliases: ['empirically'],
    contextualOnly: true,
    standardPersian: 'تجربی / پسینی',
    alternativePersian: ['حسی', 'مشاهده‌پذیر'],
    originLanguage: 'Ancient Greek (empeiria - "experience")',
    rootEtymology: 'From Greek "empeiros" (experienced, skilled in). Pertaining to knowledge derived from sense-perception and observation rather than pure reason.',
    philosophicalDefinition: 'Grounded in, derived from, or verifiable by sensory observation and experience rather than pure conceptual deduction or a priori intuition.',
    philosophicalDefinitionFa: 'مبتنی بر تجربه حسی و مشاهده عینی. در اصطلاح کانتی، هر مفهومی که محتوای خود را از احساس (Sensation) برگیرد، مفهومی تجربی است و فاقد ضرورت و کلیت پیشینی خواهد بود.',
    authorAssociation: 'David Hume / John Locke / Immanuel Kant',
    iranianTranslators: [
      { translator: 'داریوش آشوری', translation: 'تجربی', note: 'در برابر پیشینی و عقلی' },
      { translator: 'منوچهر بزرگمهر', translation: 'تجربی', note: 'در ترجمه آثار هیوم و کانت' },
    ],
  },
  {
    term: 'noumenon',
    aliases: ['noumena', 'noumenal'],
    standardPersian: 'نومن / شیء فی‌نفسه',
    alternativePersian: ['بود', 'چیز در خود', 'متعلق شناسایی محض'],
    originLanguage: 'Ancient Greek (νοούμενον - "that which is thought / conceived")',
    rootEtymology: 'Present passive participle of "noein" (to think/comprehend), from "nous" (intellect/mind).',
    philosophicalDefinition: 'The thing-in-itself (Ding an sich) posited as existing beyond the limitations of human sensory intuition. In Kant, it functions primarily as a negative limiting concept (Grenzbegriff).',
    philosophicalDefinitionFa: 'شیء فی‌نفسه یا چیز در خود؛ حقیقتی که فراسوی تجربه حسی و صورت‌های ذهنی مکان و زمان وجود دارد اما برای عقل نظری انسان دست‌نیافتنی است و تنها نقشی مرزگذار برای ادعاهای فاهمه دارد.',
    authorAssociation: 'Immanuel Kant / Plato',
    iranianTranslators: [
      { translator: 'میرشمس‌الدین ادیب‌سلطانی', translation: 'چیز درخود / نومن', note: 'در سنجش خرد ناب' },
      { translator: 'داریوش آشوری', translation: 'بود (در برابر نمود)', note: 'در فرهنگ علوم انسانی' },
      { translator: 'کریم مجتهدی', translation: 'نومن / شیء فی‌نفسه', note: 'در درس‌گفتارهای فلسفه کانت' },
    ],
  },
  {
    term: 'thing-in-itself',
    aliases: ['thing in itself', 'things-in-themselves', 'things in themselves', 'ding an sich'],
    standardPersian: 'شیء فی‌نفسه / چیز در خود',
    alternativePersian: ['ذات شیء', 'نومن', 'Ding an sich'],
    originLanguage: 'German (Ding an sich) / Latin (res per se)',
    rootEtymology: 'Kant’s German phrase literally meaning "thing in itself", independent of our mode of perceiving or representing it.',
    philosophicalDefinition: 'Reality as it exists independently of human sensory forms (space and time) and cognitive categories; unknowable by speculative theoretical reason.',
    philosophicalDefinitionFa: 'اشیاء آن‌گونه که مستقل از قالب‌های حسی (مکان و زمان) و مقولات فاهمه انسان هستند. از نظر کانت ما تنها «پدیدار» اشیاء را می‌شناسیم، نه شیء فی‌نفسه را.',
    authorAssociation: 'Immanuel Kant',
    iranianTranslators: [
      { translator: 'ادیب‌سلطانی', translation: 'چیز درخود', note: 'در سنجش خرد ناب' },
      { translator: 'کریم مجتهدی', translation: 'شیء فی‌نفسه', note: 'در فلسفه نقادی' },
    ],
  },
  {
    term: 'phenomenon',
    aliases: ['phenomena', 'phenomenal'],
    contextualOnly: true,
    standardPersian: 'پدیدار / پدیده',
    alternativePersian: ['نمود', 'ظهور حسی', 'فاینومنن'],
    originLanguage: 'Ancient Greek (φαινόμενον - "that which appears")',
    rootEtymology: 'From "phainesthai" (to appear), passive of "phainein" (to show/bring to light).',
    philosophicalDefinition: 'An object of possible sensory experience as it appears to human cognitive faculties, structured by space, time, and the categories of understanding.',
    philosophicalDefinitionFa: 'اشیائی که در چارچوب حواس بشری، مکان، زمان و مقولات فاهمه بر ما پدیدار می‌شوند و تنها قلمرو موجه برای دانش تجربی و علمی به شمار می‌روند.',
    authorAssociation: 'Immanuel Kant / Edmund Husserl / G.W.F. Hegel',
    iranianTranslators: [
      { translator: 'داریوش آشوری', translation: 'نمود / پدیدار', note: 'تفاوت نمود با حقیقت بنیادین' },
      { translator: 'منوچهر بزرگمهر', translation: 'پدیدار', note: 'ترجمه استاندارد Phenomenon' },
    ],
  },
  {
    term: 'categorical imperative',
    aliases: ['categorical imperatives'],
    standardPersian: 'امر مطلق / تکلیف مطلق',
    alternativePersian: ['حکم قاطع اخلاقی', 'دستور مطلق'],
    originLanguage: 'German (kategorischer Imperativ)',
    rootEtymology: 'From "categorical" (unconditional, non-hypothetical) + "imperative" (moral command).',
    philosophicalDefinition: 'Kant’s unconditional moral law binding on all rational beings regardless of personal desires or consequences: act only according to maxims you can simultaneously will as universal laws.',
    philosophicalDefinitionFa: 'قانون بنیادین و بی‌قیدوشرط اخلاق کانتی که بر همه موجودات عاقل فارغ از امیال و نتایج سودگرایانه لازم‌الاجراست: چنان رفتار کن که دستورالعمل اراده تو بتواند همواره همچون قانونی کلی برای همگان معتبر باشد.',
    authorAssociation: 'Immanuel Kant (Groundwork / Critique of Practical Reason)',
    iranianTranslators: [
      { translator: 'انشاءالله رحمتی / حمید عنایت', translation: 'امر مطلق', note: 'در ترجمه مبانی مابعدالطبیعه اخلاق' },
      { translator: 'عزت‌الله فولادوند', translation: 'حکم قاطع / امر مطلق', note: 'در اخلاق کانتی' },
    ],
    commonPitfall: 'Unlike a "hypothetical imperative" ("If you want X, do Y"), the categorical imperative holds unconditionally without an "if".',
  },
  {
    term: 'pure reason',
    standardPersian: 'عقل محض / خرد ناب',
    alternativePersian: ['عقل خالص', 'عقل نظری محض'],
    originLanguage: 'German (reine Vernunft)',
    rootEtymology: 'Reason operating entirely independently of all empirical or sensory admixture.',
    philosophicalDefinition: 'The faculty of reason containing the principles whereby we know anything purely a priori, unmixed with sensory data.',
    philosophicalDefinitionFa: 'قوه عقلی که در پی شناخت حقایق به صورت تماماً پیشینی و فارغ از داده‌های تجربی است. نقد عقل محض بررسی حدود توانایی و ناتوانی این قوه است.',
    authorAssociation: 'Immanuel Kant',
    iranianTranslators: [
      { translator: 'ادیب‌سلطانی', translation: 'خرد ناب', note: 'ترجمه عنوان کتاب کانت' },
      { translator: 'کریم مجتهدی / فولادوند', translation: 'عقل محض', note: 'اصطلاح متداول دانشگاهی' },
    ],
  },
  {
    term: 'category',
    aliases: ['categories'],
    contextualOnly: true,
    standardPersian: 'مقوله (مقولات)',
    alternativePersian: ['مفاهیم محض فاهمه', 'قاطیغوریاس'],
    originLanguage: 'Ancient Greek (κατηγορία - "predication, attribute")',
    rootEtymology: 'In Aristotle, the ten highest genera of predication; in Kant, the twelve pure a priori concepts of the understanding.',
    philosophicalDefinition: 'Fundamental, irreducible concepts under which all objects of thought or experience are classified—either ontological kinds (Aristotle) or a priori rules of synthesis (Kant).',
    philosophicalDefinitionFa: 'مفاهیم بنیادین و تحویل‌ناپذیری که ذهن یا هستی بر پایه آنها سامان می‌یابد؛ نزد ارسطو مقولات دهگانه هستی‌شناختی و نزد کانت مقولات دوازده‌گانه پیشینی فاهمه (مانند علیت، جوهر، وحدت).',
    authorAssociation: 'Aristotle / Immanuel Kant',
    iranianTranslators: [
      { translator: 'محمدحسن لطفی', translation: 'مقوله', note: 'در ترجمه آثار افلاطون و ارسطو' },
      { translator: 'کریم مجتهدی', translation: 'مقولات فاهمه', note: 'در فلسفه کانت' },
    ],
  },
  {
    term: 'antinomy',
    aliases: ['antinomies'],
    standardPersian: 'آنتینومی / تعارض عقل',
    alternativePersian: ['تناقض‌نما', 'تعارض درونی قوانین'],
    originLanguage: 'Ancient Greek (ἀντινομία - "conflict of laws")',
    rootEtymology: 'From "anti-" (against) + "nomos" (law).',
    philosophicalDefinition: 'An apparently irreconcilable contradiction between two equally valid deductive conclusions, notably Kant’s four Antinomies of Pure Reason (e.g., whether the world had a beginning in time).',
    philosophicalDefinitionFa: 'برخورد و تعارض ناگزیر دو گزاره متناقض که هر دو ظاهراً از نظر منطقی قابل اثبات‌اند. نزد کانت، این تعارض زمانی رخ می‌دهد که عقل بخواهد مقولات پدیداری را بر کل جهان فی‌نفسه اعمال کند.',
    authorAssociation: 'Immanuel Kant / Analytic Logic',
    iranianTranslators: [
      { translator: 'ادیب‌سلطانی', translation: 'آنتینومی / پادقانون', note: 'در سنجش خرد ناب' },
      { translator: 'داریوش آشوری', translation: 'تعارض / پادگویی', note: 'در فرهنگ علوم انسانی' },
    ],
  },
  {
    term: 'cogito ergo sum',
    standardPersian: 'می‌اندیشم پس هستم',
    alternativePersian: ['کوژیتو', 'اندیشش من مقتضی وجود من است'],
    originLanguage: 'Latin (cogito ergo sum) / French (Je pense, donc je suis)',
    rootEtymology: 'From "cogitare" (to reflect/ponder/think) + "ergo" (therefore) + "sum" (I am).',
    philosophicalDefinition: 'Descartes’ foundational first principle of philosophy: even if a malicious demon deceives all sensory perception, the act of doubting itself guarantees the existence of the thinking subject.',
    philosophicalDefinitionFa: 'اصل بنیادین فلسفه رنه دکارت: حتی اگر فریبکاری کیهانی یا خوابی بی‌پایان حواس مرا فریب دهد، خود عمل «شک کردن» مستلزم «اندیشیدن» است، و اندیشیدن بی‌وجود من متصور نیست.',
    authorAssociation: 'René Descartes',
    iranianTranslators: [
      { translator: 'محمدعلی فروغی', translation: 'می‌اندیشم پس هستم', note: 'در سیر حکمت در اروپا (نخستین ترجمه دوران مدرن)' },
      { translator: 'منوچهر صانعی دره‌بیدی', translation: 'من می‌اندیشم پس من وجود دارم', note: 'در ترجمه تأملات در فلسفه اولی' },
    ],
  },
  {
    term: 'res cogitans',
    standardPersian: 'جوهر اندیشنده / شئی متفکر',
    alternativePersian: ['نفس / ذهن غیرمادی', 'هستی متفکر'],
    originLanguage: 'Latin ("thinking thing / substance")',
    rootEtymology: 'From "res" (thing/substance/matter) + "cogitans" (thinking, present participle).',
    philosophicalDefinition: 'Descartes’ term for the non-extended, indivisible, conscious mental substance, distinct from physical matter (res extensa).',
    philosophicalDefinitionFa: 'در ثنویت (دوگانه‌انگاری) دکارتی، جوهر بسیط، غیرمادی و تقسیم‌ناپذیری است که ویژگی ذاتی آن آگاهی، تفکر، شک و اراده است.',
    authorAssociation: 'René Descartes / Substance Dualism',
    iranianTranslators: [
      { translator: 'محمدعلی فروغی', translation: 'شئی اندیشنده', note: 'در سیر حکمت در اروپا' },
      { translator: 'عزت‌الله فولادوند', translation: 'جوهر اندیشنده', note: 'در شرح آرای دکارت' },
    ],
  },
  {
    term: 'res extensa',
    standardPersian: 'جوهر ممتد / شئی امتداددار',
    alternativePersian: ['ماده جسمانی', 'جوهر جسمانی'],
    originLanguage: 'Latin ("extended thing / matter")',
    rootEtymology: 'From "res" (thing) + "extensa" (spread out, extended in space).',
    philosophicalDefinition: 'The physical, extended substance characterized by spatial dimensions (length, breadth, depth), divisibility, and motion.',
    philosophicalDefinitionFa: 'جوهر مادی در فلسفه دکارت که ویژگی ذاتی و منحصر‌به‌فرد آن اشغال فضا و داشتن امتداد در ابعاد سه‌گانه است و تابع قوانین فیزیک مکانیکی است.',
    authorAssociation: 'René Descartes',
    iranianTranslators: [
      { translator: 'محمدعلی فروغی', translation: 'شئی ممتد', note: 'در سیر حکمت در اروپا' },
      { translator: 'منوچهر صانعی', translation: 'جوهر دارای امتداد', note: 'در تأملات دکارت' },
    ],
  },
  {
    term: 'substance',
    aliases: ['substances'],
    contextualOnly: true,
    standardPersian: 'جوهر',
    alternativePersian: ['گوهر', 'ذات قائم به خود'],
    originLanguage: 'Latin (substantia) / Ancient Greek (οὐσία - ousia)',
    rootEtymology: 'From Latin "sub-" (under) + "stare" (to stand): that which stands underneath properties or exists in itself.',
    philosophicalDefinition: 'That which exists independently in its own right and serves as the underlying bearer of attributes, accidents, or modes (Aristotle, Descartes, Spinoza).',
    philosophicalDefinitionFa: 'آنچه در وجود خویش قائم به ذات است و نیازمند موضوع دیگری نیست، بلکه خود حامل اعراض و صفات است (نزد ارسطو، دکارت، اسپینوزا و لایبنیتس).',
    authorAssociation: 'Aristotle / René Descartes / Baruch Spinoza',
    iranianTranslators: [
      { translator: 'شرف‌الدین خراسانی', translation: 'جوهر', note: 'در ترجمه مابعدالطبیعه ارسطو' },
      { translator: 'محسن جهانگیری', translation: 'جوهر', note: 'در ترجمه اخلاق اسپینوزا' },
    ],
  },
  {
    term: 'essence',
    aliases: ['essences'],
    contextualOnly: true,
    standardPersian: 'ذات / ماهیت',
    alternativePersian: ['گوهر درونی', 'چیستی'],
    originLanguage: 'Latin (essentia) / Ancient Greek (τὸ τί ἦν εἶναι)',
    rootEtymology: 'Derived from Latin "esse" (to be). The defining set of properties without which an entity cannot be what it is.',
    philosophicalDefinition: 'The fundamental, necessary nature that makes a thing what it is, classically contrasted with accidental properties and later with "existence" (Existentialism).',
    philosophicalDefinitionFa: 'حقیقت درونی و ویژگی‌های ذاتی یک چیز که بدون آنها آن چیز دیگر خودش نیست؛ در فلسفه اسلامی و مدرسی و اگزیستانسیالیسم در تقابل با «وجود» بررسی می‌شود.',
    authorAssociation: 'Aristotle / Ibn Sina / Jean-Paul Sartre',
    iranianTranslators: [
      { translator: 'داریوش آشوری', translation: 'ذات / ماهیت', note: 'در فرهنگ علوم انسانی' },
    ],
  },
  {
    term: 'existence',
    contextualOnly: true,
    standardPersian: 'وجود / هستی',
    alternativePersian: ['اگزیستانس', 'بودن'],
    originLanguage: 'Latin (existentia - "standing forth")',
    rootEtymology: 'From "ex-" (out) + "sistere" (to stand). In existentialism, specifically the self-choosing, temporal mode of human being.',
    philosophicalDefinition: 'The fact or mode of being actual; in Kierkegaard, Heidegger, and Sartre, human existence precedes essence, meaning humans define themselves through free choices.',
    philosophicalDefinitionFa: 'واقعیت داشتن و تحقق عینی؛ در فلسفه اگزیستانسیالیسم (سارتر و کی‌یرکگور)، وجود انسان بر ماهیت او مقدم است، یعنی انسان نخست هست و سپس با انتخاب‌هایش خود را می‌سازد.',
    authorAssociation: 'Søren Kierkegaard / Martin Heidegger / Jean-Paul Sartre',
    iranianTranslators: [
      { translator: 'ابوالحسن نجفی / مصطفی رحیمی', translation: 'وجود / اگزیستانس', note: 'در ترجمه آثار سارتر' },
      { translator: 'شرف‌الدین خراسانی', translation: 'وجود', note: 'در فلسفه هستی‌شناسی' },
    ],
  },
  {
    term: 'dasein',
    standardPersian: 'دازاین / هستیِ اینجا',
    alternativePersian: ['آنجا-بود', 'انسان به مثابه هستنده پرسشگر'],
    originLanguage: 'German (Dasein - "being-there")',
    rootEtymology: 'From "da" (there/here) + "Sein" (being). Heidegger’s technical term for the human entity that understands Being and questions its own existence.',
    philosophicalDefinition: 'Martin Heidegger’s term for human existence as the unique being for whom its own Being is an issue, always already situated in a world of meaning and care (Sorge).',
    philosophicalDefinitionFa: 'اصطلاح بنیادین مارتین هایدگر در «هستی و زمان» برای اشاره به موجود انسانی؛ تنها هستی‌ای که پرسش از معنای «هستی» برایش مطرح می‌شود و همیشه «در-جهان-بودن» است.',
    authorAssociation: 'Martin Heidegger',
    iranianTranslators: [
      { translator: 'سیاوش جمادی', translation: 'دازاین', note: 'در ترجمه هستی و زمان' },
      { translator: 'عبدالکریم رشیدیان', translation: 'دازاین / هستیِ اینجا', note: 'در شرح فلسفه قاره‌ای' },
    ],
    commonPitfall: 'Dasein is not simply a biological human organism or a Cartesian isolated ego ("mind"); it is structured as Being-in-the-world.',
  },
  {
    term: 'being-in-the-world',
    aliases: ['being in the world', 'in-der-welt-sein'],
    standardPersian: 'در-جهان-بودن',
    alternativePersian: ['بودن در جهان'],
    originLanguage: 'German (In-der-Welt-sein)',
    rootEtymology: 'Heidegger’s hyphenated compound expressing the indivisible unity of Dasein and its meaningful world prior to any subject-object split.',
    philosophicalDefinition: 'Heidegger’s fundamental constitution of Dasein: humans are never isolated minds peering out at an external world, but are always already immersed in practical projects, tools, and shared meanings.',
    philosophicalDefinitionFa: 'ساختار بنیادین دازاین در اندیشه هایدگر که دوگانه سوژه-ابژه دکارتی را فرو می‌ریزد: انسان هرگز ذهنی منزوی نیست، بلکه همواره از پیش در شبکه معناها و نسبت‌های عملی جهان جای دارد.',
    authorAssociation: 'Martin Heidegger / Maurice Merleau-Ponty',
    iranianTranslators: [
      { translator: 'سیاوش جمادی', translation: 'در-جهان-بودن', note: 'در هستی و زمان' },
    ],
  },
  {
    term: 'phenomenology',
    aliases: ['phenomenological'],
    standardPersian: 'پدیدارشناسی',
    alternativePersian: ['پدیده‌شناسی'],
    originLanguage: 'Ancient Greek (phainomenon + logos)',
    rootEtymology: 'The disciplined study (logos) of structures of consciousness as experienced from the first-person point of view.',
    philosophicalDefinition: 'Philosophical method founded by Edmund Husserl (and transformed by Hegel, Heidegger, and Merleau-Ponty) studying how phenomena manifest directly in conscious experience.',
    philosophicalDefinitionFa: 'روش و مکتب فلسفی بنیان‌گذاری‌شده توسط ادموند هوسرل که می‌کوشد با کنار نهادن پیش‌فرض‌های علمی و متافیزیکی، خودِ پدیدارها را آن‌گونه که بی‌واسطه بر آگاهی ظاهر می‌شوند توصیف کند.',
    authorAssociation: 'Edmund Husserl / G.W.F. Hegel / Martin Heidegger',
    iranianTranslators: [
      { translator: 'عبدالکریم رشیدیان', translation: 'پدیدارشناسی', note: 'در ترجمه آثار هوسرل' },
      { translator: 'باقر پرهام', translation: 'پدیدارشناسی', note: 'در ترجمه پدیدارشناسی روح هگل' },
    ],
  },
  {
    term: 'intentionality',
    standardPersian: 'حیث التفاتی / قصدیت',
    alternativePersian: ['رویکرد آگاهی به متعلق', 'التفات'],
    originLanguage: 'Latin (intentio - "stretching toward")',
    rootEtymology: 'Revived from medieval scholasticism by Franz Brentano and Edmund Husserl to designate consciousness’s essential directedness toward an object.',
    philosophicalDefinition: 'The defining property of consciousness whereby every mental act is always "consciousness of something"—directed toward an intended object.',
    philosophicalDefinitionFa: 'ویژگی ذاتی آگاهی در پدیدارشناسی هوسرل و برنتانو: آگاهی هرگز ظرفی خالی نیست، بلکه همواره «آگاهی از چیزی» است و معطوف به یک متعلق است.',
    authorAssociation: 'Franz Brentano / Edmund Husserl / John Searle',
    iranianTranslators: [
      { translator: 'عبدالکریم رشیدیان', translation: 'حیث التفاتی / قصدیت', note: 'در پدیدارشناسی هوسرل' },
    ],
    commonPitfall: 'Does not mean "doing something on purpose" (intention in ethics); it means mental "aboutness" or directedness.',
  },
  {
    term: 'epoche',
    aliases: ['epoché'],
    standardPersian: 'اپوخه / تعلیق حکم',
    alternativePersian: ['در پرانتز نهادن', 'توقف داوری'],
    originLanguage: 'Ancient Greek (ἐποχή - "suspension")',
    rootEtymology: 'Used by ancient Skeptics for suspension of belief, and adapted by Husserl as phenomenological bracketing.',
    philosophicalDefinition: 'Suspending judgment about the natural thesis of external existence so we can examine pure conscious experience as it gives itself.',
    philosophicalDefinitionFa: 'در شکاکیت باستان به معنای توقف داوری، و در پدیدارشناسی هوسرل به معنای «در پرانتز نهادن» باورهای پیشینی درباره هستی جهان بیرون برای بررسی خالص پدیدارها.',
    authorAssociation: 'Pyrrho / Sextus Empiricus / Edmund Husserl',
    iranianTranslators: [
      { translator: 'عبدالکریم رشیدیان', translation: 'اپوخه / تعلیق', note: 'در تأملات دکارتی هوسرل' },
    ],
  },
  {
    term: 'dialectic',
    aliases: ['dialectics', 'dialectical'],
    contextualOnly: true,
    standardPersian: 'دیالکتیک / جدل',
    alternativePersian: ['پویش دیالکتیکی', 'هم‌اندیشی نقادانه'],
    originLanguage: 'Ancient Greek (διαλεκτική - "art of philosophical dialogue")',
    rootEtymology: 'From "dialegesthai" (to converse/reason through). Evolved from Socratic questioning to Kantian logic of illusion and Hegelian historical synthesis.',
    philosophicalDefinition: 'A method of inquiry and development through opposition and resolution: Socratic elenchus (Plato), the logic of illusion (Kant), or the movement of thesis, antithesis, and synthesis/sublation (Hegel).',
    philosophicalDefinitionFa: 'روش بحث و تحول اندیشه از رهگذر تقابل و گذار: نزد افلاطون گفت‌وگوی عقلانی برای رسیدن به مثل، نزد کانت منطقِ توهم عقل، و نزد هگل حرکت تضادآمیز و فراگیر روح و تاریخ.',
    authorAssociation: 'Plato / Immanuel Kant / G.W.F. Hegel / Karl Marx',
    iranianTranslators: [
      { translator: 'حمید عنایت', translation: 'دیالکتیک / جدل', note: 'در فلسفه هگل و تاریخ اندیشه' },
      { translator: 'داریوش آشوری', translation: 'دیالکتیک', note: 'در فرهنگ علوم انسانی' },
    ],
  },
  {
    term: 'aufhebung',
    aliases: ['sublation'],
    standardPersian: 'رفع / فراروی',
    alternativePersian: ['برنهادن و در خود نگه داشتن', 'اوف‌هبونگ'],
    originLanguage: 'German (Aufhebung - "lifting up / cancelling / preserving")',
    rootEtymology: 'Hegel exploited the paradoxical triple meaning of German "aufheben": to abolish, to preserve, and to elevate.',
    philosophicalDefinition: 'Hegel’s dialectical process by which a lower stage or contradiction is simultaneously negated, preserved in its essential truth, and raised to a higher unity.',
    philosophicalDefinitionFa: 'مفهوم کلیدی دیالکتیک هگل که در آن یک مرحله همزمان نفی (کنار گذاشته) می‌شود، عناصر برحق آن حفظ می‌شوند و به سطحی برتر ارتقا می‌یابند.',
    authorAssociation: 'G.W.F. Hegel',
    iranianTranslators: [
      { translator: 'کریم مجتهدی / باقر پرهام', translation: 'رفع / فراروی', note: 'ترجمه Aufhebung در فلسفه هگل' },
    ],
  },
  {
    term: 'epistemology',
    aliases: ['epistemological'],
    standardPersian: 'معرفت‌شناسی / شناخت‌شناسی',
    alternativePersian: ['نظریه معرفت'],
    originLanguage: 'Ancient Greek (ἐπιστήμη episteme "knowledge" + λόγος logos)',
    rootEtymology: 'The branch of philosophy investigating the nature, origin, limits, and justification of knowledge.',
    philosophicalDefinition: 'The philosophical study of knowledge and justified belief—asking what we can know, how we know it, and what distinguishes knowledge from mere opinion (doxa).',
    philosophicalDefinitionFa: 'شاخه‌ای از فلسفه که به بررسی ماهیت، سرچشمه‌ها، ملاک‌های صدق، توجیه و مرزهای شناخت بشری می‌پردازد.',
    authorAssociation: 'Plato / Descartes / Locke / Hume / Kant',
    iranianTranslators: [
      { translator: 'داریوش آشوری', translation: 'شناخت‌شناسی / معرفت‌شناسی', note: 'در فرهنگ علوم انسانی' },
    ],
  },
  {
    term: 'ontology',
    aliases: ['ontological'],
    standardPersian: 'هستی‌شناسی / وجودشناسی',
    alternativePersian: ['انتولوژی'],
    originLanguage: 'Ancient Greek (ὄντος ontos "of being" + λόγος)',
    rootEtymology: 'Coined in 17th-century philosophy to designate the science of being qua being (Aristotle’s First Philosophy).',
    philosophicalDefinition: 'The branch of metaphysics concerned with the nature of being, existence, fundamental categories of reality, and what kinds of entities exist.',
    philosophicalDefinitionFa: 'بخش بنیادین مابعدالطبیعه که به مطالعه «هستی بما هو هستی»، گونه‌های بنیادین واقعیت، و چیستی وجود می‌پردازد.',
    authorAssociation: 'Aristotle / Martin Heidegger / W.V.O. Quine',
    iranianTranslators: [
      { translator: 'شرف‌الدین خراسانی', translation: 'هستی‌شناسی', note: 'در فلسفه یونان و معاصر' },
    ],
  },
  {
    term: 'metaphysics',
    aliases: ['metaphysical'],
    standardPersian: 'مابعدالطبیعه / متافیزیک',
    alternativePersian: ['فلسفه اولی', 'فراسوی طبیعت'],
    originLanguage: 'Ancient Greek (τὰ μετὰ τὰ φυσικά - "the things after the Physics")',
    rootEtymology: 'Originally an editorial title for Aristotle’s treatises placed after the Physics; came to mean inquiry into ultimate principles beyond empirical nature.',
    philosophicalDefinition: 'The fundamental branch of philosophy investigating the ultimate nature of reality, substance, causality, space, time, identity, and free will.',
    philosophicalDefinitionFa: 'فلسفه اولی؛ پژوهشی درباره اصول نخستین هستی، علیت، جوهر، مکان و زمان، و پرسش از اینکه آیا معرفتی فراسوی تجربه حسی ممکن است یا خیر.',
    authorAssociation: 'Aristotle / Immanuel Kant / René Descartes',
    iranianTranslators: [
      { translator: 'محمدعلی فروغی / شرف‌الدین خراسانی', translation: 'مابعدالطبیعه', note: 'معادل کلاسیک فلسفی' },
    ],
  },
  {
    term: 'empiricism',
    aliases: ['empiricist'],
    standardPersian: 'تجربه‌گرایی / اصالت تجربه',
    alternativePersian: ['امپیریسیسم'],
    originLanguage: 'Ancient Greek (empeiria - "experience")',
    rootEtymology: 'The epistemological thesis that all substantive knowledge of the world originates in sensory experience.',
    philosophicalDefinition: 'Philosophical tradition (Locke, Berkeley, Hume) holding that there are no innate ideas and that sensory experience is the ultimate source and test of knowledge.',
    philosophicalDefinitionFa: 'مکتب معرفت‌شناختی (لاک، بارکلی، هیوم) که معتقد است ذهن در آغاز لوحی سپید است و تمام شناخت ما از جهان از تجربه حسی و مشاهده سرچشمه می‌گیرد.',
    authorAssociation: 'John Locke / George Berkeley / David Hume',
    iranianTranslators: [
      { translator: 'داریوش آشوری', translation: 'تجربه‌گرایی / اصالت تجربه', note: 'در برابر عقل‌گرایی' },
    ],
  },
  {
    term: 'rationalism',
    aliases: ['rationalist'],
    standardPersian: 'عقل‌گرایی / اصالت عقل',
    alternativePersian: ['راسیونالیسم'],
    originLanguage: 'Latin (ratio - "reason")',
    rootEtymology: 'Philosophical orientation privileging innate ideas, clear and distinct rational intuition, and deductive proof over sensory observation.',
    philosophicalDefinition: 'The view (Descartes, Spinoza, Leibniz) that reason—independent of sense perception—is the primary source of substantive knowledge about reality.',
    philosophicalDefinitionFa: 'مکتب فلسفی (دکارت، اسپینوزا، لایبنیتس) که عقل و استنتاج منطقی مستقل از حواس را منبع اصلی و یقینی شناخت حقیقت می‌داند.',
    authorAssociation: 'René Descartes / Baruch Spinoza / G.W.F. Leibniz',
    iranianTranslators: [
      { translator: 'محمدعلی فروغی / کریم مجتهدی', translation: 'عقل‌گرایی / اصالت عقل', note: 'در سیر حکمت در اروپا' },
    ],
  },
  {
    term: 'skepticism',
    aliases: ['scepticism', 'skeptical', 'sceptical'],
    contextualOnly: true,
    standardPersian: 'شکاکیت / شک‌گرایی',
    alternativePersian: ['تردیدگرایی', 'لاادری‌گری فلسفی'],
    originLanguage: 'Ancient Greek (σκέψις skepsis - "inquiry, examination")',
    rootEtymology: 'From "skeptesthai" (to look carefully, examine). Methodological or radical questioning of whether certainty or knowledge is achievable.',
    philosophicalDefinition: 'The philosophical stance questioning the possibility of certain knowledge—either locally (about the external world or induction) or globally, or as a method (Descartes) to discover indubitable truth.',
    philosophicalDefinitionFa: 'رویکردی فلسفی که امکان دستیابی به یقین یا معرفت موجه را به چالش می‌کشد؛ گاه به عنوان شک‌گرایی تام (پیرونی و هیومی) و گاه به عنوان «شک دستوری» برای رسیدن به یقین (دکارت).',
    authorAssociation: 'Pyrrho / René Descartes / David Hume',
    iranianTranslators: [
      { translator: 'منوچهر بزرگمهر', translation: 'شکاکیت', note: 'در ترجمه فلسفه هیوم' },
    ],
  },
  {
    term: 'tabula rasa',
    standardPersian: 'لوح سپید / لوح نانوشته',
    alternativePersian: ['صفحه سفید ذهن'],
    originLanguage: 'Latin ("scraped tablet / blank slate")',
    rootEtymology: 'From Roman wax writing tablets wiped clean before reuse; used by Aristotle, Ibn Sina, and popularized by John Locke.',
    philosophicalDefinition: 'John Locke’s empiricist metaphor for the human mind at birth—void of all innate ideas or characters, waiting to be inscribed solely by sensation and reflection.',
    philosophicalDefinitionFa: 'استعاره معروف جان لاک درباره ذهن انسان در بدو تولد: ذهنی عاری از هرگونه ایده فطری که تمامی محتوای خود را از رهگذر احساس و تأمل تجربی کسب می‌کند.',
    authorAssociation: 'John Locke / Aristotle',
    iranianTranslators: [
      { translator: 'منوچهر بزرگمهر', translation: 'لوح سپید / صفحه نانوشته', note: 'در ترجمه رساله درباره فهم بشر' },
    ],
  },
  {
    term: 'causality',
    aliases: ['causation'],
    contextualOnly: true,
    standardPersian: 'علیّت',
    alternativePersian: ['اصل علیت', 'نسبت علت و معلول'],
    originLanguage: 'Latin (causalitas, from causa "cause")',
    rootEtymology: 'The relation between cause and effect; famously challenged by Hume as mere constant conjunction and defended by Kant as an a priori category.',
    philosophicalDefinition: 'The necessary connection whereby one event or state brings about another—analyzed via Aristotle’s Four Causes, Hume’s skeptical critique, and Kant’s Second Analogy.',
    philosophicalDefinitionFa: 'رابطه ضروری میان علت و معلول؛ از علل چهارگانه ارسطو تا نقد شکاکانه هیوم (تقارن عادتی) و بازسازی کانتی به عنوان مقوله پیشینی فاهمه.',
    authorAssociation: 'Aristotle / David Hume / Immanuel Kant',
    iranianTranslators: [
      { translator: 'داریوش آشوری', translation: 'علیّت', note: 'در فرهنگ علوم انسانی' },
    ],
  },
  {
    term: 'eidos',
    standardPersian: 'ایده / مثل / صورت',
    alternativePersian: ['مُثُل افلاطونی', 'ذات معقول'],
    originLanguage: 'Ancient Greek (εἶδος - "visible form, shape, essence")',
    rootEtymology: 'Derived from the Indo-European root "*weyd-" (to see). In Plato, not a mental concept in the human brain, but an objective transcendent metaphysical reality.',
    philosophicalDefinition: 'Platonic Forms: the non-physical essences of all things, permanent, unchangeable, and knowable only through dialectical reason, of which physical objects are imperfect copies.',
    philosophicalDefinitionFa: 'در فلسفه افلاطون، صورت‌های جاودانه و ازلی که در عالم معقولات جای دارند و اشیاء محسوس جهان مادی تنها سایه‌ها و رونوشت‌های ناقصی از آنها هستند.',
    authorAssociation: 'Plato / Aristotle',
    iranianTranslators: [
      { translator: 'محمدحسن لطفی', translation: 'ایده / مثل', note: 'در دوره کامل آثار افلاطون' },
      { translator: 'رضا کاویانی و محمدحسن لطفی', translation: 'مُثُل (جمع مثال)', note: 'در ترجمه جمهور' },
      { translator: 'داریوش آشوری', translation: 'صورت / ایده', note: 'در فرهنگ فلسفی' },
    ],
    commonPitfall: 'In English, "idea" usually means a psychological thought in someone’s mind. In Plato, an Idea/Form exists independently in reality whether any human thinks it or not.',
  },
  {
    term: 'eudaimonia',
    standardPersian: 'سعادت / بهروزی / شکوفایی انسانی',
    alternativePersian: ['خیر اعلا', 'نیک‌بختی ارسطویی'],
    originLanguage: 'Ancient Greek (εὐδαιμονία - "well-being / good spirit")',
    rootEtymology: 'From "eu" (well, good) + "daimon" (spirit, guardian divinity).',
    philosophicalDefinition: 'The highest human good in Aristotelian ethics, often translated as "flourishing" or "living well", achieved through virtuous activity of the soul in accordance with reason over a complete life.',
    philosophicalDefinitionFa: 'غایت نهایی تمام افعال انسانی در اخلاق ارسطو؛ این مفهوم نه یک لذت گذرا، بلکه «فعالیت نفس در انطباق با فضیلت و عقل در طول یک زندگی کامل» است که امروزه به «شکوفایی انسانی» ترجمه می‌شود.',
    authorAssociation: 'Aristotle',
    iranianTranslators: [
      { translator: 'محمدحسن لطفی', translation: 'سعادت', note: 'در ترجمه اخلاق نیکوماخوس' },
      { translator: 'عزت‌الله فولادوند', translation: 'بهروزی / شکوفایی انسانی', note: 'در شرح اخلاق فضیلت' },
    ],
  },
  {
    term: 'telos',
    standardPersian: 'غایت / هدف نهایی',
    alternativePersian: ['فرجام', 'علت غایی'],
    originLanguage: 'Ancient Greek (τέλος - "end, goal, completion")',
    rootEtymology: 'From the Greek noun for completion or realization of potential.',
    philosophicalDefinition: 'The ultimate purpose, end, or function of a being or process in teleological philosophy.',
    philosophicalDefinitionFa: 'غایت و مقصود نهایی هر شیء که ذات و کمال بالقوه آن شیء را به فعلیت می‌رساند؛ علت چهارم در علل چهارگانه ارسطو.',
    authorAssociation: 'Aristotle / Teleology',
    iranianTranslators: [
      { translator: 'داریوش آشوری', translation: 'غایت / فرجام', note: 'در فرهنگ اصطلاحات' },
      { translator: 'شرف‌الدین خراسانی', translation: 'غایت', note: 'در ترجمه مابعدالطبیعه ارسطو' },
    ],
  },
  {
    term: 'phronesis',
    standardPersian: 'فرونسیس / حکمت عملی',
    alternativePersian: ['فرزانگی عملی', 'تدبیر عقلی'],
    originLanguage: 'Ancient Greek (φρόνησις - "practical wisdom / prudence")',
    rootEtymology: 'Aristotle’s intellectual virtue of deliberating well about what is good and expedient for living well.',
    philosophicalDefinition: 'Practical wisdom in Aristotelian ethics: the cultivated capacity to judge rightly in concrete moral and political situations, distinct from theoretical science (episteme) and craft skill (techne).',
    philosophicalDefinitionFa: 'حکمت عملی یا فرزانگی در اخلاق ارسطو: توانایی تشخیص درست و سنجیده خیر انسانی در موقعیت‌های عینی زندگی، متمایز از دانش نظری و مهارت فنی.',
    authorAssociation: 'Aristotle / Hans-Georg Gadamer',
    iranianTranslators: [
      { translator: 'محمدحسن لطفی', translation: 'فرزانگی / حکمت عملی', note: 'در اخلاق نیکوماخوس' },
    ],
  },
  {
    term: 'aporia',
    aliases: ['aporias', 'aporiai'],
    standardPersian: 'آپوریا / بن‌بست فکری',
    alternativePersian: ['حیرت فلسفی', 'تردید لاینحل'],
    originLanguage: 'Ancient Greek (ἀπορία - "impassable path / perplexity")',
    rootEtymology: 'From "a-" (without) + "poros" (passage/way). Central to early Socratic dialogues and Derridean deconstruction.',
    philosophicalDefinition: 'A state of philosophical perplexity or logical impasse in which plausible arguments lead to mutually incompatible conclusions, often catalyzing deeper inquiry.',
    philosophicalDefinitionFa: 'بن‌بست منطقی یا حیرت عمیق فلسفی؛ وضعیتی که در آن عقل با استدلال‌های هم‌وزن اما متعارض روبه‌رو می‌شود و در مکالمات سقراطی سرآغاز زدودن جهل است.',
    authorAssociation: 'Socrates / Plato / Aristotle / Jacques Derrida',
    iranianTranslators: [
      { translator: 'داریوش آشوری', translation: 'آپوریا / بن‌بست', note: 'در فرهنگ فلسفی' },
    ],
  },
  {
    term: 'logos',
    standardPersian: 'لوگوس / عقل و سخن',
    alternativePersian: ['نظم کیهانی', 'کلمه', 'عقلانیت'],
    originLanguage: 'Ancient Greek (λόγος - "word, reason, account, proportion")',
    rootEtymology: 'From "legein" (to gather, count, speak). Designates rational principle in Heraclitus, Stoicism, and Greek logic.',
    philosophicalDefinition: 'Reason, rational account, discourse, or the underlying rational principle governing the cosmos and human thought.',
    philosophicalDefinitionFa: 'در فلسفه یونان به معنای عقل، گفتار استدلالی، تبیین منطقی و نیز قانون و نظم عقلانی حاکم بر کیهان (به‌ویژه نزد هراکلیتوس و رواقیون).',
    authorAssociation: 'Heraclitus / Plato / Aristotle / Stoics',
    iranianTranslators: [
      { translator: 'شرف‌الدین خراسانی', translation: 'لوگوس / عقل / سخن', note: 'در نخستین فیلسوفان یونان' },
    ],
  },
  {
    term: 'syllogism',
    aliases: ['syllogisms', 'syllogistic'],
    standardPersian: 'قیاس (منطقی)',
    alternativePersian: ['قیاس ارسطویی'],
    originLanguage: 'Ancient Greek (συλλογισμός - "reckoning together / deduction")',
    rootEtymology: 'Aristotle’s foundational formal logic structure in Prior Analytics.',
    philosophicalDefinition: 'A deductive argument consisting of two premises (major and minor) sharing a middle term that necessarily yields a valid conclusion.',
    philosophicalDefinitionFa: 'ساختار بنیادین استنتاج در منطق ارسطویی؛ استدلالی مرکب از دو مقدمه (کبری و صغری) که از پیوند آن دو نتیجه‌ای ضروری و منطقی حاصل می‌شود.',
    authorAssociation: 'Aristotle',
    iranianTranslators: [
      { translator: 'محمد خوانساری', translation: 'قیاس', note: 'در منطق صوری' },
    ],
  },
  {
    term: 'monad',
    aliases: ['monads', 'monadology'],
    standardPersian: 'موناد / جوهر فرد',
    alternativePersian: ['جوهر بسیط روحانی'],
    originLanguage: 'Ancient Greek (μονάς - "unit, single")',
    rootEtymology: 'Leibniz’s basic, windowless, non-spatial metaphysical substances composing the universe.',
    philosophicalDefinition: 'In Leibniz’s metaphysics, an indivisible, immaterial, self-active simple substance possessing perception and appetite, mirroring the entire universe in pre-established harmony.',
    philosophicalDefinitionFa: 'در مابعدالطبیعه لایبنیتس، جوهرهای بسیط، غیرمادی و «بی‌پنجره» ای که واحدهای بنیادین هستی‌اند و هر یک بر پایه هماهنگی از پیش مستقر، کل جهان را بازمی‌تاباند.',
    authorAssociation: 'G.W.F. Leibniz',
    iranianTranslators: [
      { translator: 'یحیی مهدوی', translation: 'موناد / جوهر بسیط', note: 'در ترجمه مونادولوژی' },
    ],
  },
  {
    term: 'will to power',
    standardPersian: 'اراده معطوف به قدرت',
    alternativePersian: ['خواست توان', 'اراده قدرت'],
    originLanguage: 'German (der Wille zur Macht)',
    rootEtymology: 'Nietzsche’s dynamic ontological and psychological principle of self-overcoming and value-creation.',
    philosophicalDefinition: 'Nietzsche’s concept of the fundamental driving force of life—not mere political domination, but creative self-overcoming, mastery, and the imposition of form and value.',
    philosophicalDefinitionFa: 'مفهوم محوری نیچه برای توصیف نیروی پویای حیات و فرهنگ؛ نه صرفاً سلطه‌طلبی سیاسی، بلکه فرایند خلاقانه «بر خود چیره شدن»، آفرینش ارزش‌های نو و شکوفایی توانمندی.',
    authorAssociation: 'Friedrich Nietzsche',
    iranianTranslators: [
      { translator: 'داریوش آشوری', translation: 'خواست قدرت / اراده معطوف به قدرت', note: 'در ترجمه و شرح آثار نیچه' },
      { translator: 'مجید شریف', translation: 'اراده معطوف به قدرت', note: 'در ترجمه نیچه' },
    ],
    commonPitfall: 'Nietzsche did not reduce the will to power to brute political tyranny; he emphasized artistic creation and self-mastery.',
  },
  {
    term: 'ubermensch',
    aliases: ['übermensch', 'overman'],
    standardPersian: 'ابرانسان',
    alternativePersian: ['فراانسان', 'برترین انسان'],
    originLanguage: 'German (Übermensch)',
    rootEtymology: 'From "über" (over/beyond) + "Mensch" (human being). Proclaimed by Zarathustra as the creator of new earthly values.',
    philosophicalDefinition: 'Nietzsche’s ideal of a future human type who overcomes nihilism after the "death of God" by affirming earthly life and creating autonomous, life-enhancing values.',
    philosophicalDefinitionFa: 'آرمان نیچه در «چنین گفت زرتشت»؛ انسانی که پس از بحران نیهیلیسم، بر ضعف‌ها و ارزش‌های موروثی غلبه می‌یابد و با آری‌گویی به زمین و زندگی، خالق ارزش‌های نوین خویش می‌شود.',
    authorAssociation: 'Friedrich Nietzsche',
    iranianTranslators: [
      { translator: 'داریوش آشوری', translation: 'ابرانسان', note: 'در چنین گفت زرتشت' },
    ],
  },
  {
    term: 'bad faith',
    aliases: ['mauvaise foi'],
    contextualOnly: true,
    standardPersian: 'سوءنیت / خودفریبی اگزیستانسیال',
    alternativePersian: ['بی‌صداقتی با خویشتن'],
    originLanguage: 'French (mauvaise foi)',
    rootEtymology: 'Sartre’s analysis of how human consciousness denies its own radical freedom by pretending to be a fixed thing.',
    philosophicalDefinition: 'Jean-Paul Sartre’s concept of self-deception in which a free conscious subject denies their freedom and responsibility, acting as if bound by deterministic roles or external necessity.',
    philosophicalDefinitionFa: 'در فلسفه ژان‌-پل سارتر، نوعی خودفریبی که در آن انسانِ آزاد، آزادی و مسئولیت انتخاب خود را انکار می‌کند و وانمود می‌سازد که همچون یک شیء بی‌اراده مقهور نقش یا سرنوشت است.',
    authorAssociation: 'Jean-Paul Sartre / Simone de Beauvoir',
    iranianTranslators: [
      { translator: 'عنایت‌الله شکیباپور / مصطفی رحیمی', translation: 'سوءنیت / خودفریبی', note: 'در هستی و نیستی' },
    ],
  },
  {
    term: 'nihilism',
    aliases: ['nihilist', 'nihilistic'],
    standardPersian: 'نیهیلیسم / هیچ‌انگاری',
    alternativePersian: ['پوچ‌گرایی', 'نیست‌انگاری'],
    originLanguage: 'Latin (nihil - "nothing")',
    rootEtymology: 'Diagnosed by Jacobi, Turgenev, and Nietzsche as the collapse of highest values and transcendent sources of meaning.',
    philosophicalDefinition: 'The philosophical crisis or doctrine holding that traditional moral, metaphysical, and religious values lack objective foundation or intrinsic meaning.',
    philosophicalDefinitionFa: 'بحران یا باوری فلسفی دال بر بی‌اعتباری ارزش‌های متعالی و فقدان معنای عینی و ازپیش‌موجود در هستی، که نیچه آن را پیامد زوال متافیزیک سنتی می‌داند.',
    authorAssociation: 'Friedrich Nietzsche / Martin Heidegger',
    iranianTranslators: [
      { translator: 'داریوش آشوری', translation: 'نیهیلیسم / هیچ‌انگاری', note: 'در فرهنگ علوم انسانی' },
    ],
  },
  {
    term: 'hermeneutics',
    aliases: ['hermeneutic', 'hermeneutical'],
    standardPersian: 'هرمنوتیک / علم تأویل',
    alternativePersian: ['تفسیرشناسی'],
    originLanguage: 'Ancient Greek (ἑρμηνεύειν - "to interpret, translate")',
    rootEtymology: 'Originally text-interpretation theory (Schleiermacher, Dilthey); expanded into ontological understanding of human historicity (Heidegger, Gadamer).',
    philosophicalDefinition: 'The theory and philosophy of interpretation and understanding—examining the hermeneutic circle between part and whole and the fusion of historical horizons.',
    philosophicalDefinitionFa: 'دانش و فلسفه فهم و تأویل متون و پدیدارهای انسانی؛ در فلسفه هایدگر و گادامر به تحلیل چگونگی فهم تاریخی انسان و «امتزاج افق‌ها» می‌پردازد.',
    authorAssociation: 'Friedrich Schleiermacher / Martin Heidegger / Hans-Georg Gadamer',
    iranianTranslators: [
      { translator: 'بابک احمدی', translation: 'هرمنوتیک / علم تأویل', note: 'در ساختار و تأویل متن' },
    ],
  },
  {
    term: 'utilitarianism',
    aliases: ['utilitarian'],
    standardPersian: 'فایده‌گرایی / اصالت سود',
    alternativePersian: ['سودمندی‌گرایی'],
    originLanguage: 'Latin (utilis - "useful")',
    rootEtymology: 'Consequentialist moral framework pioneered by Jeremy Bentham and refined by John Stuart Mill.',
    philosophicalDefinition: 'The normative ethical theory asserting that the morally right action is the one that maximizes overall happiness or utility and minimizes suffering for all affected.',
    philosophicalDefinitionFa: 'نظریه اخلاقی پیامدگرا (بنتام و جان استوارت میل) که معیار درستی عمل را به حداکثر رساندن خوشبختی و سود همگانی و کاستن از رنج می‌داند.',
    authorAssociation: 'Jeremy Bentham / John Stuart Mill',
    iranianTranslators: [
      { translator: 'مرتضی مردیها / عزت‌الله فولادوند', translation: 'فایده‌گرایی', note: 'در ترجمه آثار میل' },
    ],
  },
  {
    term: 'deontology',
    aliases: ['deontological'],
    standardPersian: 'وظیفه‌گرایی',
    alternativePersian: ['اخلاق تکلیف‌محور'],
    originLanguage: 'Ancient Greek (δέον deon "duty, obligation" + λόγος)',
    rootEtymology: 'Ethical approach grounding morality in universal duties and rules rather than outcomes.',
    philosophicalDefinition: 'Ethical theory (paradigmatically Kantian) holding that actions are intrinsically right or wrong based on adherence to moral duty and universalizable maxims rather than consequences.',
    philosophicalDefinitionFa: 'نظریه اخلاقی تکلیف‌مدار که درستی یا نادرستی افعال را نه بر پایه پیامدها، بلکه بر اساس انطباق آنها با وظیفه و قانون عقلی اخلاقی می‌سنجد.',
    authorAssociation: 'Immanuel Kant / W.D. Ross',
    iranianTranslators: [
      { translator: 'داریوش آشوری', translation: 'وظیفه‌گرایی', note: 'در تقابل با غایت‌گرایی و فایده‌گرایی' },
    ],
  },
  {
    term: 'dualism',
    aliases: ['dualist', 'dualistic'],
    contextualOnly: true,
    standardPersian: 'ثنویت / دوگانه‌انگاری',
    alternativePersian: ['دوگانگی ذهن و جسم'],
    originLanguage: 'Latin (dualis - "containing two")',
    rootEtymology: 'Division of reality or human nature into two irreducible principles or substances.',
    philosophicalDefinition: 'The metaphysical view—most famously Descartes’ mind-body dualism—that reality comprises two fundamentally distinct and irreducible kinds of substance: mental and physical.',
    philosophicalDefinitionFa: 'دیدگاهی متافیزیکی که واقعیت یا انسان را متشکل از دو اصل یا جوهر بنیادین و تحویل‌ناپذیر به هم می‌داند؛ به‌ویژه ثنویت دکارتی میان ذهن (نفس) و بدن (ماده).',
    authorAssociation: 'Plato / René Descartes',
    iranianTranslators: [
      { translator: 'محمدعلی فروغی / داریوش آشوری', translation: 'ثنویت / دوگانه‌انگاری', note: 'در فلسفه ذهن و دکارت' },
    ],
  },
  {
    term: 'idealism',
    aliases: ['idealist', 'idealistic'],
    contextualOnly: true,
    standardPersian: 'ایده‌آلیسم / اصالت تصور',
    alternativePersian: ['انگاره‌گرایی'],
    originLanguage: 'Greek (idea) + -ism',
    rootEtymology: 'Family of philosophies ranging from Berkeley’s subjective idealism and Kant’s transcendental idealism to Hegel’s absolute idealism.',
    philosophicalDefinition: 'The philosophical view that reality as we can know it—or reality itself—is fundamentally constituted by or inseparable from mind, ideas, forms, or consciousness.',
    philosophicalDefinitionFa: 'مکتبی فلسفی با شاخه‌های گوناگون (از ایده‌آلیسم استعلایی کانت تا ایده‌آلیسم مطلق هگل) که نقش ذهن، آگاهی یا صورت‌های عقلانی را در قوام‌بخشی به واقعیت یا شناخت بنیادین می‌داند.',
    authorAssociation: 'Plato / George Berkeley / Immanuel Kant / G.W.F. Hegel',
    iranianTranslators: [
      { translator: 'کریم مجتهدی / داریوش آشوری', translation: 'ایده‌آلیسم', note: 'در فلسفه جدید اروپا' },
    ],
  },
  {
    term: 'solipsism',
    aliases: ['solipsist', 'solipsistic'],
    standardPersian: 'سولیپسیسم / خودتنهاانگاری',
    alternativePersian: ['انحصارگرایی به نفس'],
    originLanguage: 'Latin (solus "alone" + ipse "self")',
    rootEtymology: 'The extreme epistemic or metaphysical consequence of doubting everything external to one’s own consciousness.',
    philosophicalDefinition: 'The philosophical position or skeptical predicament that only one’s own mind is certain to exist and that everything outside it cannot be known with certainty.',
    philosophicalDefinitionFa: 'موضع یا معضل معرفت‌شناختی‌ای که مدعی است تنها وجودِ ذهن و آگاهیِ خودِ شخص یقینی است و نمی‌توان به وجود جهان بیرون یا اذهان دیگر یقین داشت.',
    authorAssociation: 'René Descartes (dialectical foil) / Ludwig Wittgenstein',
    iranianTranslators: [
      { translator: 'داریوش آشوری', translation: 'خودتنهاانگاری / سولیپسیسم', note: 'در فرهنگ علوم انسانی' },
    ],
  },
  {
    term: 'ergon',
    standardPersian: 'ارگون / کارکرد ویژه',
    alternativePersian: ['خویشکاری انسان'],
    originLanguage: 'Ancient Greek (ἔργον - "work, function, task")',
    rootEtymology: 'Central to Aristotle’s Function Argument in Book I of the Nicomachean Ethics.',
    philosophicalDefinition: 'Aristotle’s term for the characteristic work, purpose, or activity proper to a thing—for humans, rational activity of the soul in accordance with virtue.',
    philosophicalDefinitionFa: 'در اخلاق ارسطو به معنای کارکرد ویژه و ذاتی هر موجود؛ کارکرد ویژه انسان که او را از گیاهان و جانوران متمایز می‌سازد، فعالیت عقلانی نفس مطابق با فضیلت است.',
    authorAssociation: 'Aristotle',
    iranianTranslators: [
      { translator: 'محمدحسن لطفی', translation: 'کارکرد / خویشکاری', note: 'در اخلاق نیکوماخوس' },
    ],
  },
  {
    term: 'deduction',
    aliases: ['deductive', 'deduce'],
    contextualOnly: true,
    standardPersian: 'استنتاج / قیاس منطقی',
    alternativePersian: ['برهان استنتاجی', 'قیاس صوری'],
    originLanguage: 'Latin (deductio - "leading down from") / Ancient Greek (syllogismos)',
    rootEtymology: 'From Latin "de-" (down from) + "ducere" (to lead). Codified by Aristotle in the Prior Analytics and rebuilt in modern formal logic by Frege and Russell.',
    philosophicalDefinition: 'A mode of logical inference in which the truth of the premises guarantees the truth of the conclusion—moving by necessity from general axioms or principles to valid consequences.',
    philosophicalDefinitionFa: 'شیوه‌ای از استدلال منطقی و ریاضی که در آن صدق مقدمات به‌طور ضروری صدق نتیجه را تضمین می‌کند؛ از قیاس ارسطویی تا منطق نمادین معاصر، ستون استوار برهان‌های پیشینی و فلسفی است.',
    authorAssociation: 'Aristotle / René Descartes / Gottlob Frege / Timothy Williamson',
    iranianTranslators: [
      { translator: 'محمد خوانساری', translation: 'قیاس / استنتاج', note: 'در منطق صوری' },
      { translator: 'داریوش آشوری', translation: 'استنتاج / قیاس', note: 'در تقابل با استقرا (Induction)' },
    ],
    commonPitfall: 'Deductive validity guarantees truth preservation (if premises are true, conclusion must be true), not that the starting premises themselves are proven.',
  },
  {
    term: 'induction',
    aliases: ['inductive'],
    contextualOnly: true,
    standardPersian: 'استقرا',
    alternativePersian: ['استنتاج استقرایی', 'تعمیم تجربی'],
    originLanguage: 'Latin (inductio) / Ancient Greek (epagoge)',
    rootEtymology: 'From Latin "in-" (into) + "ducere" (to lead): leading from particular observed instances to a general law. Famously problematized by David Hume.',
    philosophicalDefinition: 'Non-deductive inference from observed particular cases to general principles or future predictions—central to empirical science yet famously lacking deductive certainty (Hume’s Problem of Induction).',
    philosophicalDefinitionFa: 'استدلال از جزئیاتِ مشاهده‌شده به سوی یک قانون کلی؛ زیربنای علوم تجربی که دیوید هیوم با طرح «مسئله استقرا» نشان داد توجیه منطقی و یقینی آن ساده نیست.',
    authorAssociation: 'Aristotle / Francis Bacon / David Hume / Karl Popper',
    iranianTranslators: [
      { translator: 'داریوش آشوری', translation: 'استقرا', note: 'در تقابل با قیاس / استنتاج' },
      { translator: 'منوچهر بزرگمهر', translation: 'استقرا', note: 'در فلسفه علم و هیوم' },
    ],
  },
  {
    term: 'abduction',
    aliases: ['abductive'],
    contextualOnly: true,
    standardPersian: 'قیاس ربایشی / استنتاج بهترین تبیین',
    alternativePersian: ['ابداکشن', 'استنتاج تبیینی'],
    originLanguage: 'Latin (abductio) — coined in logic by Charles Sanders Peirce',
    rootEtymology: 'Introduced by American pragmatist Charles Sanders Peirce (adapting Aristotle’s apagoge) as the third fundamental mode of inference alongside deduction and induction.',
    philosophicalDefinition: 'Inference to the Best Explanation (IBE): reasoning from surprising observations to the hypothesis that, if true, would best explain them—widely argued to underpin both natural science and contemporary philosophical method.',
    philosophicalDefinitionFa: '«استنتاج بهترین تبیین» یا قیاس ربایشی که نخستین بار چارلز سندرز پیرس آن را در کنار استنتاج و استقرا مطرح کرد: انتخاب فرضیه‌ای که پدیده‌های مشاهده‌شده را بهتر و منسجم‌تر از رقیبان تبیین می‌کند.',
    authorAssociation: 'Charles Sanders Peirce / Gilbert Harman / Timothy Williamson',
    iranianTranslators: [
      { translator: 'سعید زیباکلام / شاپور اعتماد', translation: 'استنتاج بهترین تبیین / ربایش', note: 'در فلسفه علم معاصر' },
    ],
  },
  {
    term: 'infinite regress',
    aliases: ['infinite regresses'],
    standardPersian: 'تسلسل بی‌نهایت / تسلسل باطل',
    alternativePersian: ['دور و تسلسل'],
    originLanguage: 'Latin (regressus ad infinitum) / Ancient Greek (ep’ apeiron)',
    rootEtymology: 'Dating back to Aristotle’s Posterior Analytics and Plato’s Third Man Argument, showing that a chain of justification requiring an endless prior step can never get started.',
    philosophicalDefinition: 'A sequence of propositions, causes, or justifications in which each step depends on an earlier step without ever reaching a foundational stopping point—often invoked as a refutation (reductio) of a philosophical theory.',
    philosophicalDefinitionFa: 'زنجیره‌ای بی‌پایان از توجیهات یا علل که در آن هر حلقه نیازمند حلقه پیشین است و به هیچ مبنای نخستینی نمی‌رسد؛ در فلسفه کلاسیک و تحلیلی (از افلاطون و ارسطو تا معرفت‌شناسی معاصر) یکی از اصلی‌ترین برهان‌های نقض به شمار می‌رود.',
    authorAssociation: 'Plato / Aristotle / Sextus Empiricus / Agrippa’s Trilemma',
    iranianTranslators: [
      { translator: 'محمد خوانساری / شرف‌الدین خراسانی', translation: 'تسلسل (بی‌نهایت)', note: 'در منطق و مابعدالطبیعه' },
    ],
  },
  {
    term: 'first principles',
    aliases: ['first principle', 'arche', 'archē'],
    contextualOnly: true,
    standardPersian: 'مبادی اولیه / اصول نخستین',
    alternativePersian: ['اصول بدیهی', 'ارکان بنیادین (Arche)'],
    originLanguage: 'Ancient Greek (ἀρχή archē / ἀρχαί archai)',
    rootEtymology: 'From Greek "arche" (beginning, origin, foundational principle). Aristotle argued in the Posterior Analytics that demonstration cannot go back infinitely and must rest on undemonstrated first principles.',
    philosophicalDefinition: 'Fundamental, self-evident, or foundational axioms from which all further deductive theorems or metaphysical explanations proceed without themselves being derived from prior proofs.',
    philosophicalDefinitionFa: 'اصول بنیادین و آغازینی که همه استنتاج‌ها و براهین علمی و فلسفی بر پایه آنها بنا می‌شوند اما خودشان نیازمند برهان پیشین نیستند (از مفهوم «آرخه» نزد پیشاسقراطیان و ارسطو تا بدیهیات دکارت).',
    authorAssociation: 'Aristotle / René Descartes / Euclid',
    iranianTranslators: [
      { translator: 'شرف‌الدین خراسانی', translation: 'مبادی اولیه / اصول نخستین', note: 'در مابعدالطبیعه ارسطو' },
    ],
  },
  {
    term: 'philosophical method',
    aliases: ['method', 'methodology'],
    contextualOnly: true,
    standardPersian: 'روش فلسفی / منهج',
    alternativePersian: ['روش‌شناسی فلسفی', 'متد'],
    originLanguage: 'Ancient Greek (μέθοδος methodos — "pursuit / way of inquiry")',
    rootEtymology: 'From Greek "meta-" (after, in pursuit of) + "hodos" (way, path). Shaped across Plato’s dialectic, Descartes’ Discourse on the Method (1637), Kant’s transcendental method, and modern analytic philosophy.',
    philosophicalDefinition: 'The disciplined ways of reasoning, conceptual analysis, thought experimentation, and theory-building through which philosophy investigates fundamental questions alongside logic, mathematics, and the natural sciences.',
    philosophicalDefinitionFa: 'شیوه و رهیافت منظمِ استدلال، تحلیل مفهومی، آزمایش فکری و نظریه‌پردازی در فلسفه؛ از دیالکتیک افلاطونی و «گفتار در روش» دکارت تا روش‌شناسی معاصرِ فلسفه تحلیلی و پیوند آن با علوم طبیعی و منطق.',
    authorAssociation: 'Plato / René Descartes / Immanuel Kant / Timothy Williamson',
    iranianTranslators: [
      { translator: 'محمدعلی فروغی', translation: 'روش (متد)', note: 'در ترجمه «سیر حکمت در اروپا» و دکارت' },
      { translator: 'داریوش آشوری', translation: 'روش / روش‌شناسی', note: 'در متون فلسفه معاصر' },
    ],
    commonPitfall: 'Philosophical method is not a single fixed algorithm; it combines deductive rigor, abductive theory comparison, and critical examination of shared assumptions.',
  },
  {
    term: 'thought experiment',
    aliases: ['thought experiments'],
    standardPersian: 'آزمایش فکری',
    alternativePersian: ['آزمون ذهنی'],
    originLanguage: 'German (Gedankenexperiment — Hans Christian Ørsted / Ernst Mach)',
    rootEtymology: 'Term popularized by Ernst Mach in physics and philosophy for testing concepts via carefully constructed imaginary scenarios (from Plato’s Ring of Gyges and Descartes’ Evil Demon to Gettier cases).',
    philosophicalDefinition: 'A structured imaginary scenario designed to test philosophical theories, intuitions, or modal claims without conducting an empirical laboratory experiment.',
    philosophicalDefinitionFa: 'سناریویی خیالی اما دقیق در فلسفه و فیزیک برای آزمودن مرزهای مفاهیم و نظریه‌ها (همچون اهریمن فریبکار دکارت، اتاق چینی سرل، یا مثال‌های گتیه).',
    authorAssociation: 'Plato / René Descartes / Ernst Mach / Hilary Putnam',
    iranianTranslators: [
      { translator: 'داریوش آشوری / شاپور اعتماد', translation: 'آزمایش فکری', note: 'در فلسفه علم و ذهن' },
    ],
  },
  {
    term: 'falsifiability',
    aliases: ['falsifiable'],
    standardPersian: 'ابطال‌پذیری',
    alternativePersian: ['خطاپذیری تجربی'],
    originLanguage: 'Karl Popper (Falsifizierbarkeit)',
    rootEtymology: 'Formulated by Karl Popper in The Logic of Scientific Discovery (1934) as the demarcation criterion between science and non-science.',
    philosophicalDefinition: 'Karl Popper’s criterion that a theory is genuinely scientific only if it makes risky empirical predictions that could, in principle, be refuted by observation.',
    philosophicalDefinitionFa: 'معیار کارل پوپر برای تفکیک علم از شبه‌علم: یک نظریه تنها زمانی علمی است که بتوان پیش‌بینی‌های آن را به محک آزمون گذاشت و در صورت نادرستی، ابطال‌پذیر باشد.',
    authorAssociation: 'Karl Popper',
    iranianTranslators: [
      { translator: 'احمد آرام / سروش', translation: 'ابطال‌پذیری', note: 'در منطق اکتشاف علمی پوپر' },
    ],
  },
  {
    term: 'counterexample',
    aliases: ['counterexamples'],
    standardPersian: 'مثال نقض',
    alternativePersian: ['نمونه متعارض'],
    originLanguage: 'Formal Logic & Analytic Philosophy (elenchus)',
    rootEtymology: 'Rooted in Socratic refutation (elenchus) and formal logic: a single concrete or possible case satisfying a theory’s conditions while violating its conclusion.',
    philosophicalDefinition: 'A specific actual or hypothetical case that refutes a universal philosophical definition or claim (e.g., Edmund Gettier’s counterexamples to "knowledge as justified true belief").',
    philosophicalDefinitionFa: 'نمونه‌ای عینی یا فرضی که شرط‌های یک تعریف یا ادعای کلی فلسفی را برآورده می‌کند اما نتیجه آن را نقض می‌نماید و بدین ترتیب کلیت نظریه را فرو می‌ریزد.',
    authorAssociation: 'Socrates / Edmund Gettier / Timothy Williamson',
    iranianTranslators: [
      { translator: 'داریوش آشوری', translation: 'مثال نقض', note: 'در منطق و فلسفه تحلیلی' },
    ],
  },
];

// Common English function/everyday words that must NEVER trigger standalone single-word matches
const STOP_WORDS = new Set([
  'a', 'an', 'the', 'in', 'on', 'at', 'to', 'of', 'it', 'is', 'be', 'as', 'by', 'or', 'and',
  'for', 'are', 'was', 'were', 'been', 'being', 'from', 'that', 'this', 'these', 'those',
  'with', 'without', 'but', 'not', 'all', 'any', 'some', 'one', 'two', 'can', 'may', 'might',
  'must', 'shall', 'should', 'would', 'could', 'will', 'do', 'does', 'did', 'have', 'has',
  'had', 'so', 'if', 'than', 'then', 'us', 'we', 'me', 'my', 'our', 'you', 'your', 'he',
  'his', 'she', 'her', 'they', 'them', 'their', 'its', 'no', 'nor', 'such', 'only', 'also',
  'even', 'more', 'most', 'very', 'just', 'into', 'onto', 'upon', 'about', 'over', 'under',
  'between', 'through', 'during', 'before', 'after', 'above', 'below', 'up', 'down', 'out',
  'off', 'how', 'what', 'when', 'where', 'which', 'who', 'whom', 'whose', 'why', 'way',
  'man', 'men', 'thing', 'things', 'make', 'made', 'take', 'taken', 'give', 'given', 'see',
  'seen', 'say', 'said', 'know', 'known', 'own', 'other', 'another', 'same', 'certain',
  'certainly', 'therefore', 'however', 'least', 'at', 'far', 'still', 'yet', 'now', 'here',
  'there', 'many', 'much', 'little', 'few', 'first', 'last', 'new', 'old', 'good', 'great',
  'part', 'mode', 'means', 'manner', 'order', 'place', 'places', 'time', 'times', 'life',
]);

export function normalizeConceptKey(input: string): string {
  return input
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/['’]s\b/g, '')
    .replace(/[-–—/]+/g, ' ')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function getSingleWordCandidates(word: string): string[] {
  const candidates = [word];
  if (word.length <= 3) return candidates;

  if (word.endsWith('ies') && word.length > 4) {
    candidates.push(word.slice(0, -3) + 'y');
  }
  if (word.endsWith('es') && word.length > 4) {
    candidates.push(word.slice(0, -2));
  }
  if (word.endsWith('s') && !word.endsWith('ss') && !word.endsWith('us') && !word.endsWith('is')) {
    candidates.push(word.slice(0, -1));
  }
  return candidates;
}

const STATIC_GLOSSARY_MAP = new Map<string, PhilosophicalTerm>();
let STATIC_MAX_TOKENS = 1;

for (const item of PHILOSOPHICAL_GLOSSARY) {
  const keys = [item.term, ...(item.aliases || [])];
  for (const k of keys) {
    const norm = normalizeConceptKey(k);
    if (!norm) continue;
    if (!STATIC_GLOSSARY_MAP.has(norm)) {
      STATIC_GLOSSARY_MAP.set(norm, item);
    }
    const tokenCount = norm.split(' ').length;
    if (tokenCount > STATIC_MAX_TOKENS) {
      STATIC_MAX_TOKENS = tokenCount;
    }
  }
}

export function findGlossaryTerm(phraseOrWord: string): PhilosophicalTerm | undefined {
  const norm = normalizeConceptKey(phraseOrWord);
  if (!norm || /^\d+$/.test(norm)) return undefined;

  const isSingleWord = !norm.includes(' ');
  if (isSingleWord && (norm.length < 3 || STOP_WORDS.has(norm))) {
    return undefined;
  }

  const directMatch = STATIC_GLOSSARY_MAP.get(norm);
  if (directMatch) return directMatch;

  if (isSingleWord) {
    for (const candidate of getSingleWordCandidates(norm)) {
      if (STOP_WORDS.has(candidate)) continue;
      const found = STATIC_GLOSSARY_MAP.get(candidate);
      if (found) return found;
    }
  }

  return undefined;
}

export interface ConceptMatchCandidate {
  term: string;
  fa?: string;
  contextNote?: string;
  glossaryTerm?: PhilosophicalTerm;
}

export interface SentenceSegment {
  text: string;
  matchedConcept?: ConceptMatchCandidate;
}

interface TextToken {
  raw: string;
  norm: string;
  start: number;
  end: number;
}

export function segmentSentenceWithConcepts(
  sentence: string,
  dynamicTerms: ParagraphKeyTerm[] = []
): SentenceSegment[] {
  if (!sentence) return [];

  const candidateMap = new Map<string, ConceptMatchCandidate>();
  let maxPhraseTokens = STATIC_MAX_TOKENS;

  for (const [key, item] of STATIC_GLOSSARY_MAP.entries()) {
    if (item.contextualOnly) continue;
    candidateMap.set(key, {
      term: item.term,
      fa: item.standardPersian,
      glossaryTerm: item,
    });
  }

  for (const dt of dynamicTerms) {
    if (!dt?.term) continue;
    const norm = normalizeConceptKey(dt.term);
    if (!norm || /^\d+$/.test(norm)) continue;

    const words = norm.split(' ');
    if (words.length === 1 && (norm.length < 3 || STOP_WORDS.has(norm))) {
      continue;
    }
    if (words.length > maxPhraseTokens) {
      maxPhraseTokens = words.length;
    }

    const staticMatch = findGlossaryTerm(dt.term);
    const existing = candidateMap.get(norm);

    if (staticMatch) {
      const candidate: ConceptMatchCandidate = {
        term: staticMatch.term,
        fa: dt.fa || staticMatch.standardPersian,
        contextNote: dt.contextNote,
        glossaryTerm: staticMatch,
      };
      candidateMap.set(norm, candidate);
      // Also register all aliases (e.g. intuitions / phenomena) when verified for this paragraph
      for (const aliasKey of [staticMatch.term, ...(staticMatch.aliases || [])]) {
        const aliasNorm = normalizeConceptKey(aliasKey);
        if (!aliasNorm) continue;
        const aliasTokens = aliasNorm.split(' ').length;
        if (aliasTokens > maxPhraseTokens) maxPhraseTokens = aliasTokens;
        if (!candidateMap.has(aliasNorm)) {
          candidateMap.set(aliasNorm, candidate);
        }
      }
    } else if (!existing) {
      candidateMap.set(norm, {
        term: dt.term.trim(),
        fa: dt.fa?.trim() || undefined,
        contextNote: dt.contextNote?.trim() || undefined,
      });
    } else {
      candidateMap.set(norm, {
        ...existing,
        fa: existing.fa || dt.fa,
        contextNote: existing.contextNote || dt.contextNote,
      });
    }
  }

  // Extract word tokens with exact character offsets
  const tokens: TextToken[] = [];
  const tokenRegex = /[\p{L}\p{N}]+(?:['’][\p{L}]+)?/gu;
  let m: RegExpExecArray | null;
  while ((m = tokenRegex.exec(sentence)) !== null) {
    const raw = m[0];
    const norm = normalizeConceptKey(raw);
    if (!norm) continue;
    tokens.push({
      raw,
      norm,
      start: m.index,
      end: m.index + raw.length,
    });
  }

  if (tokens.length === 0) {
    return [{ text: sentence }];
  }

  const segments: SentenceSegment[] = [];
  let cursor = 0;
  let i = 0;

  while (i < tokens.length) {
    let matchedLen = 0;
    let matchedConcept: ConceptMatchCandidate | undefined;

    const maxTry = Math.min(maxPhraseTokens, tokens.length - i);
    for (let len = maxTry; len >= 1; len--) {
      // Ensure adjacent tokens in a multi-word match are only separated by spaces/hyphens (never commas or periods)
      if (len > 1) {
        let validBoundary = true;
        for (let k = i; k < i + len - 1; k++) {
          const between = sentence.slice(tokens[k].end, tokens[k + 1].start);
          if (!/^[\s\-\u2013\u2014]+$/.test(between)) {
            validBoundary = false;
            break;
          }
        }
        if (!validBoundary) continue;
      }

      const slice = tokens.slice(i, i + len);
      const phraseNorm = slice.map((t) => t.norm).join(' ');

      if (len === 1) {
        const single = slice[0].norm;
        if (single.length < 3 || /^\d+$/.test(single) || STOP_WORDS.has(single)) {
          continue;
        }
        let hit = candidateMap.get(single);
        if (!hit) {
          for (const variant of getSingleWordCandidates(single)) {
            if (STOP_WORDS.has(variant)) continue;
            hit = candidateMap.get(variant);
            if (hit) break;
          }
        }
        if (hit) {
          matchedLen = 1;
          matchedConcept = hit;
          break;
        }
      } else {
        const hit = candidateMap.get(phraseNorm);
        if (hit) {
          matchedLen = len;
          matchedConcept = hit;
          break;
        }
      }
    }

    if (matchedLen > 0 && matchedConcept) {
      const spanStart = tokens[i].start;
      const spanEnd = tokens[i + matchedLen - 1].end;
      if (spanStart > cursor) {
        segments.push({ text: sentence.slice(cursor, spanStart) });
      }
      segments.push({
        text: sentence.slice(spanStart, spanEnd),
        matchedConcept,
      });
      cursor = spanEnd;
      i += matchedLen;
    } else {
      i += 1;
    }
  }

  if (cursor < sentence.length) {
    segments.push({ text: sentence.slice(cursor) });
  }

  return segments;
}
