import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useRef, useState } from 'react';
import { Animated, Dimensions, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { IMAGE_BASE } from '../constants/api';
import { useFavorites } from '../contexts/FavoritesContext';

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - 40) / 2;

type MovieCardProps = {
  movie: {
    id: number;
    title: string;
    name?: string;
    poster_path: string | null;
    vote_average: number;
    overview: string;
  };
  onPress: () => void;
  showFavoriteButton?: boolean;
};

export default function MovieCard({ movie, onPress, showFavoriteButton = true }: MovieCardProps) {
  const { addToFavorites, removeFromFavorites, isFavorite } = useFavorites();
  const [isFav, setIsFav] = useState(isFavorite(movie.id));
  const scaleValue = useRef(new Animated.Value(1)).current;
  const opacityValue = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Fade in animation
    Animated.timing(opacityValue, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start();
  }, []);

  const handlePressIn = () => {
    Animated.spring(scaleValue, {
      toValue: 0.95,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleValue, {
      toValue: 1,
      friction: 3,
      tension: 40,
      useNativeDriver: true,
    }).start();
  };

  const toggleFavorite = () => {
    Animated.sequence([
      Animated.spring(scaleValue, {
        toValue: 1.1,
        useNativeDriver: true,
      }),
      Animated.spring(scaleValue, {
        toValue: 1,
        useNativeDriver: true,
      }),
    ]).start();

    if (isFav) {
      removeFromFavorites(movie.id);
    } else {
      addToFavorites({
        id: movie.id,
        title: movie.title || movie.name || 'Untitled',
        poster_path: movie.poster_path,
        vote_average: movie.vote_average,
        overview: movie.overview
      });
    }
    setIsFav(!isFav);
  };

  return (
    <Animated.View 
      style={[
        styles.container,
        { 
          opacity: opacityValue,
          transform: [{ scale: scaleValue }],
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.1,
          shadowRadius: 8,
          elevation: 5,
        }
      ]}
    >
      <TouchableOpacity 
        onPress={onPress} 
        style={styles.card}
        activeOpacity={0.9}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
      >
        <View style={styles.imageContainer}>
          <Image
            source={{ 
              uri: movie.poster_path 
                ? IMAGE_BASE + movie.poster_path 
                : 'https://via.placeholder.com/300x450/1a1a1a/ffffff?text=No+Poster'
            }}
            style={styles.image}
            resizeMode="cover"
          />
          <LinearGradient
            colors={['transparent', 'rgba(0,0,0,0.7)']}
            style={styles.gradient}
          />
          <View style={styles.ratingContainer}>
            <Text style={styles.rating}>{movie.vote_average.toFixed(1)}</Text>
          </View>
        </View>
        
        <View style={styles.contentContainer}>
          <Text numberOfLines={2} style={styles.title}>
            {movie.title || movie.name}
          </Text>
          
          {showFavoriteButton && (
            <TouchableOpacity 
              onPress={toggleFavorite} 
              style={[
                styles.favoriteButton,
                isFav && styles.favoriteButtonActive
              ]}
              activeOpacity={0.8}
            >
              <Text style={styles.favoriteIcon}>
                {isFav ? '❤️' : '🤍'}
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    margin: 8,
    width: CARD_WIDTH,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#fff',
  },
  card: {
    flex: 1,
  },
  imageContainer: {
    width: '100%',
    height: CARD_WIDTH * 1.5,
    borderRadius: 12,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  gradient: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: '50%',
  },
  ratingContainer: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  rating: {
    color: '#FFD700',
    fontWeight: 'bold',
    fontSize: 12,
    marginLeft: 4,
  },
  contentContainer: {
    padding: 12,
  },
  title: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
    lineHeight: 18,
  },
  favoriteButton: {
    position: 'absolute',
    top: -24,
    right: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  favoriteButtonActive: {
    backgroundColor: 'rgba(255, 59, 48, 0.1)',
  },
  favoriteIcon: {
    fontSize: 16,
  },
});
