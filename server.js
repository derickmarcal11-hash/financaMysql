const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
const PORT = 3000;

// Middlewares
app.use(cors());
app.use(bodyParser.json());

// Conexão com MySQL
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'root',
    database: 'sistema_financeiro'
});

db.connect((err) => {
    if (err) {
        console.error('Erro ao conectar com MySQL:', err);
        return;
    }
    console.log('Conectado ao MySQL');
});

// Rota de login
app.post('/login', (req, res) => {
    const { email, senha } = req.body;
    
    const sql = 'SELECT * FROM usuarios WHERE email = ? AND senha = ?';
    db.query(sql, [email, senha], (err, results) => {
        if (err) {
            return res.status(500).json({ erro: 'Erro no servidor' });
        }
        
        if (results.length > 0) {
            const usuario = results[0];
            res.json({
                sucesso: true,
                usuario: {
                    id: usuario.id,
                    nome: usuario.nome,
                    email: usuario.email
                }
            });
        } else {
            res.status(401).json({ erro: 'Email ou senha inválidos' });
        }
    });
});

// Rota de cadastro de usuário
app.post('/usuario', (req, res) => {
    const { nome, email, senha } = req.body;
    
    const sql = 'INSERT INTO usuarios (nome, email, senha) VALUES (?, ?, ?)';
    db.query(sql, [nome, email, senha], (err, result) => {
        if (err) {
            if (err.code === 'ER_DUP_ENTRY') {
                return res.status(400).json({ erro: 'Email já cadastrado' });
            }
            return res.status(500).json({ erro: 'Erro no servidor' });
        }
        
        res.json({
            sucesso: true,
            usuario: {
                id: result.insertId,
                nome,
                email
            }
        });
    });
});

// Rota para listar contas de um usuário
app.get('/contas/:usuarioId', (req, res) => {
    const usuarioId = req.params.usuarioId;
    
    const sql = 'SELECT * FROM contas WHERE usuario_id = ? ORDER BY id DESC';
    db.query(sql, [usuarioId], (err, results) => {
        if (err) {
            return res.status(500).json({ erro: 'Erro no servidor' });
        }
        
        res.json(results);
    });
});

// Rota para cadastrar conta
app.post('/contas', (req, res) => {
    const { descricao, valor, tipo, usuario_id } = req.body;
    
    const sql = 'INSERT INTO contas (descricao, valor, tipo, usuario_id) VALUES (?, ?, ?, ?)';
    db.query(sql, [descricao, valor, tipo, usuario_id], (err, result) => {
        if (err) {
            return res.status(500).json({ erro: 'Erro no servidor' });
        }
        
        res.json({
            sucesso: true,
            id: result.insertId
        });
    });
});

// Rota para excluir conta
app.delete('/contas/:id', (req, res) => {
    const id = req.params.id;
    
    const sql = 'DELETE FROM contas WHERE id = ?';
    db.query(sql, [id], (err, result) => {
        if (err) {
            return res.status(500).json({ erro: 'Erro no servidor' });
        }
        
        res.json({ sucesso: true });
    });
});

app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
});