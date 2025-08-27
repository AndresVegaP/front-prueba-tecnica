/**
 * Módulo de API para comunicación con el backend
 * Maneja todas las peticiones HTTP y el manejo de errores
 */

class ApiService {
    constructor() {
        this.baseURL = API_CONFIG.BASE_URL;
        this.defaultHeaders = API_CONFIG.DEFAULT_HEADERS;
        this.timeout = API_CONFIG.TIMEOUT;
        this.maxRetries = API_CONFIG.MAX_RETRIES;
        this.retryDelay = API_CONFIG.RETRY_DELAY;
    }

    /**
     * Realiza una petición HTTP con reintentos automáticos
     * @param {string} url - URL de la petición
     * @param {Object} options - Opciones de la petición
     * @param {number} retryCount - Número de reintentos actual
     * @returns {Promise<Object>} Respuesta de la API
     */
    async makeRequest(url, options = {}, retryCount = 0) {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), this.timeout);

        try {
            const response = await fetch(url, {
                ...options,
                headers: {
                    ...this.defaultHeaders,
                    ...options.headers
                },
                signal: controller.signal
            });

            clearTimeout(timeoutId);

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }

            const data = await response.json();
            return data;

        } catch (error) {
            clearTimeout(timeoutId);

            // Reintentar si es un error de red y no hemos excedido el límite
            if (this.shouldRetry(error, retryCount)) {
                await this.delay(this.retryDelay * (retryCount + 1));
                return this.makeRequest(url, options, retryCount + 1);
            }

            throw this.handleError(error);
        }
    }

    /**
     * Determina si una petición debe reintentarse
     * @param {Error} error - Error ocurrido
     * @param {number} retryCount - Número de reintentos actual
     * @returns {boolean} True si debe reintentarse
     */
    shouldRetry(error, retryCount) {
        if (retryCount >= this.maxRetries) {
            return false;
        }

        // Reintentar en errores de red o timeout
        return error.name === 'AbortError' || 
               error.name === 'TypeError' || 
               error.message.includes('fetch');
    }

    /**
     * Maneja errores de la API y los convierte en errores más descriptivos
     * @param {Error} error - Error original
     * @returns {Error} Error procesado
     */
    handleError(error) {
        if (error.name === 'AbortError') {
            return new Error(MESSAGES.ERROR.NETWORK_ERROR);
        }

        if (error.message.includes('fetch')) {
            return new Error(MESSAGES.ERROR.NETWORK_ERROR);
        }

        if (error.message.includes('HTTP 500')) {
            return new Error(MESSAGES.ERROR.SERVER_ERROR);
        }

        if (error.message.includes('HTTP 404')) {
            return new Error(MESSAGES.ERROR.TASK_NOT_FOUND);
        }

        return new Error(error.message || MESSAGES.ERROR.UNKNOWN_ERROR);
    }

    /**
     * Crea un delay asíncrono
     * @param {number} ms - Milisegundos a esperar
     * @returns {Promise<void>}
     */
    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    /**
     * Obtiene todas las tareas
     * @returns {Promise<Array>} Lista de tareas
     */
    async getTasks() {
        try {
            const url = `${this.baseURL}${API_CONFIG.ENDPOINTS.TASKS}`;
            const response = await this.makeRequest(url, {
                method: 'GET'
            });

            if (response.success && Array.isArray(response.data)) {
                return response.data;
            }

            throw new Error('Formato de respuesta inválido');

        } catch (error) {
            console.error('Error al obtener tareas:', error);
            throw error;
        }
    }

    /**
     * Obtiene una tarea específica por ID
     * @param {number} id - ID de la tarea
     * @returns {Promise<Object>} Datos de la tarea
     */
    async getTask(id) {
        try {
            if (!id || isNaN(id)) {
                throw new Error('ID de tarea inválido');
            }

            const url = `${this.baseURL}${API_CONFIG.ENDPOINTS.TASK_BY_ID(id)}`;
            const response = await this.makeRequest(url, {
                method: 'GET'
            });

            if (response.success && response.data) {
                return response.data;
            }

            throw new Error('Tarea no encontrada');

        } catch (error) {
            console.error(`Error al obtener tarea ${id}:`, error);
            throw error;
        }
    }

    /**
     * Crea una nueva tarea
     * @param {Object} taskData - Datos de la tarea
     * @param {string} taskData.title - Título de la tarea
     * @param {boolean} [taskData.completed=false] - Estado de completado
     * @returns {Promise<Object>} Tarea creada
     */
    async createTask(taskData) {
        try {
            // Validar datos de entrada
            this.validateTaskData(taskData);

            const url = `${this.baseURL}${API_CONFIG.ENDPOINTS.TASKS}`;
            const response = await this.makeRequest(url, {
                method: 'POST',
                body: JSON.stringify({
                    title: taskData.title.trim(),
                    completed: taskData.completed || false
                })
            });

            if (response.success && response.data) {
                return response.data;
            }

            throw new Error('Error al crear la tarea');

        } catch (error) {
            console.error('Error al crear tarea:', error);
            throw error;
        }
    }

    /**
     * Actualiza una tarea existente
     * @param {number} id - ID de la tarea
     * @param {Object} taskData - Datos a actualizar
     * @returns {Promise<Object>} Tarea actualizada
     */
    async updateTask(id, taskData) {
        try {
            if (!id || isNaN(id)) {
                throw new Error('ID de tarea inválido');
            }

            // Validar datos de entrada
            this.validateTaskData(taskData, true);

            const url = `${this.baseURL}${API_CONFIG.ENDPOINTS.TASK_BY_ID(id)}`;
            const response = await this.makeRequest(url, {
                method: 'PUT',
                body: JSON.stringify({
                    title: taskData.title ? taskData.title.trim() : undefined,
                    completed: taskData.completed
                })
            });

            if (response.success && response.data) {
                return response.data;
            }

            throw new Error('Error al actualizar la tarea');

        } catch (error) {
            console.error(`Error al actualizar tarea ${id}:`, error);
            throw error;
        }
    }

    /**
     * Elimina una tarea
     * @param {number} id - ID de la tarea
     * @returns {Promise<boolean>} True si se eliminó exitosamente
     */
    async deleteTask(id) {
        try {
            if (!id || isNaN(id)) {
                throw new Error('ID de tarea inválido');
            }

            const url = `${this.baseURL}${API_CONFIG.ENDPOINTS.TASK_BY_ID(id)}`;
            const response = await this.makeRequest(url, {
                method: 'DELETE'
            });

            if (response.success) {
                return true;
            }

            throw new Error('Error al eliminar la tarea');

        } catch (error) {
            console.error(`Error al eliminar tarea ${id}:`, error);
            throw error;
        }
    }

    /**
     * Valida los datos de una tarea
     * @param {Object} taskData - Datos de la tarea
     * @param {boolean} isUpdate - Si es una actualización (campos opcionales)
     * @throws {Error} Si los datos no son válidos
     */
    validateTaskData(taskData, isUpdate = false) {
        if (!taskData || typeof taskData !== 'object') {
            throw new Error('Datos de tarea inválidos');
        }

        // Validar título
        if (!isUpdate || taskData.title !== undefined) {
            if (!taskData.title || typeof taskData.title !== 'string') {
                throw new Error(MESSAGES.VALIDATION.TITLE_REQUIRED);
            }

            const title = taskData.title.trim();
            if (title.length < UI_CONFIG.VALIDATION.TITLE_MIN_LENGTH) {
                throw new Error(MESSAGES.VALIDATION.TITLE_TOO_SHORT);
            }

            if (title.length > UI_CONFIG.VALIDATION.TITLE_MAX_LENGTH) {
                throw new Error(MESSAGES.VALIDATION.TITLE_TOO_LONG);
            }
        }

        // Validar estado completado
        if (taskData.completed !== undefined && typeof taskData.completed !== 'boolean') {
            throw new Error('El estado completado debe ser true o false');
        }
    }

    /**
     * Verifica la conectividad con el backend
     * @returns {Promise<boolean>} True si el backend está disponible
     */
    async checkConnection() {
        try {
            const url = `${this.baseURL}${API_CONFIG.ENDPOINTS.TASKS}`;
            await this.makeRequest(url, {
                method: 'GET'
            });
            return true;
        } catch (error) {
            console.warn('Backend no disponible:', error);
            return false;
        }
    }
}

// Crear instancia global del servicio de API
const apiService = new ApiService();

// Exportar para uso en otros módulos
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { ApiService, apiService };
} else {
    window.apiService = apiService;
}
