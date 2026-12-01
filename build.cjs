const fs = require('node:fs');
const path = require('node:path');

const read = (file) => fs.readFileSync(path.join(__dirname, 'src', file), 'utf8');
const output = path.join(__dirname, 'dist');
const scripts = ['core.js', 'math.js', 'russian.js', 'informatics.js', 'visuals.js', 'app.js'];
const page = read('page.html')
  .replace('<!-- styles -->', () => '<style>\n' + read('style.css') + '\n</style>')
  .replace('<!-- scripts -->', () => '<script>\n' + scripts.map(read).join('\n\n') + '\n</script>');

fs.mkdirSync(output, { recursive: true });
fs.writeFileSync(path.join(output, 'index.html'), page);
