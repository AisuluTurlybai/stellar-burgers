import { FC, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Preloader } from '../ui/preloader';
import { IngredientDetailsUI } from '../ui/ingredient-details';
import {
  selectIngredients,
  selectIsLoading,
  fetchIngredients
} from '../../services/reducer/IngredientsSlice';
import { useSelector } from '../../services/store';

export const IngredientDetails: FC = () => {
  const { id } = useParams<{ id: string }>();

  const items = useSelector(selectIngredients);
  const loading = useSelector(selectIsLoading);

  const ingredientData = items.find((i) => i._id === id) || null;

  if (loading || items.length === 0) {
    return <Preloader />;
  }

  if (!ingredientData) {
    return (
      <div className='text text_type_main-default'>Ингредиент не найден</div>
    );
  }

  return <IngredientDetailsUI ingredientData={ingredientData} />;
};
