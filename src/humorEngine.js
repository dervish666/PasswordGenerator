import { pickRandom } from './crypto';
import { averageOdds, joinOdds, wordOdds } from './lengthOdds';

// Each word belongs to one category only. jokeBits relies on that: a word in two
// categories could give the same joke two routes and make it easier to guess.
export const categories = {
  adjectives_grand: [
    'absolute', 'almighty', 'ancient', 'angelic', 'audacious', 'brilliant',
    'celestial', 'colossal', 'cosmic', 'dazzling', 'dignified', 'epic',
    'esteemed', 'eternal', 'exalted', 'exquisite', 'exuberant', 'fabled',
    'fabulous', 'fearless', 'ferocious', 'galactic', 'gallant', 'glorious',
    'glowing', 'grandiose', 'heroic', 'immortal', 'imperial', 'imposing',
    'infinite', 'intrepid', 'invincible', 'lavish', 'legendary', 'luminous',
    'majestic', 'marvelous', 'mighty', 'monstrous', 'mythical', 'noble',
    'opulent', 'paramount', 'primal', 'princely', 'profound', 'radiant',
    'regal', 'resolute', 'revered', 'royal', 'sacred', 'splendid', 'stately',
    'steadfast', 'stellar', 'sublime', 'supreme', 'titanic', 'towering',
    'triumphant', 'ultimate', 'undaunted', 'universal', 'unrivaled',
    'valiant', 'venerable', 'vigorous', 'virtuous', 'vivacious',
  ],

  adjectives_silly: [
    'absurd', 'askew', 'awkward', 'babbling', 'baffling', 'befuddled',
    'bewildered', 'bloated', 'bogus', 'bonkers', 'bouncy', 'bubbly',
    'bumbling', 'cheeky', 'chubby', 'clumsy', 'clunky', 'comfy', 'corny',
    'crabby', 'cranky', 'crumbly', 'crusty', 'cuddly', 'daft', 'dainty',
    'dastardly', 'dingy', 'ditzy', 'dizzy', 'dodgy', 'dopey', 'dozy',
    'drippy', 'finicky', 'flaky', 'floppy', 'flustered', 'frantic', 'frumpy',
    'fuzzy', 'gangly', 'giddy', 'giggly', 'gloomy', 'gloopy', 'gooey',
    'goofy', 'gormless', 'grouchy', 'grubby', 'grumpy', 'gummy', 'hefty',
    'icky', 'jittery', 'jolly', 'jumbo', 'knobbly', 'kooky', 'lanky', 'loopy',
    'lopsided', 'lumpy', 'mangy', 'mushy', 'musty', 'naff', 'nifty', 'nosy',
    'nutty', 'obnoxious', 'peckish', 'perky', 'pesky', 'pointy', 'pongy',
    'portly', 'prissy', 'puny', 'quirky', 'rickety', 'rotund', 'runny',
    'saggy', 'sappy', 'scatty', 'scrawny', 'scruffy', 'shabby', 'shaky',
    'sheepish', 'shifty', 'skittish', 'slimy', 'slinky', 'sloppy', 'sluggish',
    'smelly', 'snooty', 'soggy', 'spooky', 'squeaky', 'squishy', 'stinky',
    'stroppy', 'stuffy', 'sulky', 'tacky', 'tatty', 'ticklish', 'tipsy',
    'tubby', 'unkempt', 'unruly', 'wacky', 'whiffy', 'whimsical', 'wiggly',
    'wobbly', 'wonky', 'woozy', 'wrinkly', 'zany',
  ],

  animals: [
    'aardvark', 'albatross', 'alpaca', 'anaconda', 'anteater', 'antelope',
    'armadillo', 'baboon', 'badger', 'barracuda', 'bison', 'bobcat', 'budgie',
    'buffalo', 'bullfrog', 'bunny', 'camel', 'canary', 'capybara', 'catfish',
    'chicken', 'chihuahua', 'chimp', 'chipmunk', 'cockatoo', 'colt', 'crab',
    'crawfish', 'critter', 'dingo', 'dolphin', 'donkey', 'dragonfly', 'duck',
    'duckling', 'eagle', 'earthworm', 'eel', 'elephant', 'elk', 'emu',
    'falcon', 'ferret', 'finch', 'flamingo', 'flounder', 'fox', 'frog',
    'gander', 'gecko', 'gerbil', 'gibbon', 'giraffe', 'gnat', 'gnu', 'goat',
    'goldfish', 'goose', 'gopher', 'greyhound', 'haddock', 'halibut',
    'hamster', 'hedgehog', 'herring', 'hippo', 'hyena', 'iguana', 'jackal',
    'jellyfish', 'kangaroo', 'kitten', 'koala', 'ladybug', 'lemming', 'lemur',
    'limpet', 'lion', 'lizard', 'llama', 'lobster', 'macaw', 'mackerel',
    'magpie', 'manatee', 'mantis', 'marlin', 'meerkat', 'mole', 'mollusk',
    'mongoose', 'moose', 'mule', 'mutt', 'narwhal', 'newt', 'ocelot',
    'octopus', 'opossum', 'ostrich', 'otter', 'owl', 'oyster', 'panda',
    'panther', 'parakeet', 'parrot', 'partridge', 'peacock', 'pelican',
    'penguin', 'pheasant', 'pigeon', 'piglet', 'platypus', 'pony', 'poodle',
    'porcupine', 'possum', 'pufferfish', 'puffin', 'pug', 'puma', 'python',
    'quail', 'raven', 'rooster', 'scorpion', 'seagull', 'shrimp', 'sloth',
    'slug', 'snail', 'squid', 'stallion', 'starfish', 'stingray', 'stoat',
    'swan', 'tadpole', 'tarantula', 'tiger', 'toad', 'tortoise', 'toucan',
    'trout', 'turkey', 'turtle', 'vole', 'vulture', 'walrus', 'warthog',
    'wasp', 'weasel', 'wolf', 'wolverine', 'wombat', 'woodlouse', 'yak',
    'yeti', 'zebra',
  ],

  foods: [
    'anchovy', 'apple', 'apricot', 'artichoke', 'asparagus', 'bacon', 'bagel',
    'baguette', 'banana', 'beetroot', 'biscuit', 'bratwurst', 'brisket',
    'broccoli', 'brownie', 'burger', 'burrito', 'butter', 'cabbage', 'cake',
    'calamari', 'calzone', 'caramel', 'carrot', 'casserole', 'caviar',
    'celery', 'cheddar', 'cheese', 'chili', 'chutney', 'cobbler', 'coconut',
    'coleslaw', 'cornbread', 'croissant', 'crouton', 'crumble', 'crumpet',
    'cucumber', 'cupcake', 'curry', 'custard', 'donut', 'dumpling', 'eggnog',
    'eggplant', 'enchilada', 'escargot', 'espresso', 'falafel', 'flapjack',
    'fondue', 'fritter', 'fudge', 'gammon', 'garlic', 'gherkin', 'granola',
    'grape', 'gravy', 'guacamole', 'haggis', 'hazelnut', 'hummus', 'jalapeno',
    'jelly', 'kebab', 'ketchup', 'kipper', 'kiwi', 'leek', 'lemon', 'lentil',
    'lettuce', 'licorice', 'linguini', 'lollipop', 'macaroni', 'mango',
    'marmalade', 'marzipan', 'meatball', 'muffin', 'mushroom', 'mustard',
    'nacho', 'noodle', 'nugget', 'nutmeg', 'oatmeal', 'olive', 'onion',
    'pancake', 'papaya', 'parsley', 'parsnip', 'pasta', 'pastrami', 'pasty',
    'peanut', 'pecan', 'pepperoni', 'pickle', 'pizza', 'popcorn', 'porridge',
    'potato', 'pretzel', 'prune', 'pudding', 'quiche', 'radish', 'raisin',
    'ravioli', 'rhubarb', 'risotto', 'salami', 'salsa', 'sandwich', 'sardine',
    'sausage', 'scampi', 'schnitzel', 'scone', 'sherbet', 'spaghetti',
    'sprout', 'stew', 'strudel', 'sushi', 'syrup', 'taco', 'tamale',
    'tapioca', 'toffee', 'tofu', 'tomato', 'treacle', 'trifle', 'truffle',
    'turnip', 'vanilla', 'vinegar', 'waffle', 'walnut', 'wasabi', 'yogurt',
  ],

  body_parts: [
    'abdomen', 'ankle', 'appendix', 'armpit', 'backside', 'belly', 'bicep',
    'bottom', 'cheekbone', 'chin', 'clavicle', 'collarbone', 'cranium',
    'diaphragm', 'dimple', 'eardrum', 'earlobe', 'elbow', 'esophagus',
    'eyeball', 'eyebrow', 'eyelash', 'eyelid', 'femur', 'follicle',
    'forehead', 'freckle', 'gizzard', 'groin', 'hamstring', 'hangnail',
    'heel', 'hip', 'jawline', 'kneecap', 'knuckle', 'ligament', 'liver',
    'lung', 'marrow', 'molar', 'mullet', 'nose', 'nostril', 'pancreas',
    'pelvis', 'pinky', 'ponytail', 'ribcage', 'shin', 'sideburn', 'sinus',
    'skeleton', 'spleen', 'sternum', 'thigh', 'thumb', 'tibia', 'toe',
    'toenail', 'tonsil', 'tummy', 'udder', 'vertebrae', 'whisker', 'windpipe',
    'wishbone', 'wrist',
  ],

  actions_dramatic: [
    'ambush', 'annex', 'annihilate', 'astonish', 'astound', 'avenge',
    'bamboozle', 'banish', 'bash', 'battle', 'besiege', 'bewitch', 'blast',
    'blitz', 'bombard', 'breach', 'captivate', 'catapult', 'clobber',
    'collapse', 'confront', 'conquer', 'decree', 'defy', 'demolish',
    'detonate', 'dismantle', 'eliminate', 'empower', 'engulf', 'enrage',
    'ensnare', 'erupt', 'escalate', 'evade', 'exile', 'explode', 'exploit',
    'hijack', 'hurl', 'implode', 'infiltrate', 'invade', 'jettison', 'launch',
    'mobilize', 'obliterate', 'outwit', 'overcome', 'overthrow', 'plunder',
    'pounce', 'prevail', 'provoke', 'pulverize', 'pummel', 'purge', 'ransack',
    'ravage', 'rescue', 'revolt', 'rupture', 'sabotage', 'seize', 'shatter',
    'smite', 'smuggle', 'stomp', 'strike', 'summon', 'swindle', 'tackle',
    'thrash', 'topple', 'torpedo', 'triumph', 'unleash', 'vanquish', 'wallop',
    'whack', 'wrestle', 'yeet', 'zap',
  ],

  actions_mundane: [
    'annotate', 'approve', 'borrow', 'budget', 'catalog', 'clip', 'collate',
    'commute', 'compile', 'copy', 'dawdle', 'declutter', 'defrost', 'delete',
    'document', 'dust', 'file', 'filing', 'fold', 'hoover', 'inspect',
    'invoice', 'iron', 'knit', 'laminate', 'lather', 'launder', 'loiter',
    'measure', 'misplace', 'monitor', 'photocopy', 'plod', 'polish', 'ponder',
    'postpone', 'process', 'proofread', 'pruning', 'queue', 'rearrange',
    'recycle', 'refill', 'reheat', 'renew', 'reply', 'reschedule', 'rinse',
    'scanning', 'schedule', 'scrub', 'shelving', 'snipping', 'sort', 'stack',
    'sweep', 'tax', 'tidy', 'trimming', 'unclog', 'unpack', 'untangle',
    'update', 'upload', 'vacuum', 'washing', 'weigh', 'whittle', 'wipe',
    'wrap',
  ],

  objects_mundane: [
    'ashtray', 'bathtub', 'biro', 'broom', 'broomstick', 'bucket', 'bungee',
    'bunting', 'button', 'cardigan', 'clipboard', 'clothespin', 'coaster',
    'colander', 'commode', 'corkscrew', 'cupboard', 'curtain', 'detergent',
    'doorbell', 'doorknob', 'doormat', 'doorstep', 'doorstop', 'dumpster',
    'dustpan', 'earmuffs', 'faucet', 'footstool', 'funnel', 'galoshes',
    'hairnet', 'hammock', 'hamper', 'handrail', 'hosepipe', 'hubcap',
    'kettle', 'kneepad', 'ladle', 'lampshade', 'lanyard', 'latch', 'lunchbox',
    'mattress', 'mop', 'mousetrap', 'mug', 'napkin', 'oven', 'padlock',
    'paperclip', 'pencil', 'pillow', 'plunger', 'plywood', 'potholder',
    'recliner', 'rug', 'sandal', 'saucepan', 'shoehorn', 'shoelace',
    'slipper', 'sock', 'spanner', 'spatula', 'sponge', 'spool', 'squeegee',
    'staple', 'stapler', 'stepladder', 'suitcase', 'teapot', 'teaspoon',
    'thimble', 'thread', 'toaster', 'toilet', 'tongs', 'toothpick', 'tray',
    'trousers', 'trowel', 'umbrella', 'washcloth', 'wellies', 'whisk',
    'wrench', 'yarn',
  ],

  objects_fancy: [
    'alabaster', 'amulet', 'archduke', 'baron', 'baroness', 'baronet',
    'butler', 'candelabra', 'canopy', 'castle', 'cathedral', 'cello',
    'chalice', 'champagne', 'chandelier', 'chariot', 'citadel', 'corsage',
    'countess', 'cravat', 'crown', 'crystal', 'cufflink', 'diadem', 'diamond',
    'duchess', 'duke', 'dynasty', 'emblem', 'emerald', 'emperor', 'empress',
    'estate', 'fanfare', 'fedora', 'figurine', 'galleria', 'garnet',
    'gladiator', 'goblet', 'gown', 'heirloom', 'ivory', 'jewel', 'kimono',
    'knight', 'limousine', 'mahogany', 'manor', 'marquee', 'monarch',
    'monocle', 'mosaic', 'necklace', 'obelisk', 'opal', 'opera', 'orchestra',
    'palace', 'parchment', 'pavilion', 'pendant', 'platinum', 'princess',
    'promenade', 'regalia', 'relic', 'robe', 'ruby', 'sapphire', 'satin',
    'sculpture', 'silk', 'sonnet', 'symphony', 'tapestry', 'throne', 'tiara',
    'tuxedo', 'tycoon', 'velvet', 'viceroy', 'violin', 'viscount', 'waltz',
    'wizard', 'yacht',
  ],

  nature: [
    'asteroid', 'aurora', 'avalanche', 'bayou', 'blizzard', 'bog', 'boulder',
    'canyon', 'cascade', 'comet', 'crevice', 'cyclone', 'delta', 'deluge',
    'earthquake', 'eclipse', 'equinox', 'estuary', 'fjord', 'fossil',
    'geyser', 'glacier', 'glade', 'granite', 'grove', 'hailstorm',
    'hurricane', 'iceberg', 'icicle', 'inferno', 'jungle', 'lagoon',
    'landslide', 'magma', 'marsh', 'meadow', 'meteor', 'monsoon', 'moonbeam',
    'mountain', 'oasis', 'ocean', 'peninsula', 'pothole', 'puddle',
    'quicksand', 'rainbow', 'ravine', 'riptide', 'rockslide', 'sandstorm',
    'savanna', 'sinkhole', 'snowdrift', 'stalactite', 'swamp', 'thicket',
    'thunder', 'tidal', 'tornado', 'tremor', 'tropics', 'tundra', 'twilight',
    'undertow', 'valley', 'volcano', 'waterfall', 'whirlpool', 'whirlwind',
    'wildfire',
  ],

  sounds: [
    'babble', 'bagpipe', 'banjo', 'bassoon', 'belch', 'bellow', 'blurt',
    'boing', 'bongo', 'bubble', 'burble', 'burp', 'buzz', 'cackle', 'chortle',
    'clang', 'clank', 'clatter', 'crinkle', 'croak', 'crunch', 'doodle',
    'drizzle', 'fiddle', 'fizz', 'flop', 'gargle', 'giggle', 'growl', 'grunt',
    'guffaw', 'gulp', 'gurgle', 'hiccup', 'honk', 'hoot', 'howl', 'hum',
    'jingle', 'jumble', 'kaboom', 'kazoo', 'moo', 'mumble', 'neigh', 'nibble',
    'oink', 'parp', 'ping', 'plonk', 'plop', 'pop', 'quack', 'rattle',
    'rumble', 'screech', 'scribble', 'shimmy', 'shriek', 'sizzle', 'slam',
    'slosh', 'slurp', 'snap', 'sneeze', 'snicker', 'sniffle', 'snore',
    'snort', 'splash', 'splat', 'splatter', 'squawk', 'squeak', 'squelch',
    'squirt', 'squish', 'stumble', 'swish', 'swoosh', 'thud', 'thump',
    'thwack', 'toot', 'trickle', 'trombone', 'tuba', 'tumble', 'twang',
    'ukulele', 'waggle', 'warble', 'wheeze', 'whimper', 'whoopee', 'whoosh',
    'wobble', 'woof', 'wriggle', 'yawn', 'yelp', 'yodel', 'zing',
  ],
};

export const templates = [
  // 2-word: grand meets lowly
  ['adjectives_grand', 'animals'],
  ['adjectives_grand', 'objects_mundane'],
  ['adjectives_grand', 'foods'],
  ['adjectives_grand', 'body_parts'],
  ['adjectives_grand', 'sounds'],
  // 2-word: silly meets fancy
  ['adjectives_silly', 'objects_fancy'],
  ['adjectives_silly', 'animals'],
  ['adjectives_silly', 'nature'],
  // 2-word: dramatic meets trivial
  ['actions_dramatic', 'foods'],
  ['actions_dramatic', 'objects_mundane'],
  ['actions_dramatic', 'animals'],
  // 2-word: mundane meets fancy
  ['actions_mundane', 'objects_fancy'],
  ['actions_mundane', 'animals'],
  // 3-word combos
  ['adjectives_grand', 'adjectives_silly', 'animals'],
  ['adjectives_grand', 'animals', 'actions_mundane'],
  ['adjectives_silly', 'objects_fancy', 'sounds'],
  ['adjectives_grand', 'foods', 'actions_dramatic'],
  ['adjectives_silly', 'animals', 'actions_dramatic'],
  ['actions_dramatic', 'adjectives_grand', 'objects_mundane'],
  ['adjectives_grand', 'nature', 'sounds'],
  ['adjectives_silly', 'body_parts', 'sounds'],
  ['actions_mundane', 'adjectives_grand', 'animals'],
  ['animals', 'actions_dramatic', 'foods'],
  ['foods', 'actions_dramatic', 'objects_fancy'],
  // 4-word combos
  ['adjectives_grand', 'adjectives_silly', 'animals', 'actions_mundane'],
  ['adjectives_silly', 'animals', 'actions_dramatic', 'foods'],
  ['actions_mundane', 'adjectives_grand', 'objects_fancy', 'sounds'],
  ['adjectives_grand', 'nature', 'adjectives_silly', 'animals'],
];

const templatesOf = (wordCount) => templates.filter((t) => t.length === wordCount);

export const jokeSizes = [...new Set(templates.map((t) => t.length))];

export const drawJoke = (wordCount) =>
  pickRandom(templatesOf(wordCount)).map((cat) => pickRandom(categories[cat]));

export const jokeOdds = (wordCount) =>
  averageOdds(templatesOf(wordCount).map((t) => t.map((cat) => wordOdds(categories[cat])).reduce(joinOdds)));

/**
 * Bits of entropy in the most guessable joke of this size. Jokes from small
 * categories come up more often, so the average would flatter them.
 */
export const jokeBits = (wordCount) => {
  const group = templatesOf(wordCount);
  const jokesPerTemplate = group.map((t) => t.reduce((n, cat) => n * categories[cat].length, 1));
  return Math.log2(group.length) + Math.log2(Math.min(...jokesPerTemplate));
};
