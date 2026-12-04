import { expect } from 'chai'
import { parseForwardedEvent } from './workflowRunInputs'

describe('parseForwardedEvent', () => {
	it('returns undefined when no issue number is given', () => {
		expect(parseForwardedEvent({})).to.equal(undefined)
	})

	it('parses an opened event', () => {
		expect(parseForwardedEvent({ issueNumber: '139587', eventAction: 'opened' })).to.deep.equal({
			number: 139587,
			action: 'opened',
		})
	})

	it('parses a labeled event with its label', () => {
		expect(
			parseForwardedEvent({ issueNumber: '12', eventAction: 'labeled', label: 'area/auth' }),
		).to.deep.equal({ number: 12, action: 'labeled', label: 'area/auth' })
	})

	it('rejects a non-numeric issue number', () => {
		expect(() => parseForwardedEvent({ issueNumber: '12a', eventAction: 'opened' })).to.throw(
			'Invalid issueNumber',
		)
	})

	it('rejects an unsupported action', () => {
		expect(() => parseForwardedEvent({ issueNumber: '12', eventAction: 'closed' })).to.throw(
			'Unsupported eventAction',
		)
	})

	it('rejects a forwarded label removal', () => {
		expect(() =>
			parseForwardedEvent({ issueNumber: '12', eventAction: 'unlabeled', label: 'area/auth' }),
		).to.throw('Unsupported eventAction')
	})

	it('rejects a labeled event without a label', () => {
		expect(() => parseForwardedEvent({ issueNumber: '12', eventAction: 'labeled' })).to.throw(
			'needs a label',
		)
	})
})
