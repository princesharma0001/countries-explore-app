import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import { useFavorites } from '../contexts/FavoritesContext';
import { fetchCountryDetails, fetchCountryByName } from '../services/countryApi';
import Ionicons from 'react-native-vector-icons/Ionicons';

export default function CountryDetailScreen({ route, navigation }) {
  const { country: initialCountry } = route.params || {};
  const { colors } = useTheme();
  const { isFavorite, toggleFavorite } = useFavorites();
  const [country, setCountry] = useState(initialCountry);

  console.log("sdfgdsfgs",country);
  
  const [loading, setLoading] = useState(!initialCountry);
  const [error, setError] = useState(null);

  useEffect(() => {
    // If we have a country code but no full details, fetch them
    if (initialCountry && (!initialCountry.population && !initialCountry.languages)) {
      loadCountryDetails();
    } else if (!initialCountry && route.params?.countryCode) {
      loadCountryDetails();
    } else if (!initialCountry && route.params?.countryName) {
      loadCountryByName();
    }
  }, []);

  const loadCountryDetails = async () => {
    try {
      setLoading(true);
      setError(null);
      const countryCode = route.params?.countryCode || initialCountry?.cca2 || initialCountry?.cca3;
      if (!countryCode) {
        throw new Error('Country code not provided');
      }
      const data = await fetchCountryDetails(countryCode);
      setCountry(data);
    } catch (err) {
      setError(err.message || 'Failed to load country details');
      console.error('Error loading country details:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadCountryByName = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await fetchCountryByName(route.params.countryName);
      setCountry(data);
    } catch (err) {
      setError(err.message || 'Failed to load country details');
      console.error('Error loading country details:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (country) {
      navigation.setOptions({
        title: country.name.common,
        headerRight: () => (
          <TouchableOpacity
            onPress={() => handleToggleFavorite()}
            style={styles.headerButton}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons
              name={isFavorite(country.cca2 || country.cca3) ? 'heart' : 'heart-outline'}
              size={24}
              color={isFavorite(country.cca2 || country.cca3) ? '#FF3B30' : colors.text}
            />
          </TouchableOpacity>
        ),
      });
    }
  }, [country, navigation, isFavorite, colors]);

  const handleToggleFavorite = () => {
    if (country) {
      toggleFavorite(country.cca2 || country.cca3);
    }
  };

  const formatNumber = (num) => {
    if (!num) return 'N/A';
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  };

  const formatLanguages = () => {
    if (!country?.languages) return 'N/A';
    return Object.values(country.languages).join(', ');
  };

  const formatCurrencies = () => {
    if (!country?.currencies) return 'N/A';
    return Object.entries(country.currencies)
      .map(([code, currency]) => `${currency.name} (${currency.symbol || code})`)
      .join(', ');
  };

  const formatTimezones = () => {
    if (!country?.timezones || country.timezones.length === 0) return 'N/A';
    return country.timezones.join(', ');
  };

  if (loading) {
    return (
      <View style={[styles.centerContainer, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
          Loading details...
        </Text>
      </View>
    );
  }

  if (error || !country) {
    return (
      <View style={[styles.centerContainer, { backgroundColor: colors.background }]}>
        <Ionicons name="alert-circle-outline" size={64} color={colors.error} />
        <Text style={[styles.errorText, { color: colors.text }]}>
          {error || 'Country not found'}
        </Text>
        {error && (
          <TouchableOpacity
            style={[styles.retryButton, { backgroundColor: colors.primary }]}
            onPress={() => {
              if (route.params?.countryCode || initialCountry?.cca2 || initialCountry?.cca3) {
                loadCountryDetails();
              } else if (route.params?.countryName) {
                loadCountryByName();
              }
            }}
          >
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  }

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
    >
      {/* Flag */}
      <View style={[styles.flagContainer, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Image
          source={{ uri: country.flags.png }}
          style={styles.flag}
          resizeMode="contain"
        />
        {country.flags.alt && (
          <Text style={[styles.flagAlt, { color: colors.textSecondary }]}>
            {country.flags.alt}
          </Text>
        )}
      </View>

      {/* Country Name */}
      <View style={styles.section}>
        <Text style={[styles.officialName, { color: colors.text }]}>
          {country.name.official}
        </Text>
      </View>

      {/* Details */}
      <View style={[styles.detailsContainer, { backgroundColor: colors.surface }]}>
        <DetailRow
          label="Region"
          value={country.region || 'N/A'}
          colors={colors}
        />
        <DetailRow
          label="Population"
          value={formatNumber(country.population)}
          colors={colors}
        />
        <DetailRow
          label="Languages"
          value={formatLanguages()}
          colors={colors}
        />
        <DetailRow
          label="Currencies"
          value={formatCurrencies()}
          colors={colors}
        />
        <DetailRow
          label="Timezones"
          value={formatTimezones()}
          colors={colors}
        />
        {country.cca2 && (
          <DetailRow label="Country Code" value={country.cca2} colors={colors} />
        )}
      </View>
    </ScrollView>
  );
}

const DetailRow = ({ label, value, colors }) => (
  <View style={[styles.detailRow, { borderBottomColor: colors.border }]}>
    <Text style={[styles.detailLabel, { color: colors.textSecondary }]}>{label}</Text>
    <Text style={[styles.detailValue, { color: colors.text }]}>{value}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 16,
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
  headerButton: {
    marginRight: 16,
  },
  flagContainer: {
    alignItems: 'center',
    padding: 20,
    borderRadius: 12,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    borderWidth: 1,
  },
  flag: {
    width: '100%',
    height: 200,
    borderRadius: 8,
  },
  flagAlt: {
    marginTop: 12,
    fontSize: 14,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  section: {
    marginBottom: 24,
  },
  officialName: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  detailsContainer: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
  },
  detailLabel: {
    fontSize: 16,
    fontWeight: '600',
    flex: 1,
  },
  detailValue: {
    fontSize: 16,
    flex: 2,
    textAlign: 'right',
  },
});

