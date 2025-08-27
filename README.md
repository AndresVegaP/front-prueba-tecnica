# 🎨 Frontend - Prueba Técnica Fullstack

Interfaz de usuario para la aplicación de gestión de tareas (to-do list) desarrollada con **HTML5**, **CSS3** y **JavaScript puro**.

## 📋 Descripción del Proyecto

Frontend de la aplicación monolítica de gestión de tareas que proporciona:
- **Interfaz intuitiva** para gestión de tareas
- **Comunicación AJAX** con el backend CodeIgniter
- **Diseño responsive** y moderno
- **Experiencia de usuario** fluida y sin recargas de página

## 🛠️ Tecnologías Utilizadas

- **HTML5** semántico y accesible
- **CSS3** con metodología BEM y variables CSS
- **JavaScript ES6+** modular y sin frameworks
- **AJAX** con Fetch API para comunicación con backend
- **Diseño responsive** para múltiples dispositivos
- **Arquitectura modular** con separación de responsabilidades
- **Manejo de errores** robusto y feedback visual
- **Accesibilidad** WCAG 2.1 con navegación por teclado

## 🚀 Instalación y Configuración

### Prerrequisitos

- Docker y Docker Compose instalados
- Git para clonar el repositorio

### Opción 1: Ejecutar con Docker (Recomendado)

1. **Clonar el repositorio:**
   ```bash
   git clone https://github.com/AndresVegaP/front-prueba-tecnica.git
   cd front-prueba-tecnica
   ```

2. **Levantar todos los servicios (Frontend + Backend + Base de datos):**
   ```bash
   docker-compose up -d
   ```

3. **Verificar que todos los servicios estén ejecutándose:**
   ```bash
   docker-compose ps
   ```

4. **Acceder a la aplicación:**
   - **Frontend:** http://localhost:3000
   - **Backend API:** http://localhost:8080

### Opción 2: Desarrollo Local

1. **Asegurar que el backend esté ejecutándose:**
   ```bash
   # Verificar que CodeIgniter esté funcionando
   curl -I http://localhost:8080
   ```

2. **Abrir el navegador** y acceder a:
   ```
   http://localhost:3000
   ```

3. **¡Listo!** La interfaz estará disponible inmediatamente.

## 🌐 Funcionalidades del Frontend

### ✅ Gestión de Tareas

- **Ver lista de tareas**: Muestra todas las tareas con su estado
- **Crear nuevas tareas**: Formulario para agregar tareas
- **Editar tareas existentes**: Modificar título de tareas
- **Eliminar tareas**: Remover tareas de la lista
- **Marcar como completadas**: Cambiar estado de tareas

### 🔄 Comunicación AJAX

- **Sin recargas de página**: Todas las operaciones son asíncronas
- **Feedback visual**: Indicadores de carga y estados
- **Manejo de errores**: Mensajes informativos para el usuario
- **Actualización en tiempo real**: Cambios reflejados inmediatamente

## 🎨 Diseño y UX

### Características del Diseño

- **Diseño moderno**: Interfaz limpia y profesional
- **Responsive**: Adaptable a móviles, tablets y desktop
- **Accesibilidad**: Cumple estándares WCAG 2.1
- **UX intuitiva**: Flujo de trabajo natural y fácil de usar

### Elementos de Interfaz

- **Lista de tareas**: Visualización clara con estados
- **Formularios**: Inputs intuitivos con validación
- **Botones de acción**: Iconos descriptivos y colores semánticos
- **Mensajes de estado**: Feedback visual para todas las acciones

## 📱 Responsive Design

### Breakpoints

- **Mobile**: < 768px
- **Tablet**: 768px - 1024px
- **Desktop**: > 1024px

### Adaptaciones por Dispositivo

- **Mobile**: Layout vertical, botones táctiles grandes
- **Tablet**: Layout híbrido, navegación optimizada
- **Desktop**: Layout completo, funcionalidades avanzadas

## 🐳 Configuración Docker

### Servicios Incluidos

El `docker-compose.yml` incluye tres servicios:

1. **Frontend (Nginx)**: Puerto 3000
   - Sirve los archivos HTML, CSS y JavaScript
   - Configuración optimizada para archivos estáticos
   - Compresión gzip habilitada

2. **Backend (CodeIgniter)**: Puerto 8080
   - API REST para gestión de tareas
   - Conectado a PostgreSQL
   - Filtros de seguridad y CORS

3. **PostgreSQL**: Puerto 5432
   - Base de datos para persistencia
   - Inicialización automática con datos de prueba

### Comandos Docker Útiles

```bash
# Levantar todos los servicios
docker-compose up -d

# Ver logs de todos los servicios
docker-compose logs -f

# Ver logs de un servicio específico
docker-compose logs -f frontend
docker-compose logs -f backend
docker-compose logs -f postgres

# Detener todos los servicios
docker-compose down

# Detener y eliminar volúmenes
docker-compose down --volumes

# Reconstruir imágenes
docker-compose build --no-cache

# Ejecutar comandos en contenedores
docker-compose exec frontend sh
docker-compose exec backend bash
docker-compose exec postgres psql -U andresvega -d todo_app
```

## 🔧 Estructura del Código

### Organización de Archivos

```
frontend/
├── index.html          # Página principal
├── css/
│   ├── main.css       # Estilos principales y variables CSS
│   ├── components.css # Componentes reutilizables (botones, modales, etc.)
│   └── responsive.css # Media queries y diseño responsive
├── js/
│   ├── config.js      # Configuración global de la aplicación
│   ├── api.js         # Servicio de comunicación con backend
│   ├── ui.js          # Servicio de manipulación del DOM
│   ├── tasks.js       # Servicio de gestión de tareas
│   ├── modal.js       # Servicio de gestión de modales
│   ├── toast.js       # Servicio de notificaciones
│   └── app.js         # Aplicación principal y coordinación
└── assets/
    └── favicon.ico    # Icono de la aplicación
```

### Metodología CSS

- **BEM (Block Element Modifier)**: Nomenclatura consistente
- **Variables CSS**: Colores y medidas centralizadas
- **Componentes modulares**: Estilos reutilizables
- **Mobile First**: Diseño progresivo desde móvil

## 🌐 API Integration

### Endpoints Utilizados

| Método | Endpoint | Uso en Frontend |
|--------|----------|-----------------|
| `GET` | `/tasks` | Cargar lista inicial de tareas |
| `POST` | `/tasks` | Crear nueva tarea desde formulario |
| `PUT` | `/tasks/{id}` | Actualizar tarea existente |
| `DELETE` | `/tasks/{id}` | Eliminar tarea de la lista |

### Manejo de Respuestas

```javascript
// Ejemplo de comunicación AJAX
async function createTask(taskData) {
    try {
        const response = await fetch('/tasks', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(taskData)
        });
        
        if (response.ok) {
            const newTask = await response.json();
            addTaskToUI(newTask);
            showSuccessMessage('Tarea creada exitosamente');
        } else {
            throw new Error('Error al crear tarea');
        }
    } catch (error) {
        showErrorMessage('No se pudo crear la tarea');
    }
}
```

## 🎯 Funcionalidades JavaScript

### Módulos Principales

- **config.js**: Configuración global, constantes y mensajes
- **api.js**: Servicio de comunicación con backend (CRUD)
- **ui.js**: Servicio de manipulación del DOM y renderizado
- **tasks.js**: Servicio de gestión de tareas y lógica de negocio
- **modal.js**: Servicio de gestión de modales y formularios
- **toast.js**: Servicio de notificaciones y feedback visual
- **app.js**: Aplicación principal y coordinación de servicios

### Características Técnicas

- **ES6+ Features**: Arrow functions, async/await, destructuring
- **Event Delegation**: Manejo eficiente de eventos
- **Error Handling**: Gestión robusta de errores
- **Performance**: Optimización de renderizado

## 🧪 Testing del Frontend

### Pruebas Manuales

1. **Funcionalidad básica:**
   - Crear, editar, eliminar tareas
   - Verificar persistencia de datos
   - Comprobar estados de tareas

2. **Responsive design:**
   - Probar en diferentes tamaños de pantalla
   - Verificar usabilidad en móviles
   - Comprobar navegación táctil

3. **Manejo de errores:**
   - Simular fallos de conexión
   - Verificar mensajes de error
   - Comprobar recuperación de errores

### Herramientas de Testing

- **DevTools del navegador**: Inspección y debugging
- **Lighthouse**: Auditoría de performance y accesibilidad
- **Responsive Design Mode**: Pruebas de responsive

## 🚨 Solución de Problemas

### Frontend No Carga

1. **Verificar que el backend esté ejecutándose:**
   ```bash
   curl http://localhost:8080
   ```

2. **Revisar la consola del navegador** para errores JavaScript

3. **Verificar la red** en DevTools para peticiones fallidas

### Problemas de AJAX

1. **Verificar CORS** si hay problemas de origen cruzado
2. **Comprobar endpoints** del backend
3. **Revisar formato de datos** enviados

### Problemas de Estilos

1. **Verificar carga de CSS** en DevTools
2. **Comprobar media queries** para responsive
3. **Revisar especificidad** de selectores CSS

## 📊 Performance

### Optimizaciones Implementadas

- **Lazy loading**: Carga diferida de recursos
- **Debouncing**: Optimización de eventos de input
- **Efficient DOM manipulation**: Uso de DocumentFragment
- **Minimal reflows**: Reducción de repintados

### Métricas Objetivo

- **First Contentful Paint**: < 1.5s
- **Largest Contentful Paint**: < 2.5s
- **Cumulative Layout Shift**: < 0.1
- **Time to Interactive**: < 3.5s

## 🎨 Guía de Estilos

### Colores

```css
:root {
    --primary-color: #007bff;
    --success-color: #28a745;
    --danger-color: #dc3545;
    --warning-color: #ffc107;
    --light-color: #f8f9fa;
    --dark-color: #343a40;
}
```

### Tipografía

- **Fuente principal**: System fonts stack
- **Tamaños**: Escala modular (1.125)
- **Pesos**: 400 (normal), 600 (semibold), 700 (bold)

## 📝 Notas de Desarrollo

- **Accesibilidad**: Cumple estándares WCAG 2.1 AA
- **SEO**: HTML semántico y meta tags apropiados
- **Performance**: Optimizado para Core Web Vitals
- **Mantenibilidad**: Código modular y bien documentado

## 🔄 Actualizaciones Futuras

### Mejoras Planificadas

- **PWA**: Convertir en Progressive Web App
- **Offline support**: Funcionalidad sin conexión
- **Drag & Drop**: Reordenar tareas
- **Filtros avanzados**: Por estado, fecha, etc.

## 👨‍💻 Autor

Desarrollado como parte de una prueba técnica fullstack, implementando las mejores prácticas de frontend moderno y experiencia de usuario.

---

**¡El frontend está listo para usar!** 🎉