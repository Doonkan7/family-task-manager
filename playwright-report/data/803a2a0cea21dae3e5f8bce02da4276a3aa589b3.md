# Page snapshot

```yaml
- generic [ref=e4]:
  - generic [ref=e5]:
    - heading "Вход" [level=1] [ref=e6]
    - paragraph [ref=e7]: Добро пожаловать обратно!
  - generic [ref=e8]:
    - generic [ref=e9]:
      - generic [ref=e10]: EMAIL
      - generic [ref=e11]:
        - generic [ref=e12]: ✉️
        - textbox "EMAIL" [ref=e13]: parent@example.com
    - generic [ref=e14]:
      - generic [ref=e15]: ПАРОЛЬ
      - generic [ref=e16]:
        - img [ref=e17]
        - textbox "ПАРОЛЬ" [ref=e19]: password123
        - button "Показать пароль" [ref=e20]:
          - img [ref=e21]
    - button "ВОЙТИ" [active] [ref=e23]:
      - generic [ref=e24]:
        - img [ref=e25]
        - generic [ref=e27]: ВОЙТИ
  - generic [ref=e28]: "Ошибка: Auth session or user missing"
  - generic [ref=e29]:
    - button "Забыли пароль?" [ref=e30]
    - button "Нет аккаунта? Зарегистрируйтесь" [ref=e31]
```