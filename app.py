from flask import Flask, render_template, request, jsonify
import json
import os
from datetime import datetime
import sys
import webbrowser
import threading

BASE_DIR = getattr(sys, '_MEIPASS', os.path.abspath("."))
TASKS_FILE = os.path.join(BASE_DIR, 'tasks.json')
app = Flask(__name__, template_folder=os.path.join(BASE_DIR, 'templates'), static_folder=os.path.join(BASE_DIR, 'static'))
TASKS_FILE = 'tasks.json'

def load_tasks():
    if os.path.exists(TASKS_FILE):
        with open(TASKS_FILE, 'r', encoding='utf-8') as f:
            return json.load(f)
    return []

def save_tasks(tasks):
    with open(TASKS_FILE, 'w', encoding='utf-8') as f:
        json.dump(tasks, f, ensure_ascii=False, indent=2)

tasks = load_tasks()

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/tasks')
def get_tasks():
    return jsonify(tasks)

@app.route('/add', methods=['POST'])
def add_task():
    task = request.json.get('task')
    if task:
        tasks.append({
            'task': task,
            'done': False,
            'created_at': datetime.now().isoformat(),
            'completed_at': None
        })
        save_tasks(tasks)
    return jsonify(tasks)

@app.route('/toggle/<int:index>', methods=['POST'])
def toggle_task(index):
    if 0 <= index < len(tasks):
        tasks[index]['done'] = not tasks[index]['done']
        tasks[index]['completed_at'] = datetime.now().isoformat() if tasks[index]['done'] else None
        save_tasks(tasks)
    return jsonify(tasks)

@app.route('/delete/<int:index>', methods=['POST'])
def delete_task(index):
    if 0 <= index < len(tasks):
        tasks.pop(index)
        save_tasks(tasks)
    return jsonify(tasks)

def open_browser():
    webbrowser.open_new("http://127.0.0.1:5000")

if __name__ == "__main__":
    # Abre o navegador após 1.25 segundos
    threading.Timer(1.25, open_browser).start()
    # Inicia o servidor Flask
    app.run()