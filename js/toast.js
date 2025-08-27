/**
 * Módulo de notificaciones toast
 * Maneja la visualización de mensajes de éxito, error y advertencia
 */

class ToastService {
    constructor() {
        this.toasts = [];
        this.maxToasts = 5;
        this.defaultDuration = UI_CONFIG.TOAST_DURATION;
    }

    /**
     * Muestra una notificación toast
     * @param {string} message - Mensaje a mostrar
     * @param {string} type - Tipo de toast ('success', 'error', 'warning', 'info')
     * @param {number} duration - Duración en milisegundos (opcional)
     * @param {Object} options - Opciones adicionales
     */
    show(message, type = 'info', duration = null, options = {}) {
        const toastId = this.generateToastId();
        const toastDuration = duration || this.defaultDuration;

        // Crear elemento toast
        const toastElement = this.createToastElement(toastId, message, type, options);

        // Agregar al contenedor
        uiService.elements.toastContainer.appendChild(toastElement);

        // Agregar a la lista de toasts activos
        this.toasts.push({
            id: toastId,
            element: toastElement,
            type: type,
            message: message
        });

        // Limitar número de toasts
        this.limitToasts();

        // Animar entrada
        requestAnimationFrame(() => {
            toastElement.classList.add(CSS_CLASSES.TOAST_SHOW);
        });

        // Auto-remover después de la duración especificada
        if (toastDuration > 0) {
            setTimeout(() => {
                this.hide(toastId);
            }, toastDuration);
        }

        return toastId;
    }

    /**
     * Crea un elemento DOM para el toast
     * @param {string} id - ID único del toast
     * @param {string} message - Mensaje del toast
     * @param {string} type - Tipo de toast
     * @param {Object} options - Opciones adicionales
     * @returns {HTMLElement} Elemento DOM del toast
     */
    createToastElement(id, message, type, options = {}) {
        const toast = document.createElement('div');
        toast.className = `toast toast--${type}`;
        toast.setAttribute('data-toast-id', id);
        toast.setAttribute('role', 'alert');
        toast.setAttribute('aria-live', 'polite');

        const icon = this.getToastIcon(type);
        const title = options.title || this.getToastTitle(type);

        toast.innerHTML = `
            <div class="toast__icon">${icon}</div>
            <div class="toast__content">
                <div class="toast__title">${title}</div>
                <div class="toast__message">${this.escapeHtml(message)}</div>
            </div>
            <button class="toast__close" aria-label="Cerrar notificación">
                ✕
            </button>
        `;

        // Agregar event listener para cerrar
        const closeButton = toast.querySelector('.toast__close');
        closeButton.addEventListener('click', () => {
            this.hide(id);
        });

        return toast;
    }

    /**
     * Obtiene el icono apropiado para el tipo de toast
     * @param {string} type - Tipo de toast
     * @returns {string} Icono
     */
    getToastIcon(type) {
        const icons = {
            success: '✅',
            error: '❌',
            warning: '⚠️',
            info: 'ℹ️'
        };
        return icons[type] || icons.info;
    }

    /**
     * Obtiene el título apropiado para el tipo de toast
     * @param {string} type - Tipo de toast
     * @returns {string} Título
     */
    getToastTitle(type) {
        const titles = {
            success: 'Éxito',
            error: 'Error',
            warning: 'Advertencia',
            info: 'Información'
        };
        return titles[type] || titles.info;
    }

    /**
     * Oculta un toast específico
     * @param {string} toastId - ID del toast a ocultar
     */
    hide(toastId) {
        const toastIndex = this.toasts.findIndex(toast => toast.id === toastId);
        if (toastIndex === -1) {
            return;
        }

        const toast = this.toasts[toastIndex];
        
        // Animar salida
        toast.element.classList.remove(CSS_CLASSES.TOAST_SHOW);
        
        // Remover del DOM después de la animación
        setTimeout(() => {
            if (toast.element.parentNode) {
                toast.element.parentNode.removeChild(toast.element);
            }
        }, UI_CONFIG.ANIMATION_DURATION);

        // Remover de la lista
        this.toasts.splice(toastIndex, 1);
    }

    /**
     * Oculta todos los toasts
     */
    hideAll() {
        const toastIds = this.toasts.map(toast => toast.id);
        toastIds.forEach(id => this.hide(id));
    }

    /**
     * Limita el número de toasts visibles
     */
    limitToasts() {
        while (this.toasts.length > this.maxToasts) {
            const oldestToast = this.toasts[0];
            this.hide(oldestToast.id);
        }
    }

    /**
     * Genera un ID único para el toast
     * @returns {string} ID único
     */
    generateToastId() {
        return `toast-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    }

    /**
     * Escapa HTML para prevenir XSS
     * @param {string} text - Texto a escapar
     * @returns {string} Texto escapado
     */
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    /**
     * Muestra un toast de éxito
     * @param {string} message - Mensaje de éxito
     * @param {Object} options - Opciones adicionales
     * @returns {string} ID del toast
     */
    success(message, options = {}) {
        return this.show(message, 'success', null, options);
    }

    /**
     * Muestra un toast de error
     * @param {string} message - Mensaje de error
     * @param {Object} options - Opciones adicionales
     * @returns {string} ID del toast
     */
    error(message, options = {}) {
        return this.show(message, 'error', null, options);
    }

    /**
     * Muestra un toast de advertencia
     * @param {string} message - Mensaje de advertencia
     * @param {Object} options - Opciones adicionales
     * @returns {string} ID del toast
     */
    warning(message, options = {}) {
        return this.show(message, 'warning', null, options);
    }

    /**
     * Muestra un toast de información
     * @param {string} message - Mensaje de información
     * @param {Object} options - Opciones adicionales
     * @returns {string} ID del toast
     */
    info(message, options = {}) {
        return this.show(message, 'info', null, options);
    }

    /**
     * Muestra un toast persistente (sin auto-remover)
     * @param {string} message - Mensaje
     * @param {string} type - Tipo de toast
     * @param {Object} options - Opciones adicionales
     * @returns {string} ID del toast
     */
    persistent(message, type = 'info', options = {}) {
        return this.show(message, type, 0, options);
    }

    /**
     * Obtiene el número de toasts activos
     * @returns {number} Número de toasts
     */
    getActiveCount() {
        return this.toasts.length;
    }

    /**
     * Verifica si hay toasts activos
     * @returns {boolean} True si hay toasts activos
     */
    hasActiveToasts() {
        return this.toasts.length > 0;
    }

    /**
     * Inicializa el servicio de toast
     */
    initialize() {
        // Limpiar toasts existentes
        this.hideAll();
        
        // Asegurar que el contenedor esté vacío
        uiService.elements.toastContainer.innerHTML = '';
    }
}

// Crear instancia global del servicio de toast
const toastService = new ToastService();

// Exportar para uso en otros módulos
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { ToastService, toastService };
} else {
    window.toastService = toastService;
}
