import { useCallback, useMemo, useState } from 'react';
import { FlatList, Pressable, RefreshControl, Text, TextInput, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../core/theme';
import { Body, Card } from '../../core/ui';
import { levelLabelShort } from './levels';
import { clearRecentScans, loadRecentScans, removeRecentScan, type RecentScan } from './recentScans';

interface SavedScansScreenProps {
  onOpen: (scan: RecentScan) => void;
  onBack: () => void;
}

export function SavedScansScreen({ onOpen, onBack }: SavedScansScreenProps) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const [items, setItems] = useState<RecentScan[]>([]);
  const [query, setQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    setItems(await loadRecentScans());
    setRefreshing(false);
  }, []);

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh]),
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter((item) =>
      [item.name, item.headline, item.phone, item.city, levelLabelShort(item.level)]
        .filter(Boolean)
        .some((field) => String(field).toLowerCase().includes(q)),
    );
  }, [items, query]);

  return (
    <View testID="saved-scans-screen" style={{ flex: 1, backgroundColor: t.colors.background }}>
      <View style={{ paddingTop: insets.top + 8, paddingHorizontal: 16, paddingBottom: 12, gap: 12 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Pressable testID="saved-scans-back-button" accessibilityRole="button" onPress={onBack} style={{ paddingVertical: 10, paddingRight: 12 }}>
            <Text style={{ color: t.colors.text, fontSize: 16, fontWeight: '700' }}>← Back</Text>
          </Pressable>
          {items.length > 0 ? (
            <Pressable
              testID="saved-scans-clear-button"
              accessibilityRole="button"
              onPress={() => clearRecentScans().then(() => setItems([]))}
              style={{ paddingVertical: 10, paddingLeft: 12 }}
            >
              <Text style={{ color: t.colors.danger, fontWeight: '700', fontSize: 14 }}>Clear all</Text>
            </Pressable>
          ) : null}
        </View>
        <Text style={{ color: t.colors.text, fontSize: 28, fontWeight: '800' }}>Saved scans</Text>
        <TextInput
          testID="saved-scans-search-input"
          value={query}
          onChangeText={setQuery}
          placeholder="Search by name, phone, city or level"
          placeholderTextColor={t.colors.textMuted}
          autoCapitalize="none"
          returnKeyType="search"
          clearButtonMode="while-editing"
          style={{
            borderWidth: 1,
            borderColor: t.colors.border,
            backgroundColor: t.colors.surface,
            color: t.colors.text,
            borderRadius: 14,
            paddingHorizontal: 16,
            paddingVertical: 12,
            fontSize: 15,
          }}
        />
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.link}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: insets.bottom + 16, gap: 10 }}
        ListEmptyComponent={
          <Card>
            <Body>
              {items.length === 0
                ? 'No scans yet. Everyone you scan will be saved here so you can find them later.'
                : `No saved scan matches "${query}".`}
            </Body>
          </Card>
        }
        renderItem={({ item, index }) => (
          <Pressable
            testID={`saved-scan-item-${index}`}
            accessibilityRole="button"
            onPress={() => onOpen(item)}
            style={({ pressed }) => ({
              backgroundColor: t.colors.surface,
              borderColor: t.colors.border,
              borderWidth: 1,
              borderRadius: 20,
              padding: 16,
              flexDirection: 'row',
              alignItems: 'center',
              gap: 12,
              opacity: pressed ? 0.85 : 1,
            })}
          >
            <View style={{ width: 44, height: 44, borderRadius: 14, backgroundColor: t.colors.accent, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ color: t.colors.accentText, fontWeight: '800', fontSize: 18 }}>{(item.name || '?').charAt(0).toUpperCase()}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ color: t.colors.text, fontWeight: '700', fontSize: 15 }} numberOfLines={1}>
                {item.name || 'Unknown'}
              </Text>
              <Text style={{ color: t.colors.textMuted, fontSize: 12 }} numberOfLines={1}>
                {[levelLabelShort(item.level), item.phone, item.city, new Date(item.scannedAt).toLocaleDateString()].filter(Boolean).join(' · ')}
              </Text>
            </View>
            <Pressable
              testID={`saved-scan-delete-${index}`}
              accessibilityRole="button"
              accessibilityLabel="Remove scan"
              hitSlop={8}
              onPress={() => removeRecentScan(item.link).then(setItems)}
              style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}
            >
              <Text style={{ color: t.colors.textMuted, fontSize: 18, fontWeight: '700' }}>✕</Text>
            </Pressable>
          </Pressable>
        )}
      />
    </View>
  );
}
