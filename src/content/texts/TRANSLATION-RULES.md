# How each language sounds in the app

Read this before writing or translating a text (root `CLAUDE.md`, Language and style, says when and where; this file says
how). It comes from proofreading every text of the app in all seven languages on 16 December 2026 (study `textpruefung` in
`src/content/research/`): what was wrong more than once is a rule here. Where a test can see a slip, `wording.test.ts`
beside this file does. New feedback on a language goes into its section.

## Every language

- Translate the sentence a parent would say at that moment, never the words of the source. Most of what was found was
  understandable and stiff: a caption „Womit geht das?“ translated word by word is a question from an office in six languages.
  Ask with the verb of the picture („What do we cut it with?“).
- After translating, check every pronoun against the noun in **this** language: its gender came from the German or English
  noun again and again (Russian, Spanish, Arabic).
- Games, stories, pictures and things have one name: take it from the card, the picture's title or the story, also inside a
  search text (`seo.<lang>.ts`) – never translate a name anew there.
- Tapsi is no boy and no girl, and neither is the child listening: no „he“, no past tense, participle or short adjective
  that shows it. Say „Tapsi“ again, or turn the sentence.
- A title or caption is a small phrase with a fitting verb form, not a row of nouns or bare infinitives.
- „Too much“, „again“, „still“, „one more“ need what they belong to; literal translations leave them hanging.
- A caption in `captions.ts` or `content.scenes.*` and its spoken twin say the same: change both or neither.
- **A line with a recording is never changed on the way**: the words and the voice would part. A better wording for it goes
  onto the list of study `textpruefung` (idea A-74) until it is recorded anew.

## German

- „Tipp“ is advice. A finger's tap is „Tippen“ or „Antippen“, and things are „angetippt“, never „getippt“ or „abgetippt“
  (that is copying a text on a keyboard).
- Grown-ups are „Sie“ or „Ihr“ as the page has it, never a sudden „euer“; one page keeps one of them.
- Two subjects joined by „und“ take the plural. A transitive verb needs who does it, a passive or „sich“ („wird zerdrückt“).
- No English showing through: „für jeden Schlaf“, „bis die Tränen fertig sind“, „rund und rund“.
- In a long search text „es“ and „ihn“ need their noun in the same sentence; an inserted thought stands between dashes.
- One word: obendrauf, aneinanderreiben, freiräumen, drauflostippen, wiedergutmachen. After a colon a whole sentence begins with a capital.

## English

- American throughout: diaper, crib, bandage, sweater, zipper, shovel, sandbox, garbage truck, elevator, sunscreen, vacation,
  check mark, color, gray, cozy, jello; „gets a scare“, not „a fright“; „in the meadow“; „to the hospital“; fire engines go „Wee-oo“.
- A child or an animal in the picture is „they“ or has its name, never „it“. Parts of the body have an owner: „our feet“, not „the feet“.
- German „darf“ is „gets to“ or „It's okay to“ – „may“ reads as „perhaps“. German „soll“ is „We want to …“.
- German's present tense for what comes needs „will“: „Soon you'll sleep …“.
- Mom, Dad, Mama and Papa used as names have a capital; „her mom“ has none. „All by yourself“, not „alone“.
- A button says what it does: „Your own photo“, „Custom size“, „Continue“ – never „Own photo“, „Own size“, „Go on“.

## Chinese

- Feelings as a parent says them: 这真不容易, 受不了了 – never 这很难, 太多了.
- Tapsi and things need no 它, 他 or 它们: leave the pronoun out or say the name.
- 坐在什么上面, 用什么来…: a place needs 上面 or 里面, never a bare 上 or 里 before a verb.
- The dash is —— without spaces, and no space follows 。, ， or ！. Latin letters and digits are half width.

## Hindi

- A thing is named by the word for what the picture shows: झारी (watering can; झारा fries), खूँटी (coat hook; a खूँटा ties a
  cow), बेलचा (toy spade; फावड़ा is a farm hoe), पानी का गड्ढा (puddle; पोखर is a pond), बीवर (beaver; ऊदबिलाव is the otter), पीकाबू.
- One is यह and वह, never ये or वो. Mummy, Papa, Grandma and a teacher take the respect plural (मम्मी गाती हैं, दादी आईं).
- Tapsi is टैप्सी, लोमड़ी टैप्सी or नन्हा लोमड़ टैप्सी, never नन्हा लोमड़ी. A question about a लोमड़ी or भालू in a job goes without a
  gendered verb (आँखों के आगे क्या लगाते हैं?).
- Before को, की, पर the noun takes its oblique form (गुफ़ा के खोजी को): a template never puts a title right before one of them.
- The Kita is प्ले स्कूल (two words), in the childminder's story डेकेयर, the childminder होम डेकेयर – no किंडरगार्टन, नर्सरी, क्रेश or आया.
- Quotes are “ ”, never „ “. Calling several ends in -ओ without a dot (चुसनियो!). To a dog: never कुत्ते!, an insult.
- No English verbs: paper उड़कर कूड़ेदान में जाता है, it does not „fly in the bin“.

## Spanish

- Never „¿Con qué se hace?“ or „¿En qué se hace?“: ask with the verb of the picture.
- Words both sides of the Atlantic understand: tomar or agarrar (never coger), inodoro, enjuagar, computadora, estantería,
  curita, enseguida, estación de bomberos. Grown-ups are usted, their child „su peque“; the child is tú.
- Nothing that shows Tapsi's gender: no lo, la, le as a man's pronoun, no participle („cansado“).
- Dashes are closed up round the inserted thought –así–, and „…“ has no space before it.

## Arabic

- Tanwin is always written: أيضًا، جدًا، شكرًا، معًا، فورًا، دائمًا.
- No يتم and no passive in a question to a child: بماذا نقصّه؟ – never بماذا يتم ذلك؟
- „Still“ is ما زال, „one more“ is أخرى or مرة أخرى; a trailing بعد is dialect, and right before a noun it reads „after“.
- „Down“ is إلى الأسفل, never إلى تحت. No regional words (بلية، بوظة، برطمان): كرة، مثلجات, مرطبان.
- What comes in twos takes the dual (عينان، جناحان، كماشتان). معًا needs more than one subject; يُري needs whom it is shown to, else يعرض.
- A sung „la la la“ is لالالا – with commas (لا، لا، لا) it says „no, no, no“. To a dog: يا كلبي, never يا كلب, which is an insult.
- A number and its noun: 1 and 2 without the digit (ساعة واحدة، ساعتان), 3 to 10 with the plural, from 11 on with the singular.

## Russian

- Tapsi and the child: never сам, он, его, a past tense or a short adjective (большой, рад). Use the present, say «Тапси» again, or
  «своими лапками», «без помощи», «мне хочется», «тебе страшно».
- One breathes in and then blows: «вдохни поглубже и подуй», never «подуй глубоко». Blowing sounds «ф-ф-ф»; «фу» means „yuck“.
- «слишком» never stands alone: «слишком много», «слишком трудно». „Some day“ is «когда-нибудь», not «однажды».
- Questions as for Spanish and Arabic: «Чем их стригут?», never «Чем это делается?».
- Bear and fox parents are lower case with a hyphen: папа-медведь, мама-медведица, бабушка-медведица.
- A washcloth is салфетка (мочалка scrubs), a robin зарянка, little babies «самые маленькие». In a list after «с» every word keeps its case.
