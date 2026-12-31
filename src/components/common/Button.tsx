import { useEffect, useRef, type ReactNode, type ComponentPropsWithoutRef } from 'react'
import { motion, useSpring } from 'motion/react'
import { useMotionSettings } from '../../hooks/useMotionSettings'
import { springs } from '../animations/motion'

type Variant = 'primary' | 'secondary'
type ButtonProps = ComponentPropsWithoutRef<'button'> & { variant?: Variant }
type LinkProps = ComponentPropsWithoutRef<'a'> & { href: string; variant?: Variant }

// Keep the hit area and focus ring fixed while the primary label follows the pointer.
function MagneticLabel({ children }: { children: ReactNode }) {
  const { allowPerspective } = useMotionSettings()
  const label = useRef<HTMLSpanElement>(null)
  const x = useSpring(0, springs.magnetic)
  const y = useSpring(0, springs.magnetic)

  useEffect(() => {
    const control = label.current?.parentElement
    if (!control || !allowPerspective) return
    function move(event: PointerEvent) {
      if (event.pointerType !== 'mouse') return
      const rect = control!.getBoundingClientRect()
      x.set((event.clientX - rect.left - rect.width / 2) * 7 / rect.width)
      y.set((event.clientY - rect.top - rect.height / 2) * 4 / rect.height)
    }
    function reset() { x.set(0); y.set(0) }
    control.addEventListener('pointermove', move)
    control.addEventListener('pointerleave', reset)
    control.addEventListener('pointerdown', reset)
    control.addEventListener('focus', reset)
    return () => {
      control.removeEventListener('pointermove', move)
      control.removeEventListener('pointerleave', reset)
      control.removeEventListener('pointerdown', reset)
      control.removeEventListener('focus', reset)
    }
  }, [allowPerspective, x, y])

  return (
    <motion.span className="button-content" ref={label} style={allowPerspective ? { x, y } : { x: 0, y: 0 }}>
      {children}
    </motion.span>
  )
}

function label(variant: Variant, children: ReactNode) {
  return variant === 'primary' ? <MagneticLabel>{children}</MagneticLabel> : children
}

export function Button({ variant = 'primary', type = 'button', className = '', children, ...props }: ButtonProps) {
  return (
    <button type={type} className={`button button-${variant} ${className}`} {...props}>
      {label(variant, children)}
    </button>
  )
}

export function ButtonLink({ variant = 'primary', className = '', children, ...props }: LinkProps) {
  return (
    <a className={`button button-${variant} ${className}`} {...props}>
      {label(variant, children)}
    </a>
  )
}

export function TextLink({ className = '', ...props }: Omit<LinkProps, 'variant'>) {
  return <a className={`text-link ${className}`} {...props} />
}
