const treeResponse = [
  {
    id: 'root',
    name: 'Root',
    parentId: null,
    sortOrder: 0,
    children: [
      {
        id: 'documents',
        name: 'Documents',
        parentId: 'root',
        sortOrder: 0,
        children: [],
      },
    ],
  },
]

const contentsResponse = [
  {
    type: 'folder',
    id: 'documents',
    name: 'Documents',
    parentId: 'root',
    sortOrder: 0,
    createdAt: '2026-06-13T00:00:00.000Z',
    updatedAt: '2026-06-13T00:00:00.000Z',
  },
  {
    type: 'file',
    id: 'notes',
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

function interceptExplorerReads(): void {
  cy.intercept('GET', '**/api/v1/explorer/tree', treeResponse).as('tree')
  cy.intercept('GET', '**/api/v1/explorer/folders/root/contents', contentsResponse).as('contents')
}

describe('Explorer app', () => {
  it('loads the tree and folder contents', () => {
    interceptExplorerReads()

    cy.visit('/')
    cy.wait('@tree')
    cy.contains('Root').click()
    cy.wait('@contents')
    cy.contains('Documents').should('be.visible')
    cy.contains('notes.txt').should('be.visible')
  })

  it('creates folder and file metadata', () => {
    interceptExplorerReads()
    cy.intercept('POST', '**/api/v1/folders', (req) => {
      expect(req.body).to.deep.include({
        name: 'Projects',
        parentId: 'root',
      })
      req.reply({
        id: 'projects',
        name: 'Projects',
        parentId: 'root',
        sortOrder: 0,
        createdAt: '2026-06-13T00:00:00.000Z',
        updatedAt: '2026-06-13T00:00:00.000Z',
      })
    }).as('createFolder')
    cy.intercept('POST', '**/api/v1/files', (req) => {
      expect(req.body).to.deep.include({
        name: 'todo.md',
        folderId: 'root',
        sizeBytes: '64',
      })
      req.reply({
        id: 'todo',
        name: 'todo.md',
        folderId: 'root',
        sizeBytes: '64',
        mimeType: null,
        extension: 'md',
        sortOrder: 0,
        createdAt: '2026-06-13T00:00:00.000Z',
        updatedAt: '2026-06-13T00:00:00.000Z',
      })
    }).as('createFile')

    cy.visit('/')
    cy.contains('Root').click()
    cy.wait('@contents')

    cy.get('[data-testid="new-folder-button"]').click()
    cy.get('[data-testid="folder-name-input"]').type('Projects')
    cy.get('[data-testid="folder-submit-button"]').click()
    cy.wait('@createFolder')

    cy.get('[data-testid="new-file-button"]').click()
    cy.get('[data-testid="file-name-input"]').type('todo.md')
    cy.get('[data-testid="file-size-input"]').type('64')
    cy.get('[data-testid="file-extension-input"]').type('md')
    cy.get('[data-testid="file-submit-button"]').click()
    cy.wait('@createFile')
  })

  it('renames a selected file', () => {
    interceptExplorerReads()
    cy.intercept('PATCH', '**/api/v1/files/notes', (req) => {
      expect(req.body).to.deep.include({
        name: 'renamed.txt',
      })
      req.reply({
        id: 'notes',
        name: 'renamed.txt',
        folderId: 'root',
        sizeBytes: '128',
        mimeType: 'text/plain',
        extension: 'txt',
        sortOrder: 0,
        createdAt: '2026-06-13T00:00:00.000Z',
        updatedAt: '2026-06-13T00:00:00.000Z',
      })
    }).as('renameFile')

    cy.visit('/')
    cy.contains('Root').click()
    cy.wait('@contents')
    cy.contains('[data-testid="contents-row"]', 'notes.txt').click()
    cy.get('[data-testid="rename-button"]').click()
    cy.get('[data-testid="file-name-input"]').clear().type('renamed.txt')
    cy.get('[data-testid="file-submit-button"]').click()
    cy.wait('@renameFile')
    cy.wait('@tree')
    cy.wait('@contents')
  })

  it('deletes a selected file', () => {
    interceptExplorerReads()
    cy.intercept('DELETE', '**/api/v1/files/notes', {
      id: 'notes',
      name: 'notes.txt',
      folderId: 'root',
      sizeBytes: '128',
      mimeType: 'text/plain',
      extension: 'txt',
      sortOrder: 0,
      createdAt: '2026-06-13T00:00:00.000Z',
      updatedAt: '2026-06-13T00:00:00.000Z',
    }).as('deleteFile')

    cy.visit('/')
    cy.contains('Root').click()
    cy.wait('@contents')
    cy.contains('[data-testid="contents-row"]', 'notes.txt').click()
    cy.get('[data-testid="delete-button"]').click()
    cy.get('[data-testid="delete-confirm-button"]').click()
    cy.wait('@deleteFile')
  })

  it('displays API errors', () => {
    cy.intercept('GET', '**/api/v1/explorer/tree', {
      statusCode: 500,
      body: {
        error: {
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Backend failed',
        },
      },
    })

    cy.visit('/')
    cy.contains('Backend failed').should('be.visible')
  })
})
