import { View } from '@slack/web-api'
import { CallbackIds } from '../constants'
import { getConfigSubmissionValues } from './helpers'
import { updateDbValue } from '../../db'
import { ViewSubmissionDetails } from '../types'
import { Link } from '../blocks/messages'

export async function handleViewSubmission(
  teamId: string,
  view: ViewSubmissionDetails
) {
  const valuesToUpdate = getConfigSubmissionValues(view.state.values)
  switch (view.callback_id) {
    case CallbackIds.LINK_SUBMISSION:
      await handleLinkSubmission(
        teamId,
        valuesToUpdate as Record<string, string>
      )
      break
    default:
      await updateDbValue('teams', teamId, valuesToUpdate)
      break
  }
}

async function handleLinkSubmission(
  teamId: string,
  values: Record<string, string>
) {
  const submissionKeys = Object.keys(values)
  const links = submissionKeys.reduce((acc: Link[], curr: string) => {
    if (values[curr] == null) return acc
    const parts = curr.split('_')
    const key = parts[0] as keyof Link // url / label
    const n = parseInt(parts[1]) - 1

    if (acc[n] != null) {
      acc[n][key] = values[curr]
      return acc
    }
    return [...acc, { [key]: values[curr] } as Link]
  }, [] as Link[])

  await updateDbValue('teams', teamId, { links })
}
