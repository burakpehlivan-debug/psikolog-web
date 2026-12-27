'use client'
import { useLinkStatus } from 'next/link'

export default function Pending() {
  const { pending } = useLinkStatus()
  return pending ? <span aria-hidden="true" className="absolute inset-0 rounded-[inherit] bg-coffee/20 animate-pulse" /> : null
}
