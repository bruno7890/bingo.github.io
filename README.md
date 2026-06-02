# 🎱 Juego de Bingo

Bingo clásico para navegador. Genera cartones, sortea bolas, asigna nombres a jugadores y detecta ganadores automáticamente. Sin frameworks ni dependencias externas.

## 🚀 Cómo usar

1. **Abrir** `index.html` en cualquier navegador moderno
2. **Ingresar** cantidad de cartones y presionar 🎴 **Cartones**
3. **Escribir** el nombre de cada jugador en su cartón y presionar 💾 **Guardar**
4. **Sortear** bolas:
   - **Manual**: 🎲 **SORTEO** — una bola por clic
   - **Automático**: ▶ **Auto** — una bola cada 3 segundos / ⏸ **Pausar**
5. ¡Gana el primero en completar una línea!
6. El modal de victoria muestra: nombre del ganador, tipo de línea y cartón

## ✨ Características

- **Cartones ilimitados** con números aleatorios únicos por columna
- **Nombre por jugador** — input + botón guardar debajo de cada cartón
- **FREE space** en el centro de cada cartón (siempre marcado)
- **Detección automática** de líneas horizontales, verticales y diagonales
- **Modal de ganador** — overlay visual con animación bounceIn, 🏆 y confeti
- **Sorteo automático** con botón ▶ Auto / ⏸ Pausar (intervalo 3s)
- **Voz artificial** — dicta cada bola en español ("B 14", "I 27"...)
- **Efectos de sonido** — clics en botones, tono ascendente al sortear, fanfarria al ganar
- **Música de fondo** — melodia loop que inicia al primer sorteo
- **Historial visual** de todas las bolas sorteadas (círculos con borde dorado)
- **Contador** de bolas restantes en la bolsa
- **Diseño responsive** — funciona en PC, tablet y móvil
- **Paleta azul marino + dorado** con overlay semitransparente para legibilidad

## 🎮 Controles

| Botón | Acción |
|-------|--------|
| 🎴 Cartones | Genera los cartones ingresados |
| 🎲 SORTEO | Sorteo manual de una bola |
| ▶ Auto | Inicia sorteo automático cada 3s |
| ⏸ Pausar | Pausa el sorteo automático |
| 🧹 Limpiar | Reinicia el juego completo |
| 🔊/🔇 | Activar/desactivar sonido y voz |

## 🏆 Detección de ganador

Se detectan automáticamente al marcar una celda:
- **5 líneas verticales** (columnas B, I, N, G, O)
- **5 líneas horizontales** (filas 1 a 5)
- **2 líneas diagonales** (principal \ e inversa /)

Al ganar se muestra un modal animado con:
- Overlay oscuro y tarjeta centrada
- 🏆 + nombre del jugador + tipo de línea + número de cartón
- Confeti cayendo (60 piezas de colores)
- Botones: **Jugar de nuevo** (recarga) / **Continuar** (sigue jugando)

## 📁 Estructura del proyecto

```
Bingo-main/
├── index.html          → Página principal
├── spec.md             → Especificación técnica
├── README.md           → Este archivo
├── style/
│   └── style.css       → Estilos y responsive (694 líneas)
├── script/
│   ├── bingoCard.js    → Generación de cartones con input de nombre
│   ├── ballDraw.js     → Sorteo de bolas sin repetición
│   └── script.js       → Controlador, UI, audio Web Audio API, voz Web Speech API
└── img/
    └── bin.jpg         → Imagen de fondo
```

## 🔧 Tecnologías

| Tecnología | Uso |
|------------|-----|
| **HTML5** | Estructura semántica, meta viewport |
| **CSS3** | Grid Layout, Flexbox, animaciones `@keyframes`, media queries responsive |
| **JavaScript ES5/ES6** | Clases, Web Audio API, Web Speech API, manipulación del DOM |
| **Web Audio API** | `OscillatorNode` + `GainNode` para sonidos y música procedural |
| **Web Speech API** | `SpeechSynthesisUtterance` para voz artificial en español |
| Sin frameworks | Sin jQuery, React, Vue, ni librerías externas |

## 📱 Compatibilidad

| Navegador | Soporte |
|-----------|---------|
| Chrome 49+ | Completo (audio + voz) |
| Edge 14+ | Completo (audio + voz) |
| Firefox 52+ | Completo (audio, voz limitada) |
| Safari 10+ | Completo (audio, voz limitada) |

La voz artificial requiere Chrome o Edge para la mejor experiencia con `SpeechSynthesis` en español.

## 📜 Historial de versiones

- **v2.0** — Rediseño completo: paleta azul marino+dorado, modal de ganador, nombres por cartón, sorteo automático, voz artificial, música de fondo, confeti, responsive total
- **v1.0** — Versión inicial funcional con cartones, sorteo manual y detección básica de ganador
