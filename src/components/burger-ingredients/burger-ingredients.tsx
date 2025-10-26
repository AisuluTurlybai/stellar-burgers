import { useState, useRef, useEffect, FC, useMemo } from 'react';
import { useInView } from 'react-intersection-observer';

import { TTabMode, TIngredient } from '@utils-types';
import { BurgerIngredientsUI } from '../ui/burger-ingredients';
import {
  selectIngredients,
  selectIsLoading
} from '../../services/reducer/IngredientsSlice';

import { useSelector } from '../../services/store';
import { Preloader } from '../ui';

export const BurgerIngredients: FC = () => {
  /** TODO: взять переменные из стора */
  const items = useSelector(selectIngredients);
  const isLoading = useSelector(selectIsLoading);

  const { buns, mains, sauces } = useMemo(() => {
    const b: TIngredient[] = [];
    const m: TIngredient[] = [];
    const s: TIngredient[] = [];

    for (const it of items) {
      if (it.type === 'bun') b.push(it);
      else if (it.type === 'main') m.push(it);
      else if (it.type === 'sauce') s.push(it);
    }
    return { buns: b, mains: m, sauces: s };
  }, [items]);

  const [currentTab, setCurrentTab] = useState<TTabMode>('bun');
  const titleBunRef = useRef<HTMLHeadingElement>(null);
  const titleMainRef = useRef<HTMLHeadingElement>(null);
  const titleSaucesRef = useRef<HTMLHeadingElement>(null);

  const [bunsRef, inViewBuns] = useInView({
    threshold: 0
  });

  const [mainsRef, inViewFilling] = useInView({
    threshold: 0
  });

  const [saucesRef, inViewSauces] = useInView({
    threshold: 0
  });

  useEffect(() => {
    if (inViewBuns) {
      setCurrentTab('bun');
    } else if (inViewSauces) {
      setCurrentTab('sauce');
    } else if (inViewFilling) {
      setCurrentTab('main');
    }
  }, [inViewBuns, inViewFilling, inViewSauces]);

  const onTabClick = (tab: string) => {
    setCurrentTab(tab as TTabMode);
    if (tab === 'bun')
      titleBunRef.current?.scrollIntoView({ behavior: 'smooth' });
    if (tab === 'main')
      titleMainRef.current?.scrollIntoView({ behavior: 'smooth' });
    if (tab === 'sauce')
      titleSaucesRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  if (isLoading) return <Preloader />;
  if (!items.length)
    return (
      <p className='text text_type_main-default mt-10'>
        Ингредиенты не найдены
      </p>
    );

  return (
    <BurgerIngredientsUI
      currentTab={currentTab}
      buns={buns}
      mains={mains}
      sauces={sauces}
      titleBunRef={titleBunRef}
      titleMainRef={titleMainRef}
      titleSaucesRef={titleSaucesRef}
      bunsRef={bunsRef}
      mainsRef={mainsRef}
      saucesRef={saucesRef}
      onTabClick={onTabClick}
    />
  );
};
