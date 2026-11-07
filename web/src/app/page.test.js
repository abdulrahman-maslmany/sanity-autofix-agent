import {test, describe} from 'node:test'
import assert from 'node:assert/strict'

describe('Next.js Chat UI State & Interaction Flow Tests', () => {
  // محاكاة دورة حياة حالة واجهة المحادثة (Chat UI Lifecycle)
  const createChatState = () => {
    let messages = []
    let isLoading = false
    let inputValue = ''

    return {
      getMessages: () => [...messages],
      getLoading: () => isLoading,
      getInputValue: () => inputValue,
      setInputValue: (val) => {
        inputValue = val
      },
      startSending: (prompt) => {
        if (!prompt || prompt.trim().length === 0) throw new Error('Cannot send empty message')
        isLoading = true
        messages.push({sender: 'user', text: prompt.trim()})
        inputValue = ''
      },
      receiveResponse: (reply) => {
        isLoading = false
        messages.push({sender: 'agent', text: reply})
      },
    }
  }

  test('Submitting valid prompt disables input and appends user message', () => {
    const chat = createChatState()
    chat.setInputValue('Brake pads for 2018 Camry')
    chat.startSending(chat.getInputValue())

    assert.strictEqual(chat.getLoading(), true)
    assert.strictEqual(chat.getInputValue(), '')
    assert.strictEqual(chat.getMessages().length, 1)
    assert.strictEqual(chat.getMessages()[0].text, 'Brake pads for 2018 Camry')
  })

  test('Receiving agent response enables input and appends response message', () => {
    const chat = createChatState()
    chat.startSending('Test query')
    chat.receiveResponse('Compatible parts found: Ceramic Brake Pads')

    assert.strictEqual(chat.getLoading(), false)
    assert.strictEqual(chat.getMessages().length, 2)
    assert.strictEqual(chat.getMessages()[1].sender, 'agent')
  })

  test('Empty input submission throws validation error and preserves state', () => {
    const chat = createChatState()
    assert.throws(() => chat.startSending('   '), /Cannot send empty message/)
    assert.strictEqual(chat.getLoading(), false)
    assert.strictEqual(chat.getMessages().length, 0)
  })
})
