describe('Book Details', () => {
  it('loads a book page', () => {
    cy.loginAsAdmin();
    // Try to load The Lord of the Rings
    cy.visit('/book/OL27320234M');

    cy.get('[data-testid=media-title]').should(
      'contain',
      'The Lord of the Rings'
    );
  });
});
