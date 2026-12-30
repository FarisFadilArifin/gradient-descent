import { useLabState } from './Lab'
import { useContext } from 'react'
import { Course, Lab, Formula, Slider, Choice, Stats, Toggle, usePlay, num } from './Lab'
import { lessons } from './course'
import { ratings, hidden, films, users, recommend, rho, monitor } from './applied'
import { Reader } from './Reader'
const f = (x: number) => num(x, 2)
export function MovieLab() {
  const data = lessons[useContext(Course).id],
    ranking = data.id === 'ranking'
  const [user, setUser] = useLabState('user', 0),
    [k, change] = useLabState('k', 3),
    [title, pick] = useLabState('title', 0),
    [show, reveal] = useLabState('show', ranking)
  const { items, sim, means, rank, popular } = recommend(user, k),
    movie = items[title]
  const player = usePlay(() => setUser((i) => Math.min(5, i + 1)), user === 5, 1600)
  return (
    <Lab
      title="Movie club · ratings"
      icon={data.icon}
      player={player}
      replay={() => setUser(0)}
      reset={() => {
        setUser(0)
        change(3)
        pick(0)
        reveal(ranking)
      }}
      heading="Rank unseen movies"
      controls={
        <>
          <Choice label="Viewer" value={user} options={users} change={setUser} />
          <Slider label="Max neighbors" value={k} min={1} max={5} onChange={change} />
          <Toggle label="Reveal held-out film" on={show} change={() => reveal(!show)} />
          <p>
            {movie.film} scores <b>{f(movie.score)} stars</b>.{' '}
            {movie.neighbors.length
              ? movie.neighbors.map((n) => users[n.i] + ' contributes ' + f(n.s * n.delta)).join('. ') +
                '.'
              : 'No positive neighbor rated this film. Use the training movie average.'}
          </p>
        </>
      }
      stats={
        <Stats
          items={[
            ['Training mean', f(means[user])],
            ['Personal rank', show ? '#' + rank : 'Hidden'],
            ['Popular rank', show ? '#' + popular : 'Hidden'],
          ]}
        />
      }
      math={
        <>
          <Formula>cos(i, j) = dᵢ · dⱼ / (‖dᵢ‖ ‖dⱼ‖)</Formula>
          <p>
            Subtract each training mean before comparing users. For each unseen movie, keep the k most
            similar viewers who rated it and have positive similarity.
          </p>
          <Formula>
            {movie.total
              ? f(means[user]) + ' + ' + f(movie.sum) + ' / ' + f(movie.total) + ' → ' + f(movie.score)
              : 'Fallback mean = ' + f(movie.avg)}
          </Formula>
          <p>
            Clip to one through five stars. A held-out movie at rank {rank} contributes {f(1 / rank)} to
            mean reciprocal rank. Popularity here ranks training item means.
          </p>
        </>
      }
      challenge={
        ranking
          ? 'Reveal the hidden film and find a viewer for whom personalization changes its rank.'
          : data.id === 'neighbor-scores'
            ? 'Choose a movie that needs a fallback because no eligible neighbors rated it.'
            : 'Find a different viewer with a positive similarity above 0.75 to someone in the club.'
      }
      success={
        ranking
          ? show && rank !== popular
          : data.id === 'neighbor-scores'
            ? !movie.total
            : user !== 0 && Math.max(...sim) > 0.75
      }
      detail={
        <>
          <div className="paper notebook">
            <h3>Compare all six hidden favorites</h3>
            <p>
              For the selected neighbor limit, mean reciprocal rank is{' '}
              <b>{f(users.reduce((s, _, i) => s + 1 / recommend(i, k).rank, 0) / 6)}</b> for personalized
              scores and <b>{f(users.reduce((s, _, i) => s + 1 / recommend(i, k).popular, 0) / 6)}</b>{' '}
              for popularity. Each test case has four unseen candidates. Change the neighbor limit and
              check who benefits.
            </p>
          </div>
          <Reader />
        </>
      }
    >
      <div className="club">
        <div className="clubTable">
          <b />
          {films.map((t) => (
            <small key={t}>{t}</small>
          ))}
          <small>Cosine</small>
          {ratings.map((row, i) => (
            <div key={i} className="clubRow">
              <button className={i === user ? 'selectedUser' : ''} onClick={() => setUser(i)}>
                {users[i]}
              </button>
              {row.map((v, j) => (
                <span
                  key={j}
                  style={{
                    background: v
                      ? 'color-mix(in srgb, var(--blue) ' + v * 13 + '%,var(--paper))'
                      : 'var(--side)',
                  }}
                  className={i === user && show && hidden[i] === j ? 'revealFilm' : ''}
                >
                  {i === user && show && hidden[i] === j ? '★' : v || '·'}
                </span>
              ))}
              <b>{i === user ? 'You' : f(sim[i])}</b>
            </div>
          ))}
        </div>
        <small>Stars from 1 to 5 · Dots are unseen · ★ is held out</small>
        <div className="rankRows">
          {items.map((m, i) => (
            <button key={m.film} aria-pressed={i === title} onClick={() => pick(i)}>
              <b>
                {i + 1}. {m.film}
              </b>
              <span>
                <i style={{ width: m.score * 20 + '%' }} />
              </span>
              {f(m.score)} {show && hidden[user] === m.j ? '★' : ''}
            </button>
          ))}
        </div>
      </div>
    </Lab>
  )
}
export function SensorLab() {
  const data = lessons[useContext(Course).id]
  const [joint, model] = useLabState('joint', data.id !== 'anomaly-detection'),
    [cut, threshold] = useLabState('cut', 2),
    [idx, select] = useLabState('idx', 3)
  const player = usePlay(() => select((v) => Math.min(v + 1, 35)), idx === 35, 600)
  const { rows, fp, fn, cost, alerts } = monitor(joint, cut)
  const r = rows[idx],
    radius = (axis: number) => cut * 47 * Math.sqrt(1.01 + axis * (joint ? rho : 0))
  return (
    <Lab
      title="Motor behavior · validation"
      icon={data.icon}
      player={player}
      replay={() => select(0)}
      reset={() => {
        model(data.id !== 'anomaly-detection')
        threshold(2)
        select(3)
      }}
      heading="Alert settings"
      controls={
        <>
          <Toggle label="Use correlation" on={joint} change={() => model(!joint)} />
          <Slider
            label="Cutoff"
            value={cut}
            min={1}
            max={5}
            step={0.1}
            display={f(cut)}
            onChange={threshold}
          />
          <Slider
            label="Reading"
            value={idx}
            display={'#' + r.time}
            min={0}
            max={35}
            onChange={select}
          />
          <p>
            {f(r.temp)}°C and {f(r.vib)} mm/s give distance <b>{f(r.distance)}</b>. This{' '}
            {r.fault ? 'fault' : 'healthy reading'}{' '}
            {r.flag ? 'triggers an alert.' : 'passes without an alert.'}
          </p>
        </>
      }
      stats={
        <Stats
          items={[
            ['False alarms', fp],
            ['Missed faults', fn],
            ['Cost', cost],
          ]}
        />
      }
      math={
        <>
          <Formula>d² = (1.01(x² + y²) − 2ρxy) / (1.01² − ρ²)</Formula>
          <p>
            x = {f(r.x)} and y = {f(r.y)} are standardized sensor deviations. The regularized correlation
            matrix has diagonal 1.01 and off-diagonal {joint ? f(rho) : 0}. Inverting it gives the
            expression above.
          </p>
          <Formula>
            d = {f(r.distance)} · Cost = {fp} + 8 × {fn}
          </Formula>
          <p>
            Here {alerts} of 36 readings trigger an alert. A single high-cost miss can outweigh several
            false alarms.
          </p>
        </>
      }
      challenge={
        data.id === 'alert-policy'
          ? 'Find a validation threshold with zero misses and zero false alarms. Then evaluate the fixed rule in the notebook.'
          : 'Enable correlation and find a labeled fault that the independent detector misses.'
      }
      success={
        data.id === 'alert-policy'
          ? cost === 0
          : joint && r.fault && r.flag && !monitor(false, cut).rows[idx].flag
      }
      detail={
        <>
          <div className="paper notebook">
            <h3>From a point to a maintenance decision</h3>
            <p>
              The first 72 healthy readings determine the reference. Here you see only the next 36. Their
              labels color the points but never enter the distance calculation. The separate 36-row test
              period stays in the notebook.
            </p>
          </div>
          <Reader />
        </>
      }
    >
      <svg
        viewBox="0 0 560 325"
        className="sensorChart"
        role="img"
        aria-label="Standardized temperature against vibration with fitted alert boundary"
      >
        <defs>
          <clipPath id={'frame' + data.id}>
            <rect x="45" y="16" width="490" height="275" />
          </clipPath>
        </defs>
        <g clipPath={'url(#frame' + data.id + ')'}>
          {Array.from({ length: 11 }, (_, i) => (
            <path
              key={i}
              stroke="var(--grid)"
              d={'M' + (55 + 47 * i) + ' 16v275 M45 ' + (155 + 47 * (i - 5)) + 'h490'}
            />
          ))}
          <ellipse
            cx="290"
            cy="155"
            rx={radius(1)}
            ry={radius(-1)}
            transform="rotate(-45 290 155)"
            fill="var(--accent)"
            fillOpacity=".08"
            stroke="var(--accent)"
            strokeWidth="2"
          />
          {rows.map((p, j) => (
            <circle
              key={j}
              cx={290 + 47 * p.x}
              cy={155 - 47 * p.y}
              r={j === idx ? 8 : 5}
              fill={p.fault ? '#fa9c61' : 'var(--blue)'}
              stroke={j === idx ? 'var(--ink)' : 'var(--paper)'}
              strokeWidth={j === idx ? 3 : 1}
              onClick={() => select(j)}
              style={{ cursor: 'pointer' }}
            />
          ))}
        </g>
        <g fontSize="14" fill="var(--muted)" textAnchor="middle">
          <text x="290" y="313">
            Temperature · standard deviations
          </text>
          <text transform="translate(26 160) rotate(-90)">Vibration · standard deviations</text>
        </g>
      </svg>
      <small>Blue = healthy · Orange = fault · Outside ellipse = alert</small>
    </Lab>
  )
}
