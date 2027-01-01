import { CATALOG } from '../../economy/catalog'
import { balance } from '../../economy/wallet'
import { Page } from '../bits'
import { Icon } from '../Icon'
import { Avatar } from '../scenes/Person'
import { Scene } from '../scenes/Scene'
import { buyItem, changeSettings, useGame } from '../store'

export function Decor({ onBack, onLook }: { onBack: () => void; onLook: () => void }) {
  const g = useGame()
  const total = balance(g.wallet).total
  return (
    <Page title="Style" onBack={onBack} aside={<span className="purse"><Icon name="ticket" size={18} /> {total} tickets</span>}>
      <section className="card look-card"><Avatar look={g.settings.look} face="happy" size={84} /><div><h2>Your look</h2><p>Hair, clothes, and glasses are always free.</p></div><button className="secondary" onClick={onLook}>Change</button></section>
      <h2>Room themes</h2>
      <p className="lead">Earn Golden Tickets from first-time milestones, achievements, and recruiter challenges. Each room gives you a bonus while you live in it. A new one starts to work the next morning. Daily couches ignore it, so everyone plays the same day.</p>
      <div className="decor">
        {CATALOG.filter((i) => i.kind === 'theme').map((i) => {
          const owned = i.price === 0 || g.wallet.owned.includes(i.id)
          const on = g.settings.theme === i.id
          return (
            <article key={i.id} className={on ? 'on' : ''}>
              <div className="decor-scene"><Scene place="flat" time="day" theme={i.theme!} mood="happy" look={g.settings.look} item="mug" trophies={2} still /></div>
              <div className="decor-text"><h2>{i.name}</h2><p>{i.text}</p><p className="room-perk">{i.perk}</p>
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
