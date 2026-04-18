document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const todoForm = document.getElementById('todo-form');
    const todoInput = document.getElementById('todo-input');
    const todoList = document.getElementById('todo-list');
    const totalTasksSpan = document.getElementById('total-tasks');
    const completedTasksSpan = document.getElementById('completed-tasks');
    const clearCompletedBtn = document.getElementById('clear-completed');

    // State
    let todos = JSON.parse(localStorage.getItem('infinity_todos')) || [];

    // Initialize
    renderTodos();
    updateStats();

    // Events
    todoForm.addEventListener('submit', addTodo);
    clearCompletedBtn.addEventListener('click', clearCompleted);

    // Functions
    function saveTodos() {
        localStorage.setItem('infinity_todos', JSON.stringify(todos));
        updateStats();
    }

    function addTodo(e) {
        e.preventDefault();
        const text = todoInput.value.trim();
        if (!text) return;

        const newTodo = {
            id: Date.now().toString(),
            text,
            completed: false
        };

        todos.unshift(newTodo); // Add to top
        saveTodos();
        
        todoInput.value = '';
        renderTodos();
    }

    function toggleTodo(id) {
        todos = todos.map(todo => {
            if (todo.id === id) {
                return { ...todo, completed: !todo.completed };
            }
            return todo;
        });
        saveTodos();
        renderTodos();
    }

    function deleteTodo(id, element) {
        element.style.animation = 'fadeOut 0.3s ease-out forwards';
        
        setTimeout(() => {
            todos = todos.filter(todo => todo.id !== id);
            saveTodos();
            renderTodos();
        }, 300);
    }

    function editTodo(id, currentText, taskContentElement) {
        // Create input field
        const input = document.createElement('input');
        input.type = 'text';
        input.value = currentText;
        input.className = 'edit-input';
        
        // Replace span with input
        taskContentElement.replaceWith(input);
        input.focus();

        const saveEdit = () => {
            const newText = input.value.trim();
            if (newText) {
                todos = todos.map(todo => {
                    if (todo.id === id) {
                        return { ...todo, text: newText };
                    }
                    return todo;
                });
                saveTodos();
            } else {
                // If empty, delete it
                todos = todos.filter(todo => todo.id !== id);
                saveTodos();
            }
            renderTodos();
        };

        // Save on enter or blur
        input.addEventListener('blur', saveEdit);
        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                input.blur();
            }
        });
    }

    function clearCompleted() {
        const completedElements = document.querySelectorAll('.todo-item.completed');
        
        // Animate out
        completedElements.forEach(el => {
            el.style.animation = 'fadeOut 0.3s ease-out forwards';
        });

        setTimeout(() => {
            todos = todos.filter(todo => !todo.completed);
            saveTodos();
            renderTodos();
        }, 300);
    }

    function updateStats() {
        const total = todos.length;
        const completed = todos.filter(t => t.completed).length;
        
        totalTasksSpan.textContent = total;
        completedTasksSpan.textContent = completed;
    }

    function renderTodos() {
        todoList.innerHTML = '';
        
        todos.forEach(todo => {
            const li = document.createElement('li');
            li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
            li.dataset.id = todo.id;

            // Checkbox
            const checkboxLabel = document.createElement('label');
            checkboxLabel.className = 'checkbox-container';
            
            const checkbox = document.createElement('input');
            checkbox.type = 'checkbox';
            checkbox.checked = todo.completed;
            checkbox.addEventListener('change', () => toggleTodo(todo.id));
            
            const checkmark = document.createElement('span');
            checkmark.className = 'checkmark';
            
            checkboxLabel.appendChild(checkbox);
            checkboxLabel.appendChild(checkmark);

            // Task Content
            const taskContent = document.createElement('span');
            taskContent.className = 'task-content';
            taskContent.textContent = todo.text;
            taskContent.addEventListener('dblclick', () => editTodo(todo.id, todo.text, taskContent));

            // Actions
            const actionsDiv = document.createElement('div');
            actionsDiv.className = 'task-actions';

            const editBtn = document.createElement('button');
            editBtn.className = 'icon-btn';
            editBtn.setAttribute('aria-label', 'Edit task');
            editBtn.innerHTML = `
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                </svg>
            `;
            editBtn.addEventListener('click', () => editTodo(todo.id, todo.text, taskContent));

            const deleteBtn = document.createElement('button');
            deleteBtn.className = 'icon-btn delete';
            deleteBtn.setAttribute('aria-label', 'Delete task');
            deleteBtn.innerHTML = `
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <polyline points="3 6 5 6 21 6"></polyline>
                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                    <line x1="10" y1="11" x2="10" y2="17"></line>
                    <line x1="14" y1="11" x2="14" y2="17"></line>
                </svg>
            `;
            deleteBtn.addEventListener('click', () => deleteTodo(todo.id, li));

            actionsDiv.appendChild(editBtn);
            actionsDiv.appendChild(deleteBtn);

            // Assemble
            li.appendChild(checkboxLabel);
            li.appendChild(taskContent);
            li.appendChild(actionsDiv);

            todoList.appendChild(li);
        });
    }
});
