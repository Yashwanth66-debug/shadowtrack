import { useEffect, useMemo, useState } from 'react';

type ActivityType = 'productive' | 'neutral' | 'unproductive';

interface SubActivity {
  title: string;
  minutes: number;
}

interface Activity {
  task: string;
  type: ActivityType;
  subTasks: SubActivity[];
}

interface Habit {
  name: string;
  done: boolean;
}

interface Todo {
  task: string;
  priority: 'important' | 'not important';
  completed: boolean;
}

interface Reminder {
  title: string;
  time: string;
  type: string;
  enabled: boolean;
  repeat: 'Hourly' | 'Daily' | 'Weekly';
}

interface User {
  username: string;
  password: string;
}

interface DailyHistory {
  date: string;
  productivity: number;
  activities: Record<string, Activity>;
  todos: Todo[];
  habits: Habit[];
}

const AUTH_USERNAME = 'Icy__Minded';
const AUTH_PASSWORD = 'Yash@1207';

const HOURS = [
  '5 AM',
  '6 AM',
  '7 AM',
  '8 AM',
  '9 AM',
  '10 AM',
  '11 AM',
  '12 PM',
  '1 PM',
  '2 PM',
  '3 PM',
  '4 PM',
  '5 PM',
  '6 PM',
  '7 PM',
  '8 PM',
  '9 PM',
  '10 PM',
  '11 PM',
];

const INITIAL_REMINDERS: Reminder[] = [
  {
    title: 'Fill Hourly Tracker',
    time: 'Every Hour',
    type: 'Hourly Focus Reminder',
    enabled: true,
    repeat: 'Hourly',
  },
];

export default function AnimeProductivityTracker() {
  const formattedDate = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const [activityData, setActivityData] = useState<Record<string, Activity>>({});
  const [habitItems, setHabitItems] = useState<Habit[]>([]);
  const [todoItems, setTodoItems] = useState<Todo[]>([]);
  const [reminders, setReminders] = useState<Reminder[]>(INITIAL_REMINDERS);
  const [history, setHistory] = useState<DailyHistory[]>([]);
  const [expandedHistory, setExpandedHistory] = useState<number | null>(null);

  const [activityHour, setActivityHour] = useState('5 AM');
  const [activityTask, setActivityTask] = useState('');
  const [activityType, setActivityType] = useState<ActivityType>('productive');
  const [subTaskTitle, setSubTaskTitle] = useState('');
  const [subTaskMinutes, setSubTaskMinutes] = useState(25);

  const [newHabit, setNewHabit] = useState('');

  const [newTask, setNewTask] = useState('');
  const [newPriority] = useState<'important' | 'not important'>('important');

  const [reminderTitle, setReminderTitle] = useState('');
  const [reminderTime, setReminderTime] = useState('');
  const [reminderRepeat, setReminderRepeat] = useState<'Hourly' | 'Daily' | 'Weekly'>('Daily');

  useEffect(() => {
    const savedUser = localStorage.getItem('shadow-user');
    const savedHistory = localStorage.getItem('shadow-history');

    if (savedUser) {
      setCurrentUser(JSON.parse(savedUser));
    }

    if (savedHistory) {
      const parsed = JSON.parse(savedHistory);

      const safeHistory = parsed.map((item: DailyHistory) => ({
        ...item,
        todos: Array.isArray(item.todos) ? item.todos : [],
        habits: Array.isArray(item.habits) ? item.habits : [],
      }));

      setHistory(safeHistory);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('shadow-history', JSON.stringify(history));
  }, [history]);

  useEffect(() => {
    if ('Notification' in window) {
      Notification.requestPermission();
    }
  }, []);

  const sendBrowserNotification = (title: string, body: string) => {
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification(title, {
        body,
      });
    }
  };

  const productivity = useMemo(() => {
    const productive = Object.values(activityData).filter(
      (item) => item.type === 'productive'
    ).length;

    const total = Object.keys(activityData).length;

    return total ? Math.round((productive / total) * 100) : 0;
  }, [activityData]);

  const handleLogin = () => {
    if (
      username === AUTH_USERNAME &&
      password === AUTH_PASSWORD
    ) {
      const user = { username, password };
      localStorage.setItem('shadow-user', JSON.stringify(user));
      setCurrentUser(user);
    } else {
      alert('Invalid credentials');
    }
  };

  const logout = () => {
    localStorage.removeItem('shadow-user');
    setCurrentUser(null);
  };

  const addActivity = () => {
    if (!activityTask.trim()) {
      return;
    }

    const subTasks: SubActivity[] = subTaskTitle
      ? [{ title: subTaskTitle, minutes: subTaskMinutes }]
      : [];

    setActivityData((prev) => ({
      ...prev,
      [activityHour]: {
        task: activityTask,
        type: activityType,
        subTasks,
      },
    }));

    setActivityTask('');
    setSubTaskTitle('');
    setSubTaskMinutes(25);
  };

  const addHabit = () => {
    if (!newHabit.trim()) {
      return;
    }

    setHabitItems((prev) => [
      {
        name: newHabit,
        done: false,
      },
      ...prev,
    ]);

    setNewHabit('');
  };

  const toggleHabit = (index: number) => {
    setHabitItems((prev) =>
      prev.map((habit, i) =>
        i === index ? { ...habit, done: !habit.done } : habit
      )
    );
  };

  const addTodo = () => {
    if (!newTask.trim()) {
      return;
    }

    setTodoItems((prev) => [
      {
        task: newTask,
        priority: newPriority,
        completed: false,
      },
      ...prev,
    ]);

    setNewTask('');
  };

  const addReminder = () => {
    if (!reminderTitle || !reminderTime) {
      return;
    }

    setReminders((prev) => [
      {
        title: reminderTitle,
        time: reminderTime,
        type: 'Focus Reminder',
        enabled: true,
        repeat: reminderRepeat,
      },
      ...prev,
    ]);

    sendBrowserNotification('Reminder Created', reminderTitle);

    setReminderTitle('');
    setReminderTime('');
  };

  const saveCurrentDay = () => {
    const today = new Date().toLocaleDateString();

    const entry: DailyHistory = {
      date: today,
      productivity,
      activities: activityData,
      todos: todoItems,
      habits: habitItems,
    };

    setHistory((prev) => [entry, ...prev]);
  };

  const toggleTodo = (index: number) => {
    setTodoItems((prev) =>
      prev.map((todo, i) =>
        i === index ? { ...todo, completed: !todo.completed } : todo
      )
    );
  };

  const toggleReminder = (index: number) => {
    setReminders((prev) =>
      prev.map((reminder, i) =>
        i === index
          ? { ...reminder, enabled: !reminder.enabled }
          : reminder
      )
    );
  };

  const getColor = (type: ActivityType) => {
    if (type === 'productive') {
      return 'border-green-500 bg-green-500/10';
    }

    if (type === 'unproductive') {
      return 'border-red-500 bg-red-500/10';
    }

    return 'border-yellow-500 bg-yellow-500/10';
  };

  if (!currentUser) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-black p-6 text-white">
        <div className="w-full max-w-md rounded-3xl bg-zinc-950 p-8">
          <h1 className="mb-6 text-center text-5xl font-bold text-purple-400">
            ShadowTrack
          </h1>

          <div className="space-y-4">
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Username"
              className="w-full rounded-xl bg-zinc-800 p-4"
            />

            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              className="w-full rounded-xl bg-zinc-800 p-4"
            />

            <button
              onClick={handleLogin}
              className="w-full rounded-xl bg-purple-600 p-4"
            >
              Enter ShadowTrack
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-zinc-900 to-purple-950 p-6 text-white">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="mb-4 inline-flex rounded-2xl border border-purple-500/20 bg-black/30 px-4 py-2 text-sm text-purple-300">
              {formattedDate}
            </div>

            <h1 className="text-5xl font-bold text-purple-400">
              ShadowTrack
            </h1>
          </div>

          <div className="flex gap-3">
            <button
              onClick={saveCurrentDay}
              className="rounded-xl bg-green-600 px-4 py-2"
            >
              Save Day
            </button>

            <button
              onClick={logout}
              className="rounded-xl bg-red-600 px-4 py-2"
            >
              Logout
            </button>
          </div>
        </div>

        <div className="mb-6 rounded-3xl border border-purple-500/20 bg-zinc-950 p-6">
          <p className="text-sm text-zinc-400">Productivity</p>
          <p className="text-5xl font-bold text-purple-400">
            {productivity}%
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <div className="rounded-3xl bg-zinc-950 p-5">
              <h2 className="mb-4 text-2xl font-semibold text-purple-300">
                Hourly Tracker
              </h2>

              <div className="mb-6 grid grid-cols-1 gap-3 md:grid-cols-6">
                <select
                  value={activityHour}
                  onChange={(e) => setActivityHour(e.target.value)}
                  className="rounded-xl bg-zinc-800 p-3"
                >
                  {HOURS.map((hour) => (
                    <option key={hour}>{hour}</option>
                  ))}
                </select>

                <input
                  value={activityTask}
                  onChange={(e) => setActivityTask(e.target.value)}
                  placeholder="Main activity"
                  className="rounded-xl bg-zinc-800 p-3"
                />

                <select
                  value={activityType}
                  onChange={(e) => setActivityType(e.target.value as ActivityType)}
                  className="rounded-xl bg-zinc-800 p-3"
                >
                  <option value="productive">Productive</option>
                  <option value="neutral">Neutral</option>
                  <option value="unproductive">Unproductive</option>
                </select>

                <input
                  value={subTaskTitle}
                  onChange={(e) => setSubTaskTitle(e.target.value)}
                  placeholder="Sub activity"
                  className="rounded-xl bg-zinc-800 p-3"
                />

                <input
                  type="number"
                  value={subTaskMinutes}
                  onChange={(e) => setSubTaskMinutes(Number(e.target.value))}
                  className="rounded-xl bg-zinc-800 p-3"
                />

                <button
                  onClick={addActivity}
                  className="rounded-xl bg-purple-600 p-3"
                >
                  Add
                </button>
              </div>

              <div className="space-y-3">
                {HOURS.map((hour) => {
                  const entry = activityData[hour];

                  return (
                    <div
                      key={hour}
                      className={`rounded-2xl border p-4 ${
                        entry
                          ? getColor(entry.type)
                          : 'border-zinc-800 bg-zinc-900'
                      }`}
                    >
                      <p className="text-sm text-zinc-400">{hour}</p>

                      {entry ? (
                        <>
                          <p className="text-lg font-semibold">
                            {entry.task}
                          </p>

                          {entry.subTasks.length > 0 && (
                            <div className="mt-3 flex flex-wrap gap-2">
                              {entry.subTasks.map((subTask, index) => (
                                <div
                                  key={`${subTask.title}-${index}`}
                                  className="rounded-xl bg-black/30 px-3 py-2 text-xs"
                                >
                                  {subTask.title} - {subTask.minutes} mins
                                </div>
                              ))}
                            </div>
                          )}
                        </>
                      ) : (
                        <p className="text-zinc-500">No activity added</p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="rounded-3xl bg-zinc-950 p-5">
              <h2 className="mb-4 text-2xl font-semibold text-pink-300">
                Habit Tracker
              </h2>

              <div className="mb-4 flex gap-3">
                <input
                  value={newHabit}
                  onChange={(e) => setNewHabit(e.target.value)}
                  placeholder="Add habit"
                  className="flex-1 rounded-xl bg-zinc-800 p-3"
                />

                <button
                  onClick={addHabit}
                  className="rounded-xl bg-pink-600 px-4"
                >
                  Add
                </button>
              </div>

              <div className="space-y-3">
                {habitItems.length === 0 ? (
                  <p className="text-zinc-500">No habits added</p>
                ) : (
                  habitItems.map((habit, index) => (
                    <div
                      key={`${habit.name}-${index}`}
                      className="rounded-2xl bg-zinc-900 p-4"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <input
                            type="checkbox"
                            checked={habit.done}
                            onChange={() => toggleHabit(index)}
                          />

                          <p>{habit.name}</p>
                        </div>

                        <span
                          className={`rounded-full px-3 py-1 text-xs ${
                            habit.done
                              ? 'bg-green-500/20 text-green-300'
                              : 'bg-red-500/20 text-red-300'
                          }`}
                        >
                          {habit.done ? 'Completed' : 'Pending'}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="rounded-3xl bg-zinc-950 p-5">
              <h2 className="mb-4 text-2xl font-semibold text-purple-300">
                To-Do Tasks
              </h2>

              <div className="mb-4 flex gap-3">
                <input
                  value={newTask}
                  onChange={(e) => setNewTask(e.target.value)}
                  placeholder="Add task"
                  className="flex-1 rounded-xl bg-zinc-800 p-3"
                />

                <button
                  onClick={addTodo}
                  className="rounded-xl bg-purple-600 px-4"
                >
                  Add
                </button>
              </div>

              <div className="space-y-3">
                {todoItems.map((todo, index) => (
                  <div
                    key={`${todo.task}-${index}`}
                    className="rounded-2xl bg-zinc-900 p-4"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <input
                          type="checkbox"
                          checked={todo.completed}
                          onChange={() => toggleTodo(index)}
                        />

                        <p>{todo.task}</p>
                      </div>

                      <span className="text-xs text-zinc-500">
                        {todo.priority}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="rounded-3xl bg-zinc-950 p-5">
              <h2 className="mb-4 text-2xl font-semibold text-cyan-300">
                Previous Days
              </h2>

              {history.length === 0 ? (
                <p className="text-zinc-500">No previous records saved yet.</p>
              ) : (
                <div className="space-y-3">
                  {history.map((day, index) => (
                    <div
                      key={`${day.date}-${index}`}
                      className="rounded-2xl bg-zinc-900 p-4"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-semibold text-cyan-300">
                            {day.date}
                          </p>

                          <p className="text-sm text-zinc-500">
                            Productivity: {day.productivity}%
                          </p>
                        </div>

                        <button
                          onClick={() =>
                            setExpandedHistory(
                              expandedHistory === index ? null : index
                            )
                          }
                          className="rounded-xl bg-cyan-600 px-3 py-2 text-sm"
                        >
                          {expandedHistory === index ? 'Hide' : 'View'}
                        </button>
                      </div>

                      {expandedHistory === index && (
                        <div className="mt-4 space-y-4">
                          <div>
                            <h3 className="mb-2 text-sm text-purple-300">
                              Activities
                            </h3>

                            <div className="space-y-2">
                              {Object.entries(day.activities).map(([hour, activity]) => (
                                <div
                                  key={hour}
                                  className="rounded-xl bg-black/30 p-3"
                                >
                                  <p className="font-semibold">{hour}</p>
                                  <p>{activity.task}</p>
                                </div>
                              ))}
                            </div>
                          </div>

                          <div>
                            <h3 className="mb-2 text-sm text-green-300">
                              Saved Tasks
                            </h3>

                            {(day.todos || []).length > 0 ? (
                              <div className="space-y-2">
                                {(day.todos || []).map((todo, todoIndex) => (
                                  <div
                                    key={`${todo.task}-${todoIndex}`}
                                    className="rounded-xl bg-black/30 p-3"
                                  >
                                    {todo.task}
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <p className="text-xs text-zinc-500">
                                No tasks saved
                              </p>
                            )}
                          </div>

                          <div>
                            <h3 className="mb-2 text-sm text-pink-300">
                              Habit Progress
                            </h3>

                            {(day.habits || []).length > 0 ? (
                              <div className="space-y-2">
                                {(day.habits || []).map((habit, habitIndex) => (
                                  <div
                                    key={`${habit.name}-${habitIndex}`}
                                    className="rounded-xl bg-black/30 p-3"
                                  >
                                    {habit.name}
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <p className="text-xs text-zinc-500">
                                No habits saved
                              </p>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-3xl bg-zinc-950 p-5">
              <h2 className="mb-4 text-2xl font-semibold text-purple-300">
                Smart Reminders
              </h2>

              <div className="space-y-3">
                <input
                  value={reminderTitle}
                  onChange={(e) => setReminderTitle(e.target.value)}
                  placeholder="Reminder title"
                  className="w-full rounded-xl bg-zinc-800 p-3"
                />

                <input
                  value={reminderTime}
                  onChange={(e) => setReminderTime(e.target.value)}
                  placeholder="Ex: 8:00 PM"
                  className="w-full rounded-xl bg-zinc-800 p-3"
                />

                <select
                  value={reminderRepeat}
                  onChange={(e) =>
                    setReminderRepeat(
                      e.target.value as 'Hourly' | 'Daily' | 'Weekly'
                    )
                  }
                  className="w-full rounded-xl bg-zinc-800 p-3"
                >
                  <option value="Hourly">Hourly</option>
                  <option value="Daily">Daily</option>
                  <option value="Weekly">Weekly</option>
                </select>

                <button
                  onClick={addReminder}
                  className="rounded-2xl bg-gradient-to-r from-purple-600 to-pink-600 p-3 font-semibold"
                >
                  Create Reminder
                </button>
              </div>

              <div className="mt-5 space-y-3">
                {reminders.map((reminder, index) => (
                  <div
                    key={`${reminder.title}-${index}`}
                    className="rounded-2xl bg-zinc-900 p-4"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p>{reminder.title}</p>
                        <p className="text-xs text-zinc-500">
                          {reminder.time}
                        </p>
                      </div>

                      <button
                        onClick={() => toggleReminder(index)}
                        className={`rounded-full px-3 py-1 text-xs ${
                          reminder.enabled
                            ? 'bg-green-600'
                            : 'bg-zinc-700'
                        }`}
                      >
                        {reminder.enabled ? 'ON' : 'OFF'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
