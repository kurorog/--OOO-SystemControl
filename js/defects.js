class DefectsManager {
    constructor() {
        this.defects = StorageManager.getDefects();
        this.projects = StorageManager.getProjects();
        this.users = StorageManager.getUsers();
        this.initEventListeners();
        this.loadDefects();
        this.initFilters();
    }

    initEventListeners() {
        document.getElementById('addDefectBtn').addEventListener('click', () => this.showAddModal());
        document.querySelector('.close').addEventListener('click', () => this.hideModal());
        document.getElementById('cancelDefectBtn').addEventListener('click', () => this.hideModal());
        document.getElementById('saveDefectBtn').addEventListener('click', () => this.saveDefect());
        
        // Кнопка применения фильтров
        document.querySelector('.filters .btn-primary').addEventListener('click', () => this.applyFilters());
    }

    initFilters() {
        // Заполняем проекты в фильтре
        const projectFilter = document.getElementById('projectFilter');
        this.projects.forEach(project => {
            const option = document.createElement('option');
            option.value = project.id;
            option.textContent = project.name;
            projectFilter.appendChild(option);
        });
    }

    applyFilters() {
        const statusFilter = document.getElementById('statusFilter').value;
        const priorityFilter = document.getElementById('priorityFilter').value;
        const projectFilter = document.getElementById('projectFilter').value;

        let filteredDefects = this.defects;

        if (statusFilter) {
            filteredDefects = filteredDefects.filter(d => d.status === statusFilter);
        }

        if (priorityFilter) {
            filteredDefects = filteredDefects.filter(d => d.priority === priorityFilter);
        }

        if (projectFilter) {
            filteredDefects = filteredDefects.filter(d => d.projectId == projectFilter);
        }

        this.renderDefects(filteredDefects);
    }

    showAddModal() {
        this.populateModalSelects();
        document.getElementById('addDefectModal').classList.add('active');
        document.getElementById('defectForm').reset();
    }

    hideModal() {
        document.getElementById('addDefectModal').classList.remove('active');
    }

    populateModalSelects() {
        const projectSelect = document.getElementById('defectProject');
        const assigneeSelect = document.getElementById('defectAssignee');
        
        // Очищаем существующие опции (кроме первой)
        while (projectSelect.options.length > 1) projectSelect.remove(1);
        while (assigneeSelect.options.length > 1) assigneeSelect.remove(1);

        // Заполняем проекты
        this.projects.forEach(project => {
            const option = document.createElement('option');
            option.value = project.id;
            option.textContent = project.name;
            projectSelect.appendChild(option);
        });

        // Заполняем исполнителей
        this.users.forEach(user => {
            const option = document.createElement('option');
            option.value = user.id;
            option.textContent = user.fullName;
            assigneeSelect.appendChild(option);
        });

        // Устанавливаем дату по умолчанию (завтра)
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        document.getElementById('defectDeadline').value = tomorrow.toISOString().split('T')[0];
    }

    saveDefect() {
        const form = document.getElementById('defectForm');
        if (!form.checkValidity()) {
            alert('Пожалуйста, заполните все обязательные поля!');
            return;
        }

        const newDefect = {
            id: StorageManager.getNextId('defects'),
            title: document.getElementById('defectTitle').value,
            projectId: parseInt(document.getElementById('defectProject').value),
            projectName: document.getElementById('defectProject').selectedOptions[0].text,
            priority: document.getElementById('defectPriority').value,
            assigneeId: parseInt(document.getElementById('defectAssignee').value),
            assignee: document.getElementById('defectAssignee').selectedOptions[0].text,
            deadline: document.getElementById('defectDeadline').value,
            description: document.getElementById('defectDescription').value,
            status: 'new',
            createdAt: new Date().toISOString().split('T')[0],
            attachments: []
        };

        this.defects.push(newDefect);
        StorageManager.saveDefects(this.defects);
        
        alert('Дефект успешно добавлен!');
        this.hideModal();
        this.loadDefects();
        
        // Обновляем статистику проектов
        this.updateProjectStats(newDefect.projectId);
    }

    updateProjectStats(projectId) {
        const projects = StorageManager.getProjects();
        const projectIndex = projects.findIndex(p => p.id === projectId);
        
        if (projectIndex !== -1) {
            const projectDefects = this.defects.filter(d => d.projectId === projectId);
            projects[projectIndex].defectsCount = projectDefects.length;
            StorageManager.saveProjects(projects);
        }
    }

    loadDefects() {
        // Проверяем, есть ли параметр view в URL
        const urlParams = new URLSearchParams(window.location.search);
        const viewId = urlParams.get('view');
        
        if (viewId) {
            this.showDefectDetails(parseInt(viewId));
        } else {
            this.renderDefects(this.defects);
        }
    }

    renderDefects(defects) {
        const tbody = document.querySelector('#defectsTable tbody');
        if (!tbody) return;

        let html = '';
        defects.forEach(defect => {
            const priorityClass = `priority-${defect.priority}`;
            const statusClass = `status-${defect.status}`;
            const statusText = this.getStatusText(defect.status);
            const priorityText = this.getPriorityText(defect.priority);

            html += `
                <tr>
                    <td>#${defect.id.toString().padStart(3, '0')}</td>
                    <td>${defect.title}</td>
                    <td>${defect.projectName}</td>
                    <td><span class="priority ${priorityClass}"></span> ${priorityText}</td>
                    <td>${defect.assignee}</td>
                    <td>${formatDate(defect.deadline)}</td>
                    <td><span class="status ${statusClass}">${statusText}</span></td>
                    <td class="actions">
                        <button class="btn btn-primary" onclick="defectsManager.viewDefect(${defect.id})">Просмотр</button>
                        <button class="btn btn-success" onclick="defectsManager.editDefect(${defect.id})">Изменить</button>
                        <button class="btn btn-danger" onclick="defectsManager.deleteDefect(${defect.id})">Удалить</button>
                    </td>
                </tr>
            `;
        });

        tbody.innerHTML = html;
    }

    showDefectDetails(id) {
        const defect = this.defects.find(d => d.id === id);
        if (!defect) return;

        const modalHTML = `
            <div class="modal active" id="viewDefectModal">
                <div class="modal-content">
                    <div class="modal-header">
                        <h3>Дефект #${defect.id.toString().padStart(3, '0')}</h3>
                        <button class="close" onclick="defectsManager.hideViewModal()">&times;</button>
                    </div>
                    <div class="modal-body">
                        <div class="defect-details">
                            <div class="detail-row">
                                <strong>Название:</strong>
                                <span>${defect.title}</span>
                            </div>
                            <div class="detail-row">
                                <strong>Проект:</strong>
                                <span>${defect.projectName}</span>
                            </div>
                            <div class="detail-row">
                                <strong>Приоритет:</strong>
                                <span><span class="priority priority-${defect.priority}"></span> ${this.getPriorityText(defect.priority)}</span>
                            </div>
                            <div class="detail-row">
                                <strong>Исполнитель:</strong>
                                <span>${defect.assignee}</span>
                            </div>
                            <div class="detail-row">
                                <strong>Срок устранения:</strong>
                                <span>${formatDate(defect.deadline)}</span>
                            </div>
                            <div class="detail-row">
                                <strong>Статус:</strong>
                                <span class="status status-${defect.status}">${this.getStatusText(defect.status)}</span>
                            </div>
                            <div class="detail-row">
                                <strong>Дата создания:</strong>
                                <span>${formatDate(defect.createdAt)}</span>
                            </div>
                            <div class="detail-row full-width">
                                <strong>Описание:</strong>
                                <p>${defect.description}</p>
                            </div>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button class="btn btn-primary" onclick="defectsManager.changeStatus(${defect.id})">Изменить статус</button>
                        <button class="btn btn-danger" onclick="defectsManager.hideViewModal()">Закрыть</button>
                    </div>
                </div>
            </div>
        `;

        // Удаляем существующий модальный окно если есть
        const existingModal = document.getElementById('viewDefectModal');
        if (existingModal) existingModal.remove();

        document.body.insertAdjacentHTML('beforeend', modalHTML);
    }

    hideViewModal() {
        const modal = document.getElementById('viewDefectModal');
        if (modal) modal.remove();
        // Убираем параметр из URL
        window.history.replaceState({}, document.title, window.location.pathname);
    }

    editDefect(id) {
        const defect = this.defects.find(d => d.id === id);
        if (!defect) return;

        this.populateModalSelects();
        
        // Заполняем форму данными дефекта
        document.getElementById('defectTitle').value = defect.title;
        document.getElementById('defectProject').value = defect.projectId;
        document.getElementById('defectPriority').value = defect.priority;
        document.getElementById('defectAssignee').value = defect.assigneeId;
        document.getElementById('defectDeadline').value = defect.deadline;
        document.getElementById('defectDescription').value = defect.description;
        
        // Меняем текст кнопки
        document.getElementById('saveDefectBtn').textContent = 'Обновить';
        document.getElementById('saveDefectBtn').dataset.id = id;
        
        // Показываем модальное окно
        document.getElementById('addDefectModal').classList.add('active');
    }

    deleteDefect(id) {
        if (confirm('Вы уверены, что хотите удалить этот дефект?')) {
            this.defects = this.defects.filter(d => d.id !== id);
            StorageManager.saveDefects(this.defects);
            this.loadDefects();
            alert('Дефект успешно удален!');
        }
    }

    changeStatus(id) {
        const defect = this.defects.find(d => d.id === id);
        if (!defect) return;

        const statuses = [
            { value: 'new', text: 'Новая' },
            { value: 'in-progress', text: 'В работе' },
            { value: 'in-review', text: 'На проверке' },
            { value: 'closed', text: 'Закрыта' }
        ];

        let options = '';
        statuses.forEach(status => {
            const selected = defect.status === status.value ? 'selected' : '';
            options += `<option value="${status.value}" ${selected}>${status.text}</option>`;
        });

        const newStatus = prompt(`Выберите новый статус для дефекта:\n\n${statuses.map(s => `${s.text} (${s.value})`).join('\n')}`, defect.status);
        
        if (newStatus && statuses.some(s => s.value === newStatus)) {
            defect.status = newStatus;
            StorageManager.saveDefects(this.defects);
            this.hideViewModal();
            this.loadDefects();
            alert('Статус успешно изменен!');
        }
    }

    getStatusText(status) {
        const statusMap = {
            'new': 'Новая',
            'in-progress': 'В работе',
            'in-review': 'На проверке',
            'closed': 'Закрыта'
        };
        return statusMap[status] || status;
    }

    getPriorityText(priority) {
        const priorityMap = {
            'high': 'Высокий',
            'medium': 'Средний',
            'low': 'Низкий'
        };
        return priorityMap[priority] || priority;
    }
}

// Инициализация при загрузке страницы
let defectsManager;
document.addEventListener('DOMContentLoaded', function() {
    defectsManager = new DefectsManager();
    
    // Обработка сохранения (обновления) дефекта
    document.getElementById('saveDefectBtn').addEventListener('click', function() {
        const defectId = this.dataset.id;
        if (defectId) {
            defectsManager.updateDefect(parseInt(defectId));
        }
    });
});

// Добавляем метод updateDefect в класс
DefectsManager.prototype.updateDefect = function(id) {
    const form = document.getElementById('defectForm');
    if (!form.checkValidity()) {
        alert('Пожалуйста, заполните все обязательные поля!');
        return;
    }

    const defectIndex = this.defects.findIndex(d => d.id === id);
    if (defectIndex === -1) return;

    this.defects[defectIndex] = {
        ...this.defects[defectIndex],
        title: document.getElementById('defectTitle').value,
        projectId: parseInt(document.getElementById('defectProject').value),
        projectName: document.getElementById('defectProject').selectedOptions[0].text,
        priority: document.getElementById('defectPriority').value,
        assigneeId: parseInt(document.getElementById('defectAssignee').value),
        assignee: document.getElementById('defectAssignee').selectedOptions[0].text,
        deadline: document.getElementById('defectDeadline').value,
        description: document.getElementById('defectDescription').value
    };

    StorageManager.saveDefects(this.defects);
    
    alert('Дефект успешно обновлен!');
    this.hideModal();
    this.loadDefects();
    
    // Сбрасываем кнопку
    document.getElementById('saveDefectBtn').textContent = 'Сохранить';
    delete document.getElementById('saveDefectBtn').dataset.id;
};