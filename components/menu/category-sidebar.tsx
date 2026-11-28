import type { CategoryId, Translation } from '@/lib/menu-data'
import { CategoryIcon } from './category-icon'

type Props = {
  t: Translation
  categoryIds: CategoryId[]
  activeId: CategoryId
  onSelect: (id: CategoryId) => void
}

export function CategorySidebar({ t, categoryIds, activeId, onSelect }: Props) {
  return (
    <aside className="w-[78px] sm:w-[86px] bg-[#FFEFCB] border-r border-[#023820]/10 flex flex-col flex-shrink-0 z-10 shadow-sm">
      <div className="text-[10px] font-bold text-[#023820]/60 uppercase tracking-wider text-center py-2 border-b border-[#023820]/5 bg-[#FFEFCB]">
        <span>{t.categoriesHeader}</span>
      </div>
      <nav
        aria-label={t.categoriesHeader}
        className="flex-1 overflow-y-auto sidebar-scroller py-2 px-1 flex flex-col gap-1.5"
      >
        {categoryIds.map((id) => {
          const isActive = id === activeId
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelect(id)}
              aria-current={isActive ? 'true' : undefined}
              style={{ minHeight: 58 }}
              className={`cat-btn w-full flex flex-col items-center justify-center p-2 rounded-xl text-center transition-all duration-150 border ${
                isActive
                  ? 'active bg-[#F9A11B] text-[#023820] border-[#EE3F24] shadow-sm font-bold'
                  : 'bg-[#FFF4E6]/90 text-[#023820] border-transparent hover:bg-[#FFF4E6] font-medium'
              }`}
            >
              <span className="w-6 h-6 flex items-center justify-center mb-1 text-inherit">
                <CategoryIcon id={id} />
              </span>
              <span className="text-[11px] leading-tight font-bold tracking-tight">{t.categories[id]}</span>
            </button>
          )
        })}
      </nav>
    </aside>
  )
}
