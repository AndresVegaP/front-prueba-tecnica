/**
 * Módulo de gestión del modal
 * Maneja la apertura, cierre y validación del modal de edición
 */

class ModalService {
    constructor() {
        this.isOpen = false;
        this.currentTaskId = null;
        this.initializeEventListeners();
    }

    /**
     * Inicializa los event listeners del modal
     */
    initializeEventListeners() {
        // Cerrar modal con botón X
        uiService.elements.modalClose.addEventListener('click', () => {
            this.closeModal();
        });

        // Cerrar modal con overlay
        uiService.elements.modalOverlay.addEventListener('click', () => {
            this.closeModal();
        });

        // Cerrar modal con botón cancelar
        uiService.elements.cancelEditButton.addEventListener('click', () => {
            this.closeModal();
        });

        // Enviar formulario de edición
        uiService.elements.editTaskForm.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleEditSubmit();
        });

        // Cerrar modal con tecla Escape
        document.addEventListener('keydown', (e) => {
            if (e.key === A11Y_CONFIG.KEYBOARD.ESCAPE && this.isOpen) {
                this.closeModal();
            }
        });

        // Manejar navegación por teclado en el modal
        uiService.elements.editModal.addEventListener('keydown', (e) => {
            this.handleModalKeyboardNavigation(e);
        });
    }

    /**
     * Abre el modal de edición
     * @param {Object} task - Datos de la tarea a editar
     */
    openModal(task) {
        if (!task || !task.id) {
            console.error('Datos de tarea inválidos para edición');
            return;
        }

        this.currentTaskId = task.id;
        this.isOpen = true;

        // Mostrar el modal
        uiService.showEditModal(task);

        // Prevenir scroll del body
        document.body.style.overflow = 'hidden';

        // Disparar evento personalizado
        uiService.dispatchCustomEvent(CUSTOM_EVENTS.MODAL_OPENED, { task });
    }

    /**
     * Cierra el modal de edición
     */
    closeModal() {
        if (!this.isOpen) {
            return;
        }

        this.isOpen = false;
        this.currentTaskId = null;

        // Ocultar el modal
        uiService.hideEditModal();

        // Restaurar scroll del body
        document.body.style.overflow = '';

        // Disparar evento personalizado
        uiService.dispatchCustomEvent(CUSTOM_EVENTS.MODAL_CLOSED);
    }

    /**
     * Maneja el envío del formulario de edición
     */
    async handleEditSubmit() {
        try {
            const newTitle = uiService.elements.editTaskInput.value.trim();
            
            if (!newTitle) {
                uiService.showFormError(MESSAGES.VALIDATION.TITLE_REQUIRED, 'edit');
                return;
            }

            // Mostrar estado de carga en el botón
            uiService.updateButtonState(uiService.elements.saveEditButton, true, MESSAGES.STATUS.SAVING);

            // Actualizar la tarea
            await tasksService.editTaskTitle(this.currentTaskId, newTitle);

        } catch (error) {
            console.error('Error al editar tarea:', error);
            // El error ya se maneja en tasksService.editTaskTitle
        } finally {
            uiService.updateButtonState(uiService.elements.saveEditButton, false, 'Guardar');
        }
    }

    /**
     * Maneja la navegación por teclado en el modal
     * @param {KeyboardEvent} e - Evento de teclado
     */
    handleModalKeyboardNavigation(e) {
        if (!this.isOpen) {
            return;
        }

        switch (e.key) {
            case A11Y_CONFIG.KEYBOARD.ESCAPE:
                e.preventDefault();
                this.closeModal();
                break;

            case A11Y_CONFIG.KEYBOARD.ENTER:
                if (e.target === uiService.elements.saveEditButton) {
                    e.preventDefault();
                    this.handleEditSubmit();
                }
                break;

            case A11Y_CONFIG.KEYBOARD.TAB:
                // Mantener el foco dentro del modal
                this.handleTabNavigation(e);
                break;
        }
    }

    /**
     * Maneja la navegación con Tab dentro del modal
     * @param {KeyboardEvent} e - Evento de teclado
     */
    handleTabNavigation(e) {
        const focusableElements = uiService.elements.editModal.querySelectorAll(
            'input, button, [tabindex]:not([tabindex="-1"])'
        );
        
        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];

        if (e.shiftKey) {
            // Shift + Tab: navegar hacia atrás
            if (document.activeElement === firstElement) {
                e.preventDefault();
                lastElement.focus();
            }
        } else {
            // Tab: navegar hacia adelante
            if (document.activeElement === lastElement) {
                e.preventDefault();
                firstElement.focus();
            }
        }
    }

    /**
     * Valida el formulario de edición
     * @returns {boolean} True si el formulario es válido
     */
    validateEditForm() {
        const title = uiService.elements.editTaskInput.value.trim();
        
        // Limpiar errores anteriores
        uiService.hideFormError('edit');

        // Validar título
        if (!title) {
            uiService.showFormError(MESSAGES.VALIDATION.TITLE_REQUIRED, 'edit');
            return false;
        }

        if (title.length < UI_CONFIG.VALIDATION.TITLE_MIN_LENGTH) {
            uiService.showFormError(MESSAGES.VALIDATION.TITLE_TOO_SHORT, 'edit');
            return false;
        }

        if (title.length > UI_CONFIG.VALIDATION.TITLE_MAX_LENGTH) {
            uiService.showFormError(MESSAGES.VALIDATION.TITLE_TOO_LONG, 'edit');
            return false;
        }

        return true;
    }

    /**
     * Resetea el formulario de edición
     */
    resetEditForm() {
        uiService.elements.editTaskInput.value = '';
        uiService.hideFormError('edit');
        this.currentTaskId = null;
    }

    /**
     * Obtiene el ID de la tarea actualmente en edición
     * @returns {number|null} ID de la tarea o null
     */
    getCurrentTaskId() {
        return this.currentTaskId;
    }

    /**
     * Verifica si el modal está abierto
     * @returns {boolean} True si el modal está abierto
     */
    isModalOpen() {
        return this.isOpen;
    }

    /**
     * Inicializa el servicio del modal
     */
    initialize() {
        // Asegurar que el modal esté cerrado al inicializar
        this.closeModal();
        this.resetEditForm();
    }
}

// Crear instancia global del servicio del modal
const modalService = new ModalService();

// Exportar para uso en otros módulos
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { ModalService, modalService };
} else {
    window.modalService = modalService;
}
