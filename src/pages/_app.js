import { LocaleProvider } from '../context/LocaleContext'
import '../styles/globals.css'

export default function App({ Component, pageProps }) {
  return (
    <LocaleProvider>
      <Component {...pageProps} />
    </LocaleProvider>
  )
}
