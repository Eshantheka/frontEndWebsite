import { getAllProducts, getCategories, getProduct } from '../api/client.js';
import { useAsync } from './useAsync.js';


export const useProducts = () => useAsync(getAllProducts, []);
export const useCategories = () => useAsync(getCategories, []);
export const useProduct = (id) => useAsync(() => getProduct(id), [id]);
