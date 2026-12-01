# ChaosWS · portfolio

Web estática (HTML, CSS y JS sin dependencias). Estética de Devil's Bartender.

- `index.html` · estructura · `styles.css` · diseño · `app.js` · galería, visor, idioma EN/ES y animaciones
- `data/works.json` · lista de trabajos (lo más nuevo primero)
- `assets/works/` · imágenes de la galería en WebP (`<id>.webp` grande, `<id>-t.webp` miniatura)
- `assets/img/` · hero, capturas del juego y gráficos SVG

## Añadir un trabajo nuevo

```bash
python3 tools/add_work.py ~/Marketing/portfolio/nuevo.jpg --id nombre-corto --title "Título" --cat outfit --date 2026-12-05 --game "Juego" --en "Una línea." --es "Una línea."
```

Categorías: `character`, `outfit`, `creature`, `weapon` (armas, objetos y vehículos), `illustration` (incluye fanart), `icon`. Las piezas de los últimos 45 días llevan la cinta «New».

## Verla en local

```bash
python3 -m http.server 4321
```
