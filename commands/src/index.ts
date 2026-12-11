/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See LICENSE in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import { getInput, getRequiredInput } from '../../common/utils'
import { Commands } from './Commands'
import { Action } from '../../common/Action'
import { parseForwardedEvent } from './workflowRunInputs'
import { context } from '@actions/github'
import { OctoKitIssue } from '../../api/octokit'

class CommandsRunner extends Action {
	id = 'Commands'

	// Lets a workflow_run handler run the commands for a pull request event that a
	// pull_request workflow forwarded, since pull_request_target is blocked on public repos.
	protected async runAction(): Promise<void> {
		const event = parseForwardedEvent({
			issueNumber: getInput('issueNumber'),
			eventAction: getInput('eventAction'),
			label: getInput('label'),
		})
		if (!event) {
			return super.runAction()
		}

		const issue = new OctoKitIssue(
			this.getToken(),
			context.repo,
			{ number: event.number },
			{ readonly: !!getInput('readonly') },
		)
		if (event.action !== 'labeled') {
			return this.onOpened(issue)
		}
		// Only act on a label the PR has on GitHub.
		if (!(await issue.getIssue()).labels.includes(event.label)) {
			console.log(`Skipping labeled ${event.label}: the PR doesn't have that label on GitHub`)
			return
		}
		return this.onLabeled(issue, event.label)
	}

	async onCommented(issue: OctoKitIssue, comment: string, actor: string) {
		const commands = await issue.readConfig(getRequiredInput('configPath'))
		await new Commands(issue, commands, { comment, user: { name: actor } }).run()
	}

	async onLabeled(issue: OctoKitIssue, label: string) {
		const commands = await issue.readConfig(getRequiredInput('configPath'))
		await new Commands(issue, commands, { label }).run()
	}

	async onOpened(issue: OctoKitIssue): Promise<void> {
		const commands = await issue.readConfig(getRequiredInput('configPath'))
		await new Commands(issue, commands, {}).run()
	}

	async onSynchronized(issue: OctoKitIssue): Promise<void> {
		const commands = await issue.readConfig(getRequiredInput('configPath'))
		await new Commands(issue, commands, {}).run()
	}

	async onReopened(issue: OctoKitIssue): Promise<void> {
		const commands = await issue.readConfig(getRequiredInput('configPath'))
		await new Commands(issue, commands, {}).run()
	}
	async onUnlabeled(issue: OctoKitIssue, label: string) {
		const commands = await issue.readConfig(getRequiredInput('configPath'))
		await new Commands(issue, commands, { label }).run()
	}
}

new CommandsRunner().run() // eslint-disable-line
