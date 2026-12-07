'use client'
import { useEffect } from 'react'
import { captureAttribution } from '@/lib/track'

export default function AdAttribution() {
  useEffect(() => {
    captureAttribution()
  }, [])

  return null
}
