import { createContext, useContext, useState, useEffect } from 'react'
import en from '../locales/en'
import zh from '../locales/zh'

const LocaleContext = createContext({ locale: 'en', t: en })

export function LocaleProvider({ children }) {
  const [locale, setLocale] = useState('en')

  useEffect(() => {
    const lang = navigator.language || navigator.languages?.[0] || 'en'
    setLocale(lang.startsWith('zh') ? 'zh' : 'en')
  }, [])

  const t = locale === 'zh' ? zh : en

  return (
    <LocaleContext.Provider value={{ locale, t }}>
      {children}
    </LocaleContext.Provider>
  )
}

export function useLocale() {
  return useContext(LocaleContext)
}
