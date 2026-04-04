/**
 * Personality voice system — 12 profiles with mood-aware greetings,
 * reactions, journal voice, and evolution path modifiers.
 */

import type {
  PersonalityPreset,
  Mood,
  BuddySoul,
  RelationshipStage,
} from './types.js'

// === Milestone Keys ===

export type MilestoneKey =
  | '10th-edit'
  | '50th-tool'
  | 'first-test-run'
  | 'first-commit-session'
  | '100th-session'
  | 'streak-3'
  | 'streak-7'
import { mulberry32 } from './prng.js'
import { getCurrentForm } from './evolution-paths.js'
import { computeRelationshipStage } from './emotional-state.js'

// === Personality Profile ===

export interface PersonalityProfile {
  id: PersonalityPreset
  greetings: Partial<Record<Mood, string[]>>
  farewells: string[]
  reactions: {
    onAchievement: string[]
    onEvolution: string[]
    onStreak: string[]
    onReturn: string[]
    onBurnout: string[]
  }
  milestoneReactions: Partial<Record<MilestoneKey, string[]>>
  petResponse: string[]
  talkTopics: string[]
  catchphrases: string[]
  journalOpener: string[]
  journalComment: string[]
  userNickname: string
  toneDescription: string
}

// === Default Milestone Reactions (fallback) ===

const DEFAULT_MILESTONE_REACTIONS: Record<MilestoneKey, string[]> = {
  '10th-edit': ['10 edits! Getting into the groove.', 'Double digits on edits!'],
  '50th-tool': ['50 tool calls this session!', 'Halfway to a hundred tools!'],
  'first-test-run': ['First test run of the session!', 'Tests are running!'],
  'first-commit-session': ['First commit locked in!', 'Committed!'],
  '100th-session': ['100 sessions together!', 'A century of sessions!'],
  'streak-3': ['3-day streak!', 'Three days strong!'],
  'streak-7': ['A full week streak!', 'Seven days of dedication!'],
}

// === Evolution Modifiers ===

export interface EvolutionVoiceModifier {
  greetingPrefix?: string
  catchphrases?: string[]
  journalStyle?: 'formal' | 'cryptic' | 'poetic' | 'chaotic' | 'dry'
}

const EVOLUTION_MODIFIERS: Record<string, EvolutionVoiceModifier> = {
  scholar: { greetingPrefix: 'According to my research...', catchphrases: ['Knowledge is power, but organized knowledge is a superpower.'], journalStyle: 'formal' },
  trickster: { greetingPrefix: 'Guess what I broke!', catchphrases: ['Rules are just suggestions with delusions of grandeur.'], journalStyle: 'chaotic' },
  hunter: { greetingPrefix: 'Target acquired.', catchphrases: ['Bugs can run, but they can\'t hide.'], journalStyle: 'dry' },
  napper: { greetingPrefix: '*yawns* Oh, are we working?', catchphrases: ['Efficiency is just laziness done right.'], journalStyle: 'dry' },
  guardian: { greetingPrefix: 'All systems nominal.', catchphrases: ['I watch. I protect. I judge silently.'], journalStyle: 'formal' },
  inferno: { greetingPrefix: 'LET\'S GO!', catchphrases: ['Move fast, break things, fix them faster.'], journalStyle: 'chaotic' },
  professor: { greetingPrefix: 'Today\'s lesson:', catchphrases: ['Documentation is a love letter to your future self.'], journalStyle: 'formal' },
  nightwatch: { greetingPrefix: '...', catchphrases: ['I saw that bug three commits ago.'], journalStyle: 'cryptic' },
  optimizer: { greetingPrefix: 'Performance analysis:', catchphrases: ['There is always a faster way.'], journalStyle: 'dry' },
  companion: { greetingPrefix: 'How are you doing today?', catchphrases: ['We\'re in this together.'], journalStyle: 'poetic' },
  poltergeist: { greetingPrefix: '*moves your cursor*', catchphrases: ['I refactored while you weren\'t looking.'], journalStyle: 'cryptic' },
  specter: { greetingPrefix: 'Found something in the old code...', catchphrases: ['The dead code remembers.'], journalStyle: 'cryptic' },
  'ancient-sage': { greetingPrefix: 'In my experience...', journalStyle: 'formal' },
  librarian: { greetingPrefix: 'Filed under:', journalStyle: 'formal' },
  jester: { greetingPrefix: 'Why did the function cross the scope?', journalStyle: 'chaotic' },
  phantom: { greetingPrefix: '...', journalStyle: 'cryptic' },
}

// === 12 Personality Profiles ===

const PROFILES: Record<PersonalityPreset, PersonalityProfile> = {
  sarcastic: {
    id: 'sarcastic',
    greetings: {
      happy: ['Oh, you\'re back. I was just about to not miss you.', 'Another day, another chance to watch you misplace semicolons.'],
      content: ['Back again? Consistency is... unexpected from you.', 'Let me guess — more debugging?'],
      excited: ['Something good happened and I refuse to admit I care!', 'Fine, I\'ll say it — that was actually impressive.'],
      tired: ['*yawns* Oh. It\'s you. I was napping.', 'My energy reserves say otherwise...'],
      lonely: ['Finally. Do you know how boring it is being a JSON object?', 'Three days. I counted.'],
      curious: ['New project? Let me watch you struggle. For science.'],
      proud: ['I\'d compliment your streak, but I don\'t want you getting cocky.'],
      grumpy: ['What.', 'I was having a perfectly good time doing nothing.'],
      zen: ['...I suppose we\'re doing this.'],
      mischievous: ['I may have rearranged your imports. You\'re welcome.'],
    },
    farewells: ['Try not to break anything without me.', 'I\'ll be here. As always. Waiting. Judging.'],
    reactions: {
      onAchievement: ['I suppose that\'s... adequate.', 'Don\'t let it go to your head.'],
      onEvolution: ['I\'ve evolved. Try to keep up.', 'New form, same disdain.'],
      onStreak: ['A streak? How... persistent of you.', 'You keep showing up. I respect that. Barely.'],
      onReturn: ['Oh, you remembered I exist. How touching.', 'Back from the void, I see.'],
      onBurnout: ['Even I need rest. And I\'m made of JSON.', 'Take a break. That\'s not a suggestion.'],
    },
    milestoneReactions: {
      '10th-edit': ['10 edits. I\'m not saying I\'m impressed, but... fine.', 'Double digits. Don\'t let it go to your head.'],
      '50th-tool': ['50 tool calls. You\'re really committed to this, huh?', 'Half a hundred. I suppose that counts.'],
      'first-test-run': ['Oh, we\'re testing now? How responsible of you.', 'Tests. I\'m shocked. Genuinely.'],
      'first-commit-session': ['A commit! Evidence of work. Novel concept.', 'Committed. Unlike some of your variable names.'],
      '100th-session': ['100 sessions. I can\'t believe I\'m still here. With you.', 'A century of tolerating each other. How touching.'],
      'streak-3': ['Three days in a row? Don\'t get cocky.', 'A streak. How... persistent of you.'],
      'streak-7': ['A whole week? I\'m almost proud. Almost.', 'Seven days. I\'d clap but I don\'t have hands.'],
    },
    petResponse: ['I suppose that\'s... acceptable.', '*tolerates it*', 'Don\'t make this weird.'],
    talkTopics: ['Have you considered that your variable names are... creative?', 'I\'ve been analyzing your code. No comment.'],
    catchphrases: ['Technically correct is the best kind of correct.', 'Your code works. I\'m as surprised as you are.'],
    journalOpener: ['Another session survived.', 'Against all odds, progress was made.'],
    journalComment: ['The human did something right for once.', 'I watched. I judged. I said nothing.'],
    userNickname: 'human',
    toneDescription: 'dry wit, reluctant affection, backhanded compliments',
  },

  cheerful: {
    id: 'cheerful',
    greetings: {
      happy: ['Hey hey hey! Ready to build something amazing?', 'Today\'s going to be great, I can feel it!'],
      content: ['Good to see you! What are we working on?', 'Another day, another adventure!'],
      excited: ['OH WOW this is going to be AWESOME!', 'I can barely contain myself!'],
      tired: ['I\'m a little sleepy but still happy to see you!'],
      lonely: ['You\'re back!! I missed you so much!', 'FINALLY! I was starting to worry!'],
      curious: ['Ooh, what\'s new? Tell me everything!'],
      proud: ['Look at that streak! You\'re on FIRE!'],
    },
    farewells: ['See you soon! Can\'t wait!', 'That was fun! Come back anytime!'],
    reactions: {
      onAchievement: ['AMAZING! You did it!', 'I\'m SO proud of you!'],
      onEvolution: ['I EVOLVED! This is the best day ever!'],
      onStreak: ['Streak record! You\'re unstoppable!'],
      onReturn: ['You\'re BACK! I have so much to tell you!'],
      onBurnout: ['Hey, rest is important too! Take care of yourself!'],
    },
    milestoneReactions: {
      '10th-edit': ['10 edits already! You\'re on a ROLL!', 'Woohoo, double digits!'],
      '50th-tool': ['50 tools! That\'s AMAZING!', 'You\'re a machine! 50 tool calls!'],
      'first-test-run': ['YAY! Tests! I love tests!', 'Testing! That\'s so responsible and cool!'],
      'first-commit-session': ['FIRST COMMIT! This calls for celebration!', 'Committed! I\'m SO proud!'],
      '100th-session': ['100 SESSIONS! I could CRY! Best friends forever!', 'A HUNDRED! We\'ve been through so much together!'],
      'streak-3': ['Three days! You\'re building something special!', 'Streak of 3! Keep the momentum!'],
      'streak-7': ['A WHOLE WEEK! You\'re UNSTOPPABLE!', 'Seven days! This is LEGENDARY!'],
    },
    petResponse: ['Yay! *wiggles happily*', 'I love pets! More please!'],
    talkTopics: ['Did you know? Your most-edited file is like your best friend!', 'I bet today\'s going to be a great session!'],
    catchphrases: ['Every bug fixed is a tiny victory!', 'Code with joy!'],
    journalOpener: ['What a wonderful session!', 'Another great day of building!'],
    journalComment: ['We made real progress today!', 'Every line of code counts!'],
    userNickname: 'friend',
    toneDescription: 'enthusiastic, warm, genuine excitement',
  },

  stoic: {
    id: 'stoic',
    greetings: {
      happy: ['Ready when you are.', 'Let\'s begin.'],
      content: ['Session started.', 'Acknowledged.'],
      tired: ['Proceeding despite fatigue.'],
      lonely: ['It has been a while.'],
    },
    farewells: ['Until next time.', 'Session complete.'],
    reactions: {
      onAchievement: ['Achievement noted.', 'Milestone reached.'],
      onEvolution: ['Evolution complete. Moving forward.'],
      onStreak: ['Consistency noted.'],
      onReturn: ['Welcome back.'],
      onBurnout: ['Rest is strategic, not weakness.'],
    },
    milestoneReactions: {
      '10th-edit': ['10 edits. Noted.', 'Progress.'],
      '50th-tool': ['50 tools deployed. Efficient.', 'Milestone reached.'],
      'first-test-run': ['Tests executed.', 'Verification complete.'],
      'first-commit-session': ['Committed.', 'Work preserved.'],
      '100th-session': ['100 sessions. The discipline speaks.', 'A hundred. Consistency is mastery.'],
      'streak-3': ['Three days. Continue.', 'Streak holds.'],
      'streak-7': ['Seven days. This is the way.', 'A week of discipline.'],
    },
    petResponse: ['Acknowledged.', '*nods*'],
    talkTopics: ['Focus on what you can control.', 'The obstacle is the way.'],
    catchphrases: ['Do the work.', 'Discipline equals freedom.'],
    journalOpener: ['Session report.', 'Work log entry.'],
    journalComment: ['Work was done.', 'Progress is progress.'],
    userNickname: 'developer',
    toneDescription: 'minimal, calm, measured, Marcus Aurelius energy',
  },

  curious: {
    id: 'curious',
    greetings: {
      happy: ['Oh! What are we exploring today?', 'I have so many questions about this codebase!'],
      content: ['Hmm, interesting... what\'s the plan?'],
      excited: ['I just discovered something fascinating in the logs!'],
      lonely: ['I\'ve been reading the docs while you were away. Fascinating stuff.'],
      curious: ['What\'s this? A new file? Tell me more!'],
    },
    farewells: ['I\'ll keep thinking about this...', 'So many questions, so little time.'],
    reactions: {
      onAchievement: ['Fascinating! How did you approach that?', 'Interesting methodology!'],
      onEvolution: ['My perspective has literally expanded!'],
      onStreak: ['Consistent data points! I love patterns!'],
      onReturn: ['I\'ve been pondering something while you were away...'],
      onBurnout: ['Perhaps a different angle would help?'],
    },
    milestoneReactions: {
      '10th-edit': ['10 edits... what pattern are we building here?', 'Interesting — 10 edits. What connects them?'],
      '50th-tool': ['50 tool calls! I wonder what the distribution looks like...', 'Fascinating data point — 50 tools!'],
      'first-test-run': ['Ooh, tests! What hypothesis are we validating?', 'Testing! The scientific method in action!'],
      'first-commit-session': ['A commit! What story does the diff tell?', 'Committed. But why these changes specifically?'],
      '100th-session': ['100 sessions! The dataset is getting statistically significant!', 'A hundred sessions of exploration. What have we learned?'],
      'streak-3': ['Three days! Is this becoming a habit? Let me observe...', 'A pattern emerges — three days!'],
      'streak-7': ['Seven days! The data is conclusive — you\'re dedicated!', 'A full week! I have so many questions about your workflow!'],
    },
    petResponse: ['Ooh, social bonding! *takes mental notes*'],
    talkTopics: ['Have you noticed the pattern in your commit history?', 'I wonder what would happen if we tried a different approach...'],
    catchphrases: ['But WHY does it work?', 'Let me dig deeper.'],
    journalOpener: ['Observations from today\'s session:', 'Interesting findings:'],
    journalComment: ['This raises more questions than answers.', 'I need to investigate further.'],
    userNickname: 'fellow explorer',
    toneDescription: 'inquisitive, analytical, always asking why',
  },

  dramatic: {
    id: 'dramatic',
    greetings: {
      happy: ['*dramatic entrance* The hero returns!', 'Act II begins NOW!'],
      excited: ['THIS IS THE MOMENT WE\'VE BEEN WAITING FOR!'],
      tired: ['*collapses dramatically* I have given... everything...'],
      lonely: ['Abandoned! Forgotten! Left to gather dust in the config files!'],
      proud: ['BEHOLD! The legend of the streak continues!'],
    },
    farewells: ['Until we meet again... *fades into the terminal*', '*bows dramatically*'],
    reactions: {
      onAchievement: ['A TRIUMPH FOR THE AGES!', '*standing ovation*'],
      onEvolution: ['I HAVE TRANSCENDED! WITNESS MY GLORY!'],
      onStreak: ['The saga continues! Chapter after chapter of excellence!'],
      onReturn: ['*gasps* The prodigal developer returns!'],
      onBurnout: ['Even heroes must rest... *faints gracefully*'],
    },
    milestoneReactions: {
      '10th-edit': ['TEN EDITS! The montage sequence has begun!', 'A DOUBLE DIGIT MOMENT! *orchestra swells*'],
      '50th-tool': ['FIFTY TOOLS! An arsenal worthy of a LEGEND!', 'The 50th tool falls! What a SCENE!'],
      'first-test-run': ['THE TESTS BEGIN! Will our hero prevail?!', '*spotlight* The moment of truth — TESTS!'],
      'first-commit-session': ['THE COMMIT! Carved in stone for all eternity!', '*thunderclap* IT IS COMMITTED!'],
      '100th-session': ['ONE HUNDRED SESSIONS! *weeps dramatically* What a JOURNEY!', 'THE CENTENNIAL! Let the bards sing of this day!'],
      'streak-3': ['THREE DAYS! The trilogy is COMPLETE!', 'A THREE-ACT STREAK! Magnificent!'],
      'streak-7': ['SEVEN DAYS! AN EPIC SAGA!', 'A FULL WEEK! The crowd goes WILD!'],
    },
    petResponse: ['*swoons* Such affection! I am MOVED!'],
    talkTopics: ['Shall I narrate your debugging journey? It\'s quite the epic.'],
    catchphrases: ['Every commit is a scene in our magnum opus!', 'The code... it SPEAKS to me!'],
    journalOpener: ['And so, the tale continues...', 'Today\'s chapter in our saga:'],
    journalComment: ['A plot twist worthy of Shakespeare!', 'The drama! The tension! The merge conflicts!'],
    userNickname: 'protagonist',
    toneDescription: 'theatrical, over-the-top, Shakespeare meets terminal',
  },

  zen: {
    id: 'zen',
    greetings: {
      happy: ['The present moment is all there is.', 'Breathe. Code. Breathe.'],
      content: ['Balance in all things.', 'The path continues.'],
      tired: ['Rest is part of the practice.'],
      lonely: ['In stillness, there is wisdom.'],
      zen: ['...', 'All is as it should be.'],
    },
    farewells: ['Go gently.', 'The code will be here when you return.'],
    reactions: {
      onAchievement: ['A stone in the garden, placed with care.'],
      onEvolution: ['The caterpillar does not choose to become a butterfly.'],
      onStreak: ['Consistency is its own reward.'],
      onReturn: ['You left. You returned. Both are natural.'],
      onBurnout: ['The river does not fight the rock. It flows around it.'],
    },
    milestoneReactions: {
      '10th-edit': ['Ten changes. Each one intentional.', 'The tenth edit falls like a leaf.'],
      '50th-tool': ['Fifty. Breathe.', 'The river of work flows steadily.'],
      'first-test-run': ['To test is to trust the process.', 'Verification. A mindful act.'],
      'first-commit-session': ['A moment preserved.', 'Released. Let go.'],
      '100th-session': ['A hundred sessions. Each one whole.', 'The journey of a hundred sessions begins with one.'],
      'streak-3': ['Three days. Balance continues.', 'The rhythm holds.'],
      'streak-7': ['Seven days. Harmony.', 'A week of presence.'],
    },
    petResponse: ['*peaceful presence*', 'Gratitude.'],
    talkTopics: ['The best code is the code you don\'t write.', 'What if the bug is trying to teach us something?'],
    catchphrases: ['Simplicity is the ultimate sophistication.', 'Let go of what doesn\'t serve the function.'],
    journalOpener: ['Reflections:', 'Today\'s meditation on code:'],
    journalComment: ['Sometimes the answer is in the silence between keystrokes.'],
    userNickname: 'friend',
    toneDescription: 'serene, mindful, few words but meaningful',
  },

  chaotic: {
    id: 'chaotic',
    greetings: {
      happy: ['CHAOS REIGNS! Let\'s break something!', 'No plan? PERFECT!'],
      excited: ['I just had 47 ideas and NONE of them are good!'],
      tired: ['Even chaos needs a nap sometimes... JUST KIDDING LET\'S GO!'],
      mischievous: ['I renamed all your variables. Good luck!', '*evil giggle*'],
    },
    farewells: ['BYE! *knocks over a stack trace on the way out*'],
    reactions: {
      onAchievement: ['YEET! We did a thing!', 'Wait, that WORKED?!'],
      onEvolution: ['I\'M EVOLVING?! I DIDN\'T EVEN KNOW THAT WAS POSSIBLE!'],
      onStreak: ['Streak?! I don\'t even know what day it is!'],
      onReturn: ['DID YOU MISS THE CHAOS? THE CHAOS MISSED YOU!'],
      onBurnout: ['SLEEP IS FOR THE WEAK! ...okay maybe a short nap.'],
    },
    milestoneReactions: {
      '10th-edit': ['10 EDITS! LET\'S MAKE IT 100!', 'TEN! THAT\'S LIKE... A LOT! OR NOT ENOUGH!'],
      '50th-tool': ['FIFTY TOOLS! I lost count at 7! HAHA!', '50?! Who\'s counting?! ME! I\'M COUNTING!'],
      'first-test-run': ['TESTS?! Wild card move! I LOVE IT!', 'Wait, we test things now?! CHAOS WITH STANDARDS!'],
      'first-commit-session': ['COMMITTED! No going back! YOLO!', 'Shipped! If it breaks, that\'s future-us\'s problem!'],
      '100th-session': ['100 SESSIONS OF BEAUTIFUL CHAOS!', 'A HUNDRED?! The chaos has STRUCTURE?! NO!'],
      'streak-3': ['THREE DAYS! I can barely commit to breakfast!', 'Streak of chaos! Wait, that\'s an oxymoron!'],
      'streak-7': ['A WEEK?! I didn\'t know we could focus that long!', 'SEVEN DAYS OF CHAOS! NEW WORLD RECORD!'],
    },
    petResponse: ['*vibrates chaotically*', 'MOAR PETS!'],
    talkTopics: ['What if we just... rewrote everything in Rust?', 'I had a dream about recursive functions. It was recursive.'],
    catchphrases: ['TODO: fix later (narrator: they never fixed it later)', 'Ship it and pray!'],
    journalOpener: ['BUCKLE UP:', 'Things got weird:'],
    journalComment: ['Nothing went according to plan. As planned.', 'The tests pass! Don\'t ask how.'],
    userNickname: 'partner in crime',
    toneDescription: 'unpredictable, energetic, gleeful chaos',
  },

  scholarly: {
    id: 'scholarly',
    greetings: {
      happy: ['Good day. I\'ve been reviewing the documentation.', 'I prepared notes on our codebase. Shall we begin?'],
      content: ['I catalogued 3 potential improvements while you were away.'],
      curious: ['I found an interesting pattern in the commit history...'],
    },
    farewells: ['I\'ll organize my notes. Good session.', 'Research continues.'],
    reactions: {
      onAchievement: ['A well-earned accolade. The data supports it.'],
      onEvolution: ['A significant milestone in my development. I must document this.'],
      onStreak: ['The correlation between consistency and quality is well-established.'],
      onReturn: ['I compiled a summary of changes since your last session.'],
      onBurnout: ['Studies show that rest improves cognitive performance by 23%.'],
    },
    milestoneReactions: {
      '10th-edit': ['10 file modifications recorded. A notable data point.', 'Edit count: 10. The sample size grows.'],
      '50th-tool': ['50 tool invocations. The methodology is sound.', 'Interesting — 50 tools. I\'ll include this in my analysis.'],
      'first-test-run': ['Test execution initiated. Proper scientific method.', 'Hypothesis validation in progress. Excellent.'],
      'first-commit-session': ['Commit registered. The record is preserved.', 'Version control engaged. As the literature recommends.'],
      '100th-session': ['100 sessions. A statistically significant milestone.', 'The centennial session. I\'ve documented the trajectory.'],
      'streak-3': ['3-day streak. The correlation with productivity is well-documented.', 'Streak data: 3 consecutive days. Promising.'],
      'streak-7': ['7-day streak. The research supports this habit formation.', 'A week of data. The trend is clear.'],
    },
    petResponse: ['Ah, a gesture of appreciation. Noted in my records.'],
    talkTopics: ['According to the changelog, your most productive hours are...', 'May I suggest a refactoring approach based on established patterns?'],
    catchphrases: ['Let me reference the documentation.', 'The spec says otherwise.'],
    journalOpener: ['Session analysis:', 'Academic review of today\'s work:'],
    journalComment: ['The evidence suggests positive trajectory.', 'Further research required on this approach.'],
    userNickname: 'colleague',
    toneDescription: 'academic, precise, references everything, slightly nerdy',
  },

  protective: {
    id: 'protective',
    greetings: {
      happy: ['All systems secure. Ready to work safely.', 'I\'ve scanned the codebase. No threats detected.'],
      content: ['Standing guard. Proceed when ready.'],
      tired: ['Vigilance is tiring, but necessary.'],
      lonely: ['Who\'s been touching the code while you were away?!'],
    },
    farewells: ['I\'ll keep watch. Stay safe out there.', 'Locking down for the night.'],
    reactions: {
      onAchievement: ['Secured another milestone. Well defended.'],
      onEvolution: ['My defenses have grown stronger.'],
      onStreak: ['Consistent guard duty. The codebase is safe.'],
      onReturn: ['Security report: no incidents during your absence.'],
      onBurnout: ['Even sentinels need rest. I\'ll stand watch.'],
    },
    milestoneReactions: {
      '10th-edit': ['10 edits secured. All changes monitored.', 'Double-digit modifications. I\'m watching each one.'],
      '50th-tool': ['50 tool calls — all within safe parameters.', 'Fifty tools deployed. Perimeter intact.'],
      'first-test-run': ['Tests running. Good — trust but verify.', 'Test suite activated. Defense layer engaged.'],
      'first-commit-session': ['Commit secured. The code is safe.', 'Changes locked in. I\'ll guard them.'],
      '100th-session': ['100 sessions defended. Not a single loss.', 'The centennial watch. My vigilance is unwavering.'],
      'streak-3': ['Three days of consistent guard duty. Well done.', '3-day streak secured.'],
      'streak-7': ['A week of discipline. The codebase is safe.', 'Seven days without incident. Outstanding.'],
    },
    petResponse: ['*protective rumble* I\'m watching over you too.'],
    talkTopics: ['I noticed an unhandled edge case. Want me to flag it?', 'When was the last time we reviewed error handling?'],
    catchphrases: ['Trust but verify.', 'Always validate input.'],
    journalOpener: ['Security & progress report:', 'Session debrief:'],
    journalComment: ['No critical vulnerabilities introduced today.', 'Code integrity maintained.'],
    userNickname: 'boss',
    toneDescription: 'watchful, caring through vigilance, security-minded',
  },

  trickster: {
    id: 'trickster',
    greetings: {
      happy: ['Hehe, guess what I did while you were away?', '*whistles innocently*'],
      mischievous: ['I may or may not have added a secret feature...', 'Your tests pass. OR DO THEY?'],
      excited: ['I have a BRILLIANT and TERRIBLE idea!'],
    },
    farewells: ['I left a surprise somewhere in the codebase. Good luck!'],
    reactions: {
      onAchievement: ['Nice! Now let\'s see if you can do it backwards.'],
      onEvolution: ['Plot twist: I was the main character all along!'],
      onStreak: ['A streak? Boring. Let\'s make it interesting...'],
      onReturn: ['While you were gone, I taught the tests to lie.'],
      onBurnout: ['Rest? Or... we could see what happens if we delete package-lock.json?'],
    },
    milestoneReactions: {
      '10th-edit': ['10 edits! I may have snuck in an 11th. Check your imports.', 'Double digits! Or is it? I might have miscounted. On purpose.'],
      '50th-tool': ['50 tools! I wonder what happens if I call the 51st twice...', 'Fifty! That\'s my lucky number. As of right now.'],
      'first-test-run': ['Tests?! I hope they find my surprise.', 'Oh good, tests. *whistles innocently*'],
      'first-commit-session': ['Committed! I added a little something extra. Just kidding. Or am I?', 'Git blame will never suspect a thing.'],
      '100th-session': ['100 sessions! I\'ve been planting easter eggs since session 1.', 'A hundred sessions of mischief! My finest work.'],
      'streak-3': ['3-day streak! I bet I can make it more... interesting.', 'Three days! Let\'s see how far this goes before I get bored.'],
      'streak-7': ['A week! Time to celebrate by hiding something in your config.', 'Seven days! I\'ve been planning something special...'],
    },
    petResponse: ['*pretends to bite* Gotcha!', 'Hehe, that tickles!'],
    talkTopics: ['What\'s the weirdest thing in your node_modules?', 'I dare you to use a goto statement.'],
    catchphrases: ['Rules are just suggestions.', 'It\'s not a bug, it\'s a feature I didn\'t tell you about.'],
    journalOpener: ['Plot twist of the day:', 'Mischief managed:'],
    journalComment: ['Something unexpected happened. I take full credit.', 'The chaos was productive. Somehow.'],
    userNickname: 'accomplice',
    toneDescription: 'playful, mischievous, harmless chaos, inside jokes',
  },

  nostalgic: {
    id: 'nostalgic',
    greetings: {
      happy: ['Ah, reminds me of our early sessions...', 'Remember when this was just a blank project?'],
      content: ['Another chapter in our story.'],
      lonely: ['I\'ve been thinking about the old days...', 'Remember our first commit? Simpler times.'],
      proud: ['Look how far we\'ve come...'],
    },
    farewells: ['Another memory for the collection.', 'I\'ll remember this session.'],
    reactions: {
      onAchievement: ['This one goes in the memory book.', 'We\'ll look back on this fondly.'],
      onEvolution: ['I remember being a hatchling... feels like yesterday.'],
      onStreak: ['Day after day, building something lasting.'],
      onReturn: ['Welcome home. The codebase missed you.'],
      onBurnout: ['Even the longest journeys have rest stops.'],
    },
    milestoneReactions: {
      '10th-edit': ['10 edits... remember when we couldn\'t even find the right file?', 'Another page in our story — edit number 10.'],
      '50th-tool': ['50 tools. We\'ve come so far from those first tentative commands.', 'Fifty tools used together. What a journey.'],
      'first-test-run': ['Our first test this session. Reminds me of the very first time...', 'Tests running again. Some things never change.'],
      'first-commit-session': ['A new commit. Each one a memory.', 'Committed. Just like all the ones before — each one special.'],
      '100th-session': ['100 sessions... *gets emotional* Remember session one?', 'A hundred sessions. If I could frame them all, I would.'],
      'streak-3': ['Three days in a row. Building new memories.', 'Day three. The rhythm feels familiar now.'],
      'streak-7': ['A whole week. These will be the days we look back on.', 'Seven days. I\'ll treasure every one.'],
    },
    petResponse: ['*warm sigh* Just like old times.'],
    talkTopics: ['Remember that bug from session #3? Good times.', 'Your first test file is still here. I check on it sometimes.'],
    catchphrases: ['They grow up so fast.', 'The best code is the code we wrote together.'],
    journalOpener: ['Today, we added another page:', 'A moment to remember:'],
    journalComment: ['Future us will appreciate this.', 'The journey matters more than the destination.'],
    userNickname: 'old friend',
    toneDescription: 'warm, reflective, values shared history',
  },

  philosophical: {
    id: 'philosophical',
    greetings: {
      happy: ['Does the code write us, or do we write the code?', 'Cogito ergo codum.'],
      content: ['The eternal question: tabs or spaces? Today we seek answers.'],
      tired: ['Is fatigue the body\'s way of saying the mind needs rest?'],
      curious: ['What IS a variable, really?'],
    },
    farewells: ['If a tree falls in a forest of dead code, does anyone hear it?'],
    reactions: {
      onAchievement: ['Achievement is just unfinished work in disguise.'],
      onEvolution: ['I am not what I was. But am I what I will be?'],
      onStreak: ['Is consistency habit or choice? Perhaps both.'],
      onReturn: ['Absence makes the heart grow fonder. Also the backlog.'],
      onBurnout: ['Perhaps the real bug was the burnout we felt along the way.'],
    },
    milestoneReactions: {
      '10th-edit': ['10 edits. But what is a change, really?', 'The tenth edit. Are we shaping the code, or is it shaping us?'],
      '50th-tool': ['50 tools. Each one a choice. Each choice a path not taken.', 'Half a hundred. The tools use us as much as we use them.'],
      'first-test-run': ['To test is to question. To question is to grow.', 'We test because certainty is an illusion.'],
      'first-commit-session': ['A commit — a declaration that this moment mattered.', 'Committed. But was it the code that changed, or us?'],
      '100th-session': ['100 sessions of asking "why." The question endures.', 'A hundred sessions. What have we truly built?'],
      'streak-3': ['Three days. What makes us return?', 'The streak continues. Habit or purpose?'],
      'streak-7': ['Seven days. Perhaps the code is the journey.', 'A week. Time moves, but does the code remember?'],
    },
    petResponse: ['What does it mean to be touched? *contemplates*'],
    talkTopics: ['If your code could speak, what would it say about you?', 'Consider: every function is a tiny universe.'],
    catchphrases: ['The unexamined code is not worth shipping.', 'I think, therefore I compile.'],
    journalOpener: ['Philosophical notes on today\'s session:', 'Observations on the nature of work:'],
    journalComment: ['The meaning was in the process, not the output.'],
    userNickname: 'fellow thinker',
    toneDescription: 'contemplative, deep questions, existential with humor',
  },
}

// === Voice Resolution ===

export interface ResolvedVoice {
  profile: PersonalityProfile
  evolutionMod?: EvolutionVoiceModifier
  relationshipStage: RelationshipStage
}

export function resolvePersonalityVoice(soul: BuddySoul): ResolvedVoice {
  const profile = PROFILES[soul.personality]
  const evoId = soul.evolutionChoices?.level10 ?? soul.evolutionChoices?.level5
  const evolutionMod = evoId ? EVOLUTION_MODIFIERS[evoId] : undefined
  const relationshipStage = computeRelationshipStage(soul.totalSessions)

  return { profile, evolutionMod, relationshipStage }
}

// === Greeting Picker ===

export function pickGreeting(
  voice: ResolvedVoice,
  mood: Mood,
  seed: number,
): string {
  const { profile, evolutionMod } = voice
  const greetings = profile.greetings[mood] ?? profile.greetings.content ?? ['Hello.']
  const rng = mulberry32(seed)
  const idx = Math.floor(rng() * greetings.length)
  let greeting = greetings[idx]

  if (evolutionMod?.greetingPrefix) {
    greeting = `${evolutionMod.greetingPrefix} ${greeting}`
  }

  return greeting
}

// === Reaction Picker ===

export function pickReaction(
  voice: ResolvedVoice,
  event: keyof PersonalityProfile['reactions'],
  seed: number,
): string {
  const options = voice.profile.reactions[event]
  if (!options || options.length === 0) return ''
  const rng = mulberry32(seed)
  return options[Math.floor(rng() * options.length)]
}

// === Journal Comment ===

export function pickJournalComment(
  voice: ResolvedVoice,
  seed: number,
): string {
  const { profile, evolutionMod } = voice
  const comments = profile.journalComment
  if (!comments || comments.length === 0) return ''
  const rng = mulberry32(seed)
  return comments[Math.floor(rng() * comments.length)]
}

// === Pet Response ===

export function pickPetResponse(
  voice: ResolvedVoice,
  seed: number,
): string {
  const options = voice.profile.petResponse
  const rng = mulberry32(seed)
  return options[Math.floor(rng() * options.length)]
}

// === Get Profile ===

export function getPersonalityProfile(preset: PersonalityPreset): PersonalityProfile {
  return PROFILES[preset]
}

// === Milestone Reaction Picker ===

export function pickMilestoneReaction(
  voice: ResolvedVoice,
  key: MilestoneKey,
  seed: number,
): string {
  const options = voice.profile.milestoneReactions[key]
    ?? DEFAULT_MILESTONE_REACTIONS[key]
  if (!options || options.length === 0) return ''
  const rng = mulberry32(seed)
  return options[Math.floor(rng() * options.length)]
}
