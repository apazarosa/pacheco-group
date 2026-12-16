/**
 * Grupo Pacheco (Corporación Domingo Savio)
 * Módulo de Persistencia y Gestor de Datos (store.js)
 * Clave oficial en LocalStorage: 'GRUPO_PACHECO_DB'
 */

const STORAGE_KEY = 'GRUPO_PACHECO_DB';

// Datos institucionales predeterminados de la Corporación
const INITIAL_CORPORATE_DATA = {
  empresa: {
    nombre: "Grupo Pacheco",
    sigla: "Grupo Pacheco",
    subtitulo: "Holding Corporativo Multisectorial",
    sede_central: "Santa Cruz de la Sierra, Bolivia",
    fundacion: "1995",
    telefono: "+591 (3) 344-4333",
    telefono_wsp: "+591 78001234",
    email: "contacto@grupopacheco.bo",
    direccion: "Av. Beni y 3er Anillo Externo, Santa Cruz de la Sierra - Bolivia",
    mision: "Identificamos oportunidades e impulsamos el emprendimiento, la innovación y el talento para desarrollar empresas éticas y sostenibles que ponen a las personas en el centro, fortaleciendo los vínculos que nos unen.",
    vision: "Ser la familia empresaria que construye un legado que trasciende generaciones.",
    proposito: "Poner el corazón en negocios nobles, inspirar a las personas a crecer y crecer y dejar una huella trascendental en la sociedad.",
    valores: [
      { titulo: "Somos EMPÁTICOS", desc: "Nos ponemos en el lugar del otro y nos relacionamos para trabajar con mayor sintonía." },
      { titulo: "Somos SOLIDARIOS", desc: "Nos importa el bienestar de los demás. Somos parte de un gran equipo en el cual confiamos y al cual todos podemos contribuir." },
      { titulo: "Somos AGRADECIDOS", desc: "Reconocemos y valoramos lo que recibimos." },
      { titulo: "Somos ÍNTEGROS", desc: "Cumplimos nuestros compromisos con coherencia y lealtad al Grupo. Tratamos a cada persona con respeto, equidad y humildad, aprendiendo y haciendo siempre lo correcto." },
      { titulo: "AMAMOS lo que somos y lo que hacemos", desc: "Valoramos nuestra historia, nuestra gente. Lo que hacemos nos apasiona y está en nuestro ADN. Sentimos orgullo de lo que construimos." }
    ],
    campo_juego: [
      {
        titulo: "COMPROMISO",
        lema: "Me hago cargo",
        desc: "Asumo la responsabilidad de mis acciones y resultados con sentido de pertenencia hacia el equipo y el Grupo."
      },
      {
        titulo: "ANTIFRAGILIDAD",
        lema: "Transforma la adversidad en crecimiento",
        desc: "Transformo la adversidad en crecimiento. Aprendo de las dificultades; evoluciono y me fortalezco."
      },
      {
        titulo: "MENTALIDAD INNOVADORA",
        lema: "Impulso el cambio",
        desc: "Cuestiono lo establecido: identifico oportunidades y mejores formas de hacer las cosas."
      },
      {
        titulo: "PENSAMIENTO ESTRATÉGICO",
        lema: "Miro más allá de lo inmediato",
        desc: "Entiendo el contexto, busco generar valor y actúo en consecuencia."
      },
      {
        titulo: "ORIENTACIÓN A LA ACCIÓN",
        lema: "Decidido y avanzo",
        desc: "Tomo la iniciativa, resuelvo y convierto oportunidades en resultados."
      }
    ]
  },

  historia: [
    {
      id: "h-1",
      periodo: "1970–1980",
      titulo: "Orígenes del fundador y primeros emprendimientos",
      hitos: [
        { subtitulo: "Infancia y llegada a Santa Cruz", texto: "Víctor Pacheco Llerena nació en La Paz. Tras acompañar a su padre en un exilio en Perú, a los 15 años se trasladó junto a su familia a Santa Cruz de la Sierra, ciudad donde echó raíces y construyó su carrera empresarial." },
        { subtitulo: "Formación en el trabajo y experiencia exterior", texto: "Trabajó en el Banco Nacional de Bolivia y vivió una etapa en Estados Unidos desempeñando distintos oficios en Nueva York, incluyendo mensajero en Bank of America, lavaplatos, taxista y oficinista." },
        { subtitulo: "Primeros negocios en Bolivia", texto: "De regreso en Santa Cruz incursionó en comercio, servicios y recreación —hamburguesas Tobby, Edicopark, Play Land Park, un bioparque, carpintería y bienes raíces— y dio sus primeros pasos educativos con el Instituto Ñuflo de Chávez." }
      ]
    },
    {
      id: "h-2",
      periodo: "1988–1999",
      titulo: "Nacimiento de la Corporación Educativa Domingo Savio",
      hitos: [
        { subtitulo: "Fundación del Colegio Domingo Savio (1988)", texto: "Víctor Pacheco Llerena junto a Alfonso Ríos Gómez fundaron el Colegio Domingo Savio en Santa Cruz, introduciendo un sistema bilingüe con doble escolaridad para fortalecer la vida familiar y la formación extracurricular." },
        { subtitulo: "Consolidación corporativa (1994–1999)", texto: "El éxito escolar impulsó la creación del Instituto Técnico Domingo Savio y la formalización de la Corporación Educativa Domingo Savio en 1994, sumando en 1999 la fundación FUNDESIDS como respaldo institucional y social." }
      ]
    },
    {
      id: "h-3",
      periodo: "2000–2023",
      titulo: "Creación y expansión nacional de la UPDS",
      hitos: [
        { subtitulo: "Aprobación e inicio de clases (2000–2001)", texto: "El 15 de septiembre de 2000 se autorizó oficialmente el funcionamiento de la Universidad Privada Domingo Savio (UPDS), iniciando clases el 12 de febrero de 2001 en Santa Cruz de la Sierra." },
        { subtitulo: "Cobertura en los nueve departamentos (2007–2023)", texto: "Desde 2007 la UPDS desplegó un plan de expansión regional hasta inaugurar Cobija en 2023, convirtiéndose en la única red universitaria privada con presencia física en los nueve departamentos de Bolivia." },
        { subtitulo: "Modernización e internacionalización", texto: "El grupo incorporó plataformas empresariales como SAP, lanzó carreras semipresenciales en 2022 y proyectó su modelo en Estados Unidos mediante South Florida International College." }
      ]
    },
    {
      id: "h-4",
      periodo: "Diversificación",
      titulo: "Diversificación empresarial y relevo generacional",
      hitos: [
        { subtitulo: "Otros sectores económicos", texto: "Paralelamente al eje educativo, Grupo Pacheco consolidó inversiones en desarrollo inmobiliario y bienes raíces, hotelería y turismo (como hotel y spa en Lomas de Arena, Santa Cruz) y servicios corporativos." },
        { subtitulo: "Gestión familiar e institucional", texto: "Víctor Pacheco integró progresivamente a sus cuatro hijas en la dirección del conglomerado, destacando el liderazgo de MSc. Norma Pacheco Suárez en la vicepresidencia y CEO corporativo para consolidar una gestión institucionalizada." }
      ]
    },
    {
      id: "h-5",
      periodo: "2024–Presente",
      titulo: "Apuesta por el sector salud e innovación",
      hitos: [
        { subtitulo: "Clínica CardioSalud | Domingo Savio (2024)", texto: "En noviembre de 2024 se inauguró en Santa Cruz CardioSalud | Domingo Savio, primer paso hacia una red nacional de clínicas de segundo nivel articulando atención médica con campos de práctica profesional." },
        { subtitulo: "Reconocimientos e inauguración de INDOSA (2025)", texto: "En 2025 Víctor Pacheco fue distinguido como 'Empresario del Bicentenario' en los Premios Maya, la UPDS sumó la carrera de Medicina y se inauguró el Instituto Domingo Savio (INDOSA) enfocado en salud, nutrición, contaduría e inteligencia artificial." }
      ]
    }
  ],

  gestion_humana: {
    colaborador: {
      cargo: "Analista Corporativo de Marketing y Marca",
      area: "Marketing",
      empresa: "Grupo Pacheco — Servicios Corporativos",
      reporta_a: "Gerencia Corporativa de Marketing",
      gestion: "Gestión 2026"
    },
    manual_funciones: {
      proposito_puesto: "Impulsar el posicionamiento, identidad visual y comunicación estratégica de Grupo Pacheco y sus unidades de negocio, asegurando coherencia de marca y soporte transversal a campañas institucionales.",
      funciones: [
        "Ejecutar campañas institucionales y de posicionamiento para el Holding y sus unidades de negocio.",
        "Velar por el uso correcto del manual de identidad visual, lineamientos gráficos y tono comunicacional de Grupo Pacheco.",
        "Gestionar contenidos digitales, comunicación interna y cobertura de hitos corporativos en canales oficiales.",
        "Analizar métricas de alcance, interacción y retorno de campañas para proponer mejoras continuas."
      ],
      competencias: ["Compromiso", "Antifragilidad", "Mentalidad Innovadora", "Pensamiento Estratégico", "Orientación a la Acción"]
    },
    objetivos: [
      {
        id: "obj-1",
        titulo: "Consolidación de Identidad Visual Grupo Pacheco",
        indicador: "100% de unidades alineadas al manual de marca corporativo",
        peso: 40,
        avance: 85,
        estado: "En curso"
      },
      {
        id: "obj-2",
        titulo: "Campaña de Comunicación Interna y Cultura",
        indicador: "Alcanzar al menos 90% de participación en activaciones del Holding",
        peso: 35,
        avance: 75,
        estado: "En curso"
      },
      {
        id: "obj-3",
        titulo: "Estandarización de Kits Digitales para Unidades",
        indicador: "Entregar 4 kits trimestrales de piezas y plantillas institucionales",
        peso: 25,
        avance: 100,
        estado: "Cumplido"
      }
    ]
  },

  organigrama: {
    gobernanza: ["Asamblea Familiar", "Consejo Familiar", "Directorio"],
    ceo: {
      nombre: "MSc. Norma Pacheco Suárez",
      cargo: "CEO Corporativo",
      foto: "assets/images/Norma Pacheco.jpg"
    },
    asesorias: ["Asesoría Tributaria", "Asesoría Legal"],
    servicios_corporativos: [
      { id: "srv-aud", responsable: "Lic. Álex Apaza", area: "Auditoría Interna y Gobierno Corporativo", foto: "assets/images/org/alex-apaza.png" },
      { id: "srv-fin", responsable: "Lic. Julio Cesar Echeverría", area: "Administración y Finanzas", foto: "assets/images/org/julio-echeverria.png" },
      { id: "srv-gh", responsable: "Lic. Rina Machicado", area: "Gestión Humana", foto: "assets/images/org/rina-machicado.png" },
      { id: "srv-ti", responsable: "Ing. Celso Baldivieso", area: "Tecnología y Transformación Digital", foto: "assets/images/org/celso-baldivieso.png" },
      { id: "srv-mkt", responsable: "Lic. Ahmed Mustafá", area: "Marketing", foto: "assets/images/org/ahmed-mustafa.png" },
      { id: "srv-est", responsable: "Lic. Erika Gutierrez", area: "Estrategia y Proyectos", foto: "assets/images/org/erika-gutierrez.png" }
    ],
    negocios: [
      { id: "neg-edu", nombre: "Educación", responsable: "Ing. Carlos Cuéllar", color: "#1E3A8A", foto: "assets/images/org/carlos-cuellar.png", siguiente: "Unidades Educativas (UPDS, Colegio Domingo Savio, Británico Tarija, ITDS, INDOSA, SFIC, EIAG, ADI)" },
      { id: "neg-sal", nombre: "Salud", responsable: "Dirección de Salud", color: "#009B8E", icono: "ri-heart-pulse-line", siguiente: "Red de Clínicas y Centros Médicos (Clínica CardioSalud – Domingo Savio)" },
      { id: "neg-bie", nombre: "Bienes Raíces", responsable: "Dirección Inmobiliaria", color: "#334155", icono: "ri-home-4-line", siguiente: "Proyectos Inmobiliarios y Alianzas Patrimoniales (Westgate)" },
      { id: "neg-ent", nombre: "Entretenimiento", responsable: "Albaro Pacheco", color: "#EA580C", foto: "assets/images/org/albaro-pacheco.png", siguiente: "Parques Temáticos y Recreación Familiar (Play Land Park)" },
      { id: "neg-hot", nombre: "Hotelería", responsable: "Natalia Delgado P.", color: "#B45309", icono: "ri-hotel-line", siguiente: "Unidad de Hospitalidad y Hotelería (Hotel Amara)" }
    ]
  },

  cifras: [
    { valor: "9", label: "Departamentos de Cobertura", desc: "Presencia territorial institucional", icono: "ri-map-pin-range-line" },
    { valor: "+60K", label: "Estudiantes Activos", desc: "En red universitaria y colegios", icono: "ri-graduation-cap-line" },
    { valor: "+300K", label: "Visitantes Anuales", desc: "Play Land Park y Hospitalidad", icono: "ri-empathize-line" },
    { valor: "+3,200", label: "Colaboradores y Docentes", desc: "Talento boliviano calificado", icono: "ri-team-line" }
  ],

  liderazgo: [
    {
        "id": "lid-1",
        "nombre": "Víctor Pacheco Llerena",
        "cargo": "Fundador y Presidente del Directorio",
        "rol": "Fundador",
        "resena": "Visionario empresarial y educador boliviano. Pionero indiscutible en la democratización de la educación superior, el esparcimiento familiar moderno y la infraestructura en Bolivia. Fundó la Universidad Privada Domingo Savio con la firme convicción de que la formación integral accesible transforma vidas y regiones.",
        "foto": "assets/images/Victor Pacheco.jpg",
        "reconocimiento": "Pionero en Educación & Recreación",
        "icono": "ri-award-line"
    },
    {
        "id": "lid-2",
        "nombre": "MSc. Norma Pacheco Suárez",
        "cargo": "CEO y Vicepresidenta del Directorio",
        "rol": "Dirección Ejecutiva",
        "resena": "Líder ejecutiva de la modernización corporativa, expansión territorial y gobernanza estratégica del holding. Conduce la transformación digital de la red UPDS, la integración de nuevos ecosistemas de negocio y el fortalecimiento de la sostenibilidad social y financiera de Grupo Pacheco.",
        "foto": "assets/images/Norma Pacheco.jpg",
        "reconocimiento": "Estrategia & Transformación Digital",
        "icono": "ri-compass-3-line"
    }
],

  unidades: [
    {
        "id": "u-upds",
        "nombre": "Universidad Privada Domingo Savio (UPDS)",
        "nombre_corto": "UPDS Universidad",
        "categoria": "Educacion",
        "sector": "Educación",
        "clasificacion": "Institución",
        "descripcion": "Red universitaria líder en Bolivia con presencia activa en las 9 capitales departamentales. Modelo formativo por competencias, tecnología de vanguardia y vinculación laboral.",
        "url": "https://www.upds.edu.bo",
        "estado": "Activo",
        "badge": "Institución · 9 Capitales",
        "icono": "ri-building-4-line",
        "color": "#009B8E",
        "logo_img": "assets/images/UPDS.jpg",
        "departamentos": [
            "SC",
            "LP",
            "CB",
            "TJ",
            "CH",
            "PT",
            "OR",
            "BN",
            "PA"
        ],
        "ubicacion_confirmada": "Los 9 departamentos",
        "ciudad_municipio": "Las 9 capitales departamentales",
        "sedes_info": {
            "SC": {
                "sede": "Campus Central Santa Cruz",
                "direccion": "Av. Beni y 3er Anillo Externo",
                "telefono": "+591 (3) 344-4333",
                "detalle": "Facultades de Ingeniería, Empresariales, Sociales y Posgrado"
            },
            "LP": {
                "sede": "Campus Universitario La Paz & El Alto",
                "direccion": "San Jorge, Av. 20 de Octubre / Ceja El Alto",
                "telefono": "+591 (2) 244-8800",
                "detalle": "Pregrado, Escuela de Posgrado y Centros de Litigación"
            },
            "CB": {
                "sede": "Campus Regional Cochabamba",
                "direccion": "Av. Villazón Km 3.5, Zona Quintanilla",
                "telefono": "+591 (4) 425-7710",
                "detalle": "Ingenierías, Ciencias Empresariales y Extensión"
            },
            "TJ": {
                "sede": "Campus Regional Tarija",
                "direccion": "Av. Circunvalación esq. Av. La Paz",
                "telefono": "+591 (4) 664-2190",
                "detalle": "Pregrado, Posgrado y Convenios Agroindustriales"
            },
            "CH": {
                "sede": "Sede Universitaria Sucre",
                "direccion": "Calle España esq. San Alberto N° 210",
                "telefono": "+591 (4) 645-1212",
                "detalle": "Ciencias Jurídicas, Sociales y Especializaciones"
            },
            "PT": {
                "sede": "Sede Académica Potosí",
                "direccion": "Av. Sevilla frente a la Estación Central",
                "telefono": "+591 (2) 622-4545",
                "detalle": "Administración, Sistemas y Gabinetes Digitales"
            },
            "OR": {
                "sede": "Campus Universitario Oruro",
                "direccion": "Calle Pagador entre Bolívar y Sucre",
                "telefono": "+591 (2) 527-3100",
                "detalle": "Comercio Exterior, Auditoría e Ingeniería de Sistemas"
            },
            "BN": {
                "sede": "Campus Regional Trinidad",
                "direccion": "Av. Pedro Ignacio Muiba N° 450",
                "telefono": "+591 (3) 462-8900",
                "detalle": "Formación Profesional y Programas de Titulación"
            },
            "PA": {
                "sede": "Sede Universitaria Cobija",
                "direccion": "Av. 9 de Febrero s/n, Zona Central",
                "telefono": "+591 (3) 842-3344",
                "detalle": "Educación Semipresencial y Centro a Distancia"
            }
        }
    },
    {
        "id": "u-cds",
        "nombre": "Colegio Domingo Savio",
        "nombre_corto": "Colegio Domingo Savio",
        "categoria": "Educacion",
        "sector": "Educación",
        "clasificacion": "Institución",
        "descripcion": "Educación regular integral desde nivel inicial hasta bachillerato en Santa Cruz de la Sierra. Enfoque humanista, formación en valores, robótica y desarrollo integral del talento escolar.",
        "url": "https://www.colegiodomingosavio.edu.bo/",
        "estado": "Activo",
        "badge": "Institución · Santa Cruz",
        "icono": "ri-book-read-line",
        "color": "#24282B",
        "logo_img": "assets/images/CBDS.png",
        "departamentos": [
            "SC"
        ],
        "ubicacion_confirmada": "Santa Cruz",
        "ciudad_municipio": "Santa Cruz de la Sierra",
        "sedes_info": {
            "SC": {
                "sede": "Colegio Domingo Savio - Santa Cruz",
                "direccion": "Av. Beni y 3er Anillo Externo",
                "telefono": "+591 (3) 344-4333",
                "detalle": "Nivel inicial, primario y secundario con laboratorios tecnológicos y campus deportivo"
            }
        }
    },
    {
        "id": "u-cbt",
        "nombre": "Colegio Británico Tarija",
        "nombre_corto": "Colegio Británico Tarija",
        "categoria": "Educacion",
        "sector": "Educación",
        "clasificacion": "Institución con socios",
        "descripcion": "Propuesta educativa escolar bilingüe y de alta calidad pedagógica en Tarija, desarrollada en alianza con socios institucionales y con proyección académica internacional.",
        "url": "https://britanicotarija.edu.bo/",
        "estado": "Activo",
        "badge": "Institución con socios · Tarija",
        "icono": "ri-global-line",
        "color": "#1E3A8A",
        "logo_img": "assets/images/Colegio Britanico.png",
        "departamentos": [
            "TJ"
        ],
        "ubicacion_confirmada": "Tarija",
        "ciudad_municipio": "Tarija",
        "sedes_info": {
            "TJ": {
                "sede": "Colegio Británico Tarija",
                "direccion": "Zona Central / Las Panosas, Tarija",
                "telefono": "+591 (4) 664-2190",
                "detalle": "Educación bilingüe con enfoque en tecnología, desarrollo del pensamiento crítico y valores"
            }
        }
    },
    {
        "id": "u-itds",
        "nombre": "Instituto Técnico Domingo Savio (ITDS)",
        "nombre_corto": "Instituto Técnico ITDS",
        "categoria": "Educacion",
        "sector": "Educación",
        "clasificacion": "Marca de ITDS S.R.L.",
        "descripcion": "Formación técnica superior y media orientada a la rápida inserción laboral. Carreras prácticas con talleres equipados y convenios empresariales en Santa Cruz de la Sierra y Tarija.",
        "url": "https://itds.edu.bo",
        "estado": "Activo",
        "badge": "Marca de ITDS S.R.L. · SC & TJ",
        "icono": "ri-tools-line",
        "color": "#009B8E",
        "logo_img": "assets/images/ITDS.jpg",
        "departamentos": [
            "SC",
            "TJ"
        ],
        "ubicacion_confirmada": "Santa Cruz y Tarija*",
        "ciudad_municipio": "Santa Cruz de la Sierra y Tarija",
        "sedes_info": {
            "SC": {
                "sede": "ITDS Santa Cruz (ITDS S.R.L.)",
                "direccion": "Av. Beni y 3er Anillo Externo, Santa Cruz",
                "telefono": "+591 (3) 344-4333",
                "detalle": "Talleres tecnológicos, contabilidad, diseño gráfico y redes de computación"
            },
            "TJ": {
                "sede": "ITDS Tarija (ITDS S.R.L.)",
                "direccion": "Av. Circunvalación esquina Av. La Paz, Tarija",
                "telefono": "+591 (4) 664-2190",
                "detalle": "Carreras técnicas con alta vinculación laboral e industrial en el sur del país"
            }
        }
    },
    {
        "id": "u-indosa",
        "nombre": "Instituto Domingo Savio (INDOSA)",
        "nombre_corto": "Instituto INDOSA",
        "categoria": "Educacion",
        "sector": "Educación",
        "clasificacion": "Marca de INDOSA S.R.L.",
        "descripcion": "Unidad técnica operada bajo la personería de INDOSA S.R.L. en Santa Cruz de la Sierra, especializada en programas de capacitación práctica, comercial y oficios de alta demanda.",
        "url": "https://portal.itds.edu.bo/#/login?next=%2Fhome",
        "estado": "Activo",
        "badge": "Marca de INDOSA S.R.L. · Santa Cruz",
        "icono": "ri-medal-line",
        "color": "#0D9488",
        "logo_img": "assets/images/INDOSA.png",
        "departamentos": [
            "SC"
        ],
        "ubicacion_confirmada": "Santa Cruz",
        "ciudad_municipio": "Santa Cruz de la Sierra",
        "sedes_info": {
            "SC": {
                "sede": "INDOSA S.R.L. Santa Cruz",
                "direccion": "Santa Cruz de la Sierra, Bolivia",
                "telefono": "+591 (3) 344-4333",
                "detalle": "Programas de capacitación modular y certificación técnica aplicada al ámbito empresarial"
            }
        }
    },
    {
        "id": "u-sfic",
        "nombre": "South Florida International College (SFIC)",
        "nombre_corto": "SFIC Miami (EE. UU.)",
        "categoria": "Educacion",
        "sector": "Educación",
        "clasificacion": "Institución en EE. UU.",
        "descripcion": "Institución de educación superior con campus en Doral (Miami-Dade, Florida), Estados Unidos. Impulsa la internacionalización del holding con dobles titulaciones y programas ejecutivos en el mercado norteamericano.",
        "url": "https://sficollege.com",
        "estado": "Activo",
        "badge": "Institución en EE. UU. · Miami-Dade",
        "icono": "ri-earth-line",
        "color": "#2563EB",
        "logo_img": "assets/images/SFIC.png",
        "departamentos": [
            "SC"
        ],
        "es_internacional": true,
        "ubicacion_confirmada": "Florida, Estados Unidos",
        "ciudad_municipio": "Doral, condado de Miami-Dade",
        "sedes_info": {
            "SC": {
                "sede": "Oficina de Enlace Internacional Bolivia (SFIC)",
                "direccion": "Av. Beni y 3er Anillo Externo (Campus UPDS), Santa Cruz",
                "telefono": "+1 (305) 555-0199 | +591 (3) 344-4333",
                "detalle": "Sede central en Doral, Miami-Dade (Florida, EE. UU.). Coordinación de admisiones, doble grado y convalidación para toda Bolivia"
            }
        }
    },
    {
        "id": "u-eiag",
        "nombre": "Escuela Internacional de Alta Gestión (EIAG)",
        "nombre_corto": "Escuela EIAG (Alta Gestión)",
        "categoria": "Educacion",
        "sector": "Educación",
        "clasificacion": "Unidad de UPDS",
        "descripcion": "Escuela de posgrado y formación ejecutiva de la UPDS. Programas de maestrías (MBA), diplomados especializados y consultoría corporativa con presencia física y virtual en las 9 sedes departamentales.",
        "url": "https://posgrado.upds.edu.bo",
        "estado": "Activo",
        "badge": "Unidad de UPDS · 9 Sedes",
        "icono": "ri-briefcase-line",
        "color": "#4338CA",
        "logo_img": "assets/images/EIAG.jpg",
        "departamentos": [
            "SC",
            "LP",
            "CB",
            "TJ",
            "CH",
            "PT",
            "OR",
            "BN",
            "PA"
        ],
        "ubicacion_confirmada": "Los 9 departamentos",
        "ciudad_municipio": "Oficinas en las 9 sedes de UPDS",
        "sedes_info": {
            "SC": {
                "sede": "EIAG Central Santa Cruz",
                "direccion": "Campus UPDS, Av. Beni y 3er Anillo Externo",
                "telefono": "+591 (3) 344-4333",
                "detalle": "Maestrías ejecutivas, diplomados corporativos y programas in-company"
            },
            "LP": {
                "sede": "EIAG Sede La Paz",
                "direccion": "San Jorge, Av. 20 de Octubre",
                "telefono": "+591 (2) 244-8800",
                "detalle": "Especialidades en gestión pública, derecho corporativo y finanzas"
            },
            "CB": {
                "sede": "EIAG Sede Cochabamba",
                "direccion": "Av. Villazón Km 3.5",
                "telefono": "+591 (4) 425-7710",
                "detalle": "Diplomados en innovación, agronegocios e ingeniería gerencial"
            },
            "TJ": {
                "sede": "EIAG Sede Tarija",
                "direccion": "Av. Circunvalación esquina Av. La Paz",
                "telefono": "+591 (4) 664-2190",
                "detalle": "Posgrados en comercio internacional y energía"
            },
            "CH": {
                "sede": "EIAG Sede Sucre",
                "direccion": "Calle España esq. San Alberto N° 210",
                "telefono": "+591 (4) 645-1212",
                "detalle": "Posgrados en ciencias jurídicas y administración institucional"
            },
            "PT": {
                "sede": "EIAG Sede Potosí",
                "direccion": "Av. Sevilla frente a la Estación Central",
                "telefono": "+591 (2) 622-4545",
                "detalle": "Programas de gestión tributaria, minería y finanzas"
            },
            "OR": {
                "sede": "EIAG Sede Oruro",
                "direccion": "Calle Pagador entre Bolívar y Sucre",
                "telefono": "+591 (2) 527-3100",
                "detalle": "Diplomados en comercio exterior, auditoría y sistemas"
            },
            "BN": {
                "sede": "EIAG Sede Trinidad",
                "direccion": "Av. Pedro Ignacio Muiba N° 450",
                "telefono": "+591 (3) 462-8900",
                "detalle": "Capacitación continua para líderes y funcionarios regionales"
            },
            "PA": {
                "sede": "EIAG Sede Cobija",
                "direccion": "Av. 9 de Febrero s/n, Zona Central",
                "telefono": "+591 (3) 842-3344",
                "detalle": "Programas virtuales y semipresenciales para la Amazonía"
            }
        }
    },
    {
        "id": "u-adi",
        "nombre": "Academia de Idiomas UPDS (ADI)",
        "nombre_corto": "Academia de Idiomas (ADI)",
        "categoria": "Educacion",
        "sector": "Educación",
        "clasificacion": "Unidad de UPDS",
        "descripcion": "Centro especializado de idiomas de la UPDS. Programas comunicativos y certificaciones internacionales en inglés, portugués y lenguas originarias con oficinas y aulas en las 9 sedes de UPDS.",
        "url": "https://adi.upds.edu.bo/",
        "estado": "Activo",
        "badge": "Unidad de UPDS · 9 Sedes",
        "icono": "ri-translate-2",
        "color": "#059669",
        "logo_img": "assets/images/ADI.png",
        "departamentos": [
            "SC",
            "LP",
            "CB",
            "TJ",
            "CH",
            "PT",
            "OR",
            "BN",
            "PA"
        ],
        "ubicacion_confirmada": "Los 9 departamentos",
        "ciudad_municipio": "Inscripciones disponibles en las 9 sedes",
        "sedes_info": {
            "SC": {
                "sede": "ADI Central Santa Cruz",
                "direccion": "Campus UPDS, Av. Beni y 3er Anillo Externo",
                "telefono": "+591 (3) 344-4333",
                "detalle": "Laboratorios de inmersión lingüística y certificaciones TOEFL / IELTS"
            },
            "LP": {
                "sede": "ADI Sede La Paz & El Alto",
                "direccion": "San Jorge / Ceja El Alto",
                "telefono": "+591 (2) 244-8800",
                "detalle": "Cursos acelerados de inglés y portugués comercial"
            },
            "CB": {
                "sede": "ADI Sede Cochabamba",
                "direccion": "Av. Villazón Km 3.5",
                "telefono": "+591 (4) 425-7710",
                "detalle": "Inglés técnico para ingeniería y negocios"
            },
            "TJ": {
                "sede": "ADI Sede Tarija",
                "direccion": "Av. Circunvalación esquina Av. La Paz",
                "telefono": "+591 (4) 664-2190",
                "detalle": "Programas infantiles, juveniles y universitarios"
            },
            "CH": {
                "sede": "ADI Sede Sucre",
                "direccion": "Calle España esq. San Alberto N° 210",
                "telefono": "+591 (4) 645-1212",
                "detalle": "Cursos modulares presenciales e intensivos"
            },
            "PT": {
                "sede": "ADI Sede Potosí",
                "direccion": "Av. Sevilla frente a la Estación Central",
                "telefono": "+591 (2) 622-4545",
                "detalle": "Niveles A1 a C1 con docentes calificados"
            },
            "OR": {
                "sede": "ADI Sede Oruro",
                "direccion": "Calle Pagador entre Bolívar y Sucre",
                "telefono": "+591 (2) 527-3100",
                "detalle": "Certificaciones de suficiencia en lenguas extranjeras"
            },
            "BN": {
                "sede": "ADI Sede Trinidad",
                "direccion": "Av. Pedro Ignacio Muiba N° 450",
                "telefono": "+591 (3) 462-8900",
                "detalle": "Modalidades semipresenciales y virtuales con tutorías"
            },
            "PA": {
                "sede": "ADI Sede Cobija",
                "direccion": "Av. 9 de Febrero s/n, Zona Central",
                "telefono": "+591 (3) 842-3344",
                "detalle": "Aulas multimedia y plataformas digitales 24/7"
            }
        }
    },
    {
        "id": "u-cardiosalud",
        "nombre": "Clínica CardioSalud – Domingo Savio",
        "nombre_corto": "Clínica CardioSalud",
        "categoria": "Salud",
        "sector": "Salud",
        "clasificacion": "Clínica",
        "descripcion": "Institución de salud de alta especialidad en Santa Cruz de la Sierra. Centro médico cardiológico, diagnóstico avanzado, laboratorio clínico y atención ambulatoria e internación de calidad accesible.",
        "url": "https://www.findglocal.com/BO/Santa-Cruz-de-la-Sierra/112102774253543/CardioSalud-Cl%C3%ADnicas-Domingo-Savio",
        "estado": "Activo",
        "badge": "Clínica · Santa Cruz",
        "icono": "ri-heart-pulse-line",
        "color": "#EF4444",
        "logo_img": "assets/images/CardioSalud.jpg",
        "departamentos": [
            "SC"
        ],
        "ubicacion_confirmada": "Santa Cruz",
        "ciudad_municipio": "Santa Cruz de la Sierra",
        "sedes_info": {
            "SC": {
                "sede": "Clínica CardioSalud – Domingo Savio",
                "direccion": "Zona Norte / Equipetrol, Santa Cruz de la Sierra",
                "telefono": "+591 (3) 345-8000",
                "detalle": "Cardiología integral, ecocardiografía, pruebas de esfuerzo, laboratorio y policonsultorios"
            }
        }
    },
    {
        "id": "u-playland",
        "nombre": "Playland / Play Land Park",
        "nombre_corto": "Playland Park",
        "categoria": "Entretenimiento",
        "sector": "Entretenimiento",
        "clasificacion": "Marca de entretenimiento",
        "descripcion": "El parque recreacional acuático y mecánico de referencia en Bolivia, situado en Warnes (carretera al norte km 11–12, Santa Cruz). Grandes piscinas con olas, toboganes de adrenalina y diversión familiar.",
        "url": "https://www.playland.bo/",
        "estado": "Activo",
        "badge": "Marca de entretenimiento · Warnes",
        "icono": "ri-riding-line",
        "color": "#F59E0B",
        "logo_img": "assets/images/PLAYLAND.jpg",
        "departamentos": [
            "SC"
        ],
        "ubicacion_confirmada": "Santa Cruz",
        "ciudad_municipio": "Warnes, carretera al norte, km 11–12",
        "sedes_info": {
            "SC": {
                "sede": "Playland / Play Land Park Warnes",
                "direccion": "Warnes, Carretera al Norte Km 11–12, Santa Cruz",
                "telefono": "+591 (3) 385-2000",
                "detalle": "Parque temático acuático y mecánico, piscinas gigantes, áreas de eventos corporativos y restaurantes"
            }
        }
    },
    {
        "id": "u-westgate",
        "nombre": "Westgate",
        "nombre_corto": "Westgate Inmobiliaria",
        "categoria": "Inmobiliario",
        "sector": "Inmobiliario",
        "clasificacion": "Alianza empresarial",
        "descripcion": "Alianza empresarial en el sector de desarrollo inmobiliario, estructuración de proyectos urbanos y gestión de activos habitacionales y comerciales en Santa Cruz de la Sierra.",
        "url": "https://www.westgateresorts.com/es/",
        "estado": "Activo",
        "badge": "Alianza empresarial · Santa Cruz",
        "icono": "ri-building-line",
        "color": "#6366F1",
        "logo_img": "assets/images/WESTGAT.jpg",
        "departamentos": [
            "SC"
        ],
        "ubicacion_confirmada": "Santa Cruz",
        "ciudad_municipio": "Santa Cruz de la Sierra",
        "sedes_info": {
            "SC": {
                "sede": "Westgate Desarrollos Inmobiliarios",
                "direccion": "Equipetrol Norte, Santa Cruz de la Sierra",
                "telefono": "+591 (3) 345-9900",
                "detalle": "Proyectos habitacionales modernos, inversión patrimonial y desarrollo de infraestructura urbana"
            }
        }
    },
    {
        "id": "u-amara",
        "nombre": "Hotel Amara",
        "nombre_corto": "Hotel Amara",
        "categoria": "Hoteleria",
        "sector": "Hotelería",
        "clasificacion": "Unidad en apertura",
        "descripcion": "Nueva unidad de hospitalidad y hotelería de Grupo Pacheco actualmente en etapa de apertura.",
        "url": "",
        "estado": "Activo",
        "badge": "Hotelería · En apertura",
        "icono": "ri-hotel-line",
        "color": "#B45309",
        "logo_img": "",
        "departamentos": ["SC"],
        "ubicacion_confirmada": "Santa Cruz",
        "ciudad_municipio": "Santa Cruz de la Sierra",
        "sedes_info": {
            "SC": {
                "sede": "Hotel Amara",
                "direccion": "Santa Cruz de la Sierra, Bolivia",
                "telefono": "+591 (3) 344-4333",
                "detalle": "Proyecto hotelero y de hospitalidad de Grupo Pacheco en etapa de apertura"
            }
        }
    }
],

  departamentos: [
    {
      id: "SC",
      nombre: "Santa Cruz",
      capital: "Santa Cruz de la Sierra",
      sede_tipo: "Sede Central & Corporativa",
      descripcion: "Epicentro administrativo e institucional de Grupo Pacheco. Alberga la Casa Matriz, Campus Central UPDS, Colegio Británico (CBDS), Play Land Park, Instituto Técnico y Red de Clínicas.",
      direccion: "Av. Beni y 3er Anillo Externo, Edificio Corporativo Pacheco",
      contacto: "+591 (3) 344-4333 | santacruz@grupopacheco.bo"
    },
    {
      id: "LP",
      nombre: "La Paz / El Alto",
      capital: "Nuestra Señora de La Paz",
      sede_tipo: "Sede Regional Andina",
      descripcion: "Campus Universitario UPDS La Paz (San Jorge) y El Alto, Escuela de Posgrado, centros de investigación y extensión técnica.",
      direccion: "Zona San Jorge, Av. 20 de Octubre esq. Campos / El Alto Ceja",
      contacto: "+591 (2) 244-8800 | lapaz@grupopacheco.bo"
    },
    {
      id: "CB",
      nombre: "Cochabamba",
      capital: "Cochabamba",
      sede_tipo: "Campus Universitario Regional",
      descripcion: "Moderno campus UPDS en el corazón de Bolivia con carreras de ingeniería, ciencias empresariales, aulas interactivas y centros de extensión.",
      direccion: "Av. Villazón Km 3.5, Zona Quintanilla / Centro de la ciudad",
      contacto: "+591 (4) 425-7710 | cochabamba@grupopacheco.bo"
    },
    {
      id: "TJ",
      nombre: "Tarija",
      capital: "Tarija",
      sede_tipo: "Campus Universitario Regional",
      descripcion: "Consolidada infraestructura universitaria UPDS en el sur del país, con programas de pregrado, posgrado y convenios estratégicos regionales.",
      direccion: "Av. Circunvalación esquina Av. La Paz, Tarija",
      contacto: "+591 (4) 664-2190 | tarija@grupopacheco.bo"
    },
    {
      id: "CH",
      nombre: "Chuquisaca",
      capital: "Sucre",
      sede_tipo: "Sede Universitaria Regional",
      descripcion: "Presencia en la capital histórica de Bolivia impartiendo formación por competencias, ciencias jurídicas, ciencias sociales y diplomados.",
      direccion: "Calle España esq. San Alberto N° 210, Sucre",
      contacto: "+591 (4) 645-1212 | sucre@grupopacheco.bo"
    },
    {
      id: "PT",
      nombre: "Potosí",
      capital: "Potosí",
      sede_tipo: "Sede Académica Regional",
      descripcion: "Sede académica UPDS orientada al impulso del talento joven en áreas empresariales, ingeniería de sistemas y carreras humanísticas.",
      direccion: "Av. Sevilla frente a la Estación Central, Potosí",
      contacto: "+591 (2) 622-4545 | potosi@grupopacheco.bo"
    },
    {
      id: "OR",
      nombre: "Oruro",
      capital: "Oruro",
      sede_tipo: "Campus Universitario Regional",
      descripcion: "Campus universitario UPDS con enfoque en comercio exterior, logística, administración, contaduría y tecnología.",
      direccion: "Calle Pagador entre Bolívar y Sucre, Oruro",
      contacto: "+591 (2) 527-3100 | oruro@grupopacheco.bo"
    },
    {
      id: "BN",
      nombre: "Beni",
      capital: "Trinidad",
      sede_tipo: "Campus Regional Amazónico",
      descripcion: "Campus universitario y de extensión en Trinidad, fortaleciendo el acceso a la educación superior en el oriente amazónico boliviano.",
      direccion: "Av. Pedro Ignacio Muiba N° 450, Trinidad",
      contacto: "+591 (3) 462-8900 | beni@grupopacheco.bo"
    },
    {
      id: "PA",
      nombre: "Pando",
      capital: "Cobija",
      sede_tipo: "Sede Universitaria & Distancia",
      descripcion: "Punto de enlace académico en el extremo norte del país, garantizando profesionalización universitaria y educación continua a distancia.",
      direccion: "Av. 9 de Febrero s/n, Zona Central, Cobija",
      contacto: "+591 (3) 842-3344 | pando@grupopacheco.bo"
    }
  ],

  sistemas: [
    {
      "id": "sys-sac",
      "nombre": "Sistema SAC (E-Ticket)",
      "tipo": "Interno",
      "categoria": "Sistemas Internos",
      "descripcion": "Sistema de Atención al Colaborador y mesa de ayuda institucional para solicitudes, soporte técnico y requerimientos de TI.",
      "url": "https://ticket.upds.edu.bo/account/login",
      "icono": "ri-customer-service-2-line",
      "logo_img": "assets/icons/eticket.svg",
      "color": "#1E40AF"
    },
    {
      "id": "sys-galileo",
      "nombre": "GALILEO",
      "tipo": "Interno",
      "categoria": "Sistemas Internos",
      "descripcion": "Plataforma educativa y campus virtual institucional para distribución de material de estudio, exámenes y foros colaborativos.",
      "url": "https://galileo.upds.edu.bo/Login",
      "icono": "ri-computer-line",
      "logo_img": "assets/icons/upds-acad.svg",
      "color": "#111317"
    },
    {
      "id": "sys-galileo-v2",
      "nombre": "GALILEO V2",
      "tipo": "Interno",
      "categoria": "Sistemas Internos",
      "descripcion": "Segunda versión interactiva del campus virtual institucional con entorno optimizado y recursos didácticos modernos.",
      "url": "https://galileov2.upds.edu.bo/Login",
      "icono": "ri-laptop-line",
      "logo_img": "assets/icons/upds-acad.svg",
      "color": "#111317"
    },
    {
      "id": "sys-saads-v2",
      "nombre": "SAADS V2",
      "tipo": "Interno",
      "categoria": "Sistemas Internos",
      "descripcion": "Sistema central de gestión académica y administrativa para registro de calificaciones, kardex estudiantil y control escolar.",
      "url": "https://saadsv2.upds.edu.bo/Login",
      "icono": "ri-apps-2-line",
      "logo_img": "assets/icons/upds-acad.svg",
      "color": "#111317"
    },
    {
      "id": "sys-bi-rectorado",
      "nombre": "Power BI - Tablero Rectorado",
      "tipo": "Interno",
      "categoria": "Sistemas Internos",
      "descripcion": "Reportes analíticos, métricas de gestión e indicadores ejecutivos de Rectorado y sedes regionales.",
      "url": "https://app.powerbi.com/groups/f01eaf67-0c33-49f2-bd0e-62be821bb2f5/reports/0058986b-9c15-4234-93fa-230c8e85be9f/116f81e5ecd51809a0ac?experience=power-bi",
      "icono": "ri-bar-chart-box-line",
      "logo_img": "assets/icons/powerbi.svg",
      "color": "#F59E0B"
    },
    {
      "id": "sys-bi-corporativo",
      "nombre": "Power BI - Tablero Corporativo",
      "tipo": "Interno",
      "categoria": "Sistemas Internos",
      "descripcion": "Cuadro de mando integral, métricas de rendimiento y analítica estratégica para la dirección del holding.",
      "url": "https://app.powerbi.com/groups/f01eaf67-0c33-49f2-bd0e-62be821bb2f5/reports/24ca4945-bb65-4a58-a3b0-37c23b0c68c8/116f81e5ecd51809a0ac?experience=power-bi",
      "icono": "ri-pie-chart-2-line",
      "logo_img": "assets/icons/powerbi.svg",
      "color": "#D97706"
    },
    {
      "id": "sys-sap-prod",
      "nombre": "SAP",
      "tipo": "Externo",
      "categoria": "Sistemas Externos",
      "descripcion": "ERP corporativo en la nube para compras, presupuesto, contabilidad centralizada y tesorería corporativa.",
      "url": "https://adee9omkd.accounts.cloud.sap/saml2/idp/sso/adee9omkd.accounts.ondemand.com",
      "icono": "ri-cloud-line",
      "logo_img": "assets/icons/sap.svg",
      "color": "#0284C7"
    },
    {
      "id": "sys-salar",
      "nombre": "SALAR - Software de RRHH",
      "tipo": "Externo",
      "categoria": "Sistemas Externos",
      "descripcion": "Plataforma integral de nóminas, gestión del talento humano y planillas de sueldos de Grupo Pacheco.",
      "url": "https://grupopacheco.salar11.net/ingresar.aspx?ReturnUrl=/",
      "icono": "ri-team-line",
      "logo_img": "assets/icons/salar.svg",
      "color": "#0B1F4D"
    },
    {
      "id": "sys-m365",
      "nombre": "Office 365",
      "tipo": "M365",
      "categoria": "Office 365 & Documentos",
      "descripcion": "Suite de productividad y aplicaciones cloud Microsoft 365 para toda la corporación.",
      "url": "https://www.office.com",
      "icono": "ri-microsoft-line",
      "logo_img": "assets/icons/microsoft365.svg",
      "color": "#D83B01"
    },
    {
      "id": "sys-outlook",
      "nombre": "Outlook Corporativo",
      "tipo": "M365",
      "categoria": "Office 365 & Documentos",
      "descripcion": "Correo institucional oficial con calendario corporativo integrado y libreta de direcciones.",
      "url": "https://outlook.office.com",
      "icono": "ri-mail-line",
      "logo_img": "assets/icons/outlook.svg",
      "color": "#0078D4"
    },
    {
      "id": "sys-teams",
      "nombre": "Microsoft Teams",
      "tipo": "M365",
      "categoria": "Office 365 & Documentos",
      "descripcion": "Comunicaciones empresariales, reuniones virtuales y canales colaborativos de trabajo.",
      "url": "https://teams.microsoft.com",
      "icono": "ri-video-chat-line",
      "logo_img": "assets/icons/teams.svg",
      "color": "#5059C9"
    },
    {
      "id": "sys-onedrive",
      "nombre": "OneDrive",
      "tipo": "M365",
      "categoria": "Office 365 & Documentos",
      "descripcion": "Almacenamiento seguro en la nube para respaldos, intercambio de archivos y sincronización.",
      "url": "https://onedrive.live.com",
      "icono": "ri-cloud-line",
      "logo_img": "assets/icons/onedrive.svg",
      "color": "#0078D4"
    },
    {
      "id": "sys-sharepoint",
      "nombre": "SharePoint Holding",
      "tipo": "M365",
      "categoria": "Office 365 & Documentos",
      "descripcion": "Portal de intranet corporativa, noticias oficiales y repositorio centralizado de documentación.",
      "url": "https://grupopacheco.sharepoint.com",
      "icono": "ri-folders-line",
      "logo_img": "assets/icons/sharepoint.svg",
      "color": "#038387"
    }
  ],

  gestion_documental: {
    titulo: "Gestión Documental Corporativa",
    subtitulo: "Procedimientos, políticas y formularios vigentes",
    url: "https://grupopacheco.sharepoint.com/sites/gestion-documental",
    responsable: "Lic. Álex Apaza",
    pendiente_validacion: true
  },

  novedades: {
    mostrar_agenda: true,
    comunicados: [
      {
        id: "com-1",
        ambito: "Grupo",
        titulo: "Calendario de cierre de gestión 2026",
        resumen: "Fechas de entrega de información y de cierre para todas las empresas del Grupo. Revisa el detalle con el área financiera de tu empresa.",
        contenido: "Se comunica a todas las gerencias administrativas, financieras y áreas operativas de Grupo Pacheco el cronograma oficial de cierre contable y presupuestario de la gestión 2026. Para coordinar entregas y conciliaciones intercompañía, comunicarse con Administración y Finanzas Corporativas.",
        area: "Comunicación corporativa",
        fecha: "02/12/2026",
        destacado: true
      },
      {
        id: "com-2",
        ambito: "Grupo",
        titulo: "Mantenimiento programado de SAP este fin de semana",
        resumen: "Actualización de seguridad y respaldo en servidores SAP entre sábado 22:00 y domingo 04:00.",
        contenido: "El área de Tecnología y Transformación Digital realizará ventanas de mantenimiento preventivo en SAP. Durante ese horario el acceso permanecerá intermitente.",
        area: "Tecnología",
        fecha: "01/12/2026",
        destacado: false
      },
      {
        id: "com-3",
        ambito: "Educación",
        titulo: "Capacitación en Microsoft Teams para nuevos ingresos",
        resumen: "Sesiones prácticas de onboarding digital para docentes y colaboradores administrativos.",
        contenido: "Invitamos a los colaboradores incorporados en el último mes a participar de los talleres virtuales de productividad Microsoft 365.",
        area: "Gestión Humana",
        fecha: "30/11/2026",
        destacado: false
      },
      {
        id: "com-4",
        ambito: "Grupo",
        titulo: "Actividad de integración de fin de año: inscripciones abiertas",
        resumen: "Confirma tu asistencia hasta el 16 de diciembre a través del formulario interno.",
        contenido: "Celebramos los logros del año con toda la familia de Grupo Pacheco. Registra tu participación con tu jefatura directa o Gestión Humana.",
        area: "Gestión Humana",
        fecha: "28/11/2026",
        destacado: false
      }
    ],
    agenda: [
      { id: "ag-1", dia: "15", mes: "DIC", titulo: "Capacitación: Microsoft Teams", hora: "15:00", lugar: "Sala de capacitación", area: "Sistemas" },
      { id: "ag-2", dia: "18", mes: "DIC", titulo: "Reunión general del Grupo", hora: "10:00", lugar: "Teams", area: "Gerencia General" },
      { id: "ag-3", dia: "19", mes: "DIC", titulo: "Integración de fin de año", hora: "19:00", lugar: "Por confirmar", area: "Gestión Humana" }
    ]
  },

  cumpleanos: [
    { id: "cum-1", nombre: "María Fernanda Rojas", cargo: "Directora Académica", empresa: "Colegio Domingo Savio", dia: 15, mes: 12, activo: true },
    { id: "cum-2", nombre: "Jorge Luis Camacho", cargo: "Jefe de Sistemas", empresa: "UPDS", dia: 16, mes: 12, activo: true },
    { id: "cum-3", nombre: "Daniela Suárez", cargo: "Analista Contable", empresa: "ITDS", dia: 18, mes: 12, activo: true },
    { id: "cum-4", nombre: "Ricardo Vaca", cargo: "Coordinador de Ventas", empresa: "Play Land Park", dia: 20, mes: 12, activo: true }
  ],

  responsables: [
    { id: "resp-1", seccion: "Novedades y Comunicados", titular: "Lic. Ahmed Mustaf...", suplente: "Analista de Marketing", ultima_revision: "2026-12-15", frecuencia: "Semanal" },
    { id: "resp-2", seccion: "Agenda Institucional", titular: "Lic. Rina Machicado", suplente: "Asistente de Gerencia", ultima_revision: "2026-12-15", frecuencia: "Semanal" },
    { id: "resp-3", seccion: "Cumpleaños (Fase 1 CSV)", titular: "Lic. Rina Machicado", suplente: "Analista de Gestión Humana", ultima_revision: "2026-12-01", frecuencia: "Mensual" },
    { id: "resp-4", seccion: "Sistemas y Apps M365", titular: "Ing. Celso Baldivieso", suplente: "Soporte TI Corporativo", ultima_revision: "2026-12-10", frecuencia: "Mensual" },
    { id: "resp-5", seccion: "Gestión Documental (SharePoint)", titular: "Lic. Álex Apaza", suplente: "Auditoría Interna", ultima_revision: "2026-12-10", frecuencia: "Trimestral" },
    { id: "resp-6", seccion: "Quiénes Somos y Organigrama", titular: "Dirección Corporativa", suplente: "Marketing Corporativo", ultima_revision: "2026-12-07", frecuencia: "Semestral" }
  ]
};

const Store = {
  /**
   * Inicializa los datos en LocalStorage si no existen o actualiza a versión 21
   */
  init() {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (!stored) {
        INITIAL_CORPORATE_DATA.version = 21;
        this.save(INITIAL_CORPORATE_DATA);
        return INITIAL_CORPORATE_DATA;
      }
      const parsed = JSON.parse(stored);
      // Migración automática a versión 21
      if (!parsed.version || parsed.version < 21 || !parsed.sistemas || parsed.sistemas.length < 5) {
        console.log("Actualizando base de datos local a versión 21...");
        parsed.unidades = INITIAL_CORPORATE_DATA.unidades;
        parsed.sistemas = INITIAL_CORPORATE_DATA.sistemas;
        parsed.liderazgo = INITIAL_CORPORATE_DATA.liderazgo;
        parsed.empresa.mision = INITIAL_CORPORATE_DATA.empresa.mision;
        parsed.empresa.vision = INITIAL_CORPORATE_DATA.empresa.vision;
        parsed.empresa.proposito = INITIAL_CORPORATE_DATA.empresa.proposito;
        parsed.empresa.valores = INITIAL_CORPORATE_DATA.empresa.valores;
        parsed.empresa.campo_juego = INITIAL_CORPORATE_DATA.empresa.campo_juego;
        parsed.historia = INITIAL_CORPORATE_DATA.historia;
        parsed.gestion_humana = INITIAL_CORPORATE_DATA.gestion_humana;
        parsed.organigrama = INITIAL_CORPORATE_DATA.organigrama;
        if (!parsed.gestion_documental) parsed.gestion_documental = INITIAL_CORPORATE_DATA.gestion_documental;
        if (!parsed.novedades) parsed.novedades = INITIAL_CORPORATE_DATA.novedades;
        if (!parsed.cumpleanos) parsed.cumpleanos = INITIAL_CORPORATE_DATA.cumpleanos;
        if (!parsed.responsables) parsed.responsables = INITIAL_CORPORATE_DATA.responsables;
        parsed.version = 21;
        this.save(parsed);
        return parsed;
      }
      return parsed;
    } catch (e) {
      console.warn("Fallo al acceder a localStorage. Usando datos iniciales.", e);
      return INITIAL_CORPORATE_DATA;
    }
  },

  get() {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (e) {
      console.error("Error al leer datos:", e);
    }
    return this.init();
  },

  save(data) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      window.dispatchEvent(new CustomEvent('pacheco:store-changed', { detail: data }));
      return true;
    } catch (e) {
      console.error("Error al guardar en localStorage:", e);
      return false;
    }
  },

  reset() {
    const clone = JSON.parse(JSON.stringify(INITIAL_CORPORATE_DATA));
    this.save(clone);
    return clone;
  },

  // CRUD Unidades
  addUnidad(unidad) {
    const db = this.get();
    unidad.id = 'u-' + Date.now();
    if (!unidad.color) unidad.color = '#009B8E';
    if (!unidad.icono) unidad.icono = 'ri-building-line';
    if (!unidad.logo_img) unidad.logo_img = 'assets/images/Logo.jpeg';
    if (!unidad.departamentos) unidad.departamentos = ['SC'];
    db.unidades.unshift(unidad);
    this.save(db);
    return unidad;
  },

  updateUnidad(id, updatedFields) {
    const db = this.get();
    const index = db.unidades.findIndex(u => u.id === id);
    if (index !== -1) {
      db.unidades[index] = { ...db.unidades[index], ...updatedFields };
      this.save(db);
      return db.unidades[index];
    }
    return null;
  },

  deleteUnidad(id) {
    const db = this.get();
    db.unidades = db.unidades.filter(u => u.id !== id);
    this.save(db);
    return true;
  },

  // CRUD Sistemas
  addSistema(sistema) {
    const db = this.get();
    sistema.id = 'sys-' + Date.now();
    if (!sistema.icono) sistema.icono = 'ri-link-m';
    if (!sistema.color) sistema.color = '#009B8E';
    db.sistemas.unshift(sistema);
    this.save(db);
    return sistema;
  },

  updateSistema(id, updatedFields) {
    const db = this.get();
    const index = db.sistemas.findIndex(s => s.id === id);
    if (index !== -1) {
      db.sistemas[index] = { ...db.sistemas[index], ...updatedFields };
      this.save(db);
      return db.sistemas[index];
    }
    return null;
  },

  deleteSistema(id) {
    const db = this.get();
    db.sistemas = db.sistemas.filter(s => s.id !== id);
    this.save(db);
    return true;
  },

  updateMisionVision(mision, vision) {
    const db = this.get();
    if (mision) db.empresa.mision = mision;
    if (vision) db.empresa.vision = vision;
    this.save(db);
    return db.empresa;
  },

  updateGestionDocumental(fields) {
    const db = this.get();
    db.gestion_documental = { ...(db.gestion_documental || {}), ...fields };
    this.save(db);
    return db.gestion_documental;
  },

  toggleAgenda(visible) {
    const db = this.get();
    if (!db.novedades) db.novedades = { mostrar_agenda: true, comunicados: [], agenda: [] };
    db.novedades.mostrar_agenda = Boolean(visible);
    this.save(db);
    return db.novedades;
  },

  addComunicado(item) {
    const db = this.get();
    if (!db.novedades) db.novedades = { mostrar_agenda: true, comunicados: [], agenda: [] };
    item.id = 'com-' + Date.now();
    if (item.destacado) {
      db.novedades.comunicados.forEach(c => { c.destacado = false; });
    }
    db.novedades.comunicados.unshift(item);
    this.save(db);
    return item;
  },

  deleteComunicado(id) {
    const db = this.get();
    if (!db.novedades) return false;
    db.novedades.comunicados = db.novedades.comunicados.filter(c => c.id !== id);
    this.save(db);
    return true;
  },

  addAgenda(item) {
    const db = this.get();
    if (!db.novedades) db.novedades = { mostrar_agenda: true, comunicados: [], agenda: [] };
    item.id = 'ag-' + Date.now();
    db.novedades.agenda.push(item);
    this.save(db);
    return item;
  },

  deleteAgenda(id) {
    const db = this.get();
    if (!db.novedades) return false;
    db.novedades.agenda = db.novedades.agenda.filter(a => a.id !== id);
    this.save(db);
    return true;
  },

  addCumpleano(item) {
    const db = this.get();
    if (!db.cumpleanos) db.cumpleanos = [];
    item.id = 'cum-' + Date.now();
    item.activo = item.activo !== false;
    db.cumpleanos.unshift(item);
    this.save(db);
    return item;
  },

  replaceCumpleanos(list) {
    const db = this.get();
    db.cumpleanos = list;
    this.save(db);
    return db.cumpleanos;
  },

  deleteCumpleano(id) {
    const db = this.get();
    db.cumpleanos = (db.cumpleanos || []).filter(c => c.id !== id);
    this.save(db);
    return true;
  },

  addResponsable(item) {
    const db = this.get();
    if (!db.responsables) db.responsables = [];
    item.id = 'resp-' + Date.now();
    db.responsables.push(item);
    this.save(db);
    return item;
  },

  updateResponsable(id, fields) {
    const db = this.get();
    const idx = (db.responsables || []).findIndex(r => r.id === id);
    if (idx !== -1) {
      db.responsables[idx] = { ...db.responsables[idx], ...fields };
      this.save(db);
      return db.responsables[idx];
    }
    return null;
  },

  deleteResponsable(id) {
    const db = this.get();
    db.responsables = (db.responsables || []).filter(r => r.id !== id);
    this.save(db);
    return true;
  }
};

window.PachecoStore = Store;
