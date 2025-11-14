/// <reference types="cypress" />
// ***********************************************
// This example commands.ts shows you how to
// create various custom commands and overwrite
// existing commands.
//
// For more comprehensive examples of custom
// commands please read more here:
// https://on.cypress.io/custom-commands
// ***********************************************
//
//
// -- This is a parent command --
// Cypress.Commands.add('login', (email, password) => { ... })
//
//
// -- This is a child command --
// Cypress.Commands.add('drag', { prevSubject: 'element'}, (subject, options) => { ... })
//
//
// -- This is a dual command --
// Cypress.Commands.add('dismiss', { prevSubject: 'optional'}, (subject, options) => { ... })
//
//
// -- This will overwrite an existing command --
// Cypress.Commands.overwrite('visit', (originalFn, url, options) => { ... })
//
// declare global {
//   namespace Cypress {
//     interface Chainable {
//       login(email: string, password: string): Chainable<void>
//       drag(subject: string, options?: Partial<TypeOptions>): Chainable<Element>
//       dismiss(subject: string, options?: Partial<TypeOptions>): Chainable<Element>
//       visit(originalFn: CommandOriginalFn, url: string, options: Partial<VisitOptions>): Chainable<Element>
//     }
//   }
// }

/* ===================== Универсальные селекторы модалки ===================== */
const MODAL  = '#modals [data-testid="modal"], [data-testid="modal"]';
const TITLE  = '[data-testid="modal-title"]';
const CLOSE  = '[data-testid="modal-close"]';
const OVER   = [
  '#modals [data-testid="modal-overlay"]',
  '#modals [class*="overlay"]',
  '#modals [class*="backdrop"]',
  '[data-testid="modal-overlay"]',
  '[class*="overlay"]',
  '[class*="backdrop"]',
].join(', ');

/* ===================== Вспомогательные функции ===================== */
function clickOutsideModal() {
  cy.get(MODAL).then(($m) => {
    const r = $m[0].getBoundingClientRect();
    cy.window().then((win) => {
      const vw = win.innerWidth, vh = win.innerHeight;
      let x = Math.floor(r.left - 6);
      let y = Math.floor(r.top + r.height / 2);
      if (x < 0) x = Math.min(vw - 2, Math.floor(r.right + 6));
      if (x >= vw) x = vw - 2;
      if (y < 0) y = 2;
      if (y >= vh) y = vh - 2;
      cy.get('body').click(x, y, { force: true });
    });
  });
}

/* ===================== Типизация кастомных команд ===================== */
declare global {
  namespace Cypress {
    interface Chainable {
      assertModalOpen(expectedTitle?: string | RegExp): Chainable<void>;
      closeModal(): Chainable<void>;
      assertModalClosed(): Chainable<void>;
    }
  }
}

/* ===================== Реализация команд ===================== */
Cypress.Commands.add('assertModalOpen', (expectedTitle?: string | RegExp) => {
  cy.get(MODAL, { timeout: 10000 }).should('exist').and('be.visible');

  if (expectedTitle !== undefined) {
    if (expectedTitle instanceof RegExp) {
      cy.get(TITLE).invoke('text').should((t) => expect(t).to.match(expectedTitle));
    } else {
      cy.get(TITLE).should('contain.text', expectedTitle);
    }
  }
});

Cypress.Commands.add('closeModal', () => {
  cy.get(MODAL, { timeout: 10000 }).should('exist');

  cy.get('body').then(($b) => {
    if ($b.find(CLOSE).length) {
      cy.get(CLOSE).find('*').first().click({ force: true });
      return;
    }
    if ($b.find(OVER).length) {
      cy.get(OVER).first().click('topLeft', { force: true });
      return;
    }
    clickOutsideModal();
  });

  cy.get('body').then(($body) => {
    const $m = $body.find(MODAL);
    if ($m.length && $m.is(':visible')) {
      cy.get('body').type('{esc}');
    }
  });

  cy.get(MODAL, { timeout: 10000 }).should('not.exist');
});

Cypress.Commands.add('assertModalClosed', () => {
  cy.get('body').then(($body) => {
    const $m = $body.find(MODAL);
    expect($m.length, 'modal nodes count').to.eq(0);
  });
});

export {};