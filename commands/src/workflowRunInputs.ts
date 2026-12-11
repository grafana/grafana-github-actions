export type ForwardedEvent =
	| { number: number; action: 'opened' | 'reopened' | 'synchronize' }
	| { number: number; action: 'labeled'; label: string }

// Values a workflow_run handler forwards from its trigger, checked before use. Label
// removals are not supported.
export function parseForwardedEvent(inputs: {
	issueNumber?: string
	eventAction?: string
	label?: string
}): ForwardedEvent | undefined {
	if (!inputs.issueNumber) {
		return undefined
	}
	if (!/^[1-9][0-9]*$/.test(inputs.issueNumber)) {
		throw new Error(`Invalid issueNumber: ${inputs.issueNumber}`)
	}
	const number = Number(inputs.issueNumber)

	switch (inputs.eventAction) {
		case 'opened':
		case 'reopened':
		case 'synchronize':
			return { number, action: inputs.eventAction }
		case 'labeled':
			if (!inputs.label) {
				throw new Error('eventAction labeled needs a label')
			}
			return { number, action: inputs.eventAction, label: inputs.label }
		default:
			throw new Error(`Unsupported eventAction: ${inputs.eventAction}`)
	}
}
