import { useState } from 'react'
import ProfileContainer from './ProfileContainer'
import SearchContainer from './SearchContainer'
import type { Product } from '../types/Product'

interface CatalogContainerProps {
	products: Product[]
	search: string
	onSearchChange: (value: string) => void
	status: 'loading' | 'ready' | 'error'
	onAddToCart: (product: Product) => void
}

function CatalogContainer({ products, search, onSearchChange, status, onAddToCart }: CatalogContainerProps) {
	const term = search.trim().toLowerCase()
	const [sortOrder, setSortOrder] = useState('default')
	const filteredProducts = products.filter(({ title, category }) =>
		`${title} ${category}`.toLowerCase().includes(term),
	)
	const sortedProducts = [...filteredProducts].sort((firstProduct, secondProduct) => {
		if (sortOrder === 'highest') return secondProduct.price - firstProduct.price
		if (sortOrder === 'lowest') return firstProduct.price - secondProduct.price
		return 0
	})

	return (
		<div className="w-full sm:ml-60 sm:w-[calc(100%-theme(spacing.60))]">
			<ProfileContainer />
			<SearchContainer search={search} onSearchChange={onSearchChange} sortOrder={sortOrder} onSortChange={setSortOrder} />

			<section className="px-5 pb-[70px] pt-[35px] text-[#24302f] sm:px-[clamp(24px,5vw,72px)]" id="catalogo" aria-label="Catálogo de produtos">
				<div className="mb-[27px] flex items-center justify-between border-b border-[#d8d2c7] pb-2 max-sm:flex-col max-sm:items-start max-sm:gap-[5px]">
					<strong>Todos os produtos</strong>
					<span>{filteredProducts.length} produtos</span>
				</div>

				{status === 'loading' && <p className="py-[25px] text-[#68726d]">Carregando produtos...</p>}
				{status === 'error' && <p className="py-[25px] text-[#d85d3b]">Não foi possível carregar o catálogo.</p>}
				{status === 'ready' && filteredProducts.length === 0 && <p className="py-[25px] text-[#68726d]">Nenhum produto encontrado.</p>}

				<div className="grid grid-cols-2 gap-3 sm:grid-cols-[repeat(auto-fill,minmax(190px,1fr))] sm:gap-5">
					{sortedProducts.map((product) => (
						<article className="overflow-hidden rounded-md border border-[#d8d2c7] bg-[#fffdf9]" key={product.id}>
							<div className="grid h-[150px] place-items-center overflow-hidden bg-[#f0f0ec] p-[14px] sm:h-[220px] sm:p-6">
								<img className="block size-full object-cover" src={product.image} alt={product.title} loading="lazy" />
							</div>
							<p className="mx-4 mb-[7px] mt-4 text-[#d85d3b]">{product.category}</p>
							<h3 className="mx-4 mb-3 min-h-[42px]">{product.title}</h3>
							<div className="mx-4 mb-4 flex items-center justify-between">
								<strong>R$ {product.price.toFixed(2).replace('.', ',')}</strong>
								<button className="grid size-7 place-items-center rounded-full border-0 bg-[#82e5c1] text-[#101014]" type="button" aria-label={`Adicionar ${product.title} ao carrinho`} onClick={() => onAddToCart(product)}>+</button>
							</div>
						</article>
					))}
				</div>
			</section>
		</div>
	)
}

export default CatalogContainer
