import type { Transition, Variants } from 'motion/react'

export const ease = [0.22, 1, 0.36, 1] as const
export const timing = { micro: 0.18, hover: 0.22, section: 0.48, page: 0.32, hero: 0.72, stagger: 0.06 } as const
export const transition = { ease, duration: timing.section } satisfies Transition
export const springs = {
  sphere: { type: 'spring', stiffness: 103, damping: 20 },
  magnetic: { type: 'spring', stiffness: 310, damping: 35 },
  gentle: { type: 'spring', stiffness: 100, damping: 21, mass: 1 },
  responsive: { type: 'spring', stiffness: 220, damping: 28, mass: 1 },
} as const satisfies Record<string, Transition>

export function entrance(reduced: boolean, distance = 16): Variants {
  return {
    hidden: { opacity: reduced ? 1 : 0, y: reduced ? 0 : distance },
    visible: { opacity: 1, y: 0, transition: reduced ? { duration: 0 } : transition },
  }
}

export const stagger: Variants = {
  visible: { transition: { staggerChildren: timing.stagger } },
}

export function reveal(reduced: boolean, delay: number, duration: number = transition.duration, y = 14) {
  return {
    initial: reduced ? false as const : { opacity: 0, y },
    animate: { opacity: 1, y: 0 },
    transition: { ease, duration: reduced ? 0 : duration, delay: reduced ? 0 : delay },
  }
}

export function inView(reduced: boolean, distance = 12) {
  const visible = { opacity: 1, y: 0 }
  return {
    initial: reduced ? false as const : { opacity: 0, y: distance },
    ...(reduced && { animate: visible }),
    whileInView: visible,
    transition: reduced ? { duration: 0 } : transition,
    viewport: { once: true, margin: '0px 0px 40px 0px' },
  }
}
