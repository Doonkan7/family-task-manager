# Page snapshot

```yaml
- generic [ref=e3]:
  - generic [ref=e4]: "Ошибка: Invalid email or password"
  - generic [ref=e5]:
    - generic [ref=e6]:
      - heading "Вход" [level=1] [ref=e7]
      - paragraph [ref=e8]: Добро пожаловать обратно!
    - generic [ref=e9]:
      - generic [ref=e10]:
        - generic [ref=e11]: EMAIL
        - generic [ref=e12]:
          - generic [ref=e13]: ✉️
          - textbox "EMAIL" [ref=e14]: wrong@example.com
      - generic [ref=e15]:
        - generic [ref=e16]: ПАРОЛЬ
        - generic [ref=e17]:
          - img [ref=e18]
          - textbox "ПАРОЛЬ" [ref=e20]: wrongpassword
          - button "Показать пароль" [ref=e21]:
            - img [ref=e22]
      - button "ВОЙТИ" [ref=e24]:
        - generic [ref=e25]:
          - img [ref=e26]
          - generic [ref=e28]: ВОЙТИ
    - generic [ref=e29]: "Ошибка: Invalid email or password"
    - generic [ref=e30]:
      - button "Забыли пароль?" [ref=e31]
      - button "Нет аккаунта? Зарегистрируйтесь" [ref=e32]
```