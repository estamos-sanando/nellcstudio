/* ==========================================================================
   PROJECTS DATA — Nellcstudio®
   Fuente única y escalable para proyectos digitales y audiovisuales.

   Cómo agregar un nuevo proyecto digital:
     Agregá un objeto en `digitalProjects` con un `layout` disponible:
     "transmedia-game" | "newsgame-editorial" | "mobile-app-demo" |
     "desktop-app-demo" | "web-case-study"

   Cómo agregar una nueva producción audiovisual:
     Agregá un objeto en `audiovisualProjects` con `size`:
     "featured" (ancho completo) | "wide" (7 cols) | "standard" (5 cols)
   ========================================================================== */
(function () {
  "use strict";

  window.NellData = {
    digitalProjects: [
      /* ------------------------------------------------------------------
         01 — NO TE RINDAS
         ------------------------------------------------------------------ */
      {
        id: "project-01",
        num: "01",
        slug: "no-te-rindas",
        layout: "transmedia-game",
        title: "NO TE RINDAS",
        category: "GAMIFICATION / TRANSMEDIA / GAME DESIGN",
        year: "",
        tagline: "Videojuego runner pixel art + extensión editorial en fanzine.",
        description: [
          "No te rindas es una experiencia interactiva desarrollada para incentivar la continuidad académica y reflexionar sobre las dificultades que atraviesan los estudiantes durante su trayectoria universitaria.",
          "Es un videojuego runner pixel art diseñado para ejecutarse directamente desde el navegador del celular, con acceso mediante un enlace o código QR.",
          "El proyecto combina una experiencia digital con una dimensión analógica y editorial: un fanzine que funciona como pieza de comunicación y punto de acceso al videojuego."
        ],
        problem:
          "Sostener la continuidad en los estudios universitarios implica atravesar obstáculos cotidianos y desmotivación. El desafío fue transformar esa experiencia en una propuesta lúdica, cercana y accesible desde el celular.",
        processTitle: "OBJETIVOS Y PROCESO",
        process: [
          "Diseño conceptual y dirección creativa.",
          "Diseño de mecánicas de juego.",
          "Diseño de experiencia interactiva.",
          "Diseño de universo visual pixel art.",
          "Desarrollo de videojuego para navegador.",
          "Articulación entre soporte físico y digital.",
          "Estrategia de comunicación transmedia.",
          "Diseño de una experiencia accesible desde dispositivos móviles."
        ],
        bridge: {
          label: "Articulación transmedia entre el videojuego y el fanzine",
          left: {
            tag: "EXPERIENCIA DIGITAL",
            title: "Videojuego runner",
            sub: "pixel art · navegador móvil (link / QR)"
          },
          connector: "COMUNICACIÓN TRANSMEDIA",
          right: {
            tag: "DIMENSIÓN ANALÓGICA",
            title: "Fanzine editorial",
            sub: "pieza impresa · punto de acceso"
          }
        },
        role: "Dirección creativa, game design, diseño de experiencia interactiva y estrategia transmedia.",
        methodology: [
          "Investigación",
          "Conceptualización",
          "Game design",
          "Diseño narrativo",
          "Comunicación transmedia"
        ],
        toolkit: ["HTML", "CSS", "JavaScript"],
        media: {
          fileLabel: "NOTERINDAS.EXE · PIXEL ART RUNNER · MOBILE WEB",
          heroImage: {
            src: "Proyectos/noterindas.png",
            alt: "Captura del videojuego pixel art No te rindas en el campus universitario, mostrando al personaje junto a la máquina expendedora y los edificios Teatro Universidad, Biblioteca y Medios de Comunicación.",
            caption: "fig. 01 — universo visual pixel art, personaje y escenario universitario"
          },
          gallery: []
        },
        cta: {
          label: "[ JUGAR EXPERIENCIA ↗ ]",
          url: "https://www.noterindasgame.com/"
        }
      },

      /* ------------------------------------------------------------------
         02 — PROYECTO CASTOR
         ------------------------------------------------------------------ */
      {
        id: "project-02",
        num: "02",
        slug: "proyecto-castor",
        layout: "newsgame-editorial",
        title: "PROYECTO CASTOR",
        category: "NEWSGAMING / INTERACTIVE NARRATIVE / GAME DESIGN",
        year: "",
        tagline: "Newsgaming sobre la introducción de castores en Tierra del Fuego (1946).",
        description: [
          "Proyecto Castor es una experiencia de newsgaming basada en la problemática ambiental de los castores en Tierra del Fuego, vinculada a su introducción en el territorio argentino en 1946.",
          "El proyecto utiliza el lenguaje del videojuego para abordar un acontecimiento histórico y ambiental, transformando información y problemáticas complejas en una experiencia interactiva."
        ],
        problem:
          "Traducir una problemática histórica y ecológica de 80 años en un formato participativo que permita comprender causa, expansión e impacto ambiental a través de la interacción.",
        processTitle: "OBJETIVOS Y PROCESO",
        process: [
          "Investigación y conceptualización narrativa.",
          "Diseño de narrativa interactiva.",
          "Traducción de una problemática ambiental a mecánicas de juego.",
          "Diseño de escenarios y niveles.",
          "Desarrollo de mecánicas y sistemas de interacción.",
          "Dirección de arte y construcción del universo visual.",
          "Newsgaming como formato de comunicación.",
          "Exploración de nuevas formas de contar acontecimientos históricos mediante experiencias digitales."
        ],
        role: "Investigación, narrativa interactiva, diseño de mecánicas, dirección de arte y desarrollo de experiencia.",
        methodology: [
          "Investigación",
          "Diseño narrativo",
          "Newsgaming",
          "Dirección de arte",
          "Diseño de interacción"
        ],
        toolkit: ["HTML", "CSS", "JavaScript"],
        media: {
          fileLabel: "CASTOR_1946.DAT · NEWSGAMING · TIERRA DEL FUEGO",
          heroImage: {
            src: "Proyectos/castor1.png",
            alt: "Pantalla de inicio de Proyecto Castor con el marco histórico 1946 — Tierra del Fuego y la pregunta: ¿Cómo una decisión tomada hace 80 años transformó un ecosistema?",
            caption: "fig. 01 — introducción narrativa y contexto histórico (1946)"
          },
          gallery: [
            {
              src: "Proyectos/castor2.png",
              alt: "Escenario del videojuego Proyecto Castor mostrando el río en Tierra del Fuego en 1965, los castores construyendo represas y una ficha informativa sobre el impacto ecológico.",
              caption: "fig. 02 — escenario interactivo, represas y capas de información ambiental (1965)"
            }
          ]
        },
        cta: {
          label: "[ EXPLORAR NEWSGAME ↗ ]",
          url: "https://castor2.vercel.app/"
        }
      },

      /* ------------------------------------------------------------------
         03 — DESPUÉS
         ------------------------------------------------------------------ */
      {
        id: "project-03",
        num: "03",
        slug: "despues",
        layout: "mobile-app-demo",
        title: "DESPUÉS",
        category: "DIGITAL PRODUCT / INTERACTIVE DESIGN / SOCIAL IMPACT",
        year: "",
        tagline: "Aplicación de acompañamiento y prevención frente a situaciones de violencia sexoafectiva.",
        description: [
          "Aplicación de acompañamiento y prevención frente a situaciones de violencia sexoafectiva.",
          "Ayuda a reconocer señales de alerta, comprender límites y acceder a recursos de orientación mediante el registro de situaciones y un botón de salida discreta."
        ],
        problem:
          "La naturalización de conductas dañinas y la falta de herramientas de orientación discretas dificultan identificar límites y buscar ayuda de forma segura.",
        processSummary:
          "Diseño y desarrollo de una aplicación que combina registro de experiencias, reflexión guiada, identificación de patrones y recursos educativos.",
        featuresTitle: "FUNCIONALIDADES",
        features: [
          "Registro de experiencias y emociones.",
          "Reflexión guiada.",
          "Exploración de patrones emocionales y relacionales.",
          "Identificación de límites.",
          "Recursos de educación íntima.",
          "Simulador de conversaciones.",
          "Herramientas de autocuidado.",
          "Acceso discreto."
        ],
        role: "Conceptualización, diseño de producto digital, arquitectura de interacción y desarrollo de experiencia.",
        methodology: [
          "Investigación",
          "Diseño de productos digitales",
          "Diseño de interacción",
          "Diseño con impacto social"
        ],
        toolkit: ["HTML", "CSS", "JavaScript", "Prototipado digital"],
        media: {
          fileLabel: "DESPUES_DEMO.MP4 · MOBILE WEB APP",
          video: {
            src: "Proyectos/APP%20despues.mp4",
            orientation: "portrait",
            caption: "demo. 01 — recorrido funcional original de la aplicación Después (incluye modo discreto)"
          },
          /* Si agregás una imagen de referencia de Después en Proyectos/, completá heroImage: { src, alt, caption } */
          heroImage: null
        },
        cta: {
          label: "[ EXPLORAR APLICACIÓN ↗ ]",
          url: "https://despues20.vercel.app/"
        }
      },

      /* ------------------------------------------------------------------
         04 — CHEQUEATE
         ------------------------------------------------------------------ */
      {
        id: "project-04",
        num: "04",
        slug: "chequeate",
        layout: "desktop-app-demo",
        title: "CHEQUEATE",
        category: "DIGITAL HEALTH / HEALTHCARE / INTERACTIVE DESIGN",
        year: "",
        tagline: "Aplicación de salud pensada para llevar un control consciente y organizado del cuerpo.",
        description: [
          "Aplicación de salud pensada para llevar un control consciente y organizado del cuerpo.",
          "Centraliza el historial médico, registra controles y estudios, gestiona turnos y envía recordatorios para no postergar chequeos importantes."
        ],
        problem:
          "La dispersión del historial médico y la falta de seguimiento organizado hacen que muchas personas pospongan sus controles preventivos clave.",
        processSummary:
          "Diseño y desarrollo de una plataforma digital que integra herramientas de organización, prevención y seguimiento de la salud.",
        featuresTitle: "FUNCIONALIDADES",
        features: [
          "Historial médico digital.",
          "Registro de estudios e informes.",
          "Gestión de turnos y controles.",
          "Recordatorios preventivos.",
          "Registro de signos vitales.",
          "Gestión de medicación y tratamientos.",
          "Carnet de vacunación.",
          "Perfil médico y ficha de emergencia.",
          "Seguimiento del bienestar emocional."
        ],
        role: "Conceptualización, diseño de producto digital, arquitectura de información y desarrollo de plataforma.",
        methodology: [
          "Investigación",
          "Diseño de productos digitales",
          "Diseño de interacción",
          "Arquitectura de información"
        ],
        toolkit: ["HTML", "CSS", "JavaScript", "Prototipado digital"],
        media: {
          fileLabel: "CHEQUEATE_DEMO.MP4 · DIGITAL HEALTH PLATFORM",
          video: {
            src: "Proyectos/APP%20chequeate.mp4",
            orientation: "landscape",
            caption: "demo. 01 — recorrido funcional original de la plataforma Chequeate (dashboard, QR médico, calendario, SOS y modo oscuro)"
          },
          /* Si agregás una imagen de referencia de Chequeate en Proyectos/, completá heroImage: { src, alt, caption } */
          heroImage: null
        },
        cta: {
          label: "[ EXPLORAR APLICACIÓN ↗ ]",
          url: "https://chequeate201.vercel.app/"
        }
      },

      /* ------------------------------------------------------------------
         05 — ESTAMOS SANANDO
         ------------------------------------------------------------------ */
      {
        id: "project-05",
        num: "05",
        slug: "estamos-sanando",
        layout: "web-case-study",
        title: "ESTAMOS SANANDO",
        category: "WEB DESIGN / DIGITAL COMMUNICATION / CONTENT EXPERIENCE",
        year: "",
        tagline: "Diseño web y experiencia digital para un espacio de acompañamiento, podcast y recursos emocionales.",
        roleBadge: "DISEÑO WEB — ESTAMOS SANANDO",
        description: [
          "Estamos Sanando es un espacio de comunicación y acompañamiento que nace de una experiencia personal atravesada por el acompañamiento de una persona con cáncer.",
          "El proyecto transforma esa experiencia en un espacio digital que integra podcast, narrativa personal, recursos de contención emocional y comunicación con una comunidad.",
          "La web funciona como punto de encuentro entre el contenido, la identidad del proyecto y las personas que buscan acompañamiento."
        ],
        problem:
          "Construir una experiencia web que transmita cercanía, sensibilidad y contención, organizando diferentes contenidos y recursos en un entorno digital coherente.",
        problemLabel: "OBJETIVO DEL DISEÑO",
        siteSectionsTitle: "ESTRUCTURA Y CONTENIDOS DEL SITIO",
        siteSections: [
          { num: "01", name: "Inicio", desc: "Presentación del espacio y su propuesta conceptual." },
          { num: "02", name: "Podcast", desc: "Presentación de episodios y acceso a Spotify." },
          { num: "03", name: "Sobre mí", desc: "Presentación de la historia y el origen del proyecto." },
          { num: "04", name: "Recursos gratuitos", desc: "Acceso a una guía de contención emocional." },
          { num: "05", name: "Apoyo", desc: "Espacio para acompañar el crecimiento del proyecto." },
          { num: "06", name: "Contacto", desc: "Canales de comunicación." }
        ],
        conceptsTitle: "EJES DEL DISEÑO WEB",
        concepts: [
          "Diseño web",
          "Arquitectura y organización de contenidos",
          "Experiencia de usuario",
          "Comunicación digital",
          "Narrativa y storytelling",
          "Diseño de una identidad digital",
          "Integración de contenidos audiovisuales",
          "Organización de recursos y canales de participación"
        ],
        role: "DISEÑO WEB — ESTAMOS SANANDO. Diseño web y construcción de la experiencia digital.",
        methodology: [
          "Diseño web",
          "Arquitectura de contenidos",
          "Experiencia de usuario",
          "Storytelling",
          "Comunicación digital"
        ],
        toolkit: [],
        media: {
          domain: "estamossanando.com.ar",
          heroImage: {
            src: "Proyectos/Estamossanando.png",
            alt: "Portada original del sitio web Estamos Sanando con el titular 'No es lo que pasa, es cómo lo atravesamos', acceso al podcast y tarjeta de Acompañamiento del día.",
            caption: "fig. 01 — portada del sitio web (modo claro)"
          },
          video: {
            src: "Proyectos/Estamossanandoweb.mp4",
            orientation: "landscape",
            caption: "demo. 01 — recorrido real por el sitio web (modo oscuro, podcast, historia, guía gratuita y apoyo)"
          }
        },
        cta: {
          label: "[ VISITAR SITIO WEB ↗ ]",
          url: "https://estamossanando.com.ar/"
        },
        secondaryCta: {
          label: "[ VER PROYECTO ↗ ]",
          url: "https://estamossanando.com.ar/"
        }
      }
    ],

    /* ====================================================================
       06 — AUDIOVISUAL PROJECTS (escalable)
       ==================================================================== */
    audiovisualMeta: {
      title: "AUDIOVISUAL PROJECTS",
      subtitle: "Producción audiovisual, narrativa y comunicación.",
      scopes: [
        "Spots publicitarios",
        "Campañas audiovisuales",
        "Videos institucionales",
        "Piezas narrativas",
        "Producciones experimentales"
      ]
    },

    audiovisualProjects: [
      {
        id: "av-01",
        num: "AV.01",
        size: "featured", // "featured" | "wide" | "standard"
        title: "Spot Publicitario — Doná x Vida",
        category: "SPOT PUBLICITARIO / PUBLICIDAD SOCIAL",
        year: "2026",
        duration: "01:23",
        description:
          "Spot de publicidad social centrado en la donación voluntaria de sangre (“10 minutos de tu tiempo valen una vida”), realizado en el marco del Taller de Producción Audiovisual III (Tecnicatura en Producción de Contenidos para la Comunicación — UNLaM).",
        role: "[ POR COMPLETAR ]",
        toolkit: [],
        video: {
          src: "Proyectos/SPOTDONAXVIDA.mp4",
          poster: "" // opcional: ruta a una imagen de portada dedicada
        }
      }
      /* Para sumar futuras producciones, copiá y completá este bloque:
      ,{
        id: "av-02",
        num: "AV.02",
        size: "wide",
        title: "Título de la pieza",
        category: "CAMPAÑA AUDIOVISUAL",
        year: "2026",
        duration: "00:45",
        description: "Descripción breve de la producción.",
        role: "Dirección / Producción / Guion",
        toolkit: [],
        video: { src: "Proyectos/mi-video.mp4", poster: "Proyectos/mi-portada.jpg" }
      }
      */
    ]
  };
})();
