import { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Image,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { fetchRandomPokemon, normalizeName } from '../services/api';

export default function GameScreen() {
  const [pokemon, setPokemon] = useState(null);
  const [guess, setGuess] = useState('');
  const [score, setScore] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [lastResult, setLastResult] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPokemon();
  }, []);

  async function loadPokemon() {
    setLoading(true);
    setRevealed(false);
    setGuess('');
    setLastResult(null);
    try {
      const data = await fetchRandomPokemon();
      setPokemon(data);
    } catch {
      Alert.alert('Erro', 'Não foi possível carregar o Pokémon.');
    } finally {
      setLoading(false);
    }
  }

  const handleGuess = useCallback(() => {
    if (!guess.trim()) return;
    setAttempts(a => a + 1);

    const hit = normalizeName(guess) === normalizeName(pokemon.name);
    if (hit) {
      setScore(s => s + 1);
      setLastResult('correct');
    } else {
      setLastResult('wrong');
    }
    setRevealed(true);
  }, [guess, pokemon]);

  function handleNext() {
    loadPokemon();
  }

  if (loading) {
    return (
      <LinearGradient colors={['#1a1a2e', '#16213e', '#0f3460']} style={styles.loadingContainer}>
        <StatusBar style="light" />
        <ActivityIndicator size="large" color="#e63946" />
        <Text style={styles.loadingText}>Carregando Pokémon...</Text>
      </LinearGradient>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <StatusBar style="light" />
      <LinearGradient colors={['#1a1a2e', '#16213e', '#0f3460']} style={styles.gradient}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>PokéShadow</Text>
          <View style={styles.scoreRow}>
            <View style={styles.scoreBadge}>
              <Text style={styles.scoreLabel}>Acertos</Text>
              <Text style={styles.scoreValue}>{score}</Text>
            </View>
            <View style={styles.scoreBadge}>
              <Text style={styles.scoreLabel}>Tentativas</Text>
              <Text style={styles.scoreValue}>{attempts}</Text>
            </View>
          </View>
        </View>

        <View style={styles.card}>
          {pokemon && (
            <>
              <View style={styles.imageContainer}>
                <Image
                  source={{ uri: pokemon.sprite }}
                  style={[
                    styles.sprite,
                    !revealed && styles.silhouette,
                  ]}
                  resizeMode="contain"
                />
              </View>

              {!revealed && (
                <Text style={styles.hintText}>Quem é esse Pokémon?</Text>
              )}

              {revealed && (
                <View style={[styles.resultBanner, lastResult === 'correct' ? styles.correctBanner : styles.wrongBanner]}>
                  <Text style={styles.resultEmoji}>
                    {lastResult === 'correct' ? '🎉' : '😞'}
                  </Text>
                  <Text style={styles.resultText}>
                    {lastResult === 'correct'
                      ? `Correto! É o ${pokemon.name}!`
                      : `Errou! Era ${pokemon.name}`}
                  </Text>
                  <View style={styles.typesRow}>
                    {pokemon.types.map(t => (
                      <View key={t} style={[styles.typeBadge, typeColors[t] && { backgroundColor: typeColors[t] }]}>
                        <Text style={styles.typeText}>{t}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              )}

              {!revealed && (
                <>
                  <TextInput
                    style={styles.input}
                    placeholder="Digite o nome do Pokémon"
                    placeholderTextColor="#666"
                    value={guess}
                    onChangeText={setGuess}
                    autoCapitalize="none"
                    autoCorrect={false}
                    onSubmitEditing={handleGuess}
                    returnKeyType="go"
                  />
                  <TouchableOpacity style={styles.guessButton} onPress={handleGuess}>
                    <Text style={styles.guessButtonText}>Adivinhar</Text>
                  </TouchableOpacity>
                </>
              )}

              {revealed && (
                <TouchableOpacity style={styles.nextButton} onPress={handleNext}>
                  <Text style={styles.nextButtonText}>Próximo Pokémon</Text>
                </TouchableOpacity>
              )}
            </>
          )}
        </View>
      </LinearGradient>
    </KeyboardAvoidingView>
  );
}

const typeColors = {
  normal: '#A8A77A',
  fire: '#EE8130',
  water: '#6390F0',
  electric: '#F7D02C',
  grass: '#7AC74C',
  ice: '#96D9D6',
  fighting: '#C22E28',
  poison: '#A33EA1',
  ground: '#E2BF65',
  flying: '#A98FF3',
  psychic: '#F95587',
  bug: '#A6B91A',
  rock: '#B6A136',
  ghost: '#735797',
  dragon: '#6F35FC',
  dark: '#705746',
  steel: '#B7B7CE',
  fairy: '#D685AD',
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradient: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 30,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#aaa',
    fontSize: 16,
    marginTop: 16,
  },
  header: {
    alignItems: 'center',
    marginBottom: 20,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: '#fff',
    letterSpacing: 1,
  },
  scoreRow: {
    flexDirection: 'row',
    gap: 20,
    marginTop: 12,
  },
  scoreBadge: {
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: 12,
    paddingHorizontal: 20,
    paddingVertical: 8,
    alignItems: 'center',
  },
  scoreLabel: {
    fontSize: 12,
    color: '#aaa',
    fontWeight: '500',
  },
  scoreValue: {
    fontSize: 22,
    fontWeight: '800',
    color: '#fff',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 24,
    padding: 24,
    flex: 1,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 12,
  },
  imageContainer: {
    width: 220,
    height: 220,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  sprite: {
    width: 200,
    height: 200,
  },
  silhouette: {
    tintColor: '#000',
    opacity: 0.9,
  },
  hintText: {
    fontSize: 16,
    color: '#888',
    marginBottom: 16,
    fontWeight: '500',
  },
  input: {
    backgroundColor: '#f4f4f8',
    borderRadius: 14,
    paddingHorizontal: 18,
    paddingVertical: 14,
    fontSize: 16,
    color: '#222',
    width: '100%',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    marginBottom: 12,
  },
  guessButton: {
    backgroundColor: '#e63946',
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    width: '100%',
    shadowColor: '#e63946',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  guessButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 1,
  },
  resultBanner: {
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    width: '100%',
    marginBottom: 16,
  },
  correctBanner: {
    backgroundColor: '#d4edda',
  },
  wrongBanner: {
    backgroundColor: '#f8d7da',
  },
  resultEmoji: {
    fontSize: 36,
    marginBottom: 8,
  },
  resultText: {
    fontSize: 17,
    fontWeight: '700',
    color: '#333',
    textAlign: 'center',
    textTransform: 'capitalize',
    marginBottom: 8,
  },
  typesRow: {
    flexDirection: 'row',
    gap: 8,
  },
  typeBadge: {
    paddingHorizontal: 14,
    paddingVertical: 4,
    borderRadius: 20,
    backgroundColor: '#ddd',
  },
  typeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#fff',
    textTransform: 'capitalize',
  },
  nextButton: {
    backgroundColor: '#0f3460',
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    width: '100%',
    shadowColor: '#0f3460',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  nextButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 1,
  },
});
