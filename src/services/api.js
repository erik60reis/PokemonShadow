const BASE_URL = 'https://pokeapi.co/api/v2';

const POKEMON_COUNT = 898;

function randomId() {
  return Math.floor(Math.random() * POKEMON_COUNT) + 1;
}

export async function fetchRandomPokemon() {
  const id = randomId();
  const response = await fetch(`${BASE_URL}/pokemon/${id}`);
  const data = await response.json();
  return {
    id: data.id,
    name: data.name,
    sprite: data.sprites.other['official-artwork'].front_default
      || data.sprites.front_default,
    types: data.types.map(t => t.type.name),
  };
}

export function normalizeName(name) {
  return name.toLowerCase().replace(/[\s-]/g, '');
}
