/* PSYC 351D study hub: Units 2.1 to 3.2. Original study notes written for this site (not lecture text).
   show presets light up the 3D brain: hi = structures/areas, paths = circuits, view = camera, mode = cortex colouring. */
{
const BL = window.BL;
const ul = a => `<ul>${a.map(x => `<li>${x}</li>`).join('')}</ul>`;
const tbl = (head, rows) => `<div class="ktbl"><table>${head.some(h => h) ? `<thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead>` : ''}<tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const key = t => `<div class="box tip"><h4>Remember</h4><p>${t}</p></div>`;
const chain = a => `<ol class="kchain">${a.map(x => `<li>${x}</li>`).join('')}</ol>`;

BL.C351 = { course: 'PSYC 351D', units: [

/* =================================================================== 2.1 */
{ id: 'u21', code: '2.1', name: 'Sensation and perception', blurb: 'How receptors turn the world into neural signals, the route each sense takes, and why perception is not the same as sensation.',
topics: [
{ id: 'sp-basics', t: 'Sensation vs perception', s: 'Stimulus, receptors, organ specificity',
  show: [{ l: 'Primary and secondary sensory cortex', hi: ['somato', 's2', 'auditory', 'a2', 'visual', 'v2', 'insula', 'ofc'], mode: 'func', view: 'left' }],
  body: `<p class="role">Sensation is the nervous system being activated and translating the world into neural activity. Perception is the brain interpreting that activity as a mental representation.</p>
  <h4>From stimulus to signal</h4>
  ${chain(['A <b>stimulus</b> is an event that affects a sense organ', 'It stimulates <b>receptors</b>', '…which sit in <b>receptor cells</b>', '…which are packed into <b>sensory receptor organs</b> (skin, ear, tongue, nose, eye)'])}
  <h4>Organ specificity</h4>
  ${ul(['Each organ responds to only one kind of stimulus (light for the eye, pressure waves for the ear)', 'And only to a limited range of it: humans cannot hear ultrasonic sound', 'Early pathways are separate and specific for each sense', 'The senses meet later, in areas that integrate them for higher-level processing'])}
  ${key('Sensation = detection and translation. Perception = interpretation. Jiang et al. (2007) shows the two can come apart.')}` },
{ id: 'sp-intensity', t: 'Coding intensity and suppression', s: 'Firing rate, recruitment, adaptation',
  body: `<h4>How intensity is coded</h4>
  ${ul(['A stronger stimulus makes each neuron fire more action potentials, and makes more neurons fire', 'Each neuron has a ceiling of roughly 1,200 action potentials per second', 'Neurons in a network have different thresholds, so stronger stimuli recruit more and more of them', 'This lets us notice even small differences in intensity'])}
  <h4>Suppression: turning a sensation down</h4>
  ${tbl(['Type', 'How it works', 'Example'], [
    ['Receptor adaptation', 'Receptors respond less to a stimulus that stays the same. Phasic receptors adapt fast; tonic receptors adapt slowly or hardly at all.', 'You stop feeling your watch after a minute'],
    ['Mechanical', 'The organ physically reduces the input', 'Closing your eyes; tiny ear muscles tightening'],
    ['Top-down', 'Brain activity inhibits the sensory pathway', 'Tuning out a loud sound while you study']])}
  <p>Because of adaptation, the senses care about <b>change</b> more than about a stimulus simply being there.</p>
  <p><b>Acuity</b> is how well we can tell apart different intensities (and, for touch, nearby points). Small receptive fields give high acuity.</p>
  ${key('Phasic = fast adapting, signals change. Tonic = slow adapting, signals that something is still there.')}` },
{ id: 'sp-route', t: 'The common sensory route', s: 'Five steps most senses share',
  show: [{ l: 'Thalamus and integration areas', hi: ['thalamus', 'ppc', 'a2', 'spinal', 'medulla'], view: 'left' }],
  body: `<p>Most senses follow the same five-step plan:</p>
  ${chain(['<b>Spinal cord, cranial nerves or brainstem</b>: the signal enters the central nervous system', '<b>Thalamus</b>: a sense-specific relay nucleus (smell skips this step)', '<b>Primary sensory cortex</b>: first cortical processing', '<b>Secondary sensory cortex</b>: further processing', '<b>Posterior parietal and superior temporal cortex</b>: combining the senses for high-level processing'])}
  ${key('Smell is the only sense that does not pass through the thalamus before reaching the cortex.')}` },
{ id: 'sp-touch', t: 'Touch (somatosensation)', s: 'Skin layers, four mechanoreceptors, homunculus',
  show: [{ l: 'Touch pathway', hi: ['somato', 's2', 'thalamus'], paths: ['touch'], view: 'left' }],
  body: `<p>Touch is really a family of sensations: pressure, vibration, temperature, pain, tickle, smoothness and more. Receptors sit in the skin and deeper tissue.</p>
  <h4>Three skin layers</h4>
  ${ul(['<b>Epidermis</b>: outer protective layer', '<b>Dermis</b>: middle layer with nerve fibres, connective tissue and blood vessels', '<b>Hypodermis</b>: deepest layer, anchors and shapes the body'])}
  <p>Touch receptors are <b>ionotropic</b>: bending the skin, a hair or the receptor membrane opens ion channels directly.</p>
  <h4>The four mechanoreceptors</h4>
  ${tbl(['Receptor', 'Layer', 'Best stimulus', 'Field', 'Everyday example'], [
    ['Pacinian corpuscle', 'Hypodermis', 'Deep pressure, high-frequency vibration', 'Large, low acuity', 'Phone buzzing in your pocket'],
    ['Meissner corpuscle', 'Dermis', 'Light touch, low-frequency vibration, movement across skin', 'Small, high acuity', 'A feather brushing your arm'],
    ['Merkel disc', 'Epidermis', 'Fine touch, sustained pressure: form and texture', 'Small', 'Feeling the edge of a coin'],
    ['Ruffini ending', 'Deep (hypodermis)', 'Skin stretch, sustained pressure: hand shape, finger position', 'Large', 'Knowing your grip on a mug']])}
  <h4>Pathway</h4>
  ${chain(['Spinal cord', 'Medulla (brainstem), where the signals cross sides', 'Thalamus', 'Primary somatosensory cortex (S1)', 'Secondary somatosensory cortex (S2)'])}
  <h4>The somatosensory homunculus</h4>
  ${ul(['S1 is laid out as a map of the body', 'Each body part’s share of cortex matches how many receptors it has, so lips and fingertips are huge', 'The map differs a lot between species (think of a rat’s whiskers)', 'The map can change with experience: Elbert et al. (1995)'])}
  ${key('Big field = low acuity (Pacinian, Ruffini). Small field = high acuity (Meissner, Merkel).')}` },
{ id: 'sp-hearing', t: 'Hearing', s: 'Amplitude, pitch, cochlea, pathway',
  show: [{ l: 'Hearing pathway', hi: ['cochlear', 'icoll', 'thalamus', 'auditory', 'a2'], paths: ['hearing'], view: 'left', zoom: 0.85 }],
  body: `<p>Sound is a repeating pattern of higher and lower air pressure that moves parts of the ear.</p>
  ${tbl(['Property', 'Physical basis', 'Unit'], [['Loudness', 'Amplitude: size of the pressure change', 'Decibels (dB)'], ['Pitch', 'Frequency of vibration', 'Hertz (Hz)'], ['Location', 'Difference in arrival time between the two ears', '—']])}
  <p>Real sounds mix many pitches, each with its own amplitude.</p>
  <h4>Through the ear</h4>
  ${chain(['<b>Pinna</b> (outer ear) funnels sound into the canal and boosts or dampens some frequencies', '<b>Tympanic membrane</b> (eardrum) vibrates when air hits it', '<b>Ossicles</b>, three tiny bones, pass the movement to the cochlea', '<b>Cochlea</b>: a fluid-filled coil holding the receptors'])}
  <h4>Hair cells</h4>
  ${ul(['Sit on the basilar membrane inside the cochlea', 'Membrane movement bends the hair cells, opening ion channels', 'Each responds best to a range of pitches, combined later in the brain', '<b>Base</b> of the cochlea = <b>high</b> frequencies; <b>apex</b> = <b>low</b> frequencies'])}
  <h4>Pathway</h4>
  ${chain(['Vestibulocochlear nerve (cranial nerve VIII)', 'Cochlear nucleus (brainstem)', 'Inferior colliculi (midbrain)', 'Thalamus', 'Primary auditory cortex (A1)', 'Secondary auditory cortex (A2)'])}
  ${key('Base = high pitch (it is stiff and narrow). Apex = low pitch.')}` },
{ id: 'sp-taste', t: 'Taste', s: 'Five tastes, receptor types, insula and OFC',
  show: [{ l: 'Taste pathway', hi: ['insula', 'ofc', 'thalamus', 'medulla'], paths: ['taste'], view: 'left' }],
  body: `<p>Taste receptors sit in taste buds on the papillae of the tongue. Each receptor usually handles one taste, and all five tastes are found all over the tongue (the “tongue map” is a myth). Because they are exposed to everything you eat, receptors only live about <b>10 to 14 days</b>.</p>
  ${tbl(['Taste', 'Signals', 'Why it matters', 'Receptor'], [
    ['Salty', 'Sodium and other electrolytes', 'Fluid balance, nerve and muscle function. Pleasant at low levels, aversive at high', 'Ionotropic: Na⁺ flows in'],
    ['Sour', 'Acids (H⁺ ions)', 'Warns of spoiled or unripe food', 'Ionotropic: H⁺ flows in'],
    ['Sweet', 'Sugars and carbohydrates', 'Energy (calories)', 'Metabotropic; different binding sites give different sweetness'],
    ['Umami', 'Amino acids (glutamate)', 'Protein for growth and repair', 'Metabotropic, glutamate-binding'],
    ['Bitter', 'Possible toxins', 'Protection: stop eating it', 'Metabotropic, about 30 receptor types, several per cell']])}
  <p>Bitter cells carry many receptor types at once because the goal is to detect anything toxic, not to name the exact flavour.</p>
  <h4>Pathway</h4>
  ${chain(['Facial, glossopharyngeal and vagus nerves (cranial nerves VII, IX, X)', 'Brainstem', 'Thalamus', 'Primary gustatory cortex: insula', 'Secondary gustatory cortex: orbitofrontal cortex'])}
  ${key('Ionotropic: salty and sour (ions flow straight in). Metabotropic: sweet, umami, bitter.')}` },
{ id: 'sp-smell', t: 'Smell', s: 'Epithelium, neurogenesis, no thalamus',
  show: [{ l: 'Smell pathway', hi: ['olfactory', 'amygdala', 'hypothalamus', 'ofc'], paths: ['smell'], view: 'bottom' }],
  body: `${ul(['Receptors sit in the <b>olfactory epithelium</b> lining the nasal cavity and septum', 'Olfactory receptor neurons are replaced throughout life: a clear case of <b>adult neurogenesis</b>', 'They live only about 1 to 2 months because they touch the outside world (viruses, pollutants)', '<b>Basal cells</b> in the epithelium turn into new neurons when needed', 'Humans can detect more than 10,000 odours, possibly far more (some estimates reach the trillions). Our sense of smell is better than its reputation', 'Receptors are <b>metabotropic</b>, a superfamily of about 400 types; they end up opening Na⁺ and Ca²⁺ channels, which depolarize the cell'])}
  <h4>Pathway</h4>
  ${chain(['Olfactory nerve (cranial nerve I)', 'Olfactory bulb', 'At the same time to: primary olfactory (prepyriform) cortex, amygdala and hypothalamus', 'Secondary olfactory cortex: orbitofrontal cortex'])}
  ${key('Smell is the one sense that reaches the cortex without first passing through the thalamus. Its direct line to the amygdala helps explain why smells trigger emotional memories.')}` },
{ id: 'sp-vision', t: 'Vision', s: 'Photoreceptors, rods and cones, visual areas',
  show: [{ l: 'Visual pathway', hi: ['optic', 'thalamus', 'visual', 'v2', 'scoll'], paths: ['visual'], view: 'back' }, { l: 'What and where streams', hi: ['visual', 'v2', 'ffa', 'ppc'], view: 'left' }],
  body: `${ul(['Light (photons) stimulates receptors at the back of the eye', 'Humans see wavelengths of about <b>400 to 700 nm</b>', 'Depth comes from comparing the slightly different images from the two eyes', 'Photoreceptors are <b>metabotropic</b>'])}
  <h4>The eye</h4>
  ${ul(['<b>Lens</b>: changes shape to focus near or far', '<b>Pupil</b>: controls how much light gets in', '<b>Retina</b>: the sheet of receptors at the back'])}
  <h4>Photoreceptors work backwards</h4>
  ${ul(['They use <b>graded potentials</b>, not action potentials, and release transmitter in proportion', 'At rest in the dark they sit fairly depolarized, around <b>−40 mV</b>', 'Light <b>closes Na⁺ channels</b>, so the cell <b>hyperpolarizes</b>', 'Bipolar cells also use graded potentials', 'Retinal <b>ganglion cells</b> are the first to fire action potentials, down the optic nerve'])}
  <h4>Range fractionation</h4>
  ${ul(['<b>Rods</b>: dim light and darkness', '<b>Cones</b>: brighter light and colour', 'In moderate light, both work at once'])}
  <h4>Pathway</h4>
  ${chain(['Photoreceptors → bipolar cells → ganglion cells', 'Optic nerve (cranial nerve II)', 'Thalamus (some fibres go to the superior colliculus instead, for eye movements and pupil size)', 'Primary visual cortex (V1)', 'Secondary visual cortex (V2)'])}
  <h4>Visual areas</h4>
  ${ul(['Maps are <b>retinotopic</b>: neighbouring points in view land on neighbouring cortex', 'Areas are numbered from back (V1) to front', 'Early areas (V1, V2) handle many features; later areas specialize: V4 colour, V5/MT motion, others form', '<b>What</b> stream: into the temporal lobe (object identity). <b>Where/how</b> stream: into the parietal lobe (location and action)', 'Not a one-way street: areas send reciprocal projections back'])}
  ${key('Photoreceptors: depolarized in the dark, hyperpolarized by light, and no action potentials until the ganglion cells.')}` },
{ id: 'sp-perception', t: 'Perception can differ from sensation', s: 'Jiang et al. (2007)',
  show: [{ l: 'V1 and ventral occipital cortex', hi: ['visual', 'v2'], view: 'bottom' }],
  body: `<p>A red–green pinwheel flickering fast enough (about 30 times a second) looks plain yellow. The eye still receives red and green; the brain perceives yellow.</p>
  <p>Jiang and colleagues used this to ask which brain areas follow the input and which follow the experience. V1 responded differently to all three displays, while a higher ventral occipital area (VO) treated the fast flicker the same as real yellow.</p>
  ${key('Lower areas (V1) track sensation. Higher areas (VO) track perception. Open the study card for the details.')}`, study: 'jiang' }
],
studies: [
{ id: 'elbert-s1', who: 'Elbert et al. (1995)', t: 'Violinists’ touch map', topic: 'sp-touch',
  q: 'Can the layout of the primary somatosensory cortex change with experience?',
  method: 'Fingers of the left hand were touched while brain activity was recorded with MEG, in violin players and in non-musicians.',
  iv: 'Violinist vs non-musician (and how many years each violinist had played).', dv: 'MEG response in the primary somatosensory cortex.',
  res: ['Violinists showed a larger response to finger stimulation', 'The longer someone had played, the larger the response'],
  concl: 'S1 is plastic: experience changes the brain’s body map.',
  fig: [{ k: 'bar', y: 'S1 response to finger touch', bars: [['Non-musicians', 0.38], ['Violinists', 0.82]] }, { k: 'line', y: 'S1 response', x: 'Years of playing', xt: ['few', '', '', 'many'], series: [{ n: 'Violinists', v: [0.35, 0.5, 0.66, 0.84] }] }],
  show: { hi: ['somato'], view: 'left' } },
{ id: 'jiang', who: 'Jiang et al. (2007)', t: 'Flicker that looks yellow', topic: 'sp-perception',
  q: 'Can sensation and perception be separated in the brain?',
  method: 'A pinwheel alternated between red and green while people were scanned with fMRI.',
  iv: 'Display: colour change at 5 Hz (clearly flickering); colour change at 30 Hz (looks yellow, an illusion); static yellow (truly yellow).', dv: 'fMRI activity in V1 and in a ventral occipital area (VO).',
  res: ['V1 told all three displays apart', 'VO did not tell the illusion apart from real yellow'],
  concl: 'Lower areas such as V1 respond to the sensation; higher areas such as VO respond to the perception. Perception can differ from what reaches the eye.',
  fig: [{ k: 'bar', y: 'V1 response pattern', bars: [['5 Hz change', 0.85], ['30 Hz illusion', 0.6], ['Static yellow', 0.32]] }, { k: 'bar', y: 'VO response pattern', bars: [['5 Hz change', 0.82], ['30 Hz illusion', 0.4], ['Static yellow', 0.4]] }],
  figNote: 'What matters is which bars differ: three different levels in V1, but the illusion matches real yellow in VO.',
  show: { hi: ['visual', 'v2'], view: 'bottom' } }
],
figs: [
{ t: 'Slide 4: sensation and stimulation', body: `<p>A person holding a cup, with a zoomed-in block of skin. Know how the pieces nest and what the skin diagram shows.</p>${ul(['Stimulus → receptors → receptor cells → sensory receptor organs', 'The skin block shows layers and labelled endings for pain, touch, vibration and stretch: the four mechanoreceptors live at different depths (Merkel in the epidermis, Meissner in the dermis, Pacinian and Ruffini deeper)', 'Organ specificity: each organ, one stimulus type, one range'])}`, topic: 'sp-touch' },
{ t: 'Slide 50 (top): where each sense lands', body: `<p>A side view of the brain colour-coding primary and secondary sensory areas. Be able to place each one:</p>${ul(['Primary somatosensory (S1): just behind the central sulcus; secondary somatosensory (S2) below it', 'Primary auditory (A1) on the top of the temporal lobe; secondary auditory around it', 'Primary visual (V1) at the back of the occipital lobe; secondary visual areas around it', 'Olfactory and gustatory areas on the underside of the frontal lobe (OFC) and in the insula'])}`,
  show: { l: 'Light up the sensory map', hi: ['somato', 's2', 'auditory', 'a2', 'visual', 'v2', 'ofc', 'insula'], mode: 'func', view: 'left' } }
],
quiz: [
['Which touch receptor has a small receptive field and responds to light touch moving across the skin?', ['Pacinian corpuscle', 'Meissner corpuscle', 'Ruffini ending', 'Golgi tendon organ'], 1, 'Meissner corpuscles sit in the dermis, have small fields and high acuity, and detect light touch and low-frequency vibration.', 'somato'],
['A phone buzzing deep in your pocket is mainly detected by…', ['Merkel discs', 'Meissner corpuscles', 'Pacinian corpuscles', 'Hair cells'], 2, 'Pacinian corpuscles in the hypodermis detect deep pressure and high-frequency vibration.', 'somato'],
['Which sense does NOT relay through the thalamus before reaching the cortex?', ['Taste', 'Hearing', 'Smell', 'Touch'], 2, 'Olfactory bulb output goes straight to the prepyriform cortex, amygdala and hypothalamus.', 'olfactory'],
['High-pitched sounds are detected by hair cells near the…', ['Apex of the cochlea', 'Base of the cochlea', 'Pinna', 'Tympanic membrane'], 1, 'The base of the basilar membrane responds to high frequencies; the apex to low ones.', 'auditory'],
['What is the correct order of the hearing pathway?', ['Cochlear nucleus → thalamus → inferior colliculi → A1', 'Cochlear nucleus → inferior colliculi → thalamus → A1', 'Inferior colliculi → cochlear nucleus → A1 → thalamus', 'Superior colliculi → thalamus → A1'], 1, 'CN VIII → cochlear nucleus → inferior colliculi → thalamus → A1 → A2.', 'icoll'],
['Which two tastes use ionotropic receptors?', ['Sweet and bitter', 'Salty and sour', 'Umami and sweet', 'Bitter and sour'], 1, 'Na⁺ (salty) and H⁺ (sour) flow straight through channels. Sweet, umami and bitter are metabotropic.', 'insula'],
['The primary gustatory cortex is the…', ['Orbitofrontal cortex', 'Insula', 'Prepyriform cortex', 'Postcentral gyrus'], 1, 'Taste: brainstem → thalamus → insula (primary) → OFC (secondary).', 'insula'],
['What happens when light hits a photoreceptor?', ['Na⁺ channels open and it fires an action potential', 'Na⁺ channels close and it hyperpolarizes', 'K⁺ channels close and it depolarizes', 'It releases more transmitter'], 1, 'Photoreceptors rest near −40 mV; light closes Na⁺ channels and hyperpolarizes them. They never fire action potentials.', 'visual'],
['The first cells in the visual pathway to fire action potentials are…', ['Rods', 'Cones', 'Bipolar cells', 'Retinal ganglion cells'], 3, 'Photoreceptors and bipolar cells use graded potentials; ganglion cells send action potentials down the optic nerve.', 'optic'],
['Olfactory receptor neurons are a classic example of…', ['Range fractionation', 'Adult neurogenesis', 'Receptor adaptation', 'Top-down suppression'], 1, 'Basal cells keep producing new olfactory neurons, which only live 1 to 2 months.', 'olfactory'],
['In Jiang et al. (2007), which area responded to the 30 Hz flicker the same way as real yellow?', ['V1', 'Ventral occipital area (VO)', 'Primary auditory cortex', 'The retina'], 1, 'VO tracked the perception (yellow); V1 still distinguished the flicker from real yellow.', 'v2'],
['Tuning out a loud sound while you concentrate is an example of…', ['Mechanical suppression', 'Receptor adaptation', 'Top-down suppression', 'Recruitment'], 2, 'Brain activity inhibits the sensory pathway: top-down suppression.', null]
],
loc: ['somato', 's2', 'auditory', 'visual', 'v2', 'insula'] },

/* =================================================================== 2.2 */
{ id: 'u22', code: '2.2', name: 'Motor control', blurb: 'From muscle fibres and spinal reflexes up to motor cortex, the basal ganglia and the cerebellum.',
topics: [
{ id: 'mc-tradeoff', t: 'Reflexes, motor plans and speed vs accuracy', s: 'Closed-loop vs open-loop control',
  body: `${tbl(['', 'Reflex', 'Motor plan (program)'], [['What', 'Simple, consistent response to a stimulus', 'Complex set of muscle commands set up before the action'], ['Control', 'Involuntary', 'Voluntary']])}
  <h4>The speed–accuracy tradeoff</h4>
  <p>The faster you move, the less accurate you tend to be, and the reverse.</p>
  ${tbl(['', 'Closed-loop control', 'Open-loop control'], [['How', 'Keeps adjusting commands using feedback until the goal is reached', 'Runs a preprogrammed command without using feedback during the movement'], ['Maximizes', 'Accuracy', 'Speed'], ['Fixing errors', 'During the movement', 'Only by changing the program for next time'], ['Example', 'Keeping your balance on ice', 'A fast martial-arts punch']])}
  ${key('Closed-loop = feedback = accurate but slow. Open-loop = no time for feedback = fast.')}` },
{ id: 'mc-hierarchy', t: 'The motor hierarchy', s: 'Skeleton to cortex; synergists and antagonists',
  show: [{ l: 'Motor pathway', hi: ['motor', 'spinal', 'medulla', 'pons'], paths: ['motor'], view: 'left' }],
  body: `${chain(['<b>Skeletal system</b>: bones and muscles set which movements are possible', '<b>Spinal cord</b>: controls muscles in response to sensory input', '<b>Brainstem</b>: integrates motor commands and sends them to the spinal cord', '<b>Motor cortices</b>: start the main motor commands'])}
  <h4>Muscles work in teams</h4>
  ${ul(['Muscles move bones only by contracting (shortening), driven by excitation from motor neurons', '<b>Synergists</b> work together, like the three heads of the triceps', '<b>Antagonists</b> are paired so that one contracting stretches the other, like biceps and triceps'])}` },
{ id: 'mc-muscle', t: 'Muscles and motor neurons', s: 'Sarcomeres, fibre types, the neuromuscular junction',
  body: `<h4>A striated muscle</h4>
  ${ul(['<b>Tendon</b>: attaches muscle to bone', '<b>Muscle fibre</b>: one huge cell with many nuclei; thousands make a muscle', '<b>Myofilaments</b>: actin and myosin proteins, arranged in repeating <b>sarcomeres</b>; their interaction produces contraction'])}
  <h4>Fibre types</h4>
  ${tbl(['Type', 'Speed', 'Force', 'Fatigue resistance', 'Used for'], [['I (slow-twitch)', 'Slow, sustained', 'Low', 'High', 'Posture, long-distance running'], ['IIa (fast-twitch)', 'Fast', 'Medium', 'Moderate', 'Middle distance, repeated sprints'], ['IIx (fast-twitch)', 'Very fast, powerful', 'High', 'Low', 'Sprinting, jumping, lifting']])}
  <h4>Motor neurons</h4>
  ${ul(['The largest neurons in the spinal cord, up to a metre long', 'Release only <b>acetylcholine (ACh)</b>', 'ACh excites muscle fibres, which fire their own action potentials; Na⁺ and Ca²⁺ entry lets actin and myosin contract', 'The <b>neuromuscular junction</b> is the synapse between neuron and muscle: bigger than a neuron-to-neuron synapse, with many per motor neuron'])}
  <p><button class="chip" data-nt="acetylcholine">See acetylcholine in the Synapse lab</button></p>` },
{ id: 'mc-proprio', t: 'Proprioception', s: 'Muscle spindles and Golgi tendon organs',
  body: `<p>Proprioception is sensing your body’s position and movement. Like touch, it relies on stretch-sensitive ion channels.</p>
  ${tbl(['Receptor', 'Monitors', 'Details'], [['Muscle spindle: primary endings', 'Muscle length (changing)', 'Respond fast, to the velocity of stretch'], ['Muscle spindle: secondary endings', 'Muscle length (held)', 'Respond slowly, to static stretch'], ['Golgi tendon organ', 'Muscle tension (force)', 'Protective: very strong tension inhibits the motor neurons, relaxing the muscle before it tears']])}
  ${key('Spindles = length. Golgi tendon organs = tension.')}` },
{ id: 'mc-spinal', t: 'Spinal reflexes and pattern generators', s: 'Stretch reflex, CPGs, Brown (1911)',
  show: [{ l: 'Spinal cord', hi: ['spinal'], view: 'back' }],
  body: `<h4>Stretch reflex</h4>
  ${chain(['A muscle is stretched (say, a weight lands in your hand)', 'Sensory neurons enter the spinal cord', 'They synapse <b>directly</b> on motor neurons, which contract the stretched muscle (biceps)', 'They also excite <b>inhibitory interneurons</b> that relax the antagonist (triceps): reciprocal inhibition'])}
  <h4>Central pattern generators (CPGs)</h4>
  ${ul(['Spinal circuits that produce rhythmic, repeating movement on their own', 'Need neither brain signals nor sensory feedback', 'Example: the alternating steps of walking'])}
  ${key('Brown (1911): cats still made rhythmic flexor–extensor patterns after brain and sensory input to the spinal cord were cut.')}`, study: 'brown' },
{ id: 'mc-m1', t: 'Primary motor cortex (M1)', s: 'Homunculus, direction tuning, plasticity',
  show: [{ l: 'Primary motor cortex', hi: ['motor'], view: 'left' }],
  body: `<h4>Motor homunculus</h4>
  ${ul(['Cortical territory matches how much precision a body part needs', 'Less precise parts (trunk, back) get few neurons', 'Dexterous parts (hands, lips, tongue) get a lot'])}
  <h4>How M1 neurons code movement</h4>
  <p>Each M1 neuron fires most for one <b>preferred direction</b> and less for directions further away (Georgopoulos et al., 1982). Similar tuning exists in the premotor cortex.</p>
  <h4>Plasticity</h4>
  ${ul(['Learning a skill increases the neural structure devoted to it', 'Activity can go down for simple repetitive tasks (more efficient coding)', 'Activity goes up for complex, highly refined skills (expanding representation)', 'Elbert et al. (1995), as framed in this unit: violinists had a larger motor cortex response, growing with years of playing'])}`, study: 'georgopoulos' },
{ id: 'mc-premotor', t: 'Premotor cortex and SMA', s: 'Testable figure: slide 34',
  show: [{ l: 'Premotor, SMA and M1 (side)', hi: ['premotor', 'sma', 'motor'], view: 'left' }, { l: 'SMA from the midline', hi: ['sma', 'motor'], view: 'medial' }],
  body: `${tbl(['', 'Premotor cortex', 'Supplementary motor area (SMA)'], [['Plans movement based on…', '<b>External</b> stimuli', '<b>Internal</b> goals'], ['Strongest links', 'Parietal lobe (the senses)', 'Medial frontal cortex (goals)'], ['Special feature', 'Mirror neurons: fire when doing and when watching an action', 'Active during mental rehearsal, even with no movement'], ['Examples', 'Ducking a threat, reaching for food', 'Deciding to get out of bed, a memorized piano piece'], ['Where (slide 34)', 'Outer (lateral) surface, in front of M1', 'Top and inner (medial) surface, in front of M1']])}
  ${key('Slide 34 shows a side view with premotor cortex and SMA in front of M1, and a midline view showing the SMA on the inner surface.')}` },
{ id: 'mc-bg', t: 'Basal ganglia', s: 'Testable figure: slide 36 (top)',
  show: [{ l: 'Basal ganglia and loops', hi: ['caudate', 'putamen', 'pallidus', 'stn', 'thalamus', 'accumbens', 'snigra'], paths: ['basal'], view: 'left', zoom: 0.6 }],
  body: `<p>A group of subcortical nuclei for starting movements, generating the right force and selecting actions.</p>
  ${tbl(['Part', 'Includes', 'Role'], [['Dorsal striatum', 'Caudate and putamen', 'Starts movements and sets force; selects the intended program while suppressing competitors'], ['Ventral striatum', 'Nucleus accumbens and olfactory tubercle', 'Reward and motivation; reward learning and assigning value to actions'], ['Subthalamic nucleus', '—', 'Motor brake: suppresses unwanted movement'], ['Globus pallidus internal (GPi)', '—', 'The output regulator. <b>Inversely related to force</b>: more GPi activity inhibits thalamus and M1 (less force); less GPi activity releases them (more force)']])}
  <h4>Two routes to GPi</h4>
  ${tbl(['', 'Direct (go)', 'Indirect (stop)'], [['Route', 'Cortex → putamen → GPi', 'Cortex → putamen → GPe → STN → GPi'], ['Effect on GPi', 'Inhibits it', 'Excites it'], ['Result', 'More movement', 'Less movement']])}
  ${key('Slide 36 (top) is the anatomy: caudate, putamen, globus pallidus, subthalamic nucleus, thalamus, nucleus accumbens, olfactory tubercle, substantia nigra and VTA. Turn on the circuit to watch go (green) and stop (red).')}` },
{ id: 'mc-cb', t: 'Cerebellum', s: 'Four zones and what each controls',
  show: [{ l: 'Cerebellar zones (from behind)', hi: ['vermis', 'paravermis', 'latcb'], mode: 'func', view: 'back' }, { l: 'Flocculus (from below)', hi: ['flocculus', 'vermis'], mode: 'func', view: 'bottom' }],
  body: `${ul(['Coordinates muscles so they work together and movements are smooth', 'Corrects errors during a movement and keeps it precise', 'Maintains posture and balance', 'Has a <b>somatotopic</b> map: body regions are mapped onto its surface'])}
  ${tbl(['Zone', 'Controls'], [['Flocculus', 'Balance (vestibular input) and stable gaze'], ['Vermis', 'Midline muscles of trunk and face; upright posture when standing and walking; saccadic eye movements'], ['Paravermis', 'Distal limbs (arms, legs, hands, feet, digits): smooth movement and error correction'], ['Lateral hemispheres', 'Timing and coordination of complex voluntary movements; linked with premotor and prefrontal cortex for planning']])}
  ${key('Work outward from the middle: vermis (trunk) → paravermis (limbs) → lateral (planning). Flocculus = balance and gaze.')}` },
{ id: 'mc-ppc', t: 'Posterior parietal cortex', s: 'From sensing to acting',
  show: [{ l: 'PPC and motor areas', hi: ['ppc', 'premotor', 'somato'], view: 'left' }],
  body: `${ul(['Combines visual, touch and body-position input for moving through space', 'Translates sensory information into motor plans: works out how to act on what you perceive', 'Encodes motor intentions, linking actions to goals'])}` }
],
studies: [
{ id: 'brown', who: 'Brown (1911)', t: 'Walking without a brain', topic: 'mc-spinal',
  q: 'Can the spinal cord make rhythmic movement without input from the brain or the senses?',
  method: 'In cats, the nerves carrying brain commands and sensory feedback to the spinal pattern circuits were cut; the cats were tested on a treadmill.',
  iv: 'Spinal cord nerves surgically cut (brain and sensory input removed).', dv: 'Recorded activity of motor neurons to extensors (straighten a joint) and flexors (bend a joint).',
  res: ['Normal, rhythmic, alternating contractions of flexors and extensors'],
  concl: 'The spinal cord has its own circuits, central pattern generators, that produce rhythmic movement without the brain or the senses.',
  fig: [{ k: 'line', y: 'Motor neuron activity', x: 'Time', xt: ['', '', '', '', '', '', '', ''], series: [{ n: 'Flexors', v: [0.8, 0.15, 0.8, 0.15, 0.8, 0.15, 0.8, 0.15] }, { n: 'Extensors', v: [0.15, 0.75, 0.15, 0.75, 0.15, 0.75, 0.15, 0.75] }] }],
  figNote: 'Flexor and extensor bursts take turns, the signature of a pattern generator.',
  show: { hi: ['spinal'], view: 'back' } },
{ id: 'georgopoulos', who: 'Georgopoulos et al. (1982)', t: 'Direction tuning in M1', topic: 'mc-m1',
  q: 'How do M1 neurons code movement?',
  method: 'Monkeys moved a lever from the centre toward lights arranged in a circle, then back.',
  iv: 'Direction of the movement.', dv: 'Firing of single M1 neurons (single-cell recording).',
  res: ['Each neuron had a tuning curve', 'Firing peaked at one preferred direction and fell off for other directions'],
  concl: 'M1 neurons are directionally tuned. The same kind of coding was later found in other motor areas, including premotor cortex.',
  fig: [{ k: 'line', y: 'Firing rate', x: 'Movement direction', xt: ['−180°', '−90°', 'preferred', '+90°', '+180°'], series: [{ n: 'One M1 neuron', v: [0.1, 0.4, 0.9, 0.42, 0.12] }] }],
  show: { hi: ['motor'], view: 'left' } },
{ id: 'elbert-m1', who: 'Elbert et al. (1995)', t: 'Violinists’ motor cortex (as framed in Unit 2.2)', topic: 'mc-m1',
  q: 'Is the organization of the primary motor cortex malleable?',
  method: 'Thumb and fingers were stimulated in violin players and non-musicians while brain activity was recorded with MEG.',
  iv: 'Violin players vs non-musicians (and years of playing).', dv: 'MEG activity in the motor cortex.',
  res: ['Violin players showed more activity', 'The response grew with the number of years as a musician'],
  concl: 'Experience reshapes how the cortex is organized. The same study appears in Unit 2.1 framed around S1: know it both ways.',
  fig: [{ k: 'bar', y: 'Cortical response', bars: [['Non-musicians', 0.38], ['Violinists', 0.82]] }],
  show: { hi: ['motor', 'somato'], view: 'left' } }
],
figs: [
{ t: 'Slide 34: secondary motor regions', body: `<p>A side view and a midline view of the brain. Know where each sits relative to M1 and what it does:</p>${ul(['Premotor cortex: lateral, in front of M1; plans movement from external stimuli; mirror neurons', 'Supplementary motor area: top and medial surface, in front of M1; plans from internal goals; active in mental rehearsal'])}`,
  show: { l: 'Light up premotor, SMA and M1', hi: ['premotor', 'sma', 'motor'], view: 'left' }, topic: 'mc-premotor' },
{ t: 'Slide 36 (top): basal ganglia anatomy', body: `<p>A cut-away brain showing the basal ganglia (red) and related structures (blue). Be able to name:</p>${ul(['Caudate nucleus and putamen (dorsal striatum)', 'Globus pallidus', 'Nucleus accumbens and olfactory tubercle (ventral striatum), with the ventral pallidum', 'Related: thalamus, subthalamic nucleus, amygdala, substantia nigra, ventral tegmental area'])}`,
  show: { l: 'Light up the basal ganglia', hi: ['caudate', 'putamen', 'pallidus', 'accumbens', 'stn', 'thalamus', 'amygdala', 'snigra', 'vta'], view: 'left', zoom: 0.6 }, topic: 'mc-bg' }
],
quiz: [
['Keeping your balance on ice relies mostly on…', ['Open-loop control', 'Closed-loop control', 'A central pattern generator', 'The stretch reflex alone'], 1, 'Closed-loop control keeps adjusting using feedback, maximizing accuracy.', null],
['Which muscle fibre type is best for a marathon?', ['Type I', 'Type IIa', 'Type IIx', 'All equally'], 0, 'Type I (slow-twitch) fibres give low-force, fatigue-resistant contractions.', null],
['Motor neurons release which neurotransmitter at the neuromuscular junction?', ['Glutamate', 'Dopamine', 'Acetylcholine', 'GABA'], 2, 'Motor neurons release only ACh, which excites the muscle fibre.', 'spinal'],
['Golgi tendon organs mainly monitor…', ['Muscle length', 'Muscle tension', 'Joint angle', 'Skin stretch'], 1, 'Spindles sense length; Golgi tendon organs sense tension and can inhibit motor neurons to protect the muscle.', null],
['In the stretch reflex, the antagonist muscle relaxes because…', ['The brain sends a stop signal', 'Sensory neurons excite inhibitory interneurons', 'Golgi tendon organs fire', 'The muscle fatigues'], 1, 'Reciprocal inhibition: the sensory neuron excites interneurons that inhibit the antagonist’s motor neurons.', 'spinal'],
['Brown (1911) showed that rhythmic walking patterns can come from…', ['The cerebellum', 'Spinal central pattern generators', 'The premotor cortex', 'Muscle spindles'], 1, 'With brain and sensory input cut, the spinal cord still produced alternating flexor–extensor activity.', 'spinal'],
['Georgopoulos et al. (1982) found that each M1 neuron…', ['Codes one muscle', 'Fires most for a preferred direction', 'Fires only during rest', 'Codes force only'], 1, 'Tuning curves peaked at a preferred movement direction.', 'motor'],
['Mirror neurons were found in the…', ['Supplementary motor area', 'Premotor cortex', 'Cerebellar vermis', 'Subthalamic nucleus'], 1, 'Premotor neurons fire both when acting and when watching the same act.', 'premotor'],
['Which area is active when you only rehearse a movement in your head?', ['Premotor cortex', 'Supplementary motor area', 'Primary motor cortex', 'Paravermis'], 1, 'The SMA plans from internal goals and is active in mental rehearsal.', 'sma'],
['The indirect pathway runs…', ['Cortex → putamen → GPi', 'Cortex → putamen → GPe → STN → GPi', 'Cortex → STN → putamen → thalamus', 'Thalamus → GPi → putamen'], 1, 'The indirect (stop) pathway excites GPi, which suppresses movement.', 'stn'],
['More activity in the GPi leads to…', ['More force', 'Less force', 'No change', 'Faster reflexes'], 1, 'GPi is inversely related to force: it inhibits the thalamus and M1.', 'pallidus'],
['Damage to which cerebellar zone mainly disrupts trunk posture?', ['Lateral hemispheres', 'Paravermis', 'Vermis', 'Flocculus'], 2, 'The vermis controls midline (trunk and face) muscles and upright posture.', 'vermis']
],
loc: ['motor', 'premotor', 'sma', 'ppc', 'vermis', 'putamen'] },

/* =================================================================== 2.3 */
{ id: 'u23', code: '2.3', name: 'Emotion', blurb: 'What emotions are, the limbic system and the amygdala’s two roads, the cortex beyond it, and how stress works.',
topics: [
{ id: 'em-what', t: 'What is an emotion?', s: 'Dimensions, Plutchik, two-factor theory',
  body: `<p class="role">An emotion is a mostly automatic internal state, with a physiological response, toward an object or situation.</p>
  <h4>Two dimensions</h4>
  ${ul(['Arousal: arousing vs calm', 'Valence: pleasant vs unpleasant'])}
  <h4>Plutchik’s wheel</h4>
  <p>Eight core emotions in four opposite pairs:</p>
  ${tbl(['', ''], [['Joy', 'Sadness'], ['Affection (trust)', 'Disgust'], ['Anger', 'Fear'], ['Expectation (anticipation)', 'Surprise']])}
  ${ul(['Emotions vary in intensity', 'Other emotions are thought to be blends of the core ones', 'They show in behaviour, especially facial expressions'])}
  <h4>Feelings are internal states that…</h4>
  ${ul(['Show up as behaviour (hugging, lashing out)', 'Are shaped by cognition (memory, attention)', 'Change the body (heart rate, sweating)'])}
  <h4>Two-factor theory</h4>
  <p>An emotion comes from <b>physiological arousal</b> plus a <b>cognitive interpretation</b> of the situation. A racing heart could be read as fear on a cliff or as attraction on a date.</p>` },
{ id: 'em-species', t: 'Emotions across species', s: 'Faces as fast communication',
  body: `${ul(['Core emotions appear in other species too', 'Primates make grimaces, tense mouths and play faces', 'Rats make ultrasonic calls that resemble laughter, and have facial expressions'])}
  <h4>Why: quick communication</h4>
  ${ul(['Helps cooperation and mating', 'Warns of predators', 'Signals food sources; disgust at food warns of toxins'])}
  <p>Humans judge others quickly from faces because the face is highly visible and processed fast.</p>` },
{ id: 'em-limbic', t: 'The limbic system', s: 'Testable figure: slide 13',
  show: [{ l: 'Limbic structures', hi: ['hypothalamus', 'thalamus', 'cingulate', 'hippocampus', 'fornix', 'mammillary', 'amygdala'], paths: ['papez'], view: 'medial', zoom: 0.75 }],
  body: `${tbl(['Structure', 'Role in emotion'], [
    ['Hypothalamus', 'Autonomic and hormonal side of emotion: heart rate, arousal, stress hormones'],
    ['Thalamus', 'Relay between subcortical and cortical emotion areas; links memory and emotion'],
    ['Cingulate cortex', 'Joins emotional experience to attention and decisions, turning feelings into purposeful behaviour'],
    ['Hippocampus', 'Memory and context: where and when an emotional event happened'],
    ['Fornix', 'Fibre tract from the hippocampus to the hypothalamus (mammillary bodies)'],
    ['Amygdala', 'Detects emotionally salient stimuli (intensely threatening or rewarding); coordinates behavioural, autonomic and hormonal responses; links sensations to arousal; attaches emotion to memories']])}
  ${key('Slide 13 highlights the amygdala inside a midline cut-away that also labels the fornix, mammillary body, mammillothalamic tract, anterior thalamus, cingulate gyrus, hippocampus, parahippocampal gyrus, olfactory bulb and basal forebrain.')}` },
{ id: 'em-amyg', t: 'The amygdala: nuclei and two roads', s: 'Lateral in, central out; low vs high road',
  show: [{ l: 'Low and high roads', hi: ['amygdala', 'thalamus', 'hippocampus', 'hypothalamus'], paths: ['fear'], view: 'left', zoom: 0.65 }],
  body: `${tbl(['Nucleus', 'Role'], [['Lateral nucleus', 'Main <b>input</b>, first to activate. Links stimuli with aversive events. Gets bottom-up and top-down information.'], ['Central nucleus', 'Main <b>output</b>, last to activate. Drives three responses: behaviour (freezing; fast), autonomic (heart rate up) and hormonal (cortisol; slow, long-lasting).']])}
  ${tbl(['', 'Low road', 'High road'], [['Route', 'Thalamus → amygdala', 'Cortex and hippocampus → amygdala'], ['Processing', 'Bottom-up', 'Top-down'], ['Speed and detail', 'Immediate, crude; fight-or-flight', 'Slower, detailed, memory-informed, conscious']])}
  ${key('You jump at a stick that looks like a snake (low road), then relax once the cortex identifies it (high road).')}`, study: 'ledoux' },
{ id: 'em-cortex', t: 'Regions beyond the limbic system', s: 'Testable figure: slide 24',
  show: [{ l: 'Emotion areas beyond the limbic system', hi: ['acc', 'insula', 'dlpfc', 'ofc', 'vmpfc'], view: 'medial' }, { l: 'Insula and OFC (side, exploded)', hi: ['insula', 'ofc', 'dlpfc'], view: 'left', explode: 0.7 }],
  body: `${tbl(['Region', 'Role'], [
    ['Insula', 'Monitors internal body states (interoception); creates the felt part of emotion; ties body sensations to emotional awareness; strongly tied to disgust'],
    ['Anterior cingulate cortex (ACC)', 'Integrates emotion, attention and motivation; detects emotional conflict and regulates behaviour; links feeling to action; active in social and moral emotions'],
    ['Prefrontal cortex', 'Appraisal (what does this mean?); regulates or suppresses inappropriate reactions; emotion-guided decisions'],
    ['Orbitofrontal cortex (OFC)', 'Reward and punishment value of stimuli; regret'],
    ['Ventromedial PFC (vmPFC)', 'Self-referential processing: understanding your own emotions (self-reflection) and others’ (empathy)'],
    ['Basal ganglia', 'Reward, motivation and goal-directed emotion; reinforces pleasurable and socially rewarding experiences']])}
  ${key('Slide 24 colours the prefrontal parts: dorsolateral, orbitofrontal, anterior cingulate, medial and ventromedial. Know where each sits and what it adds to emotion.')}` },
{ id: 'em-stress', t: 'Stress and allostasis', s: 'Costs, childhood stress, risk and protection',
  body: `<p class="role">Stress is a physical and psychological state of tension in response to demands or threats.</p>
  ${chain(['A stressful event', 'Activates the stress-processing system', 'Produces an acute stress response'])}
  <p><b>Allostasis</b> is the body adjusting its physiology to stay balanced under a stressor. It has costs: energy use, tissue wear and more vulnerability to illness.</p>
  <h4>Childhood stress</h4>
  ${tbl(['Medical consequences', 'Lasting effects'], [['More reactive adrenal (stress) system', 'Impaired brain development, especially PFC, hippocampus and amygdala'], ['Worse asthma symptoms', 'Impaired cognition: attention, memory, executive function'], ['Weaker anti-inflammatory gene expression', 'Poorer emotion regulation and lower lifetime achievement']])}
  <h4>Risk and protective factors</h4>
  ${tbl(['Risk factors', 'Protective factors'], [['Psychological: depression, anxiety', 'Resilience, coping skills, sense of purpose, optimism'], ['Social: isolation, conflict, little support', 'Strong support networks, meaningful relationships, community'], ['Lifestyle: poor sleep, inactivity, poor diet', 'Exercise, good sleep, healthy eating'], ['Environment: high-stress job, money worries, chronic illness', 'Job satisfaction, financial stability']])}` },
{ id: 'em-sam-hpa', t: 'The stress response: two systems', s: 'Adrenal medulla vs adrenal cortex (HPA)',
  show: [{ l: 'Stress circuits', hi: ['hypothalamus', 'pituitary', 'medulla', 'spinal', 'hippocampus'], paths: ['stress'], view: 'left' }],
  body: `${tbl(['', 'Adrenal medulla route', 'Adrenal cortex route (HPA axis)'], [
    ['Hormones', 'Epinephrine and norepinephrine', 'Cortisol'],
    ['Job', 'Prepare the body for action', 'Sustain the response and manage prolonged stress'],
    ['System', 'Sympathetic nervous system', 'Hypothalamic–pituitary–adrenal axis'],
    ['Route', 'Hypothalamus → brainstem → adrenal medulla', 'Hypothalamus → anterior pituitary → adrenal cortex'],
    ['Timing', 'Fast: seconds to minutes', 'Slow: minutes to hours'],
    ['Effects', 'Heart rate, breathing, blood pressure and blood glucose up', 'Releases stored energy, suppresses immunity, keeps blood pressure high'],
    ['Off switch', '—', 'Negative feedback: cortisol turns the HPA axis down']])}
  ${key('Medulla = fast adrenaline (sympathetic). Cortex = slow cortisol (HPA, with negative feedback).')}`, study: 'levine' },
{ id: 'em-immune', t: 'Stress, immunity and oxytocin', s: 'Acute vs chronic',
  body: `${tbl(['', 'Acute stress', 'Chronic stress'], [
    ['Timeline', 'Minutes to hours', 'Weeks to years'],
    ['Cortisol', 'Rises quickly', 'Stays high, does not return to baseline'],
    ['Immune system', 'Temporarily suppressed: blood goes to muscles and brain, fewer antibodies, less white-cell activity', 'Chronically suppressed'],
    ['Outcome', 'Survival now beats fighting infection; energy saved for fight-or-flight', 'More infections, slower wound healing, more inflammation and autoimmune-type symptoms']])}
  <h4>Oxytocin</h4>
  ${ul(['Released during chronic stress', 'Protective: counteracts some effects of cortisol', 'Encourages seeking social support, which lowers perceived stress and the body’s stress response'])}` }
],
studies: [
{ id: 'ledoux', who: 'LeDoux (1994)', t: 'Amygdala and conditioned fear', topic: 'em-amyg',
  q: 'Is the amygdala needed to produce a learned fear response?',
  method: 'Rats learned that a tone predicted an electric shock (fear conditioning). Then the amygdala was lesioned to see whether the fear response to the tone remained.',
  iv: 'Before vs after lesioning the amygdala.', dv: 'Freezing time and blood pressure in response to the tone.',
  res: ['After conditioning, the tone alone caused freezing and a rise in blood pressure', 'After the amygdala lesion, the fear response to the tone was gone'],
  concl: 'The amygdala is necessary for learned fear responses. Other work shows that lesioning it before conditioning stops new fear associations from forming.',
  fig: [{ k: 'bar', y: 'Freezing to the tone', bars: [['Before conditioning', 0.12], ['After conditioning', 0.85], ['After conditioning + lesion', 0.15]] }, { k: 'bar', y: 'Blood pressure rise to the tone', bars: [['Before conditioning', 0.12], ['After conditioning', 0.75], ['After conditioning + lesion', 0.14]] }],
  show: { hi: ['amygdala', 'thalamus'], paths: ['fear'], view: 'left', zoom: 0.65 } },
{ id: 'levine', who: 'Levine (1967)', t: 'Handling and stress resilience', topic: 'em-sam-hpa',
  q: 'How does early-life experience affect the adult stress response?',
  method: 'Rat pups were briefly handled or left undisturbed. As adults, their stress hormone was measured in a stressful new environment.',
  iv: 'Early handling: handled vs not handled.', dv: 'Plasma corticosterone (the rat’s cortisol).',
  res: ['Handled rats had lower stress hormone levels than unhandled rats'],
  concl: 'Brief early handling produced lasting stress resilience. Liu et al. (1997) showed why: the pups were protected when their mothers licked and groomed them more after handling. Early caregiving, not the stress itself, buffers the stress response.',
  fig: [{ k: 'bar', y: 'Corticosterone in a new place', bars: [['Not handled', 0.8], ['Handled', 0.42]] }],
  show: { hi: ['hypothalamus', 'pituitary'], paths: ['stress'], view: 'left' } },
{ id: 'liu', who: 'Liu et al. (1997)', t: 'Mothering is the key ingredient', topic: 'em-sam-hpa',
  q: 'What makes early handling protective?',
  method: 'Follow-up to Levine: compared rats whose mothers gave more or less licking and grooming.',
  iv: 'Amount of maternal licking and grooming.', dv: 'Stress hormone response in adulthood.',
  res: ['Pups that got more licking and grooming had a smaller stress hormone response as adults'],
  concl: 'Resilience depends on maternal care after the stressor, not on the stress itself.',
  fig: [{ k: 'bar', y: 'Adult stress hormone response', bars: [['Low licking/grooming', 0.78], ['High licking/grooming', 0.4]] }],
  show: { hi: ['hypothalamus', 'pituitary', 'hippocampus'], paths: ['stress'], view: 'left' } }
],
figs: [
{ t: 'Slide 13: the limbic system', body: `<p>A brain with the amygdala highlighted, and a midline cut-away of the limbic circuit. Know the amygdala’s jobs (detect salient stimuli, coordinate responses, link senses to arousal, tie emotion to memory) and the labelled parts: fornix, mammillary body, mammillothalamic tract, anterior thalamus, cingulate gyrus, hippocampus, parahippocampal gyrus, olfactory bulb and basal forebrain.</p>`,
  show: { l: 'Light up the limbic system', hi: ['amygdala', 'hippocampus', 'fornix', 'mammillary', 'thalamus', 'cingulate', 'olfactory', 'basalis', 'phc'], view: 'medial' }, topic: 'em-limbic' },
{ t: 'Slide 24: regions beyond the limbic system', body: `<p>Outside and inside views colour-coding the prefrontal parts: dorsolateral, orbitofrontal, anterior cingulate, medial and ventromedial. The ACC is the focus: emotion + attention + motivation, emotional conflict, linking feelings to action, social and moral emotions.</p>`,
  show: { l: 'Light up the prefrontal parts', hi: ['dlpfc', 'ofc', 'acc', 'pfc', 'vmpfc'], view: 'medial' }, topic: 'em-cortex' }
],
quiz: [
['Plutchik’s wheel pairs anger with…', ['Sadness', 'Fear', 'Disgust', 'Surprise'], 1, 'The opposite pairs are joy–sadness, affection–disgust, anger–fear and expectation–surprise.', null],
['According to two-factor theory, emotion comes from…', ['Facial feedback alone', 'Arousal plus a cognitive interpretation', 'The amygdala alone', 'Hormones alone'], 1, 'Physiological arousal + an interpretation of the situation.', null],
['Which amygdala nucleus is the main output?', ['Lateral nucleus', 'Central nucleus', 'Basal forebrain', 'Mammillary body'], 1, 'The lateral nucleus takes input; the central nucleus drives behavioural, autonomic and hormonal responses.', 'amygdala'],
['The “low road” to the amygdala runs from the…', ['Cortex', 'Hippocampus', 'Thalamus', 'Hypothalamus'], 2, 'Thalamus → amygdala: fast, bottom-up and crude.', 'thalamus'],
['In LeDoux (1994), lesioning the amygdala after conditioning…', ['Made freezing stronger', 'Removed the fear response to the tone', 'Had no effect', 'Only removed the blood pressure response'], 1, 'Both freezing and the blood pressure response to the tone disappeared.', 'amygdala'],
['Which region is most associated with disgust and interoception?', ['Insula', 'OFC', 'Fornix', 'vmPFC'], 0, 'The insula monitors body states and creates the felt part of emotion.', 'insula'],
['Self-reflection and empathy are linked to the…', ['dlPFC', 'vmPFC', 'Cerebellum', 'Thalamus'], 1, 'The vmPFC supports self-referential processing.', 'vmpfc'],
['Which stress route is fast and releases epinephrine?', ['HPA axis to the adrenal cortex', 'Sympathetic route to the adrenal medulla', 'Oxytocin release', 'Pituitary to the thyroid'], 1, 'Hypothalamus → brainstem → adrenal medulla, in seconds to minutes.', 'hypothalamus'],
['The HPA axis runs…', ['Hypothalamus → anterior pituitary → adrenal cortex', 'Hippocampus → posterior pituitary → adrenal medulla', 'Hypothalamus → brainstem → adrenal medulla', 'Amygdala → thalamus → adrenal cortex'], 0, 'It releases cortisol and is controlled by negative feedback.', 'pituitary'],
['In Levine (1967), handled rat pups later showed…', ['Higher stress hormone levels', 'Lower stress hormone levels', 'No difference', 'Smaller adrenal glands only'], 1, 'Early handling produced lower corticosterone in a stressful new environment.', null],
['Liu et al. (1997) found the protective factor was…', ['The handling stress itself', 'Maternal licking and grooming', 'Diet', 'Cage size'], 1, 'Early caregiving, not the stress, buffered the stress response.', null],
['Chronic stress tends to…', ['Boost antibody production', 'Speed wound healing', 'Keep cortisol high and suppress immunity', 'Lower inflammation'], 2, 'Chronically high cortisol suppresses immunity, slows healing and raises inflammation.', null]
],
loc: ['amygdala', 'hypothalamus', 'insula', 'cingulate', 'hippocampus', 'ofc'] },

/* =================================================================== 3.1 */
{ id: 'u31', code: '3.1', name: 'Learning and memory', blurb: 'Conditioning and prediction errors, the dopamine pathways, working memory, long-term memory systems and how memories are stored.',
topics: [
{ id: 'lm-intro', t: 'Learning, memory and two kinds of learning', s: 'Explicit vs implicit',
  body: `${ul(['<b>Learning</b>: acquiring new information', '<b>Memory</b>: storing and retrieving what was learned'])}
  ${tbl(['', 'Explicit learning', 'Implicit learning'], [['How', 'Instruction, practice and feedback', 'Associations, through repeated pairings'], ['Awareness', 'Intentional and conscious', 'Unintentional and unconscious'], ['Includes', 'Rules and strategies', 'Repeated exposure to pairings'], ['Produces', 'Declarative memories', 'Nondeclarative memories']])}` },
{ id: 'lm-classical', t: 'Classical conditioning', s: 'US, UR, NS, CS, CR and the brain',
  show: [{ l: 'Conditioning circuit', hi: ['cerebellum', 'pons', 'hippocampus', 'amygdala', 'pfc'], view: 'left', zoom: 0.85 }],
  body: `<p>Implicit learning by pairing two stimuli again and again.</p>
  ${tbl(['Term', 'Meaning', 'Dog example'], [['Unconditioned stimulus (US)', 'Triggers a response with no learning', 'Food'], ['Unconditioned response (UR)', 'The natural response to the US', 'Salivating to food'], ['Neutral stimulus (NS)', 'No learned meaning, no response yet', 'A bell before training'], ['Conditioned stimulus (CS)', 'The former NS, now predicting the US', 'The bell after training'], ['Conditioned response (CR)', 'The response the CS now triggers', 'Salivating to the bell']])}
  <h4>Brain areas</h4>
  ${tbl(['Area', 'Role'], [['Cerebellum', 'Coordinates the learned motor response'], ['Brainstem', 'Connects the CS with motor and autonomic output'], ['Hippocampus', 'Encodes the context and relationships between stimuli'], ['Amygdala', 'Links neutral stimuli with emotional and fear responses'], ['Prefrontal cortex', 'Regulates attention and expectations during learning']])}
  ${key('After conditioning the bell predicts food. Learning is about prediction.')}` },
{ id: 'lm-operant', t: 'Operant conditioning and prediction error', s: 'Testable figure: slide 8',
  body: `<p>Implicit learning by trial and error: learning to <b>expect</b> the right <b>consequence</b> of an <b>action</b>.</p>
  ${ul(['You expect an outcome: leave at 8:00, make the 8:30 class', '<b>Prediction error</b> = expectation minus what actually happened: you arrive at 8:45, so you were off by 15 minutes', 'Over many repetitions your predictions improve: you learn to leave at 7:45'])}
  <div class="kfig" data-fig="lm-curve"></div>
  ${key('Slide 8: as trials go on, accuracy climbs toward a ceiling while prediction error falls toward zero. They are mirror images.')}
  <h4>Reinforcement and punishment</h4>
  ${tbl(['', 'Add a stimulus (positive)', 'Remove a stimulus (negative)'], [['Increase behaviour (reinforcement)', 'Positive reinforcement: praising a student for handing in work', 'Negative reinforcement: buckling up to stop the seatbelt beeping'], ['Decrease behaviour (punishment)', 'Positive punishment: a speeding ticket', 'Negative punishment: being benched for bad sportsmanship']])}
  ${key('Positive/negative = add or remove. Reinforcement/punishment = behaviour goes up or down.')}`, study: 'williams18' },
{ id: 'lm-dopamine', t: 'Dopamine pathways in learning', s: 'Testable figure: slide 20',
  show: [{ l: 'Mesolimbic and mesocortical pathways', hi: ['vta', 'accumbens', 'acc', 'dlpfc', 'ofc'], paths: ['dopamine'], view: 'medial' }],
  body: `${tbl(['Pathway', 'Route', 'Role'], [['Mesolimbic', 'VTA → nucleus accumbens', 'Computes and sends prediction errors that drive learning'], ['Mesocortical', 'VTA → prefrontal cortex', 'Modulates cognitive control, working memory and goal-directed behaviour']])}
  <p>The two interact: the VTA gets feedback from both the accumbens and the PFC, and each changes VTA activity.</p>
  ${tbl(['Region', 'Role in operant learning'], [['Nucleus accumbens', 'Reinforces actions with good outcomes, steers away from bad ones; updates expectations from prediction errors'], ['Anterior cingulate cortex', 'Monitors prediction errors to adjust behaviour'], ['Dorsolateral PFC', 'Holds rules and goals that guide action selection'], ['Orbitofrontal cortex', 'Represents the value of an expected action']])}
  ${key('Slide 20 shows the frontal lobe, basal ganglia and thalamus, plus the PFC parts coloured: dorsolateral, orbitofrontal, anterior cingulate.')}` },
{ id: 'lm-wm', t: 'Working memory', s: 'Items vs chunks, the dlPFC',
  show: [{ l: 'dlPFC and V1', hi: ['dlpfc', 'visual'], paths: ['dopamine'], view: 'left' }],
  body: `<p class="role">Working memory is the capacity to hold and manipulate a small amount of information for a short time.</p>
  ${ul(['Lasts seconds without active rehearsal', 'Limited capacity, though the exact limit is debated'])}
  ${tbl(['Estimate', 'Limit', 'Unit'], [['Miller (1956)', '7 ± 2', 'Items: single elementary units, like individual digits'], ['Cowan (2001)', '3 to 4', 'Chunks: groups of units, like a phone number split into parts']])}
  ${ul(['Long-term knowledge expands capacity: a chess expert chunks a whole board position instead of single pieces', 'What counts as an item is debated: in “6 × 3”, are there two items (6, 3), three (adding the operation), or more (the goal)?'])}
  <h4>The dorsolateral PFC</h4>
  ${ul(['Long thought to be the seat of working memory', 'Gets dopamine from the mesocortical pathway', 'Activity rises with the number of items held', 'And with harder manipulation: “3 + 4” is easy, rearranging the letters of STOP into POTS, TOPS and SPOT is harder'])}
  ${key('Harrison and Tong (2009) changed the story: the dlPFC drives working memory, but the content itself is held in sensory cortex.')}`, study: 'harrison' },
{ id: 'lm-ltm', t: 'Long-term memory and its types', s: 'Declarative vs nondeclarative',
  show: [{ l: 'Memory systems', hi: ['hippocampus', 'amygdala', 'putamen', 'cerebellum', 'prc', 'phc'], view: 'left' }],
  body: `<p class="role">Long-term memory stores information and experiences for hours to a lifetime. It involves familiarity and recollection.</p>
  ${tbl(['Process', 'What it means'], [['Encoding', 'Turning information into a memory trace'], ['Storage', 'Keeping and preserving it'], ['Retrieval', 'Getting facts and events back out']])}
  ${tbl(['Type', 'Subtype', 'Example'], [['<b>Declarative (explicit)</b>: conscious, you can describe it', 'Episodic: personal events tied to a time and place', 'Your last birthday dinner'], ['', 'Semantic: general facts and meanings, not tied to a context', 'Paris is the capital of France'], ['<b>Nondeclarative (implicit)</b>: shown by performance', 'Procedural: motor skills, habits, actions', 'How to swing a bat'], ['', 'Emotional: an emotional response to a trigger', 'PTSD reactions to a reminder']])}` },
{ id: 'lm-mtl', t: 'The medial temporal lobe', s: 'Hippocampus, perirhinal, parahippocampal',
  show: [{ l: 'Medial temporal lobe (from below)', hi: ['hippocampus', 'prc', 'phc', 'amygdala'], view: 'bottom' }],
  body: `${tbl(['Region', 'Role in declarative memory'], [['Hippocampus', 'Encoding and retrieving memories; builds a spatial map (Morris, 1982)'], ['Perirhinal cortex', 'A sense of familiarity for things'], ['Parahippocampal cortex', 'Processing the context of a memory']])}
  ${key('Zola-Morgan et al. (1993): the more of this network is damaged, the worse memory gets. Memory is a network, not just the hippocampus.')}`, study: 'morris' },
{ id: 'lm-storage', t: 'How memories are stored', s: 'Neuroplasticity',
  body: `<p>Long-term storage depends on <b>neuroplasticity</b>: the brain reorganizing its structural and functional connections.</p>
  ${tbl(['Mechanism', 'What changes'], [['Long-term potentiation / depression (LTP / LTD)', 'Synapses get stronger / weaker: more or less transmitter released; more or fewer, or more or less sensitive, postsynaptic receptors'], ['Synaptogenesis', 'New useful synapses form, useless ones are pruned, and some are rewired into useful ones'], ['Glial plasticity', 'The number and function of glial cells change'], ['Adult neurogenesis', 'New neurons and connections form']])}` },
{ id: 'lm-ltp', t: 'LTP step by step', s: 'Testable figure: slide 40',
  body: `<p>Long-term potentiation depends on glutamate and its two receptors:</p>
  ${tbl(['Player', 'What it does'], [['Glutamate', 'The main excitatory transmitter'], ['AMPA receptor', 'Glutamate receptor that lets Na⁺ in'], ['NMDA receptor', 'Glutamate receptor that lets Ca²⁺ in, but only once its Mg²⁺ plug is removed']])}
  <div class="kltp"></div>
  ${key('NMDA is a coincidence detector: it needs glutamate AND a depolarized cell (about −35 mV) at the same time.')}
  <p><button class="chip" data-nt="glutamate">See glutamate in the Synapse lab</button></p>` },
{ id: 'lm-where', t: 'Where memories are stored', s: 'Reactivating perception',
  show: [{ l: 'Visual and auditory association cortex', hi: ['v2', 'a2'], view: 'left' }],
  body: `<p>Remembering something re-runs part of the brain activity you had when you first perceived it. Recalling a sound reactivates auditory association cortex; recalling a picture reactivates visual association cortex.</p>
  ${key('Memory is stored and retrieved by reactivating perceptual networks (Wheeler et al., 2000).')}`, study: 'wheeler' }
],
studies: [
{ id: 'williams18', who: 'Williams et al. (2018)', t: 'Prediction errors shrink as we learn', topic: 'lm-operant',
  q: 'Do neural prediction-error signals reflect learning?',
  method: 'Non-medical students saw many patient cases, each with 10 pieces of information, and chose “liver disease” or “not liver disease”. Feedback after each choice let them learn which information mattered.',
  iv: 'Time in training: early vs late.', dv: 'Accuracy (percent correct), and prediction errors measured with EEG.',
  res: ['Accuracy rose: with no prior experience, people learned to diagnose in about 30 minutes', 'Prediction errors were smaller late in learning than early'],
  concl: 'Prediction errors track whether we have learned. They depend on expecting a specific outcome: if you are confident you are right and you are right, there is no error; the same is true if you are confident you are wrong and you are wrong. The signal is thought to reflect dopamine reaching the anterior cingulate cortex.',
  fig: [{ k: 'bar', y: 'Accuracy', bars: [['Early', 0.45], ['Late', 0.85]] }, { k: 'bar', y: 'Prediction error (EEG)', bars: [['Early', 0.8], ['Late', 0.35]] }],
  show: { hi: ['acc', 'vta'], paths: ['dopamine'], view: 'medial' } },
{ id: 'harrison', who: 'Harrison and Tong (2009)', t: 'Where working memory content lives', topic: 'lm-wm',
  q: 'Does the dlPFC’s high activity during a memory delay mean it stores the remembered content?',
  method: 'People saw an oriented grating, waited through a delay, then judged whether a new grating matched it. fMRI was analysed for overall activity and with MVPA, machine learning that reads out activity patterns.',
  iv: 'Which orientation was being remembered.', dv: 'fMRI activity and activity patterns in the dlPFC and V1.',
  res: ['Overall activity during the delay was high in the dlPFC but not in V1', 'Patterns that revealed the remembered orientation were found in V1, not the dlPFC'],
  concl: 'The dlPFC does not store working-memory content. The content is held in sensory areas such as V1, and the dlPFC provides top-down activation that keeps them going.',
  fig: [{ k: 'bar', y: 'Overall delay activity', bars: [['dlPFC', 0.8], ['V1', 0.22]] }, { k: 'bar', y: 'Can MVPA read the orientation?', bars: [['dlPFC', 0.18], ['V1', 0.78]] }],
  figNote: 'The two panels swap: more activity in the dlPFC, but the information is in V1.',
  show: { hi: ['dlpfc', 'visual'], view: 'left' } },
{ id: 'morris', who: 'Morris (1982)', t: 'The water maze', topic: 'lm-mtl',
  q: 'Does the hippocampus code memory for spatial locations?',
  method: 'Rats swam in a pool to find a hidden platform. Room cues (windows, door) were the only guides. Starting points varied, so rats had to use the cues to orient.',
  iv: 'Hippocampal lesion vs no lesion; same vs new starting location on each trial.', dv: 'Time to reach the platform after training.',
  res: ['Intact rats found the platform quickly from the same or a new start', 'Lesioned rats were slow and searched randomly from new starts', 'Lesioned rats could still find it from the same start each time'],
  concl: 'The hippocampus builds a spatial map of the environment.',
  fig: [{ k: 'gbar', y: 'Time to find the platform', groups: ['No lesion', 'Hippocampal lesion'], series: ['Same start', 'New start'], v: [[0.22, 0.26], [0.34, 0.86]] }],
  show: { hi: ['hippocampus'], view: 'left', zoom: 0.65 } },
{ id: 'zola', who: 'Zola-Morgan et al. (1993)', t: 'Memory is a network', topic: 'lm-mtl',
  q: 'How do the parts of the medial temporal lobe each contribute to declarative memory?',
  method: 'Monkeys first learned that food was hidden under an object. Then they saw the old object and a new one, with food now under the new one; picking the old object gave nothing.',
  iv: 'No lesion (N); hippocampus + parahippocampal cortex lesion (HP); hippocampus + parahippocampal + perirhinal lesion (HPP).', dv: 'Accuracy at choosing the new object.',
  res: ['Memory got worse as more regions were removed: N > HP > HPP'],
  concl: 'The hippocampus is needed, and so are the surrounding regions and its connections. Declarative memory is a network.',
  fig: [{ k: 'bar', y: 'Accuracy choosing the new object', bars: [['N (no lesion)', 0.88], ['HP', 0.62], ['HPP', 0.42]] }],
  show: { hi: ['hippocampus', 'phc', 'prc'], view: 'bottom' } },
{ id: 'wheeler', who: 'Wheeler et al. (2000)', t: 'Remembering re-runs perception', topic: 'lm-where',
  q: 'Where are memories stored?',
  method: 'People learned sounds or pictures, each with a written label (such as “bell”). Then, in the scanner, they did a perception test (items shown again) and a memory test (only the label shown; they said whether it had been a sound or a picture).',
  iv: 'Perception vs memory retrieval; sound vs picture items.', dv: 'fMRI activity.',
  res: ['Retrieval reactivated the association cortex matching the item’s modality', 'The reactivated regions were a subset of those active during perception'],
  concl: 'Memories are stored and retrieved by reactivating perceptual networks.',
  fig: [{ k: 'gbar', y: 'Activity during retrieval', groups: ['Visual assoc. cortex', 'Auditory assoc. cortex'], series: ['Picture recalled', 'Sound recalled'], v: [[0.8, 0.25], [0.24, 0.76]] }],
  show: { hi: ['v2', 'a2'], view: 'left' } }
],
figs: [
{ t: 'Slide 8: learning curves', body: `<p>Two graphs over 100 trials. Accuracy rises quickly at first, then levels off near perfect. Prediction error starts high and falls toward zero. Be ready to explain why they mirror each other: as your predictions get better, the gap between expectation and outcome shrinks.</p><div class="kfig" data-fig="lm-curve"></div>`, topic: 'lm-operant' },
{ t: 'Slide 20: operant conditioning processes', body: `<p>A brain showing the frontal lobe, basal ganglia and thalamus, plus PFC parts coloured (dorsolateral, orbitofrontal, anterior cingulate). Know both dopamine pathways and what the accumbens, ACC, dlPFC and OFC each add.</p>`,
  show: { l: 'Light up the dopamine learning system', hi: ['vta', 'accumbens', 'acc', 'dlpfc', 'ofc'], paths: ['dopamine'], view: 'medial' }, topic: 'lm-dopamine' },
{ t: 'Slide 40: long-term potentiation (the parts discussed)', body: `<p>Four panels: normal transmission, LTP induction, enhanced transmission and an expanded synapse. Focus on what the lecture covered: glutamate, AMPA (Na⁺), NMDA (Ca²⁺) with its Mg²⁺ block, the −35 mV unblocking, more AMPA receptors, and the retrograde messenger.</p><div class="kltp"></div>`, topic: 'lm-ltp' }
],
quiz: [
['Explicit learning produces…', ['Nondeclarative memories', 'Declarative memories', 'Only procedural memories', 'Reflexes'], 1, 'Explicit (conscious) learning gives declarative memories; implicit learning gives nondeclarative ones.', null],
['After conditioning, the bell that makes a dog salivate is the…', ['Unconditioned stimulus', 'Neutral stimulus', 'Conditioned stimulus', 'Unconditioned response'], 2, 'The former neutral stimulus becomes the CS, and salivating to it is the CR.', null],
['In classical conditioning, which area links neutral stimuli with fear responses?', ['Cerebellum', 'Amygdala', 'Hippocampus', 'Brainstem'], 1, 'The amygdala attaches emotional and fear responses to stimuli.', 'amygdala'],
['Buckling your seatbelt to stop the beeping is…', ['Positive reinforcement', 'Negative reinforcement', 'Positive punishment', 'Negative punishment'], 1, 'Removing a stimulus (negative) increases the behaviour (reinforcement).', null],
['In Williams et al. (2018), what happened to prediction errors as people learned?', ['They grew', 'They shrank', 'They stayed the same', 'They vanished on the first trial'], 1, 'Smaller prediction errors late in learning, as accuracy rose.', 'acc'],
['The mesolimbic dopamine pathway runs from the VTA to the…', ['Prefrontal cortex', 'Nucleus accumbens', 'Hippocampus', 'Cerebellum'], 1, 'VTA → nucleus accumbens computes prediction errors. VTA → PFC is mesocortical.', 'accumbens'],
['Cowan (2001) estimated working memory at about…', ['7 ± 2 items', '3 to 4 chunks', '10 to 12 chunks', 'Unlimited'], 1, 'Miller said 7 ± 2 items; Cowan said 3 to 4 chunks.', null],
['Harrison and Tong (2009) found the remembered orientation could be decoded from…', ['The dlPFC', 'V1', 'The hippocampus', 'Nowhere'], 1, 'V1 held the pattern; the dlPFC was active but did not hold the content.', 'visual'],
['In the Morris water maze, hippocampal-lesioned rats were worst when…', ['They started from the same place each trial', 'They started from a new place each trial', 'The platform was visible', 'The water was warm'], 1, 'Without a spatial map, new starting points left them searching randomly.', 'hippocampus'],
['Which region gives a sense of familiarity?', ['Perirhinal cortex', 'Parahippocampal cortex', 'Fornix', 'Cerebellum'], 0, 'Perirhinal = familiarity; parahippocampal = context; hippocampus = encoding and retrieval.', 'prc'],
['What removes the Mg²⁺ block from NMDA receptors?', ['GABA binding', 'Depolarization to about −35 mV', 'Hyperpolarization', 'Dopamine'], 1, 'Strong AMPA-driven depolarization pushes out the Mg²⁺ so Ca²⁺ can enter.', null],
['Wheeler et al. (2000) showed memory retrieval…', ['Uses only the hippocampus', 'Reactivates modality-specific association cortex', 'Silences sensory cortex', 'Depends on the cerebellum'], 1, 'Recalling sounds reactivated auditory areas; pictures, visual areas.', 'a2']
],
loc: ['hippocampus', 'amygdala', 'dlpfc', 'accumbens', 'cerebellum', 'acc'] },

/* =================================================================== 3.2 */
{ id: 'u32', code: '3.2', name: 'Attention and executive control', blurb: 'Endogenous and exogenous attention, visual search, the three attention components, and how the brain decides when effort is worth it.',
topics: [
{ id: 'at-what', t: 'What attention is', s: 'Overt, covert, spotlight, endogenous, exogenous',
  body: `<p class="role">Attention is focusing on one or more internal or external stimuli to analyse them better.</p>
  ${tbl(['Term', 'Meaning'], [['Overt attention', 'Attending to what your senses are aimed at (looking right at it)'], ['Covert attention', 'Attending to something your senses are not aimed at (watching from the corner of your eye)'], ['Limits', 'It is hard to focus on more than one thing at a time'], ['Attentional spotlight', 'A metaphor: attend to relevant stimuli, ignore irrelevant ones']])}
  ${tbl(['', 'Endogenous', 'Exogenous'], [['Direction', 'Top-down, goal-driven', 'Bottom-up, stimulus-driven'], ['Control', 'Voluntary: you choose to attend', 'Involuntary: pulls attention away from your task'], ['Classic study', 'Posner et al. (1980)', 'Jonides (1981)']])}` },
{ id: 'at-endo', t: 'Endogenous attention', s: 'Posner cueing',
  body: `<p>An arrow tells you where a target will probably appear. When it is right, you respond faster; when it is wrong, slower. That shows you can deliberately move your spotlight before anything appears.</p>`, study: 'posner' },
{ id: 'at-exo', t: 'Exogenous attention and inhibition of return', s: 'Jonides (1981)',
  body: `<p>A sudden flash grabs attention automatically. Shortly after the flash, targets there are found faster. Wait a bit longer and the pattern flips: the flashed spot becomes slower.</p>
  ${key('Inhibition of return: we tend to neglect a place we have just attended. It nudges us to explore new places.')}`, study: 'jonides' },
{ id: 'at-search', t: 'Visual search', s: 'Testable figure: slide 15',
  body: `<p>Visual search is finding a target among distractors.</p>
  ${tbl(['', 'Pop-out search', 'Conjunction search'], [['Target', 'Differs by one unique feature (the only yellow item)', 'Has no unique feature, only a unique combination (the only green circle among green squares and yellow circles)'], ['Processing', 'Automatic, parallel', 'Effortful, serial'], ['More distractors?', 'Hardly slows you down', 'Slows you down steadily']])}
  <p><b>Feature search</b>: attending to different features of the same stimulus.</p>
  <div class="kfig" data-fig="at-search"></div>
  ${key('Slide 15: reaction time stays flat across set size for pop-out search but climbs for conjunction search.')}`, study: 'luck' },
{ id: 'at-comp', t: 'Three components of attention', s: 'Alerting, orienting, executive',
  body: `${tbl(['Component', 'Signal', 'What it does'], [['Alerting', '“When”', 'Switches you from rest into a prepared state. Only exists under endogenous control.'], ['Orienting', '“Where”', 'Moves attention to a location or sense, prioritizing the target and disengaging from the rest'], ['Executive', '“How”', 'Top-down control that keeps important information active and decides how mental resources are used (cognitive control)']])}` },
{ id: 'at-brain', t: 'Attention in the brain', s: 'Testable figures: slides 21 to 23',
  show: [{ l: 'Alerting (slide 21)', hi: ['pfc', 'ppc'], view: 'left' }, { l: 'Orienting (slide 22)', hi: ['vlpfc', 'tpj', 'ips'], paths: ['attention'], view: 'right' }, { l: 'Executive (slide 23)', hi: ['sma', 'acc', 'dlpfc'], view: 'medial' }],
  body: `${tbl(['Component', 'Region', 'Role'], [
    ['Alerting', 'Frontal cortex', 'Sustains the alert state; top-down readiness to respond'],
    ['', 'Parietal areas', 'Maintain vigilance; detect when a stimulus appears so orienting can start'],
    ['Orienting', 'Ventral frontal cortex', 'Disengages attention from the current focus'],
    ['', 'Temporoparietal junction', 'Reorients attention: exogenous, bottom-up, reflexive'],
    ['', 'Intraparietal sulcus', 'Directs and holds the spotlight on relevant locations, features and objects: endogenous, top-down, voluntary'],
    ['Executive', 'Pre-supplementary motor area', 'Target detection and awareness; sustained attention; preparing the response'],
    ['', 'Anterior cingulate cortex', 'Detects conflict; sustains attentional effort'],
    ['', 'Dorsolateral PFC', 'Keeps goal-relevant information active; resolves conflict']])}
  ${key('Use the three buttons above to light each component on the brain, the same way slides 21, 22 and 23 colour them.')}` },
{ id: 'at-ef', t: 'Executive functioning, control and effort', s: 'Should I exert effort?',
  body: `<p class="role">Executive functioning is a suite of high-level processes that take mental effort to plan, regulate and direct behaviour toward goals. They are recruited when effort is needed.</p>
  ${tbl(['', 'Cognitive control', 'Cognitive effort'], [['What', 'A signal of whether effort is needed; the mechanism that regulates and coordinates high-level processes', 'Actually engaging with a hard task by recruiting high-level processes'], ['Includes', 'Deciding: recruit executive functions, or rely on habits and associations?', 'Attention, working memory, inhibition, cognitive flexibility, planning, decision-making']])}
  <p>Try it: a bat and a ball cost $1.10 together, and the bat costs $1.00 more than the ball. The quick answer (10¢) is wrong; the ball costs 5¢. Getting it right means control noticing that effort is needed, then effort doing the work.</p>` },
{ id: 'at-systems', t: 'System 1 and System 2', s: 'Two modes of thinking',
  body: `${tbl(['System 1', 'System 2'], [['Fast, automatic, effortless', 'Slow, deliberate, effortful'], ['Associative, efficient', 'Analytical, laborious'], ['Innate, “animal”', 'Learned, “civilized”'], ['No voluntary control', 'Sense of agency and choice'], ['Uses associations and habits', 'Uses executive functions: reasoning, working memory']])}
  <p>Example: $100 for sure, or a 10% chance at $200? Easy, take the $100 (System 1). $100 for sure, or a 10% chance at $1,200? Now you have to calculate (the gamble is worth $120 on average), which calls on System 2.</p>`, study: 'williams19' },
{ id: 'at-evc', t: 'The law of least effort and EVC', s: 'Is it worth it? Hayden et al. (2011)',
  show: [{ l: 'Anterior cingulate cortex', hi: ['acc'], view: 'medial' }],
  body: `<h4>Effort draws on a limited resource</h4>
  ${ul(['<b>Law of least effort</b>: we value this resource, so we avoid spending it', 'We save energy for what we are motivated to do', 'System 1 handles most things; System 2 steps in only when it has to'])}
  <h4>Expected Value of Control (EVC) theory</h4>
  ${ul(['We run a cost–benefit calculation to decide whether to exert effort', 'Costs: money, time, the energy left in your day', 'Benefits: a paycheque, a good grade, praise, personal pride', 'Exactly what counts as a cost or benefit is still being worked out, and may be too varied to list'])}`, study: 'hayden' },
{ id: 'at-pfc', t: 'The prefrontal team', s: 'Testable figure: slide 51',
  show: [{ l: 'Prefrontal regions (side)', hi: ['dlpfc', 'vlpfc', 'ofc'], view: 'left' }, { l: 'Prefrontal regions (midline)', hi: ['acc', 'vmpfc'], view: 'medial' }],
  body: `${tbl(['Region', 'Executive role'], [['PFC in general', 'Goal setting and planning; sustained, selective attention'], ['Anterior cingulate (ACC)', 'Monitors for conflict and errors; signals that more control is needed'], ['Dorsolateral PFC (dlPFC)', 'Maintains and manipulates working memory; resolves conflict'], ['Ventrolateral PFC (vlPFC)', 'Inhibits a dominant but wrong response'], ['Ventromedial PFC (vmPFC)', 'Represents subjective value to guide choices; brings emotion into decisions'], ['Orbitofrontal cortex (OFC)', 'Evaluates the reward value of possible actions; updates expectations from outcomes']])}
  ${key('Slide 51 shows dlPFC, vlPFC and OFC on the side view, and ACC and vmPFC on the midline view.')}` }
],
studies: [
{ id: 'posner', who: 'Posner et al. (1980)', t: 'Cueing the spotlight', topic: 'at-endo',
  q: 'Can we deliberately direct our attention?',
  method: 'An arrow cue pointed left or right, then a target appeared on the left or right of the screen and people responded to it.',
  iv: 'Cue type: valid (pointed to the target’s side), invalid (pointed the wrong way) or neutral (no information).', dv: 'Reaction time.',
  res: ['Fastest with a valid cue, slowest with an invalid cue, neutral in between'],
  concl: 'Endogenous, goal-driven attention exists. Posner called it an “attentional spotlight”.',
  fig: [{ k: 'bar', y: 'Reaction time', bars: [['Valid', 0.35], ['Neutral', 0.55], ['Invalid', 0.8]] }],
  show: { hi: ['ips', 'dlpfc'], paths: ['attention'], view: 'left' } },
{ id: 'jonides', who: 'Jonides (1981)', t: 'Automatic capture and inhibition of return', topic: 'at-exo',
  q: 'Do we have an automatic attention-capturing mechanism?',
  method: 'A flash cue appeared, then a target, and people responded to the target.',
  iv: 'Delay between cue and target (about 50 to 300+ ms); whether the cue was valid or invalid.', dv: 'Reaction time.',
  res: ['At 50 to 200 ms, responses were faster for valid cues', 'At 300+ ms, the pattern reversed: valid became slower'],
  concl: 'Evidence for an automatic attention mechanism, and for inhibition of return: neglecting a place we just attended.',
  fig: [{ k: 'line', y: 'Reaction time', x: 'Cue–target delay (ms)', xt: ['50', '100', '200', '300', '400+'], series: [{ n: 'Valid', v: [0.32, 0.3, 0.38, 0.62, 0.66] }, { n: 'Invalid', v: [0.6, 0.62, 0.56, 0.42, 0.4] }] }],
  figNote: 'The lines cross: an early benefit for the cued spot turns into a cost (inhibition of return).',
  show: { hi: ['tpj', 'vlpfc'], paths: ['attention'], view: 'right' } },
{ id: 'luck', who: 'Luck et al. (1993)', t: 'A spotlight you can measure', topic: 'at-search',
  q: 'Does the attentional spotlight boost processing at specific locations in a cluttered scene?',
  method: 'Complex displays had one pop-out distractor and one pop-out target. A probe (“spotlight”) then flashed on either the target or the distractor, and people judged whether the stimulus was upright or upside down.',
  iv: 'Whether the probe landed on the target or the distractor.', dv: 'P1: a positive EEG deflection about 100 ms after a stimulus.',
  res: ['P1 was larger when the probe landed on the attended target'],
  concl: 'Spatial attention works even in complex scenes. A bigger P1 reflects attention boosting the target.',
  fig: [{ k: 'line', y: 'EEG voltage', x: 'Time after probe (ms)', xt: ['0', '50', '100', '150', '200'], series: [{ n: 'Probe on target', v: [0.3, 0.42, 0.85, 0.45, 0.32] }, { n: 'Probe on distractor', v: [0.3, 0.38, 0.6, 0.4, 0.31] }] }],
  figNote: 'The bump at about 100 ms is the P1. It is taller for the attended location.',
  show: { hi: ['visual', 'v2', 'ips'], view: 'back' } },
{ id: 'williams19', who: 'Williams et al. (2019)', t: 'Two systems, two brain signatures', topic: 'at-systems',
  q: 'Do effortless (System 1) and effortful (System 2) processing use different neural systems?',
  method: 'In the add-one task, people heard four digits and either repeated them or added one to each. Pupil size and EEG were recorded.',
  iv: 'Add-zero (repeat the digits) vs add-one (add 1 to each).', dv: 'Pupil size; EEG theta (prefrontal, linked to an engaged state) and alpha (parietal, linked to a calm state).',
  res: ['Pupils were larger in add-one', 'Parietal alpha was engaged in add-zero but not add-one', 'Prefrontal theta was engaged in add-one but not add-zero'],
  concl: 'System 1 and System 2 rely on separate neural systems: System 1 on lower-level parietal regions, System 2 on higher-level frontal regions.',
  fig: [{ k: 'bar', y: 'Pupil size', bars: [['Add-zero', 0.4], ['Add-one', 0.8]] }, { k: 'bar', y: 'Frontal theta', bars: [['Add-zero', 0.3], ['Add-one', 0.78]] }, { k: 'bar', y: 'Parietal alpha', bars: [['Add-zero', 0.75], ['Add-one', 0.3]] }],
  show: { hi: ['pfc', 'ppc'], view: 'left' } },
{ id: 'hayden', who: 'Hayden et al. (2011)', t: 'The ACC decides when to explore', topic: 'at-evc',
  q: 'What does the ACC code during decision making?',
  method: 'On each trial a monkey could stay at its current option for a shrinking reward (exploit), or give up reward for a while to travel to a new option with an unknown reward (explore).',
  iv: 'The monkey’s choice to explore or exploit.', dv: 'ACC activity, using extracellular recordings.',
  res: ['ACC activity rose with the likelihood that the monkey would make the effort to switch to a new patch'],
  concl: 'The ACC codes when to engage control to adapt behaviour: the expected payoff of exerting control and exploring. Human fMRI shows the same pattern, tracking the likelihood of exploring regardless of the final choice.',
  fig: [{ k: 'line', y: 'ACC activity', x: 'Trials spent in one patch', xt: ['1', '2', '3', '4', '5', 'leave'], series: [{ n: 'ACC firing', v: [0.2, 0.3, 0.42, 0.55, 0.7, 0.86] }] }],
  figNote: 'Activity builds while the reward shrinks; the monkey leaves once it is high.',
  show: { hi: ['acc'], view: 'medial' } }
],
figs: [
{ t: 'Slide 15: visual search', body: `<p>Two displays (find a yellow object; find a green circle) and a graph of reaction time against set size. Pop-out search stays flat; conjunction search climbs.</p><div class="kfig" data-fig="at-search"></div>`, topic: 'at-search' },
{ t: 'Slide 21: alerting', body: `<p>Frontal cortex (sustains the alert state, readiness to respond) and parietal areas (vigilance, detecting stimulus onset), shown on a midline and an outside view.</p>`, show: { l: 'Light up alerting', hi: ['pfc', 'ppc'], view: 'left' }, topic: 'at-brain' },
{ t: 'Slide 22: orienting', body: `<p>Ventral frontal cortex (disengage), temporoparietal junction (reorient, exogenous) and intraparietal sulcus (direct and hold the spotlight, endogenous).</p>`, show: { l: 'Light up orienting', hi: ['vlpfc', 'tpj', 'ips'], paths: ['attention'], view: 'right' }, topic: 'at-brain' },
{ t: 'Slide 23: executive', body: `<p>Pre-supplementary motor area (target detection, sustained attention, response preparation), ACC (conflict detection, sustained effort) and dorsolateral PFC (goal information, resolving conflict).</p>`, show: { l: 'Light up executive attention', hi: ['sma', 'acc', 'dlpfc'], view: 'medial' }, topic: 'at-brain' },
{ t: 'Slide 51: executive functioning', body: `<p>Side view with dlPFC, vlPFC and OFC; midline view with ACC and vmPFC. Know each region’s executive job.</p>`, show: { l: 'Light up the prefrontal team', hi: ['dlpfc', 'vlpfc', 'ofc', 'acc', 'vmpfc'], view: 'medial' }, topic: 'at-pfc' }
],
quiz: [
['Watching someone from the corner of your eye without looking at them is…', ['Overt attention', 'Covert attention', 'Inhibition of return', 'Alerting'], 1, 'Covert attention is attending to something your senses are not aimed at.', null],
['In Posner et al. (1980), reaction times were fastest with…', ['Invalid cues', 'Neutral cues', 'Valid cues', 'No target'], 2, 'Valid < neutral < invalid: evidence for endogenous attention.', 'ips'],
['In Jonides (1981), what happened at cue–target delays of 300+ ms?', ['Valid cues stayed faster', 'The valid advantage reversed', 'Responses stopped', 'Nothing changed'], 1, 'The reversal is inhibition of return.', null],
['Finding a green circle among green squares and yellow circles is…', ['Pop-out search', 'Conjunction search', 'Feature search', 'Overt attention'], 1, 'No single unique feature, only a unique combination: serial and effortful.', null],
['As set size grows, reaction time in pop-out search…', ['Rises steeply', 'Stays about the same', 'Falls', 'Doubles'], 1, 'Pop-out targets are processed in parallel.', null],
['In Luck et al. (1993), the P1 was larger when…', ['The probe landed on the distractor', 'The probe landed on the attended target', 'There was no probe', 'The display was blank'], 1, 'A bigger P1 at about 100 ms reflects attention boosting the target.', 'visual'],
['Which attention component is the “when” signal?', ['Alerting', 'Orienting', 'Executive', 'Inhibition'], 0, 'Alerting moves you from rest into readiness.', null],
['Reflexive, bottom-up reorienting is linked to the…', ['Intraparietal sulcus', 'Temporoparietal junction', 'Dorsolateral PFC', 'Cerebellum'], 1, 'TPJ = exogenous reorienting; IPS = endogenous orienting.', 'tpj'],
['Which region detects conflict and sustains attentional effort?', ['ACC', 'vmPFC', 'Insula', 'Hippocampus'], 0, 'The ACC flags conflict; the dlPFC resolves it.', 'acc'],
['In Williams et al. (2019), the add-one task increased…', ['Parietal alpha', 'Frontal theta and pupil size', 'Only reaction time', 'Nothing'], 1, 'System 2 recruited frontal theta and bigger pupils; System 1 (add-zero) recruited parietal alpha.', 'pfc'],
['Expected Value of Control theory says we exert effort when…', ['We are told to', 'Benefits outweigh costs', 'System 1 is tired', 'Dopamine is low'], 1, 'Effort follows a cost–benefit computation.', null],
['Inhibiting a dominant but incorrect response is the job of the…', ['vlPFC', 'OFC', 'vmPFC', 'PPC'], 0, 'The ventrolateral PFC inhibits the prepotent response.', 'vlpfc']
],
loc: ['dlpfc', 'tpj', 'ips', 'sma', 'ppc', 'vlpfc'] }
]};

/* shared figures used inside topic notes */
BL.C351.figs = {
  'lm-curve': [{ k: 'line', y: 'Accuracy', x: 'Trial', xt: ['0', '20', '40', '60', '80', '100'], series: [{ n: 'Accuracy', v: [0.12, 0.62, 0.82, 0.9, 0.93, 0.94] }] }, { k: 'line', y: 'Prediction error', x: 'Trial', xt: ['0', '20', '40', '60', '80', '100'], series: [{ n: 'Prediction error', v: [0.9, 0.36, 0.15, 0.07, 0.04, 0.03] }] }],
  'at-search': [{ k: 'line', y: 'Reaction time', x: 'Set size (number of items)', xt: ['4', '8', '12', '16'], series: [{ n: 'Conjunction', v: [0.32, 0.5, 0.68, 0.86] }, { n: 'Pop-out', v: [0.26, 0.27, 0.28, 0.29] }] }]
};
}
