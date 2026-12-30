import { useCallback, useEffect, useState } from 'react'
import { router, useLocalSearchParams } from 'expo-router'
import { errorStatus, getErrorMessage } from '@/api/client'
import { publicBusinessApi } from '@/api/businessApi'
import { Button } from '@/components/ui/Button'
import { CloudOff, QrCode, RefreshCw, ScanLine } from '@/components/ui/icons'
import { PublicLoading, PublicMessage } from '@/features/public/Unavailable'
import { storefrontPath } from '@/lib/business'

type Problem = { kind: 'off' | 'unknown' | 'error'; message: string }

/** What a business QR code opens: looks the code up (which counts the scan), then shows the right part of the storefront. */
export default function BusinessQrScreen() {
  const { code = '' } = useLocalSearchParams<{ code: string }>()
  const [problem, setProblem] = useState<Problem | null>(null)

  const resolve = useCallback(
    () =>
      publicBusinessApi.resolveQr(code).then(
        (target) => router.replace(storefrontPath(target) as never),
        (e: unknown) => {
          const status = errorStatus(e)
          if (status === 410) setProblem({ kind: 'off', message: getErrorMessage(e, 'This QR code has been turned off by the business.') })
          else if (status === 404) setProblem({ kind: 'unknown', message: getErrorMessage(e, 'We don’t recognise this QR code.') })
          else setProblem({ kind: 'error', message: getErrorMessage(e) })
        },
      ),
    [code],
  )

  useEffect(() => {
    void resolve()
  }, [resolve])

  if (!problem) return <PublicLoading label="Opening the page…" />
  if (problem.kind === 'off') return <PublicMessage icon={QrCode} title={/ended/i.test(problem.message) ? 'This campaign has ended' : 'QR code turned off'} text={problem.message} />
  if (problem.kind === 'unknown') return <PublicMessage icon={ScanLine} title="QR not recognised" text={problem.message} />
  return (
    <PublicMessage
      icon={CloudOff}
      title="Something went wrong"
      text={problem.message}
      action={
        <Button
          icon={RefreshCw}
          onPress={() => {
            setProblem(null)
            void resolve()
          }}
        >
          Try again
        </Button>
      }
    />
  )
}
