import Firestore from '@google-cloud/firestore'
import { format } from 'date-fns'
import * as google from '../google/google'
import { getDocData, getValue, setDbValue } from '../db'
import { SlackClient } from '../slack/client'
import {
  ChatPostMessageResult,
  PostAttendanceMessageArgs
} from '../slack/types'
import { getAttendancePostBlocks, getAttendancePosts } from './helpers'
import { Link } from '../slack/blocks/messages'
import { Team } from '../db/types'

export const updateAttendanceMessage = async ({
  token,
  teamId
}: {
  token: string
  teamId: string
}) => {
  const recentAttendancePosts = await getAttendancePosts(teamId, 1)
  if (recentAttendancePosts == null || recentAttendancePosts.length === 0) {
    await SlackClient.chat.postMessage({
      token,
      channel: await getValue('teams', teamId, 'user_id'),
      text: `Tried to update attendance message, but couldn't find the post to update.`
    })
    return
  }
  const mostRecentPost = recentAttendancePosts[0]
  const timestamp = mostRecentPost.get('ts')
  const channel = mostRecentPost.get('channel')
  const dateString = mostRecentPost.get('rehearsal_date')

  const songs = await google.getNextSongs(dateString, teamId)
  if (songs != null && songs.mainSong.toLowerCase().includes('no rehearsal')) {
    return
  }
  const team = await getDocData<Team>('teams', teamId)
  if (team == null) return

  if (songs == null) {
    const userId = team.user_id
    await SlackClient.chat.postMessage({
      token,
      channel: userId,
      text: `Tried to update attendance message, but couldn't find a row for ${dateString} in the schedule. Please make sure the dates are correct!`
    })
    return
  }
  const messageBlocks = getAttendancePostBlocks({
    songs,
    blocks: team.attendance_blocks,
    introText: team.intro_text,
    links: team.links
  })

  await SlackClient.chat.update({
    token,
    ts: timestamp,
    channel,
    unfurl_links: false,
    unfurl_media: false,
    text: "It's rehearsal day!",
    blocks: messageBlocks
  })
}

export const postAttendanceMessage = async ({
  channel,
  token,
  teamId,
  date,
  blocks,
  introText,
  links
}: PostAttendanceMessageArgs) => {
  const dateISO = format(date, 'yyyy-MM-dd')
  const dateString = format(date, 'dd/MM/yyyy')
  const songs = await google.getNextSongs(dateString, teamId)
  if (songs != null && songs.mainSong.toLowerCase().includes('no rehearsal')) {
    return
  }
  if (songs == null) {
    const userId = await getValue('teams', teamId, 'user_id')
    await SlackClient.chat.postMessage({
      token,
      channel: userId,
      text: `Tried to post attendance message, but couldn't find a row for ${dateString} in the schedule. Please make sure the dates are correct!`
    })
    return
  }
  const messageBlocks = getAttendancePostBlocks({
    songs,
    blocks,
    links,
    introText
  })
  try {
    const postMsgRsp = (await SlackClient.chat.postMessage({
      token,
      channel,
      username: 'Attendance Bot',
      text: `It's rehearsal day!`,
      blocks: messageBlocks,
      unfurl_links: false,
      unfurl_media: false
    })) as ChatPostMessageResult

    if (!postMsgRsp.ok) {
      console.error('Unable to post attendance message', postMsgRsp.error)
      return
    }

    await SlackClient.reactions.add({
      token,
      timestamp: postMsgRsp.ts,
      channel,
      name: 'thumbsdown'
    })
    await SlackClient.reactions.add({
      token,
      timestamp: postMsgRsp.ts,
      channel,
      name: 'thumbsup'
    })

    await setDbValue(`attendance-${teamId}`, dateISO, {
      rehearsal_date: dateString,
      created_at: Firestore.Timestamp.now().seconds,
      ts: postMsgRsp.ts,
      channel: channel,
      attending: [],
      notAttending: [],
      roles: {
        facilitor: null
      }
    })
  } catch (err) {
    console.error(err)
  }

  return
}
