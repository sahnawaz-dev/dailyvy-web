/**
 * The Today page's little 3D plant: it grows a leaf pair as today's tasks and
 * habits get done, and blooms when everything is done. Pure CSS 3D (no 3D
 * library to download): the plant turns slowly in perspective and sways a bit;
 * reduced-motion users get a still plant.
 */
import type { CSSProperties } from 'react'
import { useTodayHabits } from '@/modules/habits'
import { useTodayTodos } from '../../services/todos.queries'
import './TodayPlant.css'

/** Leaf pairs at full growth (one pair appears per sixth of the way). */
const LEAF_PAIRS = 6

/** Done / to-do today, counted like the cards: skipped and off-pace weekly habits left out. */
function useTodayProgress() {
  const todos = useTodayTodos()
  const habits = useTodayHabits()
  if (!todos.data || !habits.data) return null

  const tasks = todos.data.todos
  const habitList = habits.data.tabs.flatMap((tab) => tab.habits)
  const counted = habitList.filter((h) => !h.skipped && (!h.week || h.completed))
  const total = tasks.length + counted.length
  const done = tasks.filter((t) => t.completed).length + counted.filter((h) => h.completed).length
  return { done, total }
}

export function TodayPlant() {
  const progress = useTodayProgress()
  if (!progress) return <div className="today-plant" aria-hidden />

  const { done, total } = progress
  const share = total === 0 ? 0 : done / total
  const bloomed = total > 0 && done === total
  // At least a sprout; one more leaf pair per sixth of the way
  const pairs = Math.max(1, Math.ceil(share * LEAF_PAIRS))
  const label =
    total === 0
      ? 'A little plant, waiting for today’s first task or habit'
      : bloomed
        ? `Everything done today (${done} of ${total}) — the plant is in bloom`
        : `Today’s plant: ${done} of ${total} done`

  return (
    <div
      className="today-plant"
      role="img"
      aria-label={label}
      title={label}
      style={{ '--grow': 0.35 + share * 0.65 } as CSSProperties}
      data-bloomed={bloomed || undefined}
    >
      <div className="today-plant__scene">
        <div className="today-plant__plant">
          <div className="today-plant__stem" />
          {Array.from({ length: LEAF_PAIRS }, (_, i) => (
            <div
              key={i}
              className="today-plant__pair"
              data-shown={i < pairs || undefined}
              style={{ '--i': i, '--turn': `${i * 67}deg` } as CSSProperties}
            >
              <span className="today-plant__leaf today-plant__leaf--left" />
              <span className="today-plant__leaf today-plant__leaf--right" />
            </div>
          ))}
          <div className="today-plant__flower" aria-hidden>
            {Array.from({ length: 6 }, (_, i) => (
              <span key={i} className="today-plant__petal" style={{ '--p': i } as CSSProperties} />
            ))}
            <span className="today-plant__center" />
          </div>
        </div>
        <div className="today-plant__pot">
          <span className="today-plant__soil" />
        </div>
        <span className="today-plant__shadow" />
      </div>
      {bloomed && (
        <div className="today-plant__sparkles" aria-hidden>
          {Array.from({ length: 6 }, (_, i) => (
            <span key={i} style={{ '--s': i } as CSSProperties} />
          ))}
        </div>
      )}
    </div>
  )
}
