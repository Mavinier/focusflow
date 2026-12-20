import { Ionicons } from '@expo/vector-icons'
import { router, useFocusEffect } from 'expo-router'
import { useCallback, useState } from 'react'
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native'

import {
  ActivityAreaRow,
  activityTypeOptions,
  ColorChoices,
  type ActivityAreaFeedback,
} from '../src/components/ActivityAreaEditor'
import { AppScreen } from '../src/components/AppScreen'
import { SurfaceCard } from '../src/components/SurfaceCard'
import { ACTIVITY_COLOR_PALETTE } from '../src/data/activityColors'
import { repositories } from '../src/db/repositories'
import type { Activity } from '../src/db/schema'
import { colors, radii, spacing, typography } from '../src/theme/tokens'
import type { ActivityType } from '../src/types/tracker'

export default function ActivityAreasScreen() {
  const [activities, setActivities] = useState<Activity[]>([])
  const [newAreaName, setNewAreaName] = useState('')
  const [newAreaColor, setNewAreaColor] = useState<string>(ACTIVITY_COLOR_PALETTE[0])
  const [newAreaType, setNewAreaType] = useState<ActivityType>('focus')
  const [newAreaRatio, setNewAreaRatio] = useState('1')
  const [rowFeedback, setRowFeedback] = useState<Record<number, ActivityAreaFeedback | undefined>>({})
  const [newAreaFeedback, setNewAreaFeedback] = useState<ActivityAreaFeedback | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isExpanded, setIsExpanded] = useState(false)

  useFocusEffect(
    useCallback(() => {
      try {
        setActivities(repositories.activities.list())
        setError(null)
      } catch (loadError: unknown) {
        setError(loadError instanceof Error ? loadError.message : 'Unable to load activity areas.')
      }
    }, []),
  )

  function updateActivity(
    id: number,
    key: keyof Pick<Activity, 'name' | 'color' | 'icon' | 'activityType'>,
    value: string,
  ) {
    setActivities((current) => current.map((activity) => (
      activity.id === id ? { ...activity, [key]: value } : activity
    )))
    setRowFeedback((current) => ({ ...current, [id]: undefined }))
  }

  function saveActivity(activity: Activity, offsetRatioInput: string) {
    const parsedOffsetRatio = Number(offsetRatioInput)
    if (
      activity.activityType === 'entertainment' &&
      (!offsetRatioInput.trim() || !Number.isFinite(parsedOffsetRatio) || parsedOffsetRatio <= 0)
    ) {
      setRowFeedback((current) => ({
        ...current,
        [activity.id]: {
          message: 'Focus offset must be a positive number before saving.',
          type: 'error',
        },
      }))
      return
    }

    try {
      const updated = repositories.activities.update(activity.id, {
        name: activity.name.trim(),
        color: activity.color,
        icon: activity.icon,
        activityType: activity.activityType as ActivityType,
        offsetRatio: activity.activityType === 'entertainment' ? parsedOffsetRatio : 1,
      })
      if (!updated) throw new Error('Activity area was not found.')
      setActivities((current) => current.map((item) => item.id === updated.id ? updated : item))
      setRowFeedback((current) => ({
        ...current,
        [updated.id]: { message: `${updated.name} updated.`, type: 'success' },
      }))
      setError(null)
    } catch (saveError: unknown) {
      setRowFeedback((current) => ({
        ...current,
        [activity.id]: {
          message: saveError instanceof Error ? saveError.message : 'Unable to update activity area.',
          type: 'error',
        },
      }))
    }
  }

  function toggleActivity(activity: Activity) {
    try {
      const updated = repositories.activities.update(activity.id, {
        isActive: activity.isActive ? 0 : 1,
      })
      if (!updated) throw new Error('Activity area was not found.')
      setActivities((current) => current.map((item) => item.id === updated.id ? updated : item))
      setRowFeedback((current) => ({
        ...current,
        [updated.id]: {
          message: updated.isActive
            ? `${updated.name} restored for new sessions.`
            : `${updated.name} archived. Existing sessions are preserved.`,
          type: 'success',
        },
      }))
      setError(null)
    } catch (toggleError: unknown) {
      setRowFeedback((current) => ({
        ...current,
        [activity.id]: {
          message: toggleError instanceof Error ? toggleError.message : 'Unable to update activity area.',
          type: 'error',
        },
      }))
    }
  }

  function addActivity() {
    const name = newAreaName.trim()
    if (!name) {
      setNewAreaFeedback({ message: 'Enter a name for the new activity area.', type: 'error' })
      return
    }

    const parsedOffsetRatio = Number(newAreaRatio)
    if (
      newAreaType === 'entertainment' &&
      (!newAreaRatio.trim() || !Number.isFinite(parsedOffsetRatio) || parsedOffsetRatio <= 0)
    ) {
      setNewAreaFeedback({
        message: 'Focus offset must be a positive number before saving.',
        type: 'error',
      })
      return
    }

    try {
      const created = repositories.activities.create({
        name,
        color: newAreaColor,
        icon: 'notes',
        activityType: newAreaType,
        offsetRatio: newAreaType === 'entertainment' ? parsedOffsetRatio : 1,
      })
      setActivities((current) => (
        [...current, created].sort((first, second) => first.name.localeCompare(second.name))
      ))
      setNewAreaName('')
      setNewAreaType('focus')
      setNewAreaRatio('1')
      setNewAreaFeedback({ message: `${created.name} added.`, type: 'success' })
      setError(null)
    } catch (createError: unknown) {
      setNewAreaFeedback({
        message: createError instanceof Error ? createError.message : 'Unable to add activity area.',
        type: 'error',
      })
    }
  }

  return (
    <AppScreen
      subtitle="Create, organize, and tune the areas where your time goes."
      title="Activity areas"
    >
      <Pressable
        accessibilityRole="button"
        onPress={() => router.back()}
        style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}
      >
        <Ionicons color={colors.accent} name="arrow-back" size={18} />
        <Text style={styles.backButtonText}>Back to settings</Text>
      </Pressable>

      {error ? <Text style={styles.errorText}>{error}</Text> : null}

      <SurfaceCard
        description="Archived areas stay in your history but are hidden when logging new sessions."
        title={`${activities.length} configured area${activities.length === 1 ? '' : 's'}`}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ expanded: isExpanded }}
          accessibilityHint="Expand or collapse the activity area list"
          onPress={() => setIsExpanded((expanded) => !expanded)}
          style={({ pressed }) => [styles.listToggle, pressed && styles.pressed]}
        >
          <Text style={styles.listToggleText}>
            {isExpanded ? 'Hide activity areas' : 'Show activity areas'}
          </Text>
          <Ionicons
            color={colors.accent}
            name={isExpanded ? 'chevron-up' : 'chevron-down'}
            size={18}
          />
        </Pressable>
        {isExpanded ? (
          <View style={styles.activityList}>
            {activities.map((activity) => (
              <ActivityAreaRow
                activity={activity}
                feedback={rowFeedback[activity.id]}
                key={`${activity.id}-${activity.offsetRatio}`}
                onChange={updateActivity}
                onSave={saveActivity}
                onToggleActive={toggleActivity}
              />
            ))}
          </View>
        ) : (
          <Text style={styles.summaryText}>
            Expand the list to edit names, types, colors, ratios, or archive state.
          </Text>
        )}
      </SurfaceCard>

      <SurfaceCard
        description="Focus areas count toward your goal. Entertainment uses its configured offset ratio."
        title="Add an activity area"
      >
        <Text style={styles.fieldLabel}>Name</Text>
        <TextInput
          onChangeText={(value) => {
            setNewAreaName(value)
            setNewAreaFeedback(null)
          }}
          placeholder="e.g. Algorithms or Gaming"
          placeholderTextColor={colors.textSubtle}
          style={styles.input}
          value={newAreaName}
        />
        <Text style={styles.fieldLabel}>Color</Text>
        <ColorChoices selectedColor={newAreaColor} onSelect={setNewAreaColor} />
        <Text style={styles.fieldLabel}>Activity type</Text>
        <View style={styles.choiceRow}>
          {activityTypeOptions.map((option) => (
            <Pressable
              accessibilityLabel={`New activity type ${option.label}`}
              accessibilityRole="button"
              key={option.value}
              onPress={() => {
                setNewAreaType(option.value)
                setNewAreaFeedback(null)
              }}
              style={[
                styles.smallChoice,
                newAreaType === option.value && styles.smallChoiceSelected,
              ]}
            >
              <Text style={styles.smallChoiceText}>{option.label}</Text>
            </Pressable>
          ))}
        </View>
        {newAreaType === 'entertainment' ? (
          <View style={styles.ratioRow}>
            <Text style={styles.settingDescription}>Focus offset</Text>
            <TextInput
              accessibilityLabel="New activity focus offset ratio"
              keyboardType="decimal-pad"
              onChangeText={(value) => {
                setNewAreaRatio(value)
                setNewAreaFeedback(null)
              }}
              style={styles.ratioInput}
              value={newAreaRatio}
            />
            <Text style={styles.settingDescription}>focus hours per entertainment hour</Text>
          </View>
        ) : null}
        {newAreaFeedback ? (
          <Text style={newAreaFeedback.type === 'error' ? styles.errorText : styles.messageText}>
            {newAreaFeedback.message}
          </Text>
        ) : null}
        <Pressable
          accessibilityRole="button"
          onPress={addActivity}
          style={({ pressed }) => [styles.primaryButton, pressed && styles.primaryButtonPressed]}
        >
          <Text style={styles.primaryButtonText}>Add activity area</Text>
        </Pressable>
      </SurfaceCard>
    </AppScreen>
  )
}

const styles = StyleSheet.create({
  backButton: {
    alignItems: 'center',
    alignSelf: 'flex-start',
    flexDirection: 'row',
    gap: spacing.xs,
    minHeight: 40,
  },
  backButtonText: {
    ...typography.label,
    color: colors.accent,
  },
  errorText: {
    ...typography.label,
    color: colors.danger,
  },
  messageText: {
    ...typography.label,
    color: colors.success,
  },
  summaryText: {
    ...typography.body,
    color: colors.textMuted,
  },
  activityList: {
    gap: spacing.xl,
  },
  listToggle: {
    alignItems: 'center',
    backgroundColor: colors.surfaceRaised,
    borderRadius: radii.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    minHeight: 46,
    paddingHorizontal: spacing.md,
  },
  listToggleText: {
    ...typography.label,
    color: colors.accent,
  },
  fieldLabel: {
    ...typography.label,
    color: colors.textSubtle,
    marginBottom: spacing.xs,
  },
  input: {
    ...typography.body,
    backgroundColor: colors.surfaceRaised,
    borderColor: colors.border,
    borderRadius: radii.md,
    borderWidth: 1,
    color: colors.text,
    minHeight: 46,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  choiceRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  ratioRow: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  ratioInput: {
    ...typography.body,
    backgroundColor: colors.surfaceRaised,
    borderColor: colors.border,
    borderRadius: radii.sm,
    borderWidth: 1,
    color: colors.text,
    minWidth: 58,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    textAlign: 'center',
  },
  settingDescription: {
    ...typography.body,
    color: colors.textMuted,
  },
  smallChoice: {
    backgroundColor: colors.surfaceRaised,
    borderColor: colors.border,
    borderRadius: radii.pill,
    borderWidth: 1,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  smallChoiceSelected: {
    borderColor: colors.accent,
  },
  smallChoiceText: {
    color: colors.textMuted,
    fontSize: 10,
    fontWeight: '600',
  },
  primaryButton: {
    alignItems: 'center',
    backgroundColor: colors.accent,
    borderRadius: radii.md,
    justifyContent: 'center',
    minHeight: 48,
  },
  primaryButtonPressed: {
    backgroundColor: colors.accentPressed,
  },
  primaryButtonText: {
    ...typography.label,
    color: colors.accentText,
  },
  pressed: {
    backgroundColor: colors.surfaceRaised,
  },
})
