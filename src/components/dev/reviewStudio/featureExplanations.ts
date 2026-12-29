import type { LocalizedText, VerbId } from './types';

export interface FeatureExplanation {
  problem: LocalizedText;
  howItSolves: LocalizedText;
}

export const FEATURE_EXPLANATIONS: Record<VerbId, FeatureExplanation> = {
  attract: {
    problem: {
      en: 'Most SMEs spend money on boosted posts, word-of-mouth, and flyers without knowing which channel actually brings paying buyers. When ads slow down or the offer message is vague, enquiries dry up and money gets wasted on the wrong channels.',
      fr: 'La plupart des PME dépensent en publicité, flyers et réseaux sociaux sans savoir quel canal ramène vraiment des clients payants. Sans message clair ni suivi par source, le budget part dans le vide.',
      ar: 'معظم المشاريع تنفق على الإعلانات دون معرفة أي قناة تجلب عملاء يدفعون فعلًا. ومع غياب رسالة واضحة وتتبع للمصدر، يُهدر المال وتقل الطلبات.',
    },
    howItSolves: {
      en: 'Tags every link and QR code by channel so you can compare leads, buyers, conversion rate, and real paid CAC side by side. The 10-second clarity test sharpens your promise before you spend on ads, and the referral tracker rewards loyal buyers who bring new ones.',
      fr: 'Chaque lien et QR code est suivi par canal pour comparer prospects, acheteurs, taux de conversion et CAC réel. Le test de clarté 10 secondes affine l’offre avant de payer la pub, et le suivi de parrainage récompense vos meilleurs ambassadeurs.',
      ar: 'يربط كل رابط ورمز QR بقناة محددة لمقارنة الاستفسارات والمبيعات وتكلفة اكتساب العميل بدقة. كما يختبر وضوح العرض في 10 ثوانٍ ويتابع مكافآت الإحالات.',
    },
  },
  price: {
    problem: {
      en: 'Owners often copy competitor prices or give casual discounts without counting labor, overhead, delivery, and silent inflation. As a result, busy sales months can still end with thin margins or loss-making jobs.',
      fr: 'Les prix sont souvent fixés au ressenti ou copiés sur les concurrents, avec des remises accordées sans intégrer main-d’œuvre, frais fixes et inflation. On peut vendre beaucoup et pourtant perdre de l’argent.',
      ar: 'كثيرًا ما تُحدد الأسعار بتقليد المنافسين مع خصومات غير محسوبة دون حساب اليد العاملة والمصاريف الثابتة والتضخم، ما يؤدي إلى خسارة خفية رغم كثرة المبيعات.',
    },
    howItSolves: {
      en: 'Calculates the true unit cost (materials + labor + overhead) and blocks discounts below your 20% margin floor unless a manager enters a PIN and reason. It also tracks discount leakage, loss-making lines, value proof beside the price, and inflation price-review history.',
      fr: 'Calcule le coût réel unitaire (matière + main-d’œuvre + frais fixes) et bloque toute remise sous le seuil de 20% sans PIN manager ni motif. Il expose les pertes sur remises, les articles à perte et l’historique des révisions tarifaires.',
      ar: 'يحسب التكلفة الحقيقية للوحدة ويمنع الخصم تحت حد الهامش 20% إلا برمز مدير وسبب موثق، ويعرض تسرب الخصومات والمنتجات الخاسرة وسجل مراجعة الأسعار.',
    },
  },
  win: {
    problem: {
      en: 'Good leads slip away simply because replies arrive hours late, quotes sit untouched with no follow-up, or staff improvise weak answers when a prospect says "too expensive." Nobody tracks why lost deals walked out.',
      fr: 'Des clients prêts à acheter partent parce que la réponse tarde, que les devis restent sans relance ou que l’équipe n’a pas d’argument face à « trop cher ». Personne ne mesure les causes de perte.',
      ar: 'تضيع فرص بيع جاهزة بسبب تأخر الرد أو عدم متابعة العروض الصامتة أو ضعف الرد على اعتراض «غالي»، دون معرفة الأسباب الحقيقية لخسارة الصفقات.',
    },
    howItSolves: {
      en: 'Flags silent quotes older than 48 hours and queues a structured D+2/D+5/D+10 follow-up cadence. Ready-to-copy objection scripts, top lost-reason bars, and a quick self-book quote link turn more everyday enquiries into closed sales.',
      fr: 'Repère immédiatement les devis silencieux > 48h et planifie les relances J+2/J+5/J+10. Les scripts d’objections, le top 3 des raisons de perte et le lien de réservation rapide transforment plus de demandes en ventes.',
      ar: 'يكشف العروض المتوقفة أكثر من 48 ساعة ويجدول متابعات منتظمة، مع نصوص رد جاهزة على الاعتراضات وأهم أسباب الخسارة ورابط حجز سريع.',
    },
  },
  keep: {
    problem: {
      en: 'Finding a new buyer costs far more than keeping an existing one, yet VIPs silently drift away after 60 days without anyone noticing. Complaints stay buried in WhatsApp messages and unhappy customers post public bad reviews.',
      fr: 'Acquérir un nouveau client coûte bien plus cher que fidéliser, mais les meilleurs clients disparaissent sans alerte. Les réclamations se perdent et les clients mécontents publient des avis négatifs.',
      ar: 'كسب عميل جديد أغلى بكثير من الاحتفاظ بالعميل الحالي، ومع ذلك يختفي كبار العملاء دون تنبيه وتضيع الشكاوى فتتحول إلى تقييمات سلبية.',
    },
    howItSolves: {
      en: 'Ranks your Top 20 VIPs alongside at-risk and dormant buyers so you can launch targeted win-back messages in one click. A complaint lane assigns clear ownership, and the review router sends happy buyers (4–5★) to Google Maps while catching low scores privately.',
      fr: 'Classe vos Top 20 VIP et clients dormants pour lancer des relances ciblées en un clic. Le suivi des réclamations nomme un responsable, et le routeur d’avis oriente les 4–5★ vers Google Maps et capte les notes basses en privé.',
      ar: 'يرتب أفضل 20 عميلًا والمنقطعين لإرسال رسائل استرجاع بضغطة واحدة، مع مسار واضح لمعالجة الشكاوى وموجّه يرسل التقييمات العالية لخرائط جوجل والمنخفضة إليك سرًا.',
    },
  },
  stand_out: {
    problem: {
      en: 'When customers cannot tell why you are different from the shop next door, the only question they ask is "what is your lowest price?" Staff then feel pressured to slash prices just to close.',
      fr: 'Si le client ne voit pas ce qui vous différencie du voisin, il ne négocie que le prix. L’équipe finit par casser les tarifs pour conclure.',
      ar: 'عندما لا يرى العميل فرقك عن المنافس، يسأل فقط عن أقل سعر، فيضطر الفريق لتخفيض الأسعار لإتمام البيع.',
    },
    howItSolves: {
      en: 'Tracks how often you win at full price and compares your pricing against the market benchmark. Your reusable positioning line and "Stop Competing On" guardrails keep quotes and sales conversations anchored on value instead of discounts.',
      fr: 'Mesure vos ventes au plein tarif face à l’écart marché. Votre phrase de positionnement et la liste « On ne se bat pas sur » ancrent vos devis sur la valeur plutôt que sur le rabais.',
      ar: 'يقيس نسبة البيع بالسعر الكامل مقارنة بالسوق، ويثبت جملة تموضع واضحة وقواعد تمنع التنافس على السعر وحده.',
    },
  },
  renew: {
    problem: {
      en: 'Businesses keep selling the same old products long after demand cools, then buy large stock for untested ideas that sit unsold. Seasonal waves like Ramadan or Back-to-School arrive before new bundles are ready.',
      fr: 'Les entreprises vendent les mêmes offres alors que la demande baisse, ou achètent du stock pour des idées non testées. Les pics saisonniers arrivent avant que les offres soient prêtes.',
      ar: 'تستمر المشاريع في بيع نفس العروض رغم تراجع الطلب، أو تشتري مخزونًا لأفكار غير مختبرة، وتفوت المواسم الكبرى دون استعداد.',
    },
    howItSolves: {
      en: 'Monitors your vitality ratio and automatically flags fading items dropping sharply quarter over quarter. A pre-order waitlist test validates demand before you risk capital, backed by a 4-quarter Algerian seasonal refresh calendar.',
      fr: 'Suit la part des nouveautés et alerte sur les articles en chute. Le test par liste d’attente valide la demande avant d’acheter du stock, appuyé par un calendrier saisonnier sur 4 trimestres.',
      ar: 'يراقب نسبة العروض الجديدة ويكشف الأصناف المتراجعة، ويتيح اختبار الفكرة بطلب مسبق قبل شراء المخزون وفق تقويم موسمي سنوي.',
    },
  },
  ship: {
    problem: {
      en: 'In cash-on-delivery e-commerce, every refused parcel silently burns outbound shipping, return fees, and ad spend. Without confirming intent or separating risky wilayas, high gross orders turn into net losses.',
      fr: 'En paiement à la livraison (COD), chaque colis refusé brûle frais d’envoi, pénalité de retour et budget pub. Sans confirmation ni suivi par wilaya, un fort volume peut générer des pertes.',
      ar: 'في الدفع عند الاستلام، كل طرد مرفوض يحرق تكلفة الشحن والمرتجع والإعلان. ودون تأكيد مسبق ومتابعة حسب الولاية، قد تتحول كثرة الطلبات إلى خسارة.',
    },
    howItSolves: {
      en: 'Breaks down COD return rates, delivery time, refusal causes, and exact dinars burned per wilaya. Toggling the pre-dispatch confirmation gate and Stop-Desk fee rule recalculates your net savings and real profit per delivered order live.',
      fr: 'Détaille les taux de retour COD, délais, causes et dinars perdus par wilaya. Activer le filtre de confirmation avant envoi et l’incitation Stop-Desk recalcule en direct les économies et le profit net par colis livré.',
      ar: 'يعرض نسب المرتجعات ووقت التسليم وأسباب الرفض والخسارة بالدينار لكل ولاية، ويحسب فورًا أثر بوابة التأكيد قبل الشحن وخيار الاستلام من المكتب على صافي الربح.',
    },
  },
  diagnose: {
    problem: {
      en: 'Many owners confuse money in the drawer with real profit, mixing personal withdrawals with business expenses and never seeing which leak drains the most cash each month.',
      fr: 'Beaucoup confondent solde en caisse et vrai bénéfice, en mélangeant retraits personnels et charges professionnelles sans identifier les principales fuites.',
      ar: 'يخلط كثير من الملاك بين الرصيد في الصندوق والربح الحقيقي، ومع دمج السحوبات الشخصية بمصاريف العمل تختفي التسربات المالية الكبرى.',
    },
    howItSolves: {
      en: 'Separates true monthly profit from the profit-vs-cash gap, isolates personal owner draws (Compte 455), flags loss-making items and clients, and ranks your Top 5 dinar leaks on a single printable sheet so you fix the biggest drain first.',
      fr: 'Sépare le bénéfice réel du décalage de trésorerie, isole les prélèvements personnels (Compte 455), repère les pertes et classe les 5 plus grosses fuites financières sur une fiche imprimable.',
      ar: 'يفصل الربح الحقيقي عن فجوة السيولة ويعزل السحوبات الشخصية في حساب 455 ويكشف العناصر الخاسرة ويرتب أكبر 5 تسربات بالدينار في صفحة قابلة للطباعة.',
    },
  },
  collect: {
    problem: {
      en: 'Delivering on credit without clear deposits or follow-up turns profitable sales into unpaid receivables. Owners end up paying suppliers and staff today while waiting 45–90 days to get paid themselves.',
      fr: 'Livrer à crédit sans acompte ni relance transforme les ventes en impayés. Le dirigeant paie fournisseurs et salaires immédiatement tout en attendant des semaines pour encaisser.',
      ar: 'البيع بالآجل دون عربون أو متابعة يحوّل المبيعات المربحة إلى ديون متأخرة، فيدفع المالك للموردين والعمال اليوم بينما ينتظر تحصيل أمواله شهورًا.',
    },
    howItSolves: {
      en: 'Measures your cash gap (DSO − DPO) and groups overdue debt into 30/60/90+ day buckets. A configurable deposit gate, automatic credit-hold flag on late accounts, and D-3 to D+30 escalation ladder turn stuck invoices back into cash.',
      fr: 'Mesure le décalage (DSO − DPO) et répartit les impayés par tranche 30/60/90+ jours. Le seuil d’acompte, l’alerte blocage crédit et l’échelle de relance J-3 à J+30 accélèrent les encaissements.',
      ar: 'يقيس فجوة السيولة ويصنّف الديون المتأخرة إلى 30 و60 و90 يومًا فأكثر، مع قاعدة عربون وتنبيه إيقاف الائتمان وسلم تحصيل تدريجي.',
    },
  },
  buy: {
    problem: {
      en: 'Buying by gut feeling locks scarce cash into dead stock that sits on shelves for months, risks expiry write-offs, leaves bestsellers out of stock, and traps you with a single supplier who keeps raising prices.',
      fr: 'Commander au feeling immobilise la trésorerie en stock mort, crée des pertes par péremption, provoque des ruptures sur les best-sellers et expose au fournisseur unique.',
      ar: 'الشراء بالتخمين يجمّد السيولة في مخزون راكد أو منتهي الصلاحية، ويسبب نفاد الأصناف الأكثر طلبًا، ويرهنك بمورد واحد يرفع أسعاره باستمرار.',
    },
    howItSolves: {
      en: 'Shows total cash sitting on shelf (DIO), dead stock older than 90 days, single-source risk, and supplier price drift. Formula-driven reorder points, backup supplier slots, and a 1-click slow-stock liquidation prompt keep inventory lean.',
      fr: 'Affiche le cash immobilisé (DIO), le stock mort > 90j, la dépendance fournisseur unique et la dérive des prix. Les seuils de réappro calculés, les doublures et l’alerte liquidation gardent un stock sain.',
      ar: 'يعرض السيولة المجمدة والمخزون الراكد وخطر المورد الواحد وتغير الأسعار، ويحسب نقطة إعادة الطلب تلقائيًا مع اقتراح تصفية المخزون البطيء.',
    },
  },
  budget: {
    problem: {
      en: 'Even profitable businesses suddenly run out of cash when rent, payroll, G50 taxes, and supplier bills hit in the same week while courier remittances arrive 7–14 days late.',
      fr: 'Même une entreprise rentable peut manquer de cash quand loyer, salaires, G50 et fournisseurs tombent la même semaine alors que les encaissements transporteurs ont 7 à 14 jours de retard.',
      ar: 'حتى المشاريع المربحة قد تنفد سيولتها فجأة عند تزامن الإيجار والرواتب والضرائب مع تأخر تحويلات شركات التوصيل لأسبوع أو أسبوعين.',
    },
    howItSolves: {
      en: 'Calculates your true monthly break-even including a planned owner salary, cash runway in months, and bad-month buffer. The 12-week forecast models remittance lags (J+0/J+7/J+14) and highlights cash-shortage weeks in red before they happen.',
      fr: 'Calcule le point mort mensuel incluant votre salaire dirigeant, l’autonomie et la réserve. Le prévisionnel 12 semaines simule les délais d’encaissement (J+0/J+7/J+14) et alerte en rouge avant tout creux.',
      ar: 'يحسب نقطة التعادل الشهرية شاملة راتب المالك وعمر السيولة، ويعرض توقعًا لـ 12 أسبوعًا يراعي تأخر التحصيل ويلوّن أسابيع العجز بالأحمر مبكرًا.',
    },
  },
  guard: {
    problem: {
      en: 'When staff can see expected cash totals before counting, grant unapproved voids, or both create orders and count deliveries, small daily theft and silent shrinkage go unnoticed for months.',
      fr: 'Si le caissier voit le montant attendu avant de compter, peut annuler librement ou cumuler achat et réception, les écarts de caisse et la démarque passent inaperçus pendant des mois.',
      ar: 'عندما يرى الموظف الرصيد المتوقع قبل العد أو يلغي الفواتير دون موافقة أو يجمع بين الشراء والاستلام، تستمر الفروقات والسرقات الصغيرة دون اكتشاف.',
    },
    howItSolves: {
      en: 'Uses a true Blind Cash Count that starts at zero and hides the expected amount until submitted, requiring a reason and supervisor PIN for variances. Maker-checker rules and a rotating 4-week cycle-count calendar close internal leaks.',
      fr: 'Impose un comptage à l’aveugle démarrant à zéro (attendu masqué jusqu’à validation) avec PIN et motif en cas d’écart. Les règles de double validation et l’inventaire tournant bloquent les fuites.',
      ar: 'يفرض جردًا أعمى للصندوق يبدأ من صفر ويُخفي المبلغ المتوقع حتى الإرسال مع رمز مشرف للفروقات، مدعومًا بقواعد اعتماد مزدوج وجدول جرد دوري.',
    },
  },
  negotiate: {
    problem: {
      en: 'Supplier terms and leases auto-renew for years with zero renegotiation. Without spend history, late-delivery stats, or backup quotes in hand, the owner enters meetings with zero leverage.',
      fr: 'Les tarifs fournisseurs et baux se reconduisent sans renégociation. Sans historique d’achats, taux de retard ni devis concurrents, le dirigeant n’a aucun levier.',
      ar: 'تتجدد عقود الموردين والإيجار تلقائيًا دون تفاوض، ويدخل المالك الاجتماع بلا أرقام إنفاق أو نسب تأخير أو عروض بديلة.',
    },
    howItSolves: {
      en: 'Tracks review age, DPO vs DSO balance, renewal countdowns, and backup coverage. One click generates a printable Supplier Negotiation Brief with 12-month spend, drift %, target terms, and a standard payment-terms checklist.',
      fr: 'Suit l’ancienneté des revues, le ratio DPO/DSO, les échéances et doublures. Un clic génère une fiche de négociation imprimable avec volume annuel, dérive tarifaire et checklist de conditions.',
      ar: 'يراقب تاريخ آخر مراجعة ومواعيد التجديد والبدائل، ويولّد ملخص تفاوض قابلًا للطباعة مدعومًا بقائمة شروط الدفع القياسية.',
    },
  },
  fund: {
    problem: {
      en: 'Borrowing money to patch an operating cash leak only multiplies debt. When real growth opportunities arise, missing tax filings or balance sheets delay bank, NESDA, ANGEM, or CNAC approvals.',
      fr: 'Emprunter pour combler un déficit aggrave la dette. À l’inverse, quand un projet est rentable, des pièces manquantes bloquent les dossiers bancaires, NESDA, ANGEM ou CNAC.',
      ar: 'الاقتراض لسد عجز تشغيلي يضاعف الديون، كما أن نقص الوثائق يؤخر تمويل التوسع الحقيقي لدى البنوك أو هيئات الدعم.',
    },
    howItSolves: {
      en: 'Separates profitable asset investments from gap-covering debt, computes working capital needed for +20% growth, CapEx payback, and DSCR, and scores your Algeria financing dossier readiness item by item.',
      fr: 'Distingue investissement productif et emprunt de survie, calcule le BFR (+20%), le délai de retour et le DSCR, et mesure la complétude du dossier de financement Algérie.',
      ar: 'يميز بين تمويل النمو وسد العجز ويحسب رأس المال العامل وفترة الاسترداد وتغطية القرض، مع قائمة جاهزية ملف التمويل.',
    },
  },
  reorganise: {
    problem: {
      en: 'When roles are blurry, work stalls at the same bottleneck, mistakes repeat, and one person quitting or getting sick stops the entire business.',
      fr: 'Quand les rôles sont flous, les dossiers bloquent aux mêmes étapes, les erreurs se répètent et l’absence d’une seule personne paralyse l’activité.',
      ar: 'عندما تتداخل الأدوار يتوقف العمل عند نفس النقطة وتتكرر الأخطاء، ويكفي غياب شخص واحد لتعطيل المشروع كله.',
    },
    howItSolves: {
      en: 'Surfaces bottlenecks stuck over 24 hours and single-owner tasks, lets you assign an acting deputy, simulate a 2-week absence switch, and print a clear Role Handover Sheet with daily checkpoints and escalation limits.',
      fr: 'Identifie les goulots > 24h et tâches sans doublure, permet de nommer un relais, simuler 2 semaines d’absence et imprimer une fiche de passation claire.',
      ar: 'يكشف المراحل المتوقفة والمهام بلا بديل، ويتيح محاكاة غياب أسبوعين وطباعة ورقة تسليم واضحة بنقاط الفحص اليومية.',
    },
  },
  delegate: {
    problem: {
      en: 'Owners stay trapped doing low-value routine chores because delegated tasks come back incomplete or misunderstood—leading them to conclude "it is faster if I do it myself."',
      fr: 'Les dirigeants restent coincés dans les tâches de routine parce que les tâches confiées reviennent mal faites, renforçant le réflexe « je vais plus vite seul ».',
      ar: 'يبقى المالك غارقًا في الأعمال الروتينية لأن المهام المفوضة تعود ناقصة، فيقرر القيام بكل شيء بنفسه.',
    },
    howItSolves: {
      en: 'Measures owner routine task load, firefighting share, and rework rate. The "Definition of Done" brief pairs every handed-over task with clear acceptance checks and optional photo proof, plus a weekly list of top delegation candidates.',
      fr: 'Mesure la part de routine dirigeant, urgences et retours. Le brief « travail fini » impose des critères clairs et photo preuve optionnelle, avec suggestions de tâches à déléguer.',
      ar: 'يقيس عبء المهام الروتينية والطوارئ، ويفرض معايير قبول واضحة وصورة إثبات اختيارية لكل مهمة مفوضة مع قائمة أسبوعية للمهام المرشحة للتفويض.',
    },
  },
  train: {
    problem: {
      en: 'Procedures live only in the owner’s head. Staff ask the same basic questions every week, new hires take months to become reliable, and quality collapses when one experienced worker is off.',
      fr: 'Les savoir-faire restent dans la tête du patron. Les mêmes questions reviennent chaque semaine, l’intégration est longue et la qualité chute dès qu’un ancien s’absente.',
      ar: 'المعرفة تبقى في رأس المالك وحده، فتتكرر نفس الأسئلة أسبوعيًا ويطول تدريب الموظفين الجدد وتنهار الجودة عند غياب ذوي الخبرة.',
    },
    howItSolves: {
      en: 'An interactive Skills & Cross-Training Matrix shows which tasks lack two capable backups (click any cell to update mastery). Alongside it, the SOP playbook list and First-14-Days onboarding checklist turn tribal knowledge into repeatable training.',
      fr: 'Une matrice de polyvalence interactive montre quels postes manquent de doublure (cliquez pour changer le niveau). La bibliothèque SOP et le plan J1–J14 structurent la formation.',
      ar: 'مصفوفة مهارات تفاعلية تكشف المهام التي تفتقر إلى بديل، مع مكتبة أدلة عمل وخطة تدريب منظمة لأول 14 يومًا.',
    },
  },
  hire: {
    problem: {
      en: 'Hiring in a rush without clear expectations or a practical test leads to costly mis-hires, late arrivals, and high turnover that drains money and team morale.',
      fr: 'Recruter dans l’urgence sans fiche de poste ni test pratique cause des erreurs coûteuses, des retards et un turnover élevé qui épuise l’équipe.',
      ar: 'التوظيف المتسرع دون معايير واضحة أو اختبار عملي يؤدي إلى تعيينات خاطئة ومعدل دوران مرتفع يستنزف المال وروح الفريق.',
    },
    howItSolves: {
      en: 'Tracks turnover, replacement cost, attendance, and weekly output per person. A printable Role Scorecard and 4-step structured hiring checklist (scorecard → paid work test → references → 30/60/90d probation) raise hiring quality.',
      fr: 'Suit turnover, coût de remplacement, assiduité et rendement par personne. La scorecard imprimable et la checklist en 4 étapes fiabilisent chaque recrutement.',
      ar: 'يتابع معدل الدوران وتكلفة الاستبدال والحضور والإنتاجية، مع بطاقة دور قابلة للطباعة وقائمة توظيف منظمة من 4 مراحل.',
    },
  },
  align: {
    problem: {
      en: 'Co-owners and family partners frequently clash over money, personal withdrawals, and authority because profit splits and decision rules were never written down or reviewed calmly.',
      fr: 'Associés et partenaires familiaux entrent en conflit sur l’argent, les retraits et l’autorité faute de règles écrites et de revues régulières.',
      ar: 'تنشأ خلافات متكررة بين الشركاء حول المال والسحوبات والصلاحيات بسبب غياب اتفاق مكتوب ومراجعة شهرية هادئة.',
    },
    howItSolves: {
      en: 'Tracks stalled co-owner decisions, documents the agreed profit-split ratio with version history and sign-off, and generates a neutral monthly partner meeting agenda grounded in live cash and revenue numbers.',
      fr: 'Suit les décisions bloquées, formalise le partage des bénéfices avec historique et signature, et génère un ordre du jour mensuel basé sur les vrais chiffres.',
      ar: 'يتابع القرارات المعلقة ويوثق نسب توزيع الأرباح بتاريخ التعديلات والموافقة، ويولّد جدول اجتماع شهري مبني على الأرقام الفعلية.',
    },
  },
  hand_down: {
    problem: {
      en: 'If an owner faces an unexpected medical or family emergency for months, no one knows where bank contacts, supplier agreements, leases, tax logins, or top-client notes are kept.',
      fr: 'Si le dirigeant doit s’absenter plusieurs mois, personne ne sait où trouver les accès bancaires, contrats fournisseurs, baux, dossiers fiscaux ni contacts VIP.',
      ar: 'عند أي طارئ يجبر المالك على الغياب أشهرًا، يواجه الفريق والأهل أزمة لعدم معرفة أماكن الحسابات والعقود والموردين وكبار العملاء.',
    },
    howItSolves: {
      en: 'Scores overall transfer readiness and provides a 6-month Absence Continuity Binder checklist covering bank/CCP, suppliers, top 20 accounts, leases, password recovery, and a briefed interim manager.',
      fr: 'Évalue la préparation de relève via une checklist de continuité 6 mois couvrant banque/CCP, fournisseurs, top 20 clients, baux, mots de passe et successeur désigné.',
      ar: 'يقيس جاهزية نقل القيادة عبر ملف استمرارية لـ 6 أشهر يغطي البنك والموردين وأكبر العملاء والعقود وكلمات المرور والنائب المؤقت.',
    },
  },
  decide: {
    problem: {
      en: 'Small everyday spending requests interrupt the owner constantly while big choices are made emotionally without checking prior results or writing down why a choice was made.',
      fr: 'Les petites demandes interrompent le patron toute la journée tandis que les grandes décisions sont prises sans suivi ni bilan après 30 jours.',
      ar: 'تقاطع الطلبات الصغيرة المالك طوال اليوم، بينما تُتخذ القرارات الكبيرة دون سجل يتيح تقييم نتيجتها بعد 30 يومًا.',
    },
    howItSolves: {
      en: 'Sets clear Team, Manager, and Owner spending limits to eliminate low-value interruptions, flags over-budget projects, and keeps a Decision Log with automatic 30-day "kill or keep" reviews.',
      fr: 'Fixe les plafonds Équipe / Manager / Dirigeant pour couper les interruptions inutiles, repère les dépassements et tient un journal de décisions revu à 30 jours.',
      ar: 'يحدد سقوف إنفاق واضحة للفريق والمدير والمالك، ويكشف المشاريع المتجاوزة للميزانية مع سجل قرارات يُراجع بعد 30 يومًا.',
    },
  },
  rest: {
    problem: {
      en: 'Working 60+ hours every week with constant evening pings causes burnout, sloppy judgment, and a business that collapses the moment the owner tries to take a single day off.',
      fr: 'Travailler plus de 60h par semaine sous les alertes permanentes mène à l’épuisement et empêche l’entreprise de tourner un seul jour sans son patron.',
      ar: 'العمل أكثر من 60 ساعة أسبوعيًا مع رسائل متواصلة خارج الدوام يؤدي إلى الإرهاق ويمنع المشروع من العمل يومًا واحدًا دون المالك.',
    },
    howItSolves: {
      en: 'Tracks weekly hours, days without rest, after-hours activity, and branch backup coverage. Turning on Owner Away Mode routes routine approvals to deputies and condenses updates into one calm daily digest.',
      fr: 'Suit vos heures, jours sans coupure, actions hors horaires et doublures. Le mode Absent redirige les validations courantes et résume tout en un seul bilan quotidien.',
      ar: 'يراقب ساعات العمل والأيام دون راحة والبدائل في الفروع، ويحوّل وضع الراحة الموافقات الروتينية للنائب مع ملخص يومي واحد فقط.',
    },
  },
  connect: {
    problem: {
      en: 'Numbers sit scattered across paper notebooks, Excel files, WhatsApp threads, and personal phones. By the time anyone enters or reconciles them, it is too late to act.',
      fr: 'Les chiffres sont éparpillés entre cahiers, Excel, WhatsApp et téléphones. Quand tout est enfin saisi, il est trop tard pour réagir.',
      ar: 'تتوزع البيانات بين الدفاتر وإكسل وواتساب والهواتف، وعندما تُجمع أخيرًا يكون الوقت قد فات للتصرف.',
    },
    howItSolves: {
      en: 'Monitors late-entered records, weekly review streaks, and duplicates, and combines all 4 families into a printable 1-page Morning View with Red/Amber/Green health labels plus quick Excel/CSV import mapping.',
      fr: 'Suit les saisies tardives, revues hebdo et doublons, et réunit les 4 familles dans une vue matinale imprimable avec indicateurs Vert/Ambre/Rouge et mapping d’import.',
      ar: 'يراقب التأخر في الإدخال والتكرارات، ويجمع أهم الأرقام في صفحة صباحية واحدة بألوان واضحة مع تجهيز استيراد ملفات إكسل.',
    },
  },
  anticipate: {
    problem: {
      en: 'Businesses get blindsided by losing a top customer, relying on a single hero product, or hitting a predictable slow month with full stock and zero cash reserves.',
      fr: 'L’entreprise est prise de court par la perte d’un gros client, la dépendance à un seul produit ou un mois creux pourtant prévisible.',
      ar: 'تُفاجَأ المشاريع بفقدان عميل رئيسي أو الاعتماد على منتج واحد أو دخول شهر بطيء رغم إمكانية توقعه مسبقًا.',
    },
    howItSolves: {
      en: 'Flags revenue concentration across your Top 2 clients and #1 offer, tracks 14-day demand momentum, automatically pinpoints your slowest month on a 12-month chart, and triggers a 60-day pre-dip action plan.',
      fr: 'Alerte sur la concentration Top 2 clients / offre #1, suit la tendance 14 jours, détecte automatiquement le mois le plus creux et déclenche un plan 60 jours avant.',
      ar: 'ينبه على تركز الإيرادات في أكبر عميلين أو منتج واحد، ويتابع الزخم ويحدد أبطأ شهر تلقائيًا مع خطة استباق قبل 60 يومًا.',
    },
  },
  grow: {
    problem: {
      en: 'Owners expand too early—opening a second branch or launching new lines—without knowing which products actually earn the most profit, which branch bleeds money, or how much cash +10% growth requires.',
      fr: 'Ouvrir un 2e site ou multiplier les offres sans connaître la rentabilité réelle par produit et par agence détruit la trésorerie au lieu de la faire grandir.',
      ar: 'التوسع المبكر دون معرفة أكثر المنتجات ربحًا أو الفروع الخاسرة أو السيولة اللازمة للنمو يستنزف المال بدل تنميته.',
    },
    howItSolves: {
      en: 'Ranks your top profit drivers with a Pareto list and interactive Margin × Demand scatter plot (Keep-3 focus), separates net profit per branch, estimates cash needed for +10% growth, and tracks a branch replication checklist.',
      fr: 'Classe les offres les plus rentables (Pareto + nuage Marge × Demande), isole le résultat net par agence, estime le cash requis (+10%) et suit la checklist de duplication.',
      ar: 'يرتب أكثر العروض ربحًا مع مخطط الهامش والطلب، ويفصل ربح كل فرع، ويقدّر السيولة المطلوبة للنمو مع قائمة جاهزية التوسع.',
    },
  },
  protect: {
    problem: {
      en: 'Ex-employees keep active logins, admin accounts lack MFA, backups go untested, and high-value orders lack signed proof—leaving the business exposed to fraud and costly disputes.',
      fr: 'D’anciens employés gardent leurs accès, les comptes admins n’ont pas de MFA, les sauvegardes ne sont pas testées et les ventes manquent de preuves signées.',
      ar: 'تبقى حسابات الموظفين السابقين مفعّلة دون تحقق ثنائي أو نسخ احتياطية موثقة أو إثباتات تسليم موقعة، ما يعرض المشروع للاحتيال والنزاعات.',
    },
    howItSolves: {
      en: 'Tracks MFA coverage, missing signed documents, backup freshness, and lets you revoke stale accounts immediately. One click compiles a printable Dispute Evidence Pack linking invoices, confirmations, receipts, and audit trails.',
      fr: 'Suit MFA, pièces manquantes, sauvegardes et révoque les comptes inactifs en un clic. Génère aussi un dossier de preuve litige imprimable (facture, confirmation, reçus, audit).',
      ar: 'يراقب التحقق الثنائي والمستندات والنسخ الاحتياطية مع إلغاء الحسابات القديمة فورًا، ويجمع ملف إثبات نزاع كاملًا للطباعة.',
    },
  },
  fill: {
    problem: {
      en: 'Empty chairs, bays, tables, or classrooms during quiet hours waste fixed rent and salaries, while unconfirmed bookings turn into last-minute no-shows that block paying customers.',
      fr: 'Les créneaux vides en heures creuses gaspillent loyers et salaires, tandis que les rendez-vous non confirmés deviennent des no-shows qui bloquent des clients payants.',
      ar: 'المواعيد الفارغة في الساعات الهادئة تهدر الإيجار والرواتب، وتتحول الحجوزات غير المؤكدة إلى تغيبات تضيع عملاء مستعدين للدفع.',
    },
    howItSolves: {
      en: 'Maps utilization hour by hour across the week and calculates your dynamic peak vs off-peak gap. Pairing a no-show deposit toggle, 2-hour auto-release rule, and off-peak discount slider fills idle capacity profitably.',
      fr: 'Cartographie l’occupation heure par heure et calcule l’écart pic/creux réel. L’acompte anti-no-show, la libération à 2h et le tarif heures creuses remplissent les plages vides.',
      ar: 'يرسم خريطة إشغال ساعة بساعة ويحسب فجوة الذروة تلقائيًا، مع خيار العربون والإلغاء التلقائي قبل ساعتين وخصم الساعات الهادئة.',
    },
  },
  deliver: {
    problem: {
      en: 'Late deliveries and avoidable mistakes force teams to redo work for free, destroying margins, frustrating buyers, and wasting owner hours on apologies.',
      fr: 'Les retards et erreurs évitables obligent à refaire le travail gratuitement, détruisant la marge et la confiance client.',
      ar: 'التأخير والأخطاء القابلة للتفادي تجبر الفريق على إعادة العمل مجانًا، فتتآكل الأرباح وتضعف ثقة العملاء.',
    },
    howItSolves: {
      en: 'Tracks On-Time Delivery (OTIF), first-pass yield, rework count, and rework dinar cost. A Pre-Handover QC Sign-Off Gate blocks release until verified by a second person, and the rework logger feeds recurring causes straight back into training.',
      fr: 'Mesure OTIF, bon du premier coup et coût des reprises. Le contrôle qualité avant remise bloque la livraison sans double vérif, et le journal des causes alimente la formation.',
      ar: 'يتابع الالتزام بالمواعيد والنجاح من المرة الأولى وتكلفة الإعادة، ويمنع التسليم قبل فحص شخص ثانٍ مع تسجيل الأسباب لمعالجتها بالتدريب.',
    },
  },
  maintain: {
    problem: {
      en: 'Running machines, vehicles, ovens, or coolers until they break halts production without warning, causes expensive rush repairs, and hides when an old asset costs more to fix than replace.',
      fr: 'Utiliser machines et véhicules jusqu’à la panne arrête la production brutalement, coûte cher en réparations urgentes et cache les actifs à remplacer.',
      ar: 'تشغيل الآلات والمركبات حتى تتعطل يوقف الإنتاج فجأة ويكبد إصلاحات مكلفة ويخفي متى يصبح الاستبدال أوفر من الإصلاح.',
    },
    howItSolves: {
      en: 'Totals monthly downtime hours, lost output in dinars, preventive-vs-breakdown ratio, and low spare parts. It flags any asset whose cumulative repairs cross 50% of its value so you schedule upkeep or plan replacement early.',
      fr: 'Additionne heures d’arrêt, pertes, part préventive et pièces critiques. Alerte dès que les réparations dépassent 50% de la valeur de l’actif pour planifier entretien ou remplacement.',
      ar: 'يحسب ساعات التوقف والخسائر ونسبة الصيانة الوقائية ونقص القطع، وينبه عند تجاوز الإصلاحات نصف قيمة الأصل لدراسة الاستبدال.',
    },
  },
  formalise: {
    problem: {
      en: 'Uninvoiced sales, unsigned contracts, missing NIF/RC/NIS numbers, and shoebox receipts turn monthly G50/CNAS filings into panic, fines, and blocked bank or tender opportunities.',
      fr: 'Ventes non facturées, contrats non signés, NIF/RC manquants et tickets en vrac transforment G50 et CNAS en urgence fiscale et freinent banques et marchés.',
      ar: 'المبيعات غير المفوترة والعقود الناقصة وتراكم الإيصالات تحوّل مواعيد G50 وCNAS إلى أزمة وغرامات وتعطل التعامل مع البنوك.',
    },
    howItSolves: {
      en: 'Scores invoiced coverage and unsigned/missing IDs while keeping a live Algeria compliance calendar (G50, CNAS, CASNOS, annual statements) and a 1-click printable Monthly Accountant Readiness Pack.',
      fr: 'Mesure la couverture facturée et les dossiers incomplets, affiche le calendrier fiscal algérien (G50, CNAS, CASNOS, bilan) et prépare le pack comptable mensuel en un clic.',
      ar: 'يقيس نسبة الفوترة والملفات الناقصة ويعرض تقويم الالتزامات القانونية مع حزمة محاسب شهرية جاهزة للطباعة.',
    },
  },
  coordinate: {
    problem: {
      en: 'Important order updates get buried inside endless WhatsApp groups, causing wrong dispatches, last-minute changes after departure, and slow decisions across branches.',
      fr: 'Les changements de commande se noyant dans les groupes WhatsApp provoquent erreurs d’expédition, modifications tardives et attentes entre équipes.',
      ar: 'تضيع تعديلات الطلبات داخل مجموعات واتساب، فتحدث أخطاء في الإرسال وتأخير في القرارات بين الفروع.',
    },
    howItSolves: {
      en: 'Tracks orders modified after dispatch, reply wait time, template use, and briefing read receipts. Every job keeps its own pinned comment thread with @mentions, a 5-minute daily briefing summary, and a standard instruction template.',
      fr: 'Suit les modifications après départ, temps d’attente et lecture des briefings. Chaque dossier garde son fil de commentaires dédié avec @mentions, briefing 5 min et modèle standard.',
      ar: 'يربط كل طلب بسجل تعليقات وإشارات @ خاص به لمنع ضياع التعليمات، مع ملخص إحاطة يومي وقالب تعليمات قياسي.',
    },
  },
  locate: {
    problem: {
      en: 'A prime storefront can silently eat all profit if rent exceeds sales capacity, or relocating without checking fit-out payback can drain months of cash.',
      fr: 'Un local mal dimensionné peut absorber tout le bénéfice si le loyer pèse trop lourd sur le CA, et déménager sans calcul d’amortissement vide la trésorerie.',
      ar: 'قد يلتهم الإيجار المرتفع كل الربح إذا تجاوز قدرة الموقع على البيع، كما أن الانتقال دون حساب فترة الاسترداد يستنزف السيولة.',
    },
    howItSolves: {
      en: 'Measures Rent-to-Sales ratio, revenue and gross margin per m², and walk-in share. The side-by-side comparison calculator contrasts your current site, a smaller alternative, and a 2nd-branch scenario with exact moving-cost payback.',
      fr: 'Calcule le ratio loyer/CA, le CA et la marge brute au m², et le trafic direct. Le comparateur confronte local actuel, alternatif et 2e agence avec durée d’amortissement.',
      ar: 'يحسب نسبة الإيجار للمبيعات والإيراد والهامش لكل متر مربع، ويقارن الموقع الحالي والبديل وفرعًا ثانيًا مع فترة استرداد تكلفة النقل.',
    },
  },
};
