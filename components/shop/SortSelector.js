'use client'

export default function SortSelector({ current }) {
    const options = [
        { value: '-createdAt', label: 'Newest' },
        { value: 'price', label: 'Price: Low to High' },
        { value: '-price', label: 'Price: High to Low' },
        { value: '-ratings.average', label: 'Top Rated' },
    ]

    const handleChange = (e) => {
        const url = new URL(window.location.href)
        url.searchParams.set('sort', e.target.value)
        url.searchParams.delete('page')
        window.location.href = url.toString()
    }

    return (
        <form>
            <select
                name="sort"
                defaultValue={current || '-createdAt'}
                onChange={handleChange}
                className="bg-ravage-surface border border-ravage-border text-white text-sm py-2 px-3 outline-none focus:border-ravage-red font-condensed"
            >
                {options.map((o) => (
                    <option key={o.value} value={o.value}>
                        {o.label}
                    </option>
                ))}
            </select>
        </form>
    )
}