/// <reference types="cypress" />
const CARD              = '[data-testid="ingredient-card"]';
const ADD_BUTTON        = '[data-testid="add-button"]';
const CONSTRUCTOR_LIST  = '[data-testid="constructor-list"]';
const CONSTRUCTOR_TOTAL = '[data-testid="constructor-total"]';
const BUN_TOP           = '[data-testid="constructor-bun-top"]';
const BUN_BOTTOM        = '[data-testid="constructor-bun-bottom"]';
const CONSTRUCTOR_ITEM  = '[data-testid="constructor-ingredient"]';
const LINK              = '[data-testid="ingredient-link"]';

describe('Конструктор бургера (устойчивые селекторы без панелей)', () => {
  beforeEach(() => {
    cy.intercept(
      'GET',
      'https://norma.education-services.ru/api/ingredients',
      { fixture: 'ingredients.json' }
    ).as('getIngredients');

    cy.visit('/');
    cy.wait('@getIngredients');
  });

  it('табы показывают правильные ингредиенты', () => {
    cy.get(CARD + '[data-type="bun"]')
      .contains('Краторная булка N-200i')
      .closest(CARD)
      .scrollIntoView()
      .should('be.visible');

    cy.contains('Начинки').scrollIntoView().click({ force: true });
    cy.get(CARD + '[data-type="main"]')
      .contains('Биокотлета из марсианской Магнолии')
      .closest(CARD)
      .scrollIntoView()
      .should('be.visible');

    cy.contains('Соусы').scrollIntoView().click({ force: true });
    cy.get(CARD + '[data-type="sauce"]')
      .contains('Соус фирменный Space Sauce')
      .closest(CARD)
      .scrollIntoView()
      .should('be.visible');
  });

  it('минимум: добавляет булку (верх/низ) и считает сумму как цена*2', () => {
    const bun = 'Краторная булка N-200i';

    cy.get(CARD + '[data-type="bun"]')
      .contains(bun)
      .closest(CARD)
      .scrollIntoView()
      .within(() => {
        cy.contains('button,[role="button"]', 'Добавить')
          .scrollIntoView()
          .click({ force: true });
      });

    cy.get(BUN_TOP, { timeout: 10000 }).should('contain.text', bun);
    cy.get(BUN_BOTTOM, { timeout: 10000 }).should('contain.text', bun);

    cy.fixture('ingredients.json').then(fx => {
      const price = fx.data.find(i => i.name === bun)!.price * 2;
      cy.get(CONSTRUCTOR_TOTAL).should('contain.text', price);
    });
  });

  it('идеально: добавляет булку и начинку, сумма = булка*2 + начинка', () => {
    const bun  = 'Краторная булка N-200i';
    const main = 'Биокотлета из марсианской Магнолии';

    cy.get(CARD + '[data-type="bun"]')
      .contains(bun)
      .closest(CARD)
      .scrollIntoView()
      .within(() => {
        cy.contains('button,[role="button"]', 'Добавить')
          .scrollIntoView()
          .click({ force: true });
      });

    cy.contains('Начинки').scrollIntoView().click({ force: true });
    cy.get(CARD + '[data-type="main"]')
      .contains(main)
      .closest(CARD)
      .scrollIntoView()
      .within(() => {
        cy.contains('button,[role="button"]', 'Добавить')
          .scrollIntoView()
          .click({ force: true });
      });

    cy.get(CONSTRUCTOR_LIST, { timeout: 10000 }).should('contain.text', main);

    cy.fixture('ingredients.json').then(fx => {
      const bunP  = fx.data.find(i => i.name === bun)!.price;
      const mainP = fx.data.find(i => i.name === main)!.price;
      const expected = bunP * 2 + mainP;
      cy.get(CONSTRUCTOR_TOTAL).should('contain.text', expected);
    });
  });

  it('в конструкторе появляется столько элементов, сколько добавили', () => {
    const main = 'Биокотлета из марсианской Магнолии';

    cy.contains('Начинки').scrollIntoView().click({ force: true });

    const clickAdd = () => {
      cy.get(CARD + '[data-type="main"]')
        .contains(main)
        .closest(CARD)
        .scrollIntoView()
        .within(() => {
          cy.contains('button,[role="button"]', 'Добавить')
            .scrollIntoView()
            .click({ force: true });
        });
    };

    clickAdd();
    clickAdd();

    cy.get(CONSTRUCTOR_LIST, { timeout: 10000 })
      .find(CONSTRUCTOR_ITEM)
      .should('have.length.at.least', 2);
  });

  it('модалка ингредиента: открывается и показывает контент', () => {
    cy.contains(LINK, 'Краторная булка N-200i')
      .scrollIntoView()
      .click({ force: true });

    cy.assertModalOpen('Детали ингредиента');
    cy.contains(/Краторная булка N-200i/i).should('exist');
  });

  it('модалка ингредиента: закрывается универсально', () => {
    cy.contains(LINK, 'Биокотлета из марсианской Магнолии')
      .scrollIntoView()
      .click({ force: true });

    cy.assertModalOpen();
    cy.closeModal();
    cy.assertModalClosed();
  });

  afterEach(() => {
    cy.window().then((win) => {
      try {
        win.localStorage.clear();
        win.sessionStorage?.clear();
      } catch {}
    });
    cy.visit('/');
  });
});
