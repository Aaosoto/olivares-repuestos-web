# Tutor electromecánico

Guía de autoaprendizaje para técnicos nuevos. No requiere instalación ni compilación, ni un tutor que apruebe el avance.

## Secciones
- **Ruta**: 14 etapas. Cada una sigue el orden entiende, mira, practica, interpreta y comprueba.
- **Simulador**: 28 casos con pistas y la etapa que conviene repasar: 14 de vehículo completo, 7 de alternador y 7 de motor de partida.
- **Repaso**: preguntas que vuelven a 1, 3, 7, 14 y 30 días según los aciertos.
- **Consulta**: interpreta una lectura del multímetro y busca términos en el glosario.

## Archivos
- `index.html`: estructura, estilos y dibujos.
- `datos.js`: etapas, videos, pasos, preguntas, valores y casos.
- `guia.js`: teoría, objetivos, lecturas, preguntas extra, glosario e intérprete de mediciones.
- `casos.js`: casos de vehículo completo. El formato está explicado al inicio.
- `app.js`: funcionamiento.

## Editar una etapa en datos.js
- `t` título, `w` semana sugerida, `h` herramientas, `s` advertencia, `e` error común
- `v` videos: `['Título', 'código de YouTube']`
- `p` pasos
- `q` preguntas: `['Pregunta', ['Opción A', 'Opción B'], número de la correcta partiendo de 0, 'Explicación']`

El formato de `guia.js` está explicado al inicio de ese archivo. Toda etapa de `datos.js` necesita su entrada en `GUIA`.

No cambies los `id`: con ellos se guarda el avance. Agrega preguntas nuevas al final de `q` en `guia.js`. Si reordenas pasos o preguntas, el avance anterior de esa etapa puede quedar corrido.

## Agregar una IA en el futuro
El simulador ya tiene el chat y las instrucciones del tutor (función `prompt` en `app.js`), ocultos mientras no haya una IA conectada. Para activarla en la web hace falta:
1. Una función en el servidor, por ejemplo en Vercel, que reciba los mensajes y llame al modelo. La clave de la API va ahí, nunca en estos archivos: todo lo que está aquí es público.
2. Un límite de uso por persona, para controlar el costo.
3. Asignar a `sample` una función que llame a ese servicio y mostrar los controles `ia` y `ask`.

## Límites
- El avance se guarda en el navegador de cada persona. No hay usuarios ni base de datos.
- El contenido está pendiente de validación por un técnico con experiencia.
