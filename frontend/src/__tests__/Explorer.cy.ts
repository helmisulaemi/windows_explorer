import { defineComponent, h, ref } from 'vue'
import ContentsPane from '../components/ContentsPane.vue'
import FileFormDialog from '../components/dialogs/FileFormDialog.vue'
import FolderTree from '../components/FolderTree.vue'
import type { ExplorerItemDto, FolderTreeNodeDto } from '../types/explorer'

const tree: FolderTreeNodeDto[] = [
  {
    id: 'root',
    name: 'Root',
    parentId: null,
    sortOrder: 0,
    children: [
      {
        id: 'child',
        name: 'Child',
        parentId: 'root',
        sortOrder: 0,
        children: [],
      },
    ],
  },
]

const contents: ExplorerItemDto[] = [
  {
    type: 'folder',
    id: 'child',
    name: 'Child',
    parentId: 'root',
    sortOrder: 0,
    createdAt: '2026-06-13T00:00:00.000Z',
    updatedAt: '2026-06-13T00:00:00.000Z',
  },
  {
    type: 'file',
    id: 'file',
    name: 'notes.txt',
    folderId: 'root',
    sizeBytes: '128',
    mimeType: 'text/plain',
    extension: 'txt',
    sortOrder: 0,
    createdAt: '2026-06-13T00:00:00.000Z',
    updatedAt: '2026-06-13T00:00:00.000Z',
  },
]

describe('Explorer components', () => {
  it('renders and manually toggles a nested folder tree', () => {
    const TreeHarness = defineComponent({
      setup() {
        const expandedFolderIds = ref(new Set<string>())

        function toggle(folderId: string): void {
          const next = new Set(expandedFolderIds.value)
          if (next.has(folderId)) {
            next.delete(folderId)
          } else {
            next.add(folderId)
          }
          expandedFolderIds.value = next
        }

        return {
          expandedFolderIds,
          toggle,
          render: () =>
            h(FolderTree, {
              nodes: tree,
              expandedFolderIds: expandedFolderIds.value,
              selectedFolderId: 'root',
              isLoading: false,
              onToggle: toggle,
            }),
        }
      },
      render() {
        return this.render()
      },
    })

    cy.mount(TreeHarness)
    cy.contains('Root').should('be.visible')
    cy.contains('Child').should('not.exist')
    cy.get('button[aria-label="Expand Root"]').click()
    cy.contains('Child').should('be.visible')
    cy.get('button[aria-label="Collapse Root"]').click()
    cy.contains('Child').should('not.exist')
  })

  it('emits the selected folder id', () => {
    const onSelect = cy.spy().as('select')

    cy.mount(FolderTree, {
      props: {
        nodes: tree,
        expandedFolderIds: new Set(['root']),
        selectedFolderId: null,
        isLoading: false,
        onSelect,
      },
    })

    cy.contains('Child').click()
    cy.get('@select').should('have.been.calledWith', 'child')
  })

  it('renders folder and file rows in the contents pane', () => {
    cy.mount(ContentsPane, {
      props: {
        items: contents,
        selectedItemId: null,
        selectedFolderName: 'Root',
        isLoading: false,
      },
    })

    cy.contains('Child').should('be.visible')
    cy.contains('notes.txt').should('be.visible')
    cy.contains('txt').should('be.visible')
  })

  it('file dialog emits typed metadata payloads', () => {
    const onSubmit = cy.spy().as('submit')

    cy.mount(FileFormDialog, {
      props: {
        open: true,
        title: 'New file',
        description: 'Create file metadata.',
        submitLabel: 'Create',
        isSubmitting: false,
        onSubmit,
      },
    })

    cy.get('[data-testid="file-name-input"]').type('notes.txt')
    cy.get('[data-testid="file-size-input"]').type('128')
    cy.get('[data-testid="file-mime-input"]').type('text/plain')
    cy.get('[data-testid="file-extension-input"]').type('txt')
    cy.get('[data-testid="file-submit-button"]').click()
    cy.get('@submit').should('have.been.calledWith', {
      name: 'notes.txt',
      sizeBytes: '128',
      mimeType: 'text/plain',
      extension: 'txt',
      sortOrder: undefined,
    })
  })
})
