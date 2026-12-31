import type { ChapterMeta, SkiesStoryData } from '../types/story';
import auroraBackdrop from '../assets/images/aurora_chapter_backdrop_1797687595840.jpg';
import storybookCover from '../assets/images/storybook_linen_cover_1797687595934.jpg';
import milkyWayBg from '../assets/images/milky_way_chapter_bg_1797687596275.jpg';
import lunarBackdrop from '../assets/images/lunar_surface_backdrop_1797687596252.jpg';

const image = (name: string) => `${import.meta.env.BASE_URL}images/${name}`;

export const ASSETS = {
  auroraBackdrop,
  storybookCover,
  milkyWayBg,
  lunarBackdrop,
} as const;

export const CHAPTERS: ChapterMeta[] = [
  { id: 1, roman: 'I', title: 'Where It All Began', subtitle: 'First pages', roadStop: 0.1, stopLabel: 'STOP I', theme: 'storybook', accent: '#e2d3b5', cameraTarget: { x: 0, y: 3.7, z: 7.6, lookX: 0, lookY: 2.8, lookZ: 4.5 }, assets: { images: ['memory1_page1.png', 'memory1_page2.png', 'memory1_page3.png', 'memory1_page4.png', 'memory1_page5.png', 'memory1_page6.png'], audio: [] }, transitionStyle: 'book-fold' },
  { id: 2, roman: 'II', title: 'Our Memories', subtitle: 'Ten stars', roadStop: 0.24, stopLabel: 'STOP II', theme: 'memories', accent: '#c7baff', cameraTarget: { x: 0, y: 3.7, z: 7.6, lookX: 0, lookY: 2.8, lookZ: 4.5 }, assets: { images: Array.from({ length: 10 }, (_, i) => `memory2_pic${String(i + 1).padStart(2, '0')}.png`), audio: [] }, transitionStyle: 'cosmic-zoom' },
  { id: 3, roman: 'III', title: 'What Makes Us Special', subtitle: 'Aurora & constellations', roadStop: 0.38, stopLabel: 'STOP III', theme: 'aurora', accent: '#7be8cb', cameraTarget: { x: 0, y: 3.7, z: 7.6, lookX: 0, lookY: 2.8, lookZ: 4.5 }, assets: { images: ['cosmic-reveal-optimized(1).gif', 'compatibility-poster(1).webp'], audio: [] }, transitionStyle: 'aurora-veil' },
  { id: 4, roman: 'IV', title: 'How I See You', subtitle: 'Under moonlight', roadStop: 0.52, stopLabel: 'STOP IV', theme: 'moonlight', accent: '#dce6fa', cameraTarget: { x: 0, y: 3.7, z: 7.6, lookX: 0, lookY: 2.8, lookZ: 4.5 }, assets: { images: ['memory4_pic1.png'], audio: [] }, transitionStyle: 'lunar-mist' },
  { id: 5, roman: 'V', title: "My Mistakes & I'm Sorry", subtitle: 'Through the eclipse', roadStop: 0.66, stopLabel: 'STOP V', theme: 'eclipse', accent: '#f0b88f', cameraTarget: { x: 0, y: 3.7, z: 7.6, lookX: 0, lookY: 2.8, lookZ: 4.5 }, assets: { images: [], audio: [] }, transitionStyle: 'eclipse-shadow' },
  { id: 6, roman: 'VI', title: 'My Promise', subtitle: 'Shooting stars', roadStop: 0.8, stopLabel: 'STOP VI', theme: 'starlight', accent: '#b6e2ff', cameraTarget: { x: 0, y: 3.7, z: 7.6, lookX: 0, lookY: 2.8, lookZ: 4.5 }, assets: { images: Array.from({ length: 10 }, (_, i) => `memory6_pic${String(i + 1).padStart(2, '0')}.png`), audio: [] }, transitionStyle: 'starlight-streak' },
  { id: 7, roman: 'VII', title: 'At Midnight', subtitle: 'A New Year letter', roadStop: 0.94, stopLabel: 'STOP VII', theme: 'midnight', accent: '#f0d6a4', cameraTarget: { x: 0, y: 3.7, z: 7.6, lookX: 0, lookY: 2.8, lookZ: 4.5 }, assets: { images: ['memory7_pic1.png', 'memory7_pic2.png', 'memory7_pic3.png', 'memory7_pic4.png'], audio: ['WhatsApp Audio 2026-12-16 at 19.44.48.mp3'] }, transitionStyle: 'midnight-still' },
];

export const DEFAULT_STORY: SkiesStoryData = {
  chapter1: {
    coverSubtitle: 'A little story that began in Lab 7A.',
    dedication: 'For the quiet boy beside Swayam, who became my favourite person.',
    pages: [
      { id: 'p1', heading: 'The Beginning', momentLabel: 'Page 1 · Lab 7A', body: 'It began in DSA lab, Lab 7A. I asked where you lived; you said Kharghar. Just an ordinary question that became the start of us.', footnote: 'A quiet beginning. A story I still hold close.', photoDataUrl: image('memory1_page1.png'), photoCaption: 'The first page of us.' },
      { id: 'p2', heading: 'The First Conversation', momentLabel: 'Page 2 · Firebird', body: 'The Firebird project gave me a reason to text you. We started with app updates and gaming, then our conversations became something I looked forward to.', footnote: 'One text became many.', photoDataUrl: image('memory1_page2.png'), photoCaption: 'A message, and then another.' },
      { id: 'p3', heading: 'Getting Closer', momentLabel: 'Page 3 · The little conversations', body: 'You helped me with studies, became part of our conversations, and stayed up listening when I needed someone. Somewhere along the way, you became familiar.', footnote: 'You became someone I could turn to.', photoDataUrl: image('memory1_page3.png'), photoCaption: 'Somewhere along the way, you felt familiar.' },
      { id: 'p4', heading: 'The Little Things', momentLabel: 'Page 4 · ISKCON', body: 'I still remember ISKCON, you arriving early the next day, and quietly placing my heels in front of me when they hurt. You made me feel cared for.', footnote: 'The little things stayed with me.', photoDataUrl: image('memory1_page4.png'), photoCaption: 'The little things stayed with me.' },
      { id: 'p5', heading: 'When You Became Special', momentLabel: 'Page 5 · Somewhere between us', body: 'I began missing you, noticing when you were not around, and looking forward to every little conversation. You had become more special than I expected.', footnote: 'My heart knew before I said it.', photoDataUrl: image('memory1_page5.png'), photoCaption: 'You became special without asking to.' },
      { id: 'p6', heading: 'If I Could Relive It', momentLabel: 'Page 6 · Looking back', body: 'I would tell that girl in Lab 7A to notice the quiet boy beside Swayam. But maybe it had to unfold exactly this way. I am grateful it began.', footnote: 'That is how we began. ❤️', photoDataUrl: image('memory1_page6.png'), photoCaption: 'The beginning will always be ours.' },
    ],
  },
  chapter2: {
    intro: 'Ten little stars. Ten favourite moments. Tap one to visit it again.',
    stars: [
      { id: 'm1', index: 1, label: '13 JUN', title: 'The Pani Puri Date', whenLabel: '13 June 2025', note: 'Our first date, our first photo, pani puri, your long trip from Wada, our first hug and that hand you held so tightly.', x: 13, y: 62, size: 'lg', tint: '#f3e5ff', photoDataUrl: image('memory2_pic01.png'), photoCaption: 'All that way from Wada, just for pani puri and me. 🥹' },
      { id: 'm2', index: 2, label: '14 JUL', title: 'Three Kisses Later', whenLabel: '14 July 2025 · Lower Parel', note: 'Lower Parel, spilled Coke, one unforgettable hug and three kisses. Somehow, everything went wrong except us.', x: 24, y: 41, size: 'md', tint: '#c9baff', photoDataUrl: image('memory2_pic02.png'), photoCaption: 'Everything went wrong. Except us.' },
      { id: 'm3', index: 3, label: '23 SEP', title: 'Red, Just Like Love', whenLabel: '23 September 2025 · Navratri', note: 'You wore red for me; we missed the perfect photo spot and ended up at Nerul station. The pictures still became special.', x: 36, y: 55, size: 'lg', tint: '#ffd8ef', photoDataUrl: image('memory2_pic03.png'), photoCaption: 'We forgot the perfect place, but never the perfect moment.' },
      { id: 'm4', index: 4, label: '24 SEP', title: 'My Favourite Blue', whenLabel: '24 September 2025', note: 'My favourite picture and video. Just us talking, teasing, and all those little moments I still replay.', x: 47, y: 33, size: 'md', tint: '#dfe9ff', photoDataUrl: image('memory2_pic04.png'), photoCaption: 'My favourite picture. My favourite person. My favourite little moments.' },
      { id: 'm5', index: 5, label: '29 SEP', title: 'E204, Last Bench', whenLabel: '29 September 2025', note: 'Peacock green, E204 and the last bench. We tried acting cool, but our smiles gave us away.', x: 58, y: 51, size: 'lg', tint: '#e5d4ff', photoDataUrl: image('memory2_pic05.png'), photoCaption: 'We tried giving attitude. Our smiles betrayed us.' },
      { id: 'm6', index: 6, label: '15 OCT', title: 'The Day I Proposed', whenLabel: '15 October 2025', note: 'The last letter, M207, my proposal, our kiss, and a day I will always remember.', x: 69, y: 31, size: 'md', tint: '#ffcce8', photoDataUrl: image('memory2_pic06.png'), photoCaption: 'I had so much to say. But that day, my heart said it all.' },
      { id: 'm7', index: 7, label: '10 FEB', title: 'The Day We Finally Made It', whenLabel: '10 February 2026 · Sanjay Gandhi National Park', note: 'We finally made it to the park, saw the animals, and made another memory. And yes: “Goregaon train goes Wadala.”', x: 80, y: 49, size: 'md', tint: '#cde6ff', photoDataUrl: image('memory2_pic07.png'), photoCaption: 'We had postponed the plan, but we had not forgotten the feeling.' },
      { id: 'm8', index: 8, label: '25 FEB', title: 'My Gentleman', whenLabel: '25 February 2026 · The day after my birthday', note: 'You picked me up, dropped me home, and made an ordinary day feel calm, sweet and special.', x: 78, y: 33, size: 'md', tint: '#f6ecff', photoDataUrl: image('memory2_pic08.png'), photoCaption: 'You made an ordinary day feel like everything I ever wanted.' },
      { id: 'm9', index: 9, label: '08 APR', title: 'White Formals & Little Secrets', whenLabel: '8 April 2026', note: 'Matching white formals, CCD, one picture and a little secret that stays ours.', x: 86, y: 57, size: 'lg', tint: '#ffdcf2', photoDataUrl: image('memory2_pic10.png'), photoCaption: 'Matching without planning. Being us without trying.' },
      { id: 'm10', index: 10, label: '17 APR', title: "Babies' Day Out", whenLabel: '17 April 2026', note: 'A day outdoors, twinning, laughing and finding my favourite place right beside you.', x: 92, y: 34, size: 'lg', tint: '#e8f3ff', photoDataUrl: image('memory2_pic09.png'), photoCaption: 'A whole day outside, and somehow my favourite place was still beside you.' },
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
    leadLine: 'If you could see yourself through my eyes, you would understand.',
    paragraphs: [
      'I admire the way you carry yourself — your manners, your quiet patience, your kindness, and the way you take responsibility for the things that matter to you. You have a way of being steady without needing to make a show of it, and I notice that.',
      'I love how curious you are, how you keep learning, and how seriously you take the things you want to achieve. When you get focused on something, there is a determination in you that I genuinely admire. I hope you never underestimate how capable you are or stop believing in what you can become.',
      'And then there is the you I notice in all the little moments: your smile, your eyes, your voice, your expressions, and even the way you say “Aree” and “Aree bhaiii”. I love your playful, childish side just as much as the thoughtful, composed side. You never have to be serious or have everything figured out around me.',
      'I admire the way you care, too — in the small, quiet things you do without expecting praise. The way you make sure I am okay, look out for me in a crowd, listen to my suggestions, and remember little details has stayed with me. Even placing my heels in front of me when they were hurting is something I still remember. Those gestures say so much about the person you are.',
      'Most of all, I admire that you are your own person: thoughtful, ambitious, caring, sometimes silly, sometimes quiet, and always still growing. I do not admire you because you are perfect. I admire you because of all the little things that make you you, and I hope you get to see some of yourself the way I do.',
    ],
    closing: 'There is so much about you to admire — not just what you do, but the person you are, in all the little ways that make you you.',
    photoDataUrl: image('memory4_pic1.png'),
    photoCaption: 'The person I could look at under every sky.',
  },
  chapter5: {
    intro: 'An eclipse does not erase the light. It gives us a moment to look honestly at the shadows, and then let the light return.',
    phases: [
      {
        id: 'e1',
        phaseName: 'Part 1 · My Mistake',
        heading: 'I Know Where I Went Wrong',
        body: 'Sometimes I reacted from the middle of my feelings instead of pausing to understand yours. I wanted things to be okay immediately, and I did not always make enough room for the way you process things. I let misunderstandings grow, assumed instead of asking, and sometimes made a difficult moment heavier with my words. I can see that now. Your need for space was not the same as not caring, and my need for reassurance did not mean I had to rush you. I should have met you with more patience.',
        lightLevel: 0.35,
      },
      {
        id: 'e2',
        phaseName: 'Part 2 · I’m Sorry',
        heading: 'I’m Truly Sorry',
        body: 'I am sorry for the times I hurt you, for the harsh words, and for making you feel unheard when I should have tried harder to understand. You deserved gentleness, honesty, and the chance to explain your side without feeling pushed. I am not saying this to erase what happened or to ask you to forget it. I just want you to know that I recognise my part in it. I want my actions to show the change — listening properly, giving you breathing room, speaking more carefully, and making it easier for us to talk instead of turning every misunderstanding into another hurt.',
        lightLevel: 1,
      },
    ],
  },
  chapter6: {
    intro: 'Ten shooting stars. Ten promises I want to keep through actions, not just beautiful words.',
    promises: [
      { id: 'pr1', label: '01 · Listen', title: "I'll Listen", body: 'I promise to listen to understand, not just to answer. I will let you finish, make space for your feelings, and try to understand what you are really saying before I react.', x: 18, y: 34, photoDataUrl: image('memory6_pic01.png'), photoCaption: 'I want to keep learning how to love you better.' },
      { id: 'pr2', label: '02 · Communicate', title: "I'll Communicate", body: 'I will tell you honestly when something is wrong. I will not hide behind “kuch nahi hua” when I am hurt. I will choose honest conversations and softer words, even when they are difficult.', x: 38, y: 52, photoDataUrl: image('memory6_pic02.png'), photoCaption: 'I want us to keep reaching for each other, and talking things through.' },
      { id: 'pr3', label: '03 · Understand', title: "I'll Understand", body: 'I will try to see things from your side instead of assuming the worst. I will ask, listen, and give your feelings the same importance I want you to give mine.', x: 61, y: 31, photoDataUrl: image('memory6_pic03.png'), photoCaption: 'Your side matters to me, too.' },
      { id: 'pr4', label: '04 · Be Patient', title: "I'll Be Patient", body: 'I will give conversations time, respect your pace, and remember that not every difficult moment needs an immediate answer. I will be patient with you and with myself.', x: 80, y: 49, photoDataUrl: image('memory6_pic04.png'), photoCaption: 'I will give us the time and gentleness we both deserve.' },
      { id: 'pr5', label: '05 · Love', title: "I'll Make You Feel Loved", body: 'I will make sure you feel loved, valued, appreciated, and seen. I will notice the little things, make time for you, celebrate you, and never let gratitude stay unspoken.', x: 15, y: 68, photoDataUrl: image('memory6_pic05.png'), photoCaption: 'The smallest acts of care can make me feel so loved.' },
      { id: 'pr6', label: '06 · Support', title: "I'll Support Your Dreams", body: 'I will stand beside your ambitions, celebrate your achievements, and remind you how capable you are. I want to be someone who adds encouragement and peace to your life.', x: 35, y: 23, photoDataUrl: image('memory6_pic06.png'), photoCaption: 'I will always be proud of you.' },
      { id: 'pr7', label: '07 · Choose Us', title: "I'll Choose Understanding Over Arguments", body: 'I will not let temporary disagreements become bigger than the care we have for each other. I will choose understanding over winning an argument, and kindness over pride.', x: 55, y: 67, photoDataUrl: image('memory6_pic07.png'), photoCaption: 'Even in the middle of everything, I want us to hold on to each other gently.' },
      { id: 'pr8', label: '08 · Memories', title: "I'll Keep Making Memories", body: 'I want more ordinary days, little adventures, spontaneous plans, silly pictures, long walks, and memories that become our favourite stories.', x: 74, y: 27, photoDataUrl: image('memory6_pic08.png'), photoCaption: 'More little moments, more cups, and more memories that are ours.' },
      { id: 'pr9', label: '09 · Grow', title: "I'll Grow", body: 'I will keep learning about myself, take responsibility for my actions, and work on the things that need to change. I want us both to have room to grow as individuals and together.', x: 88, y: 67, photoDataUrl: image('memory6_pic09.png'), photoCaption: 'I want to keep growing into someone who loves you with more care.' },
      { id: 'pr10', label: '10 · Admire', title: "I'll Never Stop Admiring You", body: 'I will never stop being proud of you, noticing the little things, cheering for you, and reminding you how much I admire the person you are.', x: 50, y: 44, photoDataUrl: image('memory6_pic10.png'), photoCaption: 'There will always be a thousand little things I admire.' },
    ],
  },
  chapter7: {
    envelopeSeal: '✦',
    greeting: 'To Kaiuuuu, as 2027 begins,',
    paragraphs: [
      'As 2026 comes to an end, I keep thinking about how many little moments this year held. Some made me laugh, some taught me things, and some became memories I know I will look back on with a smile.',
      'Thank you for the kindness, the laughter, the conversations, the little adventures and the moments that made this year feel special. I am grateful for the good memories, and I will always wish good things for you.',
      'I hope 2027 brings you peace of mind, good health, exciting opportunities, success in everything you work towards, and plenty of reasons to smile. I hope you get to experience new places, achieve the things you have been quietly working for, and feel proud of how far you have come.',
      'There is no big ask hidden in these words. I simply wanted to end the year by wishing you well, and to leave you with a few memories worth keeping.',
    ],
    closingLine: 'Thank you for being a part of some of my favourite moments of 2026. Happy New Year. May 2027 be a beautiful year for you. ♡',
    question: 'Here’s to a kinder, brighter 2027 ✨',
    reassurance: 'Wishing you a year filled with peace, laughter, good people, new experiences and everything your heart has been working towards.',
    selectedResponse: null,
    personalReply: '',
    photoGallery: [
      { src: image('memory7_pic1.png'), caption: 'A few moments I will remember.' },
      { src: image('memory7_pic2.png'), caption: 'The little things made the year.' },
      { src: image('memory7_pic3.png'), caption: 'Some memories deserve to stay.' },
      { src: image('memory7_pic4.png'), caption: 'Wishing you more reasons to smile.' },
    ],
  },
};

export const FINAL_RESPONSE_OPTIONS = [
  { id: 'talk' as const, label: "I'd like to explore that possibility.", gentleReply: 'Thank you for being open to a conversation. We can take things at whatever pace feels right.' },
  { id: 'time' as const, label: 'I need time to think.', gentleReply: 'That is completely okay. Take all the space and stillness you need.' },
  { id: 'slowly' as const, label: 'I would like to take things slowly.', gentleReply: 'One quiet step at a time is more than enough.' },
];
