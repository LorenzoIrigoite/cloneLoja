import SideNavContainer from './SideNavContainer'
import CatalogContainer from './CatalogContainer'
import type { Product } from '../types/Product'

interface MainContainerProps {
	cart: Product[]
	onAddToCart: (product: Product) => void
	products: Product[]
	search: string
	onSearchChange: (value: string) => void
	status: 'loading' | 'ready' | 'error'
}

function MainContainer({ cart, onAddToCart, products, search, onSearchChange, status }: MainContainerProps) {
	return (
		<main className="flex min-h-screen flex-col bg-[#f4f0e8] sm:block">
			<SideNavContainer cart={cart} />
			<CatalogContainer
				products={products}
				search={search}
				onSearchChange={onSearchChange}
				status={status}
				onAddToCart={onAddToCart}
			/>
		</main>
	)
}

export default MainContainer
