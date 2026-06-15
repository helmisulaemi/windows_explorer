interface FolderResponseDto {
  id: string
  name: string
  parentId: string | null
  sortOrder: number
  createdAt: string
  updatedAt: string
}

interface FileResponseDto {
  id: string
  name: string
  folderId: string
  sizeBytes: string
  mimeType: string | null
  extension: string | null
  sortOrder: number
  createdAt: string
  updatedAt: string
}

interface TestFixture {
  root: FolderResponseDto
  child: FolderResponseDto
  file: FileResponseDto
}

const apiBaseUrl = Cypress.env('apiBaseUrl') as string

function uniqueName(prefix: string): string {
  return `${prefix}-${Date.now()}-${Cypress._.random(1000, 9999)}`
}

function apiRequest<T>(
  method: 'GET' | 'POST' | 'PATCH' | 'DELETE',
  path: string,
  body?: Record<string, unknown>
): Cypress.Chainable<T> {
  const request = cy
    .request<T>({
      method,
      url: `${apiBaseUrl}${path}`,
      body,
      failOnStatusCode: false,
    })
    .then((response) => {
      expect(response.status).to.be.within(200, 299)

      return response.body
    })

  return request as Cypress.Chainable<T>
}

function createFolder(name: string, parentId: string | null = null): Cypress.Chainable<FolderResponseDto> {
  return apiRequest<FolderResponseDto>('POST', '/folders', {
    name,
    parentId,
  })
}

function createFile(name: string, folderId: string): Cypress.Chainable<FileResponseDto> {
  return apiRequest<FileResponseDto>('POST', '/files', {
    name,
    folderId,
    sizeBytes: '128',
    mimeType: 'text/plain',
    extension: 'txt',
  })
}

function seedExplorerFixture(): Cypress.Chainable<TestFixture> {
  const rootName = uniqueName('cy-root')

  return createFolder(rootName).then((root) =>
    createFolder(`${rootName}-documents`, root.id).then((child) =>
      createFile(`${rootName}-notes.txt`, root.id).then((file) => ({
        root,
        child,
        file,
      }))
    )
  )
}

function cleanupFixture(fixture?: Partial<TestFixture>): void {
  if (fixture?.file?.id) {
    cy.request({
      method: 'DELETE',
      url: `${apiBaseUrl}/files/${fixture.file.id}`,
      failOnStatusCode: false,
    })
  }

  if (fixture?.child?.id) {
    cy.request({
      method: 'DELETE',
      url: `${apiBaseUrl}/folders/${fixture.child.id}`,
      failOnStatusCode: false,
    })
  }

  if (fixture?.root?.id) {
    cy.request({
      method: 'DELETE',
      url: `${apiBaseUrl}/folders/${fixture.root.id}`,
      failOnStatusCode: false,
    })
  }
}

function openSeededRoot(fixture: TestFixture): void {
  cy.visit('/')
  cy.contains('[data-testid="folder-tree-node"]', fixture.root.name).click()
  cy.contains('[data-testid="contents-row"]', fixture.child.name).should('be.visible')
  cy.contains('[data-testid="contents-row"]', fixture.file.name).should('be.visible')
}

describe('Explorer app', () => {
  let fixture: Partial<TestFixture> | undefined

  afterEach(() => {
    cleanupFixture(fixture)
    fixture = undefined
  })

  it('loads the tree and folder contents from the backend', () => {
    seedExplorerFixture().then((seededFixture) => {
      fixture = seededFixture

      openSeededRoot(seededFixture)
    })
  })

  it('creates folder and file metadata through the backend', () => {
    seedExplorerFixture().then((seededFixture) => {
      fixture = seededFixture
      const folderName = `${seededFixture.root.name}-projects`
      const fileName = `${seededFixture.root.name}-todo.md`

      openSeededRoot(seededFixture)

      cy.get('[data-testid="new-folder-button"]').click()
      cy.get('[data-testid="folder-name-input"]').type(folderName)
      cy.get('[data-testid="folder-submit-button"]').click()
      cy.contains('[data-testid="contents-row"]', folderName).should('be.visible')

      cy.get('[data-testid="new-file-button"]').click()
      cy.get('[data-testid="file-name-input"]').type(fileName)
      cy.get('[data-testid="file-size-input"]').type('64')
      cy.get('[data-testid="file-extension-input"]').type('md')
      cy.get('[data-testid="file-submit-button"]').click()
      cy.contains('[data-testid="contents-row"]', fileName).should('be.visible')

      apiRequest<FileResponseDto[]>('GET', `/files?folderId=${seededFixture.root.id}`).then((files) => {
        const createdFile = files.find((file) => file.name === fileName)
        expect(createdFile).to.not.equal(undefined)

        if (createdFile) {
          cy.request({
            method: 'DELETE',
            url: `${apiBaseUrl}/files/${createdFile.id}`,
            failOnStatusCode: false,
          })
        }
      })
      apiRequest<FolderResponseDto[]>('GET', `/folders?parentId=${seededFixture.root.id}`).then((folders) => {
        const createdFolder = folders.find((folder) => folder.name === folderName)

        if (createdFolder) {
          cy.request({
            method: 'DELETE',
            url: `${apiBaseUrl}/folders/${createdFolder.id}`,
            failOnStatusCode: false,
          })
        }
      })
    })
  })

  it('renames a selected file through the backend', () => {
    seedExplorerFixture().then((seededFixture) => {
      fixture = seededFixture
      const renamedFileName = `${seededFixture.root.name}-renamed.txt`

      openSeededRoot(seededFixture)
      cy.contains('[data-testid="contents-row"]', seededFixture.file.name).click()
      cy.get('[data-testid="rename-button"]').click()
      cy.get('[data-testid="file-name-input"]').clear().type(renamedFileName)
      cy.get('[data-testid="file-submit-button"]').click()
      cy.contains('[data-testid="contents-row"]', renamedFileName).should('be.visible')

      apiRequest<FileResponseDto>('GET', `/files/${seededFixture.file.id}`).then((file) => {
        expect(file.name).to.equal(renamedFileName)
      })
    })
  })

  it('deletes a selected file through the backend', () => {
    seedExplorerFixture().then((seededFixture) => {
      fixture = seededFixture

      openSeededRoot(seededFixture)
      cy.contains('[data-testid="contents-row"]', seededFixture.file.name).click()
      cy.get('[data-testid="delete-button"]').click()
      cy.get('[data-testid="delete-confirm-button"]').click()
      cy.contains('[data-testid="contents-row"]', seededFixture.file.name).should('not.exist')

      cy.request({
        method: 'GET',
        url: `${apiBaseUrl}/files/${seededFixture.file.id}`,
        failOnStatusCode: false,
      }).then((response) => {
        expect(response.status).to.equal(404)
      })

      fixture = {
        ...seededFixture,
        file: undefined,
      }
    })
  })

  it('displays backend errors', () => {
    seedExplorerFixture().then((seededFixture) => {
      fixture = seededFixture

      cy.visit('/')
      cy.contains('[data-testid="folder-tree-node"]', seededFixture.root.name).click()
      cy.get('[data-testid="delete-button"]').click()
      cy.get('[data-testid="delete-confirm-button"]').click()
      cy.contains('Folder must be empty before it can be deleted.').should('be.visible')
    })
  })
})
