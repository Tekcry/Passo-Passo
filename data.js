// Everyday Italian words, one level per topic.
// title: Italian topic name. en: English name shown in the game.
// Each word: [Italian word, picture, English meaning said and shown after a match].
// Picture is an emoji (drawn with Twemoji) or "c:name" for a drawing in src/custom/.
const LEVELS = [
  { id: 'casa', title: 'In casa', en: 'At home', icon: '🏠', color: '#3B88C3', words: [
    ['Il tappeto', 'c:tappeto', 'the rug'], ['L’orologio', '🕰️', 'the clock'], ['Il cuscino', 'c:cuscino', 'the cushion'],
    ['Il telefono', '☎️', 'the telephone'], ['Il tavolo', 'c:tavolo', 'the table'], ['La sedia', '🪑', 'the chair'], ['Il letto', '🛏️', 'the bed'],
    ['Lo zerbino', 'c:zerbino', 'the doormat'], ['Lo specchio', '🪞', 'the mirror'], ['La cassetta delle lettere', '📫', 'the letterbox'],
    ['Il divano', '🛋️', 'the sofa'], ['La lampada', 'c:lampada', 'the lamp'], ['L’armadio', 'c:armadio', 'the wardrobe'],
    ['Il quadro', '🖼️', 'the picture'], ['La pianta', '🪴', 'the plant'] ] },
  { id: 'stagioni', title: 'Le stagioni', en: 'Seasons', icon: '🌈', color: '#E0457B', words: [
    ['L’arcobaleno', '🌈', 'the rainbow'], ['Le uova di Pasqua', 'c:uovapasqua', 'the Easter eggs'], ['La farfalla', '🦋', 'the butterfly'],
    ['Il fiore', '🌸', 'the flower'], ['Gli occhiali da sole', '🕶️', 'the sunglasses'], ['Il gelato', '🍦', 'the ice cream'],
    ['Il salvagente', '🛟', 'the swim ring'], ['L’ombrellone', '⛱️', 'the beach umbrella'], ['Il fungo', '🍄', 'the mushroom'], ['La zucca', '🎃', 'the pumpkin'],
    ['L’ombrello', '☂️', 'the umbrella'], ['La slitta', '🛷', 'the sled'], ['Il pupazzo di neve', '⛄', 'the snowman'],
    ['Il cappello', 'c:berretto_lana', 'the beanie'], ['Gli sci', '🎿', 'the skis'] ] },
  { id: 'vestiti', title: 'L’abbigliamento', en: 'Clothes', icon: '👕', color: '#2E9BD6', words: [
    ['Le mutande', '🩲', 'the underpants'], ['La sciarpa', '🧣', 'the scarf'], ['Il pigiama', 'c:pigiama', 'the pyjamas'], ['Il berretto', '🧢', 'the cap'],
    ['La maglietta', '👕', 'the T-shirt'], ['Il cappotto', '🧥', 'the coat'], ['I pantaloni', '👖', 'the pants'], ['Le pantofole', '🥿', 'the slippers'],
    ['Lo zaino', '🎒', 'the backpack'], ['Il bottone', 'c:bottone', 'the button'], ['I calzini', '🧦', 'the socks'], ['Le scarpe', '👟', 'the shoes'],
    ['La gonna', 'c:gonna', 'the skirt'], ['Il costume da bagno', '🩱', 'the swimsuit'], ['Il vestito', '👗', 'the dress'],
    ['Il maglione', 'c:maglione', 'the jumper'], ['Gli stivali', '👢', 'the boots'] ] },
  { id: 'tavola', title: 'A tavola', en: 'At the table', icon: '🍽️', color: '#1E9E8F', words: [
    ['Il biberon', '🍼', 'the baby bottle'], ['Il formaggio', '🧀', 'the cheese'], ['Il bavaglino', 'c:bavaglino', 'the bib'],
    ['Il succo di frutta', '🧃', 'the fruit juice'], ['La confettura', 'c:confettura', 'the jam'], ['Le crêpe', '🥞', 'the crêpes'],
    ['Il piatto', 'c:piatto', 'the plate'], ['Il bicchiere', '🥛', 'the glass'], ['La forchetta', 'c:forchetta', 'the fork'],
    ['Il coltello', '🔪', 'the knife'], ['Il cucchiaio', '🥄', 'the spoon'], ['La tazza', '☕', 'the cup'],
    ['Il canovaccio', 'c:canovaccio', 'the tea towel'], ['Il pane', '🥖', 'the bread'], ['La crostata', '🥧', 'the tart'],
    ['Le uova', '🥚', 'the eggs'], ['La pasta', '🍝', 'the pasta'], ['Lo yogurt', 'c:yogurt', 'the yoghurt'], ['La torta', '🍰', 'the cake'],
    ['La casseruola', 'c:casseruola', 'the saucepan'], ['La ciotola', '🥣', 'the bowl'], ['Il cioccolato', '🍫', 'the chocolate'] ] },
  { id: 'frutta', title: 'La frutta e la verdura', en: 'Fruit and veg', icon: '🍎', color: '#E8A100', words: [
    ['La patata', '🥔', 'the potato'], ['Le fragole', '🍓', 'the strawberries'], ['La carota', '🥕', 'the carrot'], ['Il limone', '🍋', 'the lemon'],
    ['I fagiolini', '🫛', 'the green beans'], ['La mela', '🍏', 'the apple'], ['La melanzana', '🍆', 'the eggplant'], ['Le ciliegie', '🍒', 'the cherries'],
    ['La pera', '🍐', 'the pear'], ['L’albicocca', '🍑', 'the apricot'], ['Il pomodoro', '🍅', 'the tomato'], ['L’insalata', '🥬', 'the lettuce'],
    ['Il cetriolo', '🥒', 'the cucumber'], ['Il cavolfiore', 'c:cavolfiore', 'the cauliflower'], ['La banana', '🍌', 'the banana'],
    ['L’uva', '🍇', 'the grapes'], ['L’ananas', '🍍', 'the pineapple'], ['L’anguria', '🍉', 'the watermelon'] ] },
  { id: 'bagno', title: 'Nel bagno', en: 'Bathroom', icon: '🛁', color: '#C2337A', words: [
    ['Lo spazzolino da denti', '🪥', 'the toothbrush'], ['Il termometro', '🌡️', 'the thermometer'], ['La cesta della biancheria', '🧺', 'the laundry basket'],
    ['La carta igienica', '🧻', 'the toilet paper'], ['Lo shampoo', '🧴', 'the shampoo'], ['Il pannolino', 'c:pannolino', 'the nappy'],
    ['I giochini di gomma', 'c:paperella', 'the bath toys'], ['La spazzola', 'c:spazzola', 'the hairbrush'], ['La clessidra', '⏳', 'the hourglass'],
    ['Il dentifricio', 'c:dentifricio', 'the toothpaste'], ['Il lavabo', 'c:lavabo', 'the sink'], ['L’asciugamano', 'c:asciugamano', 'the towel'],
    ['Il sapone', '🧼', 'the soap'], ['Il guanto da bagno', 'c:guanto', 'the bath mitt'], ['La vasca', '🛁', 'the bath'],
    ['Il vasino', 'c:vasino', 'the potty'] ] },
  { id: 'giochi', title: 'I giocattoli', en: 'Toys', icon: '🧸', color: '#4FA83D', words: [
    ['Il dado', '🎲', 'the dice'], ['L’aquilone', '🪁', 'the kite'], ['Il robot', '🤖', 'the robot'], ['Il puzzle', '🧩', 'the puzzle'],
    ['La bambola', '🪆', 'the doll'], ['La barchetta', '⛵', 'the little boat'], ['L’altalena', 'c:altalena', 'the swing'],
    ['La bicicletta senza pedali', '🚲', 'the balance bike'], ['Lo scivolo', '🛝', 'the slide'], ['Il trenino', '🚂', 'the toy train'],
    ['Le stoviglie', '🫖', 'the tea set'], ['La marionetta', 'c:marionetta', 'the puppet'], ['I cubi', 'c:cubi', 'the blocks'],
    ['Il pupazzo', '🐑', 'the cuddly toy'], ['La palla', '⚽', 'the ball'], ['Il peluche', '🧸', 'the teddy bear'], ['Le macchinine', '🚗', 'the toy cars'] ] },
  { id: 'scuola', title: 'A scuola', en: 'At school', icon: '🎒', color: '#3F5BB5', words: [
    ['Il pennello', '🖌️', 'the paintbrush'], ['Il libro', '📕', 'the book'], ['I pennarelli', 'c:pennarelli', 'the markers'],
    ['Gli acquerelli', '🎨', 'the watercolours'], ['La lavagna', 'c:lavagna', 'the blackboard'], ['I gessetti', 'c:gessetti', 'the chalk'],
    ['Il righello', '📏', 'the ruler'], ['Le gomme', 'c:gomme', 'the erasers'], ['I cerchi', 'c:cerchi', 'the hoops'],
    ['La corda per saltare', 'c:corda', 'the skipping rope'], ['Il quaderno', '📒', 'the exercise book'], ['Le forbici', '✂️', 'the scissors'],
    ['I colori a tempera', 'c:tempera', 'the paints'], ['L’astuccio', 'c:astuccio', 'the pencil case'], ['La matita', '✏️', 'the pencil'],
    ['La cartella', '💼', 'the school bag'], ['La ghirlanda', 'c:bandierine', 'the bunting'] ] },
  { id: 'animali', title: 'Gli animali', en: 'Animals', icon: '🐶', color: '#E2572B', words: [
    ['L’uccellino', '🐦', 'the little bird'], ['La balena', '🐋', 'the whale'], ['Lo scoiattolo', '🐿️', 'the squirrel'], ['La coccinella', '🐞', 'the ladybird'],
    ['Il coccodrillo', '🐊', 'the crocodile'], ['La libellula', 'c:libellula', 'the dragonfly'], ['Il gatto', '🐈', 'the cat'],
    ['Il cavallo', '🐎', 'the horse'], ['Il cane', '🐕', 'the dog'], ['Il pesce', '🐟', 'the fish'], ['La scimmia', '🐒', 'the monkey'],
    ['Il delfino', '🐬', 'the dolphin'], ['La giraffa', '🦒', 'the giraffe'], ['Il coniglio', '🐇', 'the rabbit'], ['La papera', '🦆', 'the duck'],
    ['Il topo', '🐁', 'the mouse'], ['Il maiale', '🐖', 'the pig'], ['L’orso', '🐻‍❄️', 'the bear'] ] },
  { id: 'citta', title: 'In città', en: 'In town', icon: '🚌', color: '#2F8F4E', words: [
    ['Il cono', 'c:cono', 'the traffic cone'], ['Il semaforo', '🚦', 'the traffic lights'], ['Il camion dei pompieri', '🚒', 'the fire engine'],
    ['Il passaggio pedonale', 'c:strisce', 'the pedestrian crossing'], ['Il lampione', 'c:lampione', 'the street light'], ['La bicicletta', '🚲', 'the bike'],
    ['Il taxi', '🚕', 'the taxi'], ['La giostra', '🎠', 'the merry-go-round'], ['La fontana', '⛲', 'the fountain'], ['Il bus', '🚌', 'the bus'],
    ['L’edificio', '🏢', 'the building'], ['Il monopattino', '🛴', 'the scooter'], ['Il cartello', 'c:cartello', 'the road sign'],
    ['I bidoni dei rifiuti', 'c:bidoni', 'the rubbish bins'], ['Il camion dei rifiuti', 'c:camionrifiuti', 'the garbage truck'] ] },
  { id: 'giardino', title: 'In giardino', en: 'In the garden', icon: '🌷', color: '#D99A00', words: [
    ['Il nido', '🪺', 'the nest'], ['Il tosaerba', 'c:tosaerba', 'the lawn mower'], ['Il rastrello', 'c:rastrello', 'the rake'],
    ['La nuvola', '☁️', 'the cloud'], ['Il sole', '☀️', 'the sun'], ['La foglia', '🍃', 'the leaf'], ['L’annaffiatoio', 'c:annaffiatoio', 'the watering can'],
    ['La nocciola', '🌰', 'the hazelnut'], ['L’albero', '🌳', 'the tree'], ['L’ape', '🐝', 'the bee'], ['La rosa', '🌹', 'the rose'],
    ['Il vaso', 'c:vaso', 'the flowerpot'], ['Il tulipano', '🌷', 'the tulip'], ['Il cappello', '👒', 'the sun hat'], ['La sdraio', 'c:sdraio', 'the deckchair'],
    ['Il secchio', '🪣', 'the bucket'], ['Il cestino', '🧺', 'the basket'] ] },
  { id: 'natale', title: 'Natale', en: 'Christmas', icon: '🎅', color: '#D22F3C', words: [
    ['I biscotti', '🍪', 'the biscuits'], ['Il tronchetto', 'c:tronchetto', 'the Christmas log'], ['Il fiocco di neve', '❄️', 'the snowflake'],
    ['Il bastoncino di zucchero', 'c:bastoncino', 'the candy cane'], ['La slitta', '🛷', 'the sleigh'], ['L’abete', '🎄', 'the Christmas tree'],
    ['Il regalo', '🎁', 'the present'], ['La ghirlanda', 'c:ghirlanda', 'the wreath'], ['La letterina per Babbo Natale', '✉️', 'the letter to Santa'],
    ['La pallina di Natale', 'c:pallina', 'the Christmas bauble'], ['La renna', '🦌', 'the reindeer'], ['Babbo Natale', '🎅', 'Santa'],
    ['Il calendario', 'c:calendario', 'the calendar'], ['L’agrifoglio', 'c:agrifoglio', 'the holly'], ['La cioccolata calda', '☕', 'the hot chocolate'] ] },
];

const AVATARS = ['🐻', '🐰', '🦊', '🐱', '🐶', '🐼', '🐸', '🦄', '🐨', '🐯', '🐧', '🦁'];
const DECOR = ['🌳', '🌼', '🌲', '🍄', '🌻', '❄️', '⛄', '🏡', '⭐', '🔒', '🦌', '🎁', '🏆'];
