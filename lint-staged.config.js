// Only touch staged files: format first, then lint what was formatted.
module.exports = {
  '*.{js,mjs,ts,tsx}': ['prettier --write', 'eslint --fix'],
  '*.json': 'prettier --write'
}
