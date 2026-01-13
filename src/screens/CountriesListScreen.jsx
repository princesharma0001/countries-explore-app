import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  FlatList,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import { useFavorites } from '../contexts/FavoritesContext';
import { fetchAllCountries } from '../services/countryApi';
import Ionicons from 'react-native-vector-icons/Ionicons';

const REGIONS = ['All', 'Africa', 'Americas', 'Asia', 'Europe', 'Oceania', 'Antarctic'];

const CountryItem = React.memo(({ country, onPress, isFavorite, onToggleFavorite, colors }) => {
  return (
    <TouchableOpacity
      style={[styles.countryItem, { backgroundColor: colors.card, borderColor: colors.border }]}
      onPress={() => onPress(country)}
      activeOpacity={0.7}
    >
      <Image
        source={{ uri: country.flags.png }}
        style={styles.flag}
        resizeMode="cover"
      />
      <View style={styles.countryInfo}>
        <Text style={[styles.countryName, { color: colors.text }]} numberOfLines={1}>
          {country.name.common}
        </Text>
        <Text style={[styles.region, { color: colors.textSecondary }]}>
          {country.region}
        </Text>
      </View>
      <TouchableOpacity
        onPress={() => onToggleFavorite(country.cca2 || country.cca3)}
        style={styles.favoriteButton}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
      >
        <Ionicons
          name={isFavorite ? 'heart' : 'heart-outline'}
          size={24}
          color={isFavorite ? '#FF3B30' : colors.textSecondary}
        />
      </TouchableOpacity>
    </TouchableOpacity>
  );
});

export default function CountriesListScreen({ navigation }) {
  const { colors } = useTheme();
  const { isFavorite, toggleFavorite } = useFavorites();
  const [countries, setCountries] = useState([]);
  const [filteredCountries, setFilteredCountries] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRegion, setSelectedRegion] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const loadCountries = useCallback(async () => {
    try {
      setError(null);
      const data = await fetchAllCountries();
      // Sort by country name
      const sorted = data.sort((a, b) =>
        a.name.common.localeCompare(b.name.common)
      );
      setCountries(sorted);
      setFilteredCountries(sorted);
    } catch (err) {
      setError(err.message || 'Failed to fetch countries');
      console.error('Error loading countries:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadCountries();
  }, [loadCountries]);

  const handleSearch = useCallback((query) => {
    setSearchQuery(query);
  }, []);

  const handleRegionFilter = useCallback((region) => {
    setSelectedRegion(region);
  }, []);

  const filteredData = useMemo(() => {
    let result = countries;

    // Filter by region
    if (selectedRegion !== 'All') {
      result = result.filter((country) => country.region === selectedRegion);
    }

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim();
      result = result.filter((country) =>
        country.name.common.toLowerCase().includes(query)
      );
    }

    return result;
  }, [countries, selectedRegion, searchQuery]);

  const handleCountryPress = useCallback(
    (country) => {
      navigation.navigate('CountryDetail', {
        country,
        countryCode: country.cca2 || country.cca3,
      });
    },
    [navigation]
  );

  const handleToggleFavorite = useCallback(
    (countryCode) => {
      toggleFavorite(countryCode);
    },
    [toggleFavorite]
  );

  const keyExtractor = useCallback((item) => item.cca2 || item.cca3 || item.name.common, []);

  const renderCountryItem = useCallback(
    ({ item }) => (
      <CountryItem
        country={item}
        onPress={handleCountryPress}
        isFavorite={isFavorite(item.cca2 || item.cca3)}
        onToggleFavorite={handleToggleFavorite}
        colors={colors}
      />
    ),
    [handleCountryPress, handleToggleFavorite, isFavorite, colors]
  );

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    loadCountries();
  }, [loadCountries]);

  if (loading) {
    return (
      <View style={[styles.centerContainer, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
          Loading countries...
        </Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={[styles.centerContainer, { backgroundColor: colors.background }]}>
        <Ionicons name="alert-circle-outline" size={64} color={colors.error} />
        <Text style={[styles.errorText, { color: colors.text }]}>{error}</Text>
        <TouchableOpacity
          style={[styles.retryButton, { backgroundColor: colors.primary }]}
          onPress={loadCountries}
        >
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Search Bar */}
      <View style={[styles.searchContainer, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Ionicons name="search" size={20} color={colors.textSecondary} style={styles.searchIcon} />
        <TextInput
          style={[styles.searchInput, { color: colors.text }]}
          placeholder="Search countries..."
          placeholderTextColor={colors.textSecondary}
          value={searchQuery}
          onChangeText={handleSearch}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery('')}>
            <Ionicons name="close-circle" size={20} color={colors.textSecondary} />
          </TouchableOpacity>
        )}
      </View>

      {/* Region Filter */}
      <View style={styles.filterContainer}>
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={REGIONS}
          keyExtractor={(item) => item}
          renderItem={({ item }) => {
            const isSelected = item === selectedRegion;
            return (
              <TouchableOpacity
                style={[
                  styles.filterButton,
                  {
                    backgroundColor: isSelected ? colors.primary : colors.surface,
                    borderColor: colors.border,
                  },
                ]}
                onPress={() => handleRegionFilter(item)}
              >
                <Text
                  style={[
                    styles.filterButtonText,
                    {
                      color: isSelected ? '#FFFFFF' : colors.text,
                    },
                  ]}
                >
                  {item}
                </Text>
              </TouchableOpacity>
            );
          }}
          contentContainerStyle={styles.filterList}
        />
      </View>

      {/* Countries List */}
      <FlatList
        data={filteredData}
        renderItem={renderCountryItem}
        keyExtractor={keyExtractor}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="globe-outline" size={64} color={colors.textSecondary} />
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
              No countries found
            </Text>
          </View>
        }
        removeClippedSubviews={true}
        maxToRenderPerBatch={10}
        windowSize={10}
        initialNumToRender={10}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
  },
  errorText: {
    marginTop: 16,
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 24,
  },
  retryButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    margin: 16,
    paddingHorizontal: 16,
    // paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  searchIcon: {
    marginRight: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
  },
  filterContainer: {
    marginBottom: 8,
  },
  filterList: {
    paddingHorizontal: 16,
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
    borderWidth: 1,
  },
  filterButtonText: {
    fontSize: 14,
    fontWeight: '500',
  },
  listContent: {
    padding: 16,
  },
  countryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    marginBottom: 12,
    borderRadius: 12,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  flag: {
    width: 50,
    height: 35,
    borderRadius: 4,
    marginRight: 12,
  },
  countryInfo: {
    flex: 1,
  },
  countryName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  region: {
    fontSize: 14,
  },
  favoriteButton: {
    padding: 4,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 64,
  },
  emptyText: {
    marginTop: 16,
    fontSize: 16,
  },
});

