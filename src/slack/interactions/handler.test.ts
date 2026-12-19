import { mockUpdate } from 'firestore-jest-mock/mocks/firestore'
import { testTeamId, testUser2, testUserId } from '../../test/testData'
import { handleInteractions } from './handler'
import { CallbackIds } from '../constants'

jest.mock('../../db/db')
jest.mock('../client')

describe('Slack interactions handler', () => {
  const response = {
    status: () => ({
      send: jest.fn()
    })
  }
  beforeEach(() => {
    jest.clearAllMocks()
  })
  test('Handles view submission', async () => {
    const req = {
      body: {
        payload: JSON.stringify({
          type: 'view_submission',
          team: { id: testTeamId, domain: 'test' },
          user: {
            id: testUserId,
            username: 'sophie',
            name: 'sophie',
            team_id: testTeamId
          },
          api_app_id: 'AR2BFBJMV',
          token: 'test-token',
          trigger_id:
            '7096264320454.93927944293.7acb673a7c39ed7279b4e7fdc91fe2e1',
          view: {
            state: {
              values: {
                ignored_users: {
                  ignored_users: {
                    type: 'multi_users_select',
                    selected_users: [testUser2]
                  }
                }
              }
            }
          }
        })
      }
    }
    // @ts-expect-error partial
    await handleInteractions(req, response)
    expect(mockUpdate).toHaveBeenCalledWith({
      ignored_users: [testUser2]
    })
  })

  test('Handles link view submission', async () => {
    const req = {
      body: {
        payload: JSON.stringify({
          type: 'view_submission',
          team: { id: testTeamId, domain: 'test' },
          user: {
            id: testUserId,
            username: 'sophie',
            name: 'sophie',
            team_id: testTeamId
          },
          api_app_id: 'AR2BFBJMV',
          token: 'test-token',
          trigger_id:
            '7096264320454.93927944293.7acb673a7c39ed7279b4e7fdc91fe2e1',
          view: {
            callback_id: CallbackIds.LINK_SUBMISSION,
            state: {
              values: {
                label_1: {
                  label_1: {
                    type: 'plain_text_input',
                    value: 'Link 1 label'
                  }
                },
                url_1: {
                  url_1: {
                    type: 'plain_text_input',
                    value: 'Link 1 url'
                  }
                },
                label_2: {
                  label_2: {
                    type: 'plain_text_input',
                    value: 'Link 2 label'
                  }
                },
                url_2: {
                  url_2: {
                    type: 'plain_text_input',
                    value: 'Link 2 url'
                  }
                },
                label_3: {
                  label_3: {
                    type: 'plain_text_input',
                    value: null
                  }
                },
                url_3: {
                  url_3: {
                    type: 'plain_text_input',
                    value: null
                  }
                }
              }
            }
          }
        })
      }
    }
    // @ts-expect-error partial
    await handleInteractions(req, response)
    expect(mockUpdate).toHaveBeenCalledWith({
      links: [
        {
          label: 'Link 1 label',
          url: 'Link 1 url'
        },
        {
          label: 'Link 2 label',
          url: 'Link 2 url'
        }
      ]
    })
  })
})
