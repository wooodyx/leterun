/* Frases originales. Batalla sencilla y ardua usan `epic`; los minijefes, palabras largas; los bosses, `boss` (una lista por bioma, en el orden de `zones`). */
export const PHRASES = {
  es: {
    epic: [
      'La noche es larga, pero mi voz llega hasta el amanecer.',
      'Quien camina sin miedo deja huellas en la tormenta.',
      'Ningún muro resiste a mil pasos decididos.',
      'Bajo la ceniza todavía respira el fuego.',
      'Cuando caiga la última torre, yo seguiré en pie.',
      'El acero se oxida, la promesa permanece.',
      'Cada cicatriz es un mapa de lo que vencí.',
      'No busco la gloria, busco el camino a casa.',
      'Que tiemble la montaña, porque hoy vengo a cruzarla.',
      'El mar guarda los nombres de quienes se atrevieron.',
      'Somos la chispa que la oscuridad no pudo apagar.',
      'Si el destino cierra la puerta, romperé la pared.',
      'Donde otros ven el final, yo escribo otra línea.',
      'Mi escudo es viejo, mi corazón está intacto.',
      'El trueno habla fuerte, el valiente responde.',
    ],
    boss: [
      [
        'El dragón despertó además con un rugido fantástico: quemó el jardín, partió el árbol más frágil y exigió una canción mágica que jamás escuchó.',
        'Según la tradición, el búho sabio leyó aquí el último códice; después voló, cruzó el país y olvidó cuál era su misión.',
      ],
      [
        'La faraónica pirámide ocultó durante décadas un número enigmático, un reloj sin péndulo y una lámpara eléctrica que ningún arqueólogo logró explicar.',
        'Bajo un sol tiránico, el escorpión cavó un túnel kilométrico, encontró tres ánforas vacías y continuó su éxodo hacia el océano más próximo.',
      ],
      [
        'El acróbata lunático giró rápido, saltó del trapecio eléctrico y cayó con un estrépito cómico, mientras el público, atónito, pidió otra función.',
        'Al término del espectáculo, el mimo rompió su clásico silencio: recitó un trágico monólogo, lloró lágrimas de plástico y desapareció tras el telón.',
      ],
      [
        'El mamut glacial despertó después de un siglo, sacudió su pelaje gélido, rompió la cúpula de cristal y exhaló un vapor fantasmagórico.',
        'Más allá del último témpano, un búho ártico soñó con el trópico, guardó cálidas plumas y emigró sin despedirse jamás.',
      ],
      [
        'El kraken decrépito abrazó el galeón, hundió el mástil y coleccionó brújulas, pólvora húmeda y un órgano que todavía sonó.',
        'Según la sirena, el capitán perdió su ancla mágica, buceó hasta el límite del océano y encontró un jardín de coral fosfórico.',
      ],
      [
        'El sapo hipnótico bostezó, infló su garganta volcánica y convirtió el pantano en una sinfonía lúgubre, húmeda y romántica.',
        'Allí, bajo el hongo más espléndido, la bruja mezcló raíz, azúcar, plátano y un líquido tóxico que burbujeó sin cesar.',
      ],
      [
        'El autómata metálico contó cada segundo, ajustó su péndulo, lubricó un engranaje crítico y anunció la medianoche con estrépito.',
        'Aquel mecánico excéntrico diseñó un corazón eléctrico, olvidó apagar la máquina y despertó, sin querer, a toda la fábrica.',
      ],
    ],
    /* por tema (topics.js) */
    topics: {
      fisica: {
        epic: [
          'Toda fuerza encuentra otra que le responde.',
          'La luz no espera a nadie, pero yo la sigo de cerca.',
          'Un átomo es pequeño y aun así sostiene el mundo.',
          'El péndulo vuelve siempre, igual que mi valor.',
          'Con una buena palanca muevo cualquier problema.',
          'Nada se pierde: mi energía solo cambia de forma.',
          'Cada onda que lanzo llega hasta la otra orilla.',
          'La gravedad me llama, pero hoy no pienso caer.',
        ],
        boss: [
          'El átomo giró con energía eléctrica: cada electrón saltó de órbita, perdió un fotón y dibujó un relámpago magnético en la pizarra.',
          'Según la teoría, el péndulo jamás llegará más allá; sin embargo, la fricción calentó el imán, rompió la simetría y aceleró el último núcleo.',
        ],
      },
      quimica: {
        epic: [
          'Mezcla con cuidado y escribe con valor.',
          'Una gota basta para cambiar todo el frasco.',
          'El oro no se oxida, y mi paciencia tampoco.',
          'Si la fórmula falla, empiezo otra vez.',
          'Hasta el hielo más duro aprende a ser vapor.',
          'Somos agua, sal y un poco de relámpago.',
          'No todo lo que burbujea está listo para beber.',
          'Dos elementos distintos pueden formar algo nuevo.',
        ],
        boss: [
          'La alquimista mezcló ácido cítrico, azúcar y fósforo; después tapó el matraz, contó hasta diez y salió corriendo: la explosión pintó el jardín de índigo.',
          'Ningún químico creyó en su fórmula, pero el líquido cambió de color, subió por el tubo, escapó por la válvula y cantó una ópera en el último rincón.',
        ],
      },
      historia: {
        epic: [
          'Los imperios caen; las buenas historias se quedan.',
          'Cada piedra de esta muralla guarda un nombre.',
          'Quien olvida el camino vuelve a tropezar.',
          'Un mapa viejo también sabe decir la verdad.',
          'La corona pesa más que la espada.',
          'Mi pluma llegó donde no pudo entrar el ejército.',
          'Bajo el templo duerme una ciudad entera.',
          'Hoy escribimos lo que mañana será leyenda.',
        ],
        boss: [
          'El emperador exigió una estatua más alta que el océano; el escultor, harto de tanta vanidad, talló solo la nariz, cobró en oro y huyó en un camello rápido y simpático.',
          'La arqueóloga abrió el último sarcófago y encontró un códice, una lámpara y un mensaje: quien leyó esto llegó tarde, pues el banquete terminó hace un milenio.',
        ],
      },
      tecnologia: {
        epic: [
          'Apaga el miedo y vuelve a encenderlo.',
          'Un solo error puede esconderse en mil líneas.',
          'La red es enorme, pero yo conozco el camino.',
          'Mi contraseña es larga, igual que mi paciencia.',
          'Hasta la máquina más lista necesita un enchufe.',
          'Guarda tu avance antes de retar al servidor.',
          'El código habla bajo; hay que leerlo despacio.',
          'Detrás de cada pantalla hay alguien que sueña.',
        ],
        boss: [
          'El servidor despertó de mal humor: bloqueó el ratón, tradujo el menú al latín, borró la música y exigió una contraseña con jeroglíficos, tildes y café.',
          'La técnica revisó el código línea por línea, halló un carácter fantasma, reinició el módem y venció al algoritmo; después, apagó la luz y durmió más tranquila.',
        ],
      },
      arquitectura: {
        epic: [
          'Toda torre comienza con una piedra bien puesta.',
          'Dibujo primero el sueño y después la escalera.',
          'Un buen arco se sostiene sin pedir permiso.',
          'Si el plano falla, cambio la línea y sigo.',
          'La casa más fuerte también deja pasar la luz.',
          'Entre dos orillas siempre cabe un puente.',
          'Mido dos veces y escribo una sola.',
          'Las paredes escuchan, pero las ventanas cuentan.',
        ],
        boss: [
          'La torre creció sin plano ni razón: torció el balcón, perdió un escalón, estornudó polvo de mármol y pidió un ático con jardín, órgano y calefacción.',
          'El maestro midió la cúpula, corrigió el ángulo y colocó el último ladrillo; según la tradición, aquella bóveda cantará cuando alguien cruce el pórtico.',
        ],
      },
      biologia: {
        epic: [
          'Una semilla pequeña sabe esperar su lluvia.',
          'La raíz trabaja en silencio y sostiene el bosque.',
          'Todo ser vivo guarda una historia en sus células.',
          'El pulpo piensa con ocho brazos; yo, con diez dedos.',
          'Hasta la hoja más fina respira luz.',
          'Nadie vence solo: pregunta a las hormigas.',
          'Cambiar también es una forma de resistir.',
          'Mi corazón late más rápido que tus trucos.',
        ],
        boss: [
          'La ameba despertó con hambre: devoró una proteína, abrazó al núcleo, creció más rápido que el pánico y dejó el microscopio lleno de burbujas de jabón.',
          'La bióloga siguió a la última luciérnaga, descubrió un jardín bajo el océano y anotó, con lápiz azul, que ningún árbol había dormido allí jamás.',
        ],
      },
      espacio: {
        epic: [
          'Mi nave es vieja, pero conoce todas las estrellas.',
          'Apunta al cometa y no sueltes el timón.',
          'Entre dos planetas siempre hay una salida.',
          'La tripulación duerme; la galaxia no.',
          'Si se apaga el sol, encenderemos los motores.',
          'Nadie manda en el vacío, ni siquiera una reina.',
          'El radar calla justo antes de la tormenta.',
          'Volveremos a casa con polvo de luna en las botas.',
        ],
        boss: [
          'La reina cubrió el último sol con su corona, apagó cada satélite y exigió que la tripulación cruzara el vacío sin brújula, sin música y sin café.',
          'El capitán esquivó un asteroide, encendió la cápsula y respondió por radio: aquí empezará la rebelión, aunque el océano de estrellas esté en tu órbita.',
        ],
      },
    },
  },
  en: {
    epic: [
      'The night is long, but my voice will reach the dawn.',
      'Those who walk without fear leave footprints in the storm.',
      'No wall survives a thousand steady steps.',
      'Beneath the ashes, the fire is still breathing.',
      'When the last tower falls, I will remain standing.',
      'Steel will rust, but the promise remains.',
      'Every scar is a map of what I defeated.',
      'I do not seek glory, I seek the road back home.',
      'Let the mountain tremble, for today I will cross it.',
      'The sea remembers the names of those who dared.',
      'We are the spark that darkness could not smother.',
      'If fate closes the door, I will break the wall.',
      'Where others see the end, I write another line.',
      'My shield is old, my heart is still unbroken.',
      'Thunder speaks loudly, and the brave answer.',
    ],
    boss: [
      [
        "The dragon's awakening was extraordinary: it scorched the orchard, shattered the oldest sycamore, and requested a half-forgotten lullaby.",
        "According to legend, the owl's final manuscript vanished overnight; nevertheless, its thirty-three riddles still bewilder every scholar.",
      ],
      [
        "The pharaoh's labyrinth concealed a rusty chronometer, an unbreakable cipher, and twenty-seven hieroglyphs no archaeologist could decipher.",
        'Beneath a merciless sun, the scorpion excavated a zigzagging passageway, discovered three empty amphorae, and marched towards the horizon.',
      ],
      [
        "The ringmaster's bizarre choreography mesmerized everybody: acrobats somersaulted, jugglers hiccupped, and the tightrope whispered rhythmically.",
        'After the show, the mime broke his well-rehearsed silence, recited a melancholy soliloquy, and disappeared behind the threadbare curtain.',
      ],
      [
        "The mammoth's hibernation ended abruptly: it trampled the frostbitten ridge, bellowed thunderously, and swallowed a whole blizzard.",
        'Beyond the northernmost iceberg, a homesick owl knitted seventeen scarves, sharpened its icicles, and hitchhiked towards the equator.',
      ],
      [
        "The kraken's embrace crushed the galleon, scattered waterlogged treasure, and played an eerie symphony on the captain's rusty organ.",
        'Beneath the shipwreck, luminous jellyfish choreographed a hypnotic waltz while the barnacled anchor whispered forgotten coordinates.',
      ],
      [
        "The toad's hypnotic yawn echoed through the marsh, bewitched every firefly, and transformed the swamp into a croaking philharmonic.",
        'Underneath the mouldiest mushroom, the witch brewed rhubarb, quicksilver, and thistle until the cauldron hiccupped phosphorescent bubbles.',
      ],
      [
        "The automaton's mainspring unwound dangerously: gears screeched, chimneys wheezed, and thirteen clocks announced midnight simultaneously.",
        'An eccentric watchmaker soldered a mechanical heart, misplaced the switch, and unwittingly awakened the whole industrious metropolis.',
      ],
    ],
    topics: {
      fisica: {
        epic: [
          'Every force meets another one that answers back.',
          'Light waits for nobody, but I follow close behind.',
          'An atom is tiny and still it holds the world.',
          'The pendulum always returns, and so does my courage.',
          'With a good lever I can move any problem.',
          'Nothing is lost: my energy only changes shape.',
          'Every wave I send reaches the other shore.',
          'Gravity is calling, but I will not fall today.',
        ],
        boss: [
          'The atom whirled with electric energy: each electron leapt between orbits, misplaced a photon, and sketched magnetic lightning on the blackboard.',
          'According to the theory, the pendulum should stop; nevertheless, friction warmed the magnet, broke the symmetry, and accelerated the last nucleus.',
        ],
      },
      quimica: {
        epic: [
          'Mix with care and type with courage.',
          'A single drop can change the whole flask.',
          'Gold does not rust, and neither does my patience.',
          'If the formula fails, I will start again.',
          'Even the hardest ice learns to become vapor.',
          'We are water, salt, and a little lightning.',
          'Not everything that bubbles is ready to drink.',
          'Two different elements can build something new.',
        ],
        boss: [
          'The alchemist blended citric acid, sugar, and phosphorus; then she corked the flask, counted to ten, and sprinted: the explosion painted the orchard indigo.',
          'No chemist believed in her formula, yet the liquid changed color, climbed through the tube, escaped through the valve, and whistled an entire opera.',
        ],
      },
      historia: {
        epic: [
          'Empires fall; good stories remain.',
          'Every stone in this wall keeps a name.',
          'Whoever forgets the road will stumble again.',
          'An old map also knows how to tell the truth.',
          'The crown weighs more than the sword.',
          'My pen arrived where the army could not enter.',
          'Beneath the temple sleeps a whole city.',
          'Today we write what tomorrow will call legend.',
        ],
        boss: [
          'The emperor demanded a statue taller than the ocean; the sculptor, weary of such vanity, carved only the nose, charged in gold, and fled on a swift camel.',
          'The archaeologist opened the last sarcophagus and discovered a manuscript, a lamp, and a message: you are late, the banquet finished a thousand years ago.',
        ],
      },
      tecnologia: {
        epic: [
          'Switch off the fear and turn it on again.',
          'A single bug can hide in a thousand lines.',
          'The network is huge, but I know the way.',
          'My password is long, and so is my patience.',
          'Even the smartest machine needs a plug.',
          'Save your progress before you face the server.',
          'Code speaks quietly; you have to read it slowly.',
          'Behind every screen there is someone dreaming.',
        ],
        boss: [
          'The server awoke in a dreadful mood: it froze the mouse, translated the menu into Latin, deleted the music, and requested a password made of hieroglyphs.',
          'The technician inspected the code line by line, discovered a phantom character, restarted the modem, outwitted the algorithm, and finally slept peacefully.',
        ],
      },
      arquitectura: {
        epic: [
          'Every tower begins with one well placed stone.',
          'I draw the dream first and the staircase later.',
          'A good arch stands without asking permission.',
          'If the plan fails, I move the line and go on.',
          'Even the strongest house lets the light in.',
          'Between two shores there is room for a bridge.',
          'I measure twice and type only once.',
          'Walls listen, but windows tell the story.',
        ],
        boss: [
          'The tower grew without a blueprint: it twisted the balcony, misplaced a staircase, sneezed marble dust, and requested an attic with a garden and an organ.',
          'The master builder measured the dome, corrected the angle, and laid the final brick; they say the vault will sing whenever somebody crosses the threshold.',
        ],
      },
      biologia: {
        epic: [
          'A small seed knows how to wait for its rain.',
          'The root works in silence and holds up the forest.',
          'Every living thing keeps a story in its cells.',
          'An octopus thinks with eight arms; I use ten fingers.',
          'Even the thinnest leaf breathes light.',
          'Nobody wins alone: just ask the ants.',
          'Change is also a way of holding on.',
          'My heart beats faster than all your tricks.',
        ],
        boss: [
          'The amoeba awoke hungry: it devoured a protein, hugged its nucleus, grew quicker than panic, and left the microscope overflowing with soapy bubbles.',
          'The biologist followed the last firefly, discovered a garden beneath the ocean, and wrote in blue pencil that no tree had ever fallen asleep there.',
        ],
      },
      espacio: {
        epic: [
          'My ship is old, but it knows every star.',
          'Aim for the comet and never let go of the wheel.',
          'Between two planets there is always a way out.',
          'The crew is asleep; the galaxy is not.',
          'If the sun goes dark, we will light the engines.',
          'Nobody rules the void, not even a queen.',
          'The radar goes quiet right before the storm.',
          'We will come home with moon dust on our boots.',
        ],
        boss: [
          'The queen smothered the last sun with her crown, silenced every satellite, and ordered the crew to cross the void without compass, music, or coffee.',
          'The captain dodged an asteroid, ignited the capsule, and answered by radio: the rebellion begins here, even if every constellation circles your throne.',
        ],
      },
    },
  },
}
