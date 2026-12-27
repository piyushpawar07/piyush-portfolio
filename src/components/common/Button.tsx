import type { ComponentPropsWithoutRef } from 'react'

type Variant = 'primary' | 'secondary'
type ButtonProps = ComponentPropsWithoutRef<'button'> & { variant?: Variant }
type LinkProps = ComponentPropsWithoutRef<'a'> & { href: string; variant?: Variant }

export function Button({ variant = 'primary', type = 'button', className = '', ...props }: ButtonProps) {
  return <button type={type} className={`button button-${variant} ${className}`} {...props} />
}

export function ButtonLink({ variant = 'primary', className = '', ...props }: LinkProps) {
  return <a className={`button button-${variant} ${className}`} {...props} />
}

export function TextLink({ className = '', ...props }: Omit<LinkProps, 'variant'>) {
  return <a className={`text-link ${className}`} {...props} />
}
