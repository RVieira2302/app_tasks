function formatDate(dateStr) {
  const date = new Date(dateStr);
  return date.toLocaleString('pt-BR');
}

async function loadTasks() {
  const res = await fetch('/tasks');
  const tasks = await res.json();

  const pendingList = document.getElementById('taskList');
  const completedList = document.getElementById('completedList');
  pendingList.innerHTML = '';
  completedList.innerHTML = '';

  tasks.forEach((t, i) => {
    const li = document.createElement('li');
    const content = document.createElement('div');
    content.className = 'content';

    const span = document.createElement('span');
    span.textContent = t.task;
    if (t.done) span.style.textDecoration = 'line-through';

    const btns = document.createElement('div');

    const completeBtn = document.createElement('button');
    completeBtn.textContent = '✔️';
    completeBtn.className = 'btn-concluir';
    completeBtn.onclick = () => toggleTask(i);

    const deleteBtn = document.createElement('button');
    deleteBtn.textContent = '🗑️';
    deleteBtn.className = 'btn-excluir';
    deleteBtn.onclick = () => deleteTask(i);

    btns.appendChild(completeBtn);
    btns.appendChild(deleteBtn);

    content.appendChild(span);
    content.appendChild(btns);
    li.appendChild(content);

    const timestamp = document.createElement('div');
    timestamp.className = 'timestamp';
    timestamp.textContent = t.done
      ? `Concluída em: ${formatDate(t.completed_at)}`
      : `Criada em: ${formatDate(t.created_at)}`;
    li.appendChild(timestamp);

    if (t.done) {
      completedList.appendChild(li);
    } else {
      pendingList.appendChild(li);
    }
  });
}

async function addTask() {
  const input = document.getElementById('taskInput');
  const task = input.value.trim();
  if (!task) return;

  await fetch('/add', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ task })
  });

  input.value = '';
  loadTasks();
}

async function toggleTask(index) {
  await fetch(`/toggle/${index}`, { method: 'POST' });
  loadTasks();
}

async function deleteTask(index) {
  await fetch(`/delete/${index}`, { method: 'POST' });
  loadTasks();
}

window.onload = loadTasks;
