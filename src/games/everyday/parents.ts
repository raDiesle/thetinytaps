import type { ParentsSource } from "@/components/ParentsPage";

/** A story's parents' page (U-25), written English first: what the story shows and what helps, and the pages read for it. */
export interface StoryParents {
  /** Two to four short paragraphs, each one thought, each resting on a source below. */
  points: string[];
  /** The pages the points come from, each read before writing (research „elternseiten“). */
  sources: ParentsSource[];
}

/** The study behind the advice every page ends with, to read the story together several times and ask along the way. */
export const READ_TOGETHER_STUDY: ParentsSource = {
  name: "Yang et al., BMC Pediatrics 2022 – a picture book read at home before an operation",
  url: "https://doi.org/10.1186/s12887-022-03136-1",
};

/** The pages read, by a short key; the research „elternseiten“ lists them all (research „elternseiten“, 8 December 2026). */
export const PARENTS_SOURCES = {
  // The check-up at the children's doctor and learning to use the potty (read 21 December 2026)
  khDoctor: {
    name: "Nemours KidsHealth – Preparing Your Child for Visits to the Doctor",
    url: "https://www.nemours.org/kidshealth/parents/articles/dr-visits.html",
  },
  cmiDoctor: {
    name: "Child Mind Institute – Help Kids Scared of Going to the Doctor",
    url: "https://childmind.org/article/help-kids-scared-of-going-to-the-doctor/",
  },
  kpEarExam: {
    name: "Kaiser Permanente – Ear Examination",
    url: "https://healthy.kaiserpermanente.org/health-wellness/health-encyclopedia/he.Ear-Examination.hw222815",
  },
  bmgCheckups: {
    name: "Bundesministerium für Gesundheit – Gesundheitsuntersuchungen für Kinder und Jugendliche",
    url: "https://www.bundesgesundheitsministerium.de/themen/praevention/kindergesundheit/frueherkennungsuntersuchung-bei-kindern",
  },
  kgiU7: {
    name: "kindergesundheit-info.de (BIÖG) – Elternbrief: Die Früherkennungsuntersuchung U7 steht an!",
    url: "https://www.kindergesundheit-info.de/fileadmin/user_upload/kindergesundheit-info.de/Elternbriefe/Elternbrief-U7_BIOEG_kindergesundheit-info.pdf",
  },
  nhsReviews: {
    name: "NHS – Your baby's health and development reviews",
    url: "https://www.nhs.uk/baby/babys-development/height-weight-and-reviews/baby-reviews/",
  },
  aapWellChild: {
    name: "HealthyChildren.org (AAP) – AAP Schedule of Well-Child Care Visits",
    url: "https://www.healthychildren.org/English/family-life/health-management/Pages/Well-Child-Care-A-Check-Up-for-Success.aspx",
  },
  nhsPotty: {
    name: "NHS – Potty training your child",
    url: "https://www.nhs.uk/best-start-in-life/toddler/potty-training-your-child/",
  },
  khPotty: {
    name: "Nemours KidsHealth – Potty Training",
    url: "https://www.nemours.org/kidshealth/parents/articles/toilet-teaching.html",
  },
  aapPottyAge: {
    name: "HealthyChildren.org (AAP) – The Right Age to Potty Train",
    url: "https://www.healthychildren.org/English/ages-stages/toddler/toilet-training/Pages/The-Right-Age-to-Toilet-Train.aspx",
  },
  aapPottyEmotional: {
    name: "HealthyChildren.org (AAP) – Emotional Growth Needed for Toilet Training",
    url: "https://www.healthychildren.org/English/ages-stages/toddler/toilet-training/Pages/Emotional-Growth-Needed-For-Toilet-Training.aspx",
  },
  iqwigPotty: {
    name: "Gesundheitsinformation.de (IQWiG) – Trocken- und Sauberwerden",
    url: "https://www.gesundheitsinformation.de/trocken-und-sauberwerden.html",
  },
  ericPotty: {
    name: "ERIC – Potty training",
    url: "https://eric.org.uk/potty-training/",
  },
  nhsBedwetting: {
    name: "NHS – Bedwetting in children",
    url: "https://www.nhs.uk/symptoms/bedwetting/",
  },
  // A new sibling and the first visit to the dentist (read 16 December 2026)
  aapNewBaby: {
    name: "HealthyChildren.org (AAP) – Preparing Your Older Child for a New Baby",
    url: "https://www.healthychildren.org/English/ages-stages/prenatal/Pages/Preparing-Your-Family-for-a-New-Baby.aspx",
  },
  khNewSibling: {
    name: "Nemours KidsHealth – Preparing Your Child for a New Sibling",
    url: "https://www.nemours.org/kidshealth/parents/articles/sibling-prep.html",
  },
  ifpNewBaby: {
    name: "Familienhandbuch (IFP) – Familienzuwachs: Wie Sie Ihr Kind auf ein neues Baby vorbereiten",
    url: "https://www.familienhandbuch.de/familie-leben/familienformen/geschwister/familienzuwachswiesieihrkindaufeinneuesbabyvorbereiten.php",
  },
  aapdFirstVisit: {
    name: "My Children's Teeth (AAPD) – Your First Visit to the Pediatric Dentist",
    url: "https://www.mychildrensteeth.org/healthy-new-years-resolutions-check-off-your-first-visit-to-the-pediatric-dentist/",
  },
  bhcDentalChecks: {
    name: "Better Health Channel (Victoria) – Dental checks for young children",
    url: "https://www.betterhealth.vic.gov.au/health/conditionsandtreatments/dental-checks-for-young-children",
  },
  nhsChildrensTeeth: {
    name: "NHS – Children's teeth",
    url: "https://www.nhs.uk/live-well/healthy-teeth-and-gums/taking-care-of-childrens-teeth/",
  },
  kzbvChildrensTeeth: { name: "KZBV – Gesunde Kinderzähne", url: "https://www.kzbv.de/patienten/patient-und-krankenkasse/gesunde-kinderzaehne/" },
  kgiTeeth: {
    name: "kindergesundheit-info.de (BIÖG) – Gesunde Zähne von Anfang an",
    url: "https://www.kindergesundheit-info.de/themen/risiken-vorbeugen/zahngesundheit/gesunde-zaehne/",
  },
  // Zero to Three
  zttTantrums: {
    name: "Zero to Three – Toddler Tantrums 101: Why They Happen and What You Can Do",
    url: "https://www.zerotothree.org/resource/toddler-tantrums-101-why-they-happen-and-what-you-can-do/",
  },
  zttAggressive: { name: "Zero to Three – Aggressive Behavior in Toddlers", url: "https://www.zerotothree.org/resource/aggressive-behavior-in-toddlers/" },
  zttChallenging: {
    name: "Zero to Three – Toddlers and Challenging Behavior: Why They Do It and How to Respond",
    url: "https://www.zerotothree.org/resource/toddlers-and-challenging-behavior-why-they-do-it-and-how-to-respond/",
  },
  zttSharing: { name: "Zero to Three – Helping Young Children With Sharing", url: "https://www.zerotothree.org/resource/tuning-in-supporting-sharing/" },
  zttEmpathy: {
    name: "Zero to Three – How to Help Your Child Develop Empathy",
    url: "https://www.zerotothree.org/resource/how-to-help-your-child-develop-empathy/",
  },
  zttDifferences: { name: "Zero to Three – Q & A: Noticing Differences", url: "https://www.zerotothree.org/resource/q-a-noticing-differences/" },
  zttMonth29: { name: "Zero to Three – From Baby to Big Kid: Month 29", url: "https://www.zerotothree.org/resource/from-baby-to-big-kid-month-29/" },
  zttShy: {
    name: "Zero to Three – Children with Shy or Slow to Warm Up Temperaments",
    url: "https://www.zerotothree.org/resource/children-with-shy-or-slow-to-warm-up-temperaments/",
  },
  zttParallel: { name: "Zero to Three – Parallel Play in Early Childhood", url: "https://www.zerotothree.org/resource/parallel-play/" },
  zttConfidence: {
    name: "Zero to Three – Developing Self-Confidence From 24–36 Months",
    url: "https://www.zerotothree.org/resource/developing-self-confidence-from-24-36-months/",
  },
  zttSocialEmotional: {
    name: "Zero to Three – Tips for Promoting Social-Emotional Development in Infants and Toddlers",
    url: "https://www.zerotothree.org/resource/tips-for-promoting-social-emotional-development/",
  },
  // American Academy of Pediatrics and American Academy of Child and Adolescent Psychiatry
  aapShape: {
    name: "American Academy of Pediatrics (HealthyChildren.org) – How to Shape & Manage Your Young Child's Behavior",
    url: "https://www.healthychildren.org/English/family-life/family-dynamics/communication-discipline/Pages/How-to-Shape-Manage-Young-Child-Behavior.aspx",
  },
  aacapBiting: {
    name: "American Academy of Child and Adolescent Psychiatry – Fighting and Biting",
    url: "https://www.aacap.org/AACAP/Families_and_Youth/Facts_for_Families/FFF-Guide/Fighting-And-Biting-081.aspx",
  },
  // German bodies
  kgiDefiance: {
    name: "kindergesundheit-info.de (BIÖG) – Kindliches Trotzverhalten: wie damit umgehen?",
    url: "https://www.kindergesundheit-info.de/themen/entwicklung/alltagstipps/entwicklungsschritte/trotzverhalten/",
  },
  kgiFairness: {
    name: "kindergesundheit-info.de (BIÖG) – So lernt ein Kind Fairness und Rücksicht",
    url: "https://www.kindergesundheit-info.de/themen/entwicklung/alltagstipps/entwicklungsschritte/fairness-ruecksicht/",
  },
  kgiSocial: {
    name: "kindergesundheit-info.de (BIÖG) – Schritte in der sozialen Entwicklung eines Kindes",
    url: "https://www.kindergesundheit-info.de/themen/entwicklung/entwicklungsschritte/soziale-entwicklung/",
  },
  kgiDevelopment: {
    name: "kindergesundheit-info.de (BIÖG) – Die kindliche Entwicklung begleiten und unterstützen",
    url: "https://www.kindergesundheit-info.de/themen/entwicklung/alltagstipps/entwicklungsschritte/entwicklungsfoerderung/",
  },
  elternseinAnger: {
    name: "elternsein.info (Nationales Zentrum Frühe Hilfen) – Autonomiephase: Mit Wutausbrüchen umgehen",
    url: "https://www.elternsein.info/alltag-mit-kind/erziehung/autonomiephase-mit-wutausbruechen-umgehen/",
  },
  bvkjBiting: {
    name: "kinderaerzte-im-netz.de (BVKJ) – Wann ist Beißen bei Kindern nicht mehr normal?",
    url: "https://www.kinderaerzte-im-netz.de/news-archiv/meldung/wann-ist-beissen-bei-kindern-nicht-mehr-normal/",
  },
  ifpMediators: {
    name: "Familienhandbuch (IFP Bayern) – Eltern als Mediatoren",
    url: "https://www.familienhandbuch.de/babys-kinder/bildungsbereiche/soziale/ElternalsMediatoren.php",
  },
  kinderwelten: {
    name: "Fachstelle Kinderwelten – Vorurteilsbewusste Bildung und Erziehung: Ziele und Prinzipien",
    url: "https://kinderwelten.net/media/pages/publikationen/vorurteilsbewusste-bildung-und-erziehung-einfuehrung-in-ziele-und-prinzipien/cbce7c884d-1741691084/vbue2004_ziele-und-prinzipien.pdf",
  },
  embraceRace: {
    name: "EmbraceRace – 4 Tips for Exploring and Celebrating Difference with Young Children",
    url: "https://www.embracerace.org/caregiver-framework/guides/4-tips-for-exploring-and-celebrating-difference-with-young-children",
  },
  // Health, night and food (group A)
  nhsHead: { name: "NHS – Head injury and concussion", url: "https://www.nhs.uk/conditions/head-injury-and-concussion/" },
  aapHead: {
    name: "American Academy of Pediatrics (HealthyChildren.org) – Head Injury",
    url: "https://www.healthychildren.org/English/health-issues/injuries-emergencies/Pages/Head-Injury.aspx",
  },
  bvkjConcussion: {
    name: "kinderaerzte-im-netz.de (BVKJ) – Gehirnerschütterung: Symptome & Krankheitsbild",
    url: "https://www.kinderaerzte-im-netz.de/krankheiten/gehirnerschuetterung-commotio-cerebri-schaedel-hirn-trauma-sht/symptome-krankheitsbild/",
  },
  nhsCuts: { name: "NHS – Cuts and grazes", url: "https://www.nhs.uk/conditions/cuts-and-grazes/" },
  aapNightmares: {
    name: "American Academy of Pediatrics (HealthyChildren.org) – Nightmares and Night Terrors in Preschoolers",
    url: "https://www.healthychildren.org/English/ages-stages/preschool/Pages/Nightmares-and-Night-Terrors.aspx",
  },
  nhsNightTerrors: { name: "NHS – Night terrors and nightmares", url: "https://www.nhs.uk/conditions/night-terrors/" },
  kgiNightmares: {
    name: "kindergesundheit-info.de (BIÖG) – Albträume, Nachtschreck und Schlafwandeln",
    url: "https://www.kindergesundheit-info.de/themen/schlafen/schlafprobleme/albtraeume-schlafwandeln/",
  },
  nhsFever: { name: "NHS – Fever in children", url: "https://www.nhs.uk/conditions/fever-in-children/" },
  kgiFever: {
    name: "kindergesundheit-info.de (BIÖG) – Fieber bei Babys und Kindern",
    url: "https://www.kindergesundheit-info.de/themen/krankes-kind/krankheitszeichen/fieber/",
  },
  kgiMedicine: {
    name: "kindergesundheit-info.de (BIÖG) – Wie Sie Arzneimittel kindgerecht verabreichen",
    url: "https://www.kindergesundheit-info.de/themen/krankes-kind/alltagstipps/im-krankheitsfall/arzneimittel-verabreichen/",
  },
  aapMedicineRefusal: {
    name: "American Academy of Pediatrics (HealthyChildren.org) – Medicine: Refusal to Take",
    url: "https://www.healthychildren.org/English/tips-tools/symptom-checker/Pages/symptomviewer.aspx?symptom=Medicine+-+Refusal+to+Take",
  },
  khMedicine: { name: "Nemours KidsHealth – Helping Kids Take Medicine", url: "https://kidshealth.org/en/parents/take-medicine.html" },
  kgiVaccination: {
    name: "infektionsschutz.de (BIÖG) – Merkblatt für Eltern: Stress- und schmerzarmes Impfen",
    url: "https://www.infektionsschutz.de/download/7710-BIOEG-26-06455_Merkblatt_fuer_Eltern_-_Stress-_und_schmerzarmes_Impfen_BFREI.pdf",
  },
  cdcShots: { name: "CDC – Before, During, and After Shots", url: "https://www.cdc.gov/vaccines-children/before-during-after-shots/index.html" },
  aapAnesthesia: {
    name: "American Academy of Pediatrics (HealthyChildren.org) – General Anesthesia for Children",
    url: "https://www.healthychildren.org/English/health-issues/conditions/treatments/Pages/Procedures-With-Anesthesia.aspx",
  },
  chopSurgery: {
    name: "Children's Hospital of Philadelphia – Preparing Your Child for Surgery",
    url: "https://www.chop.edu/patients-and-visitors/guide-your-childs-surgery/preparing-your-child-surgery",
  },
  khSurgery: { name: "Nemours KidsHealth – Helping Kids Get Ready for Surgery", url: "https://kidshealth.org/en/parents/anesthesia-prepare.html" },
  kgiHospital: {
    name: "kindergesundheit-info.de (BIÖG) – Unser Kind muss ins Krankenhaus",
    url: "https://www.kindergesundheit-info.de/themen/krankes-kind/alltagstipps/im-krankheitsfall/krankenhaus/",
  },
  bvkjOperation: {
    name: "kinderaerzte-im-netz.de (BVKJ) – Kinder auf eine Operation altersgerecht vorbereiten",
    url: "https://www.kinderaerzte-im-netz.de/news-archiv/meldung/kinder-auf-eine-operation-altersgerecht-vorbereiten/",
  },
  bucksNails: {
    name: "Buckinghamshire Healthcare NHS Trust – How to cut your child's nails",
    url: "https://www.buckshealthcare.nhs.uk/cyp/pifs/how-to-cut-your-childs-nails/",
  },
  nhsSun: { name: "NHS – Sunscreen and sun safety", url: "https://www.nhs.uk/live-well/seasonal-health/sunscreen-and-sun-safety/" },
  rchSun: { name: "The Royal Children's Hospital Melbourne – Sun safety", url: "https://www.rch.org.au/kidsinfo/fact_sheets/Sun_safety/" },
  kgiSun: {
    name: "kindergesundheit-info.de (BIÖG) – Sonnenschutz für Kinder auf einen Blick",
    url: "https://www.kindergesundheit-info.de/themen/risiken-vorbeugen/alltagstipps/sonnenschutz/sonnenschutz-fuer-kinder-auf-einen-blick/",
  },
  kgiNightFears: {
    name: "kindergesundheit-info.de (BIÖG) – Nächtliche Ängste bei Kindern",
    url: "https://www.kindergesundheit-info.de/themen/schlafen/schlafprobleme/naechtliche-aengste/",
  },
  betterHealthFear: {
    name: "Better Health Channel (Victoria) – Anxiety and fear in children",
    url: "https://www.betterhealth.vic.gov.au/health/ConditionsAndTreatments/fear-and-anxiety-children",
  },
  cincyBedtime: { name: "Cincinnati Children's – Bedtime Fears: Helping Overcome Them", url: "https://www.cincinnatichildrens.org/health/b/bedtime-fears" },
  kgiMorning: {
    name: "kindergesundheit-info.de (BIÖG) – Das macht müde Kinder morgens munter!",
    url: "https://www.kindergesundheit-info.de/themen/schlafen/alltagstipps/1-6-jahre/muntermacher/",
  },
  aapTantrums: {
    name: "American Academy of Pediatrics (HealthyChildren.org) – Temper Tantrums",
    url: "https://www.healthychildren.org/English/family-life/family-dynamics/communication-discipline/Pages/Temper-Tantrums.aspx",
  },
  trottiInertia: {
    name: "Trotti, Sleep Medicine Reviews 2017 – Sleep inertia and sleep drunkenness",
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC5337178",
  },
  satter: {
    name: "Ellyn Satter Institute – Division of Responsibility in Feeding",
    url: "https://www.ellynsatterinstitute.org/wp-content/uploads/2015/08/ELLYN-SATTER%E2%80%99S-DIVISION-OF-RESPONSIBILITY-IN-FEEDING.pdf",
  },
  nhsFussy: { name: "NHS – Fussy eaters", url: "https://www.nhs.uk/baby/weaning-and-feeding/fussy-eaters/" },
  gilPicky: {
    name: "Netzwerk Gesund ins Leben – Was tun, wenn Kleinkinder sehr wählerisch beim Essen sind?",
    url: "https://www.gesund-ins-leben.de/fuer-fachkreise/ernaehrung-und-bewegung-fuer-kleinkinder/nachgefragt/was-tun-wenn-kleinkinder-sehr-waehlerisch-beim-essen-sind/",
  },
  kgiEating: {
    name: "kindergesundheit-info.de (BIÖG) – Mit Problemen beim Essen umgehen",
    url: "https://www.kindergesundheit-info.de/themen/ernaehrung/alltagstipps/essprobleme/alltagsprobleme/",
  },
  // Fear, body and everyday (group D)
  zttDefiance: {
    name: "Zero to Three – Coping with Defiance: Birth to Three Years",
    url: "https://www.zerotothree.org/resource/coping-with-defiance-birth-to-three-years/",
  },
  aapCarSeats: {
    name: "American Academy of Pediatrics (HealthyChildren.org) – Car Seats: Information for Families",
    url: "https://www.healthychildren.org/English/safety-prevention/on-the-go/Pages/Car-Safety-Seats-Information-for-Families.aspx",
  },
  adacBelt: {
    name: "ADAC – Straffer Gurt schützt Kinder am besten",
    url: "https://presse.adac.de/meldungen/adac-ev/technik/straffer-gurt-schuetzt-kinder-am-besten.html",
  },
  zttDiapering: {
    name: "Zero to Three – One Diaper at a Time: Re-Envisioning Diapering Routines",
    url: "https://www.zerotothree.org/resource/journal/one-diaper-at-a-time-re-envisioning-diapering-routines-with-infants-and-toddlers/",
  },
  zttMonth20: { name: "Zero to Three – From Baby to Big Kid: Month 20", url: "https://www.zerotothree.org/resource/from-baby-to-big-kid-month-20/" },
  aapFears: {
    name: "American Academy of Pediatrics (HealthyChildren.org) – Fears & Phobias in Children",
    url: "https://www.healthychildren.org/English/health-issues/conditions/emotional-problems/Pages/Understanding-Childhood-Fears-and-Anxieties.aspx",
  },
  khStorm: { name: "Nemours KidsHealth – Storm Stress: Helping Kids Stay Calm", url: "https://kidshealth.org/en/kids/thunderstorms.html" },
  nwsThunder: { name: "US National Weather Service – Thunder", url: "https://www.weather.gov/safety/lightning-science-thunder" },
  kgiAnxiety: {
    name: "kindergesundheit-info.de (BIÖG) – Wie Ihr Kind seine Angst bewältigt",
    url: "https://www.kindergesundheit-info.de/themen/entwicklung/alltagstipps/entwicklungsschritte/angst-bewaeltigen/",
  },
  ashaFireworks: {
    name: "American Speech-Language-Hearing Association – Fireworks safety: hearing protection",
    url: "https://www.asha.org/news/2023/july-4th-fireworks-safety-experts-share-simple-tips-for-hearing-protection/",
  },
  kgiFireworks: {
    name: "kindergesundheit-info.de (BIÖG) – Feuerwerk",
    url: "https://www.kindergesundheit-info.de/themen/sicher-aufwachsen/alltagstipps/sicher-im-alltag/feuerwerk/",
  },
  bvkjFireworks: {
    name: "kinderaerzte-im-netz.de (BVKJ) – Kinder vor Feuerwerkslärm schützen",
    url: "https://www.kinderaerzte-im-netz.de/news-archiv/meldung/kinder-vor-feuerwerkslaerm-schuetzen/",
  },
  aapSwim: {
    name: "American Academy of Pediatrics (HealthyChildren.org) – Swim Lessons: When to Start",
    url: "https://www.healthychildren.org/English/safety-prevention/at-play/Pages/Swim-Lessons.aspx",
  },
  rchWater: { name: "The Royal Children's Hospital Melbourne – Water safety", url: "https://www.rch.org.au/kidsinfo/fact_sheets/water_safety/" },
  unswSwim: {
    name: "UNSW Newsroom – When is the right time for children to learn to swim?",
    url: "https://www.unsw.edu.au/newsroom/news/2022/01/when-is-the-right-time-for-children-to-learn-to-swim-",
  },
  dlrgWater: {
    name: "DLRG Bergisch Gladbach – Empfehlung zur Wassergewöhnung",
    url: "https://bergisch-gladbach.dlrg.de/schwimmen-und-sicherheit/schwimmausbildung/empfehlung-zur-wassergewoehnung/",
  },
  aapDogBite: {
    name: "American Academy of Pediatrics (HealthyChildren.org) – Dog Bite Prevention Tips",
    url: "https://www.healthychildren.org/English/safety-prevention/all-around/Pages/Dog-Bite-Prevention-Tips.aspx",
  },
  blueCross: { name: "Blue Cross – Keeping safe around dogs", url: "https://bluecross.org.uk/pet-advice/be-safe-dogs" },
  kgiAnimals: {
    name: "kindergesundheit-info.de (BIÖG) – Tierunfällen vorbeugen",
    url: "https://www.kindergesundheit-info.de/themen/sicher-aufwachsen/alltagstipps/sicher-im-alltag/tierunfaellen-vorbeugen/",
  },
  aapBodies: {
    name: "American Academy of Pediatrics (HealthyChildren.org) – Sexual Behaviors in Young Children",
    url: "https://www.healthychildren.org/English/ages-stages/preschool/Pages/Sexual-Behaviors-Young-Children.aspx",
  },
  childMindGatherings: {
    name: "Child Mind Institute – How to Take the Stress Out of Family Gatherings",
    url: "https://childmind.org/article/how-to-take-the-stress-out-of-family-gatherings/",
  },
  kgiStrangers: {
    name: "kindergesundheit-info.de (BIÖG) – Was kann ich tun, damit mein Kind weniger fremdelt?",
    url: "https://www.kindergesundheit-info.de/themen/faq/was-kann-ich-tun-damit-mein-kind-weniger-fremdelt/",
  },
  kgiSexuality: {
    name: "kindergesundheit-info.de (BIÖG) – Sexualentwicklung",
    url: "https://www.kindergesundheit-info.de/themen/entwicklung/entwicklungsschritte/sexualentwicklung/",
  },
  aapOneYear: {
    name: "American Academy of Pediatrics (HealthyChildren.org) – Emotional Development: 1 Year Olds",
    url: "https://www.healthychildren.org/English/ages-stages/toddler/Pages/Emotional-Development-1-Year-Olds.aspx",
  },
  nspccPants: {
    name: "NSPCC – Talk PANTS: the underwear rule",
    url: "https://www.nspcc.org.uk/keeping-children-safe/support-for-parents/pants-underwear-rule/",
  },
  ubskm: {
    name: "Unabhängige Bundesbeauftragte gegen sexuellen Missbrauch – Präventive Erziehung",
    url: "https://beauftragte-missbrauch.de/themen/schutz-und-praevention/praeventive-erziehung",
  },
  aapHolidays: {
    name: "American Academy of Pediatrics (HealthyChildren.org) – Comfort & Joy: Tips to Reduce Family Stress",
    url: "https://www.healthychildren.org/English/family-life/family-dynamics/Pages/comfort-and-joy-family-tips-for-enjoying-the-winter-holidays.aspx",
  },
  // Goodbyes and changes (group B)
  aapSeparation: {
    name: "American Academy of Pediatrics (HealthyChildren.org) – How to Ease Your Child's Separation Anxiety",
    url: "https://www.healthychildren.org/English/ages-stages/toddler/Pages/soothing-your-childs-separation-anxiety.aspx",
  },
  zttSeparation: { name: "Zero to Three – Separation Anxiety", url: "https://www.zerotothree.org/resource/separation-anxiety/" },
  msdSeparation: {
    name: "MSD Manual (patient edition) – Trennungsängste und Fremdeln",
    url: "https://www.msdmanuals.com/de/heim/gesundheitsprobleme-von-kindern/symptome-bei-s%C3%A4uglingen-und-kindern/trennungs%C3%A4ngste-und-fremdeln",
  },
  sesameComeBack: { name: "Sesame Workshop – Grown-Ups Come Back", url: "https://sesameworkshop.org/resources/grown-ups-come-back/" },
  pbsTravel: {
    name: "PBS KIDS for Parents (Fred Rogers Productions) – 11 Tips to Prepare Your Kids for When You're Traveling Without Them",
    url: "https://www.pbs.org/parents/thrive/11-tips-to-prepare-your-kids-for-when-youre-traveling-without-them",
  },
  zttDeployed: {
    name: "Zero to Three – Supporting Your Child While a Parent Is Deployed",
    url: "https://www.zerotothree.org/resource/supporting-your-child-while-a-parent-is-deployed/",
  },
  zttRelocation: {
    name: "Zero to Three – “I Like My Old Home”: Helping Your Child Deal With Relocation",
    url: "https://www.zerotothree.org/wp-content/uploads/2022/04/Help-Your-Child-Deal-with-Relocation.pdf",
  },
  childrensMnMove: {
    name: "Children's Minnesota – Preparing Your Child for a Move",
    url: "https://www.childrensmn.org/educationmaterials/parents/article/7936/preparing-your-child-for-a-move/",
  },
  childMindMoving: { name: "Child Mind Institute – Advice for Moving With Children", url: "https://childmind.org/article/advice-for-moving-with-children/" },
  ifpChildminderGoodbye: {
    name: "Familienhandbuch (IFP Bayern) – Aller Abschied ist schwer: die letzten Wochen in der Tagespflege",
    url: "https://www.familienhandbuch.de/kita/tagespflege/TagespflegeAbschied.php",
  },
  childMindNanny: {
    name: "Child Mind Institute – How do I help her transition to a new nanny?",
    url: "https://childmind.org/article/im-very-close-to-the-toddler-i-nanny-for-but-im-leaving-for-a-different-job-how-do-i-help-her-transition-to-a-new-nanny/",
  },
  naeycGoodbye: { name: "NAEYC – 11 Ways to Help Children Say Goodbye", url: "https://www.naeyc.org/our-work/families/help-children-say-goodbye" },
  aapDeath: {
    name: "American Academy of Pediatrics (HealthyChildren.org) – How Children Understand Death: What to Say When a Loved One Dies",
    url: "https://www.healthychildren.org/English/healthy-living/emotional-wellness/Building-Resilience/Pages/how-children-understand-death-what-you-should-say.aspx",
  },
  aapPetDies: {
    name: "American Academy of Pediatrics (HealthyChildren.org) – When a Pet Dies: How to Help Your Child Cope",
    url: "https://www.healthychildren.org/English/healthy-living/emotional-wellness/Building-Resilience/Pages/when-a-pet-dies-how-to-help-your-child-cope.aspx",
  },
  khPetDeath: { name: "Nemours KidsHealth – When a Pet Dies: Helping Kids Cope", url: "https://kidshealth.org/en/parents/pet-death.html" },
  zttDeath: { name: "Zero to Three – Discussing Death With Young Children", url: "https://www.zerotothree.org/resource/discussing-death-with-young-children/" },
  ifpPetDies: {
    name: "Familienhandbuch (IFP Bayern) – Wenn das Haustier stirbt",
    url: "https://www.familienhandbuch.de/familie-leben/schwierige-zeiten/tod-trauer/WenndasHaustierstirbt.php",
  },
  aapDivorce: {
    name: "American Academy of Pediatrics (HealthyChildren.org) – Divorce and Separation: How to Help Your Child Adjust",
    url: "https://www.healthychildren.org/English/family-life/family-dynamics/types-of-families/Pages/adjusting-to-divorce.aspx",
  },
  zttDivorce: {
    name: "Zero to Three – Supporting Your Young Child Through Separation or Divorce",
    url: "https://www.zerotothree.org/resource/supporting-your-young-child-through-separation-or-divorce/",
  },
  zttCoparenting: {
    name: "Zero to Three – Coparenting Tips When You're No Longer Together",
    url: "https://www.zerotothree.org/resource/coparenting-tips-when-youre-no-longer-together/",
  },
  elternseinSeparation: {
    name: "elternsein.info (Nationales Zentrum Frühe Hilfen) – Trennung: Umgangsregelungen kindgerecht gestalten",
    url: "https://www.elternsein.info/alltag-mit-kind/familie/trennung-umgangsregelungen-kindgerecht-gestalten/",
  },
  sesameNotFault: {
    name: "Sesame Workshop – Reminding Kids It's Not Their Fault",
    url: "https://sesameworkshop.org/resources/reminding-kids-its-not-their-fault/",
  },
  aapComfortObjects: {
    name: "American Academy of Pediatrics (HealthyChildren.org) – Transitional Objects: Security Blankets & Beyond",
    url: "https://www.healthychildren.org/English/ages-stages/baby/Pages/Transitional-Objects.aspx",
  },
  ifpLoss: {
    name: "Familienhandbuch (IFP Bayern) – Wie Kinder Verlust erleben",
    url: "https://www.familienhandbuch.de/babys-kinder/erziehungsfragen/allgemein/WieKinderVerlusterleben.php",
  },
  kgiNight: {
    name: "kindergesundheit-info.de (BIÖG) – Gute Voraussetzungen für die Nacht",
    url: "https://www.kindergesundheit-info.de/themen/schlafen/1-6-jahre/schlafvoraussetzungen/",
  },
  mountSinaiTransitions: {
    name: "Mount Sinai Parenting Center – Handling Transitions",
    url: "https://parenting.mountsinai.org/parent-guide/handling-transitions",
  },
  khFlyingEars: { name: "Nemours KidsHealth – Flying and Your Child's Ears", url: "https://kidshealth.org/en/parents/flying-ears.html" },
  aapFlying: {
    name: "American Academy of Pediatrics (HealthyChildren.org) – Flying With Baby",
    url: "https://www.healthychildren.org/English/safety-prevention/on-the-go/Pages/Flying-with-Baby.aspx",
  },
  bvkjFlying: {
    name: "kinderaerzte-im-netz.de (BVKJ) – Flugreisen mit Kindern: beim Starten und Landen Druckausgleich unterstützen",
    url: "https://www.kinderaerzte-im-netz.de/news-archiv/meldung/flugreisen-mit-kindern-beim-starten-und-landen-druckausgleich-unterstuetzen/",
  },
  zttTravel: {
    name: "Zero to Three – Survival Strategies for Traveling With Your Baby or Toddler",
    url: "https://www.zerotothree.org/resource/survival-strategies-for-traveling-with-your-baby-or-toddler/",
  },
} satisfies Record<string, ParentsSource>;

/** Each story's parents' page by story id. */
export const PARENTS: Record<string, StoryParents> = {
  wut: {
    points: [
      "Bruno's tower falls, and the anger is bigger than he is. A tantrum at this age is not defiance: a toddler doesn't yet have the words or the self-control for such a big feeling.",
      "Mama stays beside him, calm, and only names the feeling: “You're angry.” A big reaction from us makes the storm bigger; a quiet one helps it pass.",
      "The limit stays – no throwing – but the anger may come out in a way that hurts no one, stamping on a cushion. Afterwards there is a cuddle and the tower is built again: no punishment, and no giving in either.",
      "If you feel your own anger rising, it's fine to step away for a moment and breathe before you go back.",
    ],
    sources: [PARENTS_SOURCES.zttTantrums, PARENTS_SOURCES.kgiDefiance, PARENTS_SOURCES.elternseinAnger],
  },
  hauen: {
    points: [
      "Hitting and biting are very common around two: the feeling is big and the words are still few. It says nothing bad about your child.",
      "Papa stays calm, holds Tapsi's paw and says briefly what happened: “You were angry. Hitting hurts.” Never hit or bite back – it teaches the very thing you want to stop – and shaming doesn't help either.",
      "The child who was hurt is comforted, and Tapsi may help make it better. Then Tapsi learns what to do next time: hold out a paw and say “Stop! Mine!”",
      "If hitting or biting happens very often, in many places, or goes on past the age of three, talk to your paediatrician.",
    ],
    sources: [PARENTS_SOURCES.zttAggressive, PARENTS_SOURCES.aacapBiting, PARENTS_SOURCES.bvkjBiting],
  },
  abwechseln: {
    points: [
      "Sharing is hard before about three or four: a young child can't yet see a thing from someone else's side. That is no failure, of the child or of you.",
      "Taking turns is easier than sharing. Grandma names Bruno's feeling – “Waiting is hard” – and counting to ten tells when a turn is over: the counting decides, not the grown-up, and the one waiting can count along.",
      "Give each turn enough time, and let the one waiting be disappointed: that feeling is real, and it passes sooner when someone sees it.",
    ],
    sources: [PARENTS_SOURCES.zttSharing, PARENTS_SOURCES.ifpMediators, PARENTS_SOURCES.kgiFairness],
  },
  wiedergut: {
    points: [
      "A quarrel or a push is part of playing together at this age, and most of the time children play on by themselves. When it does go wrong, nobody needs to be the guilty one.",
      "First comfort both and let things calm down. Then each child says what they wanted – “I wanted to dig too” – and often both wishes fit together, so the children find the way on themselves.",
      "A “Say sorry!” on command means little to a toddler. It helps more to point to how the other one feels, and to say sorry yourself when you got something wrong: children learn it from us.",
    ],
    sources: [PARENTS_SOURCES.zttChallenging, PARENTS_SOURCES.zttEmpathy, PARENTS_SOURCES.kgiFairness, PARENTS_SOURCES.ifpMediators],
  },
  troesten: {
    points: [
      "From about a year and a half, children begin to understand that others have feelings of their own. Empathy grows slowly over many years, and small moments like this one help it along.",
      "Bruno sees that Tapsi is sad and does something: he asks, brings his teddy, strokes Tapsi's back. Grown-ups help by naming how the other one feels and suggesting something kind to do.",
      "In the evening Mama says what Bruno did: “You saw Tapsi was sad, and you helped.” Praise that names the deed tells a child more than a general “well done”.",
    ],
    sources: [PARENTS_SOURCES.zttEmpathy, PARENTS_SOURCES.aapShape, PARENTS_SOURCES.kgiSocial],
  },
  verschieden: {
    points: [
      "Children notice differences early – who is tall, who wears glasses, who rides in a wheelchair. That is a normal part of learning about the world, nothing to be embarrassed about.",
      "When your child asks, answer calmly, simply and truthfully, as Ella does: “My legs can't walk. My wheels take me everywhere!” Hushing a question teaches that differences are bad or forbidden.",
      "The story starts from what all the children share – their group, their games, their song – and each one helps in their own way. A picture book is a good way into talking about difference.",
    ],
    sources: [PARENTS_SOURCES.zttDifferences, PARENTS_SOURCES.embraceRace, PARENTS_SOURCES.kinderwelten],
  },
  geschenk: {
    points: [
      "Around two, children discover themselves as a person of their own, and “mine” comes with it. Giving something lovely away is hard then – that is growing up, not selfishness.",
      "Mama names the feeling instead of hurrying Tapsi: “You'd like the ball yourself. That's hard.” Patience helps more than talking a child round.",
      "Then Tapsi sees Lina's happy face. Pointing a child to the other's joy links what it did with how the friend feels – and that stays longer than any praise.",
    ],
    sources: [PARENTS_SOURCES.zttMonth29, PARENTS_SOURCES.zttEmpathy, PARENTS_SOURCES.kgiFairness],
  },
  zuschauen: {
    points: [
      "One- and two-year-olds play next to each other long before they play together. Watching from the edge is a real way of joining in: children learn a lot by looking.",
      "Grandma doesn't push: “Let's just watch for a while.” Some children take longer to warm up; with time, a safe lap and no pressure, they move closer when they are ready.",
      "Try not to call your child shy – asking a child not to be shy is like asking it not to be itself. A quiet place like the sandpit is an easy first spot to play side by side.",
    ],
    sources: [PARENTS_SOURCES.zttShy, PARENTS_SOURCES.zttParallel, PARENTS_SOURCES.kgiSocial],
  },
  allein: {
    points: [
      "Two-year-olds want to do things themselves, and the frustration when something won't work belongs to learning. A stuck zip is a chance to grow confidence.",
      "Mama doesn't take over. She waits, says how hard it is, and asks what help Bruno wants. Help just enough to get past the hard part, and let your child take the next step alone.",
      "Asking for help is a strength too, as Bruno shows with the puzzle. Praise the trying – “You kept on trying” – more than the result.",
    ],
    sources: [PARENTS_SOURCES.zttConfidence, PARENTS_SOURCES.zttSocialEmotional, PARENTS_SOURCES.kgiDevelopment],
  },
  krank: {
    points: [
      "A fever is the body fighting an infection. What helps most is rest, plenty to drink and someone close. Fever medicine is only for a child who is clearly suffering, and never aspirin. Under the arm, as in the story, a thermometer can read too low in small children.",
      "Never force medicine: a struggling child can choke or be sick. Many toddlers go along when they hold the syringe themselves or may choose something small. Give it sitting upright, slowly into the cheek, and never call medicine sweets.",
      "Get medical advice if a baby under three months has 38 °C or more, if your child drinks little, has a rash, a stiff neck or trouble breathing, is very sleepy and hard to wake, if the fever lasts – under two years, German paediatric advice says after one day – or whenever you are worried.",
    ],
    sources: [
      PARENTS_SOURCES.nhsFever,
      PARENTS_SOURCES.kgiFever,
      PARENTS_SOURCES.kgiMedicine,
      PARENTS_SOURCES.aapMedicineRefusal,
      PARENTS_SOURCES.khMedicine,
      PARENTS_SOURCES.aapTantrums,
    ],
  },
  pieks: {
    points: [
      "Honest words help more than “It won't hurt at all”: say it will prick for a moment and that you'll be there. Children from about three are best told shortly before what happens and what helps. No scary stories, and no threats with the doctor.",
      "Hold a small child on your lap or in your arms, and distract them – a favourite toy, a book, soap bubbles. Afterwards cuddle and comfort, and never scold a child for crying. Breathing like blowing out a candle, as Bruno does, is named for older children; for the little ones holding and distraction help most.",
      "Ask the doctor beforehand about a numbing patch or cream, which goes on 30 to 60 minutes before. A little soreness or a slight fever afterwards is normal; a cool damp cloth helps, and call the doctor if something worries you.",
    ],
    sources: [PARENTS_SOURCES.kgiVaccination, PARENTS_SOURCES.cdcShots],
  },
  krankenhaus: {
    points: [
      "Tell a toddler a day or two before, honestly and in simple words, and stay calm: small children pick up our fear. Make sure your child knows the operation is not a punishment for anything.",
      "Playing it through with a teddy and a doctor's kit, reading about hospitals and packing the bag together make the strange place familiar. Say that you'll be there before and after, and call the anaesthetic a special sleep medicine, so it isn't mixed up with an ordinary nap.",
      "Many hospitals let a parent sleep beside the child. In Germany health insurance usually pays when the doctor confirms it is needed, generally up to the age of nine; ask beforehand. Afterwards small setbacks, like wetting again or sleeping badly, can happen – be patient.",
    ],
    sources: [
      PARENTS_SOURCES.aapAnesthesia,
      PARENTS_SOURCES.chopSurgery,
      PARENTS_SOURCES.khSurgery,
      PARENTS_SOURCES.kgiHospital,
      PARENTS_SOURCES.bvkjOperation,
    ],
  },
  geschwister: {
    points: [
      "Tell your child early, and tie it to something a toddler can grasp: the growing tummy, or a season, like “the baby comes in winter”. Be honest that a newborn mostly sleeps, drinks and cries. Don't promise a playmate – your child would only be let down.",
      "Get big changes like a new bed, another room or the potty done well before the birth, or leave them until the baby has settled in. Talk beforehand about who stays with your child while you are away, and that you'll come back.",
      "Afterwards many children want a bottle again, have accidents or talk like a baby. That is normal: give the attention they are looking for instead of saying “act your age”. Your child may say that the baby is a nuisance. But stop it at once if the baby gets hurt.",
      "Let your child help if they like, with a nappy or the pram, but never make them. And keep a little time every day for this child alone, for example while the baby sleeps. It helps against jealousy.",
    ],
    sources: [PARENTS_SOURCES.aapNewBaby, PARENTS_SOURCES.khNewSibling, PARENTS_SOURCES.ifpNewBaby],
  },
  kinderarzt: {
    points: [
      "Tell your child beforehand, in friendly and plain words, what will happen: being weighed and measured, the doctor listening with the stethoscope, looking into ears and mouth, and tapping the knee. Play it through at home with a teddy or a doll. A check-up is something every child has, never a punishment.",
      "Be honest. If your child is scared, don't wave it away with “there's nothing to be afraid of”: say that you understand. If you don't know whether something will happen, say “I'm not sure, we can ask the doctor”, and promise that you'll stay in the room the whole time.",
      "Crying in the middle of it is common. A small child may sit on your lap for the ears, the head resting against your chest, and looking into the ear usually doesn't hurt. Tell the doctor what has helped your child before – many let a child hold an instrument or try it on a cuddly toy first – and bring a favorite book for the wait.",
      "In Germany the U7 is due between 21 and 24 months and the U7a between 34 and 36 months: the doctor weighs and measures, looks at moving, hands, talking and seeing, and checks the vaccinations, so bring the yellow booklet, the insurance card and the vaccination record. In other countries the check-ups come at other ages; write down your most important questions beforehand.",
    ],
    sources: [
      PARENTS_SOURCES.khDoctor,
      PARENTS_SOURCES.cmiDoctor,
      PARENTS_SOURCES.kpEarExam,
      PARENTS_SOURCES.bmgCheckups,
      PARENTS_SOURCES.kgiU7,
      PARENTS_SOURCES.nhsReviews,
      PARENTS_SOURCES.aapWellChild,
    ],
  },
  windel: {
    points: [
      "Most children learn to use the potty in their third year, some at two and others only at four; before about 18 months the body usually isn't ready. A calm time is best to begin, not during a move or right after a new baby. The sources differ on waiting for signs: American pediatricians watch for a diaper dry for two hours or a child saying it's wet, while the NHS and ERIC say you needn't wait for them.",
      "Prepare with picture books and simple words for wee and poo. Let your child sit on the potty for a few minutes at set times – after waking, after meals, before going out and before bed – and never against their will. Clothes that pull down easily help, and every try is worth praise, even when nothing comes. On the big toilet a child's seat and a step make it feel safe.",
      "Accidents are part of learning: stay calm, clean up together and move on, without scolding or punishment. If your child resists or cries, pressure only makes it take longer and can even lead to constipation. Talk about what is upsetting them, take a break of a few weeks, and try again.",
      "Nights come later, and they come on their own: keep a diaper for naps and nights, and know that many children under five still wet the bed. Talk to your doctor if poos are hard or painful before leaving the diaper off, if your child is four or older and still not using the potty, or starts wetting the bed again after being dry for more than six months.",
    ],
    sources: [
      PARENTS_SOURCES.iqwigPotty,
      PARENTS_SOURCES.nhsPotty,
      PARENTS_SOURCES.khPotty,
      PARENTS_SOURCES.aapPottyAge,
      PARENTS_SOURCES.aapPottyEmotional,
      PARENTS_SOURCES.ericPotty,
      PARENTS_SOURCES.nhsBedwetting,
    ],
  },
  zahnarzt: {
    points: [
      "Play it through at home with a cuddly toy, read about it, or take your child along to a check-up of your own. Book a time early in the day, when your child is rested, and come a little earlier so there's time to look round.",
      "Tell it as something quite ordinary, in friendly words. Children's dentists advise leaving the word “hurt” out altogether. Let your child choose something: the colour of the toothbrush, or whether the cuddly toy comes along.",
      "The first visit is best when the first tooth is there, at the latest around the first birthday. In Germany public health insurance pays for six early check-ups between six months and six years of age, and for a fluoride varnish twice every half-year in that time.",
      "Let your child brush first, and then brush again yourself until school age. How much fluoride toothpaste is right depends on your child's age, and the advice differs from country to country – the first visit is a good moment to ask.",
    ],
    sources: [
      PARENTS_SOURCES.aapdFirstVisit,
      PARENTS_SOURCES.bhcDentalChecks,
      PARENTS_SOURCES.nhsChildrensTeeth,
      PARENTS_SOURCES.kzbvChildrensTeeth,
      PARENTS_SOURCES.kgiTeeth,
    ],
  },
  knie: {
    points: [
      "In the story Papa holds Tapsi first, until the crying gets quieter. Then a graze is rinsed with tap water, patted dry and covered with a plaster. Get advice if it stays dirty, or becomes red, swollen, more painful or full of pus.",
      "If the head was hit, watch your child closely, also in the following days, since signs can come hours later. Get help at once if your child was knocked out, has a seizure, vomits again and again, is unusually sleepy or hard to wake, acts strangely, has fluid or blood from the nose or ears, or has trouble walking, speaking or seeing.",
      "A baby under one with a bump, swelling or cut on the head needs urgent help, and with a child under two talk to your doctor promptly.",
    ],
    sources: [PARENTS_SOURCES.nhsCuts, PARENTS_SOURCES.nhsHead, PARENTS_SOURCES.aapHead, PARENTS_SOURCES.bvkjConcussion],
  },
  krallen: {
    points: [
      "Nails are softer and easier to cut after a bath, and a nail file is a gentle start.",
      "Go slowly: one or two nails at a time is enough. Holding the finger firmly and a little distraction help.",
    ],
    sources: [PARENTS_SOURCES.bucksNails],
  },
  sonnencreme: {
    points: [
      "In the sun, shade comes first, especially around midday, then a sun hat and clothes that cover. Babies stay out of direct sun.",
      "Use a sunscreen with a high protection factor, 50+ in German and Australian advice, about 20 minutes before going out and again every two hours and after swimming. Dots on the nose, as Tapsi makes them, turn it into a game.",
    ],
    sources: [PARENTS_SOURCES.nhsSun, PARENTS_SOURCES.rchSun, PARENTS_SOURCES.kgiSun],
  },
  traum: {
    points: [
      "Nightmares are common from about three, sometimes earlier, mostly in the second half of the night. Go to your child quickly and hold them. Let them tell about the dream without pushing, and say that dreams aren't real and that you are there.",
      "The next day, drawing the dream's figure and giving it a funny ending can take away its fright. Talk over upsetting things during the day, and keep screens away in the last hour before bed.",
      "A night terror is different: early in the night the child screams but isn't awake and won't remember it. Stay calm nearby and keep your child safe, without waking, holding or talking to them. See your doctor if nightmares come often or after a frightening event, or if night terrors start after five.",
    ],
    sources: [PARENTS_SOURCES.aapNightmares, PARENTS_SOURCES.nhsNightTerrors, PARENTS_SOURCES.kgiNightmares],
  },
  aufwachen: {
    points: [
      "Some children wake from a nap grumpy and need time: waking from deep sleep is harder. Tantrums come most easily when a child is tired or hungry.",
      "Stay calm and close, without hurrying, as Mama does. Daylight through the curtains and something to eat help many children get going.",
      "Once the worst has passed, a small choice can help. If it happens every day, look at whether your child is getting enough sleep.",
    ],
    sources: [PARENTS_SOURCES.aapTantrums, PARENTS_SOURCES.kgiMorning, PARENTS_SOURCES.trottiInertia],
  },
  schatten: {
    points: [
      "Night fears often begin in the second year, when imagination grows. Take them seriously: “There are no monsters” doesn't make the fear smaller.",
      "Look together at what is really there, as Tapsi does with the flashlight: it gives the facts and the feeling of being safe. A small light, a door left ajar and a cuddly toy help too.",
      "Fewer exciting or scary pictures before bed help as well. If fears take over and don't ease, or come by day too, talk to your paediatrician.",
    ],
    sources: [PARENTS_SOURCES.kgiNightFears, PARENTS_SOURCES.betterHealthFear, PARENTS_SOURCES.cincyBedtime, PARENTS_SOURCES.aapNightmares],
  },
  probieren: {
    points: [
      "Many children refuse new food between two and six – it is a phase. Often a food has to be offered eight to ten times or more before a child eats it, and looking, smelling and touching all count as steps.",
      "You decide what comes on the table; your child decides whether and how much to eat. No pressure, no punishment and no food as a reward: pressure makes the refusing worse.",
      "Eat the food yourself and eat together, since children copy. See your doctor if your child refuses almost everything, never seems hungry, often vomits, or if you worry about the weight.",
    ],
    sources: [PARENTS_SOURCES.satter, PARENTS_SOURCES.gilPicky, PARENTS_SOURCES.nhsFussy, PARENTS_SOURCES.kgiEating],
  },
  anschnallen: {
    points: [
      "Stopping play is hard. Say beforehand what comes next, and name the feeling first: “You'd rather play.”",
      "A choice where both answers are fine for you helps: “Do you want to climb in by yourself, or shall I lift you in?” If your child still resists, lift them in calmly and keep talking softly. Buckling up on every trip, with everyone who drives, makes the fuss smaller.",
      "The straps must be snug: at the shoulder you can't pinch any slack. Take thick jackets off and lay the coat over the buckled straps. Small children ride facing backwards for as long as their seat allows.",
    ],
    sources: [PARENTS_SOURCES.zttDefiance, PARENTS_SOURCES.aapCarSeats, PARENTS_SOURCES.adacBelt],
  },
  anziehen: {
    points: [
      "Toddlers want to help and to decide. Let your child hold the nappy, choose between two jumpers and do what they can – help just enough.",
      "Avoid “…, okay?” where there is no real choice; offer a few choices that are all fine for you. Say what comes next, go at your child's pace, and give a warning before playing has to end.",
      "A game makes it easier – peekaboo with the jumper, counting toes with the socks. Every child learns to dress at their own pace: it is not a race.",
    ],
    sources: [PARENTS_SOURCES.zttDiapering, PARENTS_SOURCES.zttMonth20, PARENTS_SOURCES.zttDefiance, PARENTS_SOURCES.kgiDefiance],
  },
  gewitter: {
    points: [
      "Thunder is one of the most common fears of small children. Take it seriously and stay close and calm; “You don't need to be scared” doesn't help, and nobody has to be brave.",
      "Simple facts help: thunder is the noise lightning makes, and indoors you are safe. Counting from the flash to the boom shows the storm moving away – the longer the count, the further away it is.",
      "A cosy cave and a cuddle are just right. If a fear lasts and spoils everyday life, talk to your paediatrician.",
    ],
    sources: [PARENTS_SOURCES.aapFears, PARENTS_SOURCES.kgiAnxiety, PARENTS_SOURCES.khStorm, PARENTS_SOURCES.nwsThunder],
  },
  silvester: {
    points: [
      "Tell your child beforehand that it will be very loud, and stay close to comfort them. Watching from behind a closed window, far away, is safest for young ears.",
      "Fireworks close by can be loud enough to harm hearing at once. Outside, keep well away – about 150 metres – and use well-fitting ear defenders, which suit children better than ear plugs.",
      "If your child's ears ring or hurt afterwards, especially into the next day, see your doctor.",
    ],
    sources: [PARENTS_SOURCES.kgiFireworks, PARENTS_SOURCES.ashaFireworks, PARENTS_SOURCES.bvkjFireworks],
  },
  schwimmbad: {
    points: [
      "Getting used to water happens through play, never by force: let your child pour water over their own hand or face, splash and blow bubbles. Never dunk a child – a bad experience can hold them back for a long time.",
      "Let your child decide when to go in, as Papa does. Small children need warm water and an adult within arm's reach the whole time, even in a lesson.",
      "Children can drown quickly and silently, even with a lifeguard nearby. Keep watching, and remember that lessons don't make a child safe in water.",
    ],
    sources: [PARENTS_SOURCES.dlrgWater, PARENTS_SOURCES.unswSwim, PARENTS_SOURCES.aapSwim, PARENTS_SOURCES.rchWater],
  },
  hund: {
    points: [
      "Many small children are afraid of big dogs. Don't push your child to be brave: it takes time, and watching from far away is a good start.",
      "Always ask the owner first, and only touch a dog when they say yes. Let the dog sniff a still hand, then stroke the back gently, away from face and tail – and never run away from a dog.",
      "Leave a dog alone while it eats or sleeps, and never leave a small child alone with a dog, even a familiar one.",
    ],
    sources: [PARENTS_SOURCES.aapFears, PARENTS_SOURCES.aapDogBite, PARENTS_SOURCES.blueCross, PARENTS_SOURCES.kgiAnimals],
  },
  besuch: {
    points: [
      "Being shy with people your child seldom sees is normal and can't be trained away. Give your child time to warm up slowly, close to you.",
      "Nobody has to hug or kiss – not even grandparents. A wave, a high five or a thumbs-up is fine. Tell relatives beforehand, so your child learns that their body belongs to them.",
    ],
    sources: [
      PARENTS_SOURCES.kgiStrangers,
      PARENTS_SOURCES.aapOneYear,
      PARENTS_SOURCES.aapBodies,
      PARENTS_SOURCES.childMindGatherings,
      PARENTS_SOURCES.kgiSexuality,
    ],
  },
  stopp: {
    points: [
      "When a child says “Stop!”, we stop at once – in play and when tickling too. So your child learns that their no counts, even with someone they love.",
      "Children should know that nobody may touch them unasked, even kindly meant, and that they stop too when another child says stop. Use the real names for the parts of the body: made-up names make them seem secret.",
      "Explain that surprises are good secrets, while secrets that make you sad or scared may always be told. Talk about it calmly, without frightening your child.",
    ],
    sources: [PARENTS_SOURCES.nspccPants, PARENTS_SOURCES.aapBodies, PARENTS_SOURCES.kgiSexuality, PARENTS_SOURCES.ubskm],
  },
  fest: {
    points: [
      "Many people, noise and a missed nap can overwhelm small children, and a meltdown often follows. Keep sleep and meals as normal as you can.",
      "A quiet room for a break, something familiar and food your child likes help them settle again; tell the hosts beforehand.",
      "You may leave early, or say no to an event, without feeling guilty.",
    ],
    sources: [PARENTS_SOURCES.aapHolidays, PARENTS_SOURCES.childMindGatherings],
  },
  wiederkommen: {
    points: [
      "Always say goodbye, never slip away: a child who finds the parent suddenly gone fears it could happen at any moment. Keep the goodbye short and the same every time – a longer one makes the worry last longer.",
      "Say when you come back in your child's own time – “after you sleep” – and come back when you said. Something that smells of you, like Mama's scarf, comforts.",
      "A new babysitter first spends time with the family, while the parent stays. Stay calm yourself, and avoid goodbyes when your child is hungry or tired.",
    ],
    sources: [PARENTS_SOURCES.zttSeparation, PARENTS_SOURCES.aapSeparation, PARENTS_SOURCES.msdSeparation, PARENTS_SOURCES.sesameComeBack],
  },
  verreisen: {
    points: [
      "Tell a small child about a trip only a few days before, and accept the feelings it brings. Counting the time in sleeps and crossing them off on a picture everyone can see makes it concrete.",
      "Something the child gives along, and something of yours left behind, link you while you are away. Keep the goodbye short, and call or video-chat on longer trips.",
      "The parent at home keeps the usual routines and meets clinginess or bad sleep with patience – and looks after their own feelings too.",
    ],
    sources: [PARENTS_SOURCES.pbsTravel, PARENTS_SOURCES.aapSeparation, PARENTS_SOURCES.zttDeployed],
  },
  umzug: {
    points: [
      "Small children miss their old home, friends and playground too: a move is a loss for them. Explain it simply before the packing starts – what changes and what stays the same – and let your child be sad.",
      "A box of their own to fill and empty gives a child back some control. Keep the favourite cuddly toy close throughout the move.",
      "Set up the child's room first, with the old bed, and keep meal and bed times. Avoid other big changes, like potty training, at the same time. Children pick up our stress, so stay as calm as you can.",
    ],
    sources: [PARENTS_SOURCES.zttRelocation, PARENTS_SOURCES.childrensMnMove, PARENTS_SOURCES.childMindMoving],
  },
  lotta: {
    points: [
      "Moving from a childminder to the Kita is two things at once: settling into something new and letting go of someone loved. Tell your child not too early, and accept every feeling, from sad to hardly anything.",
      "A goodbye ritual helps – a picture, a photo, a little present to keep as comfort. At the Kita a photo from home helps when your child misses someone.",
      "If your child wants to see the childminder again, make it happen where you can. A visit or a call shows that people don't just disappear.",
    ],
    sources: [PARENTS_SOURCES.ifpChildminderGoodbye, PARENTS_SOURCES.childMindNanny, PARENTS_SOURCES.naeycGoodbye],
  },
  hoppel: {
    points: [
      "Say “died”, and explain it with the body: it has stopped working for good, and the animal feels no pain or hunger any more. Avoid “asleep” or “gone away”: small children take words literally and may become afraid of sleep.",
      "Small children may ask again and again where the pet is. That isn't coldness – they don't understand death yet. Answer calmly each time.",
      "Let your child see that you are sad, and cry together. A small burial and talking often about happy memories help to say goodbye. A new pet is no replacement.",
    ],
    sources: [PARENTS_SOURCES.aapDeath, PARENTS_SOURCES.aapPetDies, PARENTS_SOURCES.khPetDeath, PARENTS_SOURCES.zttDeath, PARENTS_SOURCES.ifpPetDies],
  },
  zweizuhause: {
    points: [
      "Tell your child again and again that the separation is not their fault, and that it is fine to love both parents.",
      "Tears at a handover are a normal reaction to change: name the feeling and say when your child will see the other parent again. Routines need not be identical in both homes, but similar and predictable – the same good-night song, a familiar toy, a notebook that travels with the child.",
      "Keep to planned calls and visits, and never argue about or speak badly of the other parent in front of your child.",
    ],
    sources: [
      PARENTS_SOURCES.aapDivorce,
      PARENTS_SOURCES.zttDivorce,
      PARENTS_SOURCES.zttCoparenting,
      PARENTS_SOURCES.elternseinSeparation,
      PARENTS_SOURCES.sesameNotFault,
    ],
  },
  hase: {
    points: [
      "A cuddly toy helps a child through separations, at night and in strange places. It is no sign of insecurity – for a small child it is a real friend.",
      "So losing it is real grief: name it and bear the sadness with your child. Don't replace it at once, not even secretly; “We'll buy a new one” doesn't help.",
      "If you want a second identical one, bring it in early and swap them now and then; later the child may refuse it as too new.",
    ],
    sources: [PARENTS_SOURCES.aapComfortObjects, PARENTS_SOURCES.kgiNight, PARENTS_SOURCES.ifpLoss],
  },
  nachhause: {
    points: [
      "Stopping play is hard for small children. Warn them early, with a count they can follow: “Two more slides, then we go.” Use the same words every time.",
      "Name the feeling – “You love the slide” – and then follow through, calmly and without giving in. Understanding doesn't move the limit.",
      "Give your child a part of their own: a job like carrying the bucket, or a choice like hopping or creeping home. A game makes the way easier.",
    ],
    sources: [PARENTS_SOURCES.zttDefiance, PARENTS_SOURCES.mountSinaiTransitions, PARENTS_SOURCES.kgiDefiance, PARENTS_SOURCES.zttChallenging],
  },
  fliegen: {
    points: [
      "Children's ears even out pressure less easily, so they can hurt for a while, most of all on the way down. Swallowing helps: something to drink at take-off and at landing, a dummy or a bottle for the little ones, and yawning. Keep your child awake for take-off and landing.",
      "After an ear infection or ear surgery in the weeks before, ask your doctor before flying.",
      "Bring the cuddly toy and the bedding your child knows, and keep the usual bedtime song. In a new place children often need more comfort and sleep worse for a few days.",
    ],
    sources: [PARENTS_SOURCES.khFlyingEars, PARENTS_SOURCES.aapFlying, PARENTS_SOURCES.bvkjFlying, PARENTS_SOURCES.zttTravel],
  },
};
