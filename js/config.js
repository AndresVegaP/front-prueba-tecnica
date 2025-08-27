/**
 * Configuración global de la aplicación
 * Define constantes y configuraciones compartidas
 */

// Configuración de la API
const API_CONFIG = {
    // URL base del backend (CodeIgniter)
    // En Docker: usar el nombre del servicio, en desarrollo local: localhost
    BASE_URL: window.location.hostname === 'localhost' ? 'http://localhost:8080' : 'http://backend:80',
    
    // Endpoints de la API
    ENDPOINTS: {
        TASKS: '/tasks',
        TASK_BY_ID: (id) => `/tasks/${id}`
    },
    
    // Configuración de peticiones HTTP
    DEFAULT_HEADERS: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
    },
    
    // Timeout para peticiones (en milisegundos)
    TIMEOUT: 10000,
    
    // Configuración de reintentos
    MAX_RETRIES: 3,
    RETRY_DELAY: 1000
};

// Configuración de la interfaz de usuario
const UI_CONFIG = {
    // Tiempos de animación (en milisegundos)
    ANIMATION_DURATION: 300,
    TOAST_DURATION: 5000,
    DEBOUNCE_DELAY: 500,
    
    // Configuración de paginación
    ITEMS_PER_PAGE: 10,
    
    // Configuración de validación
    VALIDATION: {
        TITLE_MIN_LENGTH: 1,
        TITLE_MAX_LENGTH: 255
    },
    
    // Configuración de filtros
    FILTERS: {
        ALL: 'all',
        PENDING: 'pending',
        COMPLETED: 'completed'
    }
};

// Configuración de mensajes
const MESSAGES = {
    // Mensajes de éxito
    SUCCESS: {
        TASK_CREATED: 'Tarea creada exitosamente',
        TASK_UPDATED: 'Tarea actualizada exitosamente',
        TASK_DELETED: 'Tarea eliminada exitosamente',
        TASKS_LOADED: 'Tareas cargadas exitosamente'
    },
    
    // Mensajes de error
    ERROR: {
        NETWORK_ERROR: 'Error de conexión. Verifica tu conexión a internet.',
        SERVER_ERROR: 'Error del servidor. Intenta nuevamente más tarde.',
        VALIDATION_ERROR: 'Por favor, corrige los errores en el formulario.',
        TASK_NOT_FOUND: 'Tarea no encontrada',
        UNKNOWN_ERROR: 'Ha ocurrido un error inesperado',
        LOAD_TASKS_ERROR: 'No se pudieron cargar las tareas',
        CREATE_TASK_ERROR: 'No se pudo crear la tarea',
        UPDATE_TASK_ERROR: 'No se pudo actualizar la tarea',
        DELETE_TASK_ERROR: 'No se pudo eliminar la tarea'
    },
    
    // Mensajes de validación
    VALIDATION: {
        TITLE_REQUIRED: 'El título de la tarea es obligatorio',
        TITLE_TOO_SHORT: 'El título debe tener al menos 1 carácter',
        TITLE_TOO_LONG: 'El título no puede exceder 255 caracteres',
        TITLE_INVALID: 'El título contiene caracteres no válidos'
    },
    
    // Mensajes de estado
    STATUS: {
        LOADING: 'Cargando...',
        SAVING: 'Guardando...',
        DELETING: 'Eliminando...',
        NO_TASKS: 'No hay tareas',
        NO_TASKS_DESCRIPTION: '¡Agrega tu primera tarea para comenzar!'
    }
};

// Configuración de clases CSS
const CSS_CLASSES = {
    // Estados de carga
    LOADING: 'loading',
    DISABLED: 'disabled',
    HIDDEN: 'hidden',
    
    // Estados de tareas
    COMPLETED: 'completed',
    PENDING: 'pending',
    
    // Estados de UI
    ACTIVE: 'active',
    ERROR: 'error',
    SUCCESS: 'success',
    WARNING: 'warning',
    
    // Componentes
    TASK_ITEM: 'task-item',
    TASK_CHECKBOX: 'task-item__checkbox',
    TASK_TITLE: 'task-item__title',
    TASK_ACTIONS: 'task-item__actions',
    
    // Modal
    MODAL_ACTIVE: 'modal--active',
    
    // Toast
    TOAST_SHOW: 'toast--show',
    
    // Filtros
    FILTER_ACTIVE: 'filters__button--active'
};

// Configuración de eventos personalizados
const CUSTOM_EVENTS = {
    TASK_CREATED: 'task:created',
    TASK_UPDATED: 'task:updated',
    TASK_DELETED: 'task:deleted',
    TASKS_LOADED: 'tasks:loaded',
    FILTER_CHANGED: 'filter:changed',
    MODAL_OPENED: 'modal:opened',
    MODAL_CLOSED: 'modal:closed'
};

// Configuración de almacenamiento local
const STORAGE_KEYS = {
    CURRENT_FILTER: 'todoApp_currentFilter',
    USER_PREFERENCES: 'todoApp_userPreferences'
};

// Configuración de accesibilidad
const A11Y_CONFIG = {
    // Roles ARIA
    ROLES: {
        ALERT: 'alert',
        DIALOG: 'dialog',
        LIST: 'list',
        LISTITEM: 'listitem',
        BUTTON: 'button'
    },
    
    // Atributos ARIA
    ATTRIBUTES: {
        LABELLEDBY: 'aria-labelledby',
        DESCRIBEDBY: 'aria-describedby',
        HIDDEN: 'aria-hidden',
        LIVE: 'aria-live',
        ATOMIC: 'aria-atomic',
        EXPANDED: 'aria-expanded',
        SELECTED: 'aria-selected'
    },
    
    // Configuración de navegación por teclado
    KEYBOARD: {
        ENTER: 'Enter',
        ESCAPE: 'Escape',
        SPACE: ' ',
        TAB: 'Tab',
        ARROW_UP: 'ArrowUp',
        ARROW_DOWN: 'ArrowDown',
        ARROW_LEFT: 'ArrowLeft',
        ARROW_RIGHT: 'ArrowRight'
    }
};

// Exportar configuración para uso en otros módulos
if (typeof module !== 'undefined' && module.exports) {
    // Node.js environment
    module.exports = {
        API_CONFIG,
        UI_CONFIG,
        MESSAGES,
        CSS_CLASSES,
        CUSTOM_EVENTS,
        STORAGE_KEYS,
        A11Y_CONFIG
    };
} else {
    // Browser environment - hacer disponible globalmente
    window.APP_CONFIG = {
        API_CONFIG,
        UI_CONFIG,
        MESSAGES,
        CSS_CLASSES,
        CUSTOM_EVENTS,
        STORAGE_KEYS,
        A11Y_CONFIG
    };
}
