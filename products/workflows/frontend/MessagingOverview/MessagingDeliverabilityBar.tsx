import { useMemo } from 'react'

import { ProportionBar, Series } from '@posthog/quill-charts'

import { useChartTheme } from 'lib/charts/hooks'
import { getColorVar } from 'lib/colors'
import { humanFriendlyNumber } from 'lib/utils/numbers'

import type { MessagingCountsApi } from 'products/workflows/frontend/generated/api.schemas'

export function MessagingDeliverabilityBar({ totals }: { totals: MessagingCountsApi }): JSX.Element | null {
    const theme = useChartTheme()
    const series = useMemo((): Series[] => {
        const parts = [
            {
                key: 'delivered',
                label: 'Delivered',
                value: totals.email_delivered + totals.push_sent,
                color: 'color-emerald-500',
            },
            { key: 'bounced', label: 'Bounced', value: totals.email_bounced, color: 'color-red-500' },
            {
                key: 'failed',
                label: 'Failed',
                value: totals.email_failed + totals.push_failed,
                color: 'color-violet-500',
            },
            { key: 'no_device', label: 'No eligible device', value: totals.push_skipped, color: 'color-amber-500' },
        ]
        return parts
            .filter((part) => part.value > 0)
            .map((part) => ({ key: part.key, label: part.label, data: [part.value], color: getColorVar(part.color) }))
    }, [totals])

    if (series.length === 0) {
        return null
    }
    return (
        <div className="flex flex-col gap-1" data-attr="messaging-overview-deliverability">
            <span className="text-xs font-medium">Deliverability</span>
            <ProportionBar series={series} theme={theme} valueFormatter={(value) => humanFriendlyNumber(value)} />
        </div>
    )
}
