/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, Trash2, CheckCircle2, Circle, ListFilter, Sparkles } from 'lucide-react';

interface Task {
  id: string;
  text: string;
  completed: boolean;
  createdAt: number;
}

type FilterType = 'all' | 'active' | 'completed';

export default function App() {
  const [tasks, setTasks] = useState<Task[]>(() => {
    try {
      const saved = localStorage.getItem('todo_list_tasks');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [input, setInput] = useState('');
  const [filter, setFilter] = useState<FilterType>('all');
  const [error, setError] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem('todo_list_tasks', JSON.stringify(tasks));
    } catch (e) {
      console.error('Failed to save tasks to local storage:', e);
    }
  }, [tasks]);

  const handleAddTask = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed) {
      setError('Please enter a task.');
      return;
    }

    const newTask: Task = {
      id: Date.now().toString(),
      text: trimmed,
      completed: false,
      createdAt: Date.now(),
    };

    setTasks((prev) => [newTask, ...prev]);
    setInput('');
    setError('');
  };

  const toggleTask = (id: string) => {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id ? { ...task, completed: !task.completed } : task
      )
    );
  };

  const deleteTask = (id: string) => {
    setTasks((prev) => prev.filter((task) => task.id !== id));
  };

  const clearCompleted = () => {
    setTasks((prev) => prev.filter((task) => !task.completed));
  };

  const filteredTasks = tasks.filter((task) => {
    if (filter === 'active') return !task.completed;
    if (filter === 'completed') return task.completed;
    return true;
  });

  const activeCount = tasks.filter((t) => !t.completed).length;

  return (
    <div
      id="todo-app-root"
      className="min-h-screen bg-gradient-to-br from-[#667eea] to-[#764ba2] flex items-center justify-center p-4 sm:p-6"
    >
      <motion.div
        id="todo-card-container"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="w-full max-w-lg bg-white rounded-2xl shadow-2xl p-6 sm:p-8"
      >
        <header id="todo-header" className="mb-6 text-center">
          <h1
            id="todo-title"
            className="text-3xl font-bold text-slate-800 flex items-center justify-center gap-2"
          >
            <span>📝</span> To-Do List
          </h1>
          <p id="todo-subtitle" className="text-slate-500 text-sm mt-1">
            Stay organized and get things done
          </p>
        </header>

        <form id="todo-form" onSubmit={handleAddTask} className="mb-6">
          <div id="todo-input-group" className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <input
                id="taskInput"
                type="text"
                value={input}
                onChange={(e) => {
                  setInput(e.target.value);
                  if (error) setError('');
                }}
                placeholder="Enter a new task..."
                className={`w-full px-4 py-3 text-base text-slate-800 bg-slate-50 border-2 rounded-xl outline-none transition-all duration-200 placeholder:text-slate-400 focus:bg-white focus:border-[#667eea] ${
                  error ? 'border-red-400 focus:border-red-500' : 'border-slate-200'
                }`}
              />
            </div>
            <button
              id="add-task-btn"
              type="submit"
              className="px-6 py-3 bg-[#667eea] hover:bg-[#5266d6] active:scale-95 text-white font-medium rounded-xl transition-all duration-200 flex items-center justify-center gap-2 shadow-md shadow-indigo-200 cursor-pointer"
            >
              <Plus className="w-5 h-5" />
              <span>Add</span>
            </button>
          </div>

          {error && (
            <p id="todo-error-msg" className="text-red-500 text-xs mt-2 px-1 font-medium">
              {error}
            </p>
          )}
        </form>

        {tasks.length > 0 && (
          <div
            id="todo-controls"
            className="flex items-center justify-between pb-4 mb-4 border-b border-slate-100 text-xs sm:text-sm font-medium text-slate-500"
          >
            <div id="todo-count" className="flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-[#667eea]" />
              <span>
                {activeCount} {activeCount === 1 ? 'task' : 'tasks'} remaining
              </span>
            </div>

            <div id="todo-filter-group" className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg">
              {(['all', 'active', 'completed'] as FilterType[]).map((f) => (
                <button
                  key={f}
                  id={`filter-btn-${f}`}
                  type="button"
                  onClick={() => setFilter(f)}
                  className={`px-2.5 py-1 rounded-md capitalize transition-all cursor-pointer ${
                    filter === f
                      ? 'bg-white text-slate-800 shadow-sm font-semibold'
                      : 'hover:text-slate-800 text-slate-500'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>
        )}

        <ul id="taskList" className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
          <AnimatePresence initial={false}>
            {filteredTasks.length === 0 ? (
              <motion.li
                key="empty-state"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="py-10 text-center text-slate-400 font-normal text-sm"
              >
                {tasks.length === 0 ? (
                  <p id="no-tasks-msg">No tasks yet. Add one above to get started!</p>
                ) : (
                  <p id="no-filtered-tasks-msg">No {filter} tasks found.</p>
                )}
              </motion.li>
            ) : (
              filteredTasks.map((task) => (
                <motion.li
                  key={task.id}
                  id={`task-item-${task.id}`}
                  initial={{ opacity: 0, x: -30 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 100, transition: { duration: 0.25 } }}
                  layout
                  className="group bg-slate-50 hover:bg-slate-100/80 hover:translate-x-1 p-3.5 rounded-xl flex items-center justify-between gap-3 border border-slate-100 transition-all duration-200"
                >
                  <label
                    htmlFor={`check-${task.id}`}
                    className="task flex items-center gap-3 flex-1 cursor-pointer select-none min-w-0"
                  >
                    <input
                      id={`check-${task.id}`}
                      type="checkbox"
                      checked={task.completed}
                      onChange={() => toggleTask(task.id)}
                      className="sr-only"
                    />
                    <button
                      type="button"
                      onClick={() => toggleTask(task.id)}
                      className="text-slate-400 group-hover:text-[#667eea] transition-colors focus:outline-none cursor-pointer shrink-0"
                      aria-label={task.completed ? 'Mark incomplete' : 'Mark complete'}
                    >
                      {task.completed ? (
                        <CheckCircle2 className="w-5 h-5 text-[#667eea]" />
                      ) : (
                        <Circle className="w-5 h-5 text-slate-300 group-hover:text-[#667eea]" />
                      )}
                    </button>
                    <span
                      className={`text-slate-800 text-sm break-words transition-all duration-200 ${
                        task.completed ? 'completed line-through text-slate-400' : ''
                      }`}
                    >
                      {task.text}
                    </span>
                  </label>

                  <button
                    id={`delete-btn-${task.id}`}
                    type="button"
                    onClick={() => deleteTask(task.id)}
                    className="delete-btn px-2.5 py-1.5 bg-red-500 hover:bg-red-600 active:scale-95 text-white rounded-lg transition-all duration-200 opacity-90 group-hover:opacity-100 cursor-pointer flex items-center justify-center shrink-0"
                    aria-label="Delete task"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </motion.li>
              ))
            )}
          </AnimatePresence>
        </ul>

        {tasks.some((t) => t.completed) && (
          <div id="clear-completed-container" className="mt-4 text-right">
            <button
              id="clear-completed-btn"
              type="button"
              onClick={clearCompleted}
              className="text-xs text-slate-400 hover:text-red-500 transition-colors font-medium cursor-pointer"
            >
              Clear completed tasks
            </button>
          </div>
        )}
      </motion.div>
    </div>
  );
}

