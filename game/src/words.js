// The forge's dictionary: plain English words, 3 to 7 letters, written by hand for
// this game. The rack is always dealt from a 7-letter word, so at least one word is
// forgeable from every rack; the autopilot and the validity check both read this list.

const WORD_TEXT = [
  'act age ago air all and ant ape apt arc arm art ash ask ate awe axe',
  'bad bag ban bar bat bay bed bee beg bet bid big bin bit bow box boy bud bug bun bus but buy',
  'cab can cap car cat cob cod cog cop cow coy cry cub cue cup cut',
  'dab dad dam day den dew did die dig dim dip doc dog dot dry dub due dug',
  'ear eat ebb eel egg ego elf elk elm end era eve eye',
  'fan far fat fee few fig fin fir fit fix flu fly fog for fox fry fun fur',
  'gag gap gas gel gem get gig gin god got gum gun gut guy gym',
  'ham has hat hay hen her hey hid him hip his hit hog hop hot how hub hue hug hum hut',
  'ice ill ink inn ion its',
  'jam jar jaw jet job joy jug jut',
  'keg ken key kid kin kit',
  'lab lad lag lam lap law lay leg let lid lie lip lit log lot low',
  'mad man map mat may men met mix mob mom mud mug',
  'nap net new nil nod nor not now nut',
  'oak oar oat odd off oil old one opt orb ore our out owl own',
  'pad pal pan par pat paw pay pea pen per pet pie pig pin pit ply pod pop pot pro pry pub pun pup put',
  'rag ram ran rap rat raw ray red rib rid rig rim rip rob rod rot row rub rug rum run rut',
  'sad sag sap sat saw say sea see set sew she shy sin sip sir sit six ski sky sly sob son sow spa spy sty sub sue sum sun',
  'tab tag tan tap tar tea ten the tie tin tip toe ton top tow toy try tub tug two',
  'use van vat vet via vow',
  'war was wax way web wed wet who why win wit wok won',
  'yak yam yap yaw yes yet you',
  'zip zoo',
  'able acid acre aged aide airy also alum area army aunt auto away axis',
  'baby back bake bald bale ball band bang bank bare bark barn base bash bath beam bean bear beat beef beer bell belt bend bent best beta bike bill bind bird bite blew blog blow blue blur boar boat body boil bold bolt bomb bond bone book boom boot bore born boss both bout bowl bulk bull bump burn bush busy butt buzz',
  'cage cake calf call calm came camp cane cape card care carp cart case cash cast cave cell cent chap char chat chef chew chin chip chop cite city clad clam clan clap claw clay clip club clue coal coat code coil coin cold cole colt comb come cone cook cool cope copy cord core cork corn cost cozy crab crew crib crop crow cube cure curl',
  'dame damp dare dark dart dash data date dawn daze dead deaf deal dear debt deck deed deem deep deer dell demo dent deny desk dial dice died diet dime dine ding dirt dish dive dock does dogs doll dome done door dose dove down drag draw drew drip drop drum dual duck dude duel duke dull dump dune dusk dust duty',
  'each earl earn earth east easy eats echo edge edit eggs else emit ends epic even ever evil exam',
  'face fact fade fail fair fake fall fame fare farm fast fate fawn fear feat feed feel feet fell felt fern file fill film find fine fire firm fish fist fizz flag flap flat flaw flea fled flee flex flew flip flow foam foil fold folk fond food fool foot ford fore fork form fort foul four fowl free frog from fuel full fund funk fury',
  'gain gala gale game gape gaps gard gasp gate gave gaze gear gems gene gent germ gift gild gill girl give glad glam glee glen glow glue goal goat goes gold golf gone gong good gore gown grab gram gray grid grim grin grip grit grow grub',
  'hail hair half hall halo halt hand hang hard harm harp hash hast hate haul have hawk haze head heal heap hear heat heel heir held hell helm help herb herd hero hide high hike hill hint hire hiss hits hive hoax hold hole holy home hone honk hood hoof hook hoop hope horn hose host hour huge hull hunt hurl hurt hush hut',
  'iced icon idea idle inch info inks inns into iron isle itch item',
  'jack jail jams jars jaws jazz jeans jeep jerk jest jets jewel jobs jock join joke jolt jots joys jump junk jury just jute',
  'keel keen keep kept keys kick kids kiln kind king kiss kite kits knee knew knit knot know',
  'lace lack lady laid lake lamb lamp land lane laps lark lash lass last late laugh laws lays lazy lead leaf leak lean leap learn least leave ledge leech left lend lens lent less liar lick lids lies life lift like lily limb lime line link lion lips list live load loaf loan lock loft logs lone long look loom loop loose lord lore lose loss lost lots loud love luck lugs lump lunch lung lure lurk lush lust',
  'made mage mail main make male mall malt mane many maps mare mark mars mart mask mass mast mate math maze mead meal mean meat meek meet melt memo mend menu meow mere mess meta mete mews mice mick mids mild mile milk mill mime mind mine mint mist mite mitt moan mock mode mold mole molt monk mood moon moor mope more morn morsel moss most moth move much muck muds muff mugs mule mull mumps munch muse mush music must mutter muzzle',
  'forge forger anvil smith ember blaze flame spark steel iron coal hammer tongs bellows quench temper weld solder',
  'nail naive naked name narrow nasty nation native nature naval near neat neck need needle neighbor neither nerve nest net neural never new news next nice niche night nine noble nod noise none noon nor normal north nose note nothing notice notion novel now nuclear number nurse nut',
  'oasis oath obey object oblige obtain obvious occasion occupy ocean odd off offer officer often oil old olive olympic once one onion only onto open opera opinion opponent option or orange orbit order organ origin other ought our out outcome outer outfit outline output outside oven over owner oxide oxygen',
  'pace pack pact pad page pain paint pair palace pale palm pan panel panic paper parade parcel pardon parent park part party pass past patch path patient pattern pause pay peace peach peak peanut pearl peasant peculiar pedal pen pencil people pepper per perfect perform perhaps period permanent permit person pet phase phone photo phrase physical piano pick picnic picture piece pig pilot pin pink pioneer pipe pirate pitch pity place plain plan plane planet plant plastic plate play plaza please pledge plenty plot plug plus pocket poem poet point police policy polish polite pond pool poor pop popular porch port pose position possess post pot potato pound pour powder power praise pray precise predict prefer prepare present press pretty prevent price pride priest prime prince print prior prison private prize probable problem proceed process produce product profile profit program progress project promise prompt proof proper property propose protect proud prove provide public pull pulse pump punch pupil purchase pure purple purpose purse push put',
  'quality quarter queen query quest quick quiet quit quite quiz quota quote',
  'race rack radar radio rail rain raise rally ramp ranch random range rank rapid rare rate rather ratio raw reach react read ready real realm rear reason rebel recall receive recent recipe record recover red reduce refer reflect reform refuse regard region regret regular rehearse reign relate relax release relief remain remark remedy remember remind remote remove rent repair repeat replace reply report represent require rescue research reserve resist resolve resort respect respond rest result resume retain retire return reveal revenue review reward rice rich ride ridge rifle right rigid ring riot ripe rise risk river road roam roar roast robe rock rocket role roll roof room root rope rose rough round route row royal rub rude rug ruin rule run rural rush rust',
  'sad safe sail saint salad sale salt same sample sand sane sap sat save say scale scan scar scare scene scheme school science scissors scope score scout scrap screen screw sea seal search season seat second secret section sector secure see seed seek seem segment seize select self sell send senior sense sentence series serious serve session set settle seven several severe shade shadow shake shall shame shape share sharp shave she sheep sheet shelf shell shelter shift shine ship shirt shock shoe shoot shop shore short shot should shoulder shout show shower shut shy sick side sigh sight sign signal silent silk silly silver similar simple since sing single sink sir sister sit site six size skate sketch ski skill skin skirt sky slave sleep slice slide slight slim slip slope slow small smart smell smile smoke smooth snake snap snow so soap soccer social sock soda soft soil solar soldier solid solve some son song soon sore sorry sort soul sound soup source south space spare spark speak special speed spell spend sphere spill spin spirit split spoil spoke spoon sport spot spring square stable staff stage stain stair stake stand star start state station stay steady steak steal steam steel steep steer stem step stick stiff still sting stir stock stomach stone stop store storm story stove straight strain strange strap straw stream street stress stretch strict strike string strip stroke strong struggle student studio study stuff style subject submit success such sudden suffer sugar suggest suit suite summer sun super supply support suppose sure surface surge surprise surround survey survive suspect sustain swallow swear sweat sweep sweet swell swift swim swing switch symbol system',
  'table tackle tail take tale talent talk tall tank tap tape target task taste tax tea teach team tear technical tell temper temple ten tend tennis tent term test text than thank that the their them theme then theory there these they thick thief thin thing think third this those though thought thousand threat three throat through throw thumb thus ticket tide tie tight tile till time tin tiny tip tire title to toast tobacco today toe together toilet token told tomato tomorrow ton tone tongue tonight too tool tooth top topic total touch tough tour toward towel tower town toy trace track trade traffic trail train transfer transform transit translate transmit trap travel tray tread treasure treat tree trend trial tribe trick trip troop truck true trunk trust truth try tube tuna tune turn twice twin two type typical',
  'ugly ultimate unable uncle under union unique unit united universe unknown unless until upon upper upset urban urge use used useful usual utility',
  'vacant vacation vacuum vague valid valley value van vanish vapor variety various vary vast vegetable vehicle vendor venture verb verdict verse version very vessel veteran via victim victory view village vine vintage violate violence virtual virtue visible vision visit visual vital vitamin vivid vocal voice volume vote voyage',
  'wage waist wait wake walk wall want war warm warn wash waste watch water wave way weak wealth weapon wear weather web wedding week weird welcome well west wet what wheel when where whether which while whip whisper white who whole whose why wide widow width wife wild will win wind window wine wing winner winter wipe wire wisdom wise wish with within without witness wolf woman wonder wood wool word work world worry worth would wound wrap wrist write writer wrong yard year yell yellow yes yet yield yoga you young your youth zone zoo',
].join(' ');

export const WORDS = new Set(WORD_TEXT.split(' ').filter(Boolean));
export const WORD_LIST = [...WORDS];
export const SEVEN = WORD_LIST.filter((w) => w.length === 7);

export const LETTER_VALUES = {
  A: 1, B: 3, C: 3, D: 2, E: 1, F: 4, G: 2, H: 4, I: 1, J: 8, K: 5, L: 1, M: 3,
  N: 1, O: 1, P: 3, Q: 10, R: 1, S: 1, T: 1, U: 1, V: 4, W: 4, X: 8, Y: 4, Z: 10,
};

/** English letter frequency, one entry per draw: the rack's refill letters come from here. */
const LETTER_BAG = 'EEEEEEEEEEEEAAAAAAAAAIIIIIIIIIOOOOOOOONNNNNNRRRRRRTTTTTTLLLLSSSSUUUUDDDDGGGBBCCMMPPFFHHVVWWYYKJXQZ';

/** Is `word` (lowercase) a word the forge accepts? */
export function isWord(word) {
  return word.length >= 3 && WORDS.has(word);
}

/** Count each letter of `letters` (an array of single uppercase letters). */
export function letterCounts(letters) {
  const counts = new Map();
  for (const letter of letters) counts.set(letter, (counts.get(letter) ?? 0) + 1);
  return counts;
}

/** Can `word` be spelled from the rack's letters, each used at most once? */
export function canForm(word, rack) {
  const have = letterCounts(rack);
  for (const letter of word.toUpperCase()) {
    const left = have.get(letter) ?? 0;
    if (left === 0) return false;
    have.set(letter, left - 1);
  }
  return true;
}

/** Points for a word before the combo multiplier: letter values plus a length bonus. */
export function wordBasePoints(word, goldLetter) {
  let points = 0;
  for (const letter of word.toUpperCase()) {
    points += LETTER_VALUES[letter] ?? 1;
    if (goldLetter && letter === goldLetter) points += 10;
  }
  points += Math.max(0, word.length - 2) * 2;
  return points;
}

/**
 * Every dictionary word the rack can spell, best first (longest, then most points).
 * The autopilot and the "no word left" check both read this.
 */
export function findWords(rack, limit = 12) {
  const found = [];
  for (const word of WORD_LIST) {
    if (word.length > rack.length) continue;
    if (canForm(word, rack)) found.push(word);
  }
  found.sort((a, b) => b.length - a.length || wordBasePoints(b) - wordBasePoints(a));
  return found.slice(0, limit);
}

/** Deal a fresh rack: a random 7-letter word, shuffled, so a word is always there. */
export function dealRack(random) {
  return random.shuffle(random.pick(SEVEN).toUpperCase().split(''));
}

/** Draw one refill letter, weighted by English frequency. */
export function drawLetter(random) {
  return LETTER_BAG[random.int(LETTER_BAG.length)];
}

