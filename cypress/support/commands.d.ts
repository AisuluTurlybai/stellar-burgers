declare namespace Cypress {
  interface Chainable {
    /** Проверяет, что модалка открыта */
    assertModalOpen(expectedTitle?: string | RegExp): Chainable<void>;

    /** Закрывает модалку универсально */
    closeModal(): Chainable<void>;

    /** Проверяет, что модалка закрыта */
    assertModalClosed(): Chainable<void>;
  }
}