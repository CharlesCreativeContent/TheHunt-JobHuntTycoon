import { CATALOG } from '../../economy/catalog'
import { balance } from '../../economy/wallet'
import { Page } from '../bits'
import { Icon } from '../Icon'
import { Scene } from '../scenes/Scene'
import { buyItem, changeSettings, useGame } from '../store'

export function Decor({ onBack }: { onBack: () => void }) {
  const g = useGame()
  const total = balance(g.wallet).total
  return (
    <Page title="Decor" onBack={onBack} aside={<span className="purse"><Icon name="ticket" size={18} /> {total} tickets</span>}>
      <p className="lead">Earn Golden Tickets from first-time milestones and recruiter challenges. Decor changes how home looks, never your odds.</p>
      <div className="decor">
        {CATALOG.filter((i) => i.kind === 'theme').map((i) => {
          const owned = i.price === 0 || g.wallet.owned.includes(i.id)
          const on = g.settings.theme === i.id
          return (
            <article key={i.id} className={on ? 'on' : ''}>
              <div className="decor-scene"><Scene place="flat" time="day" theme={i.theme!} mood="happy" /></div>
              <div className="decor-text"><h2>{i.name}</h2><p>{i.text}</p>
                {owned ? <button className="secondary" disabled={on} onClick={() => changeSettings({ theme: i.id })}>{on ? 'In use' : 'Use this'}</button>
                  : <button className="primary" disabled={total < i.price} onClick={() => buyItem(i.id)}>{i.price} tickets</button>}
              </div>
            </article>
          )
        })}
      </div>
    </Page>
  )
}
