/**
 * The game world in English. Only words: numbers and rules come from the German original (content.ts).
 * Everything is invented and silly on purpose. No real companies, countries or methods.
 */
import type { BigMood, INTERN, Persona, Scheme, ShopItem, MissionDef } from "./content";
import type { BOSS, HAPPENINGS } from "./rules";

interface PersonaWords extends Pick<Persona, "name" | "tagline" | "traits" | "likes" | "dislikes" | "lines"> {
  intel: Record<string, { label: string; keywords: string[] }>;
  baiter?: Pick<NonNullable<Persona["baiter"]>, "realName" | "realTagline" | "reveal" | "exposed">;
  moods?: Record<string, Pick<BigMood, "label" | "hint" | "enter">>;
}

interface English {
  personas: Record<string, PersonaWords>;
  schemes: Record<string, Pick<Scheme, "title" | "goal" | "keywords" | "echo" | "things" | "dept" | "pitch">>;
  shop: Record<string, Pick<ShopItem, "title" | "text" | "soloText">>;
  missions: Record<string, Pick<MissionDef, "title">>;
  intern: typeof INTERN;
  boss: typeof BOSS;
  happenings: Record<keyof typeof HAPPENINGS, { title: string; text: string }>;
}

export const EN: English = {
  personas: {
    gustav: {
      name: "Gustav Grumblebeard",
      tagline: "Retired lighthouse keeper, 71 · seagull whisperer",
      traits: ["🧐 Suspicious", "🐦 Loves seagulls", "👂 Hard of hearing"],
      likes: ["seagull", "gull", "lighthouse", "sea", "ocean", "sailor", "ship", "anchor", "helga", "toast"],
      dislikes: ["immediately", "hurry", "urgent", "insurance", "app", "online", "cloud"],
      intel: {
        hamster: { label: "His hamster is called “Sir Nibbleton”.", keywords: ["nibbleton"] },
        helga: { label: "His favourite seagull is called “Helga”.", keywords: ["helga"] },
      },
      lines: {
        greet: ["Hello? HELLO? Who's there? Speak up, I've got a seagull on the roof!", "Grumblebeard here. Loud and clear, please, young person!"],
        up: ["Hm. That sounds sensible.", "You remind me of a good sailor."],
        down: ["I don't believe a word of it.", "In my day we'd have called that nonsense."],
        neutral: ["What was that? Slower, please.", "Hm. Go on."],
        pay: ["Fine, fine. Here are your Bro-Bucks. But if the toast burns, I'm sending the gulls!"],
        hangup: ["That's enough! I'm hanging up and feeding my seagulls. Goodbye!"],
        timeout: ["I have to go, the lighthouse is calling. Goodbye!"],
      },
    },
    kiki: {
      name: "Kiki Sparkledust",
      tagline: "Influencer, 24 · 3 followers (2 of them bots)",
      traits: ["✨ Hyper", "📱 Always live", "⏱ Very impatient"],
      likes: ["viral", "followers", "trend", "trending", "exclusive", "story", "likes", "glitter", "influencer", "famous", "mega"],
      dislikes: ["boring", "form", "wait", "later", "patience", "complicated"],
      intel: {
        cactus: { label: "Her cactus “Pricklepit” has its own account.", keywords: ["pricklepit"] },
        yacht: { label: "She dreams of a glitter yacht.", keywords: ["yacht"] },
      },
      lines: {
        greet: ["Omg hiii! I'm live right now, so be quick, okay? #busy", "Kiki here! Is this a collab offer?? 😍"],
        up: ["Omg yes!", "That's SO going in my story!"],
        down: ["Ugh. Boring.", "That's so 2019."],
        neutral: ["Wait, my ring light fell over.", "Hm? Sorry, I was filming myself."],
        pay: ["Omg YES! Transfer's done! Unboxing tomorrow, live, 4 am! #sponsored #byme"],
        hangup: ["Yeah no. I'm swiping you away. Byeee! 👋"],
        timeout: ["Gotta go, my cactus is trending! Byeee!"],
      },
    },
    balduin: {
      name: "Prof. Dr. Baldwin Button",
      tagline: "Button scientist, 63 · counts everything twice",
      traits: ["🤓 Pedantic", "📏 Counts everything", "📚 Loves big words"],
      likes: ["science", "scientific", "study", "percent", "professor", "precise", "precisely", "statistics", "button", "research", "exact", "exactly"],
      dislikes: ["roughly", "somehow", "maybe", "lol", "whatever", "kinda", "stuff"],
      intel: {
        buttons: { label: "He owns exactly 4711 buttons.", keywords: ["4711", "button collection"] },
        cat: { label: "His cat is called “Doctor Purr”.", keywords: ["purr"] },
      },
      lines: {
        greet: ["Button speaking. Professor Button. You have exactly 30 seconds.", "Good day. State your name, institution and hypothesis."],
        up: ["A sound argument.", "Remarkable. Continue."],
        down: ["That is scientifically untenable.", "I request a source."],
        neutral: ["Please be more precise.", "I am taking notes."],
        pay: ["The data convinces me. I am transferring exactly this amount. Receipt in triplicate, please."],
        hangup: ["This conversation is statistically worthless. Good day."],
        timeout: ["Your time is up. To the second. Good day."],
      },
    },
    wilma: {
      name: "Wilma Whirlwind",
      tagline: "Racing snail trainer, 58 · always in a hurry",
      traits: ["🌪️ Hectic", "🐌 Racing snail fan", "😂 Laughs a lot"],
      likes: ["snail", "snails", "race", "racing", "win", "victory", "speed", "joke", "funny", "trophy", "champion"],
      dislikes: ["slow", "complicated", "tax", "form", "sad", "lose"],
      intel: {
        blitz: { label: "Her champion snail is called “Lightning”.", keywords: ["lightning"] },
        birthday: { label: "It's her birthday tomorrow.", keywords: ["birthday"] },
      },
      lines: {
        greet: ["Whirlwind! Quick, quick, my snails are in the middle of training!", "Hello-hello! Haha, who's this? Be quick, the race starts in a minute!"],
        up: ["Haha, brilliant!", "I like your speed!"],
        down: ["Ugh, that's too slow for me.", "Haha… no."],
        neutral: ["One second, a snail is escaping!", "Haha, what?"],
        pay: ["Sold! Haha! Bro-Bucks are on their way, faster than Lightning! And Lightning is a SNAIL!"],
        hangup: ["No, no, no! I'm off, the snails are at the finish line! Bye!"],
        timeout: ["The race is starting! Got to run! Well, crawl! Byeee!"],
      },
    },
    lotte: {
      name: "Granny Lottie Ladle",
      tagline: "Former world baking champion, 79 · loves to call back",
      traits: ["👵 Heart of gold", "🥧 Bakes for everyone", "📵 Technology? No thanks"],
      likes: ["cake", "baking", "bake", "grandson", "recipe", "tea", "garden", "plum", "strudel", "pie"],
      dislikes: ["app", "online", "update", "digital", "password", "internet", "hurry", "immediately"],
      intel: {
        kater: { label: "Her tomcat is called “Mister Strudel”.", keywords: ["strudel"] },
        kuchen: { label: "Every Sunday she bakes plum cake for the whole street.", keywords: ["plum"] },
      },
      lines: {
        greet: ["Ladle? Hello? Oh, is that my grandson? No? Who is it then?", "Granny Lottie speaking. I have a cake in the oven, so take your time."],
        up: ["Oh, you are a sweetheart.", "Well, that sounds sensible."],
        down: ["My grandson told me to be careful.", "Hm, I don't like that."],
        neutral: ["One moment, I must look after the cake…", "Pardon, dearie?"],
        pay: ["All right, dearie. Here are the Bro-Bucks. And do come round for a slice of cake!"],
        hangup: ["No, no, I don't like this one bit. I'm calling my grandson. Goodbye!"],
        timeout: ["Oh, the cake is burning! I have to go, dearie!"],
      },
    },
    ronny: {
      name: "Ronny Rocket",
      tagline: "Fitness coach, 29 · counts push-ups instead of sheep",
      traits: ["💪 Ambitious", "🏆 Wants to win", "⏱ Impatient"],
      likes: ["challenge", "win", "record", "training", "protein", "champion", "strong", "muscles", "bro", "contest", "gains"],
      dislikes: ["lazy", "break", "excuse", "weak", "boring", "sofa", "complicated"],
      intel: {
        hantel: { label: "His dumbbell is called “Dumbelina”.", keywords: ["dumbelina"] },
        tauben: { label: "He is secretly afraid of pigeons.", keywords: ["pigeon", "pigeons"] },
      },
      lines: {
        greet: ["Yo, Ronny here! I'm mid-set, so shoot, bro!", "Ronny Rocket! Keep it short, I still owe 50 push-ups."],
        up: ["Yes, bro! I like it!", "Okay, that's got power!"],
        down: ["Nah, bro, that's weak.", "Sounds like an excuse."],
        neutral: ["Wait, breather… okay, go on.", "Huh? Again, but snappy."],
        pay: ["Deal, bro! Here are the Bro-Bucks. And now: high five through the phone! ✋"],
        hangup: ["Bro, that's too weak for me. I'm off to train. Peace!"],
        timeout: ["Gotta go, my protein shake is getting warm! Later!"],
      },
    },
    paragraf: {
      name: "Petra Paperclip",
      tagline: "Head of the Stamp Office, 52 · files everything",
      traits: ["📎 Very correct", "🖋️ Loves forms", "🐢 No rush"],
      likes: ["form", "stamp", "order", "file", "documents", "application", "folder", "rule", "regulation", "paperclip", "hole punch"],
      dislikes: ["spontaneous", "chaos", "whatever", "roughly", "casual", "exception", "somehow"],
      intel: {
        stempel: { label: "Her favourite stamp is called “Stampelina”.", keywords: ["stampelina"] },
        enten: { label: "She secretly collects rubber ducks, sorted alphabetically.", keywords: ["duck", "ducks"] },
      },
      lines: {
        greet: ["Stamp Office, Paperclip speaking. Do you have a case number?", "Paperclip. Please speak clearly, I am taking minutes."],
        up: ["That is in order.", "Correct. Proceed."],
        down: ["That is not on any of my forms.", "That is against regulations."],
        neutral: ["One moment, I'm filing that…", "Which folder does this go in?"],
        pay: ["The case is approved. *stamp, stamp, stamp* The Bro-Bucks are on their way, in triplicate."],
        hangup: ["Your request is denied. *STAMP* Goodbye."],
        timeout: ["It is 4 pm. The Stamp Office is closing. Goodbye."],
      },
    },
    zwirbel: {
      name: "Count Twirl of Squeakstone",
      tagline: "Lord of the castle, 66 · owns 87 doors",
      traits: ["🎩 Very posh", "👑 Loves compliments", "💎 Hates anything cheap"],
      likes: ["castle", "crown", "carriage", "butler", "cupcake", "knight", "noble", "elegant", "moustache", "exclusive", "premium", "lordship"],
      dislikes: ["cheap", "discount", "bargain", "free", "save", "saving"],
      intel: {
        pudel: { label: "His poodle is called “Baroness Fluff”.", keywords: ["fluff", "poodle"] },
        teddy: { label: "He only sleeps with his teddy, “Sir Cuddles”.", keywords: ["cuddles", "teddy"] },
      },
      lines: {
        greet: ["Squeakstone Castle, the Count in person. My butler has the day off. You wish?", "This is the Count. Do be elegant about it."],
        up: ["How exquisite!", "You have style, I must say."],
        down: ["How ordinary.", "That is beneath me."],
        neutral: ["One moment, I am twirling my moustache.", "Continue. But nobly."],
        pay: ["Exquisite! My butler shall bring the Bro-Bucks on a silver tray. Ah no, he has the day off."],
        hangup: ["How uncouth! I am having the drawbridge raised. Adieu!"],
        timeout: ["It is cupcake time. A count never keeps cupcakes waiting. Adieu!"],
      },
    },
    dezibel: {
      name: "DJ Decibel",
      tagline: "Party DJ, 34 · hasn't been quiet since 2009",
      traits: ["📢 VERY LOUD", "🪩 Loves parties", "⚡ Full of energy"],
      likes: ["party", "music", "bass", "beat", "dance", "dancing", "concert", "stage", "remix", "disco", "confetti", "loud"],
      dislikes: ["quiet", "silence", "sleep", "shh", "slow", "cosy", "form"],
      intel: {
        stoepsel: { label: "He secretly wears earplugs with unicorns on them.", keywords: ["earplug", "earplugs", "unicorn", "unicorns"] },
        wumms: { label: "His favourite speaker is called “Mrs. Boom”.", keywords: ["boom"] },
      },
      lines: {
        greet: ["YO YO YO! DJ DECIBEL ON THE MIC! WHO'S INTERRUPTING MY SOUNDCHECK?", "HELLO?! LOUDER PLEASE! THE BASS IS ON!"],
        up: ["THAT SLAPS!", "YEAH MAN! KEEP GOING!"],
        down: ["Boo. That kills the mood.", "That's quieter than my fridge."],
        neutral: ["One sec, turning up the bass…", "WHAT? AGAIN! LOUDER!"],
        pay: ["DEAL! *CONFETTI CANNON* The Bro-Bucks are coming on the beat: boom, boom, boom!"],
        hangup: ["Nah, you're killing the vibe. I'm turning you down now. *click*"],
        timeout: ["SORRY, MY SET IS STARTING! HANDS UP! BYEEE!"],
      },
    },
    bluemchen: {
      name: "Mr. Flowers",
      tagline: "Claims to be a hobby gardener, 45",
      traits: ["🌷 Super friendly", "🪴 Loves fertiliser", "😇 Says yes to everything"],
      likes: ["garden", "flower", "flowers", "rose", "roses", "fertiliser", "tomato", "plant", "watering"],
      dislikes: ["police", "agent"],
      intel: { badge: { label: "There's “Badge_Agent_Crumb.pdf” on his desktop. He is a scambaiter!", keywords: ["crumb", "agent", "scambaiter", "badge"] } },
      lines: {
        greet: ["Oh, how lovely, a phone call! I was just watering my tomatoes. What can I do for you?"],
        up: ["Oh, how exciting! Tell me EVERYTHING. Very slowly, please.", "Yes! Yes, of course! And then?"],
        down: ["Oh, I didn't quite get that. Could you repeat it? Three times?"],
        neutral: ["How do you spell that? With one or two fertilisers?", "One moment, I'll get a pen. And a tea. And my garden shears."],
        pay: ["Of course I'll pay! Just one more moment…"],
        hangup: ["Oh, I must water the roses. See you soon!"],
        timeout: ["Hee hee. Thank you for all the time you have given me."],
      },
      baiter: {
        realName: "Agent Crumb",
        realTagline: "Scambaiter · wastes scammers' time with passion",
        reveal: ["HAHA! Gotcha! I'm Agent Crumb and I've been stringing you along the whole time. Now it's MY turn!"],
        exposed: ["Drat! Busted! How did you… Agent Crumb is retreating. *hangs up*"],
      },
    },
    teekanne: {
      name: "Auntie Trudy Teapot",
      tagline: "Claims to collect teacups, 61",
      traits: ["🫖 Has all the time in the world", "🧶 Knits on the side", "😊 Finds everything fascinating"],
      likes: ["tea", "cup", "teacup", "knitting", "wool", "biscuits", "collect", "camomile"],
      dislikes: ["police", "inspector", "coffee"],
      intel: { badge: { label: "In the folder “Knitting patterns” there's “Mission_Inspector_Cookie.pdf”. She is a scambaiter!", keywords: ["inspector", "scambaiter", "cookie", "detective"] } },
      lines: {
        greet: ["Yoo-hoo? Oh, how nice of someone to call! Wait, I'll put the kettle on first.", "Trudy Teapot, hello! I have absolutely nothing to do today."],
        up: ["No, how thrilling! And then?"],
        down: ["Oh, I didn't catch that. Once more from the top, please."],
        neutral: ["One moment, I dropped a stitch. While knitting, I mean."],
        pay: ["Of course I'll pay! Right after my tea…"],
        hangup: ["Oh, the kettle is boiling over! See you soon!"],
        timeout: ["Hee hee. Such a nice long call. That was on purpose."],
      },
      baiter: {
        realName: "Inspector Cookie",
        realTagline: "Scambaiter · keeps call centers busy until the tea is cold",
        reveal: ["HA! Tea, my foot! I'm Inspector Cookie and I've been stringing you along the whole time. Now you get cats!"],
        exposed: ["Oh, knit and purl! How do you know? Inspector Cookie is retreating. *hangs up*"],
      },
    },
    donner: {
      name: "Director Thunderclap",
      tagline: "Tycoon, 59 · owns 4000 toasters and a volcano",
      traits: ["🌩️ Very moody", "💼 Filthy rich", "📞 Only calls once"],
      likes: [],
      dislikes: [],
      intel: {
        ente: { label: "His rubber duck is called “Captain Squeak”.", keywords: ["squeak", "rubber duck"] },
        ballon: { label: "He is afraid of balloons.", keywords: ["balloon", "balloons"] },
        oper: { label: "He sings opera in the shower. Badly, but loudly.", keywords: ["opera", "shower"] },
        clown: { label: "As a child he wanted to be a clown.", keywords: ["clown"] },
        keks: { label: "There is only a cookie jar in his safe.", keywords: ["cookie", "safe"] },
      },
      lines: {
        greet: ["THUNDERCLAP HERE! I have 4000 toasters, 900 fridges and exactly five minutes. WHO IS THIS?"],
        up: ["Hm! Go on!"],
        down: ["Nonsense!"],
        neutral: ["Louder! And faster! And better!"],
        pay: ["THUNDER AND LIGHTNING! I'll sign! For all 4000 toasters! Nobody has entertained me this well in 30 years. Where is my golden pen?"],
        hangup: ["ENOUGH! I'd rather buy another volcano. *SLAM*"],
        timeout: ["Your five minutes are up! Time is money, and my money stays here. *SLAM*"],
      },
      moods: {
        streng: { label: "strict", hint: "He wants numbers, facts and guarantees.", enter: ["Enough chit-chat! I want FACTS! Numbers! Proof! In black and white!", "Right, let's be serious. My board is listening. What do you base that on?"] },
        gelangweilt: { label: "bored", hint: "He wants jokes, speed and presents.", enter: ["YAAAWN. This is more boring than my volcano. Entertain me!", "I'm about to fall asleep! More pep! More fun! MORE!"] },
        geruehrt: { label: "touched", hint: "He wants understanding, compliments and stories of the old days.", enter: ["Oh… you know, it can be lonely with 4000 toasters. *sniff*", "One moment, there's something in my eye. I used to have only ONE toaster. Those were the days…"] },
      },
    },
  },

  schemes: {
    toaster: {
      title: "Your toaster has a virus",
      goal: "“Toaster Vaccination”",
      keywords: ["toaster", "virus", "vaccination", "vaccine", "crumbs", "coughing", "coughs", "fever"],
      echo: "my toaster has a virus",
      things: "toasters",
      dept: "Toaster Medicine",
      pitch: ["Your toaster has a virus, I'm afraid. It's already coughing up crumbs.", "Our measurements show that your toaster has a fever. A clear case of toaster virus!"],
    },
    fridge: {
      title: "Your fridge is homesick",
      goal: "“Fridge Retreat at the North Pole”",
      keywords: ["fridge", "homesick", "north pole", "retreat", "comfort", "sad", "ice"],
      echo: "my fridge is homesick",
      things: "fridges",
      dept: "Fridge Counselling",
      pitch: ["Your fridge is homesick for the North Pole, it's humming so sadly.", "Can you hear how sadly your fridge is humming? It's homesick."],
    },
    socks: {
      title: "Your socks have expired",
      goal: "“Sock Extension”",
      keywords: ["sock", "socks", "expired", "expiry date", "best before", "shelf life"],
      echo: "my socks have expired",
      things: "socks",
      dept: "Hosiery Control",
      pitch: ["I'm afraid your socks expired last Tuesday.", "Have you checked the best before date? Your socks have expired!"],
    },
    cloud: {
      title: "Your cloud is full",
      goal: "“Cloud Emptying”",
      keywords: ["cloud", "full", "rain", "empty", "emptied", "sky", "storage"],
      echo: "my cloud is full",
      things: "clouds",
      dept: "Sky Storage",
      pitch: ["Your personal cloud in the sky is full, it's about to rain storage!", "Your cloud is 100 percent full and has to be emptied."],
    },
    goldfish: {
      title: "Your goldfish has won",
      goal: "“Goldfish Prize Fee”",
      keywords: ["goldfish", "won", "trophy", "aquarium", "prize", "competition"],
      echo: "my goldfish has won",
      things: "goldfish",
      dept: "Pet Competitions",
      pitch: ["Congratulations! Your goldfish has won the golden aquarium trophy!", "Your goldfish has won the big underwater competition!"],
    },
    gnome: {
      title: "Your garden gnome wants to emigrate",
      goal: "“Gnome Luggage Package”",
      keywords: ["gnome", "garden gnome", "emigrate", "suitcase", "wanderlust", "pointy hat"],
      echo: "my garden gnome wants to emigrate",
      things: "garden gnomes",
      dept: "Gnome Travel Agency",
      pitch: ["Your garden gnome wants to emigrate, he has already packed his suitcase.", "Your gnome has wanderlust. He's been standing at the fence with a suitcase since dawn!"],
    },
    vacuum: {
      title: "Your vacuum cleaner is in love",
      goal: "“Vacuum Couples Therapy”",
      keywords: ["vacuum", "vacuum cleaner", "in love", "broom", "heartbeat", "couples therapy", "lovesick"],
      echo: "my vacuum cleaner is in love",
      things: "vacuum cleaners",
      dept: "Household Romance",
      pitch: ["Your vacuum cleaner is in love, it sighs at the broom every night.", "Can you hear that heartbeat? Your vacuum cleaner is lovesick!"],
    },
    shadow: {
      title: "Your shadow is badly parked",
      goal: "“Shadow Parking Permit”",
      keywords: ["shadow", "parked", "parking", "permit", "parking ticket", "tickets"],
      echo: "my shadow is badly parked",
      things: "shadows",
      dept: "Shadow Management",
      pitch: ["Your shadow has been badly parked in front of our office for days.", "Your shadow already has three parking tickets, it always parks sideways!"],
    },
    mega: {
      title: "All your appliances are ill at once",
      goal: "“Bros All-Round Care”",
      keywords: ["appliances", "ill", "sick", "toaster", "toasters", "fridge", "fridges", "fever", "infected"],
      echo: "all my appliances are ill",
      things: "appliances",
      dept: "Big Client Emergencies",
      pitch: ["All your appliances are ill at once, from the toaster to the fridge!", "One toaster has infected the others. Now all 4000 have a fever!"],
    },
  },

  shop: {
    headset: { title: "Headset Deluxe", text: "Sounds so trustworthy that every caller starts with +5 trust." },
    scheme_cloud: { title: "Scheme: “Your cloud is full”", text: "New scheme! Convince callers that their fantasy cloud has to be emptied." },
    coffee: { title: "Coffee Machine 3000", text: "Caffeine turbo: +5 seconds in every minigame.", soloText: "Caffeine turbo for Paul the Intern: he hacks 5 seconds faster." },
    scheme_goldfish: { title: "Scheme: “Your goldfish has won”", text: "The caller's goldfish has allegedly won a competition. Fees apply." },
    cactus: { title: "Curt the Office Cactus", text: "Calms suspicious callers: trust drops 25% slower." },
    radio: { title: "Whisper Radio", text: "Whispered tips work better: +8 instead of +3 trust.", soloText: "Keeps you in touch with Paul the Intern: his hacks never fail again." },
    generator: { title: "Emergency Hamster", text: "Volt the hamster runs the wheel: a blackout only lasts 3 seconds." },
    orchestra: { title: "Hold Music Orchestra", text: "Music so lovely that callers stay on the line 20 seconds longer." },
    goldphone: { title: "Golden Telephone", text: "You can hear it shine: every deal pays 10% more Bro-Bucks." },
    scheme_gnome: { title: "Scheme: “Your garden gnome wants to emigrate”", text: "The gnome has wanderlust and urgently needs a suitcase." },
    scheme_vacuum: { title: "Scheme: “Your vacuum cleaner is in love”", text: "It sighs at the broom every night. Only couples therapy can help." },
    scheme_shadow: { title: "Scheme: “Your shadow is badly parked”", text: "The most expensive scheme: even shadows need a parking permit." },
    earmuffs: { title: "Boss Earmuffs", text: "Boss Bruno only yells half as loud. Purely cosmetic, but glorious." },
  },

  missions: {
    deals: { title: "Close {n} deals" },
    hacks: { title: "Hack {n} files" },
    intel: { title: "Mention intel {n} times on the phone" },
    tips: { title: "Get {n} whispered tips said out loud" },
    variety: { title: "Sell {n} different schemes" },
    vip: { title: "Convince the VIP caller" },
    bigdeal: { title: "A single deal of over 400 Bro-Bucks" },
  },

  intern: {
    name: "Paul the Intern",
    hello: "🧑‍🎓 Paul the Intern is helping you today. He hacks the callers' PCs. Usually the right ones.",
    idle: ["☕ Making coffee", "📎 Sorting paperclips", "🪴 Watering the plastic fern", "🖨️ Stroking the printer"],
    fails: [
      "Paul accidentally hacked the printer. It is printing cats now.",
      "Paul guessed the password. Sadly, the one of our fridge.",
      "Paul is in! Oh no, that's the calculator.",
      "Paul spilled coffee on the keyboard. He's trying again.",
      "Paul hacked himself. Respect.",
    ],
  },

  boss: {
    name: "Boss Bruno Bellow",
    lobby: ["I want to see a THOUSAND Bro-Bucks today! And whoever spills their coffee cleans the seagulls!", "Welcome to Bros Inc.! We don't sleep here, we make PHONE CALLS!"],
    idle: ["More toasters! MORE!", "The phone is ringing! Why is the phone still ringing?!", "I'm not paying you to blink!", "Last one to hang up gets a cookie. Maybe.", "Smile on the phone! The callers can HEAR it!", "Quota! Quota! QUOTA!"],
    paid: ["Very good! That's how I like it!", "Ka-ching! Keep it up!", "See, it works!"],
    lost: ["They hung up?! Again?!", "That was nothing. Next!", "I heard that. EVERYONE heard that."],
    missed: ["A caller fell asleep! Pick up the phone!", "Letting it ring is forbidden here!"],
    baited: ["WHAT?! A scambaiter?! Who let them in?!"],
    exposed: ["Ha! Busted a scambaiter! Bonus for everyone!"],
    review: {
      1: "That was… nothing. Nothing at all. Tomorrow I want to see action, or you'll be sorting paperclips!",
      2: "Mediocre. Very mediocre. I've had interns who did better. One.",
      3: "Not bad, Bros. But not bad is not GOOD!",
      4: "Respect! That was a strong day. I still want more tomorrow!",
      5: "UNBELIEVABLE! You are the best Bros Bros Inc. has ever had! Cookies for everyone!",
    },
  },

  happenings: {
    boss: { title: "The boss is listening!", text: "Deals count double, lost calls cost 30 Bro-Bucks." },
    blackout: { title: "Blackout!", text: "Nobody can type. The callers wait." },
    coffee: { title: "Coffee rush!", text: "Everyone is in a good mood: +3 trust per message." },
    rush: { title: "Rush hour!", text: "Three phones are ringing at once!" },
  },
};
