# Nellcstudio® — Terminal Experience

Portfolio estático (HTML + CSS + JS vanilla, sin dependencias ni build). Abrí `index.html` o servilo con cualquier hosting estático (Vercel, Netlify, GitHub Pages…).

```
index.html
css/       fonts · tokens · base · boot · layout · components · projects
js/        boot · projects-data · projects-render · ui · terminal · contact
Proyectos/ imágenes y videos originales de los proyectos
fonts/     README con instrucciones para CY Grotesk STD e Inter
```

## Cómo agregar o editar proyectos

Todos los proyectos se administran desde `js/projects-data.js` (sin tocar el HTML ni reconstruir componentes):

- **Proyectos digitales (`digitalProjects`)**: orden actual `01` No te rindas, `02` Proyecto Castor, `03` Después, `04` Chequeate, `05` Estamos Sanando. Cada entrada admite `layout` (`transmedia-game`, `newsgame-editorial`, `mobile-app-demo`, `desktop-app-demo`, `web-case-study`), `media`, `problem`, `process`, `features`, `siteSections`, `role`, `methodology`, `toolkit` y `cta`.
- **Proyectos audiovisuales (`audiovisualProjects`)**: sección independiente `06 / Audiovisual Projects` con grilla modular (`size: "featured" | "wide" | "standard"`). Al sumar nuevas categorías, los filtros por categoría se activan automáticamente.

## Cosas para completar cuando quieras

| Qué | Dónde |
|---|---|
| Imágenes de referencia opcionales para **Después** y **Chequeate** | `Proyectos/` + campo `media.heroImage` en `js/projects-data.js` |
| Rol / créditos específicos del spot **Doná x Vida** | `audiovisualProjects[0].role` en `js/projects-data.js` |
| Tipografías CY Grotesk STD e Inter | `fonts/README.md` y `css/fonts.css` |
| Servicio del formulario | atributo `data-endpoint` de `<form id="contactForm">` en `index.html` |
| `canonical`, `og:url`, `og:image` | `<head>` de `index.html` cuando exista el dominio |

## Prompt del hero

Comandos disponibles: `help`, `explore`, `cd <projects|audiovisual|disciplines|about|contact>`, `open <1-5>` (o `6` para audiovisual), `whoami`, `instagram`, `clear`, `replay`.
