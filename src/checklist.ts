import type { TabName } from './state.ts'

export interface ChecklistComponent {
  root: HTMLElement
  destroy: () => void
}

export function createChecklist(tab: TabName): ChecklistComponent {
  const items: Array<{ id: string; text: string; checked: boolean }> = []

  const root = document.createElement('div')
  root.className = `checklist checklist--${tab}`

  const title = document.createElement('h3')
  title.className = 'checklist__title'
  title.textContent = tab === 'sleep' ? '📋 Lista przed snem' : '📋 Lista do szkoły'

  const list = document.createElement('ul')
  list.className = 'checklist__list'

  const addRow = document.createElement('div')
  addRow.className = 'checklist__add-row'

  const input = document.createElement('input')
  input.type = 'text'
  input.className = 'checklist__input'
  input.placeholder = 'Wpisz zadanie...'
  input.maxLength = 80
  input.setAttribute('aria-label', 'Nowe zadanie do listy')

  const addBtn = document.createElement('button')
  addBtn.className = 'checklist__add-btn btn btn--secondary'
  addBtn.textContent = '+ Dodaj'
  addBtn.type = 'button'

  addRow.append(input, addBtn)
  root.append(title, list, addRow)

  function renderItem(item: typeof items[0]): HTMLLIElement {
    const li = document.createElement('li')
    li.className = `checklist__item${item.checked ? ' checklist__item--checked' : ''}`
    li.dataset.id = item.id

    const cb = document.createElement('input')
    cb.type = 'checkbox'
    cb.className = 'checklist__checkbox'
    cb.checked = item.checked
    cb.setAttribute('aria-label', item.text)
    cb.addEventListener('change', () => {
      item.checked = cb.checked
      li.classList.toggle('checklist__item--checked', item.checked)
    })

    const label = document.createElement('span')
    label.className = 'checklist__label'
    label.textContent = item.text

    const delBtn = document.createElement('button')
    delBtn.className = 'checklist__del-btn'
    delBtn.textContent = '✕'
    delBtn.type = 'button'
    delBtn.setAttribute('aria-label', `Usuń: ${item.text}`)
    delBtn.addEventListener('click', () => {
      const idx = items.findIndex(it => it.id === item.id)
      if (idx !== -1) items.splice(idx, 1)
      li.remove()
    })

    li.append(cb, label, delBtn)
    return li
  }

  function addItem(): void {
    const text = input.value.trim()
    if (!text) return
    const item = { id: crypto.randomUUID(), text, checked: false }
    items.push(item)
    list.appendChild(renderItem(item))
    input.value = ''
    input.focus()
  }

  addBtn.addEventListener('click', addItem)
  input.addEventListener('keydown', (e: KeyboardEvent) => {
    if (e.key === 'Enter') addItem()
  })

  return { root, destroy: () => root.remove() }
}
