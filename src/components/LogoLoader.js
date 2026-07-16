import React, { useEffect, useRef } from 'react';
import { View, Animated, Image, StyleSheet } from 'react-native';

export default function LogoLoader() {
  const blurOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(blurOpacity, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(blurOpacity, {
          toValue: 0,
          duration: 800,
          useNativeDriver: true,
        })
      ])
    ).start();
  }, [blurOpacity]);

  return (
    <View style={styles.container}>
      {/* Base sharp image */}
      <Image 
        source={require('../../assets/icon.png')} 
        style={styles.logo}
        resizeMode="contain"
      />
      {/* Blurred image pulsing over it */}
      <Animated.Image 
        source={require('../../assets/icon.png')} 
        style={[styles.logo, styles.logoBlurred, { opacity: blurOpacity }]}
        resizeMode="contain"
        blurRadius={10}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    marginTop: 20,
  },
  logo: {
    width: 80,
    height: 80,
  },
  logoBlurred: {
    position: 'absolute',
  }
});
