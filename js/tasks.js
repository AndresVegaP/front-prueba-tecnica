/**
 * Módulo de gestión de tareas
 * Maneja la lógica de negocio y la interacción con la API
 */

class TasksService {
    constructor() {
        this.tasks = [];
        this.currentTaskId = null;
        this.isLoading = false;
    }

    /**
     * Carga todas las tareas desde la API
     * @returns {Promise<void>}
     */
    async loadTasks() {
        try {
            this.isLoading = true;
            uiService.showLoading(true);

            const tasks = await apiService.getTasks();
            this.tasks = tasks;

            uiService.renderTasks(this.tasks);
            uiService.dispatchCustomEvent(CUSTOM_EVENTS.TASKS_LOADED, { tasks });

        } catch (error) {
            console.error('Error al cargar tareas:', error);
            uiService.showError(error.message);
        } finally {
            this.isLoading = false;
            uiService.showLoading(false);
        }
    }

    /**
     * Crea una nueva tarea
     * @param {string} title - Título de la tarea
     * @returns {Promise<void>}
     */
    async createTask(title) {
        try {
            // Validar título
            this.validateTitle(title);

            // Mostrar estado de carga en el botón
            uiService.updateButtonState(uiService.elements.addTaskButton, true, MESSAGES.STATUS.SAVING);

            const taskData = {
                title: title.trim(),
                completed: false
            };

            const newTask = await apiService.createTask(taskData);
            
            // Agregar la nueva tarea al inicio de la lista
            this.tasks.unshift(newTask);
            
            // Re-renderizar la lista
            uiService.renderTasks(this.tasks);
            
            // Limpiar formulario
            uiService.elements.addTaskInput.value = '';
            uiService.hideFormError('add');
            
            // Mostrar notificación de éxito
            toastService.show(MESSAGES.SUCCESS.TASK_CREATED, 'success');
            
            // Disparar evento personalizado
            uiService.dispatchCustomEvent(CUSTOM_EVENTS.TASK_CREATED, { task: newTask });

        } catch (error) {
            console.error('Error al crear tarea:', error);
            uiService.showFormError(error.message, 'add');
            toastService.show(error.message, 'error');
        } finally {
            uiService.updateButtonState(uiService.elements.addTaskButton, false, 'Agregar');
        }
    }

    /**
     * Actualiza una tarea existente
     * @param {number} taskId - ID de la tarea
     * @param {Object} updateData - Datos a actualizar
     * @returns {Promise<void>}
     */
    async updateTask(taskId, updateData) {
        try {
            const updatedTask = await apiService.updateTask(taskId, updateData);
            
            // Actualizar la tarea en la lista local
            const taskIndex = this.tasks.findIndex(task => task.id == taskId);
            if (taskIndex !== -1) {
                this.tasks[taskIndex] = updatedTask;
            }
            
            // Re-renderizar la lista
            uiService.renderTasks(this.tasks);
            
            // Mostrar notificación de éxito
            toastService.show(MESSAGES.SUCCESS.TASK_UPDATED, 'success');
            
            // Disparar evento personalizado
            uiService.dispatchCustomEvent(CUSTOM_EVENTS.TASK_UPDATED, { task: updatedTask });

        } catch (error) {
            console.error('Error al actualizar tarea:', error);
            toastService.show(error.message, 'error');
            throw error;
        }
    }

    /**
     * Elimina una tarea
     * @param {number} taskId - ID de la tarea
     * @returns {Promise<void>}
     */
    async deleteTask(taskId) {
        try {
            // Confirmar eliminación
            if (!confirm('¿Estás seguro de que quieres eliminar esta tarea?')) {
                return;
            }

            await apiService.deleteTask(taskId);
            
            // Remover la tarea de la lista local
            this.tasks = this.tasks.filter(task => task.id != taskId);
            
            // Re-renderizar la lista
            uiService.renderTasks(this.tasks);
            
            // Mostrar notificación de éxito
            toastService.show(MESSAGES.SUCCESS.TASK_DELETED, 'success');
            
            // Disparar evento personalizado
            uiService.dispatchCustomEvent(CUSTOM_EVENTS.TASK_DELETED, { taskId });

        } catch (error) {
            console.error('Error al eliminar tarea:', error);
            toastService.show(error.message, 'error');
        }
    }

    /**
     * Alterna el estado completado de una tarea
     * @param {number} taskId - ID de la tarea
     * @returns {Promise<void>}
     */
    async toggleTaskCompletion(taskId) {
        try {
            const task = this.tasks.find(t => t.id == taskId);
            if (!task) {
                throw new Error('Tarea no encontrada');
            }

            const currentCompleted = task.completed === 't' || task.completed === true;
            const newCompleted = !currentCompleted;

            await this.updateTask(taskId, { completed: newCompleted });

        } catch (error) {
            console.error('Error al alternar estado de tarea:', error);
            toastService.show(error.message, 'error');
        }
    }

    /**
     * Edita el título de una tarea
     * @param {number} taskId - ID de la tarea
     * @param {string} newTitle - Nuevo título
     * @returns {Promise<void>}
     */
    async editTaskTitle(taskId, newTitle) {
        try {
            // Validar título
            this.validateTitle(newTitle);

            await this.updateTask(taskId, { title: newTitle.trim() });
            
            // Cerrar modal
            uiService.hideEditModal();

        } catch (error) {
            console.error('Error al editar tarea:', error);
            uiService.showFormError(error.message, 'edit');
            throw error;
        }
    }

    /**
     * Valida el título de una tarea
     * @param {string} title - Título a validar
     * @throws {Error} Si el título no es válido
     */
    validateTitle(title) {
        if (!title || typeof title !== 'string') {
            throw new Error(MESSAGES.VALIDATION.TITLE_REQUIRED);
        }

        const trimmedTitle = title.trim();
        if (trimmedTitle.length < UI_CONFIG.VALIDATION.TITLE_MIN_LENGTH) {
            throw new Error(MESSAGES.VALIDATION.TITLE_TOO_SHORT);
        }

        if (trimmedTitle.length > UI_CONFIG.VALIDATION.TITLE_MAX_LENGTH) {
            throw new Error(MESSAGES.VALIDATION.TITLE_TOO_LONG);
        }
    }

    /**
     * Obtiene una tarea por ID
     * @param {number} taskId - ID de la tarea
     * @returns {Object|null} Tarea encontrada o null
     */
    getTaskById(taskId) {
        return this.tasks.find(task => task.id == taskId) || null;
    }

    /**
     * Obtiene las estadísticas de las tareas
     * @returns {Object} Estadísticas
     */
    getStats() {
        const total = this.tasks.length;
        const completed = this.tasks.filter(task => task.completed === 't' || task.completed === true).length;
        const pending = total - completed;

        return {
            total,
            completed,
            pending,
            completionRate: total > 0 ? Math.round((completed / total) * 100) : 0
        };
    }

    /**
     * Filtra las tareas según el criterio especificado
     * @param {string} filter - Tipo de filtro
     * @returns {Array} Tareas filtradas
     */
    filterTasks(filter) {
        switch (filter) {
            case UI_CONFIG.FILTERS.PENDING:
                return this.tasks.filter(task => !(task.completed === 't' || task.completed === true));
            case UI_CONFIG.FILTERS.COMPLETED:
                return this.tasks.filter(task => task.completed === 't' || task.completed === true);
            default:
                return this.tasks;
        }
    }

    /**
     * Busca tareas por título
     * @param {string} query - Consulta de búsqueda
     * @returns {Array} Tareas que coinciden
     */
    searchTasks(query) {
        if (!query || query.trim().length === 0) {
            return this.tasks;
        }

        const searchTerm = query.toLowerCase().trim();
        return this.tasks.filter(task => 
            task.title.toLowerCase().includes(searchTerm)
        );
    }

    /**
     * Ordena las tareas según el criterio especificado
     * @param {string} sortBy - Campo por el cual ordenar
     * @param {string} order - Orden (asc o desc)
     * @returns {Array} Tareas ordenadas
     */
    sortTasks(sortBy = 'created_at', order = 'desc') {
        const sortedTasks = [...this.tasks];

        sortedTasks.sort((a, b) => {
            let aValue = a[sortBy];
            let bValue = b[sortBy];

            // Manejar fechas
            if (sortBy === 'created_at') {
                aValue = new Date(aValue);
                bValue = new Date(bValue);
            }

            // Manejar strings
            if (typeof aValue === 'string') {
                aValue = aValue.toLowerCase();
                bValue = bValue.toLowerCase();
            }

            if (order === 'asc') {
                return aValue > bValue ? 1 : -1;
            } else {
                return aValue < bValue ? 1 : -1;
            }
        });

        return sortedTasks;
    }

    /**
     * Inicializa el servicio de tareas
     * @returns {Promise<void>}
     */
    async initialize() {
        try {
            // Verificar conectividad
            const isConnected = await apiService.checkConnection();
            if (!isConnected) {
                uiService.showError(MESSAGES.ERROR.NETWORK_ERROR);
                return;
            }

            // Cargar tareas iniciales
            await this.loadTasks();

        } catch (error) {
            console.error('Error al inicializar servicio de tareas:', error);
            uiService.showError(MESSAGES.ERROR.LOAD_TASKS_ERROR);
        }
    }
}

// Crear instancia global del servicio de tareas
const tasksService = new TasksService();

// Exportar para uso en otros módulos
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { TasksService, tasksService };
} else {
    window.tasksService = tasksService;
}
