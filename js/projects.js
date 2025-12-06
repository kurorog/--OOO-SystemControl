class ProjectsManager {
    constructor() {
        this.projects = StorageManager.getProjects();
        this.users = StorageManager.getUsers();
        this.initEventListeners();
        this.loadProjects();
    }

    initEventListeners() {
        document.getElementById('addProjectBtn').addEventListener('click', () => this.showAddModal());
        
        // Проверяем, есть ли параметр view в URL
        const urlParams = new URLSearchParams(window.location.search);
        const viewId = urlParams.get('view');
        if (viewId) {
            this.showProjectDetails(parseInt(viewId));
        }
    }

    showAddModal() {
        const modalHTML = `
            <div class="modal active" id="addProjectModal">
                <div class="modal-content">
                    <div class="modal-header">
                        <h3>Добавление проекта</h3>
                        <button class="close" onclick="projectsManager.hideModal()">&times;</button>
                    </div>
                    <div class="modal-body">
                        <form id="projectForm">
                            <div class="form-group">
                                <label for="projectName">Название проекта *</label>
                                <input type="text" id="projectName" required>
                            </div>
                            <div class="form-group">
                                <label for="projectDescription">Описание *</label>
                                <textarea id="projectDescription" required></textarea>
                            </div>
                            <div class="form-row">
                                <div class="form-group">
                                    <label for="projectManager">Менеджер проекта *</label>
                                    <select id="projectManager" required>
                                        <option value="">Выберите менеджера</option>
                                        ${this.users.map(user => 
                                            `<option value="${user.id}">${user.fullName}</option>`
                                        ).join('')}
                                    </select>
                                </div>
                                <div class="form-group">
                                    <label for="projectStatus">Статус</label>
                                    <select id="projectStatus">
                                        <option value="active">Активный</option>
                                        <option value="completed">Завершен</option>
                                        <option value="on-hold">Приостановлен</option>
                                    </select>
                                </div>
                            </div>
                            <div class="form-row">
                                <div class="form-group">
                                    <label for="projectStartDate">Дата начала *</label>
                                    <input type="date" id="projectStartDate" required>
                                </div>
                                <div class="form-group">
                                    <label for="projectEndDate">Дата окончания *</label>
                                    <input type="date" id="projectEndDate" required>
                                </div>
                            </div>
                            <div class="form-row">
                                <div class="form-group">
                                    <label for="projectCompletion">Процент завершения</label>
                                    <input type="range" id="projectCompletion" min="0" max="100" value="0">
                                    <span id="completionValue">0%</span>
                                </div>
                            </div>
                        </form>
                    </div>
                    <div class="modal-footer">
                        <button class="btn btn-danger" onclick="projectsManager.hideModal()">Отмена</button>
                        <button class="btn btn-success" onclick="projectsManager.saveProject()">Сохранить</button>
                    </div>
                </div>
            </div>
        `;

        const existingModal = document.getElementById('addProjectModal');
        if (existingModal) existingModal.remove();

        document.body.insertAdjacentHTML('beforeend', modalHTML);
        
        // Устанавливаем дату по умолчанию
        const today = new Date().toISOString().split('T')[0];
        document.getElementById('projectStartDate').value = today;
        
        // Обработка слайдера
        const slider = document.getElementById('projectCompletion');
        const valueSpan = document.getElementById('completionValue');
        slider.addEventListener('input', function() {
            valueSpan.textContent = this.value + '%';
        });
    }

    hideModal() {
        const modal = document.getElementById('addProjectModal');
        if (modal) modal.remove();
    }

    saveProject() {
        const form = document.getElementById('projectForm');
        if (!form.checkValidity()) {
            alert('Пожалуйста, заполните все обязательные поля!');
            return;
        }

        const managerId = document.getElementById('projectManager').value;
        const manager = this.users.find(u => u.id == managerId);

        const newProject = {
            id: StorageManager.getNextId('projects'),
            name: document.getElementById('projectName').value,
            description: document.getElementById('projectDescription').value,
            manager: manager ? manager.fullName : '',
            startDate: document.getElementById('projectStartDate').value,
            endDate: document.getElementById('projectEndDate').value,
            status: document.getElementById('projectStatus').value,
            completion: parseInt(document.getElementById('projectCompletion').value),
            defectsCount: 0
        };

        this.projects.push(newProject);
        StorageManager.saveProjects(this.projects);
        
        alert('Проект успешно добавлен!');
        this.hideModal();
        this.loadProjects();
    }

    loadProjects() {
        const projectsGrid = document.querySelector('.projects-grid');
        if (!projectsGrid) return;

        let html = '';
        this.projects.forEach(project => {
            const statusClass = this.getStatusClass(project.status);
            const statusText = this.getStatusText(project.status);

            html += `
                <div class="project-card">
                    <div class="project-header">
                        <h4>${project.name}</h4>
                        <span class="project-status ${statusClass}">${statusText}</span>
                    </div>
                    <p>${project.description}</p>
                    <div class="project-details">
                        <div class="detail">
                            <span class="label">Менеджер:</span>
                            <span class="value">${project.manager}</span>
                        </div>
                        <div class="detail">
                            <span class="label">Дата начала:</span>
                            <span class="value">${formatDate(project.startDate)}</span>
                        </div>
                        <div class="detail">
                            <span class="label">Дата окончания:</span>
                            <span class="value">${formatDate(project.endDate)}</span>
                        </div>
                    </div>
                    <div class="project-stats">
                        <div class="stat">
                            <span class="number">${project.defectsCount}</span>
                            <span class="label">Дефектов</span>
                        </div>
                        <div class="stat">
                            <span class="number">${project.completion}%</span>
                            <span class="label">Завершено</span>
                        </div>
                    </div>
                    <div class="project-actions">
                        <button class="btn btn-primary" onclick="projectsManager.showProjectDetails(${project.id})">Подробнее</button>
                        <button class="btn btn-success" onclick="projectsManager.editProject(${project.id})">Редактировать</button>
                    </div>
                </div>
            `;
        });

        projectsGrid.innerHTML = html;
    }

    showProjectDetails(id) {
        const project = this.projects.find(p => p.id === id);
        if (!project) return;

        // Получаем дефекты этого проекта
        const defects = StorageManager.getDefects().filter(d => d.projectId === id);
        
        const modalHTML = `
            <div class="modal active" id="viewProjectModal">
                <div class="modal-content" style="max-width: 800px;">
                    <div class="modal-header">
                        <h3>${project.name}</h3>
                        <button class="close" onclick="projectsManager.hideViewModal()">&times;</button>
                    </div>
                    <div class="modal-body">
                        <div class="project-details-view">
                            <div class="detail-section">
                                <h4>Основная информация</h4>
                                <div class="detail-grid">
                                    <div class="detail-item">
                                        <strong>Описание:</strong>
                                        <p>${project.description}</p>
                                    </div>
                                    <div class="detail-item">
                                        <strong>Менеджер:</strong>
                                        <span>${project.manager}</span>
                                    </div>
                                    <div class="detail-item">
                                        <strong>Статус:</strong>
                                        <span class="project-status ${this.getStatusClass(project.status)}">${this.getStatusText(project.status)}</span>
                                    </div>
                                    <div class="detail-item">
                                        <strong>Дата начала:</strong>
                                        <span>${formatDate(project.startDate)}</span>
                                    </div>
                                    <div class="detail-item">
                                        <strong>Дата окончания:</strong>
                                        <span>${formatDate(project.endDate)}</span>
                                    </div>
                                    <div class="detail-item">
                                        <strong>Завершение:</strong>
                                        <div class="progress-bar">
                                            <div class="progress" style="width: ${project.completion}%"></div>
                                        </div>
                                        <span>${project.completion}%</span>
                                    </div>
                                </div>
                            </div>
                            
                            <div class="detail-section">
                                <h4>Статистика дефектов</h4>
                                <div class="defects-stats">
                                    <div class="stats-grid">
                                        <div class="stat-card mini">
                                            <h5>Всего дефектов</h5>
                                            <div class="value">${defects.length}</div>
                                        </div>
                                        <div class="stat-card mini">
                                            <h5>Новых</h5>
                                            <div class="value">${defects.filter(d => d.status === 'new').length}</div>
                                        </div>
                                        <div class="stat-card mini">
                                            <h5>В работе</h5>
                                            <div class="value">${defects.filter(d => d.status === 'in-progress').length}</div>
                                        </div>
                                        <div class="stat-card mini">
                                            <h5>Закрыто</h5>
                                            <div class="value">${defects.filter(d => d.status === 'closed').length}</div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            
                            <div class="detail-section">
                                <h4>Список дефектов</h4>
                                <div class="defects-list">
                                    ${defects.length > 0 ? 
                                        defects.map(defect => `
                                            <div class="defect-item">
                                                <div class="defect-header">
                                                    <strong>#${defect.id.toString().padStart(3, '0')} ${defect.title}</strong>
                                                    <span class="status status-${defect.status}">
                                                        ${this.getDefectStatusText(defect.status)}
                                                    </span>
                                                </div>
                                                <div class="defect-info">
                                                    <span>Исполнитель: ${defect.assignee}</span>
                                                    <span>Срок: ${formatDate(defect.deadline)}</span>
                                                    <span>Приоритет: <span class="priority priority-${defect.priority}"></span> ${this.getDefectPriorityText(defect.priority)}</span>
                                                </div>
                                            </div>
                                        `).join('') : 
                                        '<p>Дефектов нет</p>'
                                    }
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button class="btn btn-primary" onclick="window.location.href='defects.html?project=${project.id}'">Перейти к дефектам</button>
                        <button class="btn btn-danger" onclick="projectsManager.hideViewModal()">Закрыть</button>
                    </div>
                </div>
            </div>
        `;

        const existingModal = document.getElementById('viewProjectModal');
        if (existingModal) existingModal.remove();

        document.body.insertAdjacentHTML('beforeend', modalHTML);
    }

    hideViewModal() {
        const modal = document.getElementById('viewProjectModal');
        if (modal) modal.remove();
        // Убираем параметр из URL
        window.history.replaceState({}, document.title, window.location.pathname);
    }

    editProject(id) {
        const project = this.projects.find(p => p.id === id);
        if (!project) return;

        const modalHTML = `
            <div class="modal active" id="editProjectModal">
                <div class="modal-content">
                    <div class="modal-header">
                        <h3>Редактирование проекта</h3>
                        <button class="close" onclick="projectsManager.hideEditModal()">&times;</button>
                    </div>
                    <div class="modal-body">
                        <form id="editProjectForm">
                            <div class="form-group">
                                <label for="editProjectName">Название проекта *</label>
                                <input type="text" id="editProjectName" value="${project.name}" required>
                            </div>
                            <div class="form-group">
                                <label for="editProjectDescription">Описание *</label>
                                <textarea id="editProjectDescription" required>${project.description}</textarea>
                            </div>
                            <div class="form-row">
                                <div class="form-group">
                                    <label for="editProjectManager">Менеджер проекта *</label>
                                    <select id="editProjectManager" required>
                                        ${this.users.map(user => 
                                            `<option value="${user.id}" ${project.manager === user.fullName ? 'selected' : ''}>${user.fullName}</option>`
                                        ).join('')}
                                    </select>
                                </div>
                                <div class="form-group">
                                    <label for="editProjectStatus">Статус</label>
                                    <select id="editProjectStatus">
                                        <option value="active" ${project.status === 'active' ? 'selected' : ''}>Активный</option>
                                        <option value="completed" ${project.status === 'completed' ? 'selected' : ''}>Завершен</option>
                                        <option value="on-hold" ${project.status === 'on-hold' ? 'selected' : ''}>Приостановлен</option>
                                    </select>
                                </div>
                            </div>
                            <div class="form-row">
                                <div class="form-group">
                                    <label for="editProjectStartDate">Дата начала *</label>
                                    <input type="date" id="editProjectStartDate" value="${project.startDate}" required>
                                </div>
                                <div class="form-group">
                                    <label for="editProjectEndDate">Дата окончания *</label>
                                    <input type="date" id="editProjectEndDate" value="${project.endDate}" required>
                                </div>
                            </div>
                            <div class="form-row">
                                <div class="form-group">
                                    <label for="editProjectCompletion">Процент завершения</label>
                                    <input type="range" id="editProjectCompletion" min="0" max="100" value="${project.completion}">
                                    <span id="editCompletionValue">${project.completion}%</span>
                                </div>
                            </div>
                        </form>
                    </div>
                    <div class="modal-footer">
                        <button class="btn btn-danger" onclick="projectsManager.hideEditModal()">Отмена</button>
                        <button class="btn btn-success" onclick="projectsManager.updateProject(${project.id})">Обновить</button>
                    </div>
                </div>
            </div>
        `;

        const existingModal = document.getElementById('editProjectModal');
        if (existingModal) existingModal.remove();

        document.body.insertAdjacentHTML('beforeend', modalHTML);
        
        // Обработка слайдера
        const slider = document.getElementById('editProjectCompletion');
        const valueSpan = document.getElementById('editCompletionValue');
        slider.addEventListener('input', function() {
            valueSpan.textContent = this.value + '%';
        });
    }

    hideEditModal() {
        const modal = document.getElementById('editProjectModal');
        if (modal) modal.remove();
    }

    updateProject(id) {
        const form = document.getElementById('editProjectForm');
        if (!form.checkValidity()) {
            alert('Пожалуйста, заполните все обязательные поля!');
            return;
        }

        const projectIndex = this.projects.findIndex(p => p.id === id);
        if (projectIndex === -1) return;

        const managerId = document.getElementById('editProjectManager').value;
        const manager = this.users.find(u => u.id == managerId);

        this.projects[projectIndex] = {
            ...this.projects[projectIndex],
            name: document.getElementById('editProjectName').value,
            description: document.getElementById('editProjectDescription').value,
            manager: manager ? manager.fullName : this.projects[projectIndex].manager,
            startDate: document.getElementById('editProjectStartDate').value,
            endDate: document.getElementById('editProjectEndDate').value,
            status: document.getElementById('editProjectStatus').value,
            completion: parseInt(document.getElementById('editProjectCompletion').value)
        };

        StorageManager.saveProjects(this.projects);
        
        alert('Проект успешно обновлен!');
        this.hideEditModal();
        this.loadProjects();
    }

    getStatusClass(status) {
        switch(status) {
            case 'active': return 'active';
            case 'completed': return 'completed';
            case 'on-hold': return 'on-hold';
            default: return '';
        }
    }

    getStatusText(status) {
        switch(status) {
            case 'active': return 'Активный';
            case 'completed': return 'Завершен';
            case 'on-hold': return 'Приостановлен';
            default: return status;
        }
    }

    getDefectStatusText(status) {
        const statusMap = {
            'new': 'Новая',
            'in-progress': 'В работе',
            'in-review': 'На проверке',
            'closed': 'Закрыта'
        };
        return statusMap[status] || status;
    }

    getDefectPriorityText(priority) {
        const priorityMap = {
            'high': 'Высокий',
            'medium': 'Средний',
            'low': 'Низкий'
        };
        return priorityMap[priority] || priority;
    }
}

// Инициализация при загрузке страницы
let projectsManager;
document.addEventListener('DOMContentLoaded', function() {
    projectsManager = new ProjectsManager();
});