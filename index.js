const express = require('express');
const bodyParser = require('body-parser');
const crypto = require('crypto');

const app = express();
const PORT = process.env.PORT || 3000;
app.use(bodyParser.json());

// In-memory store to hold analyzed strings
const stringStore = new Map();

// Utility function to analyze a string and compute its properties
function analyzeString(value) {
  const length = value.length;
  const is_palindrome = value.toLowerCase() === value.toLowerCase().split('').reverse().join('');
  const unique_characters = new Set(value).size;
  const word_count = value.trim().split(/\s+/).length;
  const sha256_hash = crypto.createHash('sha256').update(value).digest('hex');

  // Count frequency of each character
  const character_frequency_map = {};
  for (let char of value) {
    character_frequency_map[char] = (character_frequency_map[char] || 0) + 1;
  }

  return {
    length,
    is_palindrome,
    unique_characters,
    word_count,
    sha256_hash,
    character_frequency_map,
  };
}

// POST /strings — Analyze and store a new string
app.post('/strings', (req, res) => {
  const { value } = req.body;

  // Validate request body
  if (!value) return res.status(400).json({ error: 'Missing "value" field' });
  if (typeof value !== 'string') return res.status(422).json({ error: '"value" must be a string' });

  const hash = crypto.createHash('sha256').update(value).digest('hex');

  // Check for duplicates
  if (stringStore.has(hash)) return res.status(409).json({ error: 'String already exists' });

  const properties = analyzeString(value);
  const created_at = new Date().toISOString();
  const record = { id: hash, value, properties, created_at };

  stringStore.set(hash, record);
  res.status(201).json(record);
});

// GET /strings/:value — Retrieve a specific string by its value
app.get('/strings/:value', (req, res) => {
  const value = req.params.value;
  const hash = crypto.createHash('sha256').update(value).digest('hex');
  const record = stringStore.get(hash);

  if (!record) return res.status(404).json({ error: 'String not found' });
  res.json(record);
});

// GET /strings — Retrieve all strings with optional filters
app.get('/strings', (req, res) => {
  let results = Array.from(stringStore.values());
  const { is_palindrome, min_length, max_length, word_count, contains_character } = req.query;

  try {
    // Apply filters based on query parameters
    if (is_palindrome !== undefined) {
      results = results.filter(r => r.properties.is_palindrome === (is_palindrome === 'true'));
    }
    if (min_length) results = results.filter(r => r.properties.length >= parseInt(min_length));
    if (max_length) results = results.filter(r => r.properties.length <= parseInt(max_length));
    if (word_count) results = results.filter(r => r.properties.word_count === parseInt(word_count));
    if (contains_character) results = results.filter(r => r.value.includes(contains_character));
  } catch {
    return res.status(400).json({ error: 'Invalid query parameters' });
  }

  res.json({
    data: results,
    count: results.length,
    filters_applied: req.query
  });
});

// GET /strings/filter-by-natural-language — Parse natural language queries into filters
app.get('/strings/filter-by-natural-language', (req, res) => {
  const query = req.query.query;
  if (!query) return res.status(400).json({ error: 'Missing query' });

  const filters = {};
  const q = query.toLowerCase();

  // Basic NLP parsing logic
  if (q.includes('palindromic')) filters.is_palindrome = true;
  if (q.includes('single word')) filters.word_count = 1;
  if (q.includes('longer than')) {
    const match = q.match(/longer than (\d+)/);
    if (match) filters.min_length = parseInt(match[1]) + 1;
  }
  if (q.includes('containing the letter')) {
    const match = q.match(/letter (\w)/);
    if (match) filters.contains_character = match[1];
  }

  // If no filters were parsed
  if (Object.keys(filters).length === 0) {
    return res.status(400).json({ error: 'Unable to parse query' });
  }

  // Apply parsed filters
  let results = Array.from(stringStore.values());
  if (filters.is_palindrome !== undefined) {
    results = results.filter(r => r.properties.is_palindrome === filters.is_palindrome);
  }
  if (filters.word_count !== undefined) {
    results = results.filter(r => r.properties.word_count === filters.word_count);
  }
  if (filters.min_length !== undefined) {
    results = results.filter(r => r.properties.length >= filters.min_length);
  }
  if (filters.contains_character !== undefined) {
    results = results.filter(r => r.value.includes(filters.contains_character));
  }

  res.json({
    data: results,
    count: results.length,
    interpreted_query: {
      original: query,
      parsed_filters: filters
    }
  });
});

// DELETE /strings/:value — Remove a string from memory
app.delete('/strings/:value', (req, res) => {
  const value = req.params.value;
  const hash = crypto.createHash('sha256').update(value).digest('hex');

  if (!stringStore.has(hash)) return res.status(404).json({ error: 'String not found' });

  stringStore.delete(hash);
  res.status(204).send();
});

// GET / — Health check endpoint
app.get('/', (req, res) => {
  res.send('String Analyzer API is running.');
});

// Start the server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
