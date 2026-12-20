// Everyday Italian words, one level per topic.
// title: Italian topic name. en: English name shown in the game.
// Icon: an emoji (drawn with Twemoji) or "c:name" for a custom drawing in src/custom/.
const LEVELS = [
  { id: 'casa', title: 'In casa', en: 'At home', icon: '🏠', color: '#3B88C3', words: [
    ['Il tappeto', 'c:tappeto'], ['L’orologio', '🕰️'], ['Il cuscino', 'c:cuscino'],
    ['Il telefono', '☎️'], ['Il tavolo', 'c:tavolo'], ['La sedia', '🪑'], ['Il letto', '🛏️'],
    ['Lo zerbino', 'c:zerbino'], ['Lo specchio', '🪞'], ['La cassetta delle lettere', '📫'],
    ['Il divano', '🛋️'], ['La lampada', 'c:lampada'], ['L’armadio', 'c:armadio'],
    ['Il quadro', '🖼️'], ['La pianta', '🪴'] ] },
  { id: 'stagioni', title: 'Le stagioni', en: 'Seasons', icon: '🌈', color: '#E0457B', words: [
    ['L’arcobaleno', '🌈'], ['Le uova di Pasqua', 'c:uovapasqua'], ['La farfalla', '🦋'],
    ['Il fiore', '🌸'], ['Gli occhiali da sole', '🕶️'], ['Il gelato', '🍦'],
    ['Il salvagente', '🛟'], ['L’ombrellone', '⛱️'], ['Il fungo', '🍄'], ['La zucca', '🎃'],
    ['L’ombrello', '☂️'], ['La slitta', '🛷'], ['Il pupazzo di neve', '⛄'],
    ['Il cappello', 'c:berretto_lana'], ['Gli sci', '🎿'] ] },
  { id: 'vestiti', title: 'L’abbigliamento', en: 'Clothes', icon: '👕', color: '#2E9BD6', words: [
    ['Le mutande', '🩲'], ['La sciarpa', '🧣'], ['Il pigiama', 'c:pigiama'], ['Il berretto', '🧢'],
    ['La maglietta', '👕'], ['Il cappotto', '🧥'], ['I pantaloni', '👖'], ['Le pantofole', '🥿'],
    ['Lo zaino', '🎒'], ['Il bottone', 'c:bottone'], ['I calzini', '🧦'], ['Le scarpe', '👟'],
    ['La gonna', 'c:gonna'], ['Il costume da bagno', '🩱'], ['Il vestito', '👗'],
    ['Il maglione', 'c:maglione'], ['Gli stivali', '👢'] ] },
  { id: 'tavola', title: 'A tavola', en: 'At the table', icon: '🍽️', color: '#1E9E8F', words: [
    ['Il biberon', '🍼'], ['Il formaggio', '🧀'], ['Il bavaglino', 'c:bavaglino'],
    ['Il succo di frutta', '🧃'], ['La confettura', 'c:confettura'], ['Le crêpe', '🥞'],
    ['Il piatto', 'c:piatto'], ['Il bicchiere', '🥛'], ['La forchetta', 'c:forchetta'],
    ['Il coltello', '🔪'], ['Il cucchiaio', '🥄'], ['La tazza', '☕'],
    ['Il canovaccio', 'c:canovaccio'], ['Il pane', '🥖'], ['La crostata', '🥧'],
    ['Le uova', '🥚'], ['La pasta', '🍝'], ['Lo yogurt', 'c:yogurt'], ['La torta', '🍰'],
    ['La casseruola', 'c:casseruola'], ['La ciotola', '🥣'], ['Il cioccolato', '🍫'] ] },
  { id: 'frutta', title: 'La frutta e la verdura', en: 'Fruit and veg', icon: '🍎', color: '#E8A100', words: [
    ['La patata', '🥔'], ['Le fragole', '🍓'], ['La carota', '🥕'], ['Il limone', '🍋'],
    ['I fagiolini', '🫛'], ['La mela', '🍏'], ['La melanzana', '🍆'], ['Le ciliegie', '🍒'],
    ['La pera', '🍐'], ['L’albicocca', '🍑'], ['Il pomodoro', '🍅'], ['L’insalata', '🥬'],
    ['Il cetriolo', '🥒'], ['Il cavolfiore', 'c:cavolfiore'], ['La banana', '🍌'],
    ['L’uva', '🍇'], ['L’ananas', '🍍'], ['L’anguria', '🍉'] ] },
  { id: 'bagno', title: 'Nel bagno', en: 'Bathroom', icon: '🛁', color: '#C2337A', words: [
    ['Lo spazzolino da denti', '🪥'], ['Il termometro', '🌡️'], ['La cesta della biancheria', '🧺'],
    ['La carta igienica', '🧻'], ['Lo shampoo', '🧴'], ['Il pannolino', 'c:pannolino'],
    ['I giochini di gomma', 'c:paperella'], ['La spazzola', 'c:spazzola'], ['La clessidra', '⏳'],
    ['Il dentifricio', 'c:dentifricio'], ['Il lavabo', 'c:lavabo'], ['L’asciugamano', 'c:asciugamano'],
    ['Il sapone', '🧼'], ['Il guanto da bagno', 'c:guanto'], ['La vasca', '🛁'],
    ['Il vasino', 'c:vasino'] ] },
  { id: 'giochi', title: 'I giocattoli', en: 'Toys', icon: '🧸', color: '#4FA83D', words: [
    ['Il dado', '🎲'], ['L’aquilone', '🪁'], ['Il robot', '🤖'], ['Il puzzle', '🧩'],
    ['La bambola', '🪆'], ['La barchetta', '⛵'], ['L’altalena', 'c:altalena'],
    ['La bicicletta senza pedali', '🚲'], ['Lo scivolo', '🛝'], ['Il trenino', '🚂'],
    ['Le stoviglie', '🫖'], ['La marionetta', 'c:marionetta'], ['I cubi', 'c:cubi'],
    ['Il pupazzo', '🐑'], ['La palla', '⚽'], ['Il peluche', '🧸'], ['Le macchinine', '🚗'] ] },
  { id: 'scuola', title: 'A scuola', en: 'At school', icon: '🎒', color: '#3F5BB5', words: [
    ['Il pennello', '🖌️'], ['Il libro', '📕'], ['I pennarelli', 'c:pennarelli'],
    ['Gli acquerelli', '🎨'], ['La lavagna', 'c:lavagna'], ['I gessetti', 'c:gessetti'],
    ['Il righello', '📏'], ['Le gomme', 'c:gomme'], ['I cerchi', 'c:cerchi'],
    ['La corda per saltare', 'c:corda'], ['Il quaderno', '📒'], ['Le forbici', '✂️'],
    ['I colori a tempera', 'c:tempera'], ['L’astuccio', 'c:astuccio'], ['La matita', '✏️'],
    ['La cartella', '💼'], ['La ghirlanda', 'c:bandierine'] ] },
  { id: 'animali', title: 'Gli animali', en: 'Animals', icon: '🐶', color: '#E2572B', words: [
    ['L’uccellino', '🐦'], ['La balena', '🐋'], ['Lo scoiattolo', '🐿️'], ['La coccinella', '🐞'],
    ['Il coccodrillo', '🐊'], ['La libellula', 'c:libellula'], ['Il gatto', '🐈'],
    ['Il cavallo', '🐎'], ['Il cane', '🐕'], ['Il pesce', '🐟'], ['La scimmia', '🐒'],
    ['Il delfino', '🐬'], ['La giraffa', '🦒'], ['Il coniglio', '🐇'], ['La papera', '🦆'],
    ['Il topo', '🐁'], ['Il maiale', '🐖'], ['L’orso', '🐻‍❄️'] ] },
  { id: 'citta', title: 'In città', en: 'In town', icon: '🚌', color: '#2F8F4E', words: [
    ['Il cono', 'c:cono'], ['Il semaforo', '🚦'], ['Il camion dei pompieri', '🚒'],
    ['Il passaggio pedonale', 'c:strisce'], ['Il lampione', 'c:lampione'], ['La bicicletta', '🚲'],
    ['Il taxi', '🚕'], ['La giostra', '🎠'], ['La fontana', '⛲'], ['Il bus', '🚌'],
    ['L’edificio', '🏢'], ['Il monopattino', '🛴'], ['Il cartello', 'c:cartello'],
    ['I bidoni dei rifiuti', 'c:bidoni'], ['Il camion dei rifiuti', 'c:camionrifiuti'] ] },
  { id: 'giardino', title: 'In giardino', en: 'In the garden', icon: '🌷', color: '#D99A00', words: [
    ['Il nido', '🪺'], ['Il tosaerba', 'c:tosaerba'], ['Il rastrello', 'c:rastrello'],
    ['La nuvola', '☁️'], ['Il sole', '☀️'], ['La foglia', '🍃'], ['L’annaffiatoio', 'c:annaffiatoio'],
    ['La nocciola', '🌰'], ['L’albero', '🌳'], ['L’ape', '🐝'], ['La rosa', '🌹'],
    ['Il vaso', 'c:vaso'], ['Il tulipano', '🌷'], ['Il cappello', '👒'], ['La sdraio', 'c:sdraio'],
    ['Il secchio', '🪣'], ['Il cestino', '🧺'] ] },
  { id: 'natale', title: 'Natale', en: 'Christmas', icon: '🎅', color: '#D22F3C', words: [
    ['I biscotti', '🍪'], ['Il tronchetto', 'c:tronchetto'], ['Il fiocco di neve', '❄️'],
    ['Il bastoncino di zucchero', 'c:bastoncino'], ['La slitta', '🛷'], ['L’abete', '🎄'],
    ['Il regalo', '🎁'], ['La ghirlanda', 'c:ghirlanda'], ['La letterina per Babbo Natale', '✉️'],
    ['La pallina di Natale', 'c:pallina'], ['La renna', '🦌'], ['Babbo Natale', '🎅'],
    ['Il calendario', 'c:calendario'], ['L’agrifoglio', 'c:agrifoglio'], ['La cioccolata calda', '☕'] ] },
];

const AVATARS = ['🐻', '🐰', '🦊', '🐱', '🐶', '🐼', '🐸', '🦄', '🐨', '🐯', '🐧', '🦁'];
const DECOR = ['🌳', '🌼', '🌲', '🍄', '🌻', '❄️', '⛄', '🏡', '⭐', '🔒', '🦌', '🎁', '🏆'];
