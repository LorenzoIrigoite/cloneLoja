
import type { Product } from '../types/Product'

const BASE_URL = 'https://fakestoreapi.com/products'

export const getCatalogo = async (): Promise<Product[]> => {
	const response = await fetch(BASE_URL)

	if (!response.ok) {
		throw new Error(`Erro ao carregar produtos: ${response.status}`)
	}

	return response.json()
}