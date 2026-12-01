document.addEventListener('DOMContentLoaded', () => {
    // Элементы главного экрана
    const taskInput = document.getElementById('task-input');
    const addButton = document.getElementById('add-button');
    const taskList = document.getElementById('task-list');
    const completedCountEl = document.getElementById('completed-count');
    const totalCountEl = document.getElementById('total-count');
    const progressBar = document.getElementById('progress-bar');

    // Элементы навигации и других экранов
    const navItems = document.querySelectorAll('.nav-item');
    const views = document.querySelectorAll('.view');
    const statDone = document.getElementById('stat-done');
    const statPending = document.getElementById('stat-pending');
    const clearDataBtn = document.getElementById('clear-data-btn');

    // Модальное окно мема
    const openMemeBtn = document.getElementById('open-meme');
    const closeMemeBtn = document.getElementById('close-meme');
    const memeModal = document.getElementById('meme-modal');
    const memeImageDiv = document.getElementById('meme-image');

    // Загружаем дела из памяти
    let tasks = JSON.parse(localStorage.getItem('tasks') || '[]');

    function saveTasks() {
        localStorage.setItem('tasks', JSON.stringify(tasks));
    }

    function updateUI() {
        const total = tasks.length;
        const completed = tasks.filter(t => t.done).length;
        const pending = total - completed;

        // Обновляем прогресс
        completedCountEl.textContent = completed;
        totalCountEl.textContent = total;
        progressBar.style.width = total === 0 ? '0%' : (completed / total * 100) + '%';

        // Обновляем статистику
        statDone.textContent = completed;
        statPending.textContent = pending;
    }

    function renderTasks() {
        taskList.innerHTML = '';
        
        // Сортируем: сначала закрепленные, потом остальные
        tasks.sort((a, b) => {
            if (a.pinned && !b.pinned) return -1;
            if (!a.pinned && b.pinned) return 1;
            return 0; // Остаются в порядке добавления
        });
        
        tasks.forEach((task, index) => {
            const li = document.createElement('li');
            if (task.done) li.classList.add('done');
            if (task.pinned) li.classList.add('pinned');

            const checkbox = document.createElement('div');
            checkbox.classList.add('checkbox');
            checkbox.addEventListener('click', () => toggleTask(index));

            const span = document.createElement('span');
            span.className = 'task-text';
            span.textContent = task.text;
            span.addEventListener('click', () => toggleTask(index));

            const leftPart = document.createElement('div');
            leftPart.style.display = 'flex';
            leftPart.style.alignItems = 'center';
            leftPart.style.flex = '1';
            leftPart.appendChild(checkbox);
            leftPart.appendChild(span);

            // Кнопки действий (Закрепить, Удалить)
            const actions = document.createElement('div');
            actions.className = 'task-actions';

            const pinBtn = document.createElement('button');
            pinBtn.className = `action-btn pin-btn ${task.pinned ? 'active' : ''}`;
            pinBtn.innerHTML = '★'; // Звездочка
            pinBtn.title = 'Закрепить';
            pinBtn.addEventListener('click', () => {
                tasks[index].pinned = !tasks[index].pinned;
                saveTasks();
                renderTasks();
            });

            const delBtn = document.createElement('button');
            delBtn.className = 'action-btn';
            delBtn.innerHTML = '✕';
            delBtn.title = 'Удалить';
            delBtn.addEventListener('click', () => {
                tasks.splice(index, 1);
                saveTasks();
                renderTasks();
            });

            actions.appendChild(pinBtn);
            actions.appendChild(delBtn);

            li.appendChild(leftPart);
            li.appendChild(actions);
            taskList.appendChild(li);
        });
        
        updateUI();
    }

    function toggleTask(index) {
        tasks[index].done = !tasks[index].done;
        saveTasks();
        renderTasks();
    }

    function addTask() {
        const text = taskInput.value.trim();
        if (text) {
            tasks.push({ text, done: false, pinned: false });
            saveTasks();
            renderTasks();
            taskInput.value = '';
        }
    }

    addButton.addEventListener('click', addTask);
    taskInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') addTask();
    });

    // === НАВИГАЦИЯ ===
    navItems.forEach(item => {
        item.addEventListener('click', () => {
            // Убираем active со всех
            navItems.forEach(nav => nav.classList.remove('active'));
            views.forEach(view => view.classList.remove('active'));

            // Добавляем active на нажатый
            item.classList.add('active');
            const targetId = item.getAttribute('data-target');
            document.getElementById(targetId).classList.add('active');
        });
    });

    // === НАСТРОЙКИ ===
    clearDataBtn.addEventListener('click', () => {
        if(confirm('Ты уверена, что хочешь удалить все дела?')) {
            tasks = [];
            saveTasks();
            renderTasks();
            alert('Все дела удалены!');
        }
    });

    // === МЕМЫ ===
    openMemeBtn.addEventListener('click', async () => {
        memeModal.style.display = 'flex';
        memeImageDiv.innerHTML = 'Загружаю...';
        try {
            const response = await fetch('https://justmeme.wtf/api/v1/random');
            const data = await response.json();
            if (data && data.imageUrl) {
                memeImageDiv.innerHTML = `<img src="${data.imageUrl}" alt="Мем">`;
            } else {
                memeImageDiv.textContent = 'Не удалось загрузить мем :(';
            }
        } catch (error) {
            memeImageDiv.textContent = 'Ошибка загрузки мема.';
        }
    });

    closeMemeBtn.addEventListener('click', () => memeModal.style.display = 'none');
    memeModal.addEventListener('click', (e) => { if (e.target === memeModal) memeModal.style.display = 'none'; });

    // Запуск
    renderTasks();
});

// Service Worker
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/service-worker.js');
    });
}
