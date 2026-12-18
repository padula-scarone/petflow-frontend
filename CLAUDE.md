# Referencia de Contexto Global
Para consultar el modelo de datos relacional, los Casos de Uso Base (CUB) y las reglas de negocio completas, debes leer obligatoriamente: `../petflow-workspace/SSOT.md`.

# Stack Tecnológico
- **Base:** React + Vite, TypeScript.
- **Estilos y Maquetado:** Tailwind CSS + shadcn//ui (maquetación en archivo único, sin hojas de estilo externas).
- **Enrutamiento:** React Router (rutas protegidas por roles de usuario).
- **Integraciones Nativas:** Uso de URL Schemes (`wa.me` / `mailto:`) para envíos mediante Deep Links.

# Paradigmas y Arquitectura
- **Screaming Architecture (Feature-Sliced):** El código se agrupa por módulos de negocio en la carpeta `/features/` (ej. `/features/ventas/`), conteniendo sus propios componentes y lógica.
- **Paradigma Funcional:** Prohibidas las mutaciones y las clases. Uso obligatorio de inmutabilidad (ej. `setEstado([...viejo, nuevo])`).
- **Segregación Vista/Lógica:**
  - *Vistas:* Componentes presentacionales "tontos" enfocados 100% en renderizar HTML/Tailwind.
  - *Lógica:* Todo manejo de estado, peticiones HTTP y reglas de negocio debe extraerse a **Custom Hooks**.

# Estándares y Convenciones
- **Regla de Oro:** CERO abreviaciones. Las variables deben ser explícitas en español (ej. `cantidadProducto`, no `cantProd`).
- **Archivos y Carpetas:** `kebab-case` (ej. `/devoluciones`, `use-registrar-venta.ts`).
- **Componentes React e Interfaces:** `PascalCase` (ej. `<GrillaVentas />`, `interface Venta`).
- **Variables, Funciones y Hooks:** `camelCase` (ej. `montoTotal`, `calcularVuelto()`, `useRegistrarVenta()`).
- **Comentarios y Documentación:**
  - Archivos extensos deben usar separadores lógicos (ej. `// --- ESTADOS ---`).
  - Los comentarios en línea explican el *qué* y el *por qué*, nunca lo obvio.
  - Documentar tipos e interfaces obligatoriamente con estándar JSDoc (`/** ... */`).
- **Caracteres Permitidos (ASCII):** Prohibido usar tildes, diéresis o la letra "ñ" en el código fuente (nombres de variables, funciones, archivos, bases de datos o ramas). Escribe en español limitándote al alfabeto inglés. Para palabras con "ñ", utiliza sinónimos semánticos en lugar de reemplazarla por "n" (ej. prohibido usar `año` o `anio`, usa `periodo` o `ejercicio`; en lugar de `tamano`, usa `dimension` o `medida`).

# Sistema de Tamaños (Diseño)
- **Fuente única:** los tokens viven en `src/index.css`, dentro de `@theme`. Cada rol tiene un valor para celular y otro para PC; el cambio ocurre en `lg` (1024 px), el mismo punto donde el menú pasa a barra lateral. Los componentes usan el **nombre del rol** y no repiten el cambio de tamaño con prefijos responsive.
- **Espaciado** (sirve en cualquier clase de espacio: `p-contorno`, `gap-bloque`, `h-control`, `-mx-contorno`):

  | Rol | Celular | PC | Uso |
  |---|---|---|---|
  | `contorno` | 8 | 24 | Relleno de todo contenedor: página, tarjeta, barra |
  | `ventana` | 12 | 24 | Relleno de diálogos y hojas: encabezado, cuerpo y pie (ya viene en los componentes base) |
  | `bloque` | 16 | 24 | Separación entre bloques hermanos: tarjetas, secciones |
  | `interno` | 8 | 12 | Separación dentro de un grupo: etiqueta y control, filas, botones contiguos |
  | `control` | 40 | 40 | Alto de todo lo que se toca o se escribe: botón, pestaña, toggle, campo |
  | `accion` | 48 | 48 | Alto de la acción principal de la pantalla (COBRAR, CONFIRMAR) |
  | `compacto` | 32 | 40 | Solo la cabecera: pestañas y usuario. En celular se ve de 32 y responde al toque como uno de 40 (`toque-ampliado`) |

- **Tipografía** (clases `text-<rol>`; el interlineado viene incluido):

  | Rol | Celular | PC | Uso |
  |---|---|---|---|
  | `cifra-principal` | 24 | 30 | Total que se cobra |
  | `titulo-pagina` | 20 | 24 | Título de una pantalla |
  | `cifra-secundaria` | 18 | 20 | Totales de tarjetas y pies, vuelto, saldo, subtotal |
  | `titulo-seccion` | 16 | 18 | Título de tarjeta, sección o diálogo |
  | `accion` | 16 | 18 | Texto de la acción principal |
  | `campo` | 16 | 14 | Texto dentro de un campo (en celular 16 px para que Safari no haga zoom) |
  | `cuerpo` | 14 | 14 | Contenido, etiquetas, botones, pestañas, valores de listas |
  | `auxiliar` | 12 | 12 | Ayudas, metadatos, contadores |
  | `decorativo` | 60 | 60 | Solo el "404" |

- **Marca:** el logo se pone con `LogoPetflow` (`src/components/`), nunca como texto: `horizontal-barra` en el menú lateral y la cabecera de celular, `horizontal-grande` en el acceso y `vertical-grande` en la página 404. La huella suelta es `HuellaPetflow` (`src/components/ui/`), de un solo color, que toma el del texto; la que gira para "cargando" es `HuellaCargando`. Los archivos están en `src/assets/logos/` y el favicon en `public/`; se sacó de ellos el bloque `<metadata>` de credenciales de contenido.
- **Estado de la caja:** abierta no se muestra en las barras (es lo normal y no informa nada); cerrada, `AvisoCajaCerrada` pone una franja roja suave bajo la cabecera, en su propio renglón. El menú del usuario dice siempre "Caja: abierta" o "cerrada".
- **Pesos:** solo tres. `font-normal` para texto corrido, `font-medium` para etiquetas y énfasis leve, `font-bold` para títulos y cifras. No usar `font-semibold`.
- **Reglas:**
  - No usar números sueltos (`p-4`, `gap-3`, `h-11`, `text-sm`) para lo que ya tiene rol. Se usa el rol.
  - La escala de texto de Tailwind (`text-xs`, `text-sm`, `text-base`, `text-lg`...) está desactivada: usarla no genera ningún estilo. Solo existen los roles de la tabla.
  - Los espacios de hasta 8 px dentro de un mismo componente (icono y texto) usan la escala numérica de Tailwind: ahí el valor no debe crecer en PC.
  - Al agregar un token nuevo, sumarlo también a `src/lib/utils.ts` (configuración de `tailwind-merge`); si no, `cn()` no resuelve los conflictos con las clases nuevas.
  - Los componentes base de `src/components/ui/` ya traen estos tamaños por defecto: no hace falta repetirlos en cada uso.
  - **La menor cantidad posible de variantes:** en celular un componente se ve igual en todas las pantallas. No sumar un diseño aparte para un ancho o un alto puntual.
  - Los **tamaños** (letra, espacios, alturas) cambian en `lg`. El **reordenamiento de columnas** de una pantalla (por ejemplo pasar a dos columnas) depende del ancho del contenido, no del de la ventana: la barra lateral y sus márgenes ocupan 276 px desde `lg`, así que a 1024 px el contenido mide unos 710 px. Por eso esos cambios de diseño usan `xl:` y no `lg:`.

# Formas (Diseño)
La forma dice qué se puede hacer con un elemento.

| Si el elemento… | Forma | Ejemplos |
|---|---|---|
| **Se toca o se escribe** | Redondeado | Botones, filtros, selectores, buscadores, todos los campos, pasos de cantidad, motivos, medios de pago, días del calendario |
| **Agrupa cosas** | Rectangular con esquinas suaves | Tarjetas (`rounded-extragrande`), diálogos, listas desplegables, avisos (`rounded-grande`) |
| **Solo informa** | Sin forma: texto, con ícono si ayuda. Los estados son la excepción: fondo suave y esquinas casi rectas | Estado de la caja, contadores, avisos de una línea |

- Lo de un renglón usa `rounded-full`. Lo que puede ocupar dos o más (motivos, medios de pago, textarea) usa `rounded-alto`: en un renglón se ve como cápsula y en dos no se deforma.
- **Excepciones:**
  - Las casillas quedan cuadradas, porque la forma es lo que las distingue de un botón de opción.
  - Las opciones dentro de una ventana flotante (menús, desplegables, listas de resultados) usan `rounded-chico`: la selección y el resaltado acompañan las esquinas de la ventana (8 px, con 4 px de separación). Igual en la búsqueda a pantalla completa.
- Nada que solo informe lleva borde ni fondo en forma de cápsula: se confunde con un botón. Los estados (`InsigniaEstado`) llevan fondo con `rounded-chico`, sin borde. Los contadores van entre paréntesis ("Artículos agregados (3)").
- En un campo redondeado, el ícono o el prefijo va a `left-4` para no quedar sobre la curva.
- **Ningún texto se corta:** ni con puntos suspensivos ni partiendo palabras. En una grilla con nombres que vienen del back, como los medios de pago, ninguna columna es más angosta que su palabra más larga (`minmax(min-content,1fr)`).
- Los componentes base de `src/components/ui/` ya traen la forma: no repetirla ni pisarla en cada uso.

# Pantallas en Celular (Diseño)
Antes de `lg`, un formulario que se completa de arriba hacia abajo (Carrito, Cobro) las listas del Historial, de Deudores y de Envíos y la ficha de un deudor **no usan tarjetas**: toda lista o pantalla nueva sigue esta regla, aunque no figure nombrada acá.

- La pantalla lleva `pantalla-plana` y el contenedor de sus secciones, `secciones-planas` (las dos en `src/index.css`): toda la página va **sobre blanco** (en PC también: `--color-fondo-pagina` es blanco, igual que las tarjetas, que se separan por su borde) y las tarjetas hijas se ven como secciones de borde a borde, separadas por una línea de 1 px.
- En esas pantallas las líneas son suaves y los controles se distinguen por su relleno gris. El blanco es el del contenido: no ponerlo sobre un fondo gris.
- **Rellenos:** todo lo que se toca o se escribe va en **gris muy claro con un borde muy tenue** (`bg-fondo-control` y `border-borde-control`; gris neutro, sin azul, para no chocar con los colores de los estados): botones secundarios (`variant="outline"`), campos, selectores, opciones ("Único / Mixto", medios de pago), pestañas de la ficha y filtros. Los componentes base ya lo traen: no se les pone `bg-fondo-tarjeta`, que los deja en blanco. En una barra u hoja de filtros se usa `CLASE_CONTROL_FILTRO`; en un buscador (también el de productos de Registrar Venta), `CLASE_BUSCADOR`. Al escribir, un campo pasa a blanco con un borde fino. Los botones de dentro de las tablas ("Ver deuda", "Ver venta") son iguales al resto. La casilla lleva un borde más marcado (`border-borde-boton`). El **hover es gris y muy suave** (filas `--color-fondo-hover` al 50 %, botones y filtros `--color-fondo-control-hover`). Las **acciones principales llevan degradado hacia el mismo color más oscuro** (`degradado-primario`, o `degradado-exito` cuando entra plata; lo pone la variante del `Button`); los demás botones son planos. **Lo elegido** (sección, pestaña, opción, medio de pago) lleva el degradado al revés, hacia un lila más claro (`degradado-elegido` junto a `bg-fondo-seleccion`), sin borde propio. En un selector partido (opciones pegadas sobre gris: "Único / Mixto", % / $) la punta fuerte queda siempre contra las otras opciones: lo pone `data-selector-partido`, que `ToggleGroup` ya trae; las casillas y los días del calendario quedan planos. El inicio de sesión es la única pantalla con fondo degradado (`degradado-acceso`). El lila queda para lo elegido y para la acción principal; una fila tildada para cobrar no cambia de fondo.
- **La línea solo separa una cosa de otra** (un producto del siguiente). Adentro no hay líneas: las partes se agrupan con aire.
- Hay un solo margen de 12 px: etapas, buscador y pie usan `max-lg:px-3`.
- No separar con franjas gruesas.
- **Todo registro de una lista se dibuja igual** (`ContenidoRegistroLista`: Historial, Envíos, Deudores y los fiados de la ficha):
  1. **Un solo tamaño de letra (14 px) y un solo color.** No hay datos en `auxiliar` ni en gris dentro de un registro. La excepción es lo anulado: el registro entero va en gris.
  2. **Negrita solo en el título** (comprobante, nombre o día) **y en el importe**, que va del mismo tamaño que el resto. En Envíos, también la dirección, que es el dato que se busca.
  3. **Un dato por renglón, todos con el mismo aire.** Nada de grupos separados por más o menos espacio.
  4. **Las etiquetas** (`InsigniaEstado`: Fiada, Pendiente, Atrasado, Cobrado…) **van siempre arriba a la derecha**, debajo del importe y una sobre otra.
  5. **Los botones van siempre al pie, a todo el ancho**: uno solo ocupa toda la fila y varios se reparten en columnas iguales (`grid auto-cols-fr`, no `flex-1`, que con bordes y rellenos distintos no reparte parejo). Todos de 40 px.
  6. **Lo que tiene varios elementos** (los productos de una venta o de un envío) **va en su propio bloque, con un renglón de aire arriba, al final de los datos y antes de los botones**, para que se lea como una sola cosa. Sin título. Aparece siempre, aunque haya uno solo, para que esté en el mismo lugar.
  7. **Un dato con nombre se escribe `Etiqueta: valor`** ("Origen: Mostrador", "Entrega: Envío", "Medio: Tercerizado", "Pago estimado: Sin fecha"). Los valores que faltan van con mayúscula ("Sin fecha", "Sin definir").
  8. "Atrasado" es siempre rojo con el ícono del calendario (`PRESENTACION_ATRASADO`): lo que pide atención va en rojo y lo que espera, en amarillo.
  9. Una lista de una tabla de PC que en celular se ve en filas (Fiados saldados, Historial de pagos) no lleva encabezado de columnas por debajo de `sm`: es una lista como las demás.
- Desde `lg` se mantienen el gris y las tarjetas, que ordenan las columnas. La lista de Devoluciones sigue con tarjetas.

# Navegación (Diseño)
- **Títulos de columna fijos:** en PC (desde `lg`), al desplazarse, los títulos de cada tabla quedan fijos debajo de la franja de filtros o de etapas. Una tabla nueva usa `CLASE_ENCABEZADO_TABLA` en su fila de títulos, y su tarjeta, `overflow-clip`.
- **Íconos de módulos:** de Phosphor (`@phosphor-icons/react`), de línea en reposo y rellenos (`weight="fill"`) en el módulo activo. El resto del sistema usa `lucide-react`.
- **Abajo (antes de `lg`):** el menú es una **barra sólida de borde a borde** con las esquinas de arriba curvas (`--radius-barra`). Si la pantalla tiene un pie de acción a la vista (`data-pie-accion`: COBRAR, REGISTRAR, Nueva venta), el pie se apoya encima y forman un solo bloque: nunca se saca el menú, para poder irse de la pantalla. Al bajar se esconden la cabecera y el menú, moviéndose y sin liberar su lugar (si cambiara el alto del contenido, rebotaría); el menú reaparece al subir y al llegar al final, y el pie baja a su lugar mientras tanto (estilos en `src/index.css`). Un pie nuevo lleva ese atributo solo cuando hay algo para hacer. Hasta cinco lugares del mismo ancho. Si los módulos no entran, van cuatro y "Más", que abre un menú como el del usuario (`repartirModulosBarra`). Los nombres van completos, sin abreviar.
- **Arriba (antes de `lg`):** la cabecera (`cabecera-celular`) y los buscadores fijos (`franja-fija`) son **sólidos**, sin efecto de vidrio, de borde a borde y con las esquinas de abajo curvas (`--radius-barra`). Cuando un buscador queda pegado a la cabecera se ven como un solo bloque (`useUnirFranjaFija`). Las pestañas de sección que no entran se desvanecen en el borde, también la marcada, y nada asoma fuera de la curva.
- La barra molesta lo menos posible: letra `auxiliar`, unos 53 px de alto y el relleno dentro de cada botón, para que se toque en toda su altura. No sumarle alto. Además se oculta al bajar.
- En PC (desde `lg`) el menú son **islas** como en celular, cada una del tamaño de su contenido: la lateral con los módulos (termina donde terminan), al pie de su columna la del usuario (foto, nombre con el rol debajo y una flecha; toda la isla abre su menú), arriba la cápsula de secciones (no se muestra en un módulo sin secciones) y a la derecha la de la campana de notificaciones. A su lado, el estado de la caja va como texto suelto, sin tarjeta, porque no se toca (en celular, una línea fina lo separa de la campana). Todo se separa con `contorno` (24 px), del borde de la pantalla y entre islas, y comparten curva (`rounded-[2rem]`: el radio de las cápsulas de adentro, 20, más el aire que las separa del borde de la isla, 12). "PetFlow" va a la altura de las secciones. La columna lateral ocupa 252 px contando su margen. En pantallas anchas la fila de arriba respeta el ancho máximo de las pantallas (`max-w-6xl`), así las islas empiezan y terminan donde el contenido. En celular la campana va en la cabecera, entre la caja y el usuario. Todavía no hay notificaciones: al tocarla dice "Muy pronto", sin punto ni contador.
- En la barra lateral de PC se ven todos los módulos.
- **Pestaña elegida a la vista:** si las pestañas no entran, la fila se desliza sola hasta mostrarla entera y, si se puede, centrada (`usePestanaActivaALaVista`). El desplazamiento hecho a mano se respeta.
- **Deslizar cambia de pestaña (antes de `lg`, `useGestoSecciones`):** el contenido sigue al dedo; la cabecera y la barra inferior quedan quietas. Pasado un tercio del ancho, el violeta salta a la pestaña vecina y al soltar entra esa pantalla; antes de ese punto, vuelve. Un deslizón corto y rápido también cambia. Sin vecina de ese lado, se mueve apenas y vuelve; con una sola pestaña no hay gesto.
- En el hueco que deja el contenido no va nada, ni cartel con el destino ni esqueleto: adónde se va ya lo dicen las pestañas.
- **Dónde no actúa:** solo funciona en la pantalla principal de una pestaña (`/modulo/seccion`). Una pantalla intermedia (cobro, ficha de un deudor) tiene su propia ruta o se abre en un diálogo, y así queda afuera. Tampoco actúa en los bordes de la pantalla (son del "atrás" del teléfono), sobre campos o cosas que se desplazan de costado, ni con una búsqueda a pantalla completa, un diálogo o un menú abierto. Un control nuevo que use el movimiento horizontal se suma a `admiteGestoHorizontal`.

# Colores, Estados y Mensajes (Diseño)
- **Estados** (ícono y texto oscuro sobre un fondo suave, `InsigniaEstado`), como un semáforo: verde (`bg-green-100`) para pagada, activa y sin deuda; amarillo (`bg-amber-100`) solo para "Fiada"; rojo (`bg-red-100`) para anulada y atrasado. Los montos de deuda no llevan color. El texto lleva el significado; el color solo lo refuerza. Una venta en `PENDIENTE_PAGO` se llama **"Fiada"** en pantalla, la misma palabra con la que se cobra, y una `COMPLETADA`, **"Pagada"**. Una pagada que fue fiada lleva debajo "Fiado saldado", y la persona se nombra "Deudor: X" mientras debe y "Fiada a X" cuando ya saldó o la venta se anuló.
- **Registrar una venta:** el botón es verde (`exito`) si se paga entera y violeta siempre que quede deuda, sea una parte o todo. Cobrar una deuda va en verde, porque entra plata.
- **Anulada en el Historial:** en la lista y en la tabla la venta va entera en gris, estado y su fondo incluidos, con el número de comprobante sin negrita y el total tachado: ya no cuenta y no tiene que competir con las que sí. El rojo queda para el detalle. No se ocultan.
- **Mensajes y validaciones:** los errores van en rojo; las advertencias y lo que falta completar, en gris.
- **El sistema no avisa que algo está bien** en mensajes ni validaciones: nada de "Total cubierto" ni tildes de campo correcto. Solo se señala lo que hay que mirar. Los estados de la lista de arriba no entran en esta regla.
- **Lo elegido se ve igual en todo el sistema:** relleno `bg-fondo-seleccion` y borde del mismo color, sin gris alrededor. Vale para módulos, pestañas, selectores, medios de pago, filtros, calendario, casillas y filas marcadas. Una excepción: el fiado elegido en la ficha va con relleno muy claro (`bg-fondo-hover`), porque la fila tiene varios datos y controles y la casilla tiene que seguir viéndose. El interruptor y el punto del botón de opción quedan oscuros, porque en ese violeta no se distinguirían.
- **Elegir no mueve nada:** lo elegido se marca solo con color, sin pasar a negrita. En el calendario, la negrita es del día de hoy.
- El **violeta pleno** (`bg-primario`) es del botón principal y del avatar, no de una selección: así no se confunden.
- **El gris es jerarquía, no un significado:** solo para lo que se puede saltear sin perder información (etiquetas, categorías, unidades, ayudas), con `text-texto-suave`. **Todo dato que se lee para decidir va en texto principal**, como el stock. El texto de ayuda dentro de un campo vacío usa `text-texto-ayuda`, más claro, para que no parezca escrito.
- **Una acción con texto se ve como botón**, con borde o relleno (por ejemplo "Editar").
- **Nada elegido de antemano** en lo que el vendedor tiene que decidir (forma y medio de pago, canal, entrega). Si el botón de confirmar queda apagado, se dice en gris **solo el siguiente paso**, como indicación y no como falta ("Elegí el canal"), nunca la lista de todo lo pendiente.

# Comprobantes (Diseño)
Todos los comprobantes (la ventana del Historial y de la ficha, la venta recién registrada, la venta con deuda y el cobro de fiados) se arman con el mismo juego de piezas de `features/ventas/components/` (`SeccionComprobante`, `DatosComprobante`, `TablaComprobante`, `PieTotalesComprobante`, `EncabezadoComprobante`). Ninguno inventa su propio estilo.
- **Orden fijo de secciones:** encabezado (el número y debajo el estado) → datos de la venta → Productos, con el desglose y el Total como pie de su tabla → Pagos → Enviar. En un fiado, deba o ya esté saldado, Pagos es la misma lista con cada pago (sale de `pagosFiado` del detalle de la venta); un fiado saldado con Liquidar Fiado no tiene comprobante de cobro y va en la misma lista como "Sin comprobante", con su medio y sin poder tocarse; mientras debe, además lo que falta y la fecha estimada. En el cobro, los fiados abonados reemplazan a Productos.
- **Cada importe una sola vez:** con un solo medio de pago sin ajuste, Pagos dice con qué se pagó, sin monto (ni "Recibido" si no hubo vuelto); en el cobro de un solo fiado, la fila no repite lo que dice el Total; en un fiado, "Pagado" aparece solo si hay más de un pago que sumar y "Falta" solo si ya pagó algo.
- **Jerarquía tipográfica, siempre la misma:** número del comprobante (`titulo-pagina`); título de sección (`titulo-seccion`, negrita, `h2`); etiqueta (`cuerpo`, gris), también para los encabezados de las tablas; valor (`cuerpo`, `font-medium`); importe de un renglón (`cuerpo`, negrita); nota (`auxiliar`, gris: aclaraciones como un motivo, "Recibido" o "Fiado saldado"); Total (`cifra-principal`, una sola vez). Ningún importe lleva color.
- **Líneas:** la línea sólida y de ancho completo (`Separator`) es solo entre secciones. Dentro de una sección no hay otras: las tablas distinguen el encabezado con un fondo suave (`fondo-suave`), sin subrayado, y separan los renglones con una línea más clara y más corta (que no toca los bordes). Sin cajas con borde ni línea sobre el total.
- **Tablas en celular:** son tablas igual que en PC: encabezado siempre visible y columnas de ancho fijo, para que se alineen de un renglón al otro. Lo que no entra en una columna (el precio unitario, el número de comprobante de un pago) baja en `auxiliar` debajo del dato principal de su renglón; nunca se arma una tarjeta con otro diseño. A 320 px nada se pisa ni se corta.
- **Pie de totales:** filas de ancho completo, etiqueta a la izquierda e importe a la derecha sin partirse (`whitespace-nowrap`); el motivo de un descuento va debajo de la etiqueta, como nota.

# Patrones de Interfaz
- **Avanzar de paso:** el botón que lleva al paso siguiente de una venta usa la flecha `ArrowRight`.
- **Una sola ventana:** nunca se abre una ventana sobre otra para mostrar información; lo que se abre desde una ventana reemplaza su contenido, con "Volver a …" arriba ("atrás" hace lo mismo y la X cierra todo), como el comprobante de un cobro dentro del de la venta. La excepción son las confirmaciones (anular): una pregunta corta que sí va encima.
- **Venta en el Historial:** se toca entera para abrir el detalle, marcado con `›`, igual en celular (resumen compacto, hasta `xl`) y en la tabla de PC. No lleva "Ver detalle" ni "Anular": anular es desde el detalle, viendo la venta completa. Los únicos botones son "Ver deuda" (un fiado) y "Ver envío" (una venta con envío no anulada), porque son cosas que se quieren ver rápido; los dos miden lo mismo (40 px) y, en celular, si una venta tiene los dos van en una fila de igual ancho. De un envío solo se dice "Pendiente" o "Entregado" (insignia): el medio de envío y el resto del seguimiento están en Envíos. Lo que solo algunas ventas tienen (deudor, plazo para anular, lo pagado) suma un renglón cuando corresponde. Origen y entrega van en dos renglones ("Origen: Mostrador", "Entrega: Envío"). Muestra los dos primeros productos con su cantidad, sin precios, y "y N productos más" (`ProductosVentaResumidos`, igual en la tabla), en su propio bloque. Un fiado que ya pagó una parte dice debajo de "Fiada" "Pagó $X" y "Debe $Y" (`montoPagado` y `montoFaltante` de la lista); sin ningún pago no dice nada, porque lo que debe es el total.
- **Envíos:** pestaña junto a Historial, la cola de entregas. En PC es una sola tabla continua, igual a las demás, con el día en cada fila (`Hoy`, `Mañana`, `Sáb 5 dic`): solo el día y la dirección van en negrita. Antes de `xl` cada envío es una sección plana (en celular, con línea) o una tarjeta (de `lg` a `xl`), que se toca entera para abrir el detalle, con la forma de todo registro de celular: el día arriba; el horario, la dirección (en negrita), a quién, el teléfono, el medio, la venta y la nota, en ese orden; "Atrasado" (rojo) o "Entregado …" (verde) arriba a la derecha; los productos en su bloque; y al pie "WhatsApp" (solo con teléfono) y "Marcar entregado" o "Deshacer". En la tabla de PC "Atrasado" va bajo el horario. El medio en la tarjeta es texto: el selector de la tabla está apagado hasta que el back permita cambiarlo, y cuando lo permita la tarjeta necesita su propio control. En celular los filtros son **una sola fila**: un selector ("Todos los pendientes", "Pendientes: atrasados", "Pendientes: hoy", "Pendientes: mañana", "Entregados", con su cantidad) y el botón de filtros, que abre la hoja con fecha, medio y N.º de comprobante; los atajos de fecha de la hoja cambian según se vean pendientes o entregados. El tipo de envío, el teléfono y las notas son datos internos: se ven en pantalla (`listarDatosInternosEnvio`) y no van en el texto del comprobante que se manda al cliente (`listarDatosEnvio`). La cantidad se ve en PC y en celular, como en el Historial: "4 envíos pendientes" (o "entregados") sin filtros y "3 envíos encontrados" con filtros, sin nada si no hay envíos (`ResumenResultadosEnvios`). Desde el Historial, "Ver envío" lleva a Envíos con el N.º de comprobante escrito en su buscador.
- **Deudor en la lista:** igual que una venta en el Historial: se toca entero para abrir la ficha, marcado con `›`, sin botón "Ver ficha". Solo se destaca "Atrasado" (rojo) y "Sin deuda" (verde), con la etiqueta de los estados; quien no debe aparece únicamente al buscarlo, y no va en gris porque se le puede volver a fiar.
- **Ficha del deudor:** una tarjeta en una sola franja: nombre, DNI y teléfono, "Deuda total" y "Editar datos", separados por líneas (antes de `xl`, el nombre con "Editar" arriba y los datos debajo); debajo los fiados, con Total, Pagado y Falta cada uno en su columna, y el cobro al pie de la tabla (no al costado). El monto a cobrar aparece solo en un fiado elegido. "Ver venta" es un botón, como "Ver deuda" en el Historial, y abre el comprobante encima de la ficha (sin perder lo elegido), con las mismas acciones que en el Historial (sin "Ver deuda", que llevaría ahí mismo). "Pagado" es solo el número: los pagos de una venta (solo los de esa venta, con fecha y número) se ven en un único lugar, la sección "Pagos" de su comprobante ("Ver venta" o el Historial). Tocar un pago muestra el comprobante de su cobro, completo, con todas las ventas que ese cobro pagó. Los pagos anulados no van con los válidos ni cuentan: quedan aparte, plegados en "Pagos anulados (N)" y tachados, en la misma tabla que los válidos (quién, cuándo y por qué se ve al tocarlos, en su comprobante, para no amontonar la lista); el comprobante de un cobro anulado lleva la marca "Anulado" y no se envía. Si de un cobro se anuló solo una de sus ventas, esa fila sale tachada, el Total resta lo revertido y cada medio de pago dice debajo "Se revirtieron $X". El comprobante de un cobro ya guardado (`GET /cobros/:id`) no trae el saldo del deudor ni cómo quedó cada fiado: esas partes no se muestran.
- **Pestañas de la ficha:** "Fiados pendientes (N)" (por defecto, con el cobro), "Fiados saldados (N)" y "Historial de pagos", subrayadas en todos los tamaños: la elegida lleva una línea lila debajo. En celular cada nombre va completo en dos renglones, para que las tres entren en 320 px; una lista por vez para no apilar (`components/ui/tabs`); el nombre y el saldo quedan siempre arriba y COBRAR solo en Pendientes. En Pendientes la fecha estimada se llama "Pago estimado", no "Vence": un fiado no vence, se estima cuándo se paga. Los saldados y los cobros se piden al mirar su pestaña, de a 10. Saldados: comprobante, cuándo se saldó y total; la fila se toca entera (`›`) y abre el comprobante de la venta, donde están sus pagos. Cobros: comprobante, fecha, estado y "Pagado", que es lo que el cliente pagó de verdad (lo cobrado menos lo devuelto); si una venta anulada devolvió parte, debajo de la fecha va "Se devolvieron $X"; un cobro anulado se ve como una venta anulada del Historial (fila en gris, sin negrita, "Anulado" en gris, importe original tachado) y los demás dicen "Cobrado" en verde; la fecha va en su propia columna y sin hora, igual en las tres tablas de la ficha; el comprobante del cobro muestra su estado, "Cobrado" (verde) o "Anulado" (rojo en el comprobante, gris en las listas); la fila abre el comprobante del cobro en su propia ventana (sin "Volver": no hay venta debajo), con enviar y "Anular cobro". "Historial de pagos (N)" toma el número de `cantidadCobros` de la ficha (activos y anulados); con un back que todavía no lo informa va sin número. 
- **Anular se puede desde cualquier comprobante:** el de una venta y el de un cobro ofrecen anular se abran donde se abran (ventana del Historial, ventana de la ficha, pantalla que sigue a registrar), mientras dure el plazo. El botón dice "Anular venta" o "Anular cobro", nunca "Anular" solo. Una pantalla nueva que muestre un comprobante lo lleva. Anular un fiado con pagos avisa que se revierten.
- **Anular un cobro:** desde su comprobante, se abra donde se abra (dentro de una venta, en el Historial o en la ficha, y en la pantalla que sigue a cobrar): "Se puede anular hasta las HH:MM" y "Anular cobro" al pie, solo mientras dura el plazo (`contenedor-anulacion-cobro`; una pantalla nueva que muestre un comprobante de cobro lo lleva). La confirmación pide motivo y dice cuánto sale de la caja y qué fiados vuelven a deberse, porque se anula entero aunque pagara varias ventas. El back decide: caja de ese cobro abierta y sin devoluciones en una venta que volvería a deber.
- **"Comprobante", no "recibo":** en pantalla y en los mensajes al cliente, también para el de un cobro de fiados (en el código y en el SSOT sigue llamándose recibo).
- **Cobrar fiados:** son tres etapas con la barra de Registrar Venta, "Fiados · Cobro · Comprobante"; la ficha es la primera (sin fiados pendientes no la muestra). Arriba del botón "REGISTRAR" va el mismo aviso que en Registrar Venta con deuda (`AvisoConfirmarCobro`), en PC y en celular: lo próximo que hay que hacer ("Elegí un medio de pago", "Ingresá con cuánto paga") o, en rojo, por qué no se puede ("El monto con el que paga no cubre el total"). "REGISTRAR →" abre una confirmación, obligatoria porque mueve la caja. Cada fiado muestra sus dos primeros productos (como en el Historial; el resto se despliega ahí), y lo que se cobra; "Quedan $X" aparece solo si el fiado sigue abierto (no se muestra el total de la venta: al lado se leía como lo que debe). Si los productos no cargan, se cobra igual. "Editar", en esa tarjeta, vuelve a la ficha con lo elegido; "Cancelar" vuelve sin nada elegido (no hay otro botón de volver).
- **Cuántos hay:** "12 deudores en total" o, con búsqueda o filtros, "3 deudores encontrados" (igual con las ventas), visible también en celular.
- **Filtro de fecha (`FiltroFecha`):** atajos (Hoy, Ayer, Últimos 7 y 30 días) y "Elegir un día…", donde un toque lo elige. En celular los atajos son una lista desplegable como las demás y el calendario va en un cuadro centrado, como todo calendario en celular. No se eligen rangos: eran incómodos y nadie los encontraba.
- **Ícono de filtros:** el embudo (`Filter`) abre los filtros y el embudo con × (`FilterX`) los limpia. No usar las barritas de ajustes: se leen como configuración.
- **Estados vacíos:** usar `EstadoVacioLista`. En celular el ícono va al costado del texto y el botón, si hay, debajo a todo el ancho. En una pantalla plana va sin marco ni líneas: no hay nada que separar.
- **Producto en el carrito:** angosto va compacto (producto con precio y stock; debajo el subtotal a la izquierda y la cantidad a la derecha, al alcance del pulgar). La categoría no se muestra al vender: sirve para filtrar en Inventario, no para decidir. El peso a granel muestra siempre su equivalencia en kg, a la derecha bajo el campo.
- **Selectores partidos:** mientras no hay nada elegido llevan una línea entre las opciones (lo resuelve el componente).
- **Buscadores:** cápsula con lupa. El objetivo es que en celular y tablet (antes de `lg`) ocupen toda la pantalla al tocarlos, con una flecha para volver, cerrando también con el "atrás" del teléfono y al elegir un resultado (`useBusquedaPantallaCompleta`); hoy lo hacen el de productos del carrito (`pantallaCompletaEnCelular`), el filtro por producto de Historial y Devoluciones (`FiltroProducto`, el mismo buscador en variante `filtro`: sin precio ni stock) y el de deudor. Dentro de un diálogo, la ventana pasa a ocupar toda la pantalla mientras se busca. Los de comprobante y nombre de deudor del Historial solo filtran la lista y no abren a pantalla completa. El texto de ayuda tiene que entrar entero a 320 px.
- **Listas desplegables:** se usa el `Select` de `src/components/ui/`, no la lista nativa del navegador, así se ven igual en celular y PC. Un toque la abre y otro la cierra; tocar afuera solo cierra, sin activar lo de abajo (`anularClicDelToque`). Un desplegable nuevo tiene que cumplir lo mismo.
- **Teclado en los buscadores:** a pantalla completa, arrastrar los resultados oculta el teclado; la búsqueda sigue abierta y tocar el campo lo trae de vuelta (`useOcultarTecladoAlArrastrar`).
- **"Atrás" cierra:** la búsqueda a pantalla completa, el menú "Más", la hoja de filtros y el comprobante (Historial y ficha del deudor) guardan que están abiertos en el historial del navegador (`useAperturaEnHistorial`), así el "atrás" del teléfono los cierra sin salir de la pantalla.
- **El Historial y Deudores se retoman como estaban** (filtros y página) al volver con "atrás" o desde la ficha o la deuda. Entrando por el menú arrancan limpios, para que un filtro olvidado no haga creer que faltan registros.
- **Al cambiar de página** de una lista se sube al comienzo.
- **La venta en curso no se pierde** al cambiar de pestaña o de módulo: vive por encima del menú (`ProveedorVentaEnCurso`). Termina al registrarla, cancelarla o cerrar sesión; recargar la página la pierde. Al volver se piden de nuevo los productos y los medios de pago. Un fiado que quedó guardado, o que no se sabe si se guardó, se marca (`marcarVentaConDeudaGuardada`) para que la venta no reaparezca y se registre dos veces.
- **Campos que se despliegan** al elegir una opción: se abren en su lugar, no en una ventana, y la vista se desplaza lo necesario para mostrarlos (`useMostrarAlAparecer` con `CLASE_MARGEN_APARICION`).
- **Campos vacíos:** en los formularios de la venta llevan un ejemplo ("Ej.: Marta Gómez"; en los montos, "0,00"). El ejemplo no reemplaza a la etiqueta.
- **Indicador de etapas** (venta y cobro de un deudor): una barra fina sobre cada nombre. La actual va en lila y en negrita; las que ya se pasaron, en lila claro (`bg-primario-suave`); las que faltan, en gris. Sin tildes: el comprobante no se completa, es adonde se llega. Queda fijo solo desde `lg`.

# Sombras y Bordes (Diseño)
- **Una sombra significa que algo flota sobre la página.** Todo lo que está apoyado en ella va plano, sin sombra: tarjetas, campos, selectores, toggles, todos los botones (incluida la acción principal) y las islas del menú de PC, que se distinguen por su borde. En celular, la cabecera (con el buscador), la barra inferior y el pie de acción sí llevan una sombra muy tenue hacia el contenido, porque pasa por debajo (`--sombra-barra-arriba` y `--sombra-barra-abajo`).
- **Las únicas sombras** (en `src/index.css`):

  | Clase | Uso |
  |---|---|
  | `shadow-flotante` | Lo que se despliega sobre el contenido: menús, sugerencias del buscador, calendario, lista del selector, popover |
  | `shadow-superpuesto` | Lo que tapa la pantalla: diálogos y hoja de filtros |
  | `shadow-perilla` | Solo la perilla del interruptor, que es parte de su dibujo |

- La escala de Tailwind (`shadow-sm`, `shadow-md`...) está desactivada: usarla no genera ningún estilo. Un componente nuevo no lleva sombra salvo que flote o tape.
- **Un solo gris de línea y uno de hover:** `--color-borde` (tarjetas, tablas, menú y controles) y `--color-fondo-control-hover` (botones, menú, pestañas y filas). No sumar otro tono para lo mismo.
- **Bordes:** los contenedores (tarjetas, paneles, avisos, listas desplegables, islas del menú) usan `border`, que toma el color por defecto. Los controles usan `border-borde-control`, apenas más oscuro que su relleno (ver "Rellenos"); lo elegido no lleva borde propio, y el foco y el error marcan el suyo. `border-borde-campo` queda para la línea entre dos opciones pegadas y el botón de opción.

# Control de Versiones (Git)
- **Ramas:** `tipo/id-nombre-tarea` (ej. `feat/1-alta-venta`, `fix/15-calculo-total`).
- **Commits (Conventional Commits):** `tipo(alcance): accion en imperativo y minuscula`.
  - *Tipos:* `feat`, `fix`, `style`, `refactor`, `docs`, `chore`.
  - *Alcances permitidos:* `ventas`, `caja`, `auth`, `ui`, `api`, `db`.

