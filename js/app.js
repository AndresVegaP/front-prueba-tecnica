/**
 * Aplicación principal - Gestión de Tareas
 * Inicializa todos los servicios y maneja los event listeners globales
 */

class TodoApp {
    constructor() {
        this.isInitialized = false;
        this.services = {
            ui: uiService,
            api: apiService,
            tasks: tasksService,
            modal: modalService,
            toast: toastService
        };
    }

    /**
     * Inicializa la aplicación
     */
    async initialize() {
        try {
            console.log('🚀 Inicializando aplicación de gestión de tareas...');

            // Inicializar servicios
            await this.initializeServices();

            // Configurar event listeners
            this.setupEventListeners();

            // Cargar datos iniciales
            await this.loadInitialData();

            // Marcar como inicializada
            this.isInitialized = true;

            console.log('✅ Aplicación inicializada correctamente');

        } catch (error) {
            console.error('❌ Error al inicializar la aplicación:', error);
            this.handleInitializationError(error);
        }
    }

    /**
     * Inicializa todos los servicios
     */
    async initializeServices() {
        // Inicializar UI
        this.services.ui.initialize();

        // Inicializar modal
        this.services.modal.initialize();

        // Inicializar toast
        this.services.toast.initialize();

        // Inicializar tareas (esto carga los datos)
        await this.services.tasks.initialize();
    }

    /**
     * Configura todos los event listeners
     */
    setupEventListeners() {
        this.setupFormListeners();
        this.setupTaskListeners();
        this.setupFilterListeners();
        this.setupKeyboardListeners();
        this.setupCustomEventListeners();
    }

    /**
     * Configura los event listeners de formularios
     */
    setupFormListeners() {
        // Formulario de agregar tarea
        this.services.ui.elements.addTaskForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            await this.handleAddTask();
        });

        // Input de agregar tarea - limpiar errores al escribir
        this.services.ui.elements.addTaskInput.addEventListener('input', () => {
            this.services.ui.hideFormError('add');
        });

        // Input de editar tarea - limpiar errores al escribir
        this.services.ui.elements.editTaskInput.addEventListener('input', () => {
            this.services.ui.hideFormError('edit');
        });
    }

    /**
     * Configura los event listeners de tareas
     */
    setupTaskListeners() {
        // Delegación de eventos para la lista de tareas
        this.services.ui.elements.tasksList.addEventListener('click', (e) => {
            this.handleTaskListClick(e);
        });

        // Delegación de eventos para checkboxes
        this.services.ui.elements.tasksList.addEventListener('keydown', (e) => {
            this.handleTaskListKeydown(e);
        });

        // Botón de actualizar
        this.services.ui.elements.refreshTasksButton.addEventListener('click', async () => {
            await this.handleRefreshTasks();
        });

        // Botón de reintentar
        this.services.ui.elements.retryTasksButton.addEventListener('click', async () => {
            await this.handleRetryTasks();
        });
    }

    /**
     * Configura los event listeners de filtros
     */
    setupFilterListeners() {
        this.services.ui.elements.filterButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                const filter = e.target.dataset.filter;
                this.handleFilterChange(filter);
            });
        });
    }

    /**
     * Configura los event listeners de teclado
     */
    setupKeyboardListeners() {
        // Atajos de teclado globales
        document.addEventListener('keydown', (e) => {
            this.handleGlobalKeyboard(e);
        });
    }

    /**
     * Configura los event listeners de eventos personalizados
     */
    setupCustomEventListeners() {
        // Eventos de tareas
        document.addEventListener(CUSTOM_EVENTS.TASK_CREATED, (e) => {
            console.log('Tarea creada:', e.detail.task);
        });

        document.addEventListener(CUSTOM_EVENTS.TASK_UPDATED, (e) => {
            console.log('Tarea actualizada:', e.detail.task);
        });

        document.addEventListener(CUSTOM_EVENTS.TASK_DELETED, (e) => {
            console.log('Tarea eliminada:', e.detail.taskId);
        });

        // Eventos de filtros
        document.addEventListener(CUSTOM_EVENTS.FILTER_CHANGED, (e) => {
            console.log('Filtro cambiado:', e.detail.filter);
        });
    }

    /**
     * Maneja el envío del formulario de agregar tarea
     */
    async handleAddTask() {
        const title = this.services.ui.elements.addTaskInput.value.trim();
        
        if (!title) {
            this.services.ui.showFormError(MESSAGES.VALIDATION.TITLE_REQUIRED, 'add');
            return;
        }

        await this.services.tasks.createTask(title);
    }

    /**
     * Maneja los clics en la lista de tareas
     * @param {Event} e - Evento de clic
     */
    async handleTaskListClick(e) {
        const taskId = e.target.dataset.taskId;
        if (!taskId) return;

        const task = this.services.tasks.getTaskById(taskId);
        if (!task) return;

        // Checkbox - alternar estado completado
        if (e.target.classList.contains('task-item__checkbox')) {
            await this.services.tasks.toggleTaskCompletion(taskId);
        }
        // Botón editar
        else if (e.target.classList.contains('task-item__action--edit')) {
            this.services.modal.openModal(task);
        }
        // Botón eliminar
        else if (e.target.classList.contains('task-item__action--delete')) {
            await this.services.tasks.deleteTask(taskId);
        }
    }

    /**
     * Maneja la navegación por teclado en la lista de tareas
     * @param {KeyboardEvent} e - Evento de teclado
     */
    async handleTaskListKeydown(e) {
        const taskId = e.target.dataset.taskId;
        if (!taskId) return;

        // Enter o Space en checkbox
        if ((e.key === A11Y_CONFIG.KEYBOARD.ENTER || e.key === A11Y_CONFIG.KEYBOARD.SPACE) &&
            e.target.classList.contains('task-item__checkbox')) {
            e.preventDefault();
            await this.services.tasks.toggleTaskCompletion(taskId);
        }
    }

    /**
     * Maneja el cambio de filtro
     * @param {string} filter - Nuevo filtro
     */
    handleFilterChange(filter) {
        this.services.ui.updateFilter(filter);
        this.services.ui.renderTasks(this.services.tasks.tasks);
        
        // Disparar evento personalizado
        this.services.ui.dispatchCustomEvent(CUSTOM_EVENTS.FILTER_CHANGED, { filter });
    }

    /**
     * Maneja la actualización de tareas
     */
    async handleRefreshTasks() {
        await this.services.tasks.loadTasks();
    }

    /**
     * Maneja el reintento de carga de tareas
     */
    async handleRetryTasks() {
        await this.services.tasks.loadTasks();
    }

    /**
     * Maneja los atajos de teclado globales
     * @param {KeyboardEvent} e - Evento de teclado
     */
    handleGlobalKeyboard(e) {
        // Ctrl/Cmd + N: nueva tarea
        if ((e.ctrlKey || e.metaKey) && e.key === 'n') {
            e.preventDefault();
            this.services.ui.elements.addTaskInput.focus();
        }

        // Ctrl/Cmd + R: actualizar tareas
        if ((e.ctrlKey || e.metaKey) && e.key === 'r') {
            e.preventDefault();
            this.handleRefreshTasks();
        }

        // Escape: cerrar modal si está abierto
        if (e.key === A11Y_CONFIG.KEYBOARD.ESCAPE && this.services.modal.isModalOpen()) {
            this.services.modal.closeModal();
        }
    }

    /**
     * Carga los datos iniciales de la aplicación
     */
    async loadInitialData() {
        // Los datos se cargan automáticamente en tasksService.initialize()
        // Aquí podríamos cargar configuraciones adicionales si fuera necesario
    }

    /**
     * Maneja errores de inicialización
     * @param {Error} error - Error ocurrido
     */
    handleInitializationError(error) {
        this.services.ui.showError(error.message);
        this.services.toast.error('Error al inicializar la aplicación');
    }

    /**
     * Obtiene el estado de la aplicación
     * @returns {Object} Estado actual
     */
    getAppState() {
        return {
            isInitialized: this.isInitialized,
            tasksCount: this.services.tasks.tasks.length,
            currentFilter: this.services.ui.currentFilter,
            isModalOpen: this.services.modal.isModalOpen(),
            activeToasts: this.services.toast.getActiveCount()
        };
    }

    /**
     * Reinicia la aplicación
     */
    async restart() {
        console.log('🔄 Reiniciando aplicación...');
        
        this.isInitialized = false;
        this.services.toast.hideAll();
        this.services.modal.closeModal();
        
        await this.initialize();
    }
}

// Inicializar la aplicación cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', async () => {
    const app = new TodoApp();
    await app.initialize();
    
    // Hacer la aplicación disponible globalmente para debugging
    window.todoApp = app;
    
    console.log('🎉 Aplicación de gestión de tareas lista para usar');
});

// Manejar errores no capturados
window.addEventListener('error', (e) => {
    console.error('Error no capturado:', e.error);
    if (window.toastService) {
        window.toastService.error('Ha ocurrido un error inesperado');
    }
});

// Manejar promesas rechazadas no capturadas
window.addEventListener('unhandledrejection', (e) => {
    console.error('Promesa rechazada no capturada:', e.reason);
    if (window.toastService) {
        window.toastService.error('Error de conexión con el servidor');
    }
});

// Exportar para uso en otros módulos
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { TodoApp };
}
