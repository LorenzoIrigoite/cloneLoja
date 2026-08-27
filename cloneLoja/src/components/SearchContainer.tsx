interface SearchContainerProps {
	search: string
	onSearchChange: (value: string) => void
	sortOrder: string
	onSortChange: (value: string) => void
}

function SearchContainer({ search, onSearchChange, sortOrder, onSortChange }: SearchContainerProps) {
	return (
		<div className="flex flex-col items-stretch gap-3 bg-[#f4f0e8] px-5 py-[22px] sm:flex-row sm:items-center sm:px-[clamp(24px,5vw,72px)]">
			<label className="flex w-full items-center gap-2 rounded border border-[#d8d2c7] bg-[#fffdf9] px-[14px] sm:max-w-[520px]">
				<span className="sr-only">Buscar produtos</span>
				<span aria-hidden="true">⌕</span>
				<input
					className="w-full border-0 bg-transparent py-3 outline-0"
					type="search"
					placeholder="Buscar no catálogo"
					value={search}
					onChange={(event) => onSearchChange(event.target.value)}
				/>
			</label>
			<select className="rounded border border-[#d8d2c7] bg-[#fffdf9] p-3 text-[#24302f]" value={sortOrder} onChange={(event) => onSortChange(event.target.value)}>
				<option value="default">Ordenar por</option>
				<option value="highest">Maior preço</option>
				<option value="lowest">Menor preço</option>
			</select>
		</div>
	)
}

export default SearchContainer
