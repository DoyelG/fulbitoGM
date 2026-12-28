'use client'

import type { ButtonHTMLAttributes } from 'react'
import { buttonClasses, type ButtonStyleOptions } from './button-classes'

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> &
  Pick<ButtonStyleOptions, 'variant' | 'size' | 'block'>

export default function Button({ variant, size, block, type = 'button', className, ...props }: ButtonProps) {
  return <button type={type} {...props} className={buttonClasses({ variant, size, block, className })} />
}
