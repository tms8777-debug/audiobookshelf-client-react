'use client'

import LibrarySortDropdown from '@/app/(main)/library/[library]/LibrarySortDropdown'
import MetadataEditTable, { MetadataEditTableItem } from '@/components/ui/MetadataEditTable'
import TextInput from '@/components/ui/TextInput'
import { useLibrary } from '@/contexts/LibraryContext'
import { useGlobalToast } from '@/contexts/ToastContext'
import { useTypeSafeTranslations } from '@/hooks/useTypeSafeTranslations'
import { NarratorObject } from '@/types/api'
import { useLocale } from 'next-intl'
import { useEffect, useMemo, useState, useTransition } from 'react'
import { deleteNarrator, saveNarrator } from './actions'

export default function NarratorsClient({ libraryId, narrators }: { libraryId: string; narrators: NarratorObject[] }) {
  const { showToast } = useGlobalToast()
  const { isSettingsLoaded, narratorSort, setItemCount, setToolbarExtras, updateSetting } = useLibrary()
  const t = useTypeSafeTranslations()
  const locale = useLocale()
  const [nameFilter, setNameFilter] = useState('')
  const sortBy = narratorSort?.by === 'numBooks' ? 'numBooks' : 'name'
  const descending = narratorSort?.descending === true
  const [isPending, startTransition] = useTransition()

  const visibleNarrators = useMemo(() => {
    const query = nameFilter.trim().toLocaleLowerCase(locale)
    const collator = new Intl.Collator(locale, { numeric: true, sensitivity: 'base' })

    return narrators
      .filter((narrator) => narrator.name.toLocaleLowerCase(locale).includes(query))
      .sort((a, b) => {
        const byName = collator.compare(a.name, b.name)
        if (sortBy === 'name') return descending ? -byName : byName
        const bookCountOrder = descending ? b.numBooks - a.numBooks : a.numBooks - b.numBooks
        return bookCountOrder || byName
      })
  }, [descending, locale, nameFilter, narrators, sortBy])

  useEffect(() => {
    setItemCount(narrators.length)
    return () => {
      setItemCount(null)
    }
  }, [narrators.length, setItemCount])

  useEffect(() => {
    return () => setToolbarExtras(null)
  }, [setToolbarExtras])

  useEffect(() => {
    setToolbarExtras(
      isSettingsLoaded && narrators.length > 0 ? (
        <>
          <TextInput
            className="min-w-0 text-xs sm:w-48 sm:flex-none"
            ariaLabel={t('LabelFilterByName')}
            placeholder={t('LabelFilterByName')}
            size="small"
            type="search"
            value={nameFilter}
            onChange={setNameFilter}
            clearable
          />
          <LibrarySortDropdown
            items={[
              { value: 'name', text: t('LabelName') },
              { value: 'numBooks', text: t('LabelNumberOfBooks') }
            ]}
            sortBy={sortBy}
            descending={descending}
            onChange={(value) => {
              const by = value === 'numBooks' ? 'numBooks' : 'name'
              updateSetting('narratorSort', { by, descending: sortBy === by && !descending })
            }}
          />
        </>
      ) : null
    )
  }, [descending, isSettingsLoaded, nameFilter, narrators.length, setToolbarExtras, sortBy, t, updateSetting])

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
