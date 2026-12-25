/** English words, phrases and grammar for the callers' ears (see nlu.ts). */
import type { Grammar } from "./nlu";

export const EN: Grammar & { negators: Set<string> } = {
  // "don't" is split into "don" + "t"
  negators: new Set(["not", "no", "never", "without", "zero", "don", "dont", "doesn", "doesnt", "isn", "isnt", "won", "wont", "aren", "ain", "none"]),
  lex: {
    greet: ["hello", "hi", "hey", "good morning", "good evening", "good afternoon", "good day", "greetings", "howdy", "hiya"],
    introduce: ["bros inc", "department", "i am", "i'm", "my name", "we are", "we're", "on behalf", "customer service", "customer care", "support team", "this is", "i work", "calling from", "company", "from bros"],
    price: ["cost", "costs", "price", "fee", "bro-bucks", "bucks", "pay", "amount", "cheap", "expensive", "charge"],
    close: ["deal", "agreed", "sign up", "sign here", "confirm", "book it", "book this", "book now", "make a booking", "transfer", "pay now", "shake on it", "say yes", "buy", "order now", "are we good", "do we agree", "let's do it", "let's do this", "go ahead", "get started"],
    pressure: ["immediately", "urgent", "urgently", "hurry", "rush", "quick", "quickly", "fast", "right now", "only today", "today only", "last chance", "emergency", "danger", "explode", "at once", "asap", "running out", "no time", "catastrophe"],
    calm: ["no rush", "no hurry", "take your time", "take our time", "no stress", "no pressure", "relax", "relaxed", "nice and slowly", "cosy", "cozy", "calmly", "whenever you like"],
    flatter: ["great", "super", "smart", "clever", "charming", "wonderful", "impressive", "brilliant", "genius", "compliment", "fantastic", "amazing", "gorgeous", "intelligent", "lovely", "kind", "nice", "awesome", "likeable", "strong"],
    empathy: ["understand", "understandable", "don't worry", "no worries", "i hear you", "i'm so sorry", "sorry to hear", "i get it", "fair enough", "know the feeling", "same here", "you're right", "must be hard"],
    joke: ["haha", "hehe", "hihi", "lol", "joke", "kidding", "😂", "😄", "🤣", "xd", "funny", "laugh"],
    rude: ["stupid", "idiot", "dumb", "shut up", "moron", "ridiculous", "loser", "jerk", "annoying", "screw you", "old hag", "fool", "you suck"],
    data: ["password", "pin", "iban", "account number", "credit card", "card number", "bank details", "bank account", "cvv", "social security", "login", "security code", "address", "date of birth", "passport"],
    reassure: ["legit", "legitimate", "guaranteed", "guarantee", "official", "officially", "certified", "safe", "trust", "promise", "promised", "tested", "honest", "honestly", "really", "genuine", "approved", "reputable"],
    doubt: ["scam", "fraud", "ripoff", "rip off", "trap", "lie", "fake"],
    gift: ["free", "discount", "present", "gift", "bonus", "special offer", "extra", "on the house", "on top"],
    bye: ["goodbye", "bye", "see you", "ciao", "farewell", "nice day"],
    polite: ["please", "thanks", "thank you", "kindly", "gladly", "my pleasure", "if you please"],
    slang: ["lol", "bro", "dude", "sick", "cringe", "lit", "yo", "chill", "wild", "no cap", "bruh", "epic", "dope"],
    apology: ["sorry", "excuse me", "pardon", "apologise", "apologize", "apologies", "forgive"],
    story: ["back then", "old days", "remember", "memories", "story", "when i was", "used to", "years ago", "back in the day", "long ago"],
  },
  yes: /^(yes|yeah|yep|yup|sure|of course|absolutely|definitely|right|correct|certainly|exactly|ok|okay|you bet|gladly)\b/i,
  no: /^(no|nope|nah|never|no way|not at all)\b/i,
  name: /(?:^|[^a-z])(?:i am|i['’]?m|my name is|my name['’]s|the name is|this is|it['’]?s)\s+(?:the )?(?:bro )?([a-zäöüß]{2,15}(?:-[a-zäöüß]{2,15})?)(?![a-zäöüß'’])(\s+from\b)?/i,
  notNames: new Set([
    "bros", "from", "a", "an", "the", "your", "you", "calling", "not", "so", "just", "only", "very", "really", "sorry", "sure", "here", "with", "at", "about", "in", "on", "all", "no", "yes",
    "customer", "support", "it", "that", "this", "what", "why", "how", "too", "also", "still", "out", "my", "our", "his", "her", "great", "glad", "happy", "guaranteed", "official", "free", "time",
  ]),
  describes: /\b(notice|see|tell|spot|feel|hear)s? (right away|immediately|at once|quickly)/gi,
  percent: /\d+(?:[.,]\d+)?\s*(?:%|percent|per cent)/gi,
  stats: /\b(study|studies|statistics?|measurements?|percent|percentage|success rate|data)\b/i,
  question: /^(who|what|how|where|when|why|which|do you|does your|can you|could you|are you|have you|would you|is your|did you|may i|can i|(i )?(just )?(wanted to|want to|would like to) (ask|know)|do we)\b/i,
  you: /\b(you|your|yours|yourself|u|ur)\b/i,
  asksName: /\b(who are you|who is this|who's this|what('s| is) your name|who am i (talking|speaking) to|your name)\b/i,
  titles: ["prof", "granny", "auntie"],
};

const SMALL: Record<string, number> = {
  one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15,
  sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90,
};

/** "two hundred and fifty" → 250, "a thousand" → 1000, "one eighty" → 180. Small numbers alone ("one") are no amount. */
export function findNumberEn(toks: string[]): number | null {
  let best: number | null = null;
  for (let i = 0; i < toks.length; i++) {
    let total = 0;
    let part = 0;
    let j = i;
    for (; j < toks.length; j++) {
      const t = toks[j];
      const n = SMALL[t];
      if (n !== undefined) part = part > 0 && part < 10 && n >= 10 ? part * 100 + n : part + n;
      else if (t === "hundred") part = (part || 1) * 100;
      else if (t === "thousand" || t === "grand") {
        total += (part || 1) * 1000;
        part = 0;
      } else if ((t === "a" && /^(hundred|thousand|grand)$/.test(toks[j + 1] ?? "")) || (t === "and" && part + total >= 100)) continue;
      else break;
    }
    total += part;
    if (total >= 10 && (best === null || total > best)) best = total;
    if (j > i) i = j - 1;
  }
  return best;
}
