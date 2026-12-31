# Luz Diaria

Una cita de la Biblia cada mañana y cada tarde en la pantalla de bloqueo, con la Biblia completa para leer sin conexión. En español rioplatense.

- **Hoy**: cita de la mañana y de la tarde, con cuatro pasos (conexión, versículo, devoción y oración) y racha de días.
- **Explicación**: cada cita tiene una bajada en simple, qué quiere decir, de qué libro sale, quién lo escribió y por qué, y algo para hacer hoy. Llega como notificación (`/explicacion.txt`) y se abre con un botón (`/#/ahora`).
- **Biblia**: 66 libros en dos traducciones, búsqueda, notas, resaltados, lectura en voz alta y planes de lectura.
- **Orar**: oración del día, pedidos propios y 180 citas explicadas, por tema.
- **Fondo**: `/fondo.jpg` devuelve siempre la imagen del momento. Un atajo del iPhone la pone sola en la pantalla de bloqueo.

Es una web instalable (PWA), sin cuentas ni base de datos: lo personal queda en el teléfono.

## Usar

```bash
npm install
npm run build   # arma dist/, con los 360 fondos (unos 30 segundos)
npm run dev     # http://localhost:4173
npm test
```

`node scripts/build.mjs --sin-fondos` rearma la app sin redibujar los fondos.

## Publicar

Está lista para Cloudflare Workers (`wrangler.jsonc`), en el plan gratis. Conectando este repositorio, compila con `npm run build` y publica con `npx wrangler deploy`. Los archivos de `dist/` se entregan gratis y sin límite; `cloudflare/fondo.js` solo elige la imagen y la explicación según la hora local.

## Editar

| Qué | Dónde |
|---|---|
| Citas, explicaciones y oraciones | `contenido/citas-*.txt` (`REF\|explicación\|oración`, 15 por tema) |
| Bajada en simple y acción del día | `contenido/bajadas.txt` (`REF\|en simple\|para hoy`) |
| Presentación y origen de cada libro | `contenido/libros.txt` y `contenido/contexto.txt` |
| Paisajes | `scripts/escenas.mjs`, y después `npm run arte` |
| Orden de las citas y hora de la tarde | `public/js/dia.js` |

Con dos citas por día se recorren las 180 en 90 días; con una, en 180. Después vuelven a empezar.

## Textos y licencias

- **Reina-Valera 1909**: dominio público. Se actualizó la ortografía (`fué` → `fue`, `á` → `a`).
- **Versión Biblia Libre** © 2018-2020 Jonathan Gallagher y Shelly Barrios de Avila, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.es). Se corrigieron erratas y se quitaron los títulos; `public/datos/vbl.json` y `notas.json` conservan esa licencia.
- Ambas se importaron de [open-bibles](https://github.com/seven1m/open-bibles) con `scripts/importar-biblias.py`.
- Fuentes Lora y Nunito Sans: SIL Open Font License (`fuentes/`).
- Las explicaciones y oraciones se redactaron con ayuda de inteligencia artificial y conviene que las revise alguien con formación bíblica.
