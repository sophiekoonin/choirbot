import { Actions, CallbackIds } from '../constants'
import { getValues, getDbDoc, getValue } from '../../db/helpers'
import { TeamId, UserId } from '../types'
import { AttendanceBlockSelectors } from '../blocks/config'
import {
  Option,
  ModalView,
  PlainTextOption,
  ActionsBlock,
  Block,
  SectionBlock,
  DividerBlock,
  InputBlock,
  Button
} from '@slack/web-api'
import { getReportBlocks } from '../reports/reports'
import { getAttendancePostBlocks } from '../../attendance/helpers'
import { Blocks } from '../blocks/constants'
import { Link } from '../blocks/messages'

const exampleSongData = {
  mainSong: 'Example Song',
  mainSongLink: 'https://www.example.com',
  runThrough: 'Example Song',
  runThroughLink: 'https://www.example.com',
  notes: 'Social after rehearsal!',
  customColumnHeader: 'Column G header',
  customColumnValue: 'Custom column value'
}

export async function setIgnoredUsersView(teamId: TeamId): Promise<ModalView> {
  const ignoredUsers: UserId[] = (await getDbDoc('teams', teamId)).get(
    'ignored_users'
  )

  return {
    type: 'modal',
    title: {
      type: 'plain_text',
      text: 'Ignore members'
    },
    blocks: [
      {
        type: 'input',
        block_id: Actions.SET_IGNORED_USERS,
        label: {
          type: 'plain_text',
          text: 'Choose users to exclude from weekly reporting'
        },
        element: {
          action_id: Actions.SET_IGNORED_USERS,
          type: 'multi_users_select',
          placeholder: {
            type: 'plain_text',
            text: 'Select members'
          },
          initial_users: ignoredUsers != null ? ignoredUsers : []
        }
      },
      {
        type: 'context',
        elements: [
          {
            type: 'mrkdwn',
            text: "The selected users won't be included in any reports on attendance - this is useful if they leave temporarily but want to stay on Slack. You don't need to select the bot users, they're automatically ignored."
          }
        ]
      }
    ],
    submit: {
      type: 'plain_text',
      text: 'Save'
    },
    close: {
      type: 'plain_text',
      text: 'Cancel'
    }
  }
}

export const setSheetIdView = (existingSheetId: string): ModalView => ({
  type: 'modal',
  title: {
    type: 'plain_text',
    text: 'Set schedule sheet ID'
  },
  blocks: [
    {
      type: 'section',
      text: {
        type: 'mrkdwn',
        text: 'Choirbot needs the ID of your schedule spreadsheet in order to post what songs are coming up. You can find it by getting the URL of your sheet and copying the string of letters and numbers that comes *after /d/* at the end of the URL.'
      }
    },
    {
      type: 'section',
      text: {
        type: 'mrkdwn',
        text: "Don't have a schedule in Google Sheets? <https://docs.google.com/spreadsheets/d/1ngSxEdAuhdJTEb_pFE5nq1avNjzEjdMY8r-Z1QQL-v0/edit#gid=0|Here's the template>. Make a copy, and make sure the sharing settings are set to 'Anyone can view' or 'Anyone can edit'."
      }
    },
    {
      type: 'section',
      text: {
        type: 'plain_text',
        text: `Press Close if you don't want to make any changes.`
      }
    },
    {
      type: 'input',
      block_id: Actions.GOOGLE_SHEET_ID,
      label: {
        type: 'plain_text',
        text: 'Sheet ID'
      },
      element: {
        type: 'plain_text_input',
        action_id: Actions.GOOGLE_SHEET_ID,
        placeholder: {
          type: 'plain_text',
          text: 'e.g. 1q6Z5RE4ajhnzIg...'
        },
        multiline: false,
        initial_value: existingSheetId
      },
      optional: false
    }
  ],
  submit: {
    type: 'plain_text',
    text: 'Save'
  }
})

export async function reportView(
  teamId: TeamId,
  token: string
): Promise<ModalView> {
  const reportBlocks = await getReportBlocks(teamId, token)
  return {
    type: 'modal',
    title: {
      type: 'plain_text',
      text: 'Attendance report'
    },
    blocks: [...reportBlocks]
  }
}

export async function chooseAttendancePostBlocks(
  teamId: TeamId
): Promise<ModalView> {
  const {
    attendance_blocks: currentBlocks,
    intro_text: introText,
    links
  } = await getValues('teams', teamId, [
    'attendance_blocks',
    'intro_text',
    'links'
  ])
  const initialOptions = (currentBlocks as string[])
    .map((block: string) =>
      AttendanceBlockSelectors.find((b) => b.value === block)
    )
    .filter((block): block is PlainTextOption => block != null)

  return {
    type: 'modal',
    title: {
      type: 'plain_text',
      text: 'Attendance posts'
    },
    blocks: [
      {
        type: 'section',
        text: {
          type: 'mrkdwn',
          verbatim: true,
          text: 'This is where you can compose the parts of the message that will be sent on *the day of* your rehearsal.'
        }
      },
      {
        type: 'section',
        text: {
          type: 'mrkdwn',
          text: "*Here's a preview of your current message:*"
        }
      },
      {
        type: 'divider'
      },
      ...getAttendancePostBlocks({
        songs: exampleSongData,
        blocks: currentBlocks as string[],
        introText: introText as string,
        links: links as Link[]
      }),
      {
        type: 'divider'
      },
      {
        type: 'input',
        block_id: Blocks.INTRO_TEXT,
        label: {
          type: 'plain_text',
          text: 'Introduction - this bit will always come first.'
        },
        element: {
          type: 'plain_text_input',
          action_id: Blocks.INTRO_TEXT,
          placeholder: {
            type: 'plain_text',
            text: 'Rehearsal day!'
          },
          initial_value: introText as string
        },
        optional: false
      },
      {
        type: 'input',
        block_id: Blocks.ATTENDANCE_BLOCKS,
        label: {
          type: 'plain_text',
          text: "Choose the sections that come next in the order that you want them. Leave out any you don't want."
        },
        element: {
          type: 'multi_static_select',
          action_id: Blocks.ATTENDANCE_BLOCKS,
          placeholder: {
            type: 'plain_text',
            text: 'Please choose'
          },
          options: AttendanceBlockSelectors,
          initial_options: initialOptions != null ? initialOptions : []
        }
      }
    ],
    submit: {
      type: 'plain_text',
      text: 'Save'
    }
  }
}

export async function configureLinks(teamId: TeamId): Promise<ModalView> {
  const links = ((await getValue('teams', teamId, 'links')) as Link[]) || []
  const previewExisting: ActionsBlock | null =
    links.length > 0
      ? {
          type: 'actions',
          block_id: 'preview_existing',
          elements: links.map(
            (l, i) =>
              ({
                type: 'button',
                url: l.url,
                text: {
                  type: 'plain_text',
                  text: l.label,
                  emoji: true
                }
              }) as Button
          )
        }
      : null
  const inputBlocks: InputBlock[][] = [1, 2, 3].map((n) => [
    {
      type: 'input',
      block_id: Blocks.LINK_LABEL + `_${n}`,
      label: {
        type: 'plain_text',
        text: `Link ${n} label`
      },
      element: {
        type: 'plain_text_input',
        action_id: Blocks.LINK_LABEL + `_${n}`,
        placeholder: {
          type: 'plain_text',
          text: `e.g. :notion: Notion`
        },
        max_length: 75,
        initial_value: links[n - 1]?.label
      },
      optional: n > 1
    },
    {
      type: 'input',
      block_id: Blocks.LINK_URL + `_${n}`,
      label: {
        type: 'plain_text',
        text: `Link ${n} URL`
      },
      element: {
        type: 'plain_text_input',
        action_id: Blocks.LINK_URL + `_${n}`,
        placeholder: {
          type: 'plain_text',
          text: `https://...`
        },
        initial_value: links[n - 1]?.url
      },
      optional: n > 1
    }
  ])

  const blocks: (SectionBlock | ActionsBlock | DividerBlock | InputBlock)[] = [
    {
      type: 'section',
      text: {
        type: 'mrkdwn',
        verbatim: true,
        text: 'You can add up to 3 link buttons at the bottom of your rehearsal/attendance posts. The labels can have emoji but you have to write them out like `:wave:`'
      }
    }
  ]
  if (previewExisting) blocks.push(previewExisting)

  blocks.push({
    type: 'divider'
  })

  blocks.push(...inputBlocks.flat())
  return {
    type: 'modal',
    callback_id: CallbackIds.LINK_SUBMISSION,
    title: {
      type: 'plain_text',
      text: 'Configure links'
    },
    blocks,
    submit: {
      type: 'plain_text',
      text: 'Save'
    }
  }
}
