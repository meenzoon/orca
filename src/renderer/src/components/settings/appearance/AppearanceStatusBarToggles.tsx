import type React from 'react'
import type { StatusBarItem } from '../../../../../shared/ui-chrome/ui-chrome-types'
import type { FeatureInteractionId } from '../../../../../shared/feature-education/interactions/feature-interaction-catalog'
import { SearchableSetting } from '../section-layout/SearchableSetting'
import { Button } from '../../ui/button'
import { useTranslate } from '@/i18n/use-translate'
import { useAppStore } from '../../../store/index'
import { SortableSettingsRows } from '../form-controls/SortableSettingsRows'
import { getStatusBarProviderOrderEntry } from './appearance-status-bar-search'
import { matchesSettingsSearch } from '../search/settings-search'
import {
  isStatusBarUsageProvider,
  normalizeStatusBarProviderOrder
} from '../../../../../shared/status-bar/status-bar-provider-order'
import { SettingsRow, SettingsSwitchRow } from '../form-controls/SettingsFormControls'

type StatusBarToggleEntry = {
  id: StatusBarItem
  title: string
  description: string
  keywords: string[]
  toggleDescription: string
}

function recordStatusBarToggleInteraction(
  id: StatusBarItem,
  recordFeatureInteraction: (feature: FeatureInteractionId) => void
): void {
  if (id === 'resource-usage') {
    recordFeatureInteraction('resource-manager')
  } else if (id === 'ports') {
    recordFeatureInteraction('ports')
  } else if (id === 'ssh') {
    recordFeatureInteraction('ssh')
  } else if (
    id === 'claude' ||
    id === 'codex' ||
    id === 'gemini' ||
    id === 'antigravity' ||
    id === 'opencode-go' ||
    id === 'kimi' ||
    id === 'minimax' ||
    id === 'grok' ||
    id === 'cursor' ||
    id === 'zcode' ||
    id === 'muse' ||
    id === 'deepseek'
  ) {
    recordFeatureInteraction('usage-tracking')
  }
}

export function AppearanceStatusBarToggles({
  toggles,
  statusBarItems,
  toggleStatusBarItem,
  recordFeatureInteraction
}: {
  toggles: readonly StatusBarToggleEntry[]
  statusBarItems: readonly StatusBarItem[]
  toggleStatusBarItem: (id: StatusBarItem) => void
  recordFeatureInteraction: (feature: FeatureInteractionId) => void
}): React.JSX.Element {
  const t = useTranslate()
  const savedOrder = useAppStore((state) => state.statusBarProviderOrder) ?? []
  const setOrder = useAppStore((state) => state.setStatusBarProviderOrder)
  const query = useAppStore((state) => state.settingsSearchQuery)
  const entry = getStatusBarProviderOrderEntry()
  const showOrder = matchesSettingsSearch(query, entry)
  const order = normalizeStatusBarProviderOrder([
    ...savedOrder,
    ...toggles.map((toggle) => toggle.id)
  ])
  const byId = new Map(toggles.map((toggle) => [toggle.id, toggle]))
  const providerRows = order.flatMap((id) => {
    const toggle = byId.get(id)
    return toggle && (showOrder || matchesSettingsSearch(query, toggle)) ? [{ ...toggle, id }] : []
  })
  const renderToggle = (toggle: StatusBarToggleEntry, handle?: React.ReactNode) => (
    <SearchableSetting
      key={toggle.id}
      title={toggle.title}
      description={toggle.description}
      keywords={toggle.keywords}
      forceVisible={showOrder && isStatusBarUsageProvider(toggle.id)}
    >
      <div className={handle ? 'relative pl-8' : undefined}>
        {handle}
        <SettingsSwitchRow
          label={toggle.title}
          description={toggle.toggleDescription}
          checked={statusBarItems.includes(toggle.id)}
          onChange={() => {
            recordStatusBarToggleInteraction(toggle.id, recordFeatureInteraction)
            toggleStatusBarItem(toggle.id)
          }}
          ariaLabel={toggle.title}
        />
      </div>
    </SearchableSetting>
  )
  return (
    <>
      <SearchableSetting {...entry}>
        <SettingsRow
          label={entry.title}
          description={entry.description}
          control={
            <Button
              variant="outline"
              size="sm"
              disabled={savedOrder.length === 0}
              onClick={() => setOrder([])}
            >
              {t('settings.appearance.statusBar.providerOrder.restore', 'Restore default order')}
            </Button>
          }
        />
      </SearchableSetting>
      {providerRows.length > 1 ? (
        <SortableSettingsRows
          items={providerRows}
          renderItem={renderToggle}
          reorder={{
            label: (toggle) => toggle.title,
            move: (movedIds) => {
              // Keep unavailable or search-filtered providers in their saved slots.
              const replacements = new Map(
                providerRows.map(({ id }, index) => [id, movedIds[index]])
              )
              setOrder(order.map((id) => replacements.get(id) ?? id))
            }
          }}
          t={t}
        />
      ) : (
        providerRows.map((toggle) => renderToggle(toggle))
      )}
      {toggles
        .filter((toggle) => !isStatusBarUsageProvider(toggle.id))
        .map((toggle) => renderToggle(toggle))}
    </>
  )
}
