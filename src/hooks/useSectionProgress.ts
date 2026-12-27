import { useScroll, useTransform } from 'motion/react'
import type { RefObject } from 'react'
import { midpointProgress } from '../utils/scroll'

export function useSectionProgress(target: RefObject<HTMLElement | null>) {
  const { scrollYProgress } = useScroll({ target, offset: ['start end', 'end start'] })
  const expansion = useTransform(scrollYProgress, midpointProgress)
  return { progress: scrollYProgress, expansion }
}
