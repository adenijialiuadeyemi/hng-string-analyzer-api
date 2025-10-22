# String Analyzer API

A RESTful API built with Node.js and Express that analyzes strings and computes various properties such as length, palindrome status, word count, unique characters, and character frequency. It supports filtering via query parameters and natural language. All logic is contained in a single `index.js` file — no database required.

---

## 📦 Features

- Analyze and store strings with computed properties:
  - `length`: Total number of characters
  - `is_palindrome`: Whether the string reads the same forwards and backwards
  - `unique_characters`: Count of distinct characters
  - `word_count`: Number of words separated by whitespace
  - `sha256_hash`: Unique SHA-256 hash of the string
  - `character_frequency_map`: Frequency of each character
- Retrieve a specific string by value
- Filter stored strings using query parameters
- Filter stored strings using natural language queries
- Delete a stored string

---

## 🛠 Tech Stack

- Node.js
- Express
- Built-in `crypto` module

---

## 🚀 Setup Instructions

```bash
git clone https://github.com/your-username/string-analyzer-api.git
cd string-analyzer-api
npm install
node index.js
```
- Server will run at:
```http://localhost:3000```


---

## 🔐 Environment Variables

None required.

---

## 📮 API Endpoints

### 1. Analyze and Store a String

**POST** `/strings`

**Request Body:**

```json
{
  "value": "madam"
}
```

Responses:

201 Created: Returns analyzed string data

400 Bad Request: Missing "value" field

409 Conflict: String already exists

422 Unprocessable Entity: "value" must be a string

### 2. Get a Specific String

**GET** `/strings/:value`

Responses:

200 OK: Returns string data

404 Not Found: String not found


### 3. Get All Strings with Filters

**GET** `/strings`

Query Parameters (optional):

is_palindrome=true|false

min_length=number

max_length=number

word_count=number

contains_character=character

#Example:
**GET** `/strings?is_palindrome=true&min_length=5&word_count=1`

### 4. Natural Language Filtering

**GET** `/strings/filter-by-natural-language?query=your+query+here`

Supported Queries:

"all single word palindromic strings"

"strings longer than 10 characters"

"palindromic strings that contain the letter a"

"strings containing the letter z"

Responses:

200 OK: Matching strings and interpreted filters

400 Bad Request: Query missing or unrecognized

422 Unprocessable Entity: Conflicting filters

### 5. Delete a String

**DELETE** `/strings/:value`

Responses:

204 No Content: Successfully deleted

404 Not Found: String not found
