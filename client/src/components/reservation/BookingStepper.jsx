import React from 'react'
import { motion as Motion, useReducedMotion } from 'framer-motion'

const Check = () => (
  <svg className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="currentColor" aria-hidden>
    <path
      fillRule="evenodd"
      d="M16.704 4.153a.75.75 0 01.143 1.052l-8 10.5a.75.75 0 01-1.127.075l-4.5-4.5a.75.75 0 011.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 011.05-.143z"
      clipRule="evenodd"
    />
  </svg>
)

/**
 * Progress header for the reservation wizard.
 *
 * Steps already visited stay clickable so a customer can go back and fix a date
 * without losing what they typed; steps ahead are inert until reached.
 */
export default function BookingStepper({ steps, current, furthest = 0, onStepSelect }) {
  const reduceMotion = useReducedMotion()

  return (
    <ol className="cd-steps" role="list">
      {steps.map((step, i) => {
        const done = i < current
        const active = i === current
        const reachable = i <= furthest
        const state = done ? 'is-done' : active ? 'is-active' : 'is-todo'

        return (
          <li key={step.key} className={state}>
            <div className="cd-step-rail">
              <span className={`cd-step-line${i === 0 ? ' is-empty' : ''}${done || active ? ' is-hot' : ''}`} aria-hidden />
              <button
                type="button"
                disabled={!reachable || active}
                onClick={() => reachable && !active && onStepSelect?.(i)}
                aria-current={active ? 'step' : undefined}
                aria-label={step.label}
                className="cd-step-dot"
              >
                {active && !reduceMotion ? (
                  <Motion.span className="cd-step-halo" aria-hidden />
                ) : null}
                <span>{done ? <Check /> : i + 1}</span>
              </button>
              <span className={`cd-step-line${i === steps.length - 1 ? ' is-empty' : ''}${done ? ' is-hot' : ''}`} aria-hidden />
            </div>
            <span className="cd-step-label">{step.label}</span>
          </li>
        )
      })}
    </ol>
  )
}
