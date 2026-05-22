import React, { useEffect, useMemo, useState } from 'react';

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

const AUTH_USERNAME = 'Icy__Minded';
const AUTH_PASSWORD = 'Yash@1207';

interface DailyHistory {
  date: string;
  productivity: number;
  activities: Record<string, Activity>;
}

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

const INITIAL_ACTIVITIES: Record<string, Activity> = {
  '7 AM': {
    task: 'Terraform Learning',
    type: 'productive',
    subTasks: [
      { title: 'Terraform Videos', minutes: 35 },
      { title: 'AWS Notes', minutes: 25 },
    ],
  },
  '8 AM': {
    task: 'Instagram Reels',
    type: 'unproductive',
    subTasks: [
      { title: 'Scrolling Reels', minutes: 25 },
      { title: 'Watching YouTube', minutes: 20 },
    ],
  },
};

const INITIAL_HABITS: Habit[] = [
  { name: 'Workout', done: true },
  { name: 'Study', done: false },
  { name: 'Drink Water', done: true },
];

const INITIAL_TODOS: Todo[] = [
  {
    task: 'Complete AWS Project',
    priority: 'important',
    completed: false,
  },
  {
    task: 'Watch Anime',
    priority: 'not important',
    completed: false,
  },
];

const INITIAL_REMINDERS: Reminder[] = [
  {
    title: 'Fill Hourly Tracker',
    time: 'Every Hour',
    type: 'Hourly Focus Reminder',
    enabled: true,
    repeat: 'Hourly',
  },
  {
    title: 'Check Habit Tracker',
    time: '10:00 PM',
    type: 'Night Routine',
    enabled: true,
    repeat: 'Daily',
  },
];

export default function AnimeProductivityTracker() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const [activityData, setActivityData] = useState(INITIAL_ACTIVITIES);
  const [habitItems, setHabitItems] = useState(INITIAL_HABITS);
  const [todoItems, setTodoItems] = useState(INITIAL_TODOS);
  const [reminders, setReminders] = useState(INITIAL_REMINDERS);
  const [history, setHistory] = useState<DailyHistory[]>([]);

  const [activityHour, setActivityHour] = useState('5 AM');
  const [activityTask, setActivityTask] = useState('');
  const [activityType, setActivityType] = useState<ActivityType>('productive');
  const [subTaskTitle, setSubTaskTitle] = useState('');
  const [subTaskMinutes, setSubTaskMinutes] = useState(25);

  const [newTask, setNewTask] = useState('');
  const [newPriority, setNewPriority] = useState<'important' | 'not important'>('important');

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
      setHistory(JSON.parse(savedHistory));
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
    if (
      'Notification' in window &&
      Notification.permission === 'granted'
    ) {
      new Notification(title, {
        body,
        icon: 'https://cdn-icons-png.flaticon.com/512/1827/1827301.png',
      });
    }
  };

  const handleLogin = () => {
    if (!username || !password) {
      alert('Enter username and password');
      return;
    }

    if (
      username !== AUTH_USERNAME ||
      password !== AUTH_PASSWORD
    ) {
      alert('Invalid credentials');
      return;
    }

    const user = { username, password };

    localStorage.setItem('shadow-user', JSON.stringify(user));
    setCurrentUser(user);
  };

  const logout = () => {
    localStorage.removeItem('shadow-user');
    setCurrentUser(null);
  };

  const addActivity = () => {
    if (!activityTask) return;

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

  const addTodo = () => {
    if (!newTask) return;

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

  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();
      const currentHour = now.getHours();
      const currentMinute = now.getMinutes();

      reminders.forEach((reminder) => {
        if (!reminder.enabled) {
          return;
        }

        if (
          reminder.repeat === 'Hourly' &&
          currentMinute === 0
        ) {
          sendBrowserNotification(
            reminder.title,
            'Hourly reminder from ShadowTrack'
          );
        }

        if (
          reminder.repeat === 'Daily' &&
          reminder.time.includes(':')
        ) {
          const cleanedTime = reminder.time
            .replace(' ', '')
            .toUpperCase();

          const splitByColon = cleanedTime.split(':');

          if (splitByColon.length < 2) {
            return;
          }

          let hour = Number(splitByColon[0]);

          const minutePart = splitByColon[1];
          const minute = Number(minutePart.slice(0, 2));
          const period = minutePart.slice(2);

          if (period === 'PM' && hour !== 12) {
            hour += 12;
          }

          if (period === 'AM' && hour === 12) {
            hour = 0;
          }

          if (
            currentHour === hour &&
            currentMinute === minute
          ) {
            sendBrowserNotification(
              reminder.title,
              'Scheduled reminder from ShadowTrack'
            );
          }
        }
      });
    }, 60000);

    return () => clearInterval(interval);
  }, [reminders]);

  const triggerQuickReminder = () => {
    sendBrowserNotification(
      'ShadowTrack Reminder',
      'Update your hourly productivity tracker.'
    );
  };

  const addReminder = () => {
    if (!reminderTitle || !reminderTime) return;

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

    setReminderTitle('');
    setReminderTime('');

    sendBrowserNotification(
      'Reminder Created',
      `${reminderTitle} reminder added successfully`
    );
  };

  const toggleHabit = (index: number) => {
    setHabitItems((prev) =>
      prev.map((habit, i) =>
        i === index ? { ...habit, done: !habit.done } : habit
      )
    );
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

  const saveCurrentDay = () => {
    const today = new Date().toLocaleDateString();

    if (history.some((item) => item.date === today)) return;

    const productive = Object.values(activityData).filter(
      (item) => item.type === 'productive'
    ).length;

    const total = Object.keys(activityData).length;

    const productivity = total
      ? Math.round((productive / total) * 100)
      : 0;

    setHistory((prev) => [
      {
        date: today,
        productivity,
        activities: activityData,
      },
      ...prev,
    ]);
  };

  const productivity = useMemo(() => {
    const productive = Object.values(activityData).filter(
      (item) => item.type === 'productive'
    ).length;

    const total = Object.keys(activityData).length;

    return total ? Math.round((productive / total) * 100) : 0;
  }, [activityData]);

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
        <div className="w-full max-w-md rounded-3xl border border-purple-500/20 bg-zinc-950 p-8">
          <h1 className="mb-6 text-center text-5xl font-bold text-purple-400">
            ShadowTrack
          </h1>

          <div className="space-y-4">
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Username: Icy__Minded"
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
            <h1 className="text-5xl font-bold text-purple-400">
              ShadowTrack
            </h1>

            <p className="mt-2 text-zinc-400">
              Welcome back, {currentUser.username}
            </p>

            <p className="mt-1 text-xs text-zinc-500">
              Notifications enabled for browser reminders
            </p>
          </div>

          <div className="flex items-center gap-4 flex-wrap">
            <button
              onClick={triggerQuickReminder}
              className="rounded-xl bg-cyan-600 px-4 py-2"
            >
              Test Notification
            </button>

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

            <div className="rounded-3xl border border-purple-500 bg-zinc-900 px-6 py-4">
              <p className="text-sm text-zinc-400">Productivity</p>
              <p className="text-4xl font-bold text-purple-400">
                {productivity}%
              </p>
            </div>
          </div>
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

                          <p className="text-sm capitalize text-zinc-400">
                            {entry.type}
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
                    className="rounded-3xl border border-zinc-800 bg-gradient-to-br from-zinc-900 to-black p-4"
                  >
                    <div className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        checked={todo.completed}
                        onChange={() => toggleTodo(index)}
                      />

                      <p>{todo.task}</p>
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
                <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2">
                  {history.map((day, index) => (
                    <div
                      key={`${day.date}-${index}`}
                      className="rounded-2xl border border-cyan-500/20 bg-zinc-900 p-4"
                    >
                      <div className="mb-3 flex items-center justify-between">
                        <p className="font-semibold text-cyan-300">
                          {day.date}
                        </p>

                        <span className="rounded-full bg-cyan-500/20 px-3 py-1 text-sm text-cyan-300">
                          {day.productivity}%
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-3xl bg-zinc-950 p-5">
              <h2 className="mb-4 text-2xl font-semibold text-purple-300">
                Habit Tracker
              </h2>

              <div className="space-y-3">
                {habitItems.map((habit, index) => (
                  <div
                    key={habit.name}
                    className="flex items-center justify-between rounded-2xl bg-zinc-900 p-3"
                  >
                    <span>{habit.name}</span>

                    <button
                      onClick={() => toggleHabit(index)}
                      className="rounded-full border border-zinc-700 px-3 py-1"
                    >
                      {habit.done ? 'Done' : 'Pending'}
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-3xl border border-purple-500/20 bg-zinc-950 p-5">
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-semibold text-purple-300">
                    Smart Reminders
                  </h2>

                  <p className="mt-1 text-sm text-zinc-500">
                    iPhone-style focus reminders
                  </p>
                </div>

                <div className="rounded-full border border-purple-500/20 bg-black/30 px-4 py-2 text-sm text-purple-300">
                  {reminders.filter((item) => item.enabled).length} Active
                </div>
              </div>

              <div className="mb-5 grid grid-cols-1 gap-3 rounded-3xl border border-zinc-800 bg-black/20 p-4">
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
                  className="w-full rounded-2xl bg-gradient-to-r from-purple-600 to-pink-600 p-3 font-semibold"
                >
                  Create Reminder
                </button>
              </div>

              <div className="space-y-4">
                {reminders.map((reminder, index) => (
                  <div
                    key={`${reminder.title}-${index}`}
                    className="rounded-2xl bg-zinc-900 p-4"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="font-semibold text-white">
                          {reminder.title}
                        </p>

                        <div className="mt-2 flex flex-wrap items-center gap-2">
                          <span className="rounded-full bg-purple-500/10 px-3 py-1 text-xs text-purple-300">
                            {reminder.repeat}
                          </span>

                          <span className="rounded-full bg-cyan-500/10 px-3 py-1 text-xs text-cyan-300">
                            {reminder.type}
                          </span>
                        </div>

                        <p className="mt-3 text-sm text-zinc-400">
                          {reminder.time}
                        </p>
                      </div>

                      <button
                        onClick={() => toggleReminder(index)}
                        className={`relative h-7 w-14 rounded-full transition ${
                          reminder.enabled ? 'bg-green-500' : 'bg-zinc-700'
                        }`}
                      >
                        <div
                          className={`absolute top-1 h-5 w-5 rounded-full bg-white transition ${
                            reminder.enabled ? 'left-8' : 'left-1'
                          }`}
                        />
                      </button>
                    </div>

                    <p className="mt-4 text-xs text-zinc-500">
                      {reminder.enabled
                        ? 'Notifications enabled'
                        : 'Notifications paused'}
                    </p>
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
