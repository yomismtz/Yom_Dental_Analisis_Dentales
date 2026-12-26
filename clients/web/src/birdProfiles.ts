import type { PaletteId } from "./themePalettes";

export type BirdProfile = {
  scientificName: string;
  curiousFact: string;
  orthodonticConnection: string;
  paletteInspiration: string;
};

// Las conexiones odontológicas son analogías didácticas para observar forma,
// función, proporción y adaptación; no implican equivalencias anatómicas entre aves y humanos.
export const BIRD_PROFILES: Record<PaletteId, BirdProfile> = {
  agapornis: {
    scientificName: "Agapornis spp. · inseparables",
    curiousFact: "Son loros pequeños y sociales. Como otros loros, tienen dos dedos hacia delante y dos hacia atrás; esta disposición les ayuda a sujetarse y manipular alimento.",
    orthodonticConnection: "La relación entre estructura y función recuerda que en ortodoncia no se observa solo la posición dental: también se estudian función, hábitos y relaciones entre estructuras.",
    paletteInspiration: "Verdes, amarillos, turquesas y tonos cálidos de su plumaje.",
  },
  buho_real: {
    scientificName: "Bubo bubo · búho real",
    curiousFact: "Sus grandes ojos miran al frente y su disco facial ayuda a dirigir el sonido hacia los oídos. Sus plumas especiales favorecen un vuelo muy silencioso.",
    orthodonticConnection: "Su disco facial invita a observar referencias anatómicas y orientación. En cefalometría, los puntos y planos de referencia deben identificarse con precisión antes de medir.",
    paletteInspiration: "Marrones, ocres y crema inspirados en su plumaje.",
  },
  colibri: {
    scientificName: "Trochilidae · colibríes",
    curiousFact: "Pueden mantenerse suspendidos en el aire gracias al movimiento rápido y particular de sus alas; su pico y lengua están adaptados a obtener néctar.",
    orthodonticConnection: "Su adaptación especializada ilustra que la forma está relacionada con la función. En ortodoncia se valoran conjuntamente forma de arcadas, posición dentaria y función.",
    paletteInspiration: "Verdes iridiscentes, turquesas y destellos violetas.",
  },
  guacamayo_azul: {
    scientificName: "Anodorhynchus / Ara · guacamayos azules",
    curiousFact: "Su pico curvo y robusto puede abrir frutos y semillas muy duros. Sus patas prensiles les permiten sujetar alimento mientras lo manipulan.",
    orthodonticConnection: "Es una oportunidad para hablar de función masticatoria y adaptación de las estructuras. En pacientes, la evaluación de la oclusión considera contactos y función, no solo estética.",
    paletteInspiration: "Azules intensos, amarillo y pequeños acentos verdes.",
  },
  guacamaya_roja: {
    scientificName: "Ara macao · guacamaya roja",
    curiousFact: "Combina rojo, amarillo y azul en las alas. Usa el pico fuerte y las patas para manipular frutos y semillas.",
    orthodonticConnection: "La combinación de rasgos visibles recuerda el análisis integral: perfil, sonrisa, tejidos blandos y relaciones dentoesqueléticas se interpretan en conjunto.",
    paletteInspiration: "Rojo escarlata, amarillo, azul y verde.",
  },
  quetzal: {
    scientificName: "Pharomachrus mocinno · quetzal resplandeciente",
    curiousFact: "El macho desarrolla largas plumas caudales durante la época reproductiva. Se alimenta principalmente de frutos, aunque también consume otros pequeños organismos.",
    orthodonticConnection: "Sus cambios de plumaje según etapa y sexo recuerdan que la edad y el desarrollo importan. En ortodoncia, la maduración y el crecimiento modifican la planificación y el momento de intervención.",
    paletteInspiration: "Verdes esmeralda, turquesa y acentos rojos y dorados.",
  },
  faisan: {
    scientificName: "Phasianus colchicus · faisán común",
    curiousFact: "El macho suele presentar plumaje más vistoso y cola larga, mientras que la hembra tiene tonos discretos que ayudan al camuflaje: es un ejemplo de dimorfismo sexual.",
    orthodonticConnection: "Permite introducir la variabilidad biológica: las referencias de crecimiento y desarrollo deben interpretarse considerando edad, sexo y características individuales.",
    paletteInspiration: "Cobre, vino, dorado y tonos tierra.",
  },
  ninfa: {
    scientificName: "Nymphicus hollandicus · cacatúa ninfa",
    curiousFact: "Su cresta móvil cambia de posición según el estado de alerta y la conducta. Las manchas anaranjadas de las mejillas son un rasgo muy reconocible.",
    orthodonticConnection: "La cresta es un ejemplo de rasgo dinámico; en la exploración clínica también distinguimos estructuras en reposo y en movimiento, como labios, sonrisa y función muscular.",
    paletteInspiration: "Grises, amarillo, naranja suave y tonos marfil.",
  },
  pavo_real: {
    scientificName: "Pavo cristatus · pavo real",
    curiousFact: "La gran cola ornamental del macho está formada por plumas supracaudales con ocelos; se despliega durante el cortejo.",
    orthodonticConnection: "Su exhibición muestra cómo la apariencia influye en la percepción visual. En ortodoncia estética se analiza la sonrisa, pero debe equilibrarse con función, estabilidad y salud.",
    paletteInspiration: "Azules, verdes, turquesas y reflejos dorados.",
  },
  tucan: {
    scientificName: "Ramphastidae · tucanes",
    curiousFact: "Aunque parece pesado, su gran pico es ligero por su estructura interna. También participa en el intercambio de calor y facilita alcanzar frutos.",
    orthodonticConnection: "Es un ejemplo claro de que el tamaño aparente no cuenta toda la historia: en análisis craneofacial se valoran proporciones, posición y relaciones, no una medida aislada.",
    paletteInspiration: "Negro, amarillo, naranja y acentos tropicales.",
  },
  colorin_siete_colores: {
    scientificName: "Nombre común usado para esta paleta",
    curiousFact: "Su plumaje multicolor inspira una paleta de contrastes. En las aves, los patrones de color pueden ayudar al reconocimiento entre especies y al cortejo.",
    orthodonticConnection: "Así como un patrón se interpreta por el conjunto de sus rasgos, el diagnóstico ortodóncico integra varias mediciones y hallazgos; un solo ángulo no define por sí mismo una maloclusión.",
    paletteInspiration: "Azul, turquesa, verde, rojo, amarillo y naranja.",
  },
  flamenco: {
    scientificName: "Phoenicopterus spp. · flamencos",
    curiousFact: "Su color rosado procede de pigmentos carotenoides presentes en su alimentación. Filtran alimento del agua con un pico especializado.",
    orthodonticConnection: "Su pico especializado recuerda la relación entre morfología y función. En ortodoncia se estudian forma de arcadas, engranaje dentario y funciones orales de manera conjunta.",
    paletteInspiration: "Rosas, coral, durazno y tonos suaves.",
  },
  tangara_paraiso: {
    scientificName: "Tangara chilensis · tángara del paraíso",
    curiousFact: "Su plumaje reúne varios colores muy contrastantes. Habita bosques tropicales y suele buscar frutos en el dosel.",
    orthodonticConnection: "La diversidad de colores sirve como metáfora de un análisis por componentes: esquelético, dental y tejidos blandos aportan información distinta que debe integrarse.",
    paletteInspiration: "Azul, verde, turquesa, amarillo y naranja.",
  },
  gallo: {
    scientificName: "Gallus gallus domesticus · gallo doméstico",
    curiousFact: "La cresta y las barbillas son tejidos muy vascularizados. El canto puede funcionar como señal territorial y social.",
    orthodonticConnection: "Sus rasgos externos permiten conversar sobre variación individual y dimorfismo. En ortodoncia, las normas cefalométricas son referencias poblacionales, no moldes idénticos para cada persona.",
    paletteInspiration: "Rojo, dorado, verde y tonos cálidos.",
  },
  cuervo: {
    scientificName: "Corvus · cuervos",
    curiousFact: "Varias especies de córvidos destacan por resolver problemas, recordar situaciones y utilizar herramientas; sus capacidades varían según la especie.",
    orthodonticConnection: "Su capacidad para resolver problemas inspira el razonamiento clínico: medir es solo el inicio; después hay que interpretar datos, contexto y objetivos del tratamiento.",
    paletteInspiration: "Negros, grafitos, grises azulados y reflejos discretos.",
  },
};
