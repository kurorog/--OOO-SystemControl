class StorageManager {
    static init() {
        if (!localStorage.getItem('users')) {
            const defaultUsers = [
                {
                    id: 1,
                    fullName: "Иванов Иван Иванович",
                    position: "Менеджер проекта",
                    role: "manager",
                    email: "ivanov@mail.ru",
                    phone: "+7 (999) 123-45-67",
                    status: "active",
                    password: "123456"
                },
                {
                    id: 2,
                    fullName: "Петров Алексей Сергеевич",
                    position: "Инженер",
                    role: "engineer",
                    email: "petrov@mail.ru",
                    phone: "+7 (999) 123-45-68",
                    status: "active",
                    password: "123456"
                },
                {
                    id: 3,
                    fullName: "Сидорова Мария Петровна",
                    position: "Руководитель отдела",
                    role: "admin",
                    email: "sidorova@mail.ru",
                    phone: "+7 (999) 123-45-69",
                    status: "active",
                    password: "123456"
                }
            ];
            localStorage.setItem('users', JSON.stringify(defaultUsers));
        }

        if (!localStorage.getItem('projects')) {
            const defaultProjects = [
                {
                    id: 1,
                    name: "ЖК 'Северный'",
                    description: "Многоэтажный жилой комплекс в северном районе города",
                    manager: "Иванов И.И.",
                    startDate: "2023-03-01",
                    endDate: "2023-11-30",
                    status: "active",
                    defectsCount: 8,
                    completion: 75
                },
                {
                    id: 2,
                    name: "Офисный центр 'Плаза'",
                    description: "Бизнес-центр класса А в центре города",
                    manager: "Петров П.П.",
                    startDate: "2023-04-15",
                    endDate: "2023-12-20",
                    status: "active",
                    defectsCount: 5,
                    completion: 60
                },
                {
                    id: 3,
                    name: "Торговый центр 'Восток'",
                    description: "Крупный торгово-развлекательный комплекс",
                    manager: "Сидорова М.П.",
                    startDate: "2023-05-10",
                    endDate: "2024-01-15",
                    status: "active",
                    defectsCount: 3,
                    completion: 40
                }
            ];
            localStorage.setItem('projects', JSON.stringify(defaultProjects));
        }

        if (!localStorage.getItem('defects')) {
            const defaultDefects = [
                {
                    id: 1,
                    title: "Трещина в фундаменте",
                    projectId: 1,
                    projectName: "ЖК 'Северный'",
                    priority: "high",
                    assignee: "Петров А.С.",
                    assigneeId: 2,
                    deadline: "2023-10-15",
                    description: "Обнаружена трещина в фундаменте секции 5А",
                    status: "new",
                    createdAt: "2023-10-01",
                    attachments: []
                },
                {
                    id: 2,
                    title: "Несоответствие электромонтажа",
                    projectId: 2,
                    projectName: "Офисный центр 'Плаза'",
                    priority: "medium",
                    assignee: "Сидоров В.П.",
                    assigneeId: 3,
                    deadline: "2023-10-20",
                    description: "Несоответствие электромонтажных работ нормам ПУЭ",
                    status: "in-progress",
                    createdAt: "2023-10-02",
                    attachments: []
                },
                {
                    id: 3,
                    title: "Неровности штукатурки",
                    projectId: 1,
                    projectName: "ЖК 'Северный'",
                    priority: "low",
                    assignee: "Козлов И.М.",
                    assigneeId: 1,
                    deadline: "2023-10-10",
                    description: "Неровности на стенах в квартирах 3 этажа",
                    status: "in-review",
                    createdAt: "2023-09-25",
                    attachments: []
                },
                {
                    id: 4,
                    title: "Протечка кровли",
                    projectId: 3,
                    projectName: "Торговый центр 'Восток'",
                    priority: "high",
                    assignee: "Петров А.С.",
                    assigneeId: 2,
                    deadline: "2023-10-05",
                    description: "Протечка в районе вентиляционных шахт",
                    status: "closed",
                    createdAt: "2023-09-20",
                    attachments: []
                }
            ];
            localStorage.setItem('defects', JSON.stringify(defaultDefects));
        }
    }

    static getUsers() {
        return JSON.parse(localStorage.getItem('users')) || [];
    }

    static getProjects() {
        return JSON.parse(localStorage.getItem('projects')) || [];
    }

    static getDefects() {
        return JSON.parse(localStorage.getItem('defects')) || [];
    }

    static saveUsers(users) {
        localStorage.setItem('users', JSON.stringify(users));
    }

    static saveProjects(projects) {
        localStorage.setItem('projects', JSON.stringify(projects));
    }

    static saveDefects(defects) {
        localStorage.setItem('defects', JSON.stringify(defects));
    }

    static getNextId(key) {
        const data = JSON.parse(localStorage.getItem(key)) || [];
        if (data.length === 0) return 1;
        return Math.max(...data.map(item => item.id)) + 1;
    }
}

// Функция для скачивания файлов
function downloadFile(content, fileName, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

// Форматирование даты
function formatDate(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('ru-RU');
}

// Функции для получения текстовых значений
function getStatusText(status) {
    const statusMap = {
        'new': 'Новая',
        'in-progress': 'В работе',
        'in-review': 'На проверке',
        'closed': 'Закрыта',
        'active': 'Активен',
        'inactive': 'Неактивен',
        'completed': 'Завершен',
        'on-hold': 'Приостановлен'
    };
    return statusMap[status] || status;
}

function getPriorityText(priority) {
    const priorityMap = {
        'high': 'Высокий',
        'medium': 'Средний',
        'low': 'Низкий'
    };
    return priorityMap[priority] || priority;
}

function getRoleText(role) {
    const roleMap = {
        'engineer': 'Инженер',
        'manager': 'Менеджер',
        'admin': 'Руководитель'
    };
    return roleMap[role] || role;
}

// Инициализация данных при загрузке любой страницы
document.addEventListener('DOMContentLoaded', function() {
    StorageManager.init();
});
// Общий класс для работы с localStorage
class StorageManager {
    static init() {
        // Инициализация данных если они еще не существуют
        if (!localStorage.getItem('users')) {
            const defaultUsers = [
                {
                    id: 1,
                    fullName: "Иванов Иван Иванович",
                    position: "Менеджер проекта",
                    role: "manager",
                    email: "ivanov@mail.ru",
                    phone: "+7 (999) 123-45-67",
                    status: "active",
                    password: "123456"
                },
                {
                    id: 2,
                    fullName: "Петров Алексей Сергеевич",
                    position: "Инженер",
                    role: "engineer",
                    email: "petrov@mail.ru",
                    phone: "+7 (999) 123-45-68",
                    status: "active",
                    password: "123456"
                },
                {
                    id: 3,
                    fullName: "Сидорова Мария Петровна",
                    position: "Руководитель отдела",
                    role: "admin",
                    email: "sidorova@mail.ru",
                    phone: "+7 (999) 123-45-69",
                    status: "active",
                    password: "123456"
                }
            ];
            localStorage.setItem('users', JSON.stringify(defaultUsers));
        }

        if (!localStorage.getItem('projects')) {
            const defaultProjects = [
                {
                    id: 1,
                    name: "ЖК 'Северный'",
                    description: "Многоэтажный жилой комплекс в северном районе города",
                    manager: "Иванов И.И.",
                    startDate: "2023-03-01",
                    endDate: "2023-11-30",
                    status: "active",
                    defectsCount: 8,
                    completion: 75
                },
                {
                    id: 2,
                    name: "Офисный центр 'Плаза'",
                    description: "Бизнес-центр класса А в центре города",
                    manager: "Петров П.П.",
                    startDate: "2023-04-15",
                    endDate: "2023-12-20",
                    status: "active",
                    defectsCount: 5,
                    completion: 60
                },
                {
                    id: 3,
                    name: "Торговый центр 'Восток'",
                    description: "Крупный торгово-развлекательный комплекс",
                    manager: "Сидорова М.П.",
                    startDate: "2023-05-10",
                    endDate: "2024-01-15",
                    status: "active",
                    defectsCount: 3,
                    completion: 40
                }
            ];
            localStorage.setItem('projects', JSON.stringify(defaultProjects));
        }

        if (!localStorage.getItem('defects')) {
            const defaultDefects = [
                {
                    id: 1,
                    title: "Трещина в фундаменте",
                    projectId: 1,
                    projectName: "ЖК 'Северный'",
                    priority: "high",
                    assignee: "Петров А.С.",
                    assigneeId: 2,
                    deadline: "2023-10-15",
                    description: "Обнаружена трещина в фундаменте секции 5А",
                    status: "new",
                    createdAt: "2023-10-01",
                    attachments: []
                },
                {
                    id: 2,
                    title: "Несоответствие электромонтажа",
                    projectId: 2,
                    projectName: "Офисный центр 'Плаза'",
                    priority: "medium",
                    assignee: "Сидоров В.П.",
                    assigneeId: 3,
                    deadline: "2023-10-20",
                    description: "Несоответствие электромонтажных работ нормам ПУЭ",
                    status: "in-progress",
                    createdAt: "2023-10-02",
                    attachments: []
                },
                {
                    id: 3,
                    title: "Неровности штукатурки",
                    projectId: 1,
                    projectName: "ЖК 'Северный'",
                    priority: "low",
                    assignee: "Козлов И.М.",
                    assigneeId: 1,
                    deadline: "2023-10-10",
                    description: "Неровности на стенах в квартирах 3 этажа",
                    status: "in-review",
                    createdAt: "2023-09-25",
                    attachments: []
                },
                {
                    id: 4,
                    title: "Протечка кровли",
                    projectId: 3,
                    projectName: "Торговый центр 'Восток'",
                    priority: "high",
                    assignee: "Петров А.С.",
                    assigneeId: 2,
                    deadline: "2023-10-05",
                    description: "Протечка в районе вентиляционных шахт",
                    status: "closed",
                    createdAt: "2023-09-20",
                    attachments: []
                }
            ];
            localStorage.setItem('defects', JSON.stringify(defaultDefects));
        }
    }

    static getUsers() {
        return JSON.parse(localStorage.getItem('users')) || [];
    }

    static getProjects() {
        return JSON.parse(localStorage.getItem('projects')) || [];
    }

    static getDefects() {
        return JSON.parse(localStorage.getItem('defects')) || [];
    }

    static saveUsers(users) {
        localStorage.setItem('users', JSON.stringify(users));
    }

    static saveProjects(projects) {
        localStorage.setItem('projects', JSON.stringify(projects));
    }

    static saveDefects(defects) {
        localStorage.setItem('defects', JSON.stringify(defects));
    }

    static getNextId(key) {
        const data = JSON.parse(localStorage.getItem(key)) || [];
        if (data.length === 0) return 1;
        return Math.max(...data.map(item => item.id)) + 1;
    }
}

// Функция для скачивания файлов
function downloadFile(content, fileName, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

// Форматирование даты
function formatDate(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('ru-RU');
}

// Функции для получения текстовых значений
function getStatusText(status) {
    const statusMap = {
        'new': 'Новая',
        'in-progress': 'В работе',
        'in-review': 'На проверке',
        'closed': 'Закрыта',
        'active': 'Активен',
        'inactive': 'Неактивен',
        'completed': 'Завершен',
        'on-hold': 'Приостановлен'
    };
    return statusMap[status] || status;
}

function getPriorityText(priority) {
    const priorityMap = {
        'high': 'Высокий',
        'medium': 'Средний',
        'low': 'Низкий'
    };
    return priorityMap[priority] || priority;
}

function getRoleText(role) {
    const roleMap = {
        'engineer': 'Инженер',
        'manager': 'Менеджер',
        'admin': 'Руководитель'
    };
    return roleMap[role] || role;
}

// Инициализация данных при загрузке
document.addEventListener('DOMContentLoaded', function() {
    StorageManager.init();
});
// Общие данные в localStorage
class StorageManager {
    static init() {
        // Инициализация данных если они еще не существуют
        if (!localStorage.getItem('users')) {
            const defaultUsers = [
                {
                    id: 1,
                    fullName: "Иванов Иван Иванович",
                    position: "Менеджер проекта",
                    role: "manager",
                    email: "ivanov@mail.ru",
                    phone: "+7 (999) 123-45-67",
                    status: "active",
                    password: "123456"
                },
                {
                    id: 2,
                    fullName: "Петров Алексей Сергеевич",
                    position: "Инженер",
                    role: "engineer",
                    email: "petrov@mail.ru",
                    phone: "+7 (999) 123-45-68",
                    status: "active",
                    password: "123456"
                },
                {
                    id: 3,
                    fullName: "Сидорова Мария Петровна",
                    position: "Руководитель отдела",
                    role: "admin",
                    email: "sidorova@mail.ru",
                    phone: "+7 (999) 123-45-69",
                    status: "active",
                    password: "123456"
                }
            ];
            localStorage.setItem('users', JSON.stringify(defaultUsers));
        }

        if (!localStorage.getItem('projects')) {
            const defaultProjects = [
                {
                    id: 1,
                    name: "ЖК 'Северный'",
                    description: "Многоэтажный жилой комплекс в северном районе города",
                    manager: "Иванов И.И.",
                    startDate: "2023-03-01",
                    endDate: "2023-11-30",
                    status: "active",
                    defectsCount: 8,
                    completion: 75
                },
                {
                    id: 2,
                    name: "Офисный центр 'Плаза'",
                    description: "Бизнес-центр класса А в центре города",
                    manager: "Петров П.П.",
                    startDate: "2023-04-15",
                    endDate: "2023-12-20",
                    status: "active",
                    defectsCount: 5,
                    completion: 60
                },
                {
                    id: 3,
                    name: "Торговый центр 'Восток'",
                    description: "Крупный торгово-развлекательный комплекс",
                    manager: "Сидорова М.П.",
                    startDate: "2023-05-10",
                    endDate: "2024-01-15",
                    status: "active",
                    defectsCount: 3,
                    completion: 40
                }
            ];
            localStorage.setItem('projects', JSON.stringify(defaultProjects));
        }

        if (!localStorage.getItem('defects')) {
            const defaultDefects = [
                {
                    id: 1,
                    title: "Трещина в фундаменте",
                    projectId: 1,
                    projectName: "ЖК 'Северный'",
                    priority: "high",
                    assignee: "Петров А.С.",
                    assigneeId: 2,
                    deadline: "2023-10-15",
                    description: "Обнаружена трещина в фундаменте секции 5А",
                    status: "new",
                    createdAt: "2023-10-01",
                    attachments: []
                },
                {
                    id: 2,
                    title: "Несоответствие электромонтажа",
                    projectId: 2,
                    projectName: "Офисный центр 'Плаза'",
                    priority: "medium",
                    assignee: "Сидоров В.П.",
                    assigneeId: 3,
                    deadline: "2023-10-20",
                    description: "Несоответствие электромонтажных работ нормам ПУЭ",
                    status: "in-progress",
                    createdAt: "2023-10-02",
                    attachments: []
                },
                {
                    id: 3,
                    title: "Неровности штукатурки",
                    projectId: 1,
                    projectName: "ЖК 'Северный'",
                    priority: "low",
                    assignee: "Козлов И.М.",
                    assigneeId: 1,
                    deadline: "2023-10-10",
                    description: "Неровности на стенах в квартирах 3 этажа",
                    status: "in-review",
                    createdAt: "2023-09-25",
                    attachments: []
                },
                {
                    id: 4,
                    title: "Протечка кровли",
                    projectId: 3,
                    projectName: "Торговый центр 'Восток'",
                    priority: "high",
                    assignee: "Петров А.С.",
                    assigneeId: 2,
                    deadline: "2023-10-05",
                    description: "Протечка в районе вентиляционных шахт",
                    status: "closed",
                    createdAt: "2023-09-20",
                    attachments: []
                }
            ];
            localStorage.setItem('defects', JSON.stringify(defaultDefects));
        }
    }

    static getUsers() {
        return JSON.parse(localStorage.getItem('users')) || [];
    }

    static getProjects() {
        return JSON.parse(localStorage.getItem('projects')) || [];
    }

    static getDefects() {
        return JSON.parse(localStorage.getItem('defects')) || [];
    }

    static saveUsers(users) {
        localStorage.setItem('users', JSON.stringify(users));
    }

    static saveProjects(projects) {
        localStorage.setItem('projects', JSON.stringify(projects));
    }

    static saveDefects(defects) {
        localStorage.setItem('defects', JSON.stringify(defects));
    }

    static getNextId(key) {
        const data = JSON.parse(localStorage.getItem(key)) || [];
        if (data.length === 0) return 1;
        return Math.max(...data.map(item => item.id)) + 1;
    }
}

// Функция для скачивания файлов
function downloadFile(content, fileName, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

// Форматирование даты
function formatDate(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('ru-RU');
}

// Инициализация данных при загрузке
document.addEventListener('DOMContentLoaded', function() {
    StorageManager.init();
});