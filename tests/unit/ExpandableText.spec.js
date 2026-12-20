import { mount, flushPromises } from '@vue/test-utils'
import { createI18n } from 'vue-i18n'
import ExpandableText from '@/shared/components/ExpandableText.vue'

const LONG_COMMENT =
  "Couldn't find the expected class activity. I opened the menu, then the calendar, and finally gave up after trying the search twice."

const sizes = { scrollHeight: 0, clientHeight: 0 }
const originalDescriptors = {}

beforeAll(() => {
  for (const prop of Object.keys(sizes)) {
    originalDescriptors[prop] = Object.getOwnPropertyDescriptor(
      HTMLElement.prototype,
      prop,
    )
    Object.defineProperty(HTMLElement.prototype, prop, {
      configurable: true,
      get: () => sizes[prop],
    })
  }
})

afterAll(() => {
  for (const [prop, descriptor] of Object.entries(originalDescriptors)) {
    if (descriptor)
      Object.defineProperty(HTMLElement.prototype, prop, descriptor)
    else delete HTMLElement.prototype[prop]
  }
})

const setOverflow = (overflowing) => {
  sizes.clientHeight = 40
  sizes.scrollHeight = overflowing ? 120 : 40
}

// The component measures its text after mounting, so wait for that render.
const mountText = async (text = LONG_COMMENT) => {
  const wrapper = mount(ExpandableText, {
    props: { text },
    global: {
      plugins: [
        createI18n({
          legacy: false,
          locale: 'en',
          messages: {
            en: { common: { showMore: 'Show more', showLess: 'Show less' } },
          },
        }),
      ],
      stubs: {
        'v-btn': {
          emits: ['click'],
          template:
            '<button class="toggle" @click="$emit(\'click\', $event)"><slot /></button>',
        },
      },
    },
  })
  await flushPromises()
  return wrapper
}

const content = (wrapper) => wrapper.find('.expandable-text__content')

describe('ExpandableText', () => {
  it('shows the whole text and no toggle when it fits', async () => {
    setOverflow(false)
    const wrapper = await mountText('Short comment')

    expect(content(wrapper).text()).toBe('Short comment')
    expect(wrapper.find('.toggle').exists()).toBe(false)
  })

  it('clamps long text and lets the reader expand and collapse it', async () => {
    setOverflow(true)
    const wrapper = await mountText()

    expect(content(wrapper).text()).toBe(LONG_COMMENT)
    expect(content(wrapper).classes()).toContain(
      'expandable-text__content--clamped',
    )
    expect(wrapper.find('.toggle').text()).toBe('Show more')
    expect(wrapper.find('.toggle').attributes('aria-expanded')).toBe('false')

    await wrapper.find('.toggle').trigger('click')

    expect(content(wrapper).classes()).not.toContain(
      'expandable-text__content--clamped',
    )
    expect(wrapper.find('.toggle').text()).toBe('Show less')
    expect(wrapper.find('.toggle').attributes('aria-expanded')).toBe('true')

    await wrapper.find('.toggle').trigger('click')

    expect(content(wrapper).classes()).toContain(
      'expandable-text__content--clamped',
    )
    expect(wrapper.find('.toggle').text()).toBe('Show more')
  })

  it('does not let the toggle click reach the table row', async () => {
    setOverflow(true)
    const onRowClick = jest.fn()
    const wrapper = mount(
      {
        components: { ExpandableText },
        template:
          '<div class="row" @click="onRowClick"><ExpandableText :text="text" /></div>',
        setup: () => ({ onRowClick, text: LONG_COMMENT }),
      },
      {
        global: {
          plugins: [
            createI18n({
              legacy: false,
              locale: 'en',
              messages: { en: {} },
              missingWarn: false,
              fallbackWarn: false,
            }),
          ],
          stubs: {
            'v-btn': {
              emits: ['click'],
              template:
                '<button class="toggle" @click="$emit(\'click\', $event)"><slot /></button>',
            },
          },
        },
      },
    )
    await flushPromises()

    await wrapper.find('.toggle').trigger('click')

    expect(onRowClick).not.toHaveBeenCalled()
  })

  it('collapses again when the text changes', async () => {
    setOverflow(true)
    const wrapper = await mountText()

    await wrapper.find('.toggle').trigger('click')
    await wrapper.setProps({ text: `${LONG_COMMENT} Edited.` })
    await flushPromises()

    expect(content(wrapper).classes()).toContain(
      'expandable-text__content--clamped',
    )
    expect(wrapper.find('.toggle').text()).toBe('Show more')
  })
})
