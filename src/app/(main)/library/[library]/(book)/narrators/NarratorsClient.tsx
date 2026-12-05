'use client'

import Dropdown from '@/components/ui/Dropdown'
import MetadataEditTable, { MetadataEditTableItem } from '@/components/ui/MetadataEditTable'
import TextInput from '@/components/ui/TextInput'
import { useLibrary } from '@/contexts/LibraryContext'
import { useGlobalToast } from '@/contexts/ToastContext'
import { useTypeSafeTranslations } from '@/hooks/useTypeSafeTranslations'
import { NarratorObject } from '@/types/api'
import { useLocale } from 'next-intl'
import { useEffect, useMemo, useState, useTransition } from 'react'
import { deleteNarrator, saveNarrator } from './actions'

type NarratorSortOrder = 'name-asc' | 'name-desc' | 'books-desc' | 'books-asc'

export default function NarratorsClient({ libraryId, narrators }: { libraryId: string; narrators: NarratorObject[] }) {
  const { showToast } = useGlobalToast()
  const { setItemCount } = useLibrary()
  const t = useTypeSafeTranslations()
  const locale = useLocale()
  const [nameFilter, setNameFilter] = useState('')
  const [sortOrder, setSortOrder] = useState<NarratorSortOrder>('name-asc')
  const [isPending, startTransition] = useTransition()

  const visibleNarrators = useMemo(() => {
    const query = nameFilter.trim().toLocaleLowerCase(locale)
    const collator = new Intl.Collator(locale, { numeric: true, sensitivity: 'base' })

    return narrators
      .filter((narrator) => narrator.name.toLocaleLowerCase(locale).includes(query))
      .sort((a, b) => {
        const byName = collator.compare(a.name, b.name)
        switch (sortOrder) {
          case 'name-desc':
            return -byName
          case 'books-desc':
            return b.numBooks - a.numBooks || byName
          case 'books-asc':
            return a.numBooks - b.numBooks || byName
          default:
            return byName
        }
      })
  }, [locale, nameFilter, narrators, sortOrder])

  useEffect(() => {
    setItemCount(narrators.length)
    return () => {
      setItemCount(null)
    }
  }, [narrators.length, setItemCount])

  const handleSave = async (item: MetadataEditTableItem, newName: string) => {
    if (isPending) return

    startTransition(async () => {
      const response = await saveNarrator(libraryId, item.id, newName)

      if (response?.updated !== undefined) {
        const numItemsUpdated = response.updated || 0
        showToast(t('MessageItemsUpdated', { 0: numItemsUpdated.toString() }), { type: 'success' })
      }
    })
  }

  const handleDelete = async (item: MetadataEditTableItem) => {
    if (isPending) return

    startTransition(async () => {
      const response = await deleteNarrator(libraryId, item.id)

      if (response?.updated !== undefined) {
        const numItemsUpdated = response.updated || 0
        showToast(t('MessageItemsUpdated', { 0: numItemsUpdated.toString() }), { type: 'success' })
      }
    })
  }

  return (
    <div className="mx-auto max-w-2xl">
      {narrators.length > 0 && (
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end">
          <TextInput className="min-w-0 flex-1" label={t('LabelFilterByName')} type="search" value={nameFilter} onChange={setNameFilter} clearable />
          <Dropdown
            className="sm:w-56"
            label={t('LabelSortBy')}
            value={sortOrder}
            onChange={(value) => setSortOrder(value as NarratorSortOrder)}
            items={[
              { value: 'name-asc', text: t('LabelSortNameAscending') },
              { value: 'name-desc', text: t('LabelSortNameDescending') },
              { value: 'books-desc', text: t('LabelSortMostBooks') },
              { value: 'books-asc', text: t('LabelSortFewestBooks') }
            ]}
          />
        </div>
      )}
      <MetadataEditTable
        libraryId={libraryId}
        items={narrators}
        visibleItems={visibleNarrators}
        onItemEditSaveClick={handleSave}
        onItemDeleteClick={handleDelete}
        listType="Narrator"
      />
    </div>
  )
}
