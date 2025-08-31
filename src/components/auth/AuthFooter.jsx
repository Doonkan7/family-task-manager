/* jshint esversion: 9 */
/* jshint ignore: start */
export default function AuthFooter({ isLogin, onToggle, onForgot }) {
  return (
    <div className="mt-4 text-center space-y-3">
      {isLogin && (
        <button
          type="button"
          onClick={onForgot}
          className="block w-full text-minecraft-blue hover:underline"
        >
          Забыли пароль?
        </button>
      )}

      <button
        type="button"
        onClick={onToggle}
        className="text-minecraft-blue hover:underline"
      >
        {isLogin ? 'Нет аккаунта? Зарегистрируйтесь' : 'Уже есть аккаунт? Войдите'}
      </button>
    </div>
  )
}
