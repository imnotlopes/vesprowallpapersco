// Texto próprio de cada página de tema (/wallpapers/<tema>): duas seções curtas com subtítulo.
// Antes as páginas de tema tinham só uma frase de introdução (a auditoria de SEO apontou como conteúdo raso).
// Regras: sem travessões, marca VESPRO™, só obras que aparecem no site, sem prometer formato que não existe
// (a maioria das obras é só desktop, 3840 × 2160).
import type { ThemeKey } from './wallpapers';

export interface CopyBlock { h: string; p: string[]; }

const FILES = 'Every file is 3840 × 2160 (16:9), sharp on 4K monitors, MacBook Retina displays and 1440p or 1080p screens, which scale it down cleanly.';
const IN_COLLECTION = (name: string) => `The paintings at the top of this page make up ${name}, Edition 01, sold as one collection. The ones further down come from our other collections and are also included in VESPRO™ Editions.`;

export const THEME_COPY: Record<ThemeKey, CopyBlock[]> = {
  ocean: [
    { h: 'Ocean paintings with real movement', p: [
      'Water is the hardest thing to paint flat, and the easiest to get wrong on a screen. In these ocean wallpapers every wave crest is a ridge of thick impasto, so the sea keeps its weight and direction even at 4K. There is a tall ship pushing through open water, a shark gliding through a school of fish, surfers carving walls of blue and a red seaplane flying low over the waves.',
      IN_COLLECTION('Tides & Tempests'),
    ] },
    { h: 'Choosing an ocean wallpaper for your desktop', p: [
      'Deep blue paintings sit well behind dark mode and keep white icons easy to read. If you keep a busy desktop, pick a scene with open water or sky in the upper half, like Tall Ship on the Open Sea, so your icons land on calm areas instead of the subject. Brighter scenes such as Shaka Sign Under a Rainbow suit a light setup and a sunny desk.',
      FILES,
    ] },
  ],
  cities: [
    { h: 'Streets and skylines in oil paint', p: [
      'These city wallpapers trade sharp photography for atmosphere: wet boulevards reflecting street lamps, a couple walking in the rain, a baroque church on a European street and a toast high above the New York skyline. The brushwork keeps the light soft and warm, like an old canvas, so even the busiest street feels calm on your screen.',
      IN_COLLECTION('Metropolis'),
    ] },
    { h: 'Night scenes for dark mode', p: [
      'Several of the city paintings are evening and night scenes, like Couple Under a Street Lamp and Toast Above the New York Skyline, with dark tones across the frame. They are a natural match for dark mode, a dark menu bar and a desk lit by a single lamp. Prefer something brighter? Portofino Harbour and Havana Street Musicians bring daylight colour without losing the painted texture.',
      FILES,
    ] },
  ],
  winter: [
    { h: 'Snow, peaks and fresh powder', p: [
      'Winter is where impasto earns its place: thick white paint catches the light the way fresh snow does. These winter wallpapers follow skiers in mid-air, snowboarders in deep powder, climbers on alpine ridges and one figure making a snow angel. The palette stays mostly white and blue, with small bursts of colour from jackets and boards.',
      IN_COLLECTION('Alpine Hours'),
    ] },
    { h: 'Bright, quiet backgrounds for a clean desk', p: [
      'Pale snowfields and open skies leave plenty of room for icons and widgets, which makes winter paintings a favourite for tidy MacBook desktops and light mode. If your icons are dark, the large white areas keep them readable. For a moodier look, Snowboarder in Black and White and Climber on a Snowy Ridge bring more contrast.',
      FILES,
    ] },
  ],
  animals: [
    { h: 'Animals painted with texture you can almost feel', p: [
      'Fur, manes and muscle are where thick brushstrokes come alive. These animal wallpapers bring together tigers swimming in turquoise water, a panther by a fountain, horses at full gallop, Dobermans in front of a fire and one very relaxed dog floating in the clouds. Each painting is built so the animal reads clearly from across the room and still rewards a closer look.',
      IN_COLLECTION('Wild & Noble'),
    ] },
    { h: 'Big cats, horses and companions for every mood', p: [
      'Dark, dramatic scenes such as White Horse Rearing at Night and Dobermans Before the Fire suit dark mode and evening setups. Lighter paintings like Dog in the Clouds and White Tiger on a Green Hill keep a daytime desk feeling open. Most compositions place the animal to one side, leaving calmer space for your icons.',
      FILES,
    ] },
  ],
  cars: [
    { h: 'Sports cars and classics in thick paint', p: [
      'Paintwork, chrome and glass are made for impasto: every highlight is a raised stroke that catches the light. These car wallpapers range from classic cars on the streets of Havana to sports cars in Santorini, a white 911 in the fog and a few unlikely passengers, from a lion cub on a red bonnet to a leopard on a Porsche.',
      IN_COLLECTION('Grand Touring'),
    ] },
    { h: 'A car wallpaper that still looks like art', p: [
      'Car wallpapers often look like brochures. Painting them in oil keeps the drama and drops the gloss, so they sit just as well on a work laptop as on a gaming rig. Darker scenes like Black Horse, Black Ferrari suit dark mode and RGB lighting; brighter ones like Red Sports Car in Santorini suit a light desktop.',
      FILES,
    ] },
  ],
  'still-life': [
    { h: 'Quiet, moody still lifes', p: [
      'Not every wallpaper needs to shout. These still life paintings keep things low and calm: chess pieces reflected in water, a rustic kitchen at dusk, a single ace of spades, a late-night home office and a Renaissance fresco of philosophers in conversation. Deep shadows and warm highlights give them the feel of an old master hung in a dark room.',
      IN_COLLECTION('Still Hours'),
    ] },
    { h: 'Made for focus and dark mode', p: [
      'Because most of each frame is dark and uncluttered, still lifes are the easiest paintings to work in front of. Windows and icons stay readable, nothing pulls your eye away from the task, and the texture only shows when you look for it. They pair especially well with dark mode, a minimal dock and a desk lamp in the evening.',
      FILES,
    ] },
  ],
  sports: [
    { h: 'Sport with the slow luxury of an oil canvas', p: [
      'These sports wallpapers paint the moments around the game as much as the game itself: clay courts on a lake, a villa tennis court on the Riviera, golf swings over the sea and alpine lakes, polo players on deep blue, F1 cars in Monaco and boxers in the gym. Everything is rendered in thick impasto, so even a fast scene keeps the calm of a painting.',
      'They come from our Sporting and Signature collections, and all of them are included in VESPRO™ Editions.',
    ] },
    { h: 'Pick your sport, pick your mood', p: [
      'Tennis and golf scenes are bright and open, with lots of sky, sea or lawn for your icons, which suits a daytime desktop. Motorsport, boxing and aviation are darker and more dramatic, closer to a gaming or dark mode setup. If you want one painting for both, Golf by the Alpine Lake and Tennis Court and Yacht at Night are good middle ground.',
      FILES,
    ] },
  ],
  noir: [
    { h: 'Oil paintings in black, white and grey', p: [
      'Take colour away and the brushwork becomes the subject. These black and white wallpapers are noir versions of our favourite paintings, from supercars and big cats to tennis courts and surf, reworked in black, white and grey so the ridges of paint carry every shape. They make up the Shadows collection, and they are included in VESPRO™ Editions.',
    ] },
    { h: 'The most minimal wallpapers we make', p: [
      'Black and white keeps a desktop quiet. These paintings work with dark mode and light mode alike, never clash with app colours, and make icons easy to read. They suit minimal setups, monochrome desks and anyone who wants texture without colour. If you like a painting in colour, check whether its noir version is here: many paintings from the Signature collection have one.',
      FILES,
    ] },
  ],
  money: [
    { h: 'Money, painted in oil', p: [
      'Money wallpapers are usually stock photos of bills. These are paintings instead: a crumpled hundred-dollar bill in heavy impasto, stacks of cash on a table, a black cat guarding a pile of dollars and a black leopard resting on money. The texture turns a familiar subject into something closer to pop art.',
      'Some come from our Signature collection and the rest are exclusive to VESPRO™ Editions, which includes all of them.',
    ] },
    { h: 'A daily reminder on your screen', p: [
      'Many people keep a money wallpaper as a reminder of a goal. If that is you, pick one with a clear focal point, like Money Talks or the Crumpled Hundred-Dollar Bill, so it reads at a glance between windows. The darker, green and black paintings work well behind dark mode and keep white icons readable.',
      FILES,
    ] },
  ],
  countryside: [
    { h: 'Warm landscapes in evening light', p: [
      'These countryside wallpapers slow everything down: children playing ball in a village square, a lake house deck at golden hour, a family in a field at sunset, a modern house under a cypress and a desert oasis with arches. The light is warm and low, and the thick paint gives grass, water and stone a texture photos never have.',
      'Some come from our Signature collection and the rest are exclusive to VESPRO™ Editions, which includes all of them.',
    ] },
    { h: 'A calm view for long days', p: [
      'Golden skies and open fields leave plenty of space at the top of the frame, so icons and widgets sit on quiet areas instead of the scene. These paintings suit light mode and a warm desk setup, and they are easy to live with: the kind of view you can look at all day without getting tired of it.',
      FILES,
    ] },
  ],
  motivational: [
    { h: 'Quotes and reminders, painted thick', p: [
      'Motivational wallpapers do not have to be plain text on a gradient. Here the words are part of the painting: an airship over the city that says the world is yours, a stairway climbing into the sunset, and short lines like No Risk, No Story and Tutto Passa painted with the same heavy brushstrokes as the scenes around them.',
      'They come from our Signature collection, and all of them are included in VESPRO™ Editions.',
    ] },
    { h: 'Words worth reading every morning', p: [
      'A quote works best when you see it without trying. Keep your icons to one side so the words stay clear, or use one of these as a lock screen on your laptop. Choose the line that fits the season you are in, and change it when the goal changes.',
      FILES,
    ] },
  ],
  classic: [
    { h: 'Old-world drama in heavy strokes', p: [
      'These classic art wallpapers borrow from the old masters and from cinema: a jester in red by candlelight, a tango in the dark, a marble statue seen from behind, a Japanese castle under a full moon, a wanderer in the tea fields and a duel in an ice cave. Rich shadows and warm highlights give each scene the weight of a museum piece.',
      'They come from our Signature collection, and all of them are included in VESPRO™ Editions.',
    ] },
    { h: 'For a desktop with a story', p: [
      'Classic scenes are dark and theatrical, with most of the light on the subject, which suits dark mode and a focused evening setup. They are the paintings people ask about when they see your screen. If you want a calmer option, Wanderer in the Tea Fields is the brightest of the group.',
      FILES,
    ] },
  ],
  luxury: [
    { h: 'Quiet power, painted in oil', p: [
      'These luxury wallpapers play with status and a little irony: a gold cufflink in close-up, a silver supercar parked inside an office, a chimp in a suit at the head of the table, a monk pouring tea on a GT3 RS and a polo pony floating in the clouds. Painted in thick impasto, they read as art first and flex second.',
      'They come from our Signature collection, and all of them are included in VESPRO™ Editions.',
    ] },
    { h: 'Bold wallpapers for a sharp setup', p: [
      'Luxury scenes are rich in colour and contrast, so they suit a desk that is meant to be noticed. The darker paintings work well with dark mode and RGB lighting, while the pink and blue monogram scenes brighten a light setup. Keep your icons to one side to let the subject breathe.',
      FILES,
    ] },
  ],
};
