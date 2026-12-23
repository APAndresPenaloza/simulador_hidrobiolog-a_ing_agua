# Simulador de hidrobiología para Ingeniería del Agua

Laboratorio web interactivo en 3D. Cada módulo tiene controles, escena 3D con organismos, resultados, revisión, procedimiento con los números puestos, gráficas y retos con corrección. Incluye un simulacro de examen por seguimientos con nota sobre 5,0.

**Abrir el simulador:** https://apandrespenaloza.github.io/simulador_hidrobiolog-a_ing_agua/ (después de activar GitHub Pages)

## Cómo está organizado

- **Inicio:** 24 clases en orden y un acuario. Por cada clase terminada se gana un ser vivo. El avance queda guardado en el navegador de cada persona.
- **Clase paso a paso:** para quien empieza desde cero. Una idea por pantalla, qué mirar en la escena, una misión, palabras clave y preguntas fáciles. El botón *Escuchar* lee cada pantalla en voz alta, si el navegador tiene voz en español.
- **Laboratorio:** todas las perillas, el procedimiento, las gráficas y los retos con nivel de examen.
- **Palabras del agua:** glosario con buscador.
- **Simulacro:** muy básico o completo, con nota sobre 5,0.

Los textos de las clases están en `js/basico.js`; los títulos y las misiones, al comienzo de `js/clase.js`.

Si cambias un archivo de `js/` o `css/`, cambia también el número `?v=` en `index.html`: así los navegadores cargan la versión nueva y no la que tenían guardada.

## Módulos

Primero vienen cuatro módulos «Desde cero»: quién vive en el agua, las partes de un lago, quién se come a quién y cómo se mide (mg/L). Después, los del curso, en las unidades del programa de Hidrobiología (41090212). Cada seguimiento evalúa dos unidades: el 1, las unidades 1 y 2; el 2, las 3 y 4; el 3, las 5 y 6. Es la misma división del [examen por seguimientos](https://apandrespenaloza.github.io/simuladores-segundo-semestre/?materia=hidrobiologia), que además tiene preguntas de teoría:

| Seguimiento | Unidad | Módulo | Idea central |
|---|---|---|---|
| 1 | 1 | Luz en el agua y disco Secchi | El agua se va quedando con la luz: cada metro absorbe la misma fracción de la que le llega. Donde queda el 1 % termina la zona en que las algas pueden crecer. |
| 1 | 1 | Oxígeno disuelto y saturación | El agua caliente, salada o de tierras altas puede guardar menos oxígeno. Por eso un mismo valor en mg/L puede ser mucho en una ciénaga y poco en un páramo. |
| 1 | 1 | Estratificación de un embalse | El agua caliente flota sobre la fría y forma capas que no se mezclan. El fondo queda aislado del aire y va gastando el oxígeno que tenía. |
| 1 | 1 | Ríos, lagos y estuarios | El tiempo que el agua permanece en un lugar decide si se comporta como río o como lago. En el estuario manda otra cosa: cuánta agua de mar se mezcla. |
| 1 | 2 | Botellas clara y oscura | En la botella clara hay fotosíntesis y respiración; en la oscura, solo respiración. Al compararlas se separa lo que las algas producen de lo que se gasta. |
| 1 | 2 | Crecimiento del fitoplancton y ley del mínimo | Las algas crecen al ritmo que permite lo más escaso. Agregar cualquier otra cosa no sirve, como subir las tablas altas de un barril. |
| 1 | 2 | Estado trófico y eutrofización | El índice de Carlson convierte la transparencia, la clorofila y el fósforo a una misma escala de 0 a 100. Cada 10 puntos el agua se hace la mitad de transparente. |
| 1 | 2 | Oxígeno de día y de noche | De día las algas producen oxígeno; de noche solo lo gastan. Mientras más algas hay, más grande es el vaivén y más peligroso el amanecer. |
| 2 | 3 | Contar zooplancton con una red | La red filtra un cilindro de agua. Se cuenta una parte pequeña bajo el microscopio y se regresa, paso a paso, a los organismos por metro cúbico del lago. |
| 2 | 3 | Migración vertical del zooplancton | De noche el zooplancton sube a comer algas; de día baja a lo oscuro, donde los peces no lo ven. Es un trato entre comer y no ser comido. |
| 2 | 3 | Pastoreo de Daphnia y cascada trófica | Cada Daphnia filtra unos mililitros de agua al día. Si entre todas filtran más rápido de lo que las algas crecen, el agua se aclara; si los peces se las comen, se pone verde. |
| 2 | 4 | Perifiton: la capa viva de las piedras | La película resbalosa de las piedras es una comunidad de algas, bacterias y hongos. Se mide raspando un área conocida y dividiendo por esa área, no por un volumen. |
| 2 | 4 | Zonas de macrófitas en la orilla | Cada tipo de planta acuática tiene su franja. Las sumergidas llegan hasta donde haya luz: si el agua se enturbia, su límite sube y la orilla viva se encoge. |
| 2 | 4 | Invasión del buchón de agua | El buchón duplica su área en días. Sacar un poco cada día solo sirve si se saca más de lo que crece; si no, es trabajo perdido. |
| 3 | 5 | Calidad del agua con macroinvertebrados | Los animales del fondo cuentan la historia del río. Cada familia tiene un puntaje de 1 a 10 según lo limpia que necesita el agua; se suman las que aparecen. |
| 3 | 5 | Diversidad de una comunidad | La diversidad junta dos cosas: cuántos grupos hay y qué tan repartidos están. Un río con seis grupos donde uno solo manda es poco diverso. |
| 3 | 5 | Un vertimiento y la fauna del río | Las bacterias gastan oxígeno al descomponer la materia orgánica. El punto más grave no está en el tubo, sino kilómetros abajo, y la fauna del fondo lo delata. |
| 3 | 6 | Flujo de energía en la red trófica | De cada 100 unidades de energía, cerca de 10 pasan al siguiente nivel. El resto se va en respirar, moverse y en lo que nadie se come: por eso hay pocos peces grandes. |
| 3 | 6 | Biomagnificación del mercurio | El metilmercurio casi no se elimina. Cada animal guarda el de todo lo que comió, así que la concentración se multiplica en cada nivel de la red. |
| 3 | 6 | Talla, peso y condición de los peces | Un pez crece rápido de joven y luego se frena. Si se captura antes de llegar a la talla en que se reproduce, la población pierde a sus padres. |

Las unidades siguen el orden del simulador de seguimientos de segundo semestre: el medio acuático; productividad y fitoplancton; zooplancton; perifiton y macrófitas; macroinvertebrados; peces y redes tróficas. Para cambiarlo, edita `grupo`, `unidad` y `orden` al comienzo de cada archivo de `js/modulos/`.

## Usarlo

Abre `index.html` con doble clic: no necesita instalación, servidor ni conexión.

Para publicarlo: **Settings → Pages → Deploy from a branch**, rama `main`, carpeta `/ (root)`.

Un enlace puede abrir un módulo con valores: `index.html#vertimiento;Q=1;q=250;x=10`.

## De dónde salen los números

| Tema | Fuente |
|---|---|
| Oxígeno de saturación | Benson y Krause, Standard Methods 4500-O |
| Densidad del agua | Ecuación de la UNESCO (1981) |
| Estado trófico | Carlson (1977) |
| Temperatura y crecimiento de algas | Eppley (1972) |
| Profundidad de las macrófitas sumergidas | Chambers y Kalff (1985) |
| Puntajes y clases BMWP/Col | Roldán (2003) |
| Curva de oxígeno en ríos | Streeter y Phelps; reaireación de O’Connor y Dobbins |
| Límite de mercurio en pescado | Resolución 122 de 2012, Ministerio de Salud |
| Ingesta semanal de metilmercurio | FAO/OMS (JECFA) |

La página *Verificación* compara el motor cada vez con tablas publicadas y cuentas a mano. Para correr todas las pruebas: `node --test pruebas/motor.test.js`.

## Qué es simplificado

- Las escenas muestran proporciones, no conteos exactos; los organismos están muy ampliados.
- La migración vertical solo tiene en cuenta la luz.
- Las constantes de crecimiento de las algas son valores típicos: cambian con la especie.
- El embalse estratificado supone paredes verticales y consumo constante de oxígeno.
- El módulo de BMWP trae 17 familias; la lista completa está en Roldán (2003).
- En «Quién se come a quién» las cantidades son un ejemplo: muestran si algo sube o baja, no cuánto.
- Los casos de ejemplo no son mediciones de lugares reales.

## Archivos

| Archivo | Contenido |
|---|---|
| `js/proyecto.js` | Título, curso, autores |
| `js/ecologia.js` | Motor: ecuaciones |
| `js/modulos/` | Un archivo por módulo |
| `js/basico.js` | Textos y preguntas de las clases |
| `js/clase.js` | Clases, página de inicio, acuario y glosario |
| `js/miniaturas.js` | Imágenes de las clases en el inicio |
| `js/vida.js` | Agua, plantas y animales en 3D |
| `js/simulacro.js` | Simulacro de examen |
| `js/verificacion.js` | Valores de referencia |
| `js/escena3d.js`, `js/graficas.js`, `js/app.js` | Vista 3D, gráficas y página |
| `lib/` | Three.js y tipografías, con sus licencias |

## Autor

Andrés Peñaloza
