// app/movie/[id].tsx
import { API_KEY, BASE_URL } from '@/constants/api';
import { Ionicons } from '@expo/vector-icons';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface Movie {
  id: number;
  title?: string;
  name?: string;
  poster_path: string | null;
  overview?: string;
  release_date?: string;
  vote_average?: number;
  runtime?: number;
  genres?: { id: number; name: string }[];
  status?: string;
  tagline?: string;
  backdrop_path?: string | null;
}

export default function MovieDetail() {
  const { id } = useLocalSearchParams();
  const [movie, setMovie] = useState<Movie | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchMovieDetails = async () => {
      try {
        const response = await fetch(
          `${BASE_URL}/movie/${id}?api_key=${API_KEY}&language=en-US`
        );
        const data = await response.json();
        if (data) {
          setMovie(data);
        }
      } catch (err) {
        console.error('Error fetching movie details:', err);
        setError('Failed to load movie details. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchMovieDetails();
  }, [id]);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  if (error || !movie) {
    return (
      <View style={styles.errorContainer}>
        <Ionicons name="warning" size={50} color="#FF3B30" />
        <Text style={styles.errorText}>
          {error || 'Movie not found'}
        </Text>
        <TouchableOpacity 
          style={styles.retryButton}
          onPress={() => router.back()}
        >
          <Text style={styles.retryButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const getYear = (dateString?: string) => {
    if (!dateString) return 'N/A';
    try {
      return new Date(dateString).getFullYear();
    } catch {
      return 'N/A';
    }
  };

  const getRating = () => {
    if (movie?.vote_average === undefined) return 'N/A';
    return movie.vote_average.toFixed(1);
  };

  const getRuntime = () => {
    if (!movie?.runtime) return 'N/A';
    const hours = Math.floor(movie.runtime / 60);
    const minutes = movie.runtime % 60;
    return `${hours}h ${minutes}m`;
  };

  return (
    <ScrollView style={styles.container}>
      <Stack.Screen
        options={{
          headerShown: true,
          title: movie.title || 'Movie Details',
          headerTitleStyle: { 
            color: '#FFFFFF',
            fontSize: 16,
            maxWidth: 200,
          },
          headerStyle: {
            backgroundColor: '#0F0F0F',
          },
          headerTintColor: '#FFFFFF',
        }}
      />
      
      <View style={styles.posterContainer}>
        <Image
          source={{
            uri: movie.poster_path 
              ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
              : 'https://via.placeholder.com/500x750?text=No+Poster',
          }}
          style={styles.poster}
          resizeMode="cover"
        />
        
        <View style={styles.ratingContainer}>
          <Ionicons name="star" size={20} color="#FFD700" />
          <Text style={styles.ratingText}>{getRating()}</Text>
        </View>
      </View>

      <View style={styles.detailsContainer}>
        <Text style={styles.title}>{movie.title || 'Untitled'}</Text>
        
        {(movie.release_date || movie.runtime) && (
          <View style={styles.metaContainer}>
            {movie.release_date && (
              <Text style={styles.releaseDate}>
                {getYear(movie.release_date)}
              </Text>
            )}
            {movie.runtime ? (
              <Text style={styles.runtime}>{getRuntime()}</Text>
            ) : null}
          </View>
        )}
        
        {movie.tagline && (
          <Text style={styles.tagline}>"{movie.tagline}"</Text>
        )}
        
        {movie.genres?.length > 0 && (
          <View style={styles.genresContainer}>
            {movie.genres.map(genre => (
              <View key={genre.id} style={styles.genrePill}>
                <Text style={styles.genreText}>{genre.name}</Text>
              </View>
            ))}
          </View>
        )}
        
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Overview</Text>
          <Text style={styles.overview}>
            {movie.overview || 'No overview available.'}
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F0F0F',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0F0F0F',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#0F0F0F',
  },
  errorText: {
    color: '#FFFFFF',
    textAlign: 'center',
    marginTop: 20,
    fontSize: 16,
  },
  retryButton: {
    marginTop: 20,
    backgroundColor: '#007AFF',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  posterContainer: {
    width: '100%',
    height: 400,
    position: 'relative',
  },
  poster: {
    width: '100%',
    height: '100%',
    opacity: 0.9,
  },
  ratingContainer: {
    position: 'absolute',
    top: 10,
    right: 10,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 15,
  },
  ratingText: {
    color: '#FFFFFF',
    marginLeft: 5,
    fontWeight: 'bold',
  },
  detailsContainer: {
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 10,
  },
  metaContainer: {
    flexDirection: 'row',
    marginBottom: 15,
    alignItems: 'center',
  },
  releaseDate: {
    color: '#888',
    marginRight: 15,
    fontSize: 16,
  },
  runtime: {
    color: '#888',
    fontSize: 16,
  },
  tagline: {
    fontStyle: 'italic',
    color: '#AAA',
    marginBottom: 15,
    fontSize: 16,
    color: '#ffc107',
    fontWeight: 'bold',
  },
  genresContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 16,
  },
  genreTag: {
    backgroundColor: '#e0e0e0',
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginRight: 8,
    marginBottom: 8,
  },
  genreText: {
    fontSize: 12,
    color: '#333',
  },
  overview: {
    fontSize: 16,
    lineHeight: 24,
    color: '#333',
    marginTop: 10,
    textAlign: 'justify',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#222',
  },
});