import { api } from '../lib/api'
import { event } from '../config'
import { ButtonLink } from '../components/Button'
import ErrorMessage from '../components/ErrorMessage'
import Footer from '../components/Footer'
import StatusPanel from '../components/StatusPanel'
import TopBar from '../components/TopBar'
import { useRegistration } from './useRegistration'

export default function Status() {
  const { reg, setReg, error, id, token, payHref } = useRegistration()

  return (
    <>
      <TopBar />
      <main id="main" className="status-page">
        <div className="container status-page__inner">
          {error ? (
            <div className="stack-24">
              <ErrorMessage form message={error} />
              <ButtonLink href="/register" variant="secondary">
                Go to Register
              </ButtonLink>
            </div>
          ) : !reg ? (
            <p className="t-body" aria-busy="true">
              Loading your status…
            </p>
          ) : (
            <StatusPanel
              reg={reg}
              payHref={payHref}
              onResend={async (txn) => setReg(await api.sendPayment(id, token, txn, event.price))}
            />
          )}
        </div>
      </main>
      <Footer />
    </>
  )
}
