class UsersManager {
    constructor() {
        this.users = StorageManager.getUsers();
        this.initEventListeners();
        this.loadUsers();
    }

    initEventListeners() {
        document.getElementById('addUserBtn').addEventListener('click', () => this.showAddModal());
        
        // Слушатель для сохранения пользователя
        document.addEventListener('click', (e) => {
            if (e.target.id === 'saveUserBtn') {
                this.saveUser();
            } else if (e.target.id === 'cancelUserBtn') {
                this.hideModal();
            } else if (e.target.classList.contains('close')) {
                this.hideModal();
            }
        });
    }

    showAddModal() {
        const modalHTML = `
            <div class="modal active" id="addUserModal">
                <div class="modal-content">
                    <div class="modal-header">
                        <h3>Добавление пользователя</h3>
                        <button class="close">&times;</button>
                    </div>
                    <div class="modal-body">
                        <form id="userForm">
                            <div class="form-row">
                                <div class="form-group">
                                    <label for="userFullName">ФИО *</label>
                                    <input type="text" id="userFullName" required>
                                </div>
                                <div class="form-group">
                                    <label for="userPosition">Должность *</label>
                                    <input type="text" id="userPosition" required>
                                </div>
                            </div>
                            <div class="form-row">
                                <div class="form-group">
                                    <label for="userRole">Роль *</label>
                                    <select id="userRole" required>
                                        <option value="">Выберите роль</option>
                                        <option value="engineer">Инженер</option>
                                        <option value="manager">Менеджер</option>
                                        <option value="admin">Руководитель</option>
                                    </select>
                                </div>
                                <div class="form-group">
                                    <label for="userStatus">Статус</label>
                                    <select id="userStatus">
                                        <option value="active">Активен</option>
                                        <option value="inactive">Неактивен</option>
                                    </select>
                                </div>
                            </div>
                            <div class="form-row">
                                <div class="form-group">
                                    <label for="userEmail">Email *</label>
                                    <input type="email" id="userEmail" required>
                                </div>
                                <div class="form-group">
                                    <label for="userPhone">Телефон *</label>
                                    <input type="tel" id="userPhone" required>
                                </div>
                            </div>
                            <div class="form-row">
                                <div class="form-group">
                                    <label for="userPassword">Пароль *</label>
                                    <input type="password" id="userPassword" required>
                                </div>
                                <div class="form-group">
                                    <label for="userPasswordConfirm">Подтверждение пароля *</label>
                                    <input type="password" id="userPasswordConfirm" required>
                                </div>
                            </div>
                        </form>
                    </div>
                    <div class="modal-footer">
                        <button class="btn btn-danger" id="cancelUserBtn">Отмена</button>
                        <button class="btn btn-success" id="saveUserBtn">Сохранить</button>
                    </div>
                </div>
            </div>
        `;

        // Удаляем существующий модальный окно если есть
        const existingModal = document.getElementById('addUserModal');
        if (existingModal) existingModal.remove();

        document.body.insertAdjacentHTML('beforeend', modalHTML);
    }

    hideModal() {
        const modal = document.getElementById('addUserModal');
        if (modal) modal.remove();
    }

    saveUser() {
        const form = document.getElementById('userForm');
        if (!form.checkValidity()) {
            alert('Пожалуйста, заполните все обязательные поля!');
            return;
        }

        const password = document.getElementById('userPassword').value;
        const passwordConfirm = document.getElementById('userPasswordConfirm').value;

        if (password !== passwordConfirm) {
            alert('Пароли не совпадают!');
            return;
        }

        const newUser = {
            id: StorageManager.getNextId('users'),
            fullName: document.getElementById('userFullName').value,
            position: document.getElementById('userPosition').value,
            role: document.getElementById('userRole').value,
            email: document.getElementById('userEmail').value,
            phone: document.getElementById('userPhone').value,
            status: document.getElementById('userStatus').value,
            password: password
        };

        this.users.push(newUser);
        StorageManager.saveUsers(this.users);
        
        alert('Пользователь успешно добавлен!');
        this.hideModal();
        this.loadUsers();
    }

    loadUsers() {
        const tbody = document.querySelector('tbody');
        if (!tbody) return;

        let html = '';
        this.users.forEach(user => {
            const roleClass = `role ${user.role}`;
            const roleText = this.getRoleText(user.role);
            const statusClass = user.status === 'active' ? 'status-active' : 'status-inactive';
            const statusText = user.status === 'active' ? 'Активен' : 'Неактивен';

            html += `
                <tr>
                    <td>#${user.id.toString().padStart(3, '0')}</td>
                    <td>${user.fullName}</td>
                    <td>${user.position}</td>
                    <td><span class="${roleClass}">${roleText}</span></td>
                    <td>${user.email}</td>
                    <td>${user.phone}</td>
                    <td><span class="${statusClass}">${statusText}</span></td>
                    <td class="actions">
                        <button class="btn btn-primary" onclick="usersManager.viewUser(${user.id})">Просмотр</button>
                        <button class="btn btn-success" onclick="usersManager.editUser(${user.id})">Изменить</button>
                        <button class="btn btn-danger" onclick="usersManager.deleteUser(${user.id})">Удалить</button>
                    </td>
                </tr>
            `;
        });

        tbody.innerHTML = html;
    }

    viewUser(id) {
        const user = this.users.find(u => u.id === id);
        if (!user) return;

        const modalHTML = `
            <div class="modal active" id="viewUserModal">
                <div class="modal-content">
                    <div class="modal-header">
                        <h3>Пользователь #${user.id.toString().padStart(3, '0')}</h3>
                        <button class="close" onclick="usersManager.hideViewModal()">&times;</button>
                    </div>
                    <div class="modal-body">
                        <div class="user-details">
                            <div class="detail-row">
                                <strong>ФИО:</strong>
                                <span>${user.fullName}</span>
                            </div>
                            <div class="detail-row">
                                <strong>Должность:</strong>
                                <span>${user.position}</span>
                            </div>
                            <div class="detail-row">
                                <strong>Роль:</strong>
                                <span class="role ${user.role}">${this.getRoleText(user.role)}</span>
                            </div>
                            <div class="detail-row">
                                <strong>Email:</strong>
                                <span>${user.email}</span>
                            </div>
                            <div class="detail-row">
                                <strong>Телефон:</strong>
                                <span>${user.phone}</span>
                            </div>
                            <div class="detail-row">
                                <strong>Статус:</strong>
                                <span class="${user.status === 'active' ? 'status-active' : 'status-inactive'}">
                                    ${user.status === 'active' ? 'Активен' : 'Неактивен'}
                                </span>
                            </div>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button class="btn btn-danger" onclick="usersManager.hideViewModal()">Закрыть</button>
                    </div>
                </div>
            </div>
        `;

        const existingModal = document.getElementById('viewUserModal');
        if (existingModal) existingModal.remove();

        document.body.insertAdjacentHTML('beforeend', modalHTML);
    }

    hideViewModal() {
        const modal = document.getElementById('viewUserModal');
        if (modal) modal.remove();
    }

    editUser(id) {
        const user = this.users.find(u => u.id === id);
        if (!user) return;

        const modalHTML = `
            <div class="modal active" id="editUserModal">
                <div class="modal-content">
                    <div class="modal-header">
                        <h3>Редактирование пользователя</h3>
                        <button class="close" onclick="usersManager.hideEditModal()">&times;</button>
                    </div>
                    <div class="modal-body">
                        <form id="editUserForm">
                            <div class="form-row">
                                <div class="form-group">
                                    <label for="editUserFullName">ФИО *</label>
                                    <input type="text" id="editUserFullName" value="${user.fullName}" required>
                                </div>
                                <div class="form-group">
                                    <label for="editUserPosition">Должность *</label>
                                    <input type="text" id="editUserPosition" value="${user.position}" required>
                                </div>
                            </div>
                            <div class="form-row">
                                <div class="form-group">
                                    <label for="editUserRole">Роль *</label>
                                    <select id="editUserRole" required>
                                        <option value="engineer" ${user.role === 'engineer' ? 'selected' : ''}>Инженер</option>
                                        <option value="manager" ${user.role === 'manager' ? 'selected' : ''}>Менеджер</option>
                                        <option value="admin" ${user.role === 'admin' ? 'selected' : ''}>Руководитель</option>
                                    </select>
                                </div>
                                <div class="form-group">
                                    <label for="editUserStatus">Статус</label>
                                    <select id="editUserStatus">
                                        <option value="active" ${user.status === 'active' ? 'selected' : ''}>Активен</option>
                                        <option value="inactive" ${user.status === 'inactive' ? 'selected' : ''}>Неактивен</option>
                                    </select>
                                </div>
                            </div>
                            <div class="form-row">
                                <div class="form-group">
                                    <label for="editUserEmail">Email *</label>
                                    <input type="email" id="editUserEmail" value="${user.email}" required>
                                </div>
                                <div class="form-group">
                                    <label for="editUserPhone">Телефон *</label>
                                    <input type="tel" id="editUserPhone" value="${user.phone}" required>
                                </div>
                            </div>
                            <div class="form-group">
                                <label for="editUserPassword">Новый пароль (оставьте пустым чтобы не менять)</label>
                                <input type="password" id="editUserPassword">
                            </div>
                        </form>
                    </div>
                    <div class="modal-footer">
                        <button class="btn btn-danger" onclick="usersManager.hideEditModal()">Отмена</button>
                        <button class="btn btn-success" onclick="usersManager.updateUser(${user.id})">Обновить</button>
                    </div>
                </div>
            </div>
        `;

        const existingModal = document.getElementById('editUserModal');
        if (existingModal) existingModal.remove();

        document.body.insertAdjacentHTML('beforeend', modalHTML);
    }

    hideEditModal() {
        const modal = document.getElementById('editUserModal');
        if (modal) modal.remove();
    }

    updateUser(id) {
        const form = document.getElementById('editUserForm');
        if (!form.checkValidity()) {
            alert('Пожалуйста, заполните все обязательные поля!');
            return;
        }

        const userIndex = this.users.findIndex(u => u.id === id);
        if (userIndex === -1) return;

        const updatedUser = {
            ...this.users[userIndex],
            fullName: document.getElementById('editUserFullName').value,
            position: document.getElementById('editUserPosition').value,
            role: document.getElementById('editUserRole').value,
            email: document.getElementById('editUserEmail').value,
            phone: document.getElementById('editUserPhone').value,
            status: document.getElementById('editUserStatus').value
        };

        const newPassword = document.getElementById('editUserPassword').value;
        if (newPassword) {
            updatedUser.password = newPassword;
        }

        this.users[userIndex] = updatedUser;
        StorageManager.saveUsers(this.users);
        
        alert('Пользователь успешно обновлен!');
        this.hideEditModal();
        this.loadUsers();
    }

    deleteUser(id) {
        if (confirm('Вы уверены, что хотите удалить этого пользователя?')) {
            this.users = this.users.filter(u => u.id !== id);
            StorageManager.saveUsers(this.users);
            this.loadUsers();
            alert('Пользователь успешно удален!');
        }
    }

    getRoleText(role) {
        const roleMap = {
            'engineer': 'Инженер',
            'manager': 'Менеджер',
            'admin': 'Руководитель'
        };
        return roleMap[role] || role;
    }
}

// Инициализация при загрузке страницы
let usersManager;
document.addEventListener('DOMContentLoaded', function() {
    usersManager = new UsersManager();
});