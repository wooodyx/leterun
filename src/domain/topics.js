/* Temas: partidas de una ronda con sus palabras, sus frases (`topics` en phrases.js), su boss y, si los tiene, sus minijefes.
   Los nombres y los poderes están en i18n.js (`topics`). Las películas son historias originales por género, sin personajes de otros.
   group: sección del menú · biome: del que toma mapa y dificultad · land: paisaje (biomas/) · minis: dibujos `luchadores/minijefe-<id>.svg`
   Cada lista necesita palabras de los cuatro largos (s, m, l, b) y con iniciales variadas: lo comprueba la prueba. */
export const TOPICS = [
  { id: 'fisica', group: 'topics', biome: 1, land: 7, minis: [],
    es: `onda masa luz imán gas peso polo eje fase foco giro roce fuerza átomo fotón calor motor núcleo presión energía palanca
      prisma vector óptica resorte inercia órbita sonido quark voltio espejo láser péndulo medida neutrón impulso bobina
      gravedad electrón partícula velocidad distancia magnético molécula fricción densidad universo reacción cuántico rotación
      kilogramo hidrógeno aceleración relatividad temperatura electricidad termodinámica magnetismo gravitación superconductor
      interferencia resistencia oscilación laboratorio trayectoria incertidumbre equilibrio fotoeléctrico nanómetro viscosidad`,
    en: `wave mass gas atom pole axis lens heat spin volt beam ion force light photon motor energy lever prism vector optics spring
      inertia orbit sound quark mirror laser nucleus neutron impulse gravity electron particle velocity distance magnetic
      molecule friction density universe reaction rotation kilogram hydrogen acceleration relativity temperature electricity
      thermodynamics magnetism gravitation superconductor interference resistance oscillation laboratory trajectory
      uncertainty equilibrium nanometers viscosity` },
  { id: 'quimica', group: 'topics', biome: 1, land: 6, minis: [],
    es: `sal gas ion zinc oro cal base tubo agua olor yodo ácido átomo cobre enlace fósforo hierro litio mezcla níquel plomo reactor
      sodio vapor matraz probeta burbuja oxígeno helio cloro aleación carbono catión destilar elemento fórmula molécula polímero
      solución reacción mercurio aluminio nitrógeno hidrógeno catalizador compuesto disolvente electrólisis fermentación
      laboratorio bicarbonato evaporación oxidación precipitado combustión temperatura neutralizar inflamable radiactivo sustancias`,
    en: `salt gas ion zinc gold acid base tube lead iron atom copper bond lithium mixture nickel reactor sodium vapor flask bubble
      oxygen helium chlorine carbon element formula molecule polymer solution reaction mercury aluminum nitrogen hydrogen
      catalyst compound dissolve titanium electrolysis fermentation laboratory bicarbonate evaporation combustion precipitate
      temperature neutralize inflammable radioactive substances oxidation` },
  { id: 'historia', group: 'topics', biome: 1, land: 2, minis: [],
    es: `rey era mapa arco ley oro foro reina siglo imperio templo guerra corona escudo batalla museo faraón muralla nómada pueblo
      vikingo lanza códice ruinas tratado castillo dinastía pirámide república conquista monarquía caballero gladiador
      escritura navegante leyendas antigüedad arqueología biblioteca civilización descubrimiento emperatriz fortificación
      independencia jeroglífico mitológico pergaminos renacimiento revolución tradiciones`,
    en: `king era map arch law gold fort queen century empire temple war crown shield battle museum pharaoh nomad village viking
      spear ruins treaty castle dynasty pyramid republic conquest monarchy gladiator medieval navigator artifact scripture
      antiquity archaeology civilization discovery fortification independence hieroglyph manuscript mythological parchments
      renaissance revolution traditions settlement` },
  { id: 'tecnologia', group: 'topics', biome: 1, land: 9, minis: [],
    es: `red chip dato nube cable bit web byte foco botón código disco enlace juego lector módem pantalla robot sensor teclado virus
      ratón píxel usuario archivo batería cámara memoria programa circuito internet servidor antivirus buscador digital
      algoritmo navegador descarga impresora computador aplicación biométrico contraseña electrónica holográfico inalámbrico
      microchips programación procesador satelital tecnología videojuego inteligencia actualización`,
    en: `web chip data code cloud cable bit disk link game modem screen robot sensor keyboard virus mouse pixel user file battery
      camera memory program circuit internet server antivirus browser digital algorithm download printer computer hardware
      software network application biometric electronics holographic encryption microchips programming processor technology
      videogames intelligence smartphone connection` },
  { id: 'arquitectura', group: 'topics', biome: 1, land: 10, minis: [],
    es: `arco casa muro viga cal losa domo nave pilar techo plano torre piso teja puente balcón ladrillo columna fachada ventana
      cúpula bóveda escala madera mármol regla sótano jardín andamio cemento hormigón edificio cimientos claraboya escalera
      maqueta terraza pasillo azulejos baldosas acueducto arquitecto rascacielos construcción proporción geometría perspectiva
      iluminación fortaleza habitación monumental estructura barandilla mampostería urbanismo simetría catedrales ornamento`,
    en: `arch wall beam dome roof slab tile plan home nave pillar tower floor bridge balcony brick column facade window vault scale
      wood marble ruler garden cement ceiling concrete building scaffold skylight staircase hallway terrace basement aqueduct
      architect skyscraper construction proportion geometry perspective foundation monumental structure masonry urbanism
      symmetry cathedrals ornament blueprints engineering lighthouses insulation` },
  { id: 'biologia', group: 'topics', biome: 1, land: 5, minis: [],
    es: `gen ave flor raíz piel hoja pez alga célula tejido hongo planta sangre nervio virus músculo órgano especie insecto larva
      semilla fósil bosque reptil cerebro bacteria proteína anfibio mamífero herencia neurona oxígeno clorofila enzimas
      organismo ecosistema evolución fotosíntesis adaptación biodiversidad cromosoma mitocondria metabolismo invertebrado
      respiración vertebrado genética polinización depredador microscopio reproducción nutrientes hibernación`,
    en: `gene bird leaf root skin fish alga seed cell tissue fungus plant blood nerve virus muscle organ species insect larva fossil
      forest reptile brain bacteria protein mammal heredity neuron oxygen amphibian enzymes organism genetics ecosystem
      evolution photosynthesis adaptation biodiversity chromosome mitochondria metabolism invertebrate respiration vertebrate
      pollination predator microscope reproduction nutrients hibernation` },
  { id: 'espacio', group: 'movies', biome: 1, land: 8, minis: ['cazacometas', 'satelite'],
    es: `nave sol luna rayo cabo base arco eco faro zona duelo piloto cometa planeta galaxia estrella robot escudo radar motor
      cabina órbita rebelde imperio antena héroe misión alarma vacío túnel capitán universo asteroide despegue hologramas
      satélite turbina emboscada refugio invasión telescopio astronauta aterrizaje constelación interestelar tripulación
      hiperespacio exploradora propulsores meteoritos gravitatorio lanzamiento navegación resistencia transmisión`,
    en: `ship sun moon ray base echo star dock crew zone pilot comet planet galaxy robot shield radar engine cabin orbit rebel
      empire antenna hero mission alarm vacuum tunnel captain universe asteroid starship hologram satellite turbine ambush
      refuge invasion telescope spacecraft astronaut constellation interstellar hyperspace expedition propulsion meteorites
      gravitational lightspeed navigation resistance transmission` },
]
export const topicOf = id => TOPICS.find(x => x.id === id)
