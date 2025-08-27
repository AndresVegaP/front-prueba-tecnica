/**
 * Módulo de interfaz de usuario
 * Maneja la manipulación del DOM y la interacción con el usuario
 */

class UIService {
    constructor() {
        this.elements = this.initializeElements();
        this.currentFilter = UI_CONFIG.FILTERS.ALL;
        this.isLoading = false;
    }

    /**
     * Inicializa las referencias a elementos del DOM
     * @returns {Object} Objeto con referencias a elementos
     */
    initializeElements() {
        return {
            // Formulario de agregar tarea
            addTaskForm: document.getElementById('addTaskForm'),
            addTaskInput: document.getElementById('taskTitle'),
            addTaskButton: document.getElementById('addTaskBtn'),
            addTaskError: document.getElementById('addTaskError'),

            // Lista de tareas
            tasksList: document.getElementById('tasksList'),
            tasksLoading: document.getElementById('tasksLoading'),
            tasksEmpty: document.getElementById('tasksEmpty'),
            tasksError: document.getElementById('tasksError'),
            tasksErrorMessage: document.getElementById('tasksErrorMessage'),
            retryTasksButton: document.getElementById('retryTasks'),
            refreshTasksButton: document.getElementById('refreshTasks'),

            // Filtros
            filterButtons: document.querySelectorAll('.filters__button'),
            totalTasks: document.getElementById('totalTasks'),
            completedTasks: document.getElementById('completedTasks'),
            pendingTasks: document.getElementById('pendingTasks'),

            // Modal
            editModal: document.getElementById('editModal'),
            modalOverlay: document.getElementById('modalOverlay'),
            modalClose: document.getElementById('modalClose'),
            editTaskForm: document.getElementById('editTaskForm'),
            editTaskInput: document.getElementById('editTaskTitle'),
            editTaskError: document.getElementById('editTaskError'),
            cancelEditButton: document.getElementById('cancelEdit'),
            saveEditButton: document.getElementById('saveEdit'),

            // Toast container
            toastContainer: document.getElementById('toastContainer')
        };
    }

    /**
     * Muestra el estado de carga
     * @param {boolean} show - Si mostrar o ocultar el loading
     */
    showLoading(show = true) {
        this.isLoading = show;
        
        if (show) {
            this.elements.tasksLoading.style.display = 'flex';
            this.elements.tasksList.style.display = 'none';
            this.elements.tasksEmpty.style.display = 'none';
            this.elements.tasksError.style.display = 'none';
        } else {
            this.elements.tasksLoading.style.display = 'none';
        }
    }

    /**
     * Muestra un mensaje de error
     * @param {string} message - Mensaje de error
     * @param {boolean} showRetry - Si mostrar botón de reintentar
     */
    showError(message, showRetry = true) {
        this.elements.tasksErrorMessage.textContent = message;
        this.elements.tasksError.style.display = 'flex';
        this.elements.tasksList.style.display = 'none';
        this.elements.tasksEmpty.style.display = 'none';
        this.elements.tasksLoading.style.display = 'none';
        
        this.elements.retryTasksButton.style.display = showRetry ? 'block' : 'none';
    }

    /**
     * Muestra el estado vacío (sin tareas)
     */
    showEmpty() {
        this.elements.tasksEmpty.style.display = 'flex';
        this.elements.tasksList.style.display = 'none';
        this.elements.tasksError.style.display = 'none';
        this.elements.tasksLoading.style.display = 'none';
    }

    /**
     * Renderiza la lista de tareas
     * @param {Array} tasks - Lista de tareas
     */
    renderTasks(tasks) {
        if (!tasks || tasks.length === 0) {
            this.showEmpty();
            return;
        }

        // Filtrar tareas según el filtro actual
        const filteredTasks = this.filterTasks(tasks);

        if (filteredTasks.length === 0) {
            this.showEmpty();
            return;
        }

        // Limpiar lista actual
        this.elements.tasksList.innerHTML = '';

        // Renderizar cada tarea
        filteredTasks.forEach(task => {
            const taskElement = this.createTaskElement(task);
            this.elements.tasksList.appendChild(taskElement);
        });

        // Mostrar lista
        this.elements.tasksList.style.display = 'flex';
        this.elements.tasksEmpty.style.display = 'none';
        this.elements.tasksError.style.display = 'none';
        this.elements.tasksLoading.style.display = 'none';

        // Actualizar estadísticas
        this.updateStats(tasks);
    }

    /**
     * Filtra las tareas según el filtro actual
     * @param {Array} tasks - Lista de tareas
     * @returns {Array} Tareas filtradas
     */
    filterTasks(tasks) {
        switch (this.currentFilter) {
            case UI_CONFIG.FILTERS.PENDING:
                return tasks.filter(task => !task.completed);
            case UI_CONFIG.FILTERS.COMPLETED:
                return tasks.filter(task => task.completed);
            default:
                return tasks;
        }
    }

    /**
     * Crea un elemento DOM para una tarea
     * @param {Object} task - Datos de la tarea
     * @returns {HTMLElement} Elemento DOM de la tarea
     */
    createTaskElement(task) {
        const li = document.createElement('li');
        li.className = `task-item ${task.completed ? 'task-item--completed' : ''}`;
        li.setAttribute('data-task-id', task.id);
        li.setAttribute('role', 'listitem');

        const isCompleted = task.completed === 't' || task.completed === true;

        li.innerHTML = `
            <div class="task-item__checkbox ${isCompleted ? 'task-item__checkbox--checked' : ''}" 
                 data-task-id="${task.id}" 
                 role="button" 
                 tabindex="0"
                 aria-label="${isCompleted ? 'Marcar como pendiente' : 'Marcar como completada'}">
                ${isCompleted ? '✓' : ''}
            </div>
            
            <div class="task-item__content">
                <div class="task-item__title">${this.escapeHtml(task.title)}</div>
                <div class="task-item__meta">
                    <span class="task-item__date">
                        📅 ${this.formatDate(task.created_at)}
                    </span>
                    <span class="badge ${isCompleted ? 'badge--success' : 'badge--secondary'}">
                        ${isCompleted ? 'Completada' : 'Pendiente'}
                    </span>
                </div>
            </div>
            
            <div class="task-item__actions">
                <button class="task-item__action task-item__action--edit" 
                        data-task-id="${task.id}" 
                        title="Editar tarea"
                        aria-label="Editar tarea">
                    ✏️
                </button>
                <button class="task-item__action task-item__action--delete" 
                        data-task-id="${task.id}" 
                        title="Eliminar tarea"
                        aria-label="Eliminar tarea">
                    🗑️
                </button>
            </div>
        `;

        return li;
    }

    /**
     * Actualiza las estadísticas de tareas
     * @param {Array} tasks - Lista de tareas
     */
    updateStats(tasks) {
        const total = tasks.length;
        const completed = tasks.filter(task => task.completed === 't' || task.completed === true).length;
        const pending = total - completed;

        this.elements.totalTasks.innerHTML = `<strong>${total}</strong> tareas totales`;
        this.elements.completedTasks.innerHTML = `<strong>${completed}</strong> completadas`;
        this.elements.pendingTasks.innerHTML = `<strong>${pending}</strong> pendientes`;
    }

    /**
     * Actualiza el filtro activo
     * @param {string} filter - Nuevo filtro
     */
    updateFilter(filter) {
        this.currentFilter = filter;

        // Actualizar botones de filtro
        this.elements.filterButtons.forEach(button => {
            button.classList.remove(CSS_CLASSES.FILTER_ACTIVE);
            if (button.dataset.filter === filter) {
                button.classList.add(CSS_CLASSES.FILTER_ACTIVE);
            }
        });

        // Guardar filtro en localStorage
        localStorage.setItem(STORAGE_KEYS.CURRENT_FILTER, filter);
    }

    /**
     * Muestra el modal de edición
     * @param {Object} task - Datos de la tarea a editar
     */
    showEditModal(task) {
        this.elements.editTaskInput.value = task.title;
        this.elements.editTaskInput.setAttribute('data-task-id', task.id);
        this.elements.editTaskError.textContent = '';
        
        this.elements.editModal.classList.add(CSS_CLASSES.MODAL_ACTIVE);
        this.elements.editModal.setAttribute('aria-hidden', 'false');
        
        // Enfocar el input
        setTimeout(() => {
            this.elements.editTaskInput.focus();
        }, 100);

        // Disparar evento personalizado
        this.dispatchCustomEvent(CUSTOM_EVENTS.MODAL_OPENED, { task });
    }

    /**
     * Oculta el modal de edición
     */
    hideEditModal() {
        this.elements.editModal.classList.remove(CSS_CLASSES.MODAL_ACTIVE);
        this.elements.editModal.setAttribute('aria-hidden', 'true');
        this.elements.editTaskInput.value = '';
        this.elements.editTaskInput.removeAttribute('data-task-id');
        this.elements.editTaskError.textContent = '';

        // Disparar evento personalizado
        this.dispatchCustomEvent(CUSTOM_EVENTS.MODAL_CLOSED);
    }

    /**
     * Muestra un mensaje de error en el formulario
     * @param {string} message - Mensaje de error
     * @param {string} type - Tipo de formulario ('add' o 'edit')
     */
    showFormError(message, type = 'add') {
        const errorElement = type === 'add' ? this.elements.addTaskError : this.elements.editTaskError;
        errorElement.textContent = message;
        errorElement.style.display = 'block';
    }

    /**
     * Oculta el mensaje de error del formulario
     * @param {string} type - Tipo de formulario ('add' o 'edit')
     */
    hideFormError(type = 'add') {
        const errorElement = type === 'add' ? this.elements.addTaskError : this.elements.editTaskError;
        errorElement.textContent = '';
        errorElement.style.display = 'none';
    }

    /**
     * Actualiza el estado de un botón
     * @param {HTMLElement} button - Botón a actualizar
     * @param {boolean} loading - Si está en estado de carga
     * @param {string} text - Texto del botón
     */
    updateButtonState(button, loading, text) {
        if (loading) {
            button.disabled = true;
            button.classList.add(CSS_CLASSES.LOADING);
            button.innerHTML = `<span class="spinner spinner--sm"></span> ${text}`;
        } else {
            button.disabled = false;
            button.classList.remove(CSS_CLASSES.LOADING);
            button.innerHTML = text;
        }
    }

    /**
     * Formatea una fecha para mostrar
     * @param {string} dateString - Fecha en formato ISO
     * @returns {string} Fecha formateada
     */
    formatDate(dateString) {
        const date = new Date(dateString);
        const now = new Date();
        const diffTime = Math.abs(now - date);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays === 1) {
            return 'Hoy';
        } else if (diffDays === 2) {
            return 'Ayer';
        } else if (diffDays <= 7) {
            return `Hace ${diffDays - 1} días`;
        } else {
            return date.toLocaleDateString('es-ES', {
                year: 'numeric',
                month: 'short',
                day: 'numeric'
            });
        }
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
     * Dispara un evento personalizado
     * @param {string} eventName - Nombre del evento
     * @param {Object} detail - Datos del evento
     */
    dispatchCustomEvent(eventName, detail = {}) {
        const event = new CustomEvent(eventName, { detail });
        document.dispatchEvent(event);
    }

    /**
     * Carga el filtro guardado en localStorage
     */
    loadSavedFilter() {
        const savedFilter = localStorage.getItem(STORAGE_KEYS.CURRENT_FILTER);
        if (savedFilter && Object.values(UI_CONFIG.FILTERS).includes(savedFilter)) {
            this.updateFilter(savedFilter);
        }
    }

    /**
     * Inicializa la interfaz de usuario
     */
    initialize() {
        this.loadSavedFilter();
        this.showLoading(false);
        this.hideFormError('add');
        this.hideFormError('edit');
    }
}

// Crear instancia global del servicio de UI
const uiService = new UIService();

// Exportar para uso en otros módulos
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { UIService, uiService };
} else {
    window.uiService = uiService;
}
