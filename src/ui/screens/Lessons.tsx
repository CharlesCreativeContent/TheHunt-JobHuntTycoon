import { LESSON, LESSONS } from '../../content'
import { lessonStatus } from '../../engine'
import { Page } from '../bits'
import { buyLesson, useGame } from '../store'

const BRANCH = { mind: 'Head', hustle: 'Hustle', people: 'People', climb: 'The climb' } as const
export function Lessons({ suggest, onBack, onNext }: { suggest: string | null; onBack: () => void; onNext: () => void }) {
  const { meta, run } = useGame()
  return (
    <Page title="Life Lessons" onBack={onBack} aside={<span className="purse">{meta.xp} Experience</span>}>
      <p className="lead">{meta.runs ? `You keep these for good. They apply from the next couch on.${suggest ? ` "${LESSON[suggest].name}" would have helped most last time.` : ''}` : 'Finish a run to earn Experience. What you learn here stays with you for good.'}</p>
      {(Object.keys(BRANCH) as (keyof typeof BRANCH)[]).map((b) => (
        <section key={b}>
          <h2>{BRANCH[b]}</h2>
          {b === 'climb' && <p className="fine">For life after the couch. These start to matter once you have your own front door.</p>}
          <div className="lessons">
            {LESSONS.filter((l) => l.branch === b).map((l) => {
              const s = lessonStatus(meta, l.id)
              return (
                <button key={l.id} className={`lesson${s.maxed ? ' done' : ''}${suggest === l.id && !s.maxed ? ' suggested' : ''}`} disabled={!s.canBuy} onClick={() => buyLesson(l.id)}>
                  <b>{l.name}</b>{suggest === l.id && !s.maxed && <em>Would have helped</em>}<span>{l.text}</span>
                  <small><span className="ranks">{l.costs.map((_, i) => <i key={i} className={i < s.rank ? 'on' : ''} />)}</span>{s.maxed ? 'Learned' : s.locked ? `Learn "${LESSON[l.needs!].name}" first` : `${s.cost} Experience`}</small>
                </button>
              )
            })}
          </div>
        </section>
      ))}
      {!run && <button className="primary wide sticky" onClick={onNext}>{meta.runs ? 'Find another couch' : 'Start the hunt'}</button>}
    </Page>
  )
}
