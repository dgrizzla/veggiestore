# 🥬 Veggie Store

Catálogo e-commerce estático para pedidos de frutas, verduras y especias, con envío del pedido por **WhatsApp** y un panel de **administración** para gestionar el catálogo. No requiere servidor ni base de datos: son solo tres archivos estáticos.

## ✨ Características

- **Buscador** que filtra el catálogo en vivo por nombre, tipo o unidad.
- **Categorías** (Frutas, Verduras, Especias) con pestañas que hacen scroll a cada sección.
- **Tarjetas de producto** con emoji, nombre, tipo, precio en quetzales y control de cantidad (`+` / `−`).
- **Barra de pedido** anclada que muestra la cantidad de artículos y el total.
- **Detalle del pedido** con resumen tipo comanda y formulario de entrega (dirección, día, franja horaria, forma de pago, bolsas y comentarios) con validación.
- **Envío por WhatsApp**: arma el mensaje completo del pedido y lo abre en el chat de la tienda.
- **Panel de administración** protegido con contraseña para agregar, eliminar y editar artículos (nombre, emoji, tipo, unidad y precio).

## 📁 Estructura

```
veggie-store-site/
├── index.html    # Estructura de la página
├── styles.css    # Estilos
├── app.js        # Lógica (catálogo, carrito, pedido, WhatsApp, admin)
└── README.md
```

Los tres archivos deben mantenerse en la **misma carpeta** (las rutas son relativas).

## 🚀 Uso local

Abre `index.html` directamente en el navegador — no necesitas instalar nada.

## 🌐 Despliegue en GitHub Pages

1. Sube los archivos a un repositorio de GitHub.
2. Ve a **Settings → Pages**.
3. En **Source**, elige la rama (por ejemplo `main`) y la carpeta raíz (`/root`).
4. Guarda. En unos minutos tu tienda estará disponible en `https://<usuario>.github.io/<repositorio>/`.

Como el archivo principal se llama `index.html`, GitHub Pages lo servirá automáticamente.

## ⚙️ Configuración

Los valores principales están al inicio de `app.js`:

| Constante         | Descripción                                    | Valor por defecto        |
|-------------------|------------------------------------------------|--------------------------|
| `WA_NUMBER`       | Número de WhatsApp de la tienda (con código de país, sin `+`) | `50250662495` |
| `ADMIN_PASSWORD`  | Contraseña del panel de administración          | `Veggie_admin@2026`      |
| `MIN_ORDER`       | Monto mínimo de pedido para envío (Q)           | `20`                     |
| `STORE_KEY`       | Clave de almacenamiento del catálogo            | `veggiestore_catalog_v1` |

El catálogo inicial se define en `DEFAULT_CATALOG` dentro de `app.js`.

## 💾 Sobre la persistencia del catálogo

Los cambios hechos en el panel de administración se guardan en el `localStorage` del navegador, es decir, **por dispositivo**. Un cliente que entre desde otro teléfono verá el catálogo por defecto más los cambios que existan en su propio dispositivo, no los tuyos.

Si necesitas un catálogo **compartido y centralizado** para todos los usuarios, hay que conectar la app a una base de datos o backend (por ejemplo Firebase, Supabase o una API propia).

## 🔒 Nota de seguridad

La contraseña de administración vive en el código del navegador (así funciona una página estática), por lo que sirve para uso interno, no como seguridad fuerte. No la uses para proteger información sensible.
