// =========================================
// АВТОТЕСТ ДЛЯ ПРОВЕРКИ СИСТЕМЫ
// Family Task Manager
// =========================================
/* jshint esversion: 11, module: true, browser: true, asi: true, devel: true */

import { supabase } from '../lib/supabase'
import React, { useState, useEffect } from 'react'

class SystemAutoTest {
  constructor() {
    this.results = {
      imports: false,
      supabase: false,
      database: false,
      authentication: false,
      profile: false,
      errors: []
    }
  }

  // 1. Проверка импортов
  async testImports() {
    try {
      console.log('🧪 Тест импортов...')

      // Проверяем основные импорты
      const imports = {
        React: typeof React !== 'undefined',
        supabase: !!supabase,
        hooks: typeof useState === 'function' && typeof useEffect === 'function'
      }

      this.results.imports = Object.values(imports).every(v => v)
      console.log('✅ Импорты:', this.results.imports ? 'OK' : 'Проблемы')

      return this.results.imports
    } catch (error) {
      this.results.errors.push(`Импорты: ${error.message}`)
      console.error('❌ Ошибка импортов:', error)
      return false
    }
  }

  // 6. Обеспечиваем dev-аутентификацию, если настроены переменные окружения
  // Используется только в режиме разработки и только если нет активной сессии
  async ensureDevAuth() {
    try {
      // Если установлен флаг отключения системного автотеста/автологина — выходим сразу
      const rawDisable = import.meta && import.meta.env && import.meta.env.VITE_DISABLE_SYSTEM_AUTOTEST
      const disableAuto = typeof rawDisable !== 'undefined' && String(rawDisable).toLowerCase() === 'true'
      if (disableAuto) {
        console.log('ℹ️ ensureDevAuth: автологин отключен флагом VITE_DISABLE_SYSTEM_AUTOTEST')
        return false
      }

      const { data: { user } } = await supabase.auth.getUser()
      if (user) return true

      const isDev = import.meta && import.meta.env && import.meta.env.DEV
      const email = import.meta && import.meta.env && import.meta.env.VITE_DEV_LOGIN_EMAIL
      const password = import.meta && import.meta.env && import.meta.env.VITE_DEV_LOGIN_PASSWORD

      if (!isDev || !email || !password) {
        // Нет автонастроек для входа — пропускаем без ошибки
        return false
      }

      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) {
        this.results.errors.push(`Аутентификация: ${error.message}`)
        return false
      }
      return true
    } catch (error) {
      this.results.errors.push(`Аутентификация: ${error.message}`)
      return false
    }
  }

  // 2. Проверка Supabase
  async testSupabase() {
    try {
      console.log('🧪 Тест Supabase...')

      const { error } = await supabase.auth.getSession()

      this.results.supabase = !error
      console.log('✅ Supabase:', this.results.supabase ? 'OK' : 'Проблемы')

      if (error) {
        this.results.errors.push(`Supabase: ${error.message}`)
      }

      return this.results.supabase
    } catch (error) {
      this.results.errors.push(`Supabase: ${error.message}`)
      console.error('❌ Ошибка Supabase:', error)
      return false
    }
  }

  // 3. Проверка базы данных
  async testDatabase() {
    try {
      console.log('🧪 Тест базы данных...')

      const { error } = await supabase
        .from('families')
        .select('family_id')
        .limit(1)

      this.results.database = !error
      console.log('✅ База данных:', this.results.database ? 'OK' : 'Проблемы')

      if (error) {
        this.results.errors.push(`База данных: ${error.message}`)
        console.error('❌ Ошибка БД:', error)
      }

      return this.results.database
    } catch (error) {
      this.results.errors.push(`База данных: ${error.message}`)
      console.error('❌ Ошибка БД:', error)
      return false
    }
  }

  // 4. Проверка аутентификации
  async testAuthentication() {
    try {
      console.log('🧪 Тест аутентификации...')

      const { data: { user }, error } = await supabase.auth.getUser()

      this.results.authentication = !!user && !error
      console.log('✅ Аутентификация:', this.results.authentication ? 'OK' : 'Проблемы')

      if (error) {
        this.results.errors.push(`Аутентификация: ${error.message}`)
      }

      return this.results.authentication
    } catch (error) {
      this.results.errors.push(`Аутентификация: ${error.message}`)
      console.error('❌ Ошибка аутентификации:', error)
      return false
    }
  }

  // 5. Проверка профиля пользователя
  async testProfile() {
    try {
      console.log('🧪 Тест профиля...')

      const { data: { user } } = await supabase.auth.getUser()

      if (!user) {
        this.results.errors.push('Профиль: Пользователь не аутентифицирован')
        return false
      }

      // Пытаемся получить профиль (без 406 на пустой результат)
      const { data: profile, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', user.id)
        .maybeSingle()

      if (error && error.message) {
        // Не критично, попробуем создать профиль ниже
        console.warn('testProfile: select profile warning:', error)
      }

      let effectiveProfile = profile

      // Если профиль отсутствует — создаём минимальный
      if (!effectiveProfile) {
        const role = (user.user_metadata && user.user_metadata.role) || 'parent'
        const { data: inserted, error: insErr } = await supabase
          .from('users')
          .insert([
            {
              id: user.id,
              email: user.email,
              phone: null,
              role: role,
              verified: true,
              family_id: null,
            },
          ])
          .select('*')
          .single()

        if (insErr) {
          this.results.profile = false
          this.results.errors.push(`Профиль: ${insErr.message}`)
          console.error('❌ Ошибка профиля (insert):', insErr)
          console.log('✅ Профиль:', 'Проблемы')
          return false
        }
        effectiveProfile = inserted
      }

      this.results.profile = !!effectiveProfile
      console.log('✅ Профиль:', this.results.profile ? 'OK' : 'Проблемы')

      return this.results.profile
    } catch (error) {
      this.results.errors.push(`Профиль: ${error.message}`)
      console.error('❌ Ошибка профиля:', error)
      return false
    }
  }

  // Запуск всех тестов
  async runAllTests() {
    console.log('🚀 === ЗАПУСК АВТОТЕСТОВ СИСТЕМЫ ===')

    try {
      // Запускаем тесты последовательно
      await this.testImports()
      await this.testSupabase()
      await this.testDatabase()
      // Пытаемся войти автоматически в DEV при наличии переменных окружения
      await this.ensureDevAuth()
      await this.testAuthentication()
      await this.testProfile()

      // Итоговый отчет
      console.log('\n📊 === РЕЗУЛЬТАТЫ АВТОТЕСТОВ ===')
      console.log('Импорты:', this.results.imports ? '✅' : '❌')
      console.log('Supabase:', this.results.supabase ? '✅' : '❌')
      console.log('База данных:', this.results.database ? '✅' : '❌')
      console.log('Аутентификация:', this.results.authentication ? '✅' : '❌')
      console.log('Профиль:', this.results.profile ? '✅' : '❌')

      const allPassed = Object.values(this.results).every(v => v === true || Array.isArray(v))
      console.log('\n🎯 ОБЩИЙ РЕЗУЛЬТАТ:', allPassed ? '✅ ВСЕ ТЕСТЫ ПРОЙДЕНЫ' : '❌ ОБНАРУЖЕНЫ ПРОБЛЕМЫ')

      if (this.results.errors.length > 0) {
        console.log('\n⚠️ СПИСОК ОШИБОК:')
        this.results.errors.forEach((error, index) => {
          console.log(`${index + 1}. ${error}`)
        })
      }

      return this.results

    } catch (error) {
      console.error('❌ Критическая ошибка автотестов:', error)
      return { success: false, error: error.message }
    }
  }

  // Получить результаты
  getResults() {
    return this.results
  }
}

// Экспортируем для использования
export default SystemAutoTest

// Автоматический запуск при импорте
if (typeof window !== 'undefined') {
  // Не запускаем автотесты при импорте, если включен флаг отключения
  const rawDisable = import.meta && import.meta.env && import.meta.env.VITE_DISABLE_SYSTEM_AUTOTEST
  const disableAuto = typeof rawDisable !== 'undefined' && String(rawDisable).toLowerCase() === 'true'
  if (!disableAuto) {
    const autoTest = new SystemAutoTest()
    autoTest.runAllTests()
  } else {
    console.log('ℹ️ SystemAutoTest: автоматический запуск отключен флагом VITE_DISABLE_SYSTEM_AUTOTEST')
  }
}
