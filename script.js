
    let tasks = [];

    let currentFilter = 'all';

    const tasksListEl = document.getElementById('tasksList');
    const taskInput = document.getElementById('taskInput');
    const addBtn = document.getElementById('addTaskBtn');
    const clearCompletedBtn = document.getElementById('clearCompletedBtn');
    const filterBtns = document.querySelectorAll('.filter-btn');

    function saveToLocalStorage() {
        localStorage.setItem('todo_app_tasks', JSON.stringify(tasks));
    }

    function loadFromLocalStorage() {
        const stored = localStorage.getItem('todo_app_tasks');
        if (stored) {
            try {
                tasks = JSON.parse(stored);
                if (!Array.isArray(tasks)) tasks = [];
                tasks = tasks.filter(t => t && typeof t === 'object').map(t => ({
                    id: t.id || Date.now() + Math.random(),
                    text: t.text || '',
                    completed: t.completed === true
                }));
            } catch(e) { tasks = []; }
        } else {

            tasks = [
                { id: '1', text: 'Example 1', completed: false },
                { id: '2', text: 'Example 2', completed: true },
                { id: '3', text: 'Example 3', completed: false }
            ];
        }
    }


    function addTask(taskTextRaw) {
        const trimmedText = taskTextRaw.trim();
        if (trimmedText === '') {

            taskInput.style.borderColor = '#e5484d';
            setTimeout(() => {
                taskInput.style.borderColor = '#e2e8f0';
            }, 400);
            return false;
        }
        const newTask = {
            id: Date.now() + '-' + Math.random().toString(36).substr(2, 6),
            text: trimmedText,
            completed: false,
        };
        tasks.push(newTask);
        saveToLocalStorage();
        renderTasksByFilter();
        return true;
    }


    function deleteTaskById(id) {
        tasks = tasks.filter(task => task.id !== id);
        saveToLocalStorage();
        renderTasksByFilter();
    }


    function toggleTaskComplete(id) {
        const task = tasks.find(t => t.id === id);
        if (task) {
            task.completed = !task.completed;
            saveToLocalStorage();
            renderTasksByFilter();
        }
    }


    function editTaskText(id, newText) {
        const trimmed = newText.trim();
        if (trimmed === '') {   
            return false;
        }
        const task = tasks.find(t => t.id === id);
        if (task) {
            task.text = trimmed;
            saveToLocalStorage();
            renderTasksByFilter();
        }
        return true;
    }


    function clearCompletedTasks() {
        const hasCompleted = tasks.some(task => task.completed === true);
        if (!hasCompleted) return;
        tasks = tasks.filter(task => !task.completed);
        saveToLocalStorage();
        renderTasksByFilter();
    }


    function getFilteredTasks() {
        if (currentFilter === 'active') {
            return tasks.filter(task => !task.completed);
        } else if (currentFilter === 'completed') {
            return tasks.filter(task => task.completed);
        }
        return [...tasks]; 
    }

// домой уолтер
    function renderTasksByFilter() {
        const filtered = getFilteredTasks();

        tasksListEl.innerHTML = '';

        if (filtered.length === 0) {

            const emptyDiv = document.createElement('div');
            emptyDiv.className = 'empty-placeholder';
            let message = '✨ No tasks';
            if (currentFilter === 'active') message = '⌛ No active tasks';
            if (currentFilter === 'completed') message = '✅ No done tasks';
            emptyDiv.textContent = message;
            tasksListEl.appendChild(emptyDiv);
            return;
        }

        filtered.forEach(task => {
            const li = document.createElement('li');
            li.className = 'task-item';
            if (task.completed) li.classList.add('completed');
            li.dataset.id = task.id;

            const checkbox = document.createElement('input');
            checkbox.type = 'checkbox';
            checkbox.className = 'task-check';
            checkbox.checked = task.completed;
            checkbox.addEventListener('change', (e) => {
                e.stopPropagation();
                toggleTaskComplete(task.id);
            });

            const textSpan = document.createElement('span');
            textSpan.className = 'task-text';
            textSpan.textContent = task.text;

            const delBtn = document.createElement('button');
            delBtn.innerHTML = '✕';
            delBtn.className = 'delete-btn';
            delBtn.setAttribute('aria-label', 'Удалить задачу');
            delBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                deleteTaskById(task.id);
            });

            li.appendChild(checkbox);
            li.appendChild(textSpan);
            li.appendChild(delBtn);

            textSpan.addEventListener('dblclick', (e) => {
                e.stopPropagation();
                
                if (li.querySelector('.edit-input')) return;

                const currentText = task.text;
                
                const inputEdit = document.createElement('input');
                inputEdit.type = 'text';
                inputEdit.className = 'edit-input';
                inputEdit.value = currentText;
                
                
                function finishEdit(saveChanges = true) {
                    const newValue = inputEdit.value.trim();
                    if (saveChanges && newValue !== '') {
                        
                        if (newValue !== task.text) {
                            editTaskText(task.id, newValue);
                        } else {
                            
                            renderTasksByFilter();
                        }
                    } else if (saveChanges && newValue === '') {
                        
                        renderTasksByFilter();
                    } else {
                        
                        renderTasksByFilter();
                    }
                }

                inputEdit.addEventListener('blur', () => finishEdit(true));
                inputEdit.addEventListener('keydown', (e) => {
                    if (e.key === 'Enter') {
                        e.preventDefault();
                        finishEdit(true);
                    } else if (e.key === 'Escape') {
                        e.preventDefault();
                        finishEdit(false); 
                    }
                });
                
                
                li.replaceChild(inputEdit, textSpan);
                inputEdit.focus();
                inputEdit.select();
            });

            tasksListEl.appendChild(li);
        });
    }

    
    function setFilter(filter) {
        currentFilter = filter;
        
        filterBtns.forEach(btn => {
            const btnFilter = btn.getAttribute('data-filter');
            if (btnFilter === currentFilter) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });
        renderTasksByFilter();
    }

    
    function initEventListeners() {
        
        addBtn.addEventListener('click', () => {
            addTask(taskInput.value);
            taskInput.value = '';    
            taskInput.focus();
        });

        
        taskInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                addTask(taskInput.value);
                taskInput.value = '';
            }
        });

        
        clearCompletedBtn.addEventListener('click', () => {
            clearCompletedTasks();
        });

        
        filterBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const filterValue = btn.getAttribute('data-filter');
                if (filterValue === 'all') setFilter('all');
                else if (filterValue === 'active') setFilter('active');
                else if (filterValue === 'completed') setFilter('completed');
            });
        });
    }

    
    function startApp() {
        loadFromLocalStorage();
        
        saveToLocalStorage();
        
        currentFilter = 'all';
        
        filterBtns.forEach(btn => {
            if (btn.getAttribute('data-filter') === 'all') btn.classList.add('active');
            else btn.classList.remove('active');
        });
        renderTasksByFilter();
        initEventListeners();
    }

    
    startApp();