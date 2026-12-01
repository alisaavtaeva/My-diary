document.addEventListener('DOMContentLoaded', () => {
    const taskInput = document.getElementById('task-input');
    const addButton = document.getElementById('add-button');
    const taskList = document.getElementById('task-list');
    const completedCountEl = document.getElementById('completed-count');
    const totalCountEl = document.getElementById('total-count');
    const progressBar = document.getElementById('progress-bar');

    // Модальное окно
    const openMemeBtn = document.getElementById('open-meme');
    const closeMemeBtn = document.getElementById('close-meme');
    const memeModal = document.getElementById('meme-modal');
    const memeImageDiv = document.getElementById('meme-image');

    // Загружаем дела из памяти
    let tasks = JSON.parse(localStorage.getItem('tasks') || '[]');

    function saveTasks() {
        localStorage.setItem('tasks', JSON.stringify(tasks));
    }

    function updateProgress() {
        const total = tasks.length;
        const completed = tasks.filter(t => t.done).length;
        
        completedCountEl.textContent = completed;
        totalCountEl.textContent = total;

        if (total === 0) {
            progressBar.style.width = '0%';
        } else {
            const percentage = (completed / total) * 100;
            progressBar.style.width = percentage + '%';
        }
    }

    function renderTasks() {
        taskList.innerHTML = '';
        
        tasks.forEach((task, index) => {
            const li = document.createElement('li');
            if (task.done) li.classList.add('done');

            const checkbox = document.createElement('div');
            checkbox.classList.add('checkbox');
            checkbox.addEventListener('click', () => {
                tasks[index].done = !tasks[index].done;
                saveTasks();
                renderTasks();
            });

            const span = document.createElement('span');
            span.textContent = task.text;
            span.addEventListener('click', () => {
                tasks[index].done = !tasks[index].done;
                saveTasks();
                renderTasks();
            });

            const delBtn = document.createElement('button');
            delBtn.className = 'delete-btn';
            delBtn.innerHTML = '✨'; // Звездочка вместо крестика
            delBtn.addEventListener('click', () => {
                tasks.splice(index, 1);
                saveTasks();
                renderTasks();
            });

            // Собираем задачу
            const leftPart = document.createElement('div');
            leftPart.style.display = 'flex';
            leftPart.style.alignItems = 'center';
            leftPart.style.flex = '1';
            leftPart.appendChild(checkbox);
            leftPart.appendChild(span);

            li.appendChild(leftPart);
            li.appendChild(delBtn);
            taskList.appendChild(li);
        });
        
        updateProgress(); // Обновляем счетчик при каждом рендере
    }

    function addTask() {
        const text = taskInput.value.trim();
        if (text) {
            tasks.push({ text, done: false });
            saveTasks();
            renderTasks();
            taskInput.value = '';
        }
    }

    addButton.addEventListener('click', addTask);
    taskInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') addTask();
    });

    // Логика мемов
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

    closeMemeBtn.addEventListener('click', () => {
        memeModal.style.display = 'none';
    });

    // Закрыть модалку при клике вне картинки
    memeModal.addEventListener('click', (e) => {
        if (e.target === memeModal) {
            memeModal.style.display = 'none';
        }
    });

    // Первый запуск
    renderTasks();
});

// Регистрация Service Worker (для офлайн-работы)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/service-worker.js');
    });
}
