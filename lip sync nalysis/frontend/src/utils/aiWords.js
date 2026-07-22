const COMMON_WORDS = [
    "ability", "above", "accept", "according", "account", "across", "action", "activity", "actually", "address",
    "administration", "admit", "adult", "affect", "after", "again", "against", "agency", "agent", "agreement",
    "ahead", "allow", "almost", "alone", "along", "already", "although", "always", "American", "among",
    "amount", "analysis", "animal", "another", "answer", "anyone", "anything", "appear", "apply", "approach",
    "argue", "around", "arrive", "article", "artist", "assume", "attack", "attention", "author", "authority",
    "available", "beautiful", "because", "become", "before", "behavior", "behind", "believe", "benefit", "better",
    "beyond", "black", "blood", "board", "break", "bring", "brother", "budget", "build", "building", "business",
    "campaign", "camera", "candidate", "capital", "career", "carry", "catch", "cause", "center", "central",
    "century", "certain", "certainly", "chair", "challenge", "chance", "change", "character", "charge", "check",
    "child", "choice", "choose", "church", "citizen", "claim", "class", "clear", "clearly", "close", "coach",
    "collection", "college", "color", "commit", "common", "community", "company", "compare", "computer", "concern",
    "condition", "conference", "Congress", "consider", "consumer", "contain", "continue", "control", "country", "couple",
    "course", "court", "cover", "create", "crime", "cultural", "culture", "current", "customer", "daughter",
    "debate", "decade", "decide", "decision", "defense", "degree", "Democrat", "describe", "design", "despite",
    "detail", "determine", "develop", "development", "difference", "different", "difficult", "dinner", "direction", "director",
    "discover", "discuss", "discussion", "disease", "doctor", "dream", "drive", "during", "early", "economic",
    "economy", "education", "effect", "effort", "eight", "either", "election", "employee", "energy", "enjoy",
    "enough", "enter", "entire", "environment", "environmental", "especially", "establish", "evening", "event", "every",
    "everybody", "everyone", "everything", "evidence", "exactly", "example", "executive", "exist", "expect", "experience",
    "expert", "explain", "factor", "family", "father", "federal", "feeling", "field", "figure", "financial",
    "finger", "finish", "force", "foreign", "forget", "former", "forward", "friend", "front", "future",
    "garden", "general", "generation", "glass", "great", "ground", "group", "growth", "guess", "happen",
    "happy", "health", "heart", "heavy", "history", "hospital", "hotel", "house", "human", "hundred",
    "husband", "identify", "image", "imagine", "impact", "important", "improve", "include", "including", "increase",
    "indeed", "indicate", "individual", "industry", "information", "inside", "instead", "institution", "interest", "international",
    "interview", "investment", "involve", "issue", "kitchen", "knowledge", "language", "large", "later", "laugh",
    "lawyer", "leader", "leadership", "learn", "leave", "legal", "letter", "level", "light", "likely",
    "listen", "little", "local", "machine", "magazine", "main", "maintain", "major", "majority", "manage",
    "management", "manager", "market", "marriage", "material", "matter", "measure", "media", "medical", "meeting",
    "member", "memory", "mention", "message", "method", "middle", "might", "military", "million", "minute",
    "miss", "mission", "model", "modern", "moment", "money", "month", "morning", "mother", "mouth",
    "movement", "movie", "music", "myself", "nation", "national", "natural", "nature", "nearly", "necessary",
    "network", "never", "newspaper", "night", "nobody", "north", "nothing", "notice", "number", "occur",
    "offer", "office", "officer", "official", "often", "operation", "opportunity", "option", "order", "organization",
    "other", "others", "outside", "owner", "painting", "paper", "parent", "partner", "party", "patient",
    "pattern", "peace", "people", "perform", "performance", "perhaps", "period", "person", "personal", "phone",
    "physical", "picture", "piece", "place", "player", "point", "police", "policy", "political", "politics",
    "popular", "population", "position", "positive", "possible", "power", "practice", "prepare", "present", "president",
    "pressure", "pretty", "prevent", "price", "private", "probably", "problem", "process", "produce", "product",
    "production", "professional", "professor", "program", "project", "property", "protect", "prove", "provide", "public",
    "purpose", "quality", "question", "quickly", "quite", "raise", "range", "reach", "read", "ready",
    "reality", "realize", "really", "reason", "receive", "recent", "recently", "recognize", "record", "reduce",
    "reflect", "region", "relate", "relationship", "religious", "remain", "remember", "remove", "report", "represent",
    "Republican", "require", "research", "resource", "respond", "response", "result", "return", "reveal", "right",
    "scene", "school", "science", "scientist", "score", "season", "second", "section", "security", "senior",
    "sense", "series", "serious", "serve", "service", "seven", "several", "sexual", "share", "shoot",
    "short", "should", "shoulder", "significant", "similar", "simple", "simply", "since", "single", "sister",
    "situation", "skill", "small", "smile", "social", "society", "soldier", "someone", "something", "sometimes",
    "sound", "source", "south", "southern", "space", "speak", "special", "specific", "speech", "spend",
    "sport", "spring", "staff", "stage", "stand", "standard", "start", "state", "statement", "station",
    "stock", "store", "story", "strategy", "street", "strong", "structure", "student", "study", "stuff",
    "style", "subject", "success", "successful", "suddenly", "suffer", "suggest", "summer", "support", "surface",
    "system", "table", "teach", "teacher", "technology", "television", "thank", "their", "themselves", "theory",
    "there", "these", "thing", "think", "third", "those", "though", "thought", "thousand", "threat",
    "three", "through", "throughout", "throw", "today", "together", "tonight", "total", "tough", "toward",
    "training", "travel", "treat", "treatment", "trial", "trouble", "truth", "twenty", "understand", "until",
    "usually", "value", "various", "victim", "violence", "visit", "voice", "watch", "water", "weapon",
    "weight", "western", "whatever", "where", "whether", "which", "while", "white", "whole", "window",
    "within", "without", "woman", "wonder", "worker", "world", "worry", "would", "write", "writer", "wrong", "young"
];

const REGIONAL_US_WORDS = [
    "aluminum", "cookie", "apartment", "vacation", "soccer", "sneakers", "flashlight", 
    "trunk", "hood", "faucet", "gasoline", "sweatpants", "mailbox", "zipper", "sidewalk", 
    "potato", "tomato", "butter", "ladder", "matter", "cotton", "mountain", "certain", 
    "button", "kitten", "curtain", "fountain", "little", "schedule", "grocery", "elevator"
];

const REGIONAL_GB_WORDS = [
    "aluminium", "biscuit", "flat", "holiday", "football", "trainers", "torch", 
    "boot", "bonnet", "tap", "petrol", "tracksuit", "postbox", "zip", "pavement", 
    "potato", "tomato", "butter", "ladder", "matter", "cotton", "mountain", "certain", 
    "button", "kitten", "curtain", "fountain", "little", "schedule", "supermarket", "lift",
    "chemist", "chips", "crisps", "lorry", "rubbish", "queue", "tube"
];

const REGIONAL_AU_WORDS = [
    "g'day", "mate", "dunny", "barbie", "arvo", "servo", "esky", "thongs", 
    "sunnies", "brolly", "brekkie", "cuppa", "chook", "ute", "mozzie", "telly", 
    "tomato", "dance", "branch", "can't", "aussie", "fair dinkum", "strewth", 
    "bloke", "bogan", "chockers", "drongo", "exy", "heaps", "no worries"
];

const REGIONAL_IN_WORDS = [
    "station", "school", "standard", "stop", "spoon", "strike", "structure", 
    "develop", "zero", "measure", "exactly", "prepare", "prepone", "revert", 
    "do the needful", "pass out", "out of station", "batchmate", "cousin brother", 
    "good name", "shift", "tiffin", "brinjal", "ladyfinger", "godown", "lakh", 
    "crore", "dicky", "stepney", "footpath", "hotel", "bearer"
];

export const AI_WORDS = {
    'en-US': [...COMMON_WORDS, ...REGIONAL_US_WORDS],
    'en-GB': [...COMMON_WORDS, ...REGIONAL_GB_WORDS],
    'en-AU': [...COMMON_WORDS, ...REGIONAL_AU_WORDS],
    'en-IN': [...COMMON_WORDS, ...REGIONAL_IN_WORDS],
};
