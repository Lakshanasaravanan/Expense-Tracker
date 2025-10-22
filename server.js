const http = require('http');
const fs = require('fs');

const DATA_FILE = 'expenses.json';

// Load expenses from file if exists
let expenses = [];
if (fs.existsSync(DATA_FILE)) {
  const data = fs.readFileSync(DATA_FILE, 'utf8');
  if (data) expenses = JSON.parse(data);
}

function saveExpenses() {
  fs.writeFileSync(DATA_FILE, JSON.stringify(expenses, null, 2));
}

const server = http.createServer((req, res) => {
  if (req.method === 'GET' && req.url === '/') {
    fs.readFile('index.html', (err, data) => {
      if (err) {
        res.writeHead(500);
        return res.end('Error loading page');
      }
      res.writeHead(200, {'Content-Type':'text/html'});
      res.end(data);
    });
  }
  else if (req.method === 'GET' && req.url === '/expenses') {
    res.writeHead(200, {'Content-Type':'application/json'});
    res.end(JSON.stringify(expenses));
  }
  else if (req.method === 'POST') {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', () => {
      const data = JSON.parse(body);

      if (req.url === '/add') {
        expenses.push(data);
        saveExpenses();
        res.end('Added');
      }
      else if (req.url === '/delete') {
        expenses.splice(data.index, 1);
        saveExpenses();
        res.end('Deleted');
      }
      else if (req.url === '/edit') {
        const idx = data.index;
        if (expenses[idx]) {
          expenses[idx] = {
            desc: data.desc,
            amount: data.amount,
            date: data.date,
            category: data.category
          };
          saveExpenses();
          res.end('Edited');
        } else {
          res.writeHead(400);
          res.end('Invalid index');
        }
      }
      else {
        res.writeHead(404);
        res.end('Not Found');
      }
    });
  }
  else {
    res.writeHead(404);
    res.end('Not Found');
  }
});

server.listen(3000, () => console.log('ExpensePro running at http://localhost:3000'));
