// Класс для управления отчетами
class ReportsManager {
    constructor() {
        this.defects = StorageManager.getDefects();
        this.projects = StorageManager.getProjects();
        this.initEventListeners();
        this.loadReports();
    }

    initEventListeners() {
        // Экспорт в CSV
        document.querySelector('.export-csv')?.addEventListener('click', () => this.exportToCSV());
        
        // Экспорт в Excel
        document.querySelector('.export-excel')?.addEventListener('click', () => this.exportToExcel());
        
        // Формирование отчета
        document.querySelector('.generate-report')?.addEventListener('click', () => this.generateReport());
    }

    loadReports() {
        this.updateCharts();
        this.updateStatistics();
    }

    updateCharts() {
        const defects = this.defects;
        
        // Статистика по статусам
        const statusStats = {
            'new': defects.filter(d => d.status === 'new').length,
            'in-progress': defects.filter(d => d.status === 'in-progress').length,
            'in-review': defects.filter(d => d.status === 'in-review').length,
            'closed': defects.filter(d => d.status === 'closed').length
        };

        // Обновляем столбчатую диаграмму
        const chartPlaceholder = document.querySelector('.chart-placeholder');
        if (chartPlaceholder) {
            const maxCount = Math.max(...Object.values(statusStats), 1);
            const bars = chartPlaceholder.querySelectorAll('.chart-bar');
            
            if (bars.length === 4) {
                const heights = [
                    (statusStats['new'] / maxCount) * 100,
                    (statusStats['in-progress'] / maxCount) * 100,
                    (statusStats['in-review'] / maxCount) * 100,
                    (statusStats['closed'] / maxCount) * 100
                ];
                
                bars.forEach((bar, index) => {
                    bar.style.height = `${Math.max(heights[index], 10)}%`;
                    bar.title = `${this.getStatusText(Object.keys(statusStats)[index])}: ${Object.values(statusStats)[index]}`;
                });
            }
        }

        // Статистика по приоритетам
        const priorityStats = {
            'high': defects.filter(d => d.priority === 'high').length,
            'medium': defects.filter(d => d.priority === 'medium').length,
            'low': defects.filter(d => d.priority === 'low').length
        };

        const total = defects.length || 1;
        const highPercent = (priorityStats.high / total) * 100;
        const mediumPercent = (priorityStats.medium / total) * 100;
        const lowPercent = (priorityStats.low / total) * 100;

        // Обновляем круговую диаграмму
        const chartPie = document.querySelector('.chart-pie');
        if (chartPie) {
            chartPie.style.background = `conic-gradient(
                var(--danger) 0% ${highPercent}%,
                var(--warning) ${highPercent}% ${highPercent + mediumPercent}%,
                var(--success) ${highPercent + mediumPercent}% 100%
            )`;
        }

        // Обновляем легенду
        const legend = document.querySelector('.chart-legend');
        if (legend) {
            legend.innerHTML = `
                <div class="legend-item">
                    <span class="color-dot high"></span>
                    <span>Высокий (${Math.round(highPercent)}%)</span>
                </div>
                <div class="legend-item">
                    <span class="color-dot medium"></span>
                    <span>Средний (${Math.round(mediumPercent)}%)</span>
                </div>
                <div class="legend-item">
                    <span class="color-dot low"></span>
                    <span>Низкий (${Math.round(lowPercent)}%)</span>
                </div>
            `;
        }
    }

    updateStatistics() {
        const defects = this.defects;
        const projects = this.projects;
        
        const totalDefects = defects.length;
        const closedDefects = defects.filter(d => d.status === 'closed').length;
        const activeDefects = defects.filter(d => d.status === 'in-progress').length;
        const closedPercent = totalDefects > 0 ? Math.round((closedDefects / totalDefects) * 100) : 0;
        const activeProjects = projects.filter(p => p.status === 'active').length;

        // Среднее время устранения (упрощенный расчет)
        let avgDays = 7.2;
        if (closedDefects > 0) {
            avgDays = (closedDefects * 5 + totalDefects * 2) / (totalDefects || 1);
        }

        // Обновляем значения в отчетах
        const reportItems = document.querySelectorAll('.report-item');
        if (reportItems.length >= 4) {
            reportItems[0].querySelector('.value').textContent = totalDefects;
            reportItems[1].querySelector('.value').textContent = avgDays.toFixed(1) + ' дней';
            reportItems[2].querySelector('.value').textContent = closedPercent + '%';
            reportItems[3].querySelector('.value').textContent = activeProjects;
        }
    }

    exportToCSV() {
        const headers = ['ID', 'Название', 'Проект', 'Приоритет', 'Исполнитель', 'Срок', 'Статус', 'Дата создания', 'Описание'];
        const rows = this.defects.map(defect => [
            `#${defect.id.toString().padStart(3, '0')}`,
            defect.title,
            defect.projectName,
            this.getPriorityText(defect.priority),
            defect.assignee,
            formatDate(defect.deadline),
            this.getStatusText(defect.status),
            formatDate(defect.createdAt),
            `"${defect.description.replace(/"/g, '""')}"`
        ]);

        const csvContent = [
            headers.join(','),
            ...rows.map(row => row.join(','))
        ].join('\n');

        const date = new Date().toISOString().split('T')[0];
        downloadFile(csvContent, `отчет_дефектов_${date}.csv`, 'text/csv;charset=utf-8;');
        alert('Отчет успешно экспортирован в CSV!');
    }

    exportToExcel() {
        // Создаем простой HTML файл, который Excel может открыть
        let excelContent = `
            <html>
            <head>
                <meta charset="UTF-8">
                <style>
                    table { border-collapse: collapse; width: 100%; }
                    th, td { border: 1px solid #000; padding: 8px; text-align: left; }
                    th { background-color: #f2f2f2; }
                </style>
            </head>
            <body>
                <h1>Отчет по дефектам</h1>
                <p>Дата формирования: ${new Date().toLocaleDateString('ru-RU')}</p>
                <table>
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Название</th>
                            <th>Проект</th>
                            <th>Приоритет</th>
                            <th>Исполнитель</th>
                            <th>Срок</th>
                            <th>Статус</th>
                            <th>Дата создания</th>
                            <th>Описание</th>
                        </tr>
                    </thead>
                    <tbody>
        `;

        this.defects.forEach(defect => {
            excelContent += `
                <tr>
                    <td>#${defect.id.toString().padStart(3, '0')}</td>
                    <td>${defect.title}</td>
                    <td>${defect.projectName}</td>
                    <td>${this.getPriorityText(defect.priority)}</td>
                    <td>${defect.assignee}</td>
                    <td>${formatDate(defect.deadline)}</td>
                    <td>${this.getStatusText(defect.status)}</td>
                    <td>${formatDate(defect.createdAt)}</td>
                    <td>${defect.description}</td>
                </tr>
            `;
        });

        excelContent += `
                    </tbody>
                </table>
            </body>
            </html>
        `;

        const date = new Date().toISOString().split('T')[0];
        downloadFile(excelContent, `отчет_дефектов_${date}.xls`, 'application/vnd.ms-excel');
        alert('Отчет успешно экспортирован в Excel!');
    }

    generateReport() {
        const reportDate = new Date().toLocaleDateString('ru-RU');
        const totalDefects = this.defects.length;
        const closedDefects = this.defects.filter(d => d.status === 'closed').length;
        const activeDefects = this.defects.filter(d => d.status === 'in-progress').length;
        
        let reportContent = `ОТЧЕТ ПО СИСТЕМЕ УПРАВЛЕНИЯ ДЕФЕКТАМИ\n`;
        reportContent += `Дата формирования: ${reportDate}\n\n`;
        reportContent += `ОБЩАЯ СТАТИСТИКА:\n`;
        reportContent += `Всего дефектов: ${totalDefects}\n`;
        reportContent += `Закрыто дефектов: ${closedDefects}\n`;
        reportContent += `Активных дефектов: ${activeDefects}\n`;
        reportContent += `Процент закрытия: ${totalDefects > 0 ? Math.round((closedDefects / totalDefects) * 100) : 0}%\n\n`;
        reportContent += `СТАТИСТИКА ПО ПРОЕКТАМ:\n`;

        this.projects.forEach(project => {
            const projectDefects = this.defects.filter(d => d.projectId === project.id);
            reportContent += `${project.name}:\n`;
            reportContent += `  Всего дефектов: ${projectDefects.length}\n`;
            reportContent += `  Закрыто: ${projectDefects.filter(d => d.status === 'closed').length}\n`;
            reportContent += `  В работе: ${projectDefects.filter(d => d.status === 'in-progress').length}\n\n`;
        });

        reportContent += `ДЕТАЛЬНАЯ ИНФОРМАЦИЯ ПО ДЕФЕКТАМ:\n\n`;

        this.defects.forEach(defect => {
            reportContent += `Дефект #${defect.id.toString().padStart(3, '0')}: ${defect.title}\n`;
            reportContent += `  Проект: ${defect.projectName}\n`;
            reportContent += `  Приоритет: ${this.getPriorityText(defect.priority)}\n`;
            reportContent += `  Исполнитель: ${defect.assignee}\n`;
            reportContent += `  Срок: ${formatDate(defect.deadline)}\n`;
            reportContent += `  Статус: ${this.getStatusText(defect.status)}\n`;
            reportContent += `  Описание: ${defect.description}\n\n`;
        });

        const date = new Date().toISOString().split('T')[0];
        downloadFile(reportContent, `полный_отчет_${date}.txt`, 'text/plain;charset=utf-8');
        alert('Полный отчет успешно сформирован и скачан!');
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
let reportsManager;
document.addEventListener('DOMContentLoaded', function() {
    reportsManager = new ReportsManager();
});