import type { Product } from '../types/Product'

interface SideNavContainerProps {
	cart: Product[]
}

function SideNavContainer({ cart }: SideNavContainerProps) {
	const cartTotal = cart.reduce((total, product) => total + product.price, 0)

	return (
		<aside className="static flex w-full flex-col bg-[#17171c] p-[18px_20px] text-[#e8e8ed] sm:fixed sm:inset-y-0 sm:left-0 sm:w-60 sm:min-h-screen sm:p-[30px_22px]">
			<a className="text-white no-underline" href="/" aria-label="Página inicial">
				<span className="grid size-[34px] place-items-center rounded-full bg-[#82e5c1] text-[#17171c]">L</span>
			</a>

			<nav className="mt-[22px] grid grid-cols-3 gap-2 sm:mt-[58px] sm:block" aria-label="Navegação principal">
				<a className="block rounded px-[5px] py-2 text-center text-[#17171c] no-underline sm:px-[14px] sm:py-3 sm:text-left" style={{ backgroundColor: '#82e5c1' }} href="#catalogo"> <span>Explorar</span></a>
			</nav>

			<div className="mt-auto hidden border-t border-[#292930] pt-[22px] sm:block">
				<p className="mb-3 text-[#777783]">Seu carrinho</p>
				<div className="flex items-center justify-between rounded-[7px] border border-[#303038] bg-[#202026] p-3">
					<span>Total do carrinho</span> 
					<strong className="rounded-xl bg-[#82e5c1] px-[7px] py-1 text-[#17171c]">R$ {cartTotal.toFixed(2).replace('.', ',')}</strong>
					<button className="grid size-7 place-items-center rounded-xl border-0 bg-red-500 text-white" type="button" aria-label="Fechar">
							<svg className="size-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
    <path d="M6.28 5.22a.75.75 0 0 0-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 1 0 1.06 1.06L10 11.06l3.72 3.72a.75.75 0 1 0 1.06-1.06L11.06 10l3.72-3.72a.75.75 0 0 0-1.06-1.06L10 8.94 6.28 5.22Z" />
  </svg>
					</button>
				</div>

			</div>
		</aside>
	)
}

export default SideNavContainer
