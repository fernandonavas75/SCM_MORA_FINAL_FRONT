# FreshMarket SCM — Frontend

Interfaz web para el sistema de **Supply Chain Management** de FreshMarket. SPA de visualización y consulta construida sobre datos reales del dataset *DataCo Smart Supply Chain* (Kaggle), con ~39 367 órdenes, ~79 567 ítems de orden, 15 730 clientes y 118 SKUs.

---

## Índice

1. [Tecnologías](#tecnologías)
2. [Arquitectura del proyecto](#arquitectura-del-proyecto)
3. [Estructura de directorios](#estructura-de-directorios)
4. [Vistas y rutas](#vistas-y-rutas)
5. [Capa API](#capa-api)
6. [Componentes reutilizables](#componentes-reutilizables)
7. [Convenciones de UI](#convenciones-de-ui)
8. [Instalación y ejecución](#instalación-y-ejecución)
9. [Variables de entorno](#variables-de-entorno)
10. [Conexión con el backend](#conexión-con-el-backend)

---

## Tecnologías

| Capa | Tecnología | Versión |
|------|-----------|---------|
| Framework | React | 18 |
| Build tool | Vite | — |
| Routing | React Router | v6 |
| HTTP client | Axios | — |
| Estilos | Tailwind CSS | v3 |
| Gráficos | Recharts | — |
| Iconos | Lucide React | — |

---

## Arquitectura del proyecto

```
Browser
  └── React SPA (Vite)
        ├── React Router v6  →  5 rutas / vistas
        ├── Axios client     →  http://localhost:3000/api
        └── Recharts         →  visualizaciones de datos

Backend (separado)
  └── Node.js + Express      →  http://localhost:3000
        └── PostgreSQL (schema scm)
              ├── 6 tablas normalizadas
              └── 5 vistas analíticas (vw_*)
```

El frontend es **read-only**: no crea, edita ni elimina registros. Toda la lógica de negocio y los cálculos analíticos viven en las vistas SQL del backend.

---

## Estructura de directorios

```
src/
├── api/                   # Funciones de fetch a cada recurso
│   ├── client.js          # Instancia Axios con baseURL configurada
│   ├── dashboard.js       # 5 endpoints de dashboard analítico
│   ├── orders.js          # Órdenes con filtros y detalle
│   ├── products.js        # Catálogo de productos
│   └── customers.js       # Clientes
│
├── components/            # Componentes reutilizables
│   ├── Layout.jsx         # Shell: Sidebar + área de contenido
│   ├── Sidebar.jsx        # Navegación lateral fija (w-64)
│   ├── Topbar.jsx         # Encabezado de página con título y subtítulo
│   ├── KPICard.jsx        # Tarjeta de métrica con icono y color
│   ├── Badges.jsx         # DeliveryBadge, RiskBadge, StatusBadge
│   ├── Pagination.jsx     # Controles Anterior / Siguiente
│   └── Spinner.jsx        # Indicador de carga
│
├── pages/                 # Una página por vista
│   ├── Dashboard.jsx      # Vista principal con KPIs y gráficos
│   ├── Orders.jsx         # Tabla de órdenes con filtros
│   ├── OrderDetail.jsx    # Detalle de una orden + sus ítems
│   ├── Products.jsx       # Catálogo paginado de productos
│   └── Customers.jsx      # Tabla paginada de clientes
│
├── App.jsx                # Router principal
├── main.jsx               # Entry point de React
└── index.css              # Estilos base + clases utilitarias Tailwind
```

---

## Vistas y rutas

### `/` — Dashboard ejecutivo

Consume en paralelo los 5 endpoints analíticos del backend:

| Sección | Endpoint | Vista SQL |
|---------|----------|-----------|
| 10 KPI cards (2 filas) | `GET /dashboard/executive` | `vw_executive_dashboard` |
| Area chart — tendencia mensual de ventas/órdenes | `GET /dashboard/monthly-trend` | `vw_monthly_order_trend` |
| Pie chart — órdenes por región | `GET /dashboard/market` | `vw_kpi_by_market` |
| Tabla + barras de riesgo — rendimiento por modo de envío | `GET /dashboard/shipping-performance` | `vw_kpi_shipping_performance` |
| Horizontal bar chart — top 8 categorías por ventas | `GET /dashboard/sales-by-category` | `vw_sales_by_category` |
| Tabla completa — KPIs por mercado/región | `GET /dashboard/market` | `vw_kpi_by_market` |
| Órdenes recientes (mini tabla) | `GET /orders?page=1&limit=6` | — |

**KPIs mostrados:** Total órdenes · Clientes únicos · Ventas totales · Profit total · Margen promedio · Tasa de riesgo % · Días promedio de envío · Órdenes canceladas · Fraude detectado · SKUs activos.

---

### `/orders` — Tabla de órdenes

- Paginación: 20 registros por página
- Panel de filtros combinables (se aplican al hacer submit, no en tiempo real):

| Filtro | Parámetro API | Valores |
|--------|--------------|---------|
| Estado orden | `status` | COMPLETE, PENDING, CANCELED, PROCESSING, CLOSED, ON_HOLD, SUSPECTED_FRAUD, PAYMENT_REVIEW |
| Tipo de pago | `payment_type` | DEBIT, TRANSFER, PAYMENT, CASH |
| Estado entrega | `delivery_status` | Late delivery, Advance shipping, Shipping on time, Shipping canceled |
| Riesgo entrega | `late_delivery_risk` | 0 \| 1 |
| País | `country` | texto libre |
| Región | `region` | texto libre |
| Fecha desde | `date_from` | YYYY-MM-DD |
| Fecha hasta | `date_to` | YYYY-MM-DD |

- Click en fila → navega a `/orders/:id`

---

### `/orders/:id` — Detalle de orden

Muestra dos secciones:

1. **Cabecera:** ID, estado, badges de delivery y riesgo, fechas, localización, cliente, tipo de pago, días de envío, ventas, profit y descuento.
2. **Tabla de ítems:** producto, categoría, cantidad, precio unitario, ventas, profit y descuento por línea.

---

### `/products` — Catálogo de productos

Tabla paginada (20/página) con: ID, nombre, categoría, precio unitario. Sin filtros en el MVP.

---

### `/customers` — Clientes

Tabla paginada (20/página) con: ID, segmento, ciudad, estado, país. Sin filtros en el MVP.

---

## Capa API

Todos los módulos importan el cliente Axios central:

```js
// src/api/client.js
const client = axios.create({
  baseURL: 'http://localhost:3000/api',
  timeout: 15000,
})
```

### `dashboard.js`

```js
fetchExecutiveDashboard()     // GET /dashboard/executive
fetchShippingPerformance()    // GET /dashboard/shipping-performance
fetchSalesByCategory()        // GET /dashboard/sales-by-category
fetchMonthlyTrend()           // GET /dashboard/monthly-trend
fetchKpiByMarket()            // GET /dashboard/market
```

### `orders.js`

```js
fetchOrders(params)           // GET /orders?page=&limit=&status=...
fetchOrder(id)                // GET /orders/:id
```

### `products.js`

```js
fetchProducts(params)         // GET /products?page=&limit=
```

### `customers.js`

```js
fetchCustomers(params)        // GET /customers?page=&limit=
```

---

## Componentes reutilizables

### `KPICard`

```jsx
<KPICard
  title="Total Órdenes"
  value="39,367"
  subtitle="Histórico"
  icon={ShoppingCart}
  color="brand"       // brand | red | blue | purple
/>
```

### `Badges`

| Componente | Props | Uso |
|-----------|-------|-----|
| `<DeliveryBadge>` | `status` (string) | Estado de entrega con color semáforo |
| `<RiskBadge>` | `risk` (0 \| 1) | Riesgo de entrega tardía |
| `<StatusBadge>` | `status` (string) | Estado de la orden |

### `Pagination`

```jsx
<Pagination page={page} limit={20} onPageChange={setPage} />
```

Renderiza botones Anterior / Siguiente. Deshabilita "Anterior" en página 1; deshabilita "Siguiente" cuando la respuesta devuelve menos registros que `limit`.

### `Spinner`

Indicador de carga centrado. Se usa mientras se espera la respuesta del backend.

---

## Convenciones de UI

| Elemento | Formato |
|---------|---------|
| Fechas | `DD/MM/YYYY` |
| Moneda | `$1,234.56` (locale `es-EC`) |
| Porcentajes | `54.3%` |
| `late_delivery_risk = 1` | Badge rojo "Riesgo alto" |
| `late_delivery_risk = 0` | Badge verde "Sin riesgo" |
| `Late delivery` | Badge rojo |
| `Advance shipping` | Badge verde |
| `Shipping on time` | Badge azul |
| `Shipping canceled` | Badge gris |
| Profit negativo | Texto en rojo (`text-red-400`) |
| Riesgo tardío > 50% | Rojo · 30–50% amarillo · < 30% verde |

---

## Instalación y ejecución

### Requisitos previos

- Node.js ≥ 18
- Backend corriendo en `http://localhost:3000` (ver repositorio `SCM_MORA_FINAL`)

### Pasos

```bash
# 1. Clonar e instalar dependencias
npm install

# 2. Iniciar servidor de desarrollo
npm run dev

# El frontend quedará disponible en http://localhost:5173
```

### Build de producción

```bash
npm run build
# Artefactos en dist/
```

---

## Variables de entorno

No se requiere archivo `.env` para el MVP. La URL del backend está definida directamente en `src/api/client.js`:

```js
baseURL: 'http://localhost:3000/api'
```

Si se necesita cambiar el host en producción, se puede extraer a una variable:

```js
baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api'
```

---

## Conexión con el backend

El backend (`SCM_MORA_FINAL`) expone los siguientes grupos de rutas bajo `http://localhost:3000/api`:

| Prefijo | Descripción |
|---------|-------------|
| `/dashboard/*` | 5 endpoints analíticos basados en vistas SQL |
| `/orders` | Lista con filtros + detalle por ID |
| `/products` | Catálogo paginado |
| `/customers` | Clientes paginados |
| `/health` | Health check |

CORS está abierto en el backend — no se necesita proxy en desarrollo.

La base de datos usa el schema `scm` en PostgreSQL con 6 tablas normalizadas (`department`, `category`, `product`, `customer`, `orders`, `order_items`) y 5 vistas analíticas (`vw_executive_dashboard`, `vw_kpi_shipping_performance`, `vw_sales_by_category`, `vw_monthly_order_trend`, `vw_kpi_by_market`).

---

*FreshMarket SCM — MVP de visualización · Stack: React 18 + Vite + Tailwind CSS + Recharts*
