document.addEventListener('DOMContentLoaded', () => {
    // --- ЭЛЕМЕНТЫ ---
    const taskInput = document.getElementById('task-input');
    const addButton = document.getElementById('add-button');
    const taskList = document.getElementById('task-list');
    const completedCountEl = document.getElementById('completed-count');
    const totalCountEl = document.getElementById('total-count');
    const progressBar = document.getElementById('progress-bar');
    
    const navItems = document.querySelectorAll('.nav-item');
    const views = document.querySelectorAll('.view');
    const clearDataBtn = document.getElementById('clear-data-btn');

    // Мемы
    const openMemeBtn = document.getElementById('open-meme');
    const closeMemeBtn = document.getElementById('close-meme');
    const memeModal = document.getElementById('meme-modal');
    const memeImageDiv = document.getElementById('meme-image');

    let tasks = JSON.parse(localStorage.getItem('tasks') || '[]');

    function saveTasks() { localStorage.setItem('tasks', JSON.stringify(tasks)); }

    function updateUI() {
        const total = tasks.length;
        const completed = tasks.filter(t => t.done).length;
        completedCountEl.textContent = completed;
        totalCountEl.textContent = total;
        progressBar.style.width = total === 0 ? '0%' : (completed / total * 100) + '%';
    }

    function renderTasks(justAddedId = null) {
        taskList.innerHTML = '';
        
        tasks.sort((a, b) => {
            if (a.pinned && !b.pinned) return -1;
            if (!a.pinned && b.pinned) return 1;
            return 0;
        });
        
        tasks.forEach((task, index) => {
            const li = document.createElement('li');
            if (task.done) li.classList.add('done');
            if (task.pinned) li.classList.add('pinned');
            if (task.id === justAddedId) li.classList.add('just-done'); // Анимация взрыва

            const checkbox = document.createElement('div');
            checkbox.classList.add('checkbox');
            
            // Логика выполнения с анимацией
            const toggleTask = () => {
                tasks[index].done = !tasks[index].done;
                tasks[index].id = Date.now(); // Присваиваем ID для анимации
                saveTasks();
                renderTasks(tasks[index].id); // Передаем ID, чтобы сработала анимация
            };

            checkbox.addEventListener('click', toggleTask);

            const span = document.createElement('span');
            span.className = 'task-text';
            span.textContent = task.text;
            span.addEventListener('click', toggleTask);

            const leftPart = document.createElement('div');
            leftPart.style.display = 'flex';
            leftPart.style.alignItems = 'center';
            leftPart.style.flex = '1';
            leftPart.appendChild(checkbox);
            leftPart.appendChild(span);

            const actions = document.createElement('div');
            actions.className = 'task-actions';

            const pinBtn = document.createElement('button');
            pinBtn.className = `action-btn pin-btn ${task.pinned ? 'active' : ''}`;
            pinBtn.innerHTML = '★';
            pinBtn.addEventListener('click', () => {
                tasks[index].pinned = !tasks[index].pinned;
                saveTasks();
                renderTasks();
            });

            const delBtn = document.createElement('button');
            delBtn.className = 'action-btn';
            delBtn.innerHTML = '✕';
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

    function addTask() {
        const text = taskInput.value.trim();
        if (text) {
            const newTask = { text, done: false, pinned: false, id: Date.now() };
            tasks.push(newTask);
            saveTasks();
            renderTasks(newTask.id); // Анимация при добавлении
            taskInput.value = '';
        }
    }

    addButton.addEventListener('click', addTask);
    taskInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') addTask(); });

    // --- НАВИГАЦИЯ ---
    navItems.forEach(item => {
        item.addEventListener('click', () => {
            navItems.forEach(nav => nav.classList.remove('active'));
            views.forEach(view => view.classList.remove('active'));
            item.classList.add('active');
            document.getElementById(item.getAttribute('data-target')).classList.add('active');
        });
    });

    // --- НАСТРОЙКИ ---
    clearDataBtn.addEventListener('click', () => {
        if(confirm('Ты уверена, что хочешь удалить все дела?')) {
            tasks = [];
            saveTasks();
            renderTasks();
        }
    });

    // --- МЕМЫ (Работает без твоего участия, тянет картинки из сети) ---
    openMemeBtn.addEventListener('click', async () => {
        memeModal.style.display = 'flex';
        memeImageDiv.innerHTML = 'Ищу мем... 🐈‍⬛';
        try {
            // Бесплатный API, который отдает случайные мемы
            const response = await fetch('https://meme-api.com/gimme/wholesomememes'); 
            const data = await response.json();
            if (data && data.url) {
                memeImageDiv.innerHTML = `<img src="${data.url}" alt="Мем">`;
            } else {
                memeImageDiv.textContent = 'Котик не нашел мем :(';
            }
        } catch (error) {
            memeImageDiv.textContent = 'Ошибка связи с космосом.';
        }
    });

    closeMemeBtn.addEventListener('click', () => memeModal.style.display = 'none');
    memeModal.addEventListener('click', (e) => { if (e.target === memeModal) memeModal.style.display = 'none'; });

    renderTasks();
});

// Service Worker
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/service-worker.js');
    });
}
