import MetadataEditTable from '@/components/ui/MetadataEditTable'

describe('MetadataEditTable narrator filtering', () => {
  it('warns when renaming to an existing narrator hidden by the filter', () => {
    const visibleNarrator = { id: 'alice', name: 'Alice', numBooks: 2 }
    const hiddenNarrator = { id: 'bianca', name: 'Bianca', numBooks: 5 }

    cy.mount(
      <MetadataEditTable
        libraryId="library"
        items={[visibleNarrator, hiddenNarrator]}
        visibleItems={[visibleNarrator]}
        listType="Narrator"
        onItemEditSaveClick={async () => {}}
        onItemDeleteClick={async () => {}}
      />
    )

    cy.contains('tbody a', 'Bianca').should('not.exist')
    cy.get('tbody button[aria-label="Edit"]').click()
    cy.get('tbody input').clear().type('Bianca{enter}')
    cy.contains('This narrator already exists so they will be merged.').should('be.visible')
  })
})
