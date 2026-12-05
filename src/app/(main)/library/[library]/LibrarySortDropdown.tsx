'use client'

import Dropdown, { DropdownItem } from '@/components/ui/Dropdown'
import { useTypeSafeTranslations } from '@/hooks/useTypeSafeTranslations'

interface LibrarySortDropdownProps {
  items: DropdownItem[]
  sortBy: string
  descending: boolean
  onChange: (value: string | number) => void
}

export default function LibrarySortDropdown({ items, sortBy, descending, onChange }: LibrarySortDropdownProps) {
  const t = useTypeSafeTranslations()
  const directionLabel = t(descending ? 'LabelSortDescending' : 'LabelSortAscending')
  const directionIcon = descending ? 'expand_more' : 'expand_less'

  const sortItems = items.map((item) =>
    item.value === sortBy
      ? {
          ...item,
          rightIcon: (
            <span className="material-symbols text-xl text-yellow-400" aria-label={directionLabel}>
              {directionIcon}
            </span>
          )
        }
      : item
  )

  return (
    <div className="relative h-9 min-w-0 max-sm:w-auto max-sm:max-w-none max-sm:flex-none sm:w-48 sm:max-w-48 sm:flex-none">
      <Dropdown
        value={sortBy}
        items={sortItems}
        onChange={onChange}
        size="auto"
        rightIcon={
          <span className="material-symbols text-lg text-yellow-400" aria-label={directionLabel}>
            {directionIcon}
          </span>
        }
        className="h-full text-xs"
        highlightSelected
        menuMaxHeight="none"
        usePortal
        wrapText
        ariaLabel={t('LabelSortBy')}
        mobileIcon="sort"
      />
    </div>
  )
}
