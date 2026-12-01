document.addEventListener('DOMContentLoaded', () => {
    // --- НАВИГАЦИЯ ---
    const navItems = document.querySelectorAll('.nav-item');
    const views = document.querySelectorAll('.view');
    navItems.forEach(item => {
        item.addEventListener('click', () => {
            navItems.forEach(nav => nav.classList.remove('active'));
            views.forEach(view => view.classList.remove('active'));
            item.classList.add('active');
            document.getElementById(item.getAttribute('data-target')).classList.add('active');
        });
    });

    // --- ОДЕЖДА ДЛЯ КОТА ---
    const accessoriesList = document.querySelectorAll('.accessory-item');
    const homeAcc = document.getElementById('home-cat-accessory');
    const previewAcc = document.getElementById('preview-cat-accessory');
    
    let currentAccessory = localStorage.getItem('catAccessory') || '';
    homeAcc.textContent = currentAccessory;
    previewAcc.textContent = currentAccessory;

    accessoriesList.forEach(item => {
        if(item.getAttribute('data-acc') === currentAccessory) item.classList.add('selected');
        item.addEventListener('click', () => {
            accessoriesList.forEach(btn => btn.classList.remove('selected'));
            item.classList.add('selected');
            const acc = item.getAttribute('data-acc');
            homeAcc.textContent = acc;
            previewAcc.textContent = acc;
            localStorage.setItem('catAccessory', acc);
        });
    });

    // --- СИСТЕМА УРОВНЕЙ ---
    let userLevel = parseInt(localStorage.getItem('userLevel') || '1');
    let userXP = parseInt(localStorage.getItem('userXP') || '0');
    const levelNames = ["Новичок", "Ученик", "Космо-Кот", "Мастер Дел", "Гуру Продуктивности", "Повелитель Времени"];

    function updateLevelUI() {
        document.getElementById('level-display').textContent = `Уровень ${userLevel}: ${levelNames[Math.min(userLevel-1, levelNames.length-1)]}`;
        const xpNeeded = userLevel * 50;
        document.getElementById('xp-display').textContent = `${userXP} / ${xpNeeded} XP`;
        document.getElementById('xp-progress').style.width = (userXP / xpNeeded * 100) + '%';
    }

    function addXP(amount) {
        userXP += amount;
        let xpNeeded = userLevel * 50;
        if (userXP >= xpNeeded) {
            userXP -= xpNeeded;
            userLevel++;
            localStorage.setItem('userLevel', userLevel);
            document.getElementById('levelup-modal').style.display = 'flex'; // Показываем модалку
        }
        localStorage.setItem('userXP', userXP);
        updateLevelUI();
    }
    document.getElementById('close-levelup').addEventListener('click', () => document.getElementById('levelup-modal').style.display = 'none');

    // --- ЗАДАЧИ ---
    const taskInput = document.getElementById('task-input');
    const addButton = document.getElementById('add-button');
    const taskList = document.getElementById('task-list');
    let tasks = JSON.parse(localStorage.getItem('tasks') || '[]');
    let history = JSON.parse(localStorage.getItem('history') || '{}');

    function saveTasks() { localStorage.setItem('tasks', JSON.stringify(tasks)); }

    function updateStatsData() {
        const total = tasks.length;
        const done = tasks.filter(t => t.done).length;
        const dateStr = new Date().toISOString().split('T')[0];
        
        // Обновляем историю (для графика)
        if (total > 0) {
            history[dateStr] = { done: done, total: total };
            localStorage.setItem('history', JSON.stringify(history));
        }
        
        document.getElementById('completed-count').textContent = done;
        document.getElementById('total-count').textContent = total;
        document.getElementById('progress-bar').style.width = total === 0 ? '0%' : (done / total * 100) + '%';
    }

    function renderTasks(justAddedId = null) {
        taskList.innerHTML = '';
        tasks.sort((a, b) => (a.pinned === b.pinned) ? 0 : a.pinned ? -1 : 1);
        
        tasks.forEach((task, index) => {
            const li = document.createElement('li');
            if (task.done) li.classList.add('done');
            if (task.pinned) li.classList.add('pinned');
            if (task.id === justAddedId) li.classList.add('just-done');

            const toggleTask = () => {
                const wasDone = tasks[index].done;
                tasks[index].done = !tasks[index].done;
                tasks[index].id = Date.now();
                saveTasks(); 
                renderTasks(tasks[index].id);
                
                // Если выполнили, даем опыт
                if (!wasDone && tasks[index].done) addXP(10);
            };

            const checkbox = document.createElement('div');
            checkbox.classList.add('checkbox');
            checkbox.addEventListener('click', toggleTask);

            const span = document.createElement('span');
            span.className = 'task-text';
            span.textContent = task.text;
            span.addEventListener('click', toggleTask);

            const leftPart = document.createElement('div');
            leftPart.style.display = 'flex'; leftPart.style.alignItems = 'center'; leftPart.style.flex = '1';
            leftPart.appendChild(checkbox); leftPart.appendChild(span);

            const actions = document.createElement('div');
            actions.className = 'task-actions';

            const pinBtn = document.createElement('button');
            pinBtn.className = `action-btn pin-btn ${task.pinned ? 'active' : ''}`;
            pinBtn.innerHTML = '★';
            pinBtn.addEventListener('click', () => { tasks[index].pinned = !tasks[index].pinned; saveTasks(); renderTasks(); });

            const delBtn = document.createElement('button');
            delBtn.className = 'action-btn'; delBtn.innerHTML = '✕';
            delBtn.addEventListener('click', () => { tasks.splice(index, 1); saveTasks(); renderTasks(); });

            actions.appendChild(pinBtn); actions.appendChild(delBtn);
            li.appendChild(leftPart); li.appendChild(actions);
            taskList.appendChild(li);
        });
        updateStatsData();
        if(window.updateChart) window.updateChart();
    }

    addButton.addEventListener('click', () => {
        const text = taskInput.value.trim();
        if (text) { tasks.push({ text, done: false, pinned: false, id: Date.now() }); saveTasks(); renderTasks(Date.now()); taskInput.value = ''; }
    });
    taskInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') addButton.click(); });

    // --- КАЛЕНДАРЬ ---
    let currentDate = new Date();
    const calendarGrid = document.getElementById('calendar-grid');
    const monthYearLabel = document.getElementById('current-month-year');
    let events = JSON.parse(localStorage.getItem('events') || '{}');
    
    const eventModal = document.getElementById('event-modal');
    const eventInput = document.getElementById('event-input');
    const eventDateTitle = document.getElementById('event-date-title');
    let selectedDateStr = null;

    function renderCalendar() {
        calendarGrid.innerHTML = '';
        const year = currentDate.getFullYear();
        const month = currentDate.getMonth();
        
        const monthNames = ["Январь", "Февраль", "Март", "Апрель", "Май", "Июнь", "Июль", "Август", "Сентябрь", "Октябрь", "Ноябрь", "Декабрь"];
        monthYearLabel.textContent = `${monthNames[month]} ${year}`;

        const firstDay = new Date(year, month, 1).getDay();
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const startDayIndex = firstDay === 0 ? 6 : firstDay - 1; // Пн - первый день

        ['пн','вт','ср','чт','пт','сб','вс'].forEach(d => {
            const el = document.createElement('div'); el.className = 'weekday'; el.textContent = d; calendarGrid.appendChild(el);
        });

        for (let i = 0; i < startDayIndex; i++) {
            const empty = document.createElement('div'); empty.className = 'day empty'; calendarGrid.appendChild(empty);
        }

        for (let i = 1; i <= daysInMonth; i++) {
            const day = document.createElement('div');
            day.className = 'day';
            day.textContent = i;
            
            const dateStr = `${year}-${String(month+1).padStart(2,'0')}-${String(i).padStart(2,'0')}`;
            if (events[dateStr]) day.classList.add('has-event'); // Кружочек фиолетовый ТОЛЬКО если есть событие

            day.addEventListener('click', () => {
                selectedDateStr = dateStr;
                eventDateTitle.textContent = `Событие на ${i} ${monthNames[month]}`;
                eventInput.value = events[dateStr] || '';
                eventModal.style.display = 'flex';
            });
            calendarGrid.appendChild(day);
        }
    }

    document.getElementById('prev-month').addEventListener('click', () => { currentDate.setMonth(currentDate.getMonth() - 1); renderCalendar(); });
    document.getElementById('next-month').addEventListener('click', () => { currentDate.setMonth(currentDate.getMonth() + 1); renderCalendar(); });
    document.getElementById('close-event').addEventListener('click', () => eventModal.style.display = 'none');
    
    document.getElementById('save-event-btn').addEventListener('click', () => {
        const text = eventInput.value.trim();
        if (text) { events[selectedDateStr] = text; } else { delete events[selectedDateStr]; }
        localStorage.setItem('events', JSON.stringify(events));
        eventModal.style.display = 'none';
        renderCalendar();
    });

    // --- УВЕДОМЛЕНИЕ УТРОМ ---
    // Проверяем, есть ли событие на сегодня при запуске
    const todayStr = new Date().toISOString().split('T')[0];
    if (events[todayStr]) {
        setTimeout(() => {
            alert(`Доброе утро! ☀️\nНапоминание на сегодня: ${events[todayStr]}`);
        }, 1000); // Небольшая задержка, чтобы приложение успело загрузиться
    }

    // --- КОРМЕЖКА КОТИКА ---
    document.getElementById('feed-btn').addEventListener('click', (e) => {
        const catIcon = document.getElementById('feed-cat-icon');
        catIcon.classList.add('happy');
        
        // Создаем анимацию сердечек
        for (let i = 0; i < 5; i++) {
            setTimeout(() => {
                const heart = document.createElement('div');
                heart.className = 'heart';
                heart.textContent = '❤️';
                // Позиция относительно кнопки
                const rect = e.target.getBoundingClientRect();
                heart.style.left = (rect.left + Math.random() * 50) + 'px';
                heart.style.top = rect.top + 'px';
                document.body.appendChild(heart);
                setTimeout(() => heart.remove(), 1000);
            }, i * 100);
        }

        setTimeout(() => catIcon.classList.remove('happy'), 1500);
    });

    // --- ГРАФИКИ ---
    const ctx = document.getElementById('statsChart').getContext('2d');
    let chartInstance = null;
    let currentPeriod = 'week';

    window.updateChart = function() {
        if(chartInstance) chartInstance.destroy();
        let labels = [], doneData = [], pendingData = [];

        if (currentPeriod === 'week') {
            for (let i = 6; i >= 0; i--) {
                let d = new Date(); d.setDate(d.getDate() - i);
                let dateStr = d.toISOString().split('T')[0];
                labels.push(d.toLocaleDateString('ru-RU', {weekday: 'short'}));
                let dayData = history[dateStr] || { done: 0, total: 0 };
                doneData.push(dayData.done);
                pendingData.push(Math.max(0, dayData.total - dayData.done));
            }
        } else {
            for (let i = 29; i >= 0; i--) {
                let d = new Date(); d.setDate(d.getDate() - i);
                let dateStr = d.toISOString().split('T')[0];
                labels.push(d.getDate());
                let dayData = history[dateStr] || { done: 0, total: 0 };
                doneData.push(dayData.done);
                pendingData.push(Math.max(0, dayData.total - dayData.done));
            }
        }

        chartInstance = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: labels,
                datasets: [
                    { label: 'Выполнено', data: doneData, backgroundColor: '#B89EF5', borderRadius: 4, barPercentage: 0.6 },
                    { label: 'Не выполнено', data: pendingData, backgroundColor: '#444', borderRadius: 4, barPercentage: 0.6 }
                ]
            },
            options: {
                responsive: true, maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                    x: { stacked: true, grid: { display: false }, ticks: { color: '#666', font: {size: 10} } },
                    y: { stacked: true, display: false, beginAtZero: true }
                }
            }
        });
    };

    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            currentPeriod = e.target.getAttribute('data-period');
            window.updateChart();
        });
    });

    // --- МЕМЫ (ЛОКАЛЬНЫЕ) ---
    document.getElementById('open-meme').addEventListener('click', () => {
        const modal = document.getElementById('meme-modal');
        const imgDiv = document.getElementById('meme-image');
        modal.style.display = 'flex';
        imgDiv.innerHTML = 'Ищу мем... 🐈‍⬛';

        // Выбираем случайную картинку от 1 до 10 (назови файлы 1.jpg, 2.jpg и т.д. в папке memes)
        const randomNum = Math.floor(Math.random() * 10) + 1;
        const imgSrc = `memes/${randomNum}.jpg`; 

        imgDiv.innerHTML = `<img src="${imgSrc}" alt="Мем" onerror="this.src='https://cdn-icons-png.flaticon.com/512/616/616430.png'; this.parentElement.innerHTML += '<p style=\\'margin-top:10px;font-size:12px;color:#888;\\'>Создай папку memes и закинь туда 1.jpg, 2.jpg и т.д.</p>'">`;
    });
    
    document.getElementById('close-meme').addEventListener('click', () => document.getElementById('meme-modal').style.display = 'none');
    document.getElementById('clear-data-btn').addEventListener('click', () => {
        if(confirm('Удалить все дела?')) { tasks = []; saveTasks(); renderTasks(); }
    });

    // Инициализация
    updateLevelUI();
    renderTasks();
    renderCalendar();
    window.updateChart();
});

if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => navigator.serviceWorker.register('/service-worker.js'));
}
