// Временная диагностика - добавьте в начало ParentDashboard.jsx
// Удалите после исправления проблемы

console.log('=== ДИАГНОСТИКА ParentDashboard ===');

// 1. Проверим подключение к Supabase
console.log('Supabase client:', !!supabase);

// 2. Проверим аутентификацию
const checkAuth = async () => {
  try {
    const { data: { user }, error } = await supabase.auth.getUser();
    console.log('Auth user:', user);
    console.log('Auth error:', error);
    return { user, error };
  } catch (err) {
    console.error('Auth check failed:', err);
    return { user: null, error: err };
  }
};

// 3. Проверим подключение к базе данных
const checkDatabase = async () => {
  try {
    const { data, error } = await supabase
      .from('families')
      .select('count')
      .limit(1);

    console.log('Database test result:', data);
    console.log('Database test error:', error);
    return { data, error };
  } catch (err) {
    console.error('Database check failed:', err);
    return { data: null, error: err };
  }
};

// Выполним проверки при загрузке компонента
checkAuth().then(result => console.log('Auth result:', result));
checkDatabase().then(result => console.log('Database result:', result));
