# 🎱 Bingo Game — Especificación Técnica

## 1. Resumen

Juego de Bingo clásico implementado con tecnologías web estándar (HTML5, CSS3, JavaScript ES5/ES6). Sin dependencias externas ni frameworks. Se ejecuta completamente en el navegador.

## 2. Arquitectura

```
index.html              →  Estructura y entry point
├── style/style.css      →  Estilos visuales y responsive
├── script/bingoCard.js  →  Clase generadora de cartones
├── script/ballDraw.js   →  Lógica de sorteo de bolas
├── script/script.js     →  Controlador principal, UI, audio, voz
└── img/bin.jpg          →  Imagen de fondo
```

### Flujo de carga

1. `index.html` se abre → carga CSS y scripts en orden
2. `bingoCard.js` → expone `BingoCard`
3. `ballDraw.js` → expone `BallDraw`
4. `script.js` → inicializa variables, escucha eventos, orquesta el juego

## 3. Módulos

### 3.1 `bingoCard.js` — Clase `BingoCard`

| Método | Descripción |
|--------|-------------|
| `generateMatrix()` | Genera matriz 5×5 con números aleatorios únicos por columna (B:1-15, I:16-30, N:31-45, G:46-60, O:61-75) |
| `drawCard(cardIndex)` | Retorna HTML string con tabla BINGO + input de nombre + botón guardar |

**IDs generados**: `c{cardIndex}-{col}-{row}` — cada celda tiene ID único para marcado.

**FREE space**: Centro (col=2, row=2) con fondo rojo, siempre marcado.

### 3.2 `ballDraw.js` — Clase `BallDraw`

| Propiedad | Descripción |
|-----------|-------------|
| `ballDrawnNumber[]` | Números sorteados |
| `ballDrawnLetter[]` | Letras correspondientes (B/I/N/G/O) |

| Método | Descripción |
|--------|-------------|
| `drawBall()` | Genera número aleatorio 1-75 sin repetir, asigna letra, retorna `true/false` |

### 3.3 `script.js` — Controlador

| Variable | Propósito |
|----------|-----------|
| `cardMatrixTotal[]` | Almacena matrices de todos los cartones generados |
| `playerNames{}` | Mapa `cardIndex → nombre` |
| `ballDraw` | Instancia única de `BallDraw` |
| `BingoWinner`, `winnerHandled` | Flags de estado de victoria |
| `lastWinnerInfo` | Objeto con datos del ganador (`cardIdx`, `type`, `index`) |
| `autoDrawInterval` | Referencia al intervalo de sorteo automático |
| `isMuted` | Flag global de mute para audio y voz |

#### Funciones del juego

| Función | Descripción |
|---------|-------------|
| `draw()` | Genera N cartones según input del usuario |
| `drawBall()` | Sorteo manual o automático de una bola. Marca celdas, verifica ganador, activa sonido/voz |
| `savePlayerName(idx)` | Guarda nombre del jugador asociado al cartón, oculta input, muestra ✅ |
| `checkBingoWinner(cardIdx)` | Verifica si hay línea ganadora en un cartón específico |
| `checkCardWinner(c)` | Evalúa las 12 líneas posibles (5V+5H+2D) en un cartón. Al encontrar ganador, llena `lastWinnerInfo` |
| `showWinnerCard()` | Prepara datos del ganador, detiene música y auto-draw, reproduce fanfarria, llama al modal |
| `showWinnerModal()` | Muestra overlay con confeti animado. Usa `style.display = "flex"` + clase `.visible` |
| `hideWinnerModal()` | Oculta modal. Usa `style.display = "none"` |
| `continuePlaying()` | Oculta modal sin reiniciar, marca `winnerHandled = true` |
| `clearCards()` | Confirma con usuario, detiene auto-draw y música, recarga la página |
| `restartGame()` | Cierra modal y recarga la página |
| `toggleAutoDraw()` | Alterna entre iniciar/pausar sorteo automático |
| `startAutoDraw()` | Inicia intervalo de 3s llamando `drawBall()`. Cambia botón a ⏸ Pausar (rojo) |
| `stopAutoDraw()` | Limpia intervalo, restaura botón a ▶ Auto |

#### Sistema de audio — Web Audio API

| Función | Descripción |
|---------|-------------|
| `getAudioContext()` | Inicializa o retoma el `AudioContext` del navegador |
| `playTone(freq, dur, type, vol)` | Genera un tono genérico con oscilador + ganancia |
| `playClickSound()` | Tono 800Hz 50ms en cada clic de botón |
| `playDrawSound()` | Barrido ascendente 400→900Hz al sortear una bola |
| `playBingoSound()` | Fanfarria 4 notas (Do5-Mi5-Sol5-Do6) al ganar |
| `startBackgroundMusic()` | Melodía loop de 16 notas pentatónicas (C4-G5) con osciladores |
| `stopBackgroundMusic()` | Detiene música de fondo |
| `toggleSound()` | Alterna mute global (🔊/🔇). Al mutear, detiene música |

#### Voz artificial — Web Speech API

| Función | Descripción |
|---------|-------------|
| `speakBall(letter, number)` | Sintetiza voz "B 14", "I 27", etc. en español (`es-ES`). Velocidad 0.85. Respeta mute |

#### Confeti

| Función | Descripción |
|---------|-------------|
| `createConfetti()` | Genera 60 piezas de colores con posición, tamaño, duración y retardo aleatorios |
| `clearConfetti()` | Vacía el contenedor de confeti |

## 4. Detección de ganador

Se evalúan 12 líneas posibles por cartón:

- **5 verticales**: columna 0-4 completa
- **5 horizontales**: fila 0-4 completa
- **2 diagonales**: principal e inversa

El FREE space (centro, col=2 row=2) se trata como siempre marcado.

### Flujo de detección

```
drawBall() → marca celda con #c9a84c → checkBingoWinner(i) → checkCardWinner(c)
  → evalúa vertical → horizontal → diagonal
  → si encuentra: lastWinnerInfo = { cardIdx, type, index }, BingoWinner = true
  → si BingoWinner && !winnerHandled: showWinnerCard()
```

## 5. Interfaz de usuario

### Componentes principales

| Componente | Descripción |
|------------|-------------|
| `.game-container` | Contenedor central (max-width 1200px, margin auto) |
| `.game-panel` | Panel de control blanco semitransparente (92%), borde dorado 3px, border-radius 16px |
| `.sound-toggle` | Botón circular fijo (top-right), z-index 100, alterna 🔊/🔇 |
| `.card-grid` | Grilla responsiva CSS Grid: `repeat(auto-fill, minmax(340px, 1fr))` |
| `.card-wrapper` | Contenedor individual de cada cartón con sombra y hover |
| `.card-name-section` | Sección bajo cada tabla con input + botón 💾 Guardar + nombre guardado |
| `#ballHistory` | Flex wrap con círculos de 42px, borde dorado, animación `popIn` |
| `.winner-modal` | Overlay fijo, z-index 2000, `display: none` por defecto, `display: flex` al mostrar |
| `.winner-modal-content` | Tarjeta centrada 480px, borde dorado 4px, animación `bounceIn` |
| `#confettiContainer` | Fixed overlay z-index 2002, `pointer-events: none`, piezas animadas |

### Paleta de colores

| Color | Uso |
|-------|-----|
| `#0a1f3f` (azul marino) | Fondos de botones, headers de tabla, texto, bolas del historial |
| `#c9a84c` (dorado) | Acentos, bordes, botón SORTEO, celdas marcadas, hover de botones |
| `rgba(255,255,255,0.92)` | Fondo del panel de juego |
| `rgba(10,31,63,0.65)` | Overlay semitransparente sobre imagen de fondo |
| `#e74c3c` (rojo) | Botón de pausa (⏸ Pausar) |
| `#27ae60` (verde) | Nombre guardado ✅ |

### Tipografía

- `font-family`: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif
- Tamaños variables con `em` y `rem` para responsive

### Responsive

| Breakpoint | Comportamiento |
|------------|----------------|
| >1024px | Grilla 4 columnas |
| 769-1024px | Grilla 2 columnas |
| ≤768px | Grilla 1 columna, botones full-width, padding reducido |
| ≤480px | Tamaños mínimos, modal adaptado (padding 20px, letras 28px), botón sonido 42px |

### Animaciones CSS

| Animación | Descripción |
|-----------|-------------|
| `popIn` | Bolas del historial: escala 0→1.15→1 con opacidad, 0.3s |
| `bounceIn` | Modal: escala 0.3→1.08→0.96→1 con opacidad, 0.6s |
| `confettiFall` | Confeti: translateY -10px→110vh + rotación 720° + fade out |
| `pulse` | Ícono del modal (🏆): escala 1→1.15→1 infinito |

## 6. APIs del navegador utilizadas

| API | Propósito |
|-----|-----------|
| Web Audio API | Sonidos y música procedural (osciladores + ganancia) |
| Web Speech API | Voz artificial para dictar bolas en español |
| CSS Grid Layout | Grilla responsiva de cartones |
| CSS Animations | `@keyframes` para popIn, bounceIn, confettiFall, pulse |
| `requestAnimationFrame` | Sincronización de animación del modal |

## 7. Flujo de juego

```
1. Usuario ingresa cantidad de cartones → clic 🎴 Cartones
2. Se generan N cartones con inputs de nombre + 💾 Guardar
3. Usuario escribe nombres y guarda (se oculta input, aparece ✅)
4. Opciones de sorteo:
   a) Manual: clic 🎲 SORTEO (una por una)
   b) Automático: clic ▶ Auto (cada 3s) / ⏸ Pausar
5. Cada bola: display visual + voz "B 14" + historial con animación
6. Al completar línea → modal ¡BINGO! con:
   - Overlay oscuro con fade
   - Animación bounceIn
   - 🏆 + nombre del jugador
   - Tipo de línea (horizontal/vertical/diagonal)
   - Confeti cayendo (60 piezas)
   - Fanfarria de 4 notas
7. Opciones post-victoria:
   - 🔄 Jugar de nuevo → recarga la página
   - Continuar → cierra modal, sigue jugando (sin re-notificar)
```

## 8. Historial de bugs corregidos

| Bug | Solución |
|-----|----------|
| Rutas incorrectas `../Bingo/...` | Cambiadas a rutas relativas directas |
| Números 15 y 31 excluidos en sorteo | Rangos corregidos: `<=15`, `<=30`, `<=45` |
| `BallDraw` se resetaba en cada sorteo | Instancia única creada al inicio |
| `ballLetter` no inicializada en comparación | Eliminada lógica de repetición defectuosa |
| HTML inválido en FREE space (comillas) | Cierre correcto de atributos |
| `checkBingoWinner` solo revisaba carta 0 | Bucle sobre `cardMatrixTotal.length` |
| Dedup de una sola pasada | `outer = -1; break` para re-validar |
| IDs numéricos duplicados entre cartones | IDs con formato `c{idx}-{col}-{row}` |
| `<center>` obsoleto / `</div>` huérfano | Reemplazado por divs con clase `.center` |
| Conflicto `background` vs `background-color` | Unificado en una propiedad `background` |
| Sin historial de bolas ni contador | Añadidos `#ballHistory` y `#pBallCount` |
| Sin fin de juego (75 bolas) | Validación antes de sortear |
| Alerta nativa de ganador | Modal visual con confeti y animación |
| Función `clearCards()` faltante en script.js | Restaurada: stopAutoDraw + stopMusic + reload |
| Modal frágil con clases CSS | Cambiado a `style.display = "none"/"flex"` directo |

## 9. Compatibilidad

- Chrome 49+, Edge 14+, Firefox 52+, Safari 10+
- Web Speech API: Chrome/Edge (completo), Safari (limitado)
- Web Audio API: todos los navegadores modernos
- Sin dependencias externas
- Funciona offline (excepto fuentes externas si se cambian)
