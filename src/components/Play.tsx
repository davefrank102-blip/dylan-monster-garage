import { useEffect, useRef, useState, useSyncExternalStore, type PointerEvent as ReactPointerEvent } from 'react'
import type { GameSave, SpeakerId } from '../types'
import { Game } from '../story/game'
import { ITEM_ART, ITEM_NAME } from '../story/rooms'
import { assetUrl } from '../data/assets'
import { speak } from '../audio/speech'
import { HeroFace } from '../stage/HeroView'
import { MiniGame } from '../minigames/MiniGame'
import { Customizer } from './Customizer'
import { Creator } from './Creator'
import { Race } from './Race'
import { Icon } from './Icon'

const FACE: Partial<Record<SpeakerId, string>> = { sparky: 'art/portrait-sparky.webp', bolt: 'art/portrait-bolt.webp', ziggy: 'art/portrait-ziggy.webp', viper: 'art/portrait-viper.webp', announcer: 'art/sprites/item-cup.webp', narrator: 'art/items/glitter.webp' }
const CARD = [['', ''], ['Act One', 'The Missing Cup'], ['Act Two', 'The Turbo Trail'], ['Act Three', 'The Midnight Dino'], ['Act Four', 'Race Day']]
const CHOICE: Record<string, string> = { teddy: 'art/items/teddy.webp', duck: 'art/items/duck.webp', thumb: 'art/items/medal.webp', viper: 'art/portrait-viper.webp', bolt: 'art/portrait-bolt.webp', sparky: 'art/portrait-sparky.webp', 1: 'art/items/badge.webp', 2: 'art/sprites/item-turbo.webp', 4: 'art/sprites/item-cup.webp' }
const CLUE = { footprint: 'art/items/footprint.webp', bite: 'art/items/paddle.webp', glitter: 'art/items/glitter.webp' }

export function Play({ save, muted, onMute, onHome }: { save: GameSave; muted: boolean; onMute: () => void; onHome: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null), [game, setGame] = useState<Game | null>(null)
  useEffect(() => { const g = new Game(canvas.current!, save); setGame(g); (window as unknown as { __game?: Game }).__game = g; void g.begin(); return () => g.dispose() }, []) // eslint-disable-line react-hooks/exhaustive-deps
  return <div className="play"><canvas ref={canvas} className="stage" data-testid="stage" onPointerDown={(e) => game?.tapAt(e.clientX, e.clientY)} />{game && <Hud game={game} muted={muted} onMute={onMute} onHome={onHome} />}</div>
}
function Hud({ game, muted, onMute, onHome }: { game: Game; muted: boolean; onMute: () => void; onHome: () => void }) {
  const ui = useSyncExternalStore(game.subscribe, game.snapshot), s = ui.save, [menu, setMenu] = useState(false), [dress, setDress] = useState(false), free = !ui.busy
  const skip = (e: ReactPointerEvent) => game.tapAt(e.clientX, e.clientY)
  return (<>
    {!ui.card && !ui.podium && <>
      {!ui.ask && <div className="bag" data-testid="inventory">{s.inventory.map((i) => <button key={i} type="button" data-testid={`item-${i}`} className={`inv ${ui.picked === i ? 'on' : ''}`} aria-label={ITEM_NAME[i]} onClick={() => game.pick(i)}><img src={assetUrl(ITEM_ART[i])} alt="" /></button>)}</div>}
      <div className="tools"><button type="button" className="round sparkyb" aria-label="Ask Sparky for help" data-testid="help" disabled={!free} onClick={() => void game.help()}><img src={assetUrl('art/portrait-sparky.webp')} alt="" /></button><button type="button" className="round" aria-label="Menu" data-testid="menu" onClick={() => setMenu(true)}><Icon n="pause" /></button></div>
      {s.clues.length > 0 && s.act < 4 && <div className="clues" aria-label="Clues">{s.clues.map((c) => <img key={c} src={assetUrl(CLUE[c])} alt={c} />)}</div>}
    </>}
    {ui.line && <div className={`talk who-${ui.line.who}`} data-testid="talkie" onPointerDown={skip}><span className="talk-face">{ui.line.who === 'hero' ? <HeroFace racer={s.racer} /> : ui.line.who === 'rex' ? <i className="crop rexc" style={{ backgroundImage: `url(${assetUrl('art/rigs/rex-face.webp')})` }} /> : ui.line.who === 'truck' ? <i className="crop truckc" style={{ backgroundImage: `url(${assetUrl('art/bg-paint-turbo-bay.webp')})` }} /> : <img src={assetUrl(FACE[ui.line.who]!)} alt={ui.line.who} />}</span><p>{ui.line.text}</p></div>}
    {ui.ask && <div className="choices" data-testid="choices">{ui.ask.map((o, i) => <button key={o.say} type="button" data-testid={`choice-${i}`} className="choice" aria-label={o.say} onPointerEnter={(e) => { if (e.pointerType === 'mouse') void speak('narrator', o.say) }} onClick={() => game.answer(i)}>{o.icon === 'rex' || o.icon === '3' ? <i className="crop rexc" style={{ backgroundImage: `url(${assetUrl('art/rigs/rex-face.webp')})` }} /> : <img src={assetUrl(CHOICE[o.icon])} alt="" />}<span>{o.say}</span></button>)}</div>}
    {ui.gain && <div className="gain" key={ui.gain}><i /><img src={assetUrl(ITEM_ART[ui.gain])} alt={ITEM_NAME[ui.gain]} /></div>}
    {ui.clue && <div className="gain clue" key={ui.clue}><i /><img src={assetUrl(CLUE[ui.clue])} alt="" /><b>A clue!</b></div>}
    {ui.card && <div className="card" onPointerDown={() => game.skipCard()} data-testid="card"><img className="cover" src={assetUrl(['', 'art/bg-title.webp', 'art/bg-dyno-test-tunnel.webp', 'art/bg-shark-bay-dock.webp', 'art/bg-championship-podium.webp'][ui.card])} alt="" /><div><small>{CARD[ui.card][0]}</small><strong>{CARD[ui.card][1]}</strong></div></div>}
    {ui.game && <MiniGame key={ui.game} id={ui.game} car={s.car} onDone={() => game.answer()} />}
    {ui.custom && <Customizer car={s.car} racer={s.racer} onSay={(t) => void speak('narrator', t)} onChange={(car) => game.patch({ car })} onDone={() => game.answer()} />}
    {ui.race && <Race key={ui.race} save={s} track={ui.race} onDone={() => game.answer()} onQuit={() => game.quitRace()} />}
    {ui.podium && <div className="ending" data-testid="ending"><h2>{s.racer.name}</h2><p>Champion of the Monster Garage</p><div className="row"><button type="button" className="btn big go" onClick={() => game.answer()}>Keep playing</button><button type="button" className="btn ghost" onClick={onHome}>All done</button></div></div>}
    {menu && <div className="veil" onPointerDown={(e) => { if (e.target === e.currentTarget) setMenu(false) }}><div className="panel menu"><button type="button" className="mi" onClick={() => setMenu(false)}><Icon n="right" /><span>Play</span></button><button type="button" className="mi" onClick={onMute}><Icon n={muted ? 'mute' : 'sound'} /><span>{muted ? 'Sound off' : 'Sound on'}</span></button>{s.flags.carDone && free && <button type="button" className="mi" onClick={() => { setMenu(false); game.openCar() }}><img src={assetUrl('art/items/wheel.webp')} alt="" /><span>My car</span></button>}{free && <button type="button" className="mi" onClick={() => { setMenu(false); setDress(true) }}><HeroFace racer={s.racer} /><span>My racer</span></button>}<button type="button" className="mi" data-testid="challenge-toggle" onClick={() => { game.patch({ neverFail: !s.neverFail }); void speak('narrator', s.neverFail ? 'Challenge races!' : 'Easy races!') }}><Icon n="tough" /><span>{s.neverFail ? 'Easy races' : 'Challenge races'}</span></button><button type="button" className="mi" data-testid="go-home" onClick={onHome}><Icon n="home" /><span>Save and quit</span></button></div></div>}
    {dress && <Creator initial={s.racer} editing onSay={(t) => void speak('narrator', t)} onBack={() => setDress(false)} onDone={(racer) => { game.patch({ racer }); void game.redress(); setDress(false) }} />}
  </>)
}
