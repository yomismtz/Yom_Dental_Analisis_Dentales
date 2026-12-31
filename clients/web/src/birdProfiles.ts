import type { PaletteId } from "./themePalettes";

export type BirdProfile = {
  scientificName: string;
  description: string;
};

// Cada descripción combina un rasgo del ave con una reflexión educativa complementaria.
// Las comparaciones son didácticas y no implican equivalencias anatómicas entre aves y humanos.
export const BIRD_PROFILES: Record<PaletteId, BirdProfile> = {
  agapornis: {
    scientificName: "Agapornis spp. · inseparables",
    description: "Son loros pequeños y sociales. Como otros loros, tienen dos dedos hacia delante y dos hacia atrás; esta disposición les ayuda a sujetarse y manipular alimento. La relación entre estructura y función recuerda que en ortodoncia no se observa solo la posición dental: también se estudian función, hábitos y relaciones entre estructuras.",
  },
  buho_real: {
    scientificName: "Bubo bubo · búho real",
    description: "Sus grandes ojos miran al frente y su disco facial ayuda a dirigir el sonido hacia los oídos. Sus plumas especiales favorecen un vuelo muy silencioso. Su disco facial invita a observar referencias anatómicas y orientación. En cefalometría, los puntos y planos de referencia deben identificarse con precisión antes de medir.",
  },
  colibri: {
    scientificName: "Trochilidae · colibríes",
    description: "Pueden mantenerse suspendidos en el aire gracias al movimiento rápido y particular de sus alas; su pico y lengua están adaptados a obtener néctar. Su adaptación especializada ilustra que la forma está relacionada con la función. En ortodoncia se valoran conjuntamente forma de arcadas, posición dentaria y función.",
  },
  guacamayo_azul: {
    scientificName: "Anodorhynchus / Ara · guacamayos azules",
    description: "Su pico curvo y robusto puede abrir frutos y semillas muy duros. Sus patas prensiles les permiten sujetar alimento mientras lo manipulan. Es una oportunidad para hablar de función masticatoria y adaptación de las estructuras. En pacientes, la evaluación de la oclusión considera contactos y función, no solo estética.",
  },
  guacamaya_roja: {
    scientificName: "Ara macao · guacamaya roja",
    description: "Combina rojo, amarillo y azul en las alas. Usa el pico fuerte y las patas para manipular frutos y semillas. La combinación de rasgos visibles recuerda el análisis integral: perfil, sonrisa, tejidos blandos y relaciones dentoesqueléticas se interpretan en conjunto.",
  },
  quetzal: {
    scientificName: "Pharomachrus mocinno · quetzal resplandeciente",
    description: "El macho desarrolla largas plumas caudales durante la época reproductiva. Se alimenta principalmente de frutos, aunque también consume otros pequeños organismos. Sus cambios de plumaje según etapa y sexo recuerdan que la edad y el desarrollo importan. En ortodoncia, la maduración y el crecimiento modifican la planificación y el momento de intervención.",
  },
  faisan: {
    scientificName: "Phasianus colchicus · faisán común",
    description: "El macho suele presentar plumaje más vistoso y cola larga, mientras que la hembra tiene tonos discretos que ayudan al camuflaje: es un ejemplo de dimorfismo sexual. Permite introducir la variabilidad biológica: las referencias de crecimiento y desarrollo deben interpretarse considerando edad, sexo y características individuales.",
  },
  ninfa: {
    scientificName: "Nymphicus hollandicus · cacatúa ninfa",
    description: "Su cresta móvil cambia de posición según el estado de alerta y la conducta. Las manchas anaranjadas de las mejillas son un rasgo muy reconocible. La cresta es un ejemplo de rasgo dinámico; en la exploración clínica también distinguimos estructuras en reposo y en movimiento, como labios, sonrisa y función muscular.",
  },
  pavo_real: {
    scientificName: "Pavo cristatus · pavo real",
    description: "La gran cola ornamental del macho está formada por plumas supracaudales con ocelos; se despliega durante el cortejo. Su exhibición muestra cómo la apariencia influye en la percepción visual. En ortodoncia estética se analiza la sonrisa, pero debe equilibrarse con función, estabilidad y salud.",
  },
  tucan: {
    scientificName: "Ramphastidae · tucanes",
    description: "Aunque parece pesado, su gran pico es ligero por su estructura interna. También participa en el intercambio de calor y facilita alcanzar frutos. Es un ejemplo claro de que el tamaño aparente no cuenta toda la historia: en análisis craneofacial se valoran proporciones, posición y relaciones, no una medida aislada.",
  },
  colorin_siete_colores: {
    scientificName: "Nombre común usado para esta paleta",
    description: "Su plumaje multicolor inspira una paleta de contrastes. En las aves, los patrones de color pueden ayudar al reconocimiento entre especies y al cortejo. Así como un patrón se interpreta por el conjunto de sus rasgos, el diagnóstico ortodóncico integra varias mediciones y hallazgos; un solo ángulo no define por sí mismo una maloclusión.",
  },
  flamenco: {
    scientificName: "Phoenicopterus spp. · flamencos",
    description: "Su color rosado procede de pigmentos carotenoides presentes en su alimentación. Filtran alimento del agua con un pico especializado. Su pico especializado recuerda la relación entre morfología y función. En ortodoncia se estudian forma de arcadas, engranaje dentario y funciones orales de manera conjunta.",
  },
  tangara_paraiso: {
    scientificName: "Tangara chilensis · tángara del paraíso",
    description: "Su plumaje reúne varios colores muy contrastantes. Habita bosques tropicales y suele buscar frutos en el dosel. La diversidad de colores sirve como metáfora de un análisis por componentes: esquelético, dental y tejidos blandos aportan información distinta que debe integrarse.",
  },
  gallo: {
    scientificName: "Gallus gallus domesticus · gallo doméstico",
    description: "La cresta y las barbillas son tejidos muy vascularizados. El canto puede funcionar como señal territorial y social. Sus rasgos externos permiten conversar sobre variación individual y dimorfismo. En ortodoncia, las normas cefalométricas son referencias poblacionales, no moldes idénticos para cada persona.",
  },
  cuervo: {
    scientificName: "Corvus · cuervos",
    description: "Varias especies de córvidos destacan por resolver problemas, recordar situaciones y utilizar herramientas; sus capacidades varían según la especie. Su capacidad para resolver problemas inspira el razonamiento clínico: medir es solo el inicio; después hay que interpretar datos, contexto y objetivos del tratamiento.",
  },
  avestruz: {
    scientificName: "Struthio camelus · avestruz común",
    description: "Es el ave viviente de mayor tamaño y está adaptada para correr: sus patas largas y fuertes soportan gran parte de su locomoción. Su anatomía permite hablar de adaptación estructural y función. En el análisis craneofacial también se estudian proporciones y relaciones, evitando interpretar una estructura de forma aislada.",
  },
  buitre: {
    scientificName: "Accipitridae / Cathartidae · buitres",
    description: "El nombre buitre agrupa aves carroñeras de distintas familias. Suelen aprovechar corrientes de aire para planear y localizar alimento con una combinación de visión y olfato, según el grupo. Su diversidad recuerda que una misma función puede resolverse con adaptaciones distintas; en clínica, patrones similares pueden tener causas y abordajes diferentes.",
  },
  cardenal: {
    scientificName: "Cardinalis cardinalis · cardenal norteño",
    description: "El macho presenta un plumaje rojo intenso y una cresta característica; la hembra suele mostrar tonos más discretos. Esta variación visible permite introducir el dimorfismo sexual y la variabilidad individual. En cefalometría, las referencias deben interpretarse considerando edad, sexo, crecimiento y características del paciente.",
  },
  cisne: {
    scientificName: "Cygnus olor · cisne vulgar",
    description: "Su cuello largo y flexible y sus patas palmeadas están relacionados con su desplazamiento y alimentación en ambientes acuáticos. La relación entre forma y función es una buena analogía para estudiar el sistema estomatognático: posición, movilidad y coordinación de las estructuras participan en funciones como masticación, deglución y habla.",
  },
  condor: {
    scientificName: "Vultur gryphus · cóndor andino",
    description: "Es un gran planeador de los Andes. Aprovecha corrientes térmicas para recorrer largas distancias con poco aleteo y posee una envergadura muy amplia. Su capacidad de aprovechar el entorno ilustra la importancia del contexto. En el diagnóstico ortodóncico, las mediciones se interpretan junto con el crecimiento, la función y el perfil facial.",
  },
  loro_cabeza_amarilla: {
    scientificName: "Amazona oratrix · loro de cabeza amarilla",
    description: "Este loro destaca por la coloración amarilla de la cabeza y por su pico fuerte y curvo, útil para manipular alimentos. Sus patas también participan en la sujeción. La coordinación de varias estructuras para una tarea recuerda que la función oral depende de dientes, músculos, articulaciones y tejidos blandos trabajando de manera integrada.",
  },
  paloma: {
    scientificName: "Columba livia · paloma bravía",
    description: "Está adaptada al vuelo y a la vida en ambientes variados. Su orientación combina referencias visuales y otros mecanismos sensoriales. Esto permite hablar de referencias espaciales: en cefalometría, los puntos y planos sirven como sistema de orientación para describir relaciones, pero su selección y trazado deben ser consistentes.",
  },
  pato_anade: {
    scientificName: "Anas platyrhynchos · ánade real",
    description: "El ánade real tiene patas palmeadas que facilitan la natación y un pico adaptado para filtrar y recoger alimento. Sus estructuras responden a demandas funcionales concretas. En odontología, la forma de las arcadas y las relaciones oclusales se valoran junto con hábitos y funciones, no únicamente por su apariencia.",
  },
  pelicano: {
    scientificName: "Pelecanus spp. · pelícanos",
    description: "Su pico largo incorpora una bolsa gular extensible que ayuda a capturar y retener peces. Es un ejemplo de especialización morfológica relacionada con la alimentación. En el sistema estomatognático, las estructuras también cumplen funciones coordinadas; por eso el análisis debe integrar anatomía, oclusión y función.",
  },
  pajaro_carpintero: {
    scientificName: "Picidae · pájaros carpinteros",
    description: "Sus patas y cola rígida le ayudan a sujetarse a los troncos mientras busca alimento. El cráneo y otras estructuras están adaptados para soportar la actividad repetida de picoteo. Esta especialización permite conversar sobre adaptación y biomecánica; en ortodoncia, las fuerzas y su dirección son relevantes para comprender la respuesta de los tejidos.",
  },
  cenzontle: {
    scientificName: "Mimus polyglottos · cenzontle norteño",
    description: "Es conocido por su capacidad para imitar cantos de otras aves y sonidos del entorno. Su repertorio vocal es amplio y variable. Esta diversidad permite recordar que la evaluación clínica integra múltiples hallazgos y que ningún dato aislado debe interpretarse fuera de contexto.",
  },
  chachalaca: {
    scientificName: "Ortalis · chachalacas",
    description: "Son aves de zonas tropicales y subtropicales; suelen desplazarse entre ramas y emitir llamados fuertes y característicos. Su adaptación al hábitat permite introducir la relación entre estructura y función, un principio importante al analizar el sistema estomatognático.",
  },
  golondrina: {
    scientificName: "Hirundinidae · golondrinas",
    description: "Tienen alas largas y puntiagudas y están adaptadas para capturar insectos durante el vuelo. Su forma corporal se relaciona con una función muy específica. En ortodoncia, la morfología y la función también deben estudiarse de manera conjunta.",
  },
  ruisenor: {
    scientificName: "Luscinia megarhynchos · ruiseñor común",
    description: "Es reconocido por su canto complejo, que puede escucharse incluso durante la noche en época reproductiva. La variedad de sus vocalizaciones sirve para hablar de coordinación funcional; en clínica, músculos, articulaciones, dientes y tejidos blandos participan de forma integrada.",
  },
  urraca: {
    scientificName: "Pica pica · urraca común",
    description: "Es un córvido de plumaje contrastante, con zonas oscuras y reflejos iridiscentes. Puede adaptarse a distintos ambientes y muestra conductas exploratorias. Su variabilidad recuerda que cada paciente debe analizarse de forma individual y no solo compararse con valores promedio.",
  },
};