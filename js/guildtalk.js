// What the guild talks about in guild chat (chat.js puts it on the timer): single lines by level and by personality, and
// whole conversations between two to five members (GUILD_SCENES), sometimes with the hero in them. What was said last is
// remembered (S.chatSeen, hashes), so a line or a conversation only comes back once the others have had their turn.
// Placeholders, the same all through a line or a conversation: {dn} a dungeon for the level, {raid} a raid the guild can
// go to, {mat}, {epic}, {zone}, {mob}, {cls} and {cls2}, {n} a member who isn't talking, {foe} the other faction, {town}
// the town they raid, {cap} the capital, {rival} the rival guild, {me} the hero and {h} their class, {A} to {E} who plays
// which part and {a} to {e} their class.
"use strict";

// lines that name a raid's boss wait for that raid, lines about battlegrounds and raid loot wait for 60
const RAID_TALK = [[/Rag\b|Aqual|Geddon|Majordomo|\bMC\b|core hound/i, "Molten Core"], [/Vael|Razorgore|Chromaggus|Nefarian/, "Blackwing Lair"], [/\bOny\b|Onyxia/, "Onyxia's Lair"],
  [/Hakkar|Mandokir|\bZG\b/, "Zul'Gurub"], [/C'Thun|Twin Emperors|Huhuran/, "Temple of Ahn'Qiraj"], [/Heigan|Thaddius|Sapphiron/, "Naxxramas"]];
const SIXTY_TALK = /\bAV\b|\bWSG\b|\bAB\b|\bDKP\b|loot council|\brank\b|\{raid\}|\{epic\}|raid night/;

const GUILD_LINES = {
  any: ["anyone up for {dn}?", "LF 2 more for a guild {dn} run", "morning all", "night all, gtg", "lol", "brb", "afk dinner", "back", "anyone have a spare {mat}?", "grats on the mount!", "who's online?",
    "anyone want to quest together?", "my internet died, sorry", "on my alt for a bit", "sry late, traffic", "why is it always raining in {zone}", "just died to fall damage. don't ask", "my bags are full again",
    "who keeps putting {mat} in the guild bank?", "hearthstone on cooldown, i'm walking", "i've been running for 20 minutes", "the flight to {zone} is long enough to cook dinner",
    "does anyone actually read the quest text?", "i got 5 of 8 and then the drops just stopped", "whoever killed that {mob} before me: i saw you", "ok one more quest and then bed", "it's 3am. one more quest",
    "does {mob} drop anything good?", "the auction house ate all my silver", "someone undercut me by 1 copper. ONE.", "sold a grey sword for more than my blue one",
    "just found a chest behind a waterfall, best day ever", "i love this inn. i live here now", "rested xp is the best xp",
    "forgot to repair. everything is red", "my whole armor is broken and so am i", "the music in {zone} is so good", "just discovered you can zoom out further",
    "ran all the way to {zone} and forgot the quest item in the bank", "bank is full of stuff i might need someday", "i have 14 quests and all of them are in different zones",
    "a {cls} just buffed me and ran off. there's still good in the world", "someone took my mining node while i fought the guard. rude", "dinner's burning, worth it", "patch day tomorrow, plan accordingly",
    "server restart in 15 apparently", "client crashed, what did i miss", "my headset is broken so if i don't answer, that's why", "new mouse! i have buttons for everything now", "anyone else's keyboard have a hole where W used to be?",
    "i walked into {cap} and my fps walked out", "took a screenshot of the sunset in {zone}", "what's everyone eating?", "i need more coffee", "work in 5 hours, who cares", "weekend!!!", "happy birthday {n}!"],
  levelling: ["ding!", "ding! finally", "one bar to go", "half a level today, not bad", "how much does the mount cost again?", "anyone else stuck in {zone}?", "{zone} is so much better than the last one",
    "{n} is out-leveling me again", "can a higher level help me in {zone}? i'll tip", "got ganked by a ?? in {zone}", "there's a skull level {foe} player camping the road in {zone}, careful", "green item, my class, my level. today is a good day",
    "i've had these boots for 12 levels", "new spells at the trainer and no money. the classic", "pet peeve: quests that say 'nearby'", "40 kills on {mob} for 6 drops", "elite quest in {zone}, need 2 more", "{dn} quests are piling up, who's in?",
    "{dn} took 3 hours but we did it", "never going to {dn} with a pug again", "where is everyone leveling?", "what do you do at 60? asking for later", "i'll be 60 by christmas. some christmas"],
  sixty: ["{raid} tonight, invites at 7 server time", "remember your fire res for Rag", "who has the Aqual Quintessence?", "DKP standings are up on the forum", "loot council decided, deal with it", "who still needs [{epic}]?",
    "{n} is in DKP minus again lol", "pls bring flasks and pots tonight", "Vael is going to be a pain", "we need more healers for {raid}", "can someone summon me to Blackrock Mountain?", "anyone farming Black Lotus?", "AV anyone?",
    "WSG premade in 10, need 2", "made rank 10 finally", "honor grind is killing me", "{foe} are raiding {town} again", "who's coming to {raid}?", "Ony reset tomorrow, don't forget",
    "sign up on the forum for {raid} or you're on the bench", "i dream about {raid} trash", "repair bill: 9g. loot: none", "my [{epic}] will drop this week, i can feel it", "so many weeks of {raid} and still no [{epic}]",
    "the bank needs {mat}, whatever you can spare", "who used all the greater fire protection pots?", "core hounds die together. TOGETHER.", "if you're the bomb on Geddon, run AWAY from us",
    "Majordomo's loot is in a chest, stop asking", "Onyxia: whelps are on the left side, as always", "Onyxia deep breath: not my fault", "Razorgore: eggs first. EGGS.", "who has sand for Chromaggus?",
    "Nefarian priest call: stop healing. really. stop.", "don't get watched by Mandokir", "Hakkar needs poison blood, go get it on you. yes, on purpose", "Twin Emperors tonight, warlocks please read the forum", "spread out on C'Thun or we all light up",
    "nature res for Huhuran, i'm checking everyone", "Heigan is just dancing. you can all dance, right?", "Thaddius: plus on one side, minus on the other. write it on your monitor", "Sapphiron needs frost res. all of it",
    "<{rival}> are recruiting our healers again", "<{rival}> wiped all night, heard it from a friend", "respec number 11. 50g. again", "farming gold for repairs to earn the right to repair", "tribute run anyone?", "Strat live for orbs, 1 spot",
    "how is arcane crystal this expensive now", "AB is all {cls}s today", "AV is at hour 4. send food", "our flag carrier in WSG went to the wrong base", "i have an alt at 22 if anyone wants to quest",
    "reading the {raid} strat again, so should you", "raid night tomorrow, go farm your pots", "new raid ui: i can see everything except the boss"],
  joke: ["how many {cls}s does it take to change a lightbulb? none, they just need a buff", "Leeroy would've pulled it already", "if at first you don't succeed, blame the healer", "i'm not lagging, i'm strategically delayed", "/roll for who explains the fight to the new guy",
    "what's a murloc's favourite song? mrglglgl", "a gnome, a dwarf and a tauren walk into an inn. the tauren hits the door", "i'm not fat, i'm a raid boss", "my therapist says kobolds can't hurt me. they took my candle though",
    "why did the rogue cross the road? you'll never know, stealth", "death is just a free trip to the graveyard", "i don't ninja loot, i adopt", "roses are red, mana is blue, i pulled three packs, and so did you",
    "hunter loot is a state of mind", "ret paladin isn't a spec, it's a cry for help", "dps is temporary, floor time is forever", "what do you call a {cls} with no buffs? lunch", "tanks don't get lost, they explore with authority",
    "in my defense, the button was right there", "the boss enrages, i just get sleepy", "my pet rock has better gear than {n}"],
};
// what a class offers the guild
const HELPFUL = {
  Mage: ["anyone need water? i have 40", "need a portal? free for guildies", "water and bread in {cap}, come get it"],
  Warlock: ["need a summon? i'm at the stone", "anyone want a healthstone?", "soulstone going spare, who's the bravest?"],
  Priest: ["need Fortitude? whisper me", "i can heal a run if someone else brings the brains"],
  Druid: ["anyone want Mark of the Wild?", "can heal, can tank, can be a cat. what do you need?"],
  Paladin: ["need a blessing?", "blessings for everyone, get in line"],
  Shaman: ["need a Windfury totem in your group?", "can drop totems for a run, all of them"],
  Warrior: ["can tank something for an hour, use it", "if anyone needs a warrior for {dn}, shout"],
  Rogue: ["got lockboxes? i'll open them, no tip needed", "bring me your lockboxes, i need the skill points"],
  Hunter: ["anyone need leather? i have a bank full", "lost? i can track your quest mobs for you"],
};
const PERS_CHAT = {
  leeroy: ["lets just pull it", "how hard can it be", "reading strats is cheating", "why is everyone still buffing", "i found a shortcut. it had elites in it", "ok so i pulled. anyone nearby?", "plan? i am the plan", "if we die we die"],
  late: ["omw, 5 min", "sry late", "wait, it was TODAY?", "don't start without me", "i'm on the boat. the wrong boat", "just logged in, where is everybody?", "2 more flight paths", "my clock is on a different server time"],
  pets: ["look at my new pet!", "anyone selling a Bombay Cat?", "my whelp just sat on my head", "i don't need more bags, i need more cats", "day 9 of farming a whelpling. we don't talk about day 1 to 8", "does anyone want a spare prairie dog?", "my parrot and i have matching outfits", "i skipped the quest but i got the owl"],
  joker: ["knock knock", "who needs a healer when you have bandages", "i put {n} on the bench list. under the bench", "mrglglglglgl", "type /dance if you can read this", "just mailed {n} 12 raw fish", "i'm a professional. nobody said at what"],
  afk: ["brb door", "sry was afk", "phone", "cat on the keyboard", "back. did we win?", "brb, the pizza's here", "sorry, i fell asleep on the flight path", "was i on follow this whole time?"],
  helpful: ["need help with anything?", "if you're stuck on a quest just say so", "i have spare {mat}, free for whoever needs it", "made extra potions, they're in the guild bank", "new people: ask me anything, no dumb questions", "going to {zone} anyway, anyone need something there?", "i'll come along if you need one more"],
  need: ["can i roll on that? it's an upgrade", "oops, wrong button", "it's for my offspec", "it's for my alt, technically", "i needed it for the sell price, like everyone", "what do you mean i can't wear that", "you can all have the next one", "strength is good for me too, sort of"],
  aggro: ["why is it hitting me??", "who needs five sunders, i'm in a hurry", "is it my fault that i crit?", "threat is just a compliment from the boss", "died first again. most damage though", "can the tank hit a bit harder pls"],
  chatty: ["so my alt got a new sword today, let me tell you about it", "did i ever tell you about my first epic?", "anyway, as i was saying", "ok so funny story", "you won't believe who i just met in {zone}", "long story short. actually no, the long one is better", "my neighbour plays too, different server though, anyway", "i was just talking to the innkeeper. yes, the npc",
    "speaking of {zone}, that reminds me of something", "my first character was a {cls}, did you know that?", "i have 4 theories about {n} and all of them are nice", "where was i? oh right, the murlocs", "hello? anyone? ok i'll keep going", "sorry, wrong channel. or is it"],
  leader: ["remember: kill order is skull, then cross", "good job last night everyone", "who needs what from the next run? make a list", "if you have a problem, talk to me, not to the whole channel", "proud of this guild, just saying", "nobody gets left behind. except if you're afk", "repairs first, then we talk", "we're looking for one more good healer, ask around"],
  crafter: ["anyone need bags? i have the mats", "can craft that for you, bring mats", "skill up!", "i have made 40 pairs of the same gloves today", "buying {mat}, guild price please", "who wants green boots? i have 12", "orange recipe, finally", "don't vendor your {mat}!! send it to me", "yellow recipe, 5 tries, no points"],
  pvper: ["AV anyone?", "WSG premade in 10, need 2", "who wants to go world pvp in {theirs}?", "made a new rank this week", "duel outside {cap}, i'm bored", "some {foe} {cls} in {zone} keeps hitting me and running away", "quests are just walking between fights", "some {foe} just /waved at me. it's a trap", "got my revenge on that {cls}"],
  newbie: ["what's a pst?", "how do i train my talents?", "what does the yellow ! mean?", "is it normal that my pet ran off?", "who is Skull and why do we kill them first?", "i sold my hearthstone i think", "what's the difference between need and greed?", "there's a second action bar??", "why is my armor red?", "i have 3 talent points, where do they go?", "guys i found a horse but it belongs to a guard"],
  theory: ["did 412 dps on that boss, the rogues are 3% behind me", "you're all using the wrong talents lol", "posted a spreadsheet on the forum", "one point of hit is worth more than you think", "tested it on 500 mobs. inconclusive", "the tooltip is lying to you", "my spreadsheet now has its own spreadsheet", "technically a grey dagger is better for that", "if everyone stood 2 yards to the left we'd gain 1%"],
  drama: ["i'm not saying the loot council is rigged, but…", "can't believe the officers did that", "fine. FINE.", "some people in this guild know exactly what they did", "i'm taking a break. see you in an hour", "nobody said grats when I got mine", "i've seen the screenshots. that's all i'll say", "wow. ok. noted.", "no i'm not mad. why would i be mad"],
};
// the newbie learns: these are for the first levels of the guild only
const NEWBIE_EARLY = /hearthstone|yellow !|train my|need and greed/;

// ---------- conversations ----------
// [when, who, lines]. when: { lv, max: the hero's level, down: a raid the guild has cleared, go: a raid it can go to }.
// who: what a part has to be ("Mage", "!Warlock", "role:tank", "pers:late"); parts not listed are anyone, Z is the hero.
// A conversation the guild has nobody for (no mage) isn't picked. Lines are "part|text".
const GUILD_SCENES = [
  // any level: the classes
  [{}, { A: "!Mage", B: "Mage" }, ["A|any mage online?", "B|no", "A|{B} i can see you", "B|1g", "A|for a portal??", "B|that's the guildie price. friends pay 2"]],
  [{}, { A: "!Mage", B: "Mage" }, ["A|can i have some water?", "B|how much?", "A|all of it", "C|make it two of all of it", "B|years of arcane study for this"]],
  [{ lv: 20 }, { A: "!Warlock", B: "Warlock" }, ["A|can i get a summon?", "B|where are you?", "A|{cap}", "B|there's a flight path right there", "A|so that's a yes?", "B|you owe me a soul shard and an apology"]],
  [{}, { A: "!Rogue", B: "Rogue" }, ["A|{B} can you open a lockbox for me?", "B|sure, trade", "A|what's in it??", "B|2 silver and a grey ring", "B|skill up though, ty"]],
  [{}, { A: "Hunter" }, ["A|my pet ran away", "B|did you feed it?", "A|you have to FEED it?", "C|oh no", "D|that explains the last three"]],
  [{}, { A: "Hunter", B: "Warrior" }, ["A|that axe has agility on it, so technically it's a hunter weapon", "B|no", "A|hear me out", "B|{A}. no.", "C|last week you said that about a shield"]],
  [{}, { A: "role:heal" }, ["A|can the person standing in the fire please stop doing that", "B|which fire?", "A|the hot one, {B}", "B|oh THAT fire"]],
  [{}, { A: "role:tank", B: "role:heal" }, ["A|heals?", "B|mana?", "A|fair", "C|this is the most honest talk you two have ever had"]],
  [{}, { A: "role:tank" }, ["A|who pulled that?", "B|not me", "C|not me", "D|define pulled", "A|{D}.", "D|it looked at me first"]],
  [{}, { B: "Druid" }, ["A|is that bear in {cap} one of ours?", "B|yes, me", "A|and the cat?", "B|also me, just now", "A|and the cow?", "B|...that's a cow"]],
  [{}, { A: "!Priest", B: "Priest" }, ["A|{B} quick question, can you heal shadow?", "B|no", "A|not even a little?", "B|i can watch you die in purple", "C|10/10 would invite"]],
  // the personalities
  [{}, { A: "pers:newbie" }, ["A|how do i whisper someone?", "B|/w and then the name", "A|/w {B} thanks!!", "C|so close", "B|you're welcome {A} :)"]],
  [{ max: 39 }, { A: "pers:newbie" }, ["A|is there a way to walk faster?", "B|mount at 40", "A|and before that?", "B|character building"]],
  [{}, { A: "pers:late" }, ["A|omw", "B|you said that 20 minutes ago", "A|i'm more omw now", "C|where are you actually?", "A|...looking for my shoes. in real life"]],
  [{}, { A: "pers:chatty" }, ["A|so there i was in {zone}, half health, no potions", "B|here we go", "A|and something growls behind me, right", "C|it was a murloc last time", "A|that was a DIFFERENT story, {C}"]],
  [{}, { A: "pers:joker" }, ["A|knock knock", "B|who's there?", "A|interrupting murloc", "B|interrupting mur", "A|MRGLGLGLGL", "C|i'm leaving this guild"]],
  [{}, { A: "pers:theory" }, ["A|i did the math on everyone's talents", "B|and?", "A|{B}, how attached are you to being a {b}?", "B|very", "A|then i have bad news and a pie chart"]],
  [{}, { A: "pers:crafter" }, ["A|free boots for whoever wants them!", "B|what stats?", "A|boot stats", "C|i'll take them for the vendor", "A|i can hear you, {C}"]],
  [{}, { A: "pers:drama" }, ["A|i'm leaving the guild", "B|again?", "A|for real this time", "C|same time tomorrow?", "A|...yes"]],
  [{}, { A: "pers:leeroy" }, ["A|new tactic: what if i go in first and you all follow", "B|that's the old tactic", "C|that's the reason we have a tactic", "A|so it's proven"]],
  [{}, { A: "pers:pets" }, ["A|how many pets is too many?", "B|3", "C|10", "D|there is no such number", "A|{D} gets it"]],
  [{}, { A: "pers:need" }, ["A|grats me!", "B|what did you get?", "A|a wand", "C|can you even use wands?", "A|that's not why we play, {C}"]],
  [{}, { A: "pers:afk" }, ["B|{A}?", "B|{A}??", "C|they're on follow, look behind you", "B|that explains the footsteps", "A|back, what's up"]],
  [{}, { A: "pers:aggro" }, ["A|is there a button to have less threat?", "B|yes, it's called waiting", "A|i don't have that one on my bars", "C|we know"]],
  [{}, { A: "pers:helpful" }, ["A|anyone need anything from {cap}?", "B|arrows!", "C|thread", "D|a hug", "A|all three are in the mail"]],
  // real life and nonsense
  [{}, {}, ["A|what's everyone having for dinner?", "B|pizza", "C|pizza", "D|salad", "B|kick {D}", "D|it's a pizza salad"]],
  [{}, {}, ["A|where's the mailbox in {cap}?", "B|next to the bank", "A|and where is the bank?", "C|next to the mailbox", "A|thanks for nothing, both of you"]],
  [{}, {}, ["A|i think i left the stove on", "B|go check!!", "A|after this quest", "C|your house is the quest, {A}", "A|ok back. it was off"]],
  [{}, {}, ["A|selling {mat}, 1g a stack", "B|it's 60s on the AH", "A|guild discount: 59s", "B|deal", "C|i just watched an economy collapse"]],
  [{}, {}, ["A|someone in {cap} is dancing on the mailbox", "B|which class?", "A|{d}", "C|it's always a {d}", "D|that's me, hi"]],
  [{}, {}, ["A|mom wants me to go to bed", "B|how old are you?", "A|34", "C|lol", "B|tell her one more quest"]],
  [{}, {}, ["A|my kid just vendored my ring", "B|buyback tab!!", "A|and bought 200 arrows with the money", "C|future hunter", "A|got it back. anyone need arrows?"]],
  [{}, {}, ["A|if you could only play one class forever?", "B|{cls}", "C|{cls2}", "B|{cls2}?? in this economy?", "D|bank alt"]],
  [{}, {}, ["A|boat or zeppelin?", "B|boat. better views", "C|zeppelin. you can fall off in style", "A|i fell off a boat today", "D|we know, we were on it"]],
  [{}, {}, ["A|i've been fishing for two hours", "B|catch anything?", "A|a boot", "C|upgrade?", "A|...yes"]],
  [{}, {}, ["A|does jumping make you run faster?", "B|no", "C|yes", "D|it feels faster", "B|i've tested it. no", "C|you weren't jumping right"]],
  [{}, {}, ["A|we need to talk about the guild bank", "B|what's wrong with it?", "A|it's half {mat} and one fish", "B|who donated the fish?", "C|it was a good fish"]],
  [{}, {}, ["A|who {zone}", "B|that's chat, you need a / in front", "A|who / {zone}", "C|almost", "A|is anyone in {zone}?", "B|see, that works too"]],
  [{}, {}, ["A|{n} has been standing in front of the AH for an hour", "B|afk?", "A|no, jumping now and then", "C|watching the prices. respect"]],
  [{}, {}, ["A|worst zone? go", "B|{zone}", "C|seconded", "D|i like {zone} :(", "B|of course you do, {D}"]],
  [{}, {}, ["A|lost a duel", "B|against who?", "A|someone 8 levels lower", "C|how??", "A|i was afk", "A|ok i wasn't"]],
  [{}, {}, ["A|sometimes i just sit in the inn and listen to the music", "B|same", "C|same", "D|i thought i was the only one", "A|best guild"]],
  [{}, {}, ["A|if anyone asks, i was here all evening", "B|who's asking?", "A|my raid leader at home", "C|hi {A}'s raid leader", "A|not helping"]],
  [{}, {}, ["A|i'm quitting sugar, coffee and wow", "B|starting when?", "A|thursday", "C|which thursday?", "A|let's not get into details"]],
  [{}, {}, ["A|left or right around the tree in {zone}?", "B|what tree?", "A|never mind, i'm dead", "C|so, not left", "A|it was right"]],
  // the hero joins in
  [{}, {}, ["A|{me} you there?", "Z|yep", "A|nothing, just checking", "B|{A} does that to everyone"]],
  [{ max: 59 }, {}, ["A|{me}, what are you up to?", "Z|questing. so much questing", "B|been there", "A|good luck. you'll see {mob} when you close your eyes"]],
  [{}, {}, ["A|who's the best {h} in the guild?", "B|{me}", "Z|stop it :)", "B|only one online right now", "Z|oh"]],
  [{}, {}, ["Z|anyone have some spare {mat}?", "A|how many?", "Z|20?", "A|i have 3", "B|i have 4, check your mail", "Z|ty both!"]],
  [{}, {}, ["A|{me} was right btw", "Z|about what?", "A|the thing from yesterday", "B|never tell them that, now it's in writing", "Z|screenshot taken"]],
  // levelling
  [{ lv: 15, max: 59 }, {}, ["A|LF1M {dn}, guild run", "B|what do you need?", "A|a healer. or someone who believes they are one", "C|i have bandages", "A|inv"]],
  [{ lv: 15, max: 59 }, {}, ["A|just finished {dn}!", "B|any loot?", "A|a belt nobody could wear", "C|how many wipes?", "A|we don't count, we learn"]],
  [{ lv: 20, max: 59 }, {}, ["A|got ganked in {zone}", "B|what level?", "A|skull", "C|omw", "D|omw", "A|you're both lower than me", "C|we bring morale"]],
  [{ lv: 20, max: 39 }, {}, ["A|how much gold does everyone have for the mount?", "B|41", "C|12", "D|i bought bags", "A|{D} will be walking to 60"]],
  [{ lv: 39, max: 46 }, {}, ["A|I HAVE A MOUNT!!", "B|GRATS", "C|how much gold do you have left?", "A|7 silver", "B|worth it", "A|so worth it"]],
  [{ max: 59 }, {}, ["A|ding!", "B|grats!", "C|gz", "B|wait, you were below me yesterday", "A|i don't sleep", "C|we noticed"]],
  [{ lv: 15, max: 59 }, {}, ["A|who can help with an elite in {zone}?", "B|what's the quest?", "A|the one where you die", "C|i've done that one", "B|fine, 10 min"]],
  [{ lv: 25, max: 59 }, {}, ["A|what's the first thing you'll do at 60?", "B|raid", "C|pvp", "D|sleep", "A|{D} is the only smart one here"]],
  [{ lv: 15, max: 59 }, {}, ["A|{me} want to do {dn} sometime this week?", "Z|sure, i'm in", "B|me too!", "C|i can come if someone tells me the way", "A|look at that, a group"]],
  // 60: raids, loot, battlegrounds
  [{ lv: 60 }, {}, ["A|is the {raid} signup open?", "B|since monday", "A|is there still room?", "B|for a {a}? no", "C|for a healer? we'll send a carriage"]],
  [{ lv: 60 }, {}, ["A|how much DKP do i have?", "B|it's on the forum", "A|forum is down", "C|you have 4", "A|that's oddly specific", "C|it was 4 last week too"]],
  [{ lv: 60 }, { A: "role:heal" }, ["A|can we talk about the mana potions?", "B|what about them?", "A|that i'm the only one who brings any", "C|i bring healing potions", "A|that's the same as saying you don't trust me, {C}"]],
  [{ lv: 60 }, { A: "role:tank", B: "role:dps" }, ["A|repair bill: 14g", "B|mine was 2", "A|yes {B}, guess who was standing in front", "C|someone buy the tank a beer"]],
  [{ lv: 60 }, { A: "pers:pvper" }, ["A|AV, who's in?", "B|how long?", "A|one hour. maybe nine", "C|packed a sandwich, inv", "B|inv"]],
  [{ lv: 60 }, {}, ["A|lost WSG 0-3 in six minutes", "B|what happened?", "A|everyone went to defend", "C|so nobody attacked", "A|and nobody defended either"]],
  [{ lv: 60 }, {}, ["A|{foe} raid at {town}!", "B|how many?", "A|40", "C|so like 10", "A|ok like 12", "D|omw, finally something to do"]],
  [{ lv: 60 }, {}, ["A|respecced again", "B|to what?", "A|what i had two respecs ago", "C|50g well spent"]],
  [{ lv: 60 }, {}, ["A|[{epic}] dropped in a pug", "B|did you get it?", "A|lost the roll. with a 99", "C|99??", "A|the {cls} rolled 100", "B|o7"]],
  [{ lv: 60 }, {}, ["A|did you see <{rival}> in {cap}?", "B|standing on the bank in full epics?", "A|yes", "C|they've been there since tuesday", "B|it's their job now"]],
  [{ lv: 60 }, {}, ["A|raid night rules: be on time, be repaired, be quiet on voice", "B|pick two", "A|no", "C|can i pick none?", "A|{C} you're on the bench"]],
  [{ lv: 60 }, { A: "pers:need" }, ["A|can i bid on [{epic}]?", "B|it's not for your class", "A|i could grow into it", "C|no", "A|what does the loot council say?", "C|that was the loot council"]],
  [{ lv: 60 }, {}, ["A|{me} are you coming to {raid}?", "Z|of course", "B|do you have flasks?", "Z|define flasks", "B|...", "Z|kidding. i have pots"]],
  [{ lv: 60 }, {}, ["A|anyone been to Silithus lately?", "B|on purpose?", "A|for a quest", "C|i'm so sorry", "A|it's all bugs", "C|yes"]],
  [{ lv: 60, go: "Molten Core" }, {}, ["A|who has fire res for MC?", "B|i have 60", "C|i have a bucket", "A|{C} you go first"]],
  [{ lv: 60, go: "Molten Core" }, {}, ["A|reminder: if you're the bomb on Geddon, run out", "B|out where?", "A|away from people", "C|{B} will run to the healers, watch", "B|that's where i feel safe"]],
  [{ lv: 60, down: "Molten Core" }, {}, ["A|remember our first Rag kill?", "B|i was dead", "C|i was dead too", "D|i was the one who screamed on voice", "A|we all remember that, {D}"]],
  [{ lv: 60, down: "Molten Core" }, {}, ["A|more hunter loot in MC again?", "B|it's always {cls} loot", "C|you're both wrong, it's {cls2} loot", "A|we should sell tickets to the disenchanting"]],
  [{ lv: 60, go: "Onyxia's Lair" }, {}, ["A|Ony: do NOT stand near the tail", "B|which end is the tail?", "A|the end without teeth", "C|{B} will find out either way"]],
  [{ lv: 60, down: "Onyxia's Lair" }, {}, ["A|who stepped in the Onyxia eggs last time?", "B|it was dark", "C|it's a lava cave, {B}", "B|it was dark emotionally"]],
  [{ lv: 60, go: "Blackwing Lair" }, {}, ["A|Vael: if you get Burning Adrenaline, what do you do?", "B|run away from the raid", "C|panic", "D|do all the damage and die happy", "A|{B} and {D} are both right, somehow"]],
  [{ lv: 60, down: "Blackwing Lair" }, { A: "Priest", C: "!Druid" }, ["A|Nefarian just has something against priests", "B|he has something against everyone", "C|he called my class and i forgot what i had to do", "A|we noticed, {C}. we were there"]],
  [{ lv: 60, go: "Zul'Gurub" }, {}, ["A|ZG: what do i do when Mandokir watches me?", "B|nothing", "A|i'm perfect for this", "C|you really are"]],
  [{ lv: 60, down: "Zul'Gurub" }, {}, ["A|the ZG tiger drops this week, i can feel it", "B|you felt it last week", "A|it was a different feeling", "C|that was lunch"]],
  [{ lv: 60, go: "Temple of Ahn'Qiraj" }, {}, ["A|C'Thun positions are on the forum", "B|i printed it", "C|i printed it upside down", "A|just stand where nobody else stands", "B|story of my life"]],
  [{ lv: 60, go: "Naxxramas" }, {}, ["A|Heigan practice: everyone to {cap}, we run left to right", "B|is this real?", "A|yes", "C|i'm already dead", "A|it's the bank, {C}", "C|habit"]],
  [{ lv: 60, go: "Naxxramas" }, {}, ["A|Thaddius check: where does plus go?", "B|away from minus", "A|and which side is that?", "B|the other one", "C|we're going to wipe so hard"]],
];

// ---------- picking ----------
const CHAT_SEEN = 260; // how many lines the guild remembers having said
// one of a pool that hasn't come up lately: any that isn't among the last said, else one of the oldest
function freshPick(pool, key = x => x) {
  if (!pool.length) return null;
  const at = new Map(S.chatSeen.map((h, i) => [h, i])), old = pool.map(x => [at.get(nameHash(key(x))) ?? -1, x]).sort((a, b) => a[0] - b[0]);
  const unsaid = old.filter(o => o[0] < 0), x = cpick(unsaid.length ? unsaid : old.slice(0, Math.ceil(old.length / 3)))[1], h = nameHash(key(x));
  S.chatSeen = S.chatSeen.filter(y => y !== h).concat(h).slice(-CHAT_SEEN);
  return x;
}
// is it something the guild would say now: the raid is within reach, the battlegrounds open
function guildTalkOk(s, raids) {
  return (S.level >= 60 || !SIXTY_TALK.test(s)) && (S.level < 40 || !NEWBIE_EARLY.test(s) || /on cooldown/.test(s)) && (raids.length || !/\{raid\}/.test(s))
    && RAID_TALK.every(([re, n]) => !re.test(s) || raids.includes(n));
}
// the placeholders filled in; `who` is the cast by part
function guildFill(who) {
  const said = {}, names = Object.values(who).map(m => m.name), L = S.level, horde = S.faction === "Horde";
  const zones = () => { const z = Object.keys(ZONES).filter(k => { const d = ZONES[k]; return (horde ? d.hubH : d.hubA) && L >= d.min - 2 && L <= d.max + 4; }); return z.length ? z : ENDGAME_ZONES; };
  const raidLoot = () => { const d = cpick(RAIDS.filter(r => guildRaids().includes(r) && r.loot.length)); return d ? cpick(d.loot).name : anyItem(); };
  const get = {
    dn: () => (cpick(levelDungeons()) || { abbr: "Strat" }).abbr, raid: () => (cpick(guildRaids()) || { abbr: "MC" }).abbr, mat: () => cpick(Object.values(MATS).flat()), epic: raidLoot,
    zone: () => cpick(zones()), mob: () => cpick(ZONES[val("zone")].mobs), cls: () => cpick(facClasses()).toLowerCase(), cls2: () => cpick(facClasses().filter(c => c.toLowerCase() !== val("cls"))).toLowerCase(),
    n: () => (cpick(guildies().filter(m => !names.includes(m.name))) || { name: "someone" }).name, foe: foeSide, town: () => horde ? "Tarren Mill" : "Southshore", theirs: () => horde ? "Southshore" : "Tarren Mill", cap: capitalOf,
    rival: () => S.guild.rival.name, me: () => S.name, h: () => S.cls.toLowerCase(),
  };
  const val = k => said[k] ?? (said[k] = who[k] ? who[k].name : /^[a-e]$/.test(k) && who[k.toUpperCase()] ? who[k.toUpperCase()].cls.toLowerCase() : get[k]());
  return s => s.replace(/\{(\w+)\}/g, (m, k) => val(k));
}
const fitsPart = (m, want) => !want || (want[0] === "!" ? m.cls !== want.slice(1) : want.startsWith("role:") ? m.role === want.slice(5) : want.startsWith("pers:") ? m.pers === want.slice(5) : m.cls === want);
// a different member for every part, the picky parts first; null when the guild has nobody for one
function castScene([, want, lines]) {
  const parts = [...new Set(lines.map(l => l[0]))].filter(p => p !== "Z").sort((a, b) => !!want[b] - !!want[a]), who = {}, all = guildies();
  for (const p of parts) {
    const m = cpick(all.filter(x => fitsPart(x, want[p]) && !Object.values(who).some(y => y.name === x.name)));
    if (!m) return null;
    who[p] = m;
  }
  return who;
}
// a conversation starts: the first line now, the others a few seconds apart (chatPending). null: none fits
function startScene(raids) {
  const ok = GUILD_SCENES.filter(s => { const w = s[0]; return S.level >= (w.lv || 1) && S.level <= (w.max || 60) && (!w.go || raids.includes(w.go)) && (!w.down || raidClears(w.down) > 0) && s[2].every(l => guildTalkOk(l, raids)) && castScene(s); });
  const sc = freshPick(ok, s => s[2].join()), who = sc && castScene(sc); if (!who) return null;
  const fill = guildFill(who), said = sc[2].map(l => ({ by: l[0] === "Z" ? { name: S.name, cls: S.cls } : who[l[0]], txt: fill(l.slice(2)) }));
  let at = S.time;
  for (const x of said.slice(1)) { at += (3 + cr() * 5 + x.txt.length * 0.08) * 1000; chatPending.push({ at, ch: "guild", who: x.by.name, cls: x.by.cls, txt: x.txt }); }
  chatNext.guild = Math.max(chatNext.guild || 0, at + (20 + cr() * 40) * 1000); // nobody talks over it
  return [said[0].by, said[0].txt, true];
}
// the guild's next line: [who, what, and true when it starts a conversation (no other replies then)]
function genGuild() {
  let g = guildie(); if (!g) return null;
  const raids = guildRaids().map(r => r.name);
  if (cr() < 0.22) { const s = startScene(raids); if (s) return s; }
  const ch = guildies().filter(m => m.pers === "chatty"); if (ch.length && cr() < 0.15) g = cpick(ch); // the chatty ones talk the most
  const fill = guildFill({ A: g }), say = pool => { const s = freshPick(pool.filter(x => guildTalkOk(x, raids) && !(/summon me/.test(x) && g.cls === "Warlock"))); return s && [g, fill(s)]; };
  const r = cr();
  let line = null;
  if ((r < 0.05 || (r < 0.16 && g.pers === "helpful")) && HELPFUL[g.cls]) line = say(HELPFUL[g.cls]);
  else if (r < 0.32 && PERS_CHAT[g.pers]) line = say(PERS_CHAT[g.pers]);
  else if (r < 0.39) line = say(GUILD_LINES.joke);
  return line || say(GUILD_LINES[S.level >= 60 ? (cr() < 0.55 ? "sixty" : "any") : cr() < 0.35 ? "levelling" : "any"]);
}
