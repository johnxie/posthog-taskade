import { useValues } from 'kea'

import { LemonBanner, LemonSkeleton } from '@posthog/lemon-ui'

import { TZLabel } from 'lib/components/TZLabel'

import { workflowTrigger } from './messagingMetrics'
import { messagingPeekLogic } from './messagingPeekLogic'

const EXIT_LABELS: Record<string, string> = {
    exit_on_conversion: 'Leaves when they reach the goal',
    exit_on_trigger_not_matched: 'Leaves when they stop matching the trigger',
    exit_on_trigger_not_matched_or_conversion: 'Leaves when they reach the goal or stop matching the trigger',
    exit_only_at_end: 'Stays until the last step',
}

function Fact({ label, children }: { label: string; children: React.ReactNode }): JSX.Element {
    return (
        <div className="flex flex-col gap-0.5">
            <dt className="text-xs text-secondary">{label}</dt>
            <dd className="m-0 text-sm">{children}</dd>
        </div>
    )
}

export function MessagingPeekAudience(): JSX.Element {
    const { workflow, workflowLoading } = useValues(messagingPeekLogic)

    if (!workflow) {
        return workflowLoading ? (
            <LemonSkeleton className="h-32" />
        ) : (
            <LemonBanner type="error">
                Couldn't load this message. Open it in the editor to see its audience.
            </LemonBanner>
        )
    }

    const trigger = workflowTrigger(workflow.trigger)
    const goal = workflow.conversion?.events?.length ?? 0

    return (
        <dl
            className="m-0 grid gap-4 @min-[48rem]/main-content:grid-cols-2"
            data-attr="messaging-overview-peek-audience"
        >
            <Fact label="Who gets it">
                <span>{trigger?.label ?? 'No trigger set up yet'}</span>
                {trigger && trigger.eventNames.length > 0 && (
                    <span className="block text-xs text-secondary">{trigger.eventNames.join(', ')}</span>
                )}
            </Fact>
            <Fact label="When it sends">
                {workflow.schedules.length === 0 ? (
                    <span>As soon as someone matches</span>
                ) : (
                    <ul className="m-0 flex list-none flex-col gap-1 p-0">
                        {workflow.schedules.map((schedule) => (
                            <li key={schedule.id} className="flex flex-wrap items-center gap-1">
                                <span>{schedule.next_run_at ? 'Next run' : 'No run planned'}</span>
                                {schedule.next_run_at && <TZLabel time={schedule.next_run_at} />}
                            </li>
                        ))}
                    </ul>
                )}
            </Fact>
            <Fact label="Goal">
                <span>
                    {goal === 0
                        ? 'No goal set'
                        : `${goal === 1 ? '1 goal event' : `${goal} goal events`}${workflow.conversion?.window ? `, within ${workflow.conversion.window}` : ''}`}
                </span>
            </Fact>
            <Fact label="Leaving">
                <span>{EXIT_LABELS[workflow.exit_condition ?? ''] ?? 'Stays until the last step'}</span>
            </Fact>
        </dl>
    )
}
