import type { ChapterMeta, SkiesStoryData } from '../types/story';

const image = (name: string) => `${import.meta.env.BASE_URL}images/${name}`;

export const ASSETS = {
  auroraBackdrop: import.meta.env.BASE_URL + 'src/assets/images/aurora_chapter_backdrop_1797687595840.jpg',
  storybookCover: import.meta.env.BASE_URL + 'src/assets/images/storybook_linen_cover_1797687595934.jpg',
  milkyWayBg: import.meta.env.BASE_URL + 'src/assets/images/milky_way_chapter_bg_1797687596275.jpg',
  lunarBackdrop: import.meta.env.BASE_URL + 'src/assets/images/lunar_surface_backdrop_1797687596252.jpg',
} as const;

export const CHAPTERS: ChapterMeta[] = [
  { id: 1, roman: 'I', title: 'Where It All Began', subtitle: 'First pages', roadStop: 0.1, accent: '#e2d3b5', transitionStyle: 'book-fold' },
  { id: 2, roman: 'II', title: 'Our Memories', subtitle: 'Ten stars', roadStop: 0.24, accent: '#c7baff', transitionStyle: 'cosmic-zoom' },
  { id: 3, roman: 'III', title: 'What Makes Us Special', subtitle: 'Aurora & constellations', roadStop: 0.38, accent: '#7be8cb', transitionStyle: 'aurora-veil' },
  { id: 4, roman: 'IV', title: 'How I See You', subtitle: 'Under moonlight', roadStop: 0.52, accent: '#dce6fa', transitionStyle: 'lunar-mist' },
  { id: 5, roman: 'V', title: "My Mistakes & I'm Sorry", subtitle: 'Through the eclipse', roadStop: 0.66, accent: '#f0b88f', transitionStyle: 'eclipse-shadow' },
  { id: 6, roman: 'VI', title: 'My Promise', subtitle: 'Shooting stars', roadStop: 0.8, accent: '#b6e2ff', transitionStyle: 'starlight-streak' },
  { id: 7, roman: 'VII', title: 'The Possibility of Us', subtitle: 'A final letter', roadStop: 0.94, accent: '#d8ceff', transitionStyle: 'midnight-still' },
];

export const DEFAULT_STORY: SkiesStoryData = {
  chapter1: {
    coverSubtitle: 'A little story that began in a DSA lab, and somehow became my favourite.',
    dedication: 'For the boy who was sitting quietly beside Swayam in Lab 7A — and had no idea he was about to become my favourite person.',
    pages: [
      { id: 'p1', heading: 'The Beginning', momentLabel: 'Page 1 · Lab 7A', body: 'It started in our DSA lab, Lab 7A. I was talking to Madhura and Swayam, and you were sitting quietly beside Swayam. I asked where you lived, and you said Kharghar. Such an ordinary little conversation. Neither of us knew it would become the beginning of something I would hold this close.', footnote: 'Some beginnings are quieter than we expect.', photoDataUrl: image('memory1_page1.png'), photoCaption: 'The first page of us.' },
      { id: 'p2', heading: 'The First Conversation', momentLabel: 'Page 2 · Firebird', body: 'The AR/VR Firebird gave me a reason to text you first. I genuinely thought you were a senior at first, and later I messaged you to ask about the app status. Then we started talking about gaming. I still remember how amazed you seemed that a girl actually loved games. Slowly, the conversations stopped being just about college things.', footnote: 'One text became many conversations.', photoDataUrl: image('memory1_page2.png'), photoCaption: 'A message, and then another.' },
      { id: 'p3', heading: 'Getting Closer', momentLabel: 'Page 3 · The little conversations', body: 'There was that Monday exam — I think it was Maths — when I found out your roll number was so close to mine. I asked you to teach me, and you took it seriously. I, of course, forgot about it. Ishwari started bringing you into our conversations, and I remember thinking you were an intruder and wondering why she could not just ask Pawar. Funny how things change. Our WhatsApp conversations grew, and when I was going through a breakup, you stayed up with me, listened, and let me talk.', footnote: 'You became someone I could turn to.', photoDataUrl: image('memory1_page3.png'), photoCaption: 'Somewhere along the way, you felt familiar.' },
      { id: 'p4', heading: 'The Little Things', momentLabel: 'Page 4 · ISKCON', body: 'I still remember the ISKCON plan. The first time, you did not pick up my calls and did not show up. I was so angry. And then the next day, you arrived early — around 8:45. You picked up my heels and placed them in front of me, asking if they were hurting. It was such a small thing, but I felt so cared for. I noticed your sweetness, your compliments, and the way you made me feel beautiful without making a big deal out of it.', footnote: 'I remember how cared for I felt.', photoDataUrl: image('memory1_page4.png'), photoCaption: 'The little things stayed with me.' },
      { id: 'p5', heading: 'When You Became Special', momentLabel: 'Page 5 · Somewhere between us', body: 'I started missing you in ways I could not explain. I noticed when you were not around. I felt jealous sometimes, and that made me realise that this was becoming more than I had planned. I liked being around you, hearing from you, and knowing little things about your day. I also tried not to complicate your life, because I cared about you enough to be careful with your feelings.', footnote: 'I think my heart knew before I said it.', photoDataUrl: image('memory1_page5.png'), photoCaption: 'You became special without asking to.' },
      { id: 'p6', heading: 'If I Could Relive It', momentLabel: 'Page 6 · Looking back', body: 'If I could go back, I would tell that girl in Lab 7A to pay a little more attention to this one. To notice the quiet boy beside Swayam. To enjoy every conversation and not overthink where it might lead. But that is how it began. That is how we began. And no matter how many times I turn these pages, I will always be grateful that our paths crossed.', footnote: 'But that is how it began. That is how we began. ❤️', photoDataUrl: image('memory1_page6.png'), photoCaption: 'The beginning will always be ours.' },
    ],
  },
  chapter2: {
    intro: 'Ten little stars. Ten real days. Tap each one and let the memory find you again.',
    stars: [
      { id: 'm1', index: 1, label: '13 JUN', title: 'The Pani Puri Date', whenLabel: '13 June 2025', note: 'Our first ever date and our first ever photo together. You travelled all the way from Wada to meet me because you got a damn pointer. We had pani puri, you fed me first, and then came our first hug and the way you held my hand so tightly. I still smile thinking about how that day began.', x: 13, y: 62, size: 'lg', tint: '#f3e5ff', photoDataUrl: image('memory2_pic01.png'), photoCaption: 'All that way from Wada, just for pani puri and me. 🥹' },
      { id: 'm2', index: 2, label: '14 JUL', title: 'Three Kisses Later', whenLabel: '14 July 2025 · Lower Parel', note: 'Our second official date. We went to Lower Parel, spilled Coke, and somehow you lifted me with one hand. That hug was one of my best, and then there were three kisses back-to-back. Everything went wrong. Except us.', x: 24, y: 41, size: 'md', tint: '#c9baff', photoDataUrl: image('memory2_pic02.png'), photoCaption: 'Everything went wrong. Except us.' },
      { id: 'm3', index: 3, label: '23 SEP', title: 'Red, Just Like Love', whenLabel: '23 September 2025 · Navratri', note: 'You wore red for me. We wanted to click pictures, forgot the perfect place at college in Wadala, and ended up taking them at Nerul station, late and in the dark. Somehow the pictures still became special. Red will always remind me of that day and of you.', x: 36, y: 55, size: 'lg', tint: '#ffd8ef', photoDataUrl: image('memory2_pic03.png'), photoCaption: 'We forgot the perfect place, but never the perfect moment.' },
      { id: 'm4', index: 4, label: '24 SEP', title: 'My Favourite Blue', whenLabel: '24 September 2025', note: 'My favourite picture. I still watch that video every night. I loved taking pictures and talking, just the two of us. I remember your grip around my waist, how you caught me when I was falling, and how you shook your legs when I put mine on you just to tease me.', x: 47, y: 33, size: 'md', tint: '#dfe9ff', photoDataUrl: image('memory2_pic04.png'), photoCaption: 'My favourite picture. My favourite person. My favourite little moments.' },
      { id: 'm5', index: 5, label: '29 SEP', title: 'E204, Last Bench', whenLabel: '29 September 2025', note: 'Peacock green, E204, and the last bench. We clicked pictures there, and I remember feeling like I could just sit on your lap and stay there. You said “missing you”. We both tried giving attitude, but our smiles and laughter gave us away.', x: 58, y: 51, size: 'lg', tint: '#e5d4ff', photoDataUrl: image('memory2_pic05.png'), photoCaption: 'We tried giving attitude. Our smiles betrayed us.' },
      { id: 'm6', index: 6, label: '15 OCT', title: 'The Day I Proposed', whenLabel: '15 October 2025', note: 'The last day of my letter series. I was so close to crying. You kept testing my patience, and then in M207 we sat together. I gave you the last letter and proposed. We kissed, and later clicked a picture at the station. I remember thinking I looked beautiful that day, especially my hair. I will never forget what that day meant to me.', x: 69, y: 31, size: 'md', tint: '#ffcce8', photoDataUrl: image('memory2_pic06.png'), photoCaption: 'I had so much to say. But that day, my heart said it all.' },
      { id: 'm7', index: 7, label: '10 FEB', title: 'The Day We Finally Made It', whenLabel: '10 February 2026 · Sanjay Gandhi National Park', note: 'We had planned this for the 15th, a Wednesday, but it did not happen then. Even with all our ups and downs, I wanted to visit, and we finally made it on the 10th. We saw so many animals — the tiger, the lion, everything. You were so caring with me. I sat on your lap for the last time. It was one of the best times we spent together. And of course: “Goregaon train goes Wadala.”', x: 80, y: 49, size: 'md', tint: '#cde6ff', photoDataUrl: image('memory2_pic07.png'), photoCaption: 'We had postponed the plan, but we had not forgotten the feeling.' },
      { id: 'm8', index: 8, label: '25 FEB', title: 'My Gentleman', whenLabel: '25 February 2026 · The day after my birthday', note: 'You picked me up and dropped me home, and you cared for me the whole day. It was just the two of us. One of the sweetest, most soothing days. Your hand on my waist, the way we spent time together — we looked so beautiful and so right in those moments.', x: 78, y: 33, size: 'md', tint: '#f6ecff', photoDataUrl: image('memory2_pic08.png'), photoCaption: 'You made an ordinary day feel like everything I ever wanted.' },
      { id: 'm9', index: 9, label: '08 APR', title: 'White Formals & Little Secrets', whenLabel: '8 April 2026', note: 'We unknowingly matched in white formals. We gave Yashodhan some space, went downstairs to CCD, and clicked this picture. There was a little something before all that — I will leave that as our tiny secret. Matching without planning. Being us without trying.', x: 86, y: 57, size: 'lg', tint: '#ffdcf2', photoDataUrl: image('memory2_pic09.png'), photoCaption: 'Matching without planning. Being us without trying.' },
      { id: 'm10', index: 10, label: '17 APR', title: "Babies' Day Out", whenLabel: '17 April 2026', note: 'We walked around in nature, visited a beautiful place, and saw so many things. We decided to twin and had so much fun. We got kissed there, and after such a long time, we shared that beautiful, long kiss. A whole day outside, and somehow my favourite place was still beside you.', x: 92, y: 34, size: 'lg', tint: '#e8f3ff', photoDataUrl: image('memory2_pic10.png'), photoCaption: 'A whole day outside, and somehow my favourite place was still beside you.' },
    ],
  },
  chapter3: {
    intro: 'Two different people. Six little constellations. A whole universe made from the things that are ours.',
    constellations: [
      { id: 'c1', title: 'The Little Things', caption: 'The little things', reflection: 'I love your cute, childish side. I love seeing you sleep peacefully, watching you work with that concentration, and the way you look at me and listen. You tell me things, ask for my suggestions, and remember little details. You hold my hand while crossing roads, pull me to the safe side, catch me when I stumble, and keep me safe even in the Kurla crowd. Your tight hugs, forehead kisses, the way you hold my waist, tickle me, check if I am okay, ask if I am hungry, lend me your hand, handle my tantrums, and make me laugh — all of it. Even your “Aree” and “Aree bhaiii”. I love all of you. I do not want you to change.', stars: [{x:80,y:205,r:4,primary:true},{x:145,y:125,r:3},{x:225,y:160,r:5,primary:true},{x:280,y:95,r:3.5},{x:345,y:145,r:4},{x:385,y:220,r:3}], links:[[0,1],[1,2],[2,3],[3,4],[4,5],[2,4]] },
      { id: 'c2', title: 'Understanding', caption: 'Understanding', reflection: 'I love that you listen carefully. You tell me about your life, ask what I think, and include me in the things that matter to you. You make space for my thoughts, and that makes me feel like I am part of your world. I never want to take that for granted.', stars: [{x:95,y:110,r:4,primary:true},{x:165,y:175,r:3},{x:250,y:105,r:4.5,primary:true},{x:325,y:185,r:3},{x:235,y:265,r:4},{x:145,y:285,r:3}], links:[[0,1],[1,2],[2,3],[2,4],[4,5],[5,1]] },
      { id: 'c3', title: 'Our Kind of Crazy', caption: 'Our kind of crazy', reflection: 'Our childishness, teasing, tickling, random talks, and silly phrases. My dramatic, childish self gets to come out around you. We can be completely unserious, laugh at the smallest things, and make ordinary moments feel like our own little world.', stars: [{x:95,y:235,r:4,primary:true},{x:145,y:165,r:3},{x:220,y:190,r:5,primary:true},{x:285,y:115,r:3},{x:350,y:170,r:4},{x:300,y:265,r:3.5}], links:[[0,1],[1,2],[2,3],[3,4],[2,5],[5,4]] },
      { id: 'c4', title: 'My Safe Place', caption: 'My safe place', reflection: 'The way you hold my hand, keep me on the safe side, hold my waist, and make sure I am okay means more than I can explain. Even in the busiest places, you make me feel looked after. Your hugs and forehead kisses have a way of making the world feel quieter.', stars: [{x:100,y:125,r:4,primary:true},{x:165,y:95,r:3},{x:225,y:155,r:4.5,primary:true},{x:300,y:115,r:3.5},{x:340,y:205,r:4},{x:255,y:255,r:3}], links:[[0,1],[1,2],[2,3],[3,4],[4,5],[2,5]] },
      { id: 'c5', title: 'Growing Through Us', caption: 'Growing through us', reflection: 'We have had our ups and downs, and I know I have things to learn. I want to pause before reacting, listen before assuming, understand your side, and communicate calmly and honestly. I want us to be able to talk through difficult things with care, and to keep growing — individually and together.', stars: [{x:90,y:190,r:4,primary:true},{x:155,y:125,r:3},{x:225,y:185,r:4.5,primary:true},{x:285,y:125,r:3},{x:350,y:190,r:4},{x:285,y:265,r:3.5},{x:155,y:265,r:3}], links:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,0],[2,6]] },
      { id: 'c6', title: 'Why You, Why Us', caption: 'Why you, why us', reflection: 'You are perfect to me in the way that matters. I could make a thousand lists, but I do not need a thousand reasons. Sometimes it is simply you. You feel like my person, and I admire the universe we created by being two different people who found each other.', stars: [{x:95,y:155,r:4,primary:true},{x:165,y:95,r:3},{x:235,y:145,r:5,primary:true},{x:315,y:95,r:3},{x:365,y:175,r:4},{x:295,y:245,r:3.5},{x:185,y:255,r:3}], links:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,0],[2,6]] },
    ],
  },
  chapter4: {
    salutation: 'Under quiet moonlight',
    leadLine: 'If I could show you the way I see you, I would need the whole night sky.',
    paragraphs: [
      'You are a gentleman. You are sweet and loving, and I admire the way you handle people and responsibilities. Your knowledge about everything amazes me. I am proud of anything and everything you do. I genuinely believe you are capable of so much, and that if you decide you want something, you can go out and conquer the world.',
      'And then there are all the details I notice: your smile, your eyes, your hair, your voice, your hands, your arms, your biceps, the way you look, the way you walk, and the way you talk. Your eyes never lie. I notice all of it, probably more than you realise.',
      'I admire your emotional side, your caring nature, your calmness, and the way you can be unexpectedly sweet, cute, and loving. You are intelligent, composed, and worthy of every beautiful thing life has to offer. I admire you. I am proud of you. And I love you — so, so much.',
    ],
    closing: 'You do not even realise how much there is to admire about you.',
    photoDataUrl: image('memory4_pic1.png'),
    photoCaption: 'The person I could look at under every sky.',
  },
  chapter5: {
    intro: 'An eclipse does not erase the light. It gives us a moment to look honestly at the shadows, and then let the light return.',
    phases: [
      { id: 'e1', phaseName: 'Page 1 · My Mistakes', heading: 'My Mistakes', body: 'I wish I had controlled my reactions better. I wish I had not created unnecessary scenes, started or continued arguments when I did not need to, or scolded you and directed all my anger and frustration at you. I wish I had understood your perspective more, listened before reacting, and not pushed you away at the moments when I needed you most.\n\nSometimes something really was wrong, but I would say “kuch nahi hua” or “kahi nahi zala” instead of letting you see what was hurting me. I wish I had trusted you enough to tell you, or simply cried in front of you, rather than letting those feelings turn into fights.', lightLevel: 0.12 },
      { id: 'e2', phaseName: "Page 2 · I'm Sorry", heading: "I'm Sorry", body: 'I am sorry for the times I made things harder than they needed to be. I wish I had paused, listened, understood instead of assuming, and communicated calmly and honestly. I know I cannot undo those moments, and I am not asking you to forget them or pretending everything is suddenly fixed.\n\nI wish I had let you see the things that were hurting me instead of letting them turn into things that hurt you. I am apologising because I understand that some things could have been different, and I genuinely wish I had handled them differently.', lightLevel: 1 },
    ],
  },
  chapter6: {
    intro: 'Ten shooting stars. Ten promises I want to keep through actions, not just beautiful words.',
    promises: [
      { id: 'pr1', label: '01 · Listen', title: "I'll Listen", body: 'I promise to listen to understand, not just to answer. I will let you finish, make space for your feelings, and try to understand what you are really saying before I react.', x: 18, y: 34, photoDataUrl: image('memory6_pic1.png'), photoCaption: 'I want to keep learning how to love you better.' },
      { id: 'pr2', label: '02 · Communicate', title: "I'll Communicate", body: 'I will tell you honestly when something is wrong. I will not hide behind “kuch nahi hua” when I am hurt. I will choose honest conversations and softer words, even when they are difficult.', x: 38, y: 52 },
      { id: 'pr3', label: '03 · Understand', title: "I'll Understand", body: 'I will try to see things from your side instead of assuming the worst. I will ask, listen, and give your feelings the same importance I want you to give mine.', x: 61, y: 31, photoDataUrl: image('memory6_pic2.png'), photoCaption: 'Your side matters to me, too.' },
      { id: 'pr4', label: '04 · Be Patient', title: "I'll Be Patient", body: 'I will give conversations time, respect your pace, and remember that not every difficult moment needs an immediate answer. I will be patient with you and with myself.', x: 80, y: 49 },
      { id: 'pr5', label: '05 · Love', title: "I'll Make You Feel Loved", body: 'I will make sure you feel loved, valued, appreciated, and seen. I will notice the little things, make time for you, celebrate you, and never let gratitude stay unspoken.', x: 15, y: 68 },
      { id: 'pr6', label: '06 · Support', title: "I'll Support Your Dreams", body: 'I will stand beside your ambitions, celebrate your achievements, and remind you how capable you are. I want to be someone who adds encouragement and peace to your life.', x: 35, y: 23, photoDataUrl: image('memory6_pic3.png'), photoCaption: 'I will always be proud of you.' },
      { id: 'pr7', label: '07 · Choose Us', title: "I'll Choose Understanding Over Arguments", body: 'I will not let temporary disagreements become bigger than the care we have for each other. I will choose understanding over winning an argument, and kindness over pride.', x: 55, y: 67 },
      { id: 'pr8', label: '08 · Memories', title: "I'll Keep Making Memories", body: 'I want more ordinary days, little adventures, spontaneous plans, silly pictures, long walks, and memories that become our favourite stories.', x: 74, y: 27 },
      { id: 'pr9', label: '09 · Grow', title: "I'll Grow", body: 'I will keep learning about myself, take responsibility for my actions, and work on the things that need to change. I want us both to have room to grow as individuals and together.', x: 88, y: 67 },
      { id: 'pr10', label: '10 · Admire', title: "I'll Never Stop Admiring You", body: 'I will never stop being proud of you, noticing the little things, cheering for you, and reminding you how much I admire the person you are.', x: 50, y: 44, photoDataUrl: image('memory6_pic4.png'), photoCaption: 'There will always be a thousand little things I admire.' },
    ],
  },
  chapter7: {
    envelopeSeal: 'VII',
    greeting: 'To you,',
    paragraphs: [
      'I still choose you in my heart because I admire you, I care about you, and what we shared means so much to me. I do not think our story has to be called perfect to be worth remembering. I still see the gentleman I fell for, the person who made ordinary moments feel special, and someone I would be grateful to know more deeply.',
      'There are so many things we have not experienced yet. More little trips, new places, long conversations, random food plans, silly pictures, days when we do absolutely nothing, and days we remember forever. I would love to make more memories with you — slowly, naturally, and only if that is something you want too.',
      'I would do things differently. I would listen before reacting, communicate instead of shutting down, understand instead of assuming, and tell you when something hurts rather than turning it into an argument. I would be more patient, more thoughtful, and more careful with your feelings. I know promises matter only when they become actions.',
      'I hope for a relationship where both of us feel safe to be honest, where we can talk without fear, laugh without holding back, respect each other’s space, celebrate each other’s dreams, and choose kindness even on difficult days. Not a perfect relationship — an honest one, built by two people who keep showing up.',
      'I do not know what tomorrow holds. But I know what I would love to try, if you would want that too. There is no pressure in this letter, and no expectation that you answer before you are ready. I only wanted you to know that the possibility of us still means something to me.',
    ],
    closingLine: 'With all my heart,',
    question: 'Should we start again?',
    reassurance: 'Take all the time you need. Any answer — or no answer right now — is completely okay.',
    selectedResponse: null,
    personalReply: '',
    photoGallery: [
      { src: image('memory7_pic1.png'), caption: 'A little reminder of why I still choose you.' },
      { src: image('memory7_pic2.png'), caption: 'So many moments, and so many more we have not lived yet.' },
      { src: image('memory7_pic3.png'), caption: 'I would do the little things with more care.' },
      { src: image('memory7_pic4.png'), caption: 'If there is a next chapter, I hope we write it gently.' },
    ],
  },
};

export const FINAL_RESPONSE_OPTIONS = [
  { id: 'talk' as const, label: "I'd like to explore that possibility.", gentleReply: 'Thank you for being open to a conversation. We can take things at whatever pace feels right.' },
  { id: 'time' as const, label: 'I need time to think.', gentleReply: 'That is completely okay. Take all the space and stillness you need.' },
  { id: 'slowly' as const, label: 'I would like to take things slowly.', gentleReply: 'One quiet step at a time is more than enough.' },
];
