import { View, Text, StyleSheet } from 'react-native';
import React, { useEffect } from 'react';

export default function SpalshScreen({ navigation }) {
  useEffect(() => {
    const timer = setTimeout(() => {
      navigation.navigate('Tabs');
    }, 300);

    return () => {
      clearTimeout(timer);
    };
  }, []);

  return (
    <View style={styles.container}>
      <Text style={{ fontSize: 75, paddingBottom: 8 }}>🌎</Text>
      <Text style={styles.countries}> Countries Explorer App</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
  },
  countries: {
    fontWeight: '600',
    fontSize: 25,
  },
});
