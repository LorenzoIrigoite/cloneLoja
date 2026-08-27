import { useEffect, useState } from 'react'
import { getCatalogo } from '../service/api'
import MainContainer from '../components/MainContainer'
import type { Product } from '../types/Product'

function Home() {
	const [products, setProducts] = useState<Product[]>([])
	const [search, setSearch] = useState('')
	const [cart, setCart] = useState<Product[]>([])
	const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')

	function addToCart(product: Product) {
		setCart((items) => [...items, product])
	}

	useEffect(() => {
		let active = true

		getCatalogo()
			.then((catalog) => {
				if (active) {
					setProducts(catalog)
					setStatus('ready')
				}
			})
			.catch(() => {
				if (active) setStatus('error')
			})

		return () => {
			active = false
		}
	}, [])

	return (
		<MainContainer
			cart={cart}
			onAddToCart={addToCart}
			products={products}
			search={search}
			onSearchChange={setSearch}
			status={status}
		/>
	)
}

export default Home;