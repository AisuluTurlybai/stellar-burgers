const CARD              = '[data-testid="ingredient-card"]';
const CONSTRUCTOR_LIST  = '[data-testid="constructor-list"]';
const CONSTRUCTOR_TOTAL = '[data-testid="constructor-total"]';
const BUN_TOP           = '[data-testid="constructor-bun-top"]';
const BUN_BOTTOM        = '[data-testid="constructor-bun-bottom"]';
const CONSTRUCTOR_ITEM  = '[data-testid="constructor-ingredient"]';
const MODAL             = '[data-testid="modal"]';

const addByName = (name: string) => {
  cy.get(CARD).contains(name).closest(CARD).within(() => {
    cy.contains('button,[role="button"]', 'Добавить').click({ force: true });
  });
};

describe('Создание заказа', () => {
  beforeEach(() => {
    cy.intercept('GET', '**/api/ingredients', { fixture: 'ingredients.json' }).as('getIngredients');

    cy.intercept('GET', '**/api/auth/user',   { fixture: 'user.json' }).as('getUser');

    cy.intercept('POST', '**/api/orders', (req) => {
      req.reply({ statusCode: 200, fixture: 'create-order.json' });
    }).as('createOrder');

    cy.intercept('GET', '**/api/orders/all', { body: { success: true, orders: [], total: 0, totalToday: 0 } }).as('getFeed');

    cy.setCookie('accessToken',  'Bearer testAccessToken123');
    cy.setCookie('refreshToken', 'testRefreshToken123');
    cy.window().then((win) => {
      win.localStorage.setItem('accessToken',  'Bearer testAccessToken123');
      win.localStorage.setItem('refreshToken', 'testRefreshToken123');
    });

    cy.visit('/');

    cy.wait('@getIngredients');
    cy.wait('@getUser');
  });

  it('оформляет заказ и очищает конструктор', () => {
    const bunName  = 'Краторная булка N-200i';
    const mainName = 'Биокотлета из марсианской Магнолии';

    addByName(bunName);
    addByName(mainName);

    cy.get(BUN_TOP,    { timeout: 10000 }).should('contain.text', bunName);
    cy.get(BUN_BOTTOM, { timeout: 10000 }).should('contain.text', bunName);
    cy.get(CONSTRUCTOR_LIST, { timeout: 10000 }).should('contain.text', mainName);

    cy.contains('button,[role="button"]', 'Оформить заказ')
      .scrollIntoView()
      .click({ force: true });

    cy.wait('@createOrder');

    cy.fixture('create-order.json').then(({ order }) => {
      cy.assertModalOpen();
      cy.get(MODAL).should('contain.text', String(order.number));
    });

    cy.closeModal();
    cy.assertModalClosed();

    cy.get('body').find(BUN_TOP).should('have.length', 0);
    cy.get('body').find(BUN_BOTTOM).should('have.length', 0);
    cy.get(CONSTRUCTOR_LIST).find(CONSTRUCTOR_ITEM).should('have.length', 0);

    cy.get(CONSTRUCTOR_TOTAL).should(($t) => {
      const text = $t.text().trim();
      expect(text).to.match(/^(0|)$/);
    });
  });

  afterEach(() => {
    cy.window().then((win) => {
      try {
        win.localStorage.clear();
        win.sessionStorage?.clear();
      } catch {}
    });
    cy.clearCookies();
  });
});
