const express = require('express');
const { Pool } = require('pg');
const cors = require('cors');
const path = require('path');

// Esta linha garante que o Node procure o ficheiro .env na pasta raiz do projeto
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const app = express();

// Configurações de Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Configuração da ligação à Nuvem (Supabase)
const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { 
        rejectUnauthorized: false // Necessário para ligações seguras com Supabase
    }
});

// Teste de ligação ao iniciar o servidor
pool.connect((err, client, release) => {
    if (err) {
        return console.error('Erro ao ligar ao Supabase:', err.stack);
    }
    console.log('Sucesso: Ligado à base de dados na Nuvem!');
    release();
});

// Rota para receber os dados do formulário
app.post('/api/responder', async (req, res) => {
    try {
        const { 
            sexo, 
            faixa_etaria, 
            curso, 
            ano_curso, 
            participa_atividades, 
            produtiva_formacao, 
            concorda_aulas_normais, 
            interesse_palestras_curso, 
            porque_palestras, 
            opiniao_futuro_academica 
        } = req.body;

        const sql = `
            INSERT INTO respostas (
                sexo, 
                faixa_etaria, 
                curso, 
                ano_curso, 
                participa_atividades, 
                produtiva_formacao, 
                concorda_aulas_normais, 
                interesse_palestras_curso, 
                porque_palestras, 
                opiniao_futuro_academica
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
        `;

        const valores = [
            sexo, 
            faixa_etaria, 
            curso, 
            ano_curso, 
            participa_atividades, 
            produtiva_formacao, 
            concorda_aulas_normais, 
            interesse_palestras_curso, 
            porque_palestras, 
            opiniao_futuro_academica
        ];

        await pool.query(sql, valores);
        
        console.log('Nova resposta guardada com sucesso!');
        res.status(200).json({ success: true });

    } catch (err) {
        console.error('Erro ao inserir no banco:', err);
        res.status(500).json({ error: "Erro interno no servidor" });
    }
});

// Definir a porta (importante para quando colocares o site online no Render/Vercel)
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`🚀 Servidor a correr em http://localhost:${PORT}`);
});