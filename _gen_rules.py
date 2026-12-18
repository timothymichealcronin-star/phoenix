# Builds _GAME_CAT_RULES + _gameCategory/_filterGames segment and splices into main.js.
# Order matters: first matching category wins. '-' in a term becomes [- .]? so it
# matches "need for speed", "need-for-speed", and "need.for.speed".
import re

CATS = [
    ("racing", """race races racing racer racers drift drifts drifting kart karts karting moto
    motos motocross motorbike motorbikes motorcycle motorcycles x3m trial trials bmx scooter
    scooters rally rallies speed speeds car cars carx cart carts vehicle vehicles bike bikes
    bicycle bicycles stunt stunts burnout burnouts drive drives driving driver drivers
    supercar supercars hypercar jet jets plane planes boat boats ship ships helicopter
    helicopters airplane airplanes need-for-speed nfs initial-d desert-bus hill-climb
    monorail unicycle hoverboard big-foot monster-truck monster-trucks slot-car soapbox
    derby rc-car top-speed velocity turbo turbos nitro nos forza gran-turismo project-cars
    assetto-corsa iracing raceroom car-battle car-duel car-race car-racing bike-race
    truck-race bus-race boat-race plane-race jet-race helicopter-race air-race
    driving-simulator flight-simulator space-simulator train-simulator car-simulator
    bike-simulator truck-simulator bus-simulator boat-simulator plane-simulator
    jet-simulator helicopter-simulator airplane-simulator vehicle-simulator top-gear
    burnout-paradise hot-wheels matchbox remote-control poly-track earn-to-die earn-2-die
    earn-3-die mario-kart f-zero wipeout"""),
    ("sports", """soccer football fifa nba nfl mlb nhl basketball baseball baseballs tennis golf
    hockey olympics sports sport penalty volleyball cricket rugby bowling dunk dunks hoops
    futsal badminton ping-pong billiards snooker darts boxing wrestling mma ufc sumo skating
    skateboard surfing skiing snowboard snowboarding fishing hunting archery polo handball
    netball fencing biathlon luge curling figure-skating speed-skating triathlon marathon
    ultramarathon trail-running orienteering mountaineering climbing bouldering hiking
    backpacking camping bushcraft foraging angling fly-fishing spearfishing wakeboard
    wakeboarding kitesurf kitesurfing windsurf windsurfing parasailing hang-gliding
    paragliding skydiving bungee cliff-diving platform-diving synchronized-swimming
    water-polo swimming swimmer lifeguard ironman madden ncaa college-football we-are-devs
    basketball-stars soccer-stars golf-blitz golf-battle golf-race mini-golf crazy-golf
    world-golf basketball-frvr basket-random backyard-basketball cannon-basketball
    soccer-physics basket-bros basketbros rocket-league"""),
    ("shooter", """shooting shooter shooters gun guns gunman gunmen fps sniper snipers warzone
    battlefield call-of-duty halo doom quake half-life counter-strike csgo cs2 valorant
    overwatch apex fortnite pubg crossfire weapon weapons assault rifle rifles pistol
    pistols shotgun shotguns machine-gun grenade grenades artillery marksman marksmen
    gun-game shooting-gallery duck-hunt shmup bullets ammo ammunition reload headshot
    killfeed frag frags missile missiles rocket rockets torpedo ballistics trajectory
    muzzle barrel chamber trigger magazine clip round rounds shell shells cartridge
    projectile ordnance armament arsenal bunker bunkers foxhole foxholes trench trenches
    sandbag sandbags barricade camouflage camo ghillie spotter patrol patrols ambush siege
    sieges blockade bloons tower-defense pvz plants-vs krunker 1v1-lol shell-shockers
    getaway-shootout diep-io surviv-io agar-io bonk-io paper-io gun-mayhem sniper-elite
    hitman agent-47 deus-ex dishonored wolfenstein hexen heretic strife painkiller
    killing-floor left-4-dead back-4-blood world-war-z zombie-army project-zomboid dayz
    rust scum 7-days-to-die the-forest sons-of-the-forest green-hell the-long-dark
    winter-survival destiny the-division splinter-cell rainbow-six
    escape-from-tarkov ghost-recon team-fortress tf2"""),
    ("horror", """horror scary fear fears fnaf freddy freddys five-nights fazbear
    granny grannies slender slendytubbies haunt haunted haunts ghost ghosts demon demons
    satan deception nightmare nightmares terror terrors scare scares poppy-playtime
    mimic mimics asylum mortuary necro undead zombie zombies pennywise annabelle insidious
    sinister corridor darkness shadow shadows blood bloody gore gorescript chainsaw jason
    chucky exorcist poltergeist paranormal supernatural occult cursed possessed hell
    final-girl graveyard baldi night-shift dont-starve don't-starve mouthwashing visage
    pacify iron-lung amanda-the-adventurer devour madison until-dawn the-quarry
    callisto-protocol dead-by-daylight identity-v flicker dead-frontier hunt-showdown
    pressure"""),
    ("idle", """idle incremental clicker tycoon capitalist grinder kittens paperclips
    antimatter candy-box realm-grinder progress-knight trims melvor a-dark-room
    cookie-clicker adventure-capitalist my-perfect-hotel hotel-renovator my-mini-mart
    my-township my-new-area city-island family-restaurant dragon-cafe pizza-ready
    burger-shop farmville hay-day family-farm stardew idle-game afk away-from-keyboard"""),
    ("puzzle", """puzzle puzzles puzzling brain brains brainy logic logical sudoku crossword
    crosswords word words wordsearch wordle anagram anagrams scrabble boggle upwords letter
    letters alphabet spelling spell spells speller spellers typing typer typers typing-game
    keyboarding keyboards typing-tutor touch-typing ninja-typing ninja-typer ztype
    type-racer typeracer 10fastfingers monkeytype typing.com keybr typingtest
    typing-speed typing-accuracy words-per-minute wpm kpm keys-per-minute
    characters-per-minute charn chars-per-second cps actions-per-second aps
    clicks-per-second jitter click clicks clicking tap taps tapping tetris tetr.io puyo
    columns dr-mario lemmings zuma luxor insider pachinko peggle bejeweled gardenscapes
    homescapes royal-match fishdom cooking baking two-dots best-fiends candy-crush candy
    saga mahjong solitaire freecell minesweeper word-search cut-the-rope little-alchemy
    alchemy poly-bridge stack 2048-cups connections quordle letter-boxed wordscapes
    word-cookies word-trip wordbrain word-connect word-tower word-me wordal
    words-with-friends text-twist anagrammer unscramble jumble scramble 2048 portal
    portal-2 bridge-constructor trivia quiz quizizz quizlet kahoot blooket gimkit
    sporcle jetpunk funtrivia trivia-plaza proprofs"""),
    ("action", """action adventure platformer fighting fighter beat-em-up hack-and-slash
    metroidvania roguelike roguelite rogue souls soulslike souls-like dark-souls bloodborne
    elden sekiro monster-hunter god-of-war devil-may-cry bayonetta metal-gear metal-slug
    castlevania contra mega-man sonic mario kirby pokemon final-fantasy dragon-quest zelda
    donkey-kong earthworm commando vigilante double-dragon battletoads killer-instinct
    prince-of-persia tomb-raider uncharted last-of-us ghost-of-tsushima horizon assassin
    watch-dogs far-cry borderlands starcraft warcraft diablo path-of-exile grim-dawn
    torchlight guild-wars mass-effect pillars-of-eternity tyranny wasteland divinity baldur
    icewind neverwinter planescape fallout elder-scrolls oblivion skyrim morrowind
    daggerfall redguard dungeons dragons d&d pathfinder solasta arkham lovecraft cthulhu
    necronomicon space-marine imperial-guard adeptus inquisition ultramarines blood-angels
    dark-angels space-wolves intercessor terminator dreadnought land-raider whirlwind
    vindicator hellhound cyclone basilisk medusa valkyrie skimmer wave-serpent
    bright-lance shuriken blazing-star star-lance exarch farseer autarch avatar
    wraithlord banshee wraith sword swords blade blades knife knives dagger daggers axe
    axes mace maces hammer hammers club clubs staff staves spear spears lance lances pike
    pikes halberd halberds glaive glaives scythe scythes bow bows arrow arrows crossbow
    crossbows shield shields armor armour helmet helmets gauntlet gauntlets greave greaves
    pauldron pauldrons vambrace vambraces cuirass cuirasses breastplate breastplates
    hatchet hatchets flail flails maul mauls sledge sledges war-pick war-picks bardiche
    bardiches voulge voulges poleaxe poleaxes morning-star morning-stars machete machetes
    tomahawk tomahawks adze adzes pickaxe pickaxes crowbar crowbars bomb bombs grenade
    grenades explosive explosives detonate blast blasts fire fires fired firing shoot
    shoots shot shots attacker attackers hero heroes heroic villain villains bandit
    bandits thief thieves robber robbers pirate pirates ninja ninjas samurai warrior
    warriors knight knights paladin paladins ranger rangers berserker berserkers
    barbarian barbarians gladiator gladiators champion champions legend legends myth
    myths dragon dragons phoenix phoenixes griffin griffins unicorn unicorns hydra hydras
    kraken krakens leviathan leviathans behemoth behemoths titan titans giant giants
    colossus ogre ogres troll trolls orc orcs goblin goblins kobold kobolds imp imps
    devil devils angel angels archangel archangels geometry-dash subway-surfers
    temple-run jetpack-joyride crossy-road flappy happy-wheels slope ovo vex helix
    ball-jump obby runner endless arcade io-game diep slither surviv krunker
    shell-shockers getaway-shootout mortal-kombat street-fighter tekken soul-calibur
    virtua-fighter king-of-fighters samurai-shodown fatal-fury art-of-fighting last-blade
    breakers skullgirls brawlhalla multiversus nickelodeon-all-star-brawl indie-pogo
    pummel-party towerfall nidhogg divekick injustice dragon-ball-fighterz xenoverse
    jump-force one-piece-bounty-rush naruto-storm rivals-of-aether thems-fightin-herds
    hollow-knight celeste hades ori cuphead shovel-knight dead-cells guacamelee shantae
    axiom-verge iconoclasts owlboy hyper-light-drifter katana-zero hotline-miami ruiner
    ghostrunner amid-evil ion-fury wrath-aeon-of-ruin slay-the-spire monster-train
    griftlands wildfrost across-the-obelisk dicey-dungeons cobalt-core inscryption
    hand-of-fate binding-of-isaac enter-the-gungeon minecraft terraria roblox
    garrys-mod garry-s-mod gmod dota dota-2 league-of-legends warframe pac-man pacman
    qbert frogger centipede asteroids space-invaders galaga defender joust sinistar
    robotron berzerk tempest pong breakout arkanoid missile-command mspacman snake
    run-3 run-4 run-5 run-6 run-7 run-8 run-9 run-10 tunnel-rush tunnel-escape
    blasphemous salt-and-sanctuary timespinner the-messenger trepang2 dusk prodeus hrot
    fall-guys garry's-mod q*bert"""),
]

# Name overrides checked BEFORE the rules (substring match on normalized name).
OVERRIDES = [
    ("ghost of tsushima", "action"),
    ("type racer", "puzzle"),
    ("typeracer", "puzzle"),
]

def term_regex(tok):
    parts = tok.split('-')
    if len(parts) > 1:
        return '[- .:]*'.join(re.escape(p) for p in parts)
    return re.escape(tok)

out = ['const _GAME_CAT_RULES=[']
for cat, terms in CATS:
    toks = []
    for tok in terms.split():
        if len(tok) >= 2 and tok not in toks:
            toks.append(tok)
    alt = '|'.join(term_regex(t) for t in toks)
    out.append('["%s",/(?<![a-z])(?:%s)(?![a-z])/i],' % (cat, alt))
out.append('["other",/$.^/]')
out.append('];')

ov = '[["' + '","'.join(o.replace('"', '\\"') for o, _ in OVERRIDES) + '"],["' + '","'.join(c for _, c in OVERRIDES) + '"]]'
# simpler: build pairs properly
pairs = ','.join('["%s","%s"]' % (o, c) for o, c in OVERRIDES)
seg = '\n'.join(out) + '''
const _GAME_CAT_OVERRIDES=[%s];
function _gameCategory(e){if(!e||!e.name)return"other";const t=" "+e.name.toLowerCase().replace(/[^a-z0-9]+/g," ")+" ";for(const[o,c]of _GAME_CAT_OVERRIDES)if(t.includes(" "+o+" "))return c;for(const[n,r]of _GAME_CAT_RULES){if(n==="other")continue;if(r.test(e.name))return n}return"other"}
function _filterGames(e){if("all"!==_gamesCat){const t=_gamesCat;e=e.filter((e=>_gameCategory(e)===t))}return _filterByName(e,_gamesKeyword)}
''' % pairs
open('_rules_seg.txt', 'w', encoding='utf8').write(seg)
print('wrote', len(seg), 'chars')
